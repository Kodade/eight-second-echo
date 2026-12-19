import { loopTick, onPlate, plate } from './loop.ts'

type Direction = -1 | 0 | 1
export type Pose = Readonly<{ x: number, y: number, facing: -1 | 1, onPlate: boolean }>
type Sample = Readonly<{ pose: Pose, contact: number }>

export const layout = { floor: 306, ledge: 226, wall: 360, gate: 650, exit: 710 }
const { floor, ledge, wall, gate, exit } = layout
const soloPlates = [{ ...plate, y: floor }] as const
const ensemblePlates = [
  ...soloPlates,
  { x: 276, y: floor, width: 72 },
  { x: 450, y: ledge, width: 72 },
] as const
const spawn: Sample = Object.freeze({
  pose: Object.freeze({ x: 60, y: floor, facing: 1, onPlate: false }),
  contact: -1,
})

function ground(x: number) {
  return x < wall ? floor : ledge
}

export class RoomState {
  tick = 0
  take = 1
  won = false
  private velocityY = 0
  private recording: Sample[] = [spawn]
  private playback: (readonly Sample[])[] = []
  private ensembleMode = false

  get ensemble() {
    return this.ensembleMode
  }

  get plates() {
    return this.ensemble ? ensemblePlates : soloPlates
  }

  get player(): Pose {
    return this.recording[this.tick].pose
  }

  get echo(): Pose | null {
    return this.playback[0]?.[this.tick].pose ?? null
  }

  get echoes(): readonly Pose[] {
    return this.playback.map(take => take[this.tick].pose)
  }

  private echoHolds(index: number) {
    return this.playback.some(take => take[this.tick].contact === index)
  }

  get holdingNewPlate(): boolean {
    const index = this.recording[this.tick].contact
    return index !== -1 && !this.echoHolds(index)
  }

  get echoesReady(): boolean {
    return this.plates.every((_, index) => this.echoHolds(index))
  }

  get occupied(): boolean[] {
    const live = this.recording[this.tick].contact
    return this.plates.map((_, index) => live === index || this.echoHolds(index))
  }

  get open(): boolean {
    return this.occupied.every(Boolean)
  }

  reset(ensemble = this.ensemble) {
    this.ensembleMode = ensemble
    this.playback = []
    this.take = 1
    this.startTake()
  }

  undo(): boolean {
    if (!this.ensemble || this.playback.length === 0) return false
    this.playback.pop()
    this.take = this.playback.length + 1
    this.startTake()
    return true
  }

  private startTake() {
    this.won = false
    this.tick = 0
    this.velocityY = 0
    this.recording = [spawn]
  }

  step(direction: Direction, jumpPressed: boolean) {
    if (this.won) return

    const previous = this.player
    this.tick = loopTick(this.tick + 1)
    if (this.tick === 0) {
      this.take++
      if (!this.ensemble) this.playback = []
      if (this.playback.length < 3) this.playback.push(Object.freeze(this.recording))
      this.startTake()
      return
    }

    if (jumpPressed && previous.y === ground(previous.x)) this.velocityY = -9.6
    this.velocityY += 0.4
    let y = previous.y + this.velocityY
    // Keep tenths exact at the plate boundaries.
    let x = (Math.round(previous.x * 10) + direction * 18) / 10
    x = Math.max(24, Math.min(776, x))
    if (previous.x < wall && y > ledge) x = Math.min(x, wall - 1)
    // At the gate, all plates are out of reach of the live player.
    if (x > gate && !this.echoesReady) x = gate
    if (y >= ground(x)) {
      y = ground(x)
      this.velocityY = 0
    }

    const facing = direction || previous.facing
    const contact = this.plates.findIndex(p => y === p.y && onPlate(x, p))
    const pose = Object.freeze({ x, y, facing, onPlate: contact !== -1 })
    this.recording.push(Object.freeze({ pose, contact }))
    this.won = x >= exit && y === ledge && this.open
  }
}

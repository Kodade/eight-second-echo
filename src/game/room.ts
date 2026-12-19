import { loopTick, onPlate, plate } from './loop.ts'

export type RoomId = 'solo' | 'ensemble' | 'lift' | 'press'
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

const press = { x: 450, width: 40, opensAt: 300, closesAt: 400 }
const loftHeight = 180

export class RoomState {
  tick = 0
  take = 1
  won = false
  private velocityY = 0
  private recording: Sample[] = [spawn]
  private playback: (readonly Sample[])[] = []
  failed = false
  private roomId: RoomId = 'solo'

  get id() {
    return this.roomId
  }

  private get hasLift() {
    return this.id === 'lift' || this.id === 'press'
  }

  get ledge(): number {
    return this.hasLift ? loftHeight : ledge
  }

  get lift() {
    if (!this.hasLift) return null
    const progress = Math.min(50, Math.max(0, this.tick - 165))
    return { x: 266, width: 94, y: floor - (floor - loftHeight) * progress / 50 }
  }

  get hazard() {
    if (this.id !== 'press') return null
    return { ...press, active: this.tick < press.opensAt || this.tick >= press.closesAt }
  }

  get ensemble() {
    return this.id === 'ensemble'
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

  reset(id: RoomId = this.id) {
    this.roomId = id
    this.playback = []
    this.take = 1
    this.startTake()
  }

  undo(): boolean {
    if (this.id === 'solo' || this.playback.length === 0) return false
    this.playback.pop()
    this.take = this.playback.length + 1
    this.startTake()
    return true
  }

  retry(): boolean {
    if (!this.failed) return false
    this.startTake()
    return true
  }

  private startTake() {
    this.failed = false
    this.won = false
    this.tick = 0
    this.velocityY = 0
    this.recording = [spawn]
  }

  step(direction: Direction, jumpPressed: boolean) {
    if (this.won || this.failed) return

    const previous = this.player
    const oldLift = this.lift
    this.tick = loopTick(this.tick + 1)
    if (this.tick === 0) {
      this.take++
      if (this.id === 'solo') this.playback = []
      if (this.playback.length < this.plates.length) this.playback.push(Object.freeze(this.recording))
      this.startTake()
      return
    }

    const ledge = this.ledge
    const riding = oldLift && onPlate(previous.x, oldLift) && previous.y === oldLift.y
    const grounded = riding || previous.y === (previous.x < wall ? floor : ledge)
    if (jumpPressed && grounded) this.velocityY = -9.6
    this.velocityY += 0.4
    let y = previous.y + this.velocityY
    // Keep tenths exact at the plate boundaries.
    let x = (Math.round(previous.x * 10) + direction * 18) / 10
    x = Math.max(24, Math.min(776, x))
    const lift = this.lift
    // Carry a rider up to the lip before testing a step onto the ledge.
    if (lift && riding && !jumpPressed) y = lift.y
    if (lift && y < 132) {
      y = 132
      this.velocityY = 0
    }
    if (previous.x < wall && y > ledge) x = Math.min(x, wall - 1)
    // At the gate, all plates are out of reach of the live player.
    if (x > gate && !this.echoesReady) x = gate
    // A late arrival can walk underneath, but can only land from above.
    let surface = x < wall ? floor : ledge
    if (lift && oldLift && onPlate(x, lift) && previous.y <= oldLift.y) surface = lift.y
    if (y >= surface) {
      y = surface
      this.velocityY = 0
    }

    const facing = direction || previous.facing
    const contact = this.plates.findIndex(p => y === p.y && onPlate(x, p))
    const pose = Object.freeze({ x, y, facing, onPlate: contact !== -1 })
    this.recording.push(Object.freeze({ pose, contact }))
    const hazard = this.hazard
    this.failed = !!hazard?.active && onPlate(x, hazard)
    this.won = x >= exit && y === ledge && this.open
  }
}

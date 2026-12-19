import { loopTick, onPlate } from './loop.ts'

type Direction = -1 | 0 | 1
type Pose = Readonly<{ x: number, y: number, facing: -1 | 1, onPlate: boolean }>

export const layout = { floor: 306, ledge: 226, wall: 360, gate: 650, exit: 710 }
const { floor, ledge, wall, gate, exit } = layout
const spawn: Pose = Object.freeze({ x: 60, y: floor, facing: 1, onPlate: false })

function ground(x: number) {
  return x < wall ? floor : ledge
}

export class RoomState {
  tick = 0
  take = 1
  won = false
  private velocityY = 0
  private recording: Pose[] = [spawn]
  private playback: readonly Pose[] = []

  get player(): Pose {
    return this.recording[this.tick]
  }

  get echo(): Pose | null {
    return this.playback[this.tick] ?? null
  }

  get open(): boolean {
    return this.player.onPlate || this.echo?.onPlate === true
  }

  reset() {
    this.take = 1
    this.won = false
    this.startTake([])
  }

  private startTake(playback: readonly Pose[]) {
    this.tick = 0
    this.velocityY = 0
    this.playback = playback
    this.recording = [spawn]
  }

  step(direction: Direction, jumpPressed: boolean) {
    if (this.won) return

    const previous = this.player
    this.tick = loopTick(this.tick + 1)
    if (this.tick === 0) {
      this.take++
      this.startTake(Object.freeze(this.recording))
      return
    }

    if (jumpPressed && previous.y === ground(previous.x)) this.velocityY = -9.6
    this.velocityY += 0.4
    let y = previous.y + this.velocityY
    // Keep tenths exact at the plate boundaries.
    let x = (Math.round(previous.x * 10) + direction * 18) / 10
    x = Math.max(24, Math.min(776, x))
    if (previous.x < wall && y > ledge) x = Math.min(x, wall - 1)
    // Only the echo can reach the plate while the player crosses the gate.
    if (!this.echo?.onPlate) x = Math.min(x, gate)
    if (y >= ground(x)) {
      y = ground(x)
      this.velocityY = 0
    }

    const facing = direction || previous.facing
    this.recording.push(Object.freeze({ x, y, facing, onPlate: y === floor && onPlate(x) }))
    this.won = x >= exit && y === ledge && this.open
  }
}

import { ticksPerSecond } from './loop.ts'
import { RoomState } from './room.ts'

export class Session {
  readonly room = new RoomState()
  running = false
  private keys = new Set<string>()
  private jump = false
  private elapsed = 0
  private previous = 0

  resume(now: number) {
    this.keys.clear()
    this.jump = false
    this.previous = now
    this.running = true
  }

  restart(now: number, ensemble = this.room.ensemble) {
    this.room.reset(ensemble)
    this.elapsed = 0
    this.resume(now)
  }

  undo(now: number): boolean {
    if (!this.room.undo()) return false
    this.elapsed = 0
    this.resume(now)
    return true
  }

  press(code: string) {
    if (!this.running || this.keys.has(code)) return
    this.keys.add(code)
    if (code === 'Space') this.jump = true
  }

  release(code: string) {
    this.keys.delete(code)
  }

  // Accumulate in thousandths of a tick so frame intervals need no rounding.
  advance(now: number) {
    if (!this.running || this.room.won) return false
    this.elapsed += (now - this.previous) * ticksPerSecond
    this.previous = now
    if (this.elapsed < 1000) return false
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft')
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight')
    while (this.elapsed >= 1000 && !this.room.won) {
      this.room.step(left === right ? 0 : left ? -1 : 1, this.jump)
      this.jump = false
      this.elapsed -= 1000
    }
    return true
  }
}

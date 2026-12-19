export const ticksPerSecond = 60
export const duration = ticksPerSecond * 8
export const plate = { x: 180, width: 72 }

export function loopTick(tick: number) {
  return tick % duration
}

export function onPlate(feetX: number, target = plate) {
  return feetX >= target.x && feetX < target.x + target.width
}

export function clockAt(tick: number) {
  return {
    beat: Math.floor(tick / ticksPerSecond),
    progress: (tick % ticksPerSecond) / ticksPerSecond,
    final: tick >= duration - ticksPerSecond,
    time: ((duration - tick) / ticksPerSecond).toFixed(2) + 's',
  }
}

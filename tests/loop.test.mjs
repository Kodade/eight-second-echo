import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomState } from '../src/game/room.ts'
import { loopTick, onPlate } from '../src/game/loop.ts'

test('an echo repeats on the eight second boundary', () => {
  assert.deepEqual([0, 479, 480, 961].map(loopTick), [0, 479, 0, 1])
})

test('the plate uses a half-open footprint', () => {
  const room = new RoomState()
  room.reset('ensemble')
  for (const target of room.plates) {
    const { x, width } = target
    const edges = [x - 1, x, x + width - 1, x + width]
    assert.deepEqual(edges.map(feet => onPlate(feet, target)), [false, true, true, false])
  }
})

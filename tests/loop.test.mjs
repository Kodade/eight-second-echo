import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomState } from '../src/game/room.ts'
import { clockAt, loopTick, onPlate } from '../src/game/loop.ts'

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

test('silent clock cues mark the last beat and reset on the same tick as replay', () => {
  const room = new RoomState()
  for (let i = 0; i < 419; i++) room.step(0, false)
  assert.equal(clockAt(room.tick).final, false)
  room.step(0, false)
  assert.deepEqual(clockAt(room.tick), { beat: 7, progress: 0, final: true, time: '1.00s' })
  for (let i = 0; i < 59; i++) room.step(0, false)
  assert.equal(clockAt(room.tick).time, '0.02s')
  room.step(0, false)
  assert.deepEqual(clockAt(room.tick), { beat: 0, progress: 0, final: false, time: '8.00s' })
  assert.equal(room.take, 2)
  assert.equal(room.echoes.length, 1)
})

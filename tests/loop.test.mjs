import test from 'node:test'
import assert from 'node:assert/strict'
import { loopTick, onPlate } from '../src/game/loop.ts'

test('an echo repeats on the eight second boundary', () => {
  assert.deepEqual([0, 479, 480, 961].map(loopTick), [0, 479, 0, 1])
})

test('the plate uses a half-open footprint', () => {
  assert.deepEqual([179, 180, 251, 252].map(onPlate), [false, true, true, false])
})

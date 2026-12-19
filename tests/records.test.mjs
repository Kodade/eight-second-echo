import assert from 'node:assert/strict'
import test from 'node:test'
import { readBest, saveBest } from '../src/game/records.ts'
import { sequence } from '../src/game/sequence.ts'

function memory() {
  const data = new Map()
  return {
    data,
    writes: 0,
    getItem(key) { return data.get(key) ?? null },
    setItem(key, value) {
      this.writes++
      data.set(key, value)
    },
  }
}

test('each room persists its own best and only improvements trigger writes', () => {
  const storage = memory()
  for (const id of sequence) {
    assert.equal(readBest(storage, id), null)
    assert.equal(saveBest(storage, id, 7), 7)
    assert.deepEqual(JSON.parse(storage.data.get('eight-second-echo:best:' + id)), { version: 1, takes: 7 })
    assert.equal(saveBest(storage, id, 7), 7)
    assert.equal(saveBest(storage, id, 8), 7)
  }
  assert.equal(storage.writes, 4)
  assert.equal(saveBest(storage, 'press', 2), 2)
  assert.deepEqual(sequence.map(id => readBest(storage, id)), [7, 7, 7, 2])
  assert.equal(storage.writes, 5)
})

test('only possible winning takes in known rooms qualify', () => {
  const storage = memory()
  for (const id of sequence) {
    const minimum = id === 'ensemble' ? 4 : 2
    for (const takes of [minimum - 1, -1, 0, 4.5, '5', Infinity, NaN, 2 ** 53]) {
      assert.equal(saveBest(storage, id, takes), null)
    }
    assert.equal(saveBest(storage, id, minimum), minimum)
    assert.equal(saveBest(storage, id, 1), minimum)
    assert.equal(readBest(storage, id), minimum)
  }
  assert.equal(saveBest(storage, 'unknown', 5), null)
  assert.equal(storage.writes, 4)
})

test('unreadable, impossible and unfamiliar records survive a new win byte for byte', () => {
  const storage = memory()
  const key = 'eight-second-echo:best:ensemble'
  for (const raw of [
    '', '{', 'null', '[]', '6', '{"takes":6}', '{"version":0,"takes":6}',
    '{"version":2,"takes":6}', '{"version":1,"takes":6,"history":[7]}',
    '{"version":1,"takes":3}', '{"version":1,"takes":"6"}',
    '{"version":1,"takes":5.5}', '{"version":1,"takes":9007199254740992}',
  ]) {
    storage.data.set(key, raw)
    assert.equal(readBest(storage, 'ensemble'), null)
    assert.equal(saveBest(storage, 'ensemble', 4), null)
    assert.equal(storage.data.get(key), raw)
  }
  assert.equal(storage.writes, 0)
  assert.equal(saveBest(storage, 'solo', 2), 2)
})

test('missing or blocked storage never triggers a blind write', () => {
  const storage = memory()
  storage.getItem = () => { throw new Error('blocked') }
  for (const unavailable of [null, storage]) {
    assert.equal(readBest(unavailable, 'lift'), null)
    assert.equal(saveBest(unavailable, 'lift', 2), null)
  }
  assert.equal(storage.writes, 0)
})

test('failed writes return only the previously persisted best', () => {
  const storage = memory()
  saveBest(storage, 'lift', 5)
  storage.setItem = () => { throw new Error('quota') }
  assert.equal(saveBest(storage, 'solo', 2), null)
  assert.equal(saveBest(storage, 'lift', 2), 5)
  assert.equal(readBest(storage, 'lift'), 5)
})

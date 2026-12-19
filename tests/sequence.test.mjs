import assert from 'node:assert/strict'
import test from 'node:test'
import { sequence, nextRoom, rooms } from '../src/game/sequence.ts'
import { Session } from '../src/game/session.ts'
import { duration } from '../src/game/loop.ts'

function solve(room) {
  const stops = room.ensemble ? [87, 140, 248] : [87]
  for (const stop of stops) {
    for (let tick = 1; tick <= duration; tick++) {
      room.step(tick <= stop ? 1 : 0, stop === 248 && tick === 168)
    }
  }
  assert.equal(room.echoes.length, stops.length)
  for (let tick = 1; tick < duration && !room.won; tick++) {
    // Stop just beyond the lift until the press rises.
    const wait = room.hazard && tick >= 245 && tick < room.hazard.opensAt
    room.step(wait ? 0 : 1, !room.lift && tick === 168)
    assert.equal(room.failed, false)
  }
  assert.equal(room.won, true)
  return room.tick
}

test('the room sequence ends at Final Press and never carries progress between rooms', () => {
  const session = new Session()
  let id = sequence[0]
  const visited = []
  while (id) {
    assert.ok(!visited.includes(id))
    session.restart(0, id)
    assert.equal(session.room.echoes.length, 0)
    assert.equal(session.room.take, 1)
    solve(session.room)
    visited.push(id)
    id = nextRoom(id)
  }
  assert.deepEqual(visited, ['solo', 'ensemble', 'lift', 'press'])
})

for (const id of sequence) {
  test(rooms[id].name + ' remains solvable after mid-take and post-win rewinds', () => {
    const session = new Session()
    session.restart(0, id)
    session.press('KeyD')
    session.advance(11250)
    session.press('Space')
    session.restart(11250)
    const fresh = new Session()
    fresh.restart(11250, id)
    assert.deepEqual(session, fresh)
    const win = solve(session.room)
    session.restart(20000)
    assert.equal(session.room.id, id)
    assert.equal(solve(session.room), win)
  })
}

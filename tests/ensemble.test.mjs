import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomState } from '../src/game/room.ts'
import { Session } from '../src/game/session.ts'

function ensemble() {
  const room = new RoomState()
  room.reset('ensemble')
  return room
}

function run(room, ticks, moveUntil = 0, jumpAt = -1) {
  for (let i = 0; i < ticks; i++) {
    const next = room.tick + 1
    room.step(next <= moveUntil ? 1 : 0, next === jumpAt)
  }
}

function recordFloor(room) {
  run(room, 480, 87)
  run(room, 480, 140)
}

test('three separate contacts open the gate for a fourth-take win', () => {
  const room = ensemble()
  assert.deepEqual(room.plates, [
    { x: 180, y: 306, width: 72 },
    { x: 276, y: 306, width: 72 },
    { x: 450, y: 226, width: 72 },
  ])
  recordFloor(room)
  run(room, 228, 248, 168)
  assert.deepEqual(room.occupied, [true, true, false])
  assert.equal(room.open, false)
  room.step(1, false)
  assert.deepEqual(room.occupied, [true, true, true])
  assert.equal(room.open, true)
  assert.equal(room.holdingNewPlate, true)
  assert.equal(room.echoesReady, false)
  run(room, 251, 248)
  assert.equal(room.take, 4)
  assert.deepEqual(room.occupied, [false, false, false])
  run(room, 372, 373, 168)
  assert.equal(room.won, false)
  room.step(1, false)
  assert.equal(room.tick, 373)
  assert.equal(room.echoesReady, true)
  assert.deepEqual(room.echoes.map(p => p.x), [216.6, 312, 485])
  assert.equal(room.player.x, 710)
  assert.equal(room.won, true)
})

test('duplicate contacts cannot substitute for a missing plate', () => {
  const room = ensemble()
  recordFloor(room)
  run(room, 480, 87)
  run(room, 373, 373, 168)
  assert.ok(room.echoes.every(p => p.onPlate))
  assert.deepEqual(room.occupied, [true, true, false])
  assert.equal(room.open, false)
  assert.equal(room.player.x, 650)
})

test('a recorded jump releases its plate on the exact tick of playback', () => {
  const room = ensemble()
  recordFloor(room)
  run(room, 347, 248, 168)
  run(room, 133, 0, 348)
  run(room, 347, 373, 168)
  assert.ok(room.player.x > 650)
  room.step(1, false)
  assert.deepEqual(room.occupied, [true, true, false])
  assert.equal(room.player.x, 650)
  assert.equal(room.open, false)
})

test('all 480 samples and contacts replay in slot order through failed retries', () => {
  const room = ensemble()
  const takes = []
  for (const stop of [87, 140, 248]) {
    const poses = []
    for (let tick = 0; tick < 480; tick++) {
      poses.push({ ...room.player })
      run(room, 1, stop, stop === 248 ? 168 : -1)
    }
    takes.push(poses)
  }
  for (let take = 4; take <= 6; take++) {
    assert.equal(room.take, take)
    for (let tick = 0; tick < 480; tick++) {
      const expected = takes.map(poses => poses[tick])
      assert.deepEqual(room.echoes, expected)
      assert.ok(room.echoes.every(Object.isFrozen))
      assert.deepEqual(room.occupied, room.plates.map(p =>
        expected.some(({ x, y }) => y === p.y && x >= p.x && x < p.x + p.width)))
      room.step(-1, false)
    }
  }
})

test('undo after retries replaces only the newest slot and clears the live take', () => {
  const room = ensemble()
  recordFloor(room)
  run(room, 480)
  run(room, 480)
  room.step(1, true)
  assert.equal(room.undo(), true)
  assert.equal(room.tick, 0)
  assert.equal(room.take, 3)
  assert.equal(room.echoes.length, 2)
  assert.deepEqual(room.player, ensemble().player)
  run(room, 480, 248, 168)
  run(room, 373, 373, 168)
  assert.equal(room.won, true)
  for (let count = 2; count >= 0; count--) {
    assert.equal(room.undo(), true)
    assert.equal(room.won, false)
    assert.equal(room.echoes.length, count)
  }
  room.step(1, false)
  assert.equal(room.undo(), false)
  assert.equal(room.tick, 1)
})

test('session undo clears held keys, pending jump and fractional time, restart retains mode', () => {
  const game = new Session()
  game.restart(0, 'ensemble')
  game.advance(16015)
  game.press('KeyD')
  game.press('Space')
  assert.equal(game.undo(20000), true)
  assert.equal(game.advance(20002), false)
  game.advance(20017)
  assert.equal(game.room.tick, 1)
  assert.deepEqual(game.room.player, ensemble().player)
  assert.equal(game.room.echoes.length, 1)
  game.restart(21000)
  assert.deepEqual(game.room, ensemble())
  assert.equal(game.undo(21000), false)
  game.restart(22000, 'solo')
  assert.deepEqual(game.room, new RoomState())
})

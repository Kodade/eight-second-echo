import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomState } from '../src/game/room.ts'
import { Session } from '../src/game/session.ts'

function run(room, ticks, direction = 0, jumpAt = -1) {
  for (let i = 0; i < ticks; i++) room.step(direction, room.tick + 1 === jumpAt)
}

function recordPlate(id) {
  const room = new RoomState()
  room.reset(id)
  run(room, 87, 1)
  run(room, 393)
  return room
}

test('Fly Loft carries the rider to the lip and permits a walking win', () => {
  const room = recordPlate('lift')
  assert.equal(room.hazard, null)
  run(room, 165, 1)
  assert.deepEqual(room.lift, { x: 266, width: 94, y: 306 })
  run(room, 25, 1)
  assert.equal(room.player.x, 359)
  assert.equal(room.player.y, 243)
  run(room, 24, 1)
  assert.equal(room.player.x, 359)
  assert.equal(room.player.y, room.lift.y)
  room.step(1, false)
  assert.equal(room.player.y, 180)
  assert.ok(room.player.x >= 360)
  run(room, 264, 1)
  assert.equal(room.won, true)
  assert.equal(room.tick, 409)
})

test('a missed lift cannot be boarded from underneath or bypassed with a jump', () => {
  const room = recordPlate('lift')
  run(room, 215)
  run(room, 167, 1)
  assert.equal(room.player.y, 306)
  run(room, 97, 1, 383)
  assert.equal(room.player.x, 359)
  assert.equal(room.player.y, 306)
  assert.equal(room.lift.y, 180)
  const echo = room.echo
  room.step(1, true)
  assert.equal(room.tick, 0)
  assert.equal(room.lift.y, 306)
  assert.equal(room.take, 3)
  run(room, 479)
  assert.equal(room.echo, echo)
  assert.equal(room.undo(), true)
  assert.equal(room.echo, null)
  assert.equal(room.take, 1)
})

test('pausing mid-ride freezes the lift and high jumps keep the actor visible', () => {
  const game = new Session()
  game.restart(0, 'lift')
  game.press('KeyD')
  game.advance(3200)
  const y = game.room.lift.y
  game.running = false
  game.advance(60000)
  assert.equal(game.room.player.y, y)
  assert.equal(game.room.lift.y, y)
  game.resume(60000)
  game.press('KeyD')
  game.advance(60500)
  assert.equal(game.room.player.y, 180)
  assert.ok(game.room.player.x > 360)
  game.press('Space')
  game.advance(60700)
  assert.ok(game.room.player.y < 180 && game.room.player.y >= 132)
  game.restart(61000)
  assert.equal(game.room.id, 'lift')
  assert.equal(game.room.lift.y, 306)
})

function approach(room, wait) {
  run(room, 244, 1)
  run(room, wait)
  run(room, 21, 1)
}

test('Final Press opens at 300 and strikes a stationary player at 400', () => {
  const room = recordPlate('press')
  assert.equal(room.lift.y, 306)
  approach(room, 34)
  assert.equal(room.tick, 299)
  assert.equal(room.failed, true)
  assert.equal(room.retry(), true)
  approach(room, 35)
  assert.equal(room.tick, 300)
  assert.deepEqual(room.hazard, { x: 450, width: 40, active: false, opensAt: 300, closesAt: 400 })
  run(room, 99)
  assert.equal(room.failed, false)
  room.step(0, true)
  assert.equal(room.tick, 400)
  assert.equal(room.failed, true)
  assert.ok(room.player.y < room.ledge)
  run(room, 480, 1)
  assert.equal(room.tick, 400)
  room.reset()
  assert.equal(room.id, 'press')
  assert.equal(room.failed, false)
  assert.equal(room.echo, null)
  assert.equal(room.tick, 0)
})

test('failed first takes leave no partial recording', () => {
  const room = new RoomState()
  room.reset('press')
  approach(room, 0)
  assert.equal(room.retry(), true)
  assert.equal(room.take, 1)
  assert.equal(room.echo, null)
  assert.equal(room.retry(), false)
})

test('retry clears held input and elapsed time, replaying the same echo through a win', () => {
  const game = new Session()
  game.restart(0, 'press')
  const { room } = game
  game.press('KeyD')
  game.advance(1450)
  game.release('KeyD')
  game.advance(8000)
  game.press('KeyD')
  game.advance(15000)
  assert.equal(room.failed, true)
  assert.equal(room.tick, 265)
  const echo = room.echo
  assert.equal(game.advance(18000), false)
  game.release('Space')
  game.press('Space')
  assert.equal(game.retry(20000), true)
  assert.equal(room.take, 2)
  assert.equal(room.tick, 0)
  assert.equal(game.advance(20015), false)
  game.advance(20017)
  assert.equal(room.player.x, 60)
  assert.equal(room.player.y, 306)
  run(room, 243, 1)
  run(room, 21)
  assert.equal(room.echo, echo)
  assert.ok(Object.isFrozen(echo))
  run(room, 34)
  run(room, 180, 1)
  assert.equal(room.won, true)
  assert.equal(room.tick, 464)
  assert.equal(room.undo(), true)
  assert.equal(room.echo, null)
  assert.equal(room.won, false)
})

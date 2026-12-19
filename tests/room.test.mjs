import test from 'node:test'
import assert from 'node:assert/strict'
import { RoomState } from '../src/game/room.ts'

const spawn = { x: 60, y: 306, facing: 1, onPlate: false }

function advance(room, ticks, direction = 0) {
  for (let i = 0; i < ticks; i++) room.step(direction, false)
}

function recordPlate(room) {
  advance(room, 87, 1)
  advance(room, 480 - 87)
}

function climb(room) {
  advance(room, 167, 1)
  assert.deepEqual(room.player, { ...spawn, x: 359 })
  room.step(1, true)
  advance(room, 42, 1)
  assert.equal(room.tick, 210)
  assert.equal(room.player.y, 226)
  assert.ok(room.player.x > 360)
}

test('a grounded player opens the gate, jumping and walking off release it', () => {
  const room = new RoomState()
  advance(room, 66, 1)
  assert.equal(room.open, false)
  room.step(1, false)
  assert.equal(room.open, true)
  room.step(0, true)
  assert.equal(room.open, false)
  advance(room, 50)
  assert.equal(room.open, true)
  advance(room, 40, 1)
  assert.equal(room.player.x, 252.6)
  assert.equal(room.open, false)
  room.step(-1, false)
  assert.equal(room.player.facing, -1)
  assert.equal(room.open, true)
})

test('wrap replays all 480 immutable poses, then replaces the echo', () => {
  const room = new RoomState()
  const poses = [spawn]
  for (let tick = 1; tick <= 479; tick++) {
    room.step(tick <= 87 ? 1 : 0, tick === 20)
    poses.push({ ...room.player })
    assert.equal(room.echo, null)
  }
  assert.equal(room.tick, 479)
  assert.equal(room.open, true)
  room.step(1, true)
  assert.equal(room.take, 2)
  assert.deepEqual(room.player, spawn)
  for (const [tick, pose] of poses.entries()) {
    assert.equal(room.tick, tick)
    assert.deepEqual(room.echo, pose)
    assert.ok(Object.isFrozen(room.echo))
    assert.equal(room.open, pose.onPlate)
    room.step(-1, false)
  }
  assert.equal(room.take, 3)
  assert.equal(room.tick, 0)
  assert.deepEqual(room.echo, spawn)
  advance(room, 87)
  assert.deepEqual(room.echo, { ...spawn, x: 24, facing: -1 })
  assert.equal(room.open, false)
})

test('walking cannot scale the step and a solo jump cannot bypass the gate', () => {
  const room = new RoomState()
  advance(room, 300, 1)
  assert.deepEqual(room.player, { ...spawn, x: 359 })
  room.reset()
  climb(room)
  advance(room, 130, 1)
  assert.equal(room.player.x, 650)
  room.step(1, true)
  advance(room, 100, 1)
  assert.equal(room.player.x, 650)
  assert.equal(room.won, false)
})

test('the echo holds the gate through a second-take win and reset clears it', () => {
  const room = new RoomState()
  recordPlate(room)
  climb(room)
  assert.equal(room.player.onPlate, false)
  assert.equal(room.echo.onPlate, true)
  assert.equal(room.open, true)
  advance(room, 130, 1)
  assert.ok(room.player.x > 650)
  advance(room, 32, 1)
  assert.equal(room.won, false)
  room.step(1, false)
  assert.equal(room.won, true)
  assert.equal(room.player.x, 710)
  room.step(-1, true)
  assert.equal(room.tick, 373)
  room.reset()
  assert.deepEqual(room, new RoomState())
})

test('reset in midair discards velocity and old recordings', () => {
  const room = new RoomState()
  recordPlate(room)
  advance(room, 90)
  room.step(-1, true)
  assert.ok(room.player.y < 306)
  room.reset()
  assert.deepEqual(room, new RoomState())
  room.step(1, false)
  assert.deepEqual(room.player, { ...spawn, x: 61.8 })
  advance(room, 479)
  assert.deepEqual(room.echo, spawn)
  advance(room, 90)
  assert.equal(room.open, false)
})

test('a short plate contact cannot leave the player trapped inside the gate', () => {
  const room = new RoomState()
  advance(room, 87, 1)
  advance(room, 260)
  room.step(0, true)
  advance(room, 132)
  climb(room)
  advance(room, 137, 1)
  assert.ok(room.player.x > 650)
  room.step(1, false)
  assert.equal(room.open, false)
  assert.equal(room.player.x, 650)
  assert.equal(room.won, false)
})

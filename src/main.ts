import Phaser from 'phaser'
import { duration, ticksPerSecond } from './game/loop.ts'
import { nextRoom, rooms, sequence } from './game/sequence.ts'
import { layout, type RoomId } from './game/room.ts'
import { Session } from './game/session.ts'
import { backdrop, drawRoom } from './stage.ts'
import performer from '../assets/brand/performer.svg?no-inline'
import echo from '../assets/brand/echo-1.svg?no-inline'
import second from '../assets/brand/echo-2.svg?no-inline'
import third from '../assets/brand/echo-3.svg?no-inline'
import './style.css'

const actors = [echo, second, third]
const slots = Array.from(document.querySelectorAll<HTMLElement>('#cast span'))

const el = (selector: string) => document.querySelector<HTMLElement>(selector)!
const play = document.querySelector<HTMLButtonElement>('#play')!
const pause = document.querySelector<HTMLButtonElement>('#pause')!
const panel = el('#panel')
const stage = el('#stage')
const session = new Session()
const { room } = session
const beats = Array.from({ length: duration / ticksPerSecond }, () =>
  el('#beats').appendChild(document.createElement('i')))

let selected: RoomId = 'solo'
const choices = sequence.map(id => {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'radio'
  input.id = id
  input.name = 'room'
  input.checked = id === selected
  input.onchange = () => selectRoom(id)
  label.append(input, rooms[id].name)
  el('fieldset').append(label)
  return input
})

function selectRoom(id: RoomId) {
  selected = id
  choices[sequence.indexOf(id)].checked = true
  el('#intro p').textContent = rooms[id].hint
}

function clockworkHint() {
  const { lift, hazard, player, tick, echo } = room
  if (!echo) {
    if (player.x >= layout.wall) return 'R to rewind · Record the plate first'
    return player.onPlate ? 'Stay on the plate until the clock resets' : 'Record an echo on the brass plate'
  }
  if (!echo.onPlate && player.x >= layout.gate) return 'Gate closed · Z to record the plate again'
  if (player.x < layout.wall && lift) {
    if (player.y > lift.y && lift.y === room.ledge) return 'Lift missed · Ride it on the next take'
    return player.x < lift.x ? 'Run right to board the lift' : 'Ride the lift · Keep moving right'
  }
  if (hazard && player.x < hazard.x + hazard.width) {
    if (tick >= hazard.closesAt) return 'Press closed · Try again next take'
    return hazard.active ? 'Stop before the press · Wait for it to rise' : 'Press raised · Run right!'
  }
  return room.open ? 'Gate open · Run right!' : 'Gate closed · Wait for your echo'
}

function ensembleHint() {
  const count = room.occupied.filter(Boolean).length
  if (room.echoesReady) return '3/3 plates · Gate open · Run right!'
  if (room.open) return room.echoes.length < 3
    ? '3/3 plates · Hold until the clock resets'
    : 'You hold the last plate · Z to record it again'
  const hint = room.echoes.length === 3 ? 'Run to the gate · Z to redo a take' :
    room.holdingNewPlate ? 'Hold until the clock resets' :
    'Stand on a free plate'
  return count + '/3 plates · ' + hint
}

function hud() {
  const { tick, take, echo, player } = room
  const beat = Math.floor(tick / ticksPerSecond)
  beats.forEach((bar, i) => {
    bar.className = i === beat ? 'active' : i < beat ? 'done' : ''
  })
  el('#beats').style.setProperty('--progress', (tick % ticksPerSecond) / ticksPerSecond * 100 + '%')
  el('#hud').classList.toggle('final', beat === beats.length - 1)
  el('#time b').textContent = ((duration - tick) / ticksPerSecond).toFixed(2) + 's'
  const label = 'Take ' + take
  if (el('#take').textContent !== label) el('#take').textContent = label
  const recorded = room.echoes.length
  slots.forEach((slot, i) => {
    const active = i < recorded
    if (slot.hasAttribute('aria-label') && active === slot.classList.contains('recorded')) return
    slot.classList.toggle('recorded', active)
    slot.setAttribute('aria-label', 'Echo ' + (i + 1) + (active ? ' recorded' : ' empty'))
  })
  const message = room.won ? 'Gate crossed!' :
    room.failed ? 'Caught by the press' :
    room.lift ? clockworkHint() :
    room.ensemble ? ensembleHint() :
    echo?.onPlate ? 'Echo 1 holds the plate · Gate open' :
    player.onPlate ? 'Gate open · Stay here until the clock resets' :
    echo ? 'Echo 1 replaying · Gate closed' : 'Stand on the brass plate until time runs out'
  if (el('#status').textContent !== message) el('#status').textContent = message
}

class Room extends Phaser.Scene {
  preload() {
    this.load.svg('live', performer)
    actors.forEach((url, i) => this.load.svg('echo' + i, url))
  }

  create() {
    const sky = this.textures.createCanvas('sky', 800, 400)!
    this.add.image(400, 200, 'sky')
    const front = this.textures.createCanvas('front', 800, 400)!
    this.add.image(400, 200, 'front')
    const actor = this.textures.get('live').getSourceImage() as HTMLImageElement
    const replay = actors.map((_, i) => this.textures.get('echo' + i).getSourceImage() as HTMLImageElement)
    const render = () => {
      drawRoom(front.context, room, actor, replay)
      front.refresh()
      hud()
    }
    play.disabled = false
    function start(id: RoomId) {
      selectRoom(id)
      session.restart(performance.now(), id)
      backdrop(sky.context, room)
      sky.refresh()
      el('#intro').hidden = true
      el('#game').hidden = false
      el('#undo').hidden = id === 'solo'
      el('#title').textContent = rooms[id].name
      stage.setAttribute('aria-label', rooms[id].name)
      slots.forEach((slot, i) => { slot.hidden = i > 0 && !room.ensemble })
      render()
      focusStage()
    }
    play.onclick = () => start(selected)
    el('#menu').onclick = () => {
      el('#game').hidden = true
      el('#intro').hidden = false
      play.focus()
    }
    this.events.on('update', () => {
      if (!session.advance(performance.now())) return
      render()
      if (room.won || room.failed) stop()
    })
    el('#replay').onclick = () => start(room.id)
    el('#resume').onclick = () => {
      if (room.won) return start(nextRoom(room.id) ?? room.id)
      if (!room.failed) return resume()
      session.retry(performance.now())
      render()
      focusStage()
    }
    window.addEventListener('keydown', event => {
      if (el('#game').hidden || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault()
      if (event.repeat) return
      if (event.code === 'KeyZ' && session.running) {
        if (session.undo(performance.now())) render()
        return
      }
      if (event.code === 'KeyR') return start(room.id)
      if (event.code === 'Escape' && !room.won && !room.failed) return session.running ? stop() : resume()
      session.press(event.code)
    })
  }
}

function resume() {
  session.resume(performance.now())
  focusStage()
}

function focusStage() {
  panel.hidden = true
  pause.disabled = false
  stage.focus()
}

function stop() {
  if (!session.running) return
  session.running = false
  pause.disabled = true
  panel.hidden = false
  const next = nextRoom(room.id)
  el('#panel h2').textContent = room.won ? rooms[room.id].name + ' · Cleared in ' + room.take + ' takes' :
    room.failed ? 'Caught by the press' : 'Paused'
  el('#replay').hidden = !room.won || !next
  el('#resume').textContent = room.won ? (next ? 'Next · ' + rooms[next].name : 'Play again') :
    room.failed ? 'Retry take' : 'Resume'
  el('#resume').focus()
}

el('#help').onclick = () => document.querySelector('dialog')!.showModal()
pause.onclick = stop
window.addEventListener('keyup', event => session.release(event.code))
window.addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })

new Phaser.Game({
  type: Phaser.CANVAS, width: 800, height: 400, parent: 'scene',
  backgroundColor: '#100d24', audio: { noAudio: true }, scene: Room,
})

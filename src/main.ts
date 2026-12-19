import Phaser from 'phaser'
import { duration, ticksPerSecond } from './game/loop.ts'
import { Session } from './game/session.ts'
import { backdrop, drawRoom } from './stage.ts'
import performer from '../assets/brand/performer.svg?no-inline'
import echo from '../assets/brand/echo-1.svg?no-inline'
import second from '../assets/brand/echo-2.svg?no-inline'
import third from '../assets/brand/echo-3.svg?no-inline'
import './style.css'

const actors = [echo, second, third]
const ensemble = document.querySelector<HTMLInputElement>('#ensemble')!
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
    backdrop(sky.context)
    sky.refresh()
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
    play.onclick = () => {
      el('#intro').hidden = true
      el('#game').hidden = false
      el('#undo').hidden = !ensemble.checked
      const name = ensemble.checked ? 'Ensemble' : 'One echo'
      el('#title').textContent = name
      stage.setAttribute('aria-label', name)
      slots.forEach((slot, i) => { slot.hidden = i > 0 && !ensemble.checked })
      restart(ensemble.checked)
    }
    el('#menu').onclick = () => {
      el('#game').hidden = true
      el('#intro').hidden = false
      play.focus()
    }
    this.events.on('update', () => {
      if (!session.advance(performance.now())) return
      render()
      if (room.won) stop()
    })
    function restart(mode = room.ensemble) {
      session.restart(performance.now(), mode)
      render()
      focusStage()
    }
    el('#resume').onclick = () => room.won ? restart() : resume()
    window.addEventListener('keydown', event => {
      if (el('#game').hidden || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault()
      if (event.repeat) return
      if (event.code === 'KeyZ' && session.running) {
        if (session.undo(performance.now())) render()
        return
      }
      if (event.code === 'KeyR') return restart()
      if (event.code === 'Escape' && !room.won) return session.running ? stop() : resume()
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
  el('#panel h2').textContent = room.won ? el('#title').textContent + ' · Cleared in ' + room.take + ' takes' : 'Paused'
  el('#resume').textContent = room.won ? 'Play again' : 'Resume'
  el('#resume').focus()
}

ensemble.closest('fieldset')!.onchange = () => {
  el('#intro p').textContent = ensemble.checked
    ? 'Record three echoes. Hold all three plates together.'
    : 'Record eight seconds. Let your echo hold the plate.'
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

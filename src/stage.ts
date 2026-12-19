import { layout, type RoomState } from './game/room.ts'
import { duration } from './game/loop.ts'
const tints = ['#83f6dd', '#b3a4ff', '#ffc16e']

const { floor, wall, gate } = layout
const mint = '#83f6dd'
const brass = '#ffc16e'
const cream = '#fff1cd'
const ink = '#100d24'

// Paint the scenery once. Collision surfaces and the circuit sit in front of it.
export function backdrop(ctx: CanvasRenderingContext2D, room: RoomState) {
  const { ledge, lift } = room
  const sky = ctx.createLinearGradient(0, 60, 0, 340)
  sky.addColorStop(0, '#181433')
  sky.addColorStop(1, '#86547e')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 800, 400)
  for (let i = 1; i < 95; i++) {
    ctx.fillStyle = i % 4 ? '#b3a4ff88' : '#ffc16e'
    ctx.fillRect(i * 197 % 800, 70 + i * i % 190, 2, 2)
  }
  ctx.save()
  ctx.translate(lift ? 150 : 486, 186)
  ctx.strokeStyle = '#eeaf9455'
  for (const r of [102, 96, 76, 33]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, 2 * Math.PI)
    ctx.stroke()
  }
  for (let i = 0; i < 60; i++) {
    ctx.rotate(Math.PI / 30)
    ctx.fillStyle = '#eeaf9466'
    ctx.fillRect(-1, 81, 2, i % 5 ? 5 : 13)
  }
  ctx.restore()
  for (let x = -16; x < 800; x += 54) {
    ctx.fillStyle = '#292047'
    ctx.fillRect(x, 274, 54, 66)
    ctx.fillStyle = '#48305a'
    ctx.beginPath()
    ctx.arc(x + 27, 274, 27, Math.PI, 2 * Math.PI)
    ctx.fill()
  }
  if (lift) {
    for (const x of [lift.x + 9, lift.x + lift.width - 12]) {
      ctx.fillStyle = '#292047'
      ctx.fillRect(x - 2, ledge, 7, floor - ledge)
      ctx.fillStyle = '#b3a4ff88'
      ctx.fillRect(x, ledge, 2, floor - ledge)
      for (let y = ledge; y < floor; y += 14) ctx.fillRect(x - 2, y, 6, 2)
    }
  }
  for (const [x, y, width] of [[0, floor, wall], [wall, ledge, 800 - wall]]) {
    ctx.fillStyle = ink
    ctx.fillRect(x, y, width, 400 - y)
    ctx.fillStyle = cream
    ctx.fillRect(x, y, width, 3)
    ctx.fillStyle = brass
    ctx.fillRect(x, y + 6, width, 1)
    for (let i = x + 12; i < x + width; i += 24) ctx.fillRect(i, y + 12, 3, 3)
  }
}

function drawLift(ctx: CanvasRenderingContext2D, { x, width, y }: NonNullable<RoomState['lift']>) {
  ctx.fillStyle = ink
  ctx.fillRect(x, y, width, 17)
  ctx.fillStyle = cream
  ctx.fillRect(x, y, width, 3)
  ctx.fillStyle = brass
  ctx.fillRect(x, y + 14, width, 2)
  for (const pin of [x + 9, x + width - 12]) ctx.fillRect(pin, y + 7, 4, 4)
  ctx.strokeStyle = brass
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const offset of [-12, 0, 12]) {
    const center = x + width / 2 + offset
    ctx.moveTo(center - 4, y + 11)
    ctx.lineTo(center, y + 7)
    ctx.lineTo(center + 4, y + 11)
  }
  ctx.stroke()
}

function drawPress(ctx: CanvasRenderingContext2D, room: RoomState) {
  const { hazard, ledge, tick } = room
  if (!hazard) return
  const { x, width, active, opensAt, closesAt } = hazard
  const center = x + width / 2
  const color = active ? brass : mint
  const bottom = active ? ledge : 80
  ctx.fillStyle = '#292047'
  ctx.fillRect(x, 60, width, bottom - 60)
  ctx.fillStyle = color
  for (const edge of [x, x + width - 3]) ctx.fillRect(edge, 60, 3, bottom - 60)
  ctx.fillRect(x, bottom - 6, width, 6)
  if (active) {
    ctx.strokeStyle = brass
    ctx.lineWidth = 5
    ctx.beginPath()
    for (let y = 73; y < bottom - 12; y += 20) {
      ctx.moveTo(x + 7, y)
      ctx.lineTo(center, y + 9)
      ctx.lineTo(x + width - 7, y)
    }
    ctx.stroke()
  } else {
    ctx.fillRect(x, ledge + 4, width, 4)
  }

  // Keep the crossing cue and its eight-second scale clear of the cast.
  ctx.font = 'bold 15px system-ui'
  ctx.fillText(room.failed ? 'PRESS · HIT' : active ? 'PRESS · STOP' : 'PRESS · GO →', center, ledge + 42)
  const scale = 144 / duration
  const left = center - 72
  const track = ledge + 55
  ctx.fillStyle = '#554573'
  ctx.fillRect(left, track, 144, 6)
  ctx.fillStyle = mint
  ctx.fillRect(left + opensAt * scale, track, (closesAt - opensAt) * scale, 6)
  ctx.fillStyle = cream
  ctx.fillRect(left + tick * scale - 1, track - 4, 2, 14)
}

export function drawRoom(ctx: CanvasRenderingContext2D, room: RoomState,
  live: CanvasImageSource, replay: CanvasImageSource[]) {
  ctx.clearRect(0, 0, 800, 400)
  const { ledge, lift } = room
  ctx.textAlign = 'center'
  if (lift) drawLift(ctx, lift)
  drawPress(ctx, room)
  const color = room.open ? mint : brass
  const occupied = room.occupied
  ctx.font = 'bold 14px system-ui'
  ctx.lineWidth = 3
  room.plates.forEach(({ x, y, width }, i) => {
    const down = occupied[i]
    const center = x + width / 2
    ctx.fillStyle = ctx.strokeStyle = down ? mint : brass
    ctx.fillRect(x, y - (down ? 3 : 10), width, down ? 4 : 10)
    ctx.setLineDash(down ? [] : [5, 5])
    ctx.beginPath()
    ctx.moveTo(center, y)
    ctx.lineTo(center, 329)
    ctx.stroke()
    if (room.ensemble) {
      ctx.fillStyle = ink
      ctx.fillRect(center - 11, y + 5, 22, 17)
      ctx.fillStyle = down ? mint : cream
      ctx.fillText(down ? '✓' : String.fromCharCode(65 + i), center, y + 18)
    }
  })
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.setLineDash(room.open ? [] : [6, 6])
  ctx.beginPath()
  const first = room.plates[0]
  ctx.moveTo(first.x + first.width / 2, 329)
  ctx.lineTo(688, 329)
  ctx.lineTo(688, ledge)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.textAlign = 'center'
  ctx.font = '700 15px system-ui'
  if (room.open) {
    for (let x = 260; x < 680; x += 56) ctx.fillText('❯', x, 334)
  }
  const top = Math.max(99, ledge - 111)
  ctx.fillStyle = '#100d2499'
  ctx.fillRect(gate, top, 76, ledge - top)
  ctx.strokeRect(gate, top, 76, ledge - top)
  ctx.fillStyle = color
  ctx.fillText(room.open ? 'OPEN' : 'CLOSED', 688, top - 13)
  if (room.open) {
    ctx.font = 'bold 36px system-ui'
    ctx.fillText('→', 688, Math.floor((top + ledge) / 2) + 10)
  } else {
    for (let x = 665; x < 725; x += 15) ctx.fillRect(x, top + 1, 4, ledge - top - 1)
  }

  const echoes = room.echoes
  function actor(pose: RoomState['player'], image: CanvasImageSource, slot = -1) {
    const { x, y, facing } = pose
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(facing, 1)
    ctx.drawImage(image, -39, -48, 56, 50)
    ctx.restore()
    // Keep only the foremost tag when performers overlap.
    if (slot >= 0 && [...echoes.slice(slot + 1), room.player].some(other =>
      Math.abs(other.x - x) < 62 && Math.abs(other.y - y) < 70)) return
    ctx.font = 'bold 14px system-ui'
    const label = slot >= 0 ? 'Echo ' + (slot + 1) : 'You'
    ctx.lineWidth = 4
    ctx.strokeStyle = ink
    const tagY = Math.max(76, y - 55)
    ctx.strokeText(label, x, tagY)
    ctx.fillStyle = tints[slot] ?? cream
    ctx.fillText(label, x, tagY)
  }
  echoes.forEach((pose, i) => actor(pose, replay[i], i))
  actor(room.player, live)
}

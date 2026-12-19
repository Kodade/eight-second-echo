import Phaser from 'phaser'
import { duration, plate, ticksPerSecond } from './game/loop.ts'
import './style.css'

class Room extends Phaser.Scene {
  create() {
    const pen = this.add.graphics()
    pen.fillStyle(0x394566).fillRect(24, 306, 752, 28).fillRect(372, 223, 152, 25)
    pen.fillStyle(0xffc366).fillRect(plate.x, 295, plate.width, 11)
    pen.fillStyle(0x85ede8, 0.6).fillRect(201, 250, 30, 45)
    pen.fillStyle(0xfff6df).fillRect(408, 178, 30, 45)
    pen.lineStyle(7, 0x85ede8).strokeRect(655, 192, 78, 111)
    for (let i = 0; i < duration / ticksPerSecond; i++) {
      pen.fillStyle(i < 3 ? 0xffc366 : 0x455774).fillRect(36 + i * 92, 42, 83, 10)
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, width: 800, height: 400, parent: 'scene',
  backgroundColor: '#211e3a', audio: { noAudio: true }, scene: Room,
})

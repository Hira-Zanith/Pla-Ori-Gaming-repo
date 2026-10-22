import Phaser from 'phaser'
import { STAGES, activateSurge, continueRun, createRun, pauseRun, resumeRun, snapshotRun, startRun, stepRun } from './rules'

export const MONSOON_STATE = 'monsoon:state'
export const MONSOON_COMMAND = 'monsoon:command'
export const MONSOON_AUDIO = 'monsoon:audio'

export default class MonsoonScene extends Phaser.Scene {
  constructor() {
    super('MonsoonScene')
  }

  create() {
    this.run = createRun()
    this.virtualKeys = new Set()
    this.objects = new Map()
    this.lastSignature = ''
    this.nextPublish = 0
    this.lastStage = -1
    this.motionReduced = this.registry.get('monsoon:reducedMotion') ?? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
    this.createTextures()
    this.createWorld()
    this.cursors = this.input.keyboard.createCursorKeys()
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE,P,R,ESC')
    this.commandHandler = (command) => this.onCommand(command)
    this.game.events.on(MONSOON_COMMAND, this.commandHandler)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(MONSOON_COMMAND, this.commandHandler)
      this.virtualKeys.clear()
      this.objects.clear()
    })
    this.renderWorld()
    this.publish(true)
  }

  makeTexture(key, width, height, draw) {
    if (this.textures.exists(key)) return
    const art = this.make.graphics({ x: 0, y: 0, add: false })
    draw(art)
    art.generateTexture(key, width, height)
    art.destroy()
  }

  createTextures() {
    this.makeTexture('monsoon-boat', 60, 94, (art) => {
      art.fillStyle(0x071c24, 0.45).fillEllipse(30, 52, 51, 79)
      art.fillStyle(0xc69b64).fillPoints([{ x: 30, y: 4 }, { x: 49, y: 30 }, { x: 46, y: 75 }, { x: 30, y: 88 }, { x: 14, y: 75 }, { x: 11, y: 30 }], true)
      art.fillStyle(0x725747).fillPoints([{ x: 30, y: 14 }, { x: 41, y: 33 }, { x: 39, y: 72 }, { x: 30, y: 80 }, { x: 21, y: 72 }, { x: 19, y: 33 }], true)
      art.lineStyle(2, 0xe1bb83).lineBetween(17, 38, 43, 38).lineBetween(18, 66, 42, 66)
      art.fillStyle(0xe3b57e).fillCircle(30, 41, 8)
      art.fillStyle(0x2e5b65).fillRoundedRect(22, 46, 16, 17, 5)
      art.fillStyle(0xd78365).fillRect(23, 47, 16, 5).fillRect(35, 49, 5, 12)
      art.fillStyle(0xf2d9a8).fillRect(26, 47, 2, 5).fillRect(32, 47, 2, 5)
      art.fillStyle(0xb5a171).fillEllipse(30, 37, 23, 11)
      art.fillStyle(0xf3ca85).fillRoundedRect(23, 65, 14, 10, 2)
      art.lineStyle(1, 0x815840).lineBetween(23, 65, 30, 71).lineBetween(37, 65, 30, 71)
      art.fillStyle(0xffdfa0).fillCircle(30, 20, 3)
    })
    this.makeTexture('monsoon-parcel', 54, 54, (art) => {
      for (let radius = 26; radius > 10; radius -= 4) art.fillStyle(0xffce81, 0.055).fillCircle(27, 27, radius)
      art.fillStyle(0xe2ad69).fillRoundedRect(12, 14, 30, 25, 4)
      art.fillStyle(0xf5d79f).fillRoundedRect(14, 16, 26, 21, 3)
      art.lineStyle(2, 0xb67f51).lineBetween(14, 17, 27, 28).lineBetween(40, 17, 27, 28)
      art.fillStyle(0xd57c62).fillRect(25, 14, 4, 25)
      art.fillStyle(0x9b654e).fillCircle(27, 27, 3)
    })
    this.makeTexture('monsoon-rock', 72, 63, (art) => {
      art.fillStyle(0x091f32, 0.4).fillEllipse(36, 39, 66, 39)
      art.fillStyle(0x5c7788).fillPoints([{ x: 9, y: 37 }, { x: 15, y: 17 }, { x: 35, y: 8 }, { x: 57, y: 18 }, { x: 64, y: 38 }, { x: 47, y: 49 }, { x: 23, y: 47 }], true)
      art.fillStyle(0x7794a0).fillTriangle(15, 20, 35, 8, 31, 33)
      art.fillStyle(0x39516b).fillTriangle(35, 8, 57, 18, 64, 38)
      art.lineStyle(2, 0xa1b5b8, 0.35).lineBetween(19, 19, 30, 15)
    })
    this.makeTexture('monsoon-log', 104, 51, (art) => {
      art.fillStyle(0x071f32, 0.4).fillEllipse(52, 33, 101, 29)
      art.fillStyle(0x6f6259).fillRoundedRect(8, 11, 85, 25, 10)
      art.fillStyle(0x9a8570).fillEllipse(12, 23, 17, 25)
      art.fillStyle(0x524c49).fillEllipse(12, 23, 10, 17)
      art.lineStyle(2, 0xb1a18a, 0.45).lineBetween(24, 17, 77, 17).lineBetween(29, 29, 83, 29)
      art.fillStyle(0x557764).fillEllipse(59, 12, 25, 8)
    })
    this.makeTexture('monsoon-leaf', 28, 16, (art) => {
      art.fillStyle(0x70917c, 0.45).fillEllipse(14, 8, 26, 10)
      art.lineStyle(1, 0xa9b493, 0.4).lineBetween(4, 8, 24, 8)
    })
  }

  createWorld() {
    this.water = this.add.rectangle(480, 300, 960, 600, 0x123f49).setDepth(0)
    this.bankArt = this.add.graphics().setDepth(2)
    this.currentArt = this.add.graphics().setDepth(1)
    this.scenery = this.add.graphics().setDepth(5)
    this.weather = this.add.graphics().setDepth(100)
    this.glow = this.add.circle(480, 465, 72, 0xffd398, 0.05).setDepth(6)
    this.wake = this.add.graphics().setDepth(4)
    this.boat = this.add.image(480, 465, 'monsoon-boat').setDepth(20).setScale(0.82)
    this.riverCaption = this.add.text(480, 50, '', { fontFamily: 'Georgia, serif', fontSize: '15px', color: '#d1d9c5', letterSpacing: 4 }).setOrigin(0.5).setDepth(101)
    this.captionLine = this.add.text(480, 76, '', { fontFamily: 'Arial, sans-serif', fontSize: '8px', color: '#9fb7b3', letterSpacing: 3 }).setOrigin(0.5).setDepth(101)
    this.leaves = Array.from({ length: 28 }, (_, index) => {
      const leaf = this.add.image(170 + (index * 113) % 620, (index * 97) % 640, 'monsoon-leaf').setDepth(3)
      leaf.rotation = index * 0.9
      return { image: leaf, x: leaf.x, baseY: leaf.y }
    })
  }

  drawBanks(stage) {
    const art = this.bankArt.clear()
    art.fillStyle(stage.bank).fillPoints([{ x: 0, y: 0 }, { x: 150, y: 0 }, { x: 178, y: 125 }, { x: 145, y: 290 }, { x: 153, y: 470 }, { x: 135, y: 600 }, { x: 0, y: 600 }], true)
    art.fillPoints([{ x: 810, y: 0 }, { x: 960, y: 0 }, { x: 960, y: 600 }, { x: 825, y: 600 }, { x: 808, y: 410 }, { x: 818, y: 250 }, { x: 793, y: 100 }], true)
    art.lineStyle(4, 0x6a8a72, 0.3).lineBetween(150, 0, 178, 125).lineBetween(178, 125, 145, 290).lineBetween(145, 290, 153, 470).lineBetween(153, 470, 135, 600)
    art.lineBetween(810, 0, 793, 100).lineBetween(793, 100, 818, 250).lineBetween(818, 250, 808, 410).lineBetween(808, 410, 825, 600)
    for (let i = 0; i < 38; i++) {
      const x = i % 2 ? 27 + (i * 23) % 105 : 843 + (i * 29) % 110
      const y = (i * 61) % 620
      art.fillStyle(i % 3 ? 0x315d48 : 0x42694f, 0.8).fillEllipse(x, y, 43 + i % 3 * 8, 39)
      art.fillStyle(0x557558, 0.6).fillEllipse(x - 4, y - 9, 22, 17)
      art.lineStyle(1, 0x7e9471, 0.45).lineBetween(x + 10, y + 10, x + 15, y - 18)
    }
    // Small homes and amber windows along the banks give each route a destination.
    for (const [x, y, mirror] of [[65, 95, false], [895, 280, true], [56, 475, false]]) {
      art.fillStyle(0x123137).fillRect(x - 24, y + 15, 48, 25)
      art.fillStyle(0x826b54).fillRect(x - 25, y - 15, 50, 39)
      art.fillStyle(0x364f48).fillTriangle(x - 35, y - 15, x + 35, y - 15, x, y - 42)
      art.fillStyle(0xf2c783, 0.9).fillRect(x - 13, y - 3, 9, 12).fillRect(x + 6, y - 3, 9, 12)
      art.fillStyle(0x7d7760).fillRect(mirror ? x - 78 : x + 23, y + 17, 55, 9)
      art.lineStyle(2, 0x9d9778).lineBetween(mirror ? x - 78 : x + 78, y + 17, mirror ? x - 78 : x + 78, y + 40)
    }
    this.water.setFillStyle(stage.water)
    this.riverCaption.setText(stage.name)
    this.captionLine.setText(stage.subtitle.toUpperCase())
  }

  renderWorld() {
    const run = this.run
    const stage = STAGES[run.stage]
    if (this.lastStage !== run.stage) {
      this.drawBanks(stage)
      this.lastStage = run.stage
    }
    const distance = run.totalElapsed / 1000 * stage.speed
    const decorativeDistance = this.motionReduced ? 0 : distance
    const current = this.currentArt.clear()
    for (let i = 0; i < 40; i++) {
      const x = 195 + (i * 137) % 570
      const y = ((i * 83 + decorativeDistance * 0.5) % 690) - 45
      current.lineStyle(i % 3 ? 1 : 2, 0x8bc0ba, i % 4 ? 0.06 : 0.14)
      current.beginPath().moveTo(x - 22, y).lineTo(x, y + 3).lineTo(x + 27, y + 1).strokePath()
    }
    this.leaves.forEach(({ image, x, baseY }, index) => {
      image.setPosition(x + (this.motionReduced ? 0 : Math.sin(distance / 300 + index) * 14), (baseY + decorativeDistance * 0.6) % 660 - 30)
    })
    this.drawScenery(decorativeDistance)
    const surging = run.phase === 'playing' && run.elapsed < run.surgeUntil
    this.boat.setPosition(run.player.x, run.player.y)
    this.boat.setAlpha(run.phase === 'playing' && run.elapsed < run.invulnerableUntil && Math.floor(run.elapsed / 100) % 2 ? 0.45 : 1)
    this.boat.setTint(surging ? 0xffedc0 : 0xffffff)
    this.boat.rotation = this.motionReduced ? 0 : (this.lastInputX || 0) * 0.08
    this.glow.setPosition(run.player.x, run.player.y).setAlpha(surging ? 0.2 : 0.045).setScale(surging ? 1.35 : 1)
    const wake = this.wake.clear()
    for (let i = 0; i < 5; i++) {
      const offset = (decorativeDistance / 3 + i * 17) % 85
      wake.lineStyle(2, surging ? 0xffdaa0 : 0xc1e3d6, (1 - offset / 85) * 0.22)
      wake.strokeEllipse(run.player.x, run.player.y + 27 + offset, 22 + offset * 0.48, 8 + offset * 0.1)
    }
    const alive = new Set()
    for (const object of run.objects) {
      alive.add(object.id)
      let image = this.objects.get(object.id)
      if (!image) {
        image = this.add.image(object.x, object.y, `monsoon-${object.type}`).setDepth(object.type === 'parcel' ? 15 : 12)
        this.objects.set(object.id, image)
      }
      image.setPosition(object.x, object.y)
      image.rotation = object.type === 'log' ? -0.18 : object.type === 'parcel' && !this.motionReduced ? Math.sin(run.totalElapsed / 450 + object.id) * 0.07 : 0
    }
    for (const [id, image] of this.objects) {
      if (!alive.has(id)) { image.destroy(); this.objects.delete(id) }
    }
    const rain = this.weather.clear()
    if (run.stage > 0 && !this.motionReduced) {
      rain.lineStyle(1, 0xabc4d5, run.stage === 1 ? 0.14 : 0.08)
      for (let i = 0; i < 35; i++) {
        const x = (i * 173 + distance * 0.13) % 1000
        const y = (i * 89 + distance * 1.8) % 650 - 25
        rain.lineBetween(x, y, x - 7, y + 19)
      }
    }
  }

  drawScenery(distance) {
    const art = this.scenery.clear()
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0
      const x = side ? 155 + (i * 11) % 27 : 790 - (i * 13) % 23
      const y = ((i * 137 + distance * 0.8) % 740) - 70
      art.fillStyle(0x56886b, 0.65).fillEllipse(x, y, 23, 10)
      if (i % 3 === 0) art.fillStyle(0xe0b99d, 0.85).fillEllipse(x + 1, y - 2, 8, 5)
      art.lineStyle(2, 0x7b9972, 0.4).lineBetween(x + (side ? -14 : 14), y, x + (side ? -18 : 18), y - 31)
    }
    if (this.run.elapsed > 22000) {
      const dockY = -80 + (this.run.elapsed - 22000) / 6000 * 210
      art.fillStyle(0x635e4b).fillRect(780, dockY, 180, 18)
      art.lineStyle(2, 0xc2ac7e).lineBetween(782, dockY, 960, dockY)
      for (let i = 0; i < 3; i++) {
        const x = 795 + i * 57
        art.fillStyle(0xcba673).fillRect(x, dockY - 35, 4, 39)
        art.fillStyle(0xf5cb80, 0.12).fillCircle(x + 2, dockY - 33, 23)
        art.fillStyle(0xffd48b).fillRoundedRect(x - 3, dockY - 40, 10, 15, 3)
      }
    }
  }

  resetControls() {
    this.virtualKeys.clear()
    this.input.keyboard.resetKeys()
    this.lastInputX = 0
  }

  onCommand(command = {}) {
    const run = this.run
    if (command.type === 'release') {
      this.resetControls()
      return
    }
    if (command.type === 'settings') {
      this.motionReduced = Boolean(command.reducedMotion)
      this.renderWorld()
      return
    }
    if (command.type === 'move') {
      if (run.phase === 'playing' && ['left', 'right', 'up', 'down'].includes(command.direction)) {
        if (command.isDown) this.virtualKeys.add(command.direction)
        else this.virtualKeys.delete(command.direction)
      }
      return
    }
    if (command.type === 'start') startRun(run)
    else if (command.type === 'pause') pauseRun(run)
    else if (command.type === 'resume') resumeRun(run)
    else if (command.type === 'continue') continueRun(run)
    else if (command.type === 'restart' && ['won', 'lost', 'paused', 'harbor'].includes(run.phase)) {
      this.run = createRun()
      startRun(this.run)
      this.lastStage = -1
    } else if (command.type === 'surge') activateSurge(run)
    if (command.type !== 'surge') this.resetControls()
    this.drainAudio()
    this.renderWorld()
    this.publish(true)
  }

  drainAudio() {
    for (const cue of this.run.cues.splice(0)) {
      this.game.events.emit(MONSOON_AUDIO, { cue })
      if (cue === 'hit' && !this.motionReduced) this.cameras.main.shake(130, 0.003)
    }
  }

  publish(force = false) {
    const state = snapshotRun(this.run)
    const signature = JSON.stringify(state)
    if (force || this.lastSignature !== signature) {
      this.lastSignature = signature
      this.game.events.emit(MONSOON_STATE, state)
    }
  }

  update(time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.P)) this.onCommand({ type: this.run.phase === 'playing' ? 'pause' : 'resume' })
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC) && this.run.phase === 'playing') this.onCommand({ type: 'pause' })
    if (Phaser.Input.Keyboard.JustDown(this.keys.R) && ['won', 'lost'].includes(this.run.phase)) this.onCommand({ type: 'restart' })
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.onCommand({ type: 'surge' })
    const input = {
      left: this.keys.A.isDown || this.cursors.left.isDown || this.virtualKeys.has('left'),
      right: this.keys.D.isDown || this.cursors.right.isDown || this.virtualKeys.has('right'),
      up: this.keys.W.isDown || this.cursors.up.isDown || this.virtualKeys.has('up'),
      down: this.keys.S.isDown || this.cursors.down.isDown || this.virtualKeys.has('down'),
    }
    this.lastInputX = Number(input.right) - Number(input.left)
    const beforePhase = this.run.phase
    stepRun(this.run, delta, input)
    if (beforePhase !== this.run.phase) this.resetControls()
    this.drainAudio()
    this.renderWorld()
    if (time >= this.nextPublish || beforePhase !== this.run.phase) {
      this.publish()
      this.nextPublish = time + 100
    }
  }
}

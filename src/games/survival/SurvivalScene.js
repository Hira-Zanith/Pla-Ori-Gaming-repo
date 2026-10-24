import Phaser from 'phaser'
import { WORLD, createRun, pauseRun, resumeRun, snapshotRun, startRun, stepRun } from './engine.js'

export const SURVIVOR_STATE = 'survivor:state'
export const SURVIVOR_COMMAND = 'survivor:command'
export const SURVIVOR_SOUND = 'survivor:sound'

const ENEMY_COLORS = { crawler: 0xf07876, runner: 0xe9b86a, brute: 0xb495dc }
const MAX_SPARKS = 96

// Consume the edge even when the browser is repeating a held key. resetKeys()
// must not turn native key repeat into repeated pause/resume commands.
function freshPress(key) {
  const pressed = Phaser.Input.Keyboard.JustDown(key)
  return pressed && !key.originalEvent?.repeat
}

export default class SurvivalScene extends Phaser.Scene {
  constructor() { super('SurvivalScene') }

  create() {
    this.run = createRun()
    this.reducedMotion = this.registry.get('survivor:reducedMotion') === true
    this.virtualInput = { x: 0, y: 0 }
    this.enemyImages = new Map()
    this.bulletImages = new Map()
    this.pickupImages = new Map()
    this.sparks = []
    this.nextPublish = 0
    this.lastSignature = ''
    this.damageFlashUntil = 0
    this.pickupNoticeUntil = 0
    this.createTextures()
    this.createWorld()
    this.keys = this.input.keyboard.addKeys('W,A,S,D,ESC,P,R')
    this.cursors = this.input.keyboard.createCursorKeys()
    this.commandHandler = (command) => this.onCommand(command)
    this.resizeHandler = () => this.resizeWorld()
    this.game.events.on(SURVIVOR_COMMAND, this.commandHandler)
    this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeHandler)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this)
    this.resizeWorld()
    this.renderWorld()
    this.publish(true)
  }

  texture(key, width, height, draw) {
    if (this.textures.exists(key)) return
    const art = this.make.graphics({ x: 0, y: 0, add: false })
    draw(art)
    art.generateTexture(key, width, height)
    art.destroy()
  }

  createTextures() {
    this.texture('survivor-ground', 256, 256, (art) => {
      art.fillStyle(0x152822).fillRect(0, 0, 256, 256)
      // A deterministic texture keeps reruns consistent and never needs an asset.
      for (let i = 0; i < 115; i++) {
        const x = (i * 71 + 19) % 256
        const y = (i * 113 + 37) % 256
        art.fillStyle(i % 3 ? 0x254035 : 0x0d1e1b, 0.42)
        art.fillEllipse(x, y, 5 + i % 9, 2 + i % 4)
        if (i % 4 === 0) {
          art.lineStyle(1, 0x41604a, 0.32)
          art.lineBetween(x, y, x - 2, y - 5).lineBetween(x + 2, y + 1, x + 4, y - 3)
        }
      }
    })
    this.texture('survivor-tree', 132, 145, (art) => {
      art.fillStyle(0x061713, 0.45).fillEllipse(70, 113, 114, 48)
      art.fillStyle(0x4c4935).fillRoundedRect(59, 72, 14, 60, 4)
      art.fillStyle(0x172f25).fillCircle(40, 70, 32).fillCircle(83, 65, 37).fillCircle(65, 39, 35)
      art.fillStyle(0x254a34).fillCircle(42, 54, 26).fillCircle(78, 47, 29).fillCircle(62, 24, 23)
      art.fillStyle(0x385c3d).fillEllipse(49, 37, 31, 22).fillEllipse(77, 31, 22, 17)
      art.lineStyle(2, 0x6c7851, 0.22).lineBetween(63, 68, 57, 43).lineBetween(63, 68, 81, 53)
    })
    for (let frame = 0; frame < 3; frame++) this.texture(`survivor-ranger-${frame}`, 58, 66, (art) => {
      const stride = frame === 1 ? 3 : frame === 2 ? -3 : 0
      art.fillStyle(0x182c2a).fillRoundedRect(16, 42 + stride, 10, 15, 3).fillRoundedRect(32, 42 - stride, 10, 15, 3)
      art.fillStyle(0x91b5a0).fillRoundedRect(17, 35, 23, 12, 4)
      art.fillStyle(0x3e5e4c).fillRoundedRect(8, 25, 13, 22, 4)
      art.fillStyle(0x74a393).fillRoundedRect(17, 24, 27, 20, 7)
      art.fillStyle(0xc6dbbb).fillRoundedRect(14, 29, 8, 15, 4).fillRoundedRect(39, 29, 8, 13, 4)
      art.fillStyle(0xc9d8bd).fillCircle(29, 20, 14)
      art.fillStyle(0x809b88).fillEllipse(29, 13, 29, 16)
      art.fillStyle(0x172f2e).fillRoundedRect(19, 18, 22, 9, 4)
      art.fillStyle(0x69eed0).fillRect(23, 21, 14, 3)
      art.fillStyle(0xd6ad6c).fillRoundedRect(18, 31, 23, 5, 2)
      art.fillStyle(0x456956).fillRect(25, 36, 9, 7)
    })
    this.texture('survivor-weapon', 48, 18, (art) => {
      art.fillStyle(0x0b1719).fillRoundedRect(7, 6, 33, 9, 2)
      art.fillStyle(0x8a9d94).fillRoundedRect(9, 3, 27, 7, 2)
      art.fillStyle(0xd5d8b3).fillRect(34, 5, 11, 4)
      art.fillStyle(0x5ddabc).fillRect(18, 4, 9, 2)
      art.fillStyle(0xa78b62).fillRoundedRect(3, 7, 11, 8, 2)
    })
    this.texture('survivor-crawler', 54, 50, (art) => {
      art.lineStyle(3, 0x9e5052)
      for (let y = 12; y <= 38; y += 13) {
        art.lineBetween(19, y, 7, y - 7).lineBetween(7, y - 7, 3, y)
        art.lineBetween(30, y, 43, y - 5).lineBetween(43, y - 5, 49, y + 2)
      }
      art.fillStyle(0x633b43).fillEllipse(25, 27, 29, 34)
      art.fillStyle(0xa5595a).fillEllipse(24, 23, 24, 29)
      art.fillStyle(0xcd7873).fillEllipse(21, 19, 12, 20)
      art.fillStyle(0x2f292d).fillEllipse(35, 23, 18, 17)
      art.fillStyle(0xffce9b).fillCircle(37, 19, 2.6).fillCircle(39, 26, 2.6)
      art.lineStyle(2, 0xdca18a).lineBetween(42, 19, 49, 17).lineBetween(44, 27, 50, 30)
    })
    this.texture('survivor-runner', 58, 44, (art) => {
      art.lineStyle(2, 0xb18a52)
      for (let y = 12; y <= 32; y += 10) {
        art.lineBetween(23, y, 6, y - 8).lineBetween(6, y - 8, 2, y - 2)
        art.lineBetween(32, y, 44, y + 6).lineBetween(44, y + 6, 51, y + 4)
      }
      art.fillStyle(0xb5874a).fillPoints([{ x: 10, y: 23 }, { x: 25, y: 8 }, { x: 40, y: 16 }, { x: 55, y: 23 }, { x: 38, y: 31 }, { x: 25, y: 36 }], true)
      art.fillStyle(0xe2b76c).fillTriangle(12, 22, 27, 11, 39, 22)
      art.fillStyle(0x6a553c).fillTriangle(15, 25, 36, 26, 26, 33)
      art.fillStyle(0xffe4a4).fillTriangle(39, 18, 56, 22, 39, 24)
      art.fillStyle(0x332c22).fillCircle(35, 18, 3).fillCircle(35, 26, 3)
    })
    this.texture('survivor-brute', 80, 80, (art) => {
      art.fillStyle(0x242430).fillRoundedRect(7, 22, 19, 39, 7).fillRoundedRect(54, 22, 19, 39, 7)
      art.fillStyle(0x776183).fillPoints([{ x: 19, y: 25 }, { x: 32, y: 8 }, { x: 55, y: 13 }, { x: 66, y: 37 }, { x: 57, y: 65 }, { x: 28, y: 70 }, { x: 14, y: 48 }], true)
      art.lineStyle(2, 0xc2aac7, 0.7).strokePoints([{ x: 20, y: 26 }, { x: 33, y: 13 }, { x: 50, y: 16 }, { x: 61, y: 35 }], false)
      art.fillStyle(0xa38caf).fillTriangle(23, 27, 35, 15, 36, 38)
      art.fillStyle(0x423a54).fillRoundedRect(41, 29, 26, 24, 7)
      art.fillStyle(0xe7b6d4).fillRect(51, 32, 8, 4).fillRect(51, 44, 8, 4)
      art.fillStyle(0x66516e).fillTriangle(22, 27, 11, 8, 37, 20).fillTriangle(22, 60, 13, 75, 40, 65)
      art.fillStyle(0xc0a4bd).fillTriangle(58, 23, 64, 12, 67, 34)
    })
    this.texture('survivor-bullet', 22, 10, (art) => {
      art.fillStyle(0xa6efd2, 0.13).fillEllipse(10, 5, 22, 10)
      art.fillStyle(0x75d7b9, 0.6).fillRoundedRect(1, 3, 16, 4, 2)
      art.fillStyle(0xf0f5cb).fillRoundedRect(10, 3, 10, 4, 2)
    })
    this.texture('survivor-medkit', 46, 46, (art) => {
      art.fillStyle(0x7cf1b5, 0.1).fillCircle(23, 23, 23)
      art.fillStyle(0x101e1e).fillRoundedRect(8, 11, 31, 28, 6)
      art.fillStyle(0x6fae87).fillRoundedRect(9, 9, 28, 27, 5)
      art.fillStyle(0xaed4a2).fillRoundedRect(13, 11, 20, 21, 3)
      art.lineStyle(2, 0x5a906f).strokeRoundedRect(18, 4, 10, 8, 2)
      art.fillStyle(0xf4f1c9).fillRect(20, 14, 6, 16).fillRect(15, 19, 16, 6)
    })
  }

  createWorld() {
    this.cameras.main.setBackgroundColor('#10211e')
    this.add.tileSprite(0, 0, WORLD.width, WORLD.height, 'survivor-ground').setOrigin(0).setDepth(-20)
    const land = this.add.graphics().setDepth(-15)
    // Old access roads guide the eye but never imply impassable collisions.
    land.lineStyle(132, 0x27362c, 0.6)
    land.beginPath().moveTo(0, 920).lineTo(580, 780).lineTo(900, 690).lineTo(1240, 560).lineTo(1800, 600).strokePath()
    land.lineStyle(70, 0x354133, 0.2)
    land.beginPath().moveTo(900, 0).lineTo(980, 420).lineTo(900, 690).lineTo(770, 1100).lineTo(800, 1400).strokePath()
    for (let i = 0; i < 92; i++) {
      const x = (i * 193 + 103) % WORLD.width
      const y = (i * 137 + 49) % WORLD.height
      land.fillStyle(i % 2 ? 0x37513a : 0x203b2c, 0.5).fillEllipse(x, y, 18 + i % 35, 7 + i % 13)
      if (i % 3 === 0) land.fillStyle(0x8b8c61, 0.3).fillCircle(x + 7, y + 2, 1.4)
    }
    const station = this.add.graphics().setDepth(-12)
    const cx = WORLD.width / 2
    const cy = WORLD.height / 2
    station.lineStyle(3, 0x61705b, 0.55).strokeCircle(cx, cy, 112)
    station.lineStyle(1, 0x90b593, 0.18).strokeCircle(cx, cy, 94)
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6
      station.lineStyle(3, 0x8d9570, 0.4).lineBetween(cx + Math.cos(angle) * 102, cy + Math.sin(angle) * 102, cx + Math.cos(angle) * 112, cy + Math.sin(angle) * 112)
    }
    station.lineStyle(1, 0x94b29a, 0.18).lineBetween(cx - 130, cy, cx + 130, cy).lineBetween(cx, cy - 130, cx, cy + 130)
    this.add.text(cx, cy + 67, 'RELAY  /  07', { fontFamily: 'monospace', fontSize: '12px', color: '#758b73', letterSpacing: 3 }).setOrigin(0.5).setDepth(-10).setAlpha(0.7)
    const ruins = this.add.graphics().setDepth(-10)
    for (const [x, y, length, horizontal] of [[460, 380, 155, true], [1300, 880, 170, true], [350, 1020, 110, false], [1380, 320, 110, false]]) {
      for (let step = 0; step < length; step += 29) {
        const xx = x + (horizontal ? step : 0)
        const yy = y + (horizontal ? 0 : step)
        ruins.fillStyle(0x0d201a, 0.5).fillRoundedRect(xx + 4, yy + 8, horizontal ? 27 : 20, horizontal ? 20 : 27, 3)
        ruins.fillStyle(0x415346).fillRoundedRect(xx, yy, horizontal ? 25 : 18, horizontal ? 17 : 25, 3)
        ruins.lineStyle(1, 0x718168, 0.5).lineBetween(xx + 2, yy + 2, xx + (horizontal ? 20 : 13), yy + 2)
        ruins.fillStyle(0x416347).fillCircle(xx + 4, yy + 13, 5)
      }
    }
    // Trees remain at the perimeter; enemies and useful pickups stay readable.
    for (let i = 0; i < 72; i++) {
      const side = i % 4
      const along = (i * 173 + 80) % (side % 2 ? WORLD.height : WORLD.width)
      const inset = 4 + i % 3 * 17
      const x = side === 1 ? WORLD.width - inset : side === 3 ? inset : along
      const y = side === 0 ? inset : side === 2 ? WORLD.height - inset : along
      this.add.image(x, y, 'survivor-tree').setScale(0.75 + i % 4 * 0.09).setAlpha(0.8).setDepth(-7)
    }
    const boundary = this.add.graphics().setDepth(-5)
    boundary.lineStyle(2, 0x83a17e, 0.25).strokeRect(12, 12, WORLD.width - 24, WORLD.height - 24)
    this.heroGlow = this.add.circle(cx, cy, 48, 0x75efc5, 0.04).setDepth(3)
    this.heroShadow = this.add.ellipse(cx, cy + 13, 40, 16, 0x04110e, 0.48).setDepth(5)
    this.hero = this.add.image(cx, cy - 9, 'survivor-ranger-0').setDepth(30)
    this.weapon = this.add.image(cx + 6, cy - 3, 'survivor-weapon').setOrigin(0.2, 0.5).setDepth(31)
    this.markerArt = this.add.graphics().setDepth(28)
    this.effectArt = this.add.graphics().setDepth(40)
    this.pickupNotice = this.add.text(cx, cy, 'HEALTH RESTORED', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', fontStyle: 'bold',
      color: '#c9f5b9', stroke: '#0a2119', strokeThickness: 4,
    }).setOrigin(0.5, 1).setDepth(45).setVisible(false)
    this.damageOverlay = this.add.rectangle(0, 0, 1, 1, 0xad4550, 0).setOrigin(0).setScrollFactor(0).setDepth(100)
  }

  resizeWorld() {
    const camera = this.cameras.main
    const width = this.scale.width
    const height = this.scale.height
    // Keep enough of the encounter visible on narrow portrait and short
    // landscape screens, while retaining readable sprites and world edges.
    const viewportZoom = Phaser.Math.Clamp(Math.min(width / 680, height / 520), 0.6, 1)
    const worldZoom = Math.max(width / WORLD.width, height / WORLD.height)
    camera.setZoom(Math.max(viewportZoom, worldZoom))
    camera.setBounds(0, 0, WORLD.width, WORLD.height)
    camera.centerOn(this.run.player.x, this.run.player.y)
    // Rectangle coordinates are camera-space and need to include the zoom span.
    this.damageOverlay.setPosition(-width, -height).setSize(width * 3, height * 3)
  }

  syncImages(items, images, texture, update) {
    const active = new Set()
    for (const item of items) {
      active.add(item.id)
      let image = images.get(item.id)
      if (!image) {
        image = this.add.image(item.x, item.y, typeof texture === 'function' ? texture(item) : texture)
        images.set(item.id, image)
      }
      image.setPosition(item.x, item.y)
      update(image, item)
    }
    for (const [id, image] of images) {
      if (!active.has(id)) { image.destroy(); images.delete(id) }
    }
  }

  renderWorld() {
    const { player, time, phase } = this.run
    const moving = Math.hypot(player.vx, player.vy) > 12 && phase === 'playing'
    const frame = moving ? 1 + Math.floor(time / 150) % 2 : 0
    const bob = moving && !this.reducedMotion ? Math.sin(time / 90) * 1.5 : 0
    const angle = Number.isFinite(player.angle) ? player.angle : 0
    const invulnerable = phase === 'playing' && player.invulnerableUntil > time
    this.hero.setTexture(`survivor-ranger-${frame}`).setPosition(player.x, player.y - 9 + bob).setFlipX(Math.cos(angle) < 0)
    this.hero.setTint(invulnerable ? 0xffd6bb : 0xffffff)
    this.hero.setAlpha(invulnerable && !this.reducedMotion && Math.floor(time / 100) % 2 ? 0.55 : 1)
    this.weapon.setPosition(player.x + Math.cos(angle) * 7, player.y - 2 + Math.sin(angle) * 7).setRotation(angle)
    this.weapon.setVisible(phase !== 'gameover')
    this.heroGlow.setPosition(player.x, player.y).setAlpha(invulnerable ? 0.1 : 0.04)
    this.heroShadow.setPosition(player.x, player.y + 15)
    const marker = this.markerArt.clear()
    marker.lineStyle(1, invulnerable ? 0xf2b183 : 0x8bd4b1, invulnerable ? 0.7 : 0.3).strokeEllipse(player.x, player.y + 10, 45, 24)
    this.syncImages(this.run.enemies, this.enemyImages, (enemy) => `survivor-${enemy.kind}`, (image, enemy) => {
      const direction = Number.isFinite(enemy.angle) ? enemy.angle : Math.atan2(player.y - enemy.y, player.x - enemy.x)
      image.setRotation(direction).setDepth(20 + enemy.y / WORLD.height)
      const lastHp = image.getData('lastHp')
      if (Number.isFinite(lastHp) && enemy.hp < lastHp) image.setData('hitUntil', time + 90)
      image.setData('lastHp', enemy.hp)
      image.setTint(image.getData('hitUntil') > time ? 0xffe6bc : 0xffffff)
      // A short arrival ring makes an on-screen spawn legible before contact.
      const arrival = (time - enemy.spawnedAt) / 450
      if (Number.isFinite(arrival) && arrival >= 0 && arrival < 1) {
        marker.lineStyle(1, ENEMY_COLORS[enemy.kind], (1 - arrival) * 0.55)
          .strokeCircle(enemy.x, enemy.y, enemy.radius + 8 + arrival * 12)
      }
      if (enemy.hp < enemy.maxHp) {
        const width = enemy.kind === 'brute' ? 42 : 28
        const top = enemy.y - enemy.radius - 12
        marker.fillStyle(0x081a15, 0.9).fillRoundedRect(enemy.x - width / 2 - 1, top - 1, width + 2, 5, 2)
        marker.fillStyle(ENEMY_COLORS[enemy.kind]).fillRect(enemy.x - width / 2, top, width * Math.max(0, enemy.hp / enemy.maxHp), 3)
      }
    })
    this.syncImages(this.run.bullets, this.bulletImages, 'survivor-bullet', (image, bullet) => image.setRotation(bullet.angle || 0).setDepth(35))
    this.syncImages(this.run.pickups, this.pickupImages, 'survivor-medkit', (image, pickup) => {
      const pulse = this.reducedMotion ? 1 : 1 + Math.sin(time / 330 + pickup.id) * 0.045
      image.setScale(pulse).setDepth(15)
      marker.lineStyle(1, 0xa0efac, 0.33).strokeCircle(pickup.x, pickup.y, 22 * pulse)
    })
    this.renderEffects()
    const noticeRemaining = this.pickupNoticeUntil - time
    this.pickupNotice.setVisible(noticeRemaining > 0)
      .setAlpha(Math.min(1, Math.max(0, noticeRemaining / 250)))
    if (noticeRemaining > 0) {
      const rise = this.reducedMotion ? 0 : (900 - noticeRemaining) / 75
      this.pickupNotice.y = this.pickupNotice.getData('baseY') - rise
    }
    this.damageOverlay.setAlpha(this.reducedMotion ? 0 : Math.max(0, (this.damageFlashUntil - time) / 190) * 0.13)
    // Fixed center following keeps the same speed and avoids camera lag on touch.
    this.cameras.main.centerOn(player.x, player.y)
  }

  addEffect(event) {
    // Enemy hits near the ranger must not look like damage to the player.
    if (event.kind === 'hit' && event.target === 'player') this.damageFlashUntil = this.run.time + 190
    if (event.kind === 'pickup') {
      this.pickupNoticeUntil = this.run.time + 900
      this.pickupNotice.setText(`+${event.amount} HP  /  HEALTH RESTORED`)
      this.pickupNotice.setPosition(event.x, event.y - 32).setData('baseY', event.y - 32)
    }
    if (this.reducedMotion && event.kind === 'shot') return
    const color = event.kind === 'pickup' ? 0xb6efad : event.kind === 'hit' ? 0xffb28d : event.kind === 'kill' ? ENEMY_COLORS[event.enemyKind] || 0xe5ba82 : 0xe5f6b7
    const count = this.reducedMotion ? 2 : event.kind === 'kill' ? 8 : event.kind === 'pickup' ? 10 : event.kind === 'hit' ? 6 : 2
    for (let i = 0; i < count; i++) {
      if (this.sparks.length >= MAX_SPARKS) this.sparks.shift()
      const angle = event.kind === 'shot' ? (event.angle || 0) + (i - 0.5) * 0.4 : i / count * Math.PI * 2 + this.run.time % 7
      this.sparks.push({ x: event.x, y: event.y, angle, born: this.run.time, life: event.kind === 'shot' ? 90 : 300 + i * 15, speed: event.kind === 'shot' ? 75 : 28 + i * 9, color, size: event.kind === 'pickup' ? 3 : 2 })
    }
  }

  renderEffects() {
    const art = this.effectArt.clear()
    const time = this.run.time
    this.sparks = this.sparks.filter((spark) => time - spark.born < spark.life)
    for (const spark of this.sparks) {
      const age = time - spark.born
      const distance = age / 1000 * spark.speed
      const x = spark.x + Math.cos(spark.angle) * distance
      const y = spark.y + Math.sin(spark.angle) * distance
      art.fillStyle(spark.color, Math.max(0, 1 - age / spark.life)).fillRect(x - spark.size / 2, y - spark.size / 2, spark.size, spark.size)
    }
  }

  drainEvents() {
    for (const event of this.run.events.splice(0)) {
      if (event.type === 'sound') this.game.events.emit(SURVIVOR_SOUND, { cue: event.cue })
      else if (event.type === 'effect') this.addEffect(event)
    }
  }

  resetControls() {
    this.virtualInput = { x: 0, y: 0 }
    this.input.keyboard.resetKeys()
    this.run.player.vx = 0
    this.run.player.vy = 0
  }

  onCommand(command = {}) {
    if (command.type === 'move') {
      if (this.run.phase === 'playing') {
        this.virtualInput = {
          x: Number.isFinite(command.x) ? Phaser.Math.Clamp(command.x, -1, 1) : 0,
          y: Number.isFinite(command.y) ? Phaser.Math.Clamp(command.y, -1, 1) : 0,
        }
      }
      return
    }
    if (command.type === 'release') { this.resetControls(); return }
    if (['start', 'restart'].includes(command.type)) {
      this.run = createRun()
      startRun(this.run)
      this.sparks = []
      this.damageFlashUntil = 0
      this.pickupNoticeUntil = 0
      // IDs restart with a run. Dispose old sprites rather than reusing a dead
      // enemy's texture or hit-flash metadata for a different enemy type.
      for (const images of [this.enemyImages, this.bulletImages, this.pickupImages]) {
        for (const image of images.values()) image.destroy()
        images.clear()
      }
    } else if (command.type === 'pause') pauseRun(this.run)
    else if (command.type === 'resume') resumeRun(this.run)
    else return
    this.resetControls()
    this.drainEvents()
    this.renderWorld()
    this.publish(true)
  }

  publish(force = false) {
    const state = snapshotRun(this.run)
    const signature = JSON.stringify(state)
    if (force || signature !== this.lastSignature) {
      this.lastSignature = signature
      this.game.events.emit(SURVIVOR_STATE, state)
    }
  }

  update(time, delta) {
    if (freshPress(this.keys.ESC) || freshPress(this.keys.P)) {
      if (this.run.phase === 'playing') this.onCommand({ type: 'pause' })
      else if (this.run.phase === 'paused') this.onCommand({ type: 'resume' })
    }
    if (freshPress(this.keys.R) && this.run.phase === 'gameover') this.onCommand({ type: 'restart' })
    const x = Number(this.keys.D.isDown || this.cursors.right.isDown) - Number(this.keys.A.isDown || this.cursors.left.isDown)
    const y = Number(this.keys.S.isDown || this.cursors.down.isDown) - Number(this.keys.W.isDown || this.cursors.up.isDown)
    const phase = this.run.phase
    stepRun(this.run, delta, { x: x || this.virtualInput.x, y: y || this.virtualInput.y })
    if (phase !== this.run.phase) this.resetControls()
    this.drainEvents()
    this.renderWorld()
    if (time >= this.nextPublish || phase !== this.run.phase) {
      this.publish()
      this.nextPublish = time + 100
    }
  }

  shutdown() {
    this.game.events.off(SURVIVOR_COMMAND, this.commandHandler)
    this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeHandler)
    this.input.keyboard.removeAllKeys(true, true)
    this.virtualInput = { x: 0, y: 0 }
    this.sparks = []
    this.enemyImages.clear()
    this.bulletImages.clear()
    this.pickupImages.clear()
  }
}

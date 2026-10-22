import Phaser from 'phaser'
import { LEVELS, beginRun, createRun, freshKeyPress, nextLevel, pauseRun, requestAttack, requestDash, requestJump, respawnRun, resumeRun, snapshotRun, stepRun } from './engine.js'

export const EMBER_STATE = 'ember:state'
export const EMBER_COMMAND = 'ember:command'
export const EMBER_SOUND = 'ember:sound'
export const EMBER_SAVE = 'ember:save'

export default class EmberwakeScene extends Phaser.Scene {
  constructor() { super('EmberwakeScene') }

  preload() {
    const background = this.registry.get('ember:background')
    if (background && !this.textures.exists('ember-forest-background')) this.load.image('ember-forest-background', background)
  }

  create() {
    this.difficulty = this.registry.get('ember:difficulty') === 'story' ? 'story' : 'normal'
    this.reducedMotion = this.registry.get('ember:reducedMotion') === true
    this.run = createRun(null, this.difficulty)
    this.run.canContinue = Boolean(this.registry.get('ember:progress'))
    this.virtualKeys = new Set()
    this.lastLevel = -1
    this.lastSignature = ''
    this.nextPublish = 0
    this.pickupImages = new Map()
    this.enemyImages = new Map()
    this.tutorials = []
    this.createTextures()
    this.createWorld()
    this.cursors = this.input.keyboard.createCursorKeys()
    this.keys = this.input.keyboard.addKeys('A,D,W,SPACE,J,X,K,SHIFT,P,ESC,R')
    this.commandHandler = (command) => this.onCommand(command)
    this.game.events.on(EMBER_COMMAND, this.commandHandler)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(EMBER_COMMAND, this.commandHandler)
      this.virtualKeys.clear()
      this.pickupImages.clear()
      this.enemyImages.clear()
    })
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
    for (let frame = 0; frame < 4; frame++) this.texture(`ember-hero-${frame}`, 48, 64, (art) => {
      const stride = frame === 1 ? 5 : frame === 2 ? -5 : 0
      art.fillStyle(0x142b32).fillRoundedRect(13 + stride, 45, 9, 15 - Math.abs(stride), 3).fillRoundedRect(28 - stride, 45, 9, 15 - Math.abs(stride), 3)
      art.fillStyle(0x66817d).fillPoints([{ x: 14, y: 27 }, { x: 33, y: 27 }, { x: 39, y: 48 }, { x: 9, y: 48 }], true)
      art.fillStyle(0xdad7bb).fillCircle(24, 18, 15).fillTriangle(10, 11, 38, 11, 24, 0)
      art.fillStyle(0x233b40).fillEllipse(25, 20, 18, 14)
      art.fillStyle(0xf6db9f).fillCircle(21, 19, 1.5).fillCircle(29, 19, 1.5)
      art.fillStyle(0xc66e4c).fillRoundedRect(11, 29, 26, 7, 2).fillPoints([{ x: 12, y: 33 }, { x: 1, y: 43 + stride }, { x: 8, y: 30 }], true)
      art.lineStyle(3, 0x7b614c).lineBetween(35, 39, 40, 55)
      art.lineStyle(2, 0xebcd89).lineBetween(37, 43, 43, 42)
      if (frame === 3) art.fillStyle(0xdad7bb).fillTriangle(8, 40, 16, 32, 17, 46)
    })
    this.texture('ember-shade', 48, 52, (art) => {
      art.fillStyle(0x0c202c, 0.4).fillEllipse(24, 47, 43, 9)
      art.fillStyle(0x55616d).fillPoints([{ x: 6, y: 42 }, { x: 10, y: 14 }, { x: 24, y: 4 }, { x: 39, y: 15 }, { x: 43, y: 43 }, { x: 34, y: 38 }, { x: 25, y: 47 }, { x: 15, y: 40 }], true)
      art.fillStyle(0x758383).fillTriangle(10, 14, 24, 4, 23, 21)
      art.fillStyle(0x1e3440).fillRoundedRect(14, 17, 23, 15, 5)
      art.fillStyle(0xe9a17d).fillRect(18, 22, 5, 3).fillRect(29, 22, 4, 3)
    })
    this.texture('ember-warden', 108, 120, (art) => {
      art.fillStyle(0x14232e, 0.5).fillEllipse(54, 110, 95, 15)
      art.fillStyle(0x4e5c68).fillRoundedRect(20, 41, 68, 65, 15).fillRoundedRect(6, 52, 23, 49, 8).fillRoundedRect(79, 52, 23, 49, 8)
      art.fillStyle(0x768381).fillRoundedRect(26, 19, 56, 40, 10)
      art.fillStyle(0x253947).fillRect(34, 33, 40, 16)
      art.fillStyle(0xf6bb79).fillRect(39, 36, 10, 5).fillRect(60, 36, 10, 5)
      art.fillStyle(0xb3936a).fillPoints([{ x: 25, y: 22 }, { x: 23, y: 3 }, { x: 40, y: 15 }, { x: 53, y: 0 }, { x: 67, y: 15 }, { x: 86, y: 4 }, { x: 83, y: 23 }], true)
      art.fillStyle(0x263d46).fillCircle(54, 75, 20)
      art.fillStyle(0xc77353).fillCircle(54, 75, 12)
      art.fillStyle(0xffdda1).fillTriangle(47, 82, 54, 60, 62, 82)
      art.fillStyle(0x344852).fillRoundedRect(21, 99, 25, 17, 5).fillRoundedRect(62, 99, 25, 17, 5)
    })
    this.texture('ember-sigil', 44, 44, (art) => {
      for (let radius = 22; radius > 9; radius -= 3) art.fillStyle(0xf8c57d, 0.055).fillCircle(22, 22, radius)
      art.lineStyle(2, 0xe8b87b, 0.8).strokeCircle(22, 22, 13)
      art.fillStyle(0xf9d493).fillPoints([{ x: 22, y: 7 }, { x: 31, y: 25 }, { x: 22, y: 35 }, { x: 13, y: 25 }], true)
      art.fillStyle(0xfff0bf).fillTriangle(22, 12, 26, 25, 19, 28)
    })
    this.texture('ember-gem', 24, 30, (art) => {
      art.fillStyle(0x7dbfc6, 0.12).fillCircle(12, 15, 12)
      art.fillStyle(0x73aab5).fillPoints([{ x: 12, y: 2 }, { x: 21, y: 14 }, { x: 12, y: 28 }, { x: 3, y: 14 }], true)
      art.fillStyle(0xc9e7d3).fillTriangle(12, 2, 12, 23, 4, 14)
    })
    this.texture('ember-heal', 30, 36, (art) => {
      art.fillStyle(0xb9d7a4, 0.1).fillCircle(15, 19, 15)
      art.fillStyle(0x7ca779).fillRoundedRect(7, 13, 16, 20, 5)
      art.fillStyle(0xa7d49b).fillRoundedRect(10, 16, 10, 13, 3)
      art.fillStyle(0xc9b78b).fillRect(11, 7, 8, 7)
      art.fillStyle(0xe5efc8).fillRect(14, 18, 2, 9).fillRect(11, 21, 8, 2)
    })
  }

  createWorld() {
    this.cameras.main.setBackgroundColor('#102d37')
    if (this.textures.exists('ember-forest-background')) this.background = this.add.image(480, 270, 'ember-forest-background').setDisplaySize(1180, 665).setScrollFactor(0).setDepth(-30)
    else {
      const fallback = this.add.graphics().setScrollFactor(0).setDepth(-30)
      fallback.fillStyle(0x163b45).fillRect(0, 0, 960, 540)
      for (let i = 0; i < 14; i++) fallback.fillStyle(i % 2 ? 0x1f5354 : 0x286260).fillRect(i * 83, 0, 21 + i % 3 * 15, 540)
      fallback.fillStyle(0xaed9c3, 0.16).fillCircle(710, 150, 100)
    }
    this.add.rectangle(480, 270, 960, 540, 0x071c29, 0.12).setScrollFactor(0).setDepth(-25)
    this.farArt = this.add.graphics().setDepth(-10).setScrollFactor(0.4)
    this.levelArt = this.add.graphics().setDepth(1)
    this.portal = this.add.ellipse(0, 400, 51, 88, 0xf5c580, 0.15).setDepth(2)
    this.checkpointGlow = this.add.circle(0, 405, 50, 0xf5c580, 0.04).setDepth(2)
    this.playerShadow = this.add.ellipse(105, 451, 35, 10, 0x05131b, 0.35).setDepth(4)
    this.hero = this.add.image(105, 450, 'ember-hero-0').setOrigin(0.5, 1).setDepth(15)
    this.heroGlow = this.add.circle(105, 425, 44, 0xf8c884, 0.025).setDepth(5)
    this.bossImage = this.add.image(0, 450, 'ember-warden').setOrigin(0.5, 1).setDepth(12).setVisible(false)
    this.actionArt = this.add.graphics().setDepth(20)
    this.detailArt = this.add.graphics().setDepth(18)
    this.foreground = this.add.graphics().setDepth(30).setScrollFactor(0)
    this.foreground.fillStyle(0x081f2a, 0.5).fillTriangle(0, 540, 0, 450, 140, 540).fillTriangle(960, 540, 960, 475, 880, 540)
  }

  drawLevel() {
    const level = LEVELS[this.run.level]
    this.cameras.main.setBounds(0, 0, level.width, 540)
    const art = this.levelArt.clear()
    const far = this.farArt.clear()
    for (let i = 0; i < 22; i++) {
      const x = i * 110
      far.fillStyle(0x13363b, 0.7).fillRect(x, 65 + i % 4 * 37, 15 + i % 3 * 9, 480)
      far.fillStyle(0x173e3d, 0.6).fillEllipse(x + 10, 95 + i % 4 * 37, 130, 100)
    }
    for (const platform of level.platforms) {
      art.fillStyle(platform.ground ? 0x20363c : 0x2b4244).fillRoundedRect(platform.x, platform.y, platform.width, platform.height, platform.ground ? 0 : 5)
      art.fillStyle(0x3a5553).fillRect(platform.x, platform.y, platform.width, 9)
      art.lineStyle(2, 0x84ae88, 0.65).lineBetween(platform.x + 2, platform.y + 1, platform.x + platform.width - 2, platform.y + 1)
      for (let x = platform.x + 7; x < platform.x + platform.width; x += 25) {
        art.fillStyle(x % 3 ? 0x436b58 : 0x55765c).fillRoundedRect(x, platform.y - 5, 15, 8, 3)
        if (!platform.ground) art.fillStyle(0x315949).fillRect(x + 5, platform.y + 13, 3, 16 + x % 15)
      }
      if (platform.ground) {
        art.lineStyle(1, 0x4e6a61, 0.24)
        for (let y = platform.y + 30; y < 540; y += 31) {
          art.lineBetween(platform.x, y, platform.x + platform.width, y)
          for (let x = platform.x + (y % 2) * 20; x < platform.x + platform.width; x += 63) art.lineBetween(x, y, x + 2, y + 27)
        }
      }
    }
    for (const spikes of level.spikes) {
      for (let x = spikes.x; x < spikes.x + spikes.width; x += 13) {
        art.fillStyle(0x9e9a83).fillTriangle(x, 450, x + 6, 430, x + 13, 450)
        art.fillStyle(0xd0b697).fillTriangle(x + 6, 430, x + 9, 450, x + 13, 450)
      }
    }
    const shrine = level.checkpointX
    art.fillStyle(0x71857b).fillRoundedRect(shrine - 20, 431, 40, 19, 4).fillRoundedRect(shrine - 11, 400, 22, 33, 4)
    art.fillStyle(0x47635d).fillTriangle(shrine - 23, 401, shrine + 23, 401, shrine, 382)
    art.fillStyle(0xb8bb8e).fillRect(shrine - 3, 384, 6, 14)
    this.checkpointGlow.setPosition(shrine, 405)
    const exit = level.exitX
    art.fillStyle(0x536e69).fillRoundedRect(exit - 47, 349, 19, 103, 6).fillRoundedRect(exit + 28, 349, 19, 103, 6)
    art.fillStyle(0x879a83).fillRoundedRect(exit - 56, 335, 112, 23, 6)
    art.fillStyle(0xa4ae87).fillTriangle(exit - 62, 336, exit + 62, 336, exit, 303)
    art.lineStyle(2, level.accent, 0.8).strokeCircle(exit, 330, 10)
    this.portal.setPosition(exit, 405)
    for (const image of this.pickupImages.values()) image.destroy()
    this.pickupImages.clear()
    for (const kind of ['sigils', 'gems', 'heals']) level[kind].forEach((pickup, index) => {
      const key = kind === 'sigils' ? 'ember-sigil' : kind === 'gems' ? 'ember-gem' : 'ember-heal'
      this.pickupImages.set(`${kind}-${index}`, this.add.image(pickup.x, pickup.y, key).setDepth(10))
    })
    for (const image of this.enemyImages.values()) image.destroy()
    this.enemyImages.clear()
    this.run.enemies.forEach((enemy) => this.enemyImages.set(enemy.id, this.add.image(enemy.x, enemy.y, 'ember-shade').setOrigin(0.5, 1).setDepth(11)))
    this.tutorials.forEach((text) => text.destroy())
    this.tutorials = [
      this.add.text(115, 332, this.run.level === 0 ? 'A / D  ·  MOVE' : level.subtitle.toUpperCase(), { fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#c6d2ba', letterSpacing: 2 }).setDepth(8),
      this.add.text(390, 270, 'SPACE  ·  DOUBLE JUMP', { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#b7c6b3', letterSpacing: 1 }).setOrigin(0.5).setDepth(8),
      this.add.text(shrine, 363, 'CHECKPOINT', { fontFamily: 'Arial, sans-serif', fontSize: '8px', color: '#a8bdad', letterSpacing: 2 }).setOrigin(0.5).setDepth(8),
      this.add.text(exit, 280, 'THE BEACON', { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#d3cda9', letterSpacing: 3 }).setOrigin(0.5).setDepth(8),
    ]
    this.lastLevel = this.run.level
  }

  renderWorld() {
    const run = this.run
    if (this.lastLevel !== run.level) this.drawLevel()
    const level = LEVELS[run.level]
    const player = run.player
    const targetX = Phaser.Math.Clamp(player.x - 360, 0, level.width - 960)
    this.cameras.main.scrollX += (targetX - this.cameras.main.scrollX) * (this.reducedMotion ? 1 : 0.16)
    if (this.background) this.background.x = 480 - this.cameras.main.scrollX * 0.025
    const moving = Math.abs(player.vx) > 20 && player.grounded && run.phase === 'playing'
    const frame = !player.grounded ? 3 : moving ? 1 + Math.floor(run.time / 115) % 2 : 0
    this.hero.setTexture(`ember-hero-${frame}`).setPosition(player.x, player.y).setFlipX(player.facing < 0)
    this.hero.setAlpha(!this.reducedMotion && run.phase === 'playing' && run.time < run.invulnerableUntil && Math.floor(run.time / 90) % 2 ? 0.5 : 1)
    this.hero.setTint(run.time < run.dashUntil ? 0xffedb7 : 0xffffff)
    const below = level.platforms.filter((platform) => platform.y >= player.y && player.x > platform.x && player.x < platform.x + platform.width)
    const shadowY = below.length ? Math.min(...below.map((platform) => platform.y)) : 540
    this.playerShadow.setPosition(player.x, shadowY + 2).setAlpha(Math.max(0.05, 0.3 - (shadowY - player.y) / 600))
    this.heroGlow.setPosition(player.x, player.y - 27).setAlpha(run.time < run.dashUntil ? 0.16 : 0.035)
    for (const [id, image] of this.pickupImages) {
      image.setVisible(!run.collected.has(id))
      const [kind, index] = id.split('-')
      const pickup = level[kind][Number(index)]
      image.y = pickup.y + (this.reducedMotion ? 0 : Math.sin(run.time / 400 + Number(index)) * 4)
    }
    const detail = this.detailArt.clear()
    for (const enemy of run.enemies) {
      const image = this.enemyImages.get(enemy.id)
      image.setPosition(enemy.x, enemy.y).setFlipX(enemy.direction < 0).setVisible(enemy.health > 0)
      image.setTint(run.time - enemy.hitAt < 120 ? 0xffd8a0 : 0xffffff)
      if (enemy.health > 0 && run.time - enemy.hitAt < 1500) {
        detail.fillStyle(0x122b35).fillRect(enemy.x - 16, enemy.y - 61, 32, 3)
        detail.fillStyle(0xd3a17d).fillRect(enemy.x - 16, enemy.y - 61, 16 * enemy.health, 3)
      }
    }
    const boss = run.boss
    this.bossImage.setVisible(Boolean(boss && boss.health > 0))
    if (boss?.health > 0) {
      this.bossImage.setPosition(boss.x, boss.y).setFlipX(boss.direction > 0).setTint(run.time - boss.hitAt < 110 ? 0xffd4a1 : boss.mode === 'telegraph' ? 0xe6b79a : 0xffffff)
      if (boss.mode === 'telegraph') {
        detail.lineStyle(2, 0xf2b278, 0.6).lineBetween(boss.x, 448, boss.x + boss.direction * 180, 448)
        detail.fillStyle(0xf0bc82, 0.3).fillCircle(boss.x, boss.y - 60, 26)
      }
    }
    for (const projectile of run.projectiles) {
      detail.fillStyle(0xf3ab76, 0.08).fillCircle(projectile.x, projectile.y, 19)
      detail.fillStyle(0xf0ae72).fillCircle(projectile.x, projectile.y, 7)
      detail.fillStyle(0xffe7b2).fillCircle(projectile.x + 1, projectile.y - 1, 3)
    }
    const sigils = level.sigils.filter((_, index) => run.collected.has(`sigils-${index}`)).length
    const unlocked = sigils === 3 && (!boss || boss.health <= 0)
    this.portal.setFillStyle(unlocked ? 0xf5ca85 : 0x76a9a0).setAlpha(unlocked ? 0.28 : 0.09)
    this.checkpointGlow.setAlpha(run.checkpoint ? 0.18 : 0.025)
    const action = this.actionArt.clear()
    if (run.phase === 'playing' && run.time < run.attackUntil) {
      const x = player.x + player.facing * 14
      const y = player.y - 27
      const alpha = (run.attackUntil - run.time) / 180
      action.lineStyle(6, 0xf2c27a, alpha * 0.15)
      action.beginPath().arc(x, y, 62, player.facing > 0 ? -1.2 : Math.PI - 1.2, player.facing > 0 ? 1.2 : Math.PI + 1.2).strokePath()
      action.lineStyle(2, 0xffe4a6, alpha * 0.9)
      action.beginPath().arc(x, y, 57, player.facing > 0 ? -1.05 : Math.PI - 1.05, player.facing > 0 ? 1.05 : Math.PI + 1.05).strokePath()
      action.lineStyle(3, 0xffe6b0).lineBetween(player.x + player.facing * 19, y + 9, player.x + player.facing * 64, y - 9)
    }
    if (run.phase === 'playing' && run.time < run.dashUntil && !this.reducedMotion) {
      action.lineStyle(2, 0xeadbad, 0.45)
      for (let i = 0; i < 4; i++) action.lineBetween(player.x - player.facing * (25 + i * 12), player.y - 16 - i * 8, player.x - player.facing * (60 + i * 12), player.y - 16 - i * 8)
    }
  }

  resetControls() { this.virtualKeys.clear(); this.input.keyboard.resetKeys(); this.run.player.vx = 0 }

  onCommand(command = {}) {
    if (command.type === 'move') {
      if (this.run.phase === 'playing' && ['left', 'right'].includes(command.direction)) {
        if (command.isDown) this.virtualKeys.add(command.direction)
        else this.virtualKeys.delete(command.direction)
      }
      return
    }
    if (command.type === 'release') { this.resetControls(); return }
    if (command.type === 'settings') {
      if (typeof command.reducedMotion === 'boolean') this.reducedMotion = command.reducedMotion
      if (['normal', 'story'].includes(command.difficulty)) this.difficulty = command.difficulty
      return
    }
    if (['start', 'restart'].includes(command.type)) {
      this.run = createRun(null, this.difficulty); beginRun(this.run); this.lastLevel = -1
    } else if (command.type === 'load') {
      this.run = createRun(command.progress || this.registry.get('ember:progress'), this.difficulty); beginRun(this.run); this.lastLevel = -1
    } else if (command.type === 'pause') pauseRun(this.run)
    else if (command.type === 'resume') resumeRun(this.run)
    else if (command.type === 'respawn') { this.run.difficulty = this.difficulty; respawnRun(this.run) }
    else if (command.type === 'next') { this.run.difficulty = this.difficulty; nextLevel(this.run); this.lastLevel = -1 }
    else if (command.type === 'jump') requestJump(this.run)
    else if (command.type === 'attack') requestAttack(this.run)
    else if (command.type === 'dash') requestDash(this.run)
    if (!['jump', 'attack', 'dash'].includes(command.type)) this.resetControls()
    this.drainEvents()
    this.renderWorld()
    this.publish(true)
  }

  drainEvents() {
    for (const event of this.run.events.splice(0)) {
      if (event.type === 'save') this.game.events.emit(EMBER_SAVE, event)
      else if (event.type === 'sound') {
        this.game.events.emit(EMBER_SOUND, { cue: event.cue })
        if (event.cue === 'hit' && !this.reducedMotion) this.cameras.main.shake(95, 0.002)
      }
    }
  }

  publish(force = false) {
    const state = snapshotRun(this.run)
    const signature = JSON.stringify(state)
    if (force || signature !== this.lastSignature) { this.lastSignature = signature; this.game.events.emit(EMBER_STATE, state) }
  }

  update(time, delta) {
    const keyboard = Phaser.Input.Keyboard
    const pressed = (key) => freshKeyPress(key, keyboard.JustDown)
    if (pressed(this.keys.P)) this.onCommand({ type: this.run.phase === 'playing' ? 'pause' : 'resume' })
    if (pressed(this.keys.ESC) && this.run.phase === 'playing') this.onCommand({ type: 'pause' })
    if (pressed(this.keys.R) && this.run.phase === 'dead') this.onCommand({ type: 'respawn' })
    if (pressed(this.keys.SPACE) || pressed(this.keys.W) || pressed(this.cursors.up)) requestJump(this.run)
    if (pressed(this.keys.J) || pressed(this.keys.X)) requestAttack(this.run)
    if (pressed(this.keys.K) || pressed(this.keys.SHIFT)) requestDash(this.run)
    const phase = this.run.phase
    stepRun(this.run, delta, { left: this.keys.A.isDown || this.cursors.left.isDown || this.virtualKeys.has('left'), right: this.keys.D.isDown || this.cursors.right.isDown || this.virtualKeys.has('right') })
    if (phase !== this.run.phase) this.resetControls()
    this.drainEvents()
    this.renderWorld()
    if (time >= this.nextPublish || phase !== this.run.phase) { this.publish(); this.nextPublish = time + 100 }
  }
}

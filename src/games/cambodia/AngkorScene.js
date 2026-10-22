import Phaser from 'phaser'

export const ANGKOR_STATE = 'angkor:state'
export const ANGKOR_COMMAND = 'angkor:command'

const ROUND_SECONDS = 90
const FIREFLIES_PER_LANTERN = 4
const MAX_WISPS = 6
const WALK_SPEED = 190
const DASH_SPEED = 430
const DASH_DURATION = 180
const DASH_COOLDOWN = 2800
const PLAY_AREA = { x: 48, y: 190, width: 864, height: 365 }
const PLANTERS = [{ x: 320, y: 385 }, { x: 640, y: 385 }]

export default class AngkorScene extends Phaser.Scene {
  constructor() {
    super('AngkorScene')
  }

  create(data = {}) {
    this.phase = 'ready'
    this.health = 3
    this.carry = 0
    this.lit = 0
    this.elapsed = 0
    this.lastHitAt = -1200
    this.dashUntil = 0
    this.nextDashAt = 0
    this.nextSpawnAt = 9000
    this.nextPickupAt = 0
    this.lastPublished = ''
    this.nextPublishAt = 0
    this.virtualKeys = new Set()
    this.facing = new Phaser.Math.Vector2(0, -1)
    this.dashDirection = this.facing.clone()
    this.physics.world.setBounds(PLAY_AREA.x, PLAY_AREA.y, PLAY_AREA.width, PLAY_AREA.height)

    this.createTextures()
    this.drawGarden()
    this.createLanterns()
    this.createPlayer()
    this.createPlanters()

    this.pickups = this.add.group()
    ;[[145, 335], [228, 447], [420, 345], [537, 444], [723, 350], [835, 455]].forEach(([x, y]) => {
      this.spawnFirefly(x, y)
    })

    this.wisps = this.physics.add.group()
    this.physics.add.overlap(this.player, this.wisps, this.hitWisp, undefined, this)
    this.cursors = this.input.keyboard.createCursorKeys()
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE,P,R')

    this.handleCommand = (command) => this.onCommand(command)
    this.game.events.on(ANGKOR_COMMAND, this.handleCommand)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(ANGKOR_COMMAND, this.handleCommand)
      this.virtualKeys.clear()
    })

    this.physics.pause()
    if (data.autoStart) this.onCommand({ type: 'start' })
    else this.publishState(true)
  }

  createTextures() {
    if (!this.textures.exists('angkor-explorer')) {
      const art = this.make.graphics({ x: 0, y: 0, add: false })
      art.fillStyle(0x152923).fillRoundedRect(9, 32, 9, 13, 3).fillRoundedRect(23, 32, 8, 13, 3)
      art.fillStyle(0xe9c28d).fillRoundedRect(8, 18, 24, 19, 7)
      art.fillStyle(0x437a65).fillRoundedRect(11, 23, 18, 14, 4)
      art.fillStyle(0xca6958).fillRoundedRect(9, 20, 23, 7, 2).fillRect(25, 24, 7, 14)
      art.fillStyle(0xf5dfb2)
      for (let x = 10; x < 32; x += 5) art.fillRect(x, 21, 2, 5)
      for (let y = 28; y < 37; y += 5) art.fillRect(26, y, 5, 2)
      art.fillStyle(0xe3b780).fillCircle(20, 12, 10)
      art.fillStyle(0x25382c).fillEllipse(20, 6, 24, 11).fillRect(9, 6, 22, 4)
      art.fillStyle(0x142d28).fillCircle(17, 13, 1.5).fillCircle(24, 13, 1.5)
      art.generateTexture('angkor-explorer', 40, 48)
      art.destroy()
    }

    if (!this.textures.exists('angkor-wisp')) {
      const art = this.make.graphics({ x: 0, y: 0, add: false })
      for (let radius = 17; radius >= 7; radius -= 3) {
        art.fillStyle(0xad8ef5, 0.045).fillCircle(20, 20, radius)
      }
      art.fillStyle(0x9e8bd3, 0.9).fillCircle(20, 17, 10)
      art.fillTriangle(10, 19, 30, 19, 24, 34)
      art.fillStyle(0xe4d9ff).fillCircle(17, 16, 2).fillCircle(24, 16, 2)
      art.generateTexture('angkor-wisp', 40, 40)
      art.destroy()
    }

    if (!this.textures.exists('angkor-firefly')) {
      const art = this.make.graphics({ x: 0, y: 0, add: false })
      art.fillStyle(0x9ef4ca, 0.08).fillCircle(14, 14, 14)
      art.fillStyle(0x9ef4ca, 0.2).fillCircle(14, 14, 9)
      art.fillStyle(0xd6f8cd, 0.5).fillEllipse(10, 11, 8, 5).fillEllipse(18, 11, 8, 5)
      art.fillStyle(0xebffc9).fillCircle(14, 14, 3.5)
      art.generateTexture('angkor-firefly', 28, 28)
      art.destroy()
    }
  }

  drawGarden() {
    this.cameras.main.setBackgroundColor('#091f23')
    const sky = this.add.graphics().setDepth(0)
    sky.fillStyle(0x0d2b2d).fillRect(0, 0, 960, 600)
    sky.fillStyle(0x173a3b).fillRect(0, 0, 960, 112)
    for (let radius = 88; radius > 0; radius -= 8) {
      sky.fillStyle(0xd5bb78, 0.012).fillCircle(724, 73, radius)
    }
    sky.fillStyle(0xb6d5b0, 0.9).fillCircle(724, 68, 22)
    sky.fillStyle(0x173a3b).fillCircle(733, 61, 21)

    const temple = this.add.graphics().setDepth(1)
    temple.fillStyle(0x17332f).fillRect(115, 133, 730, 41)
    temple.fillStyle(0x29473b).fillRect(130, 163, 700, 12)
    ;[[200, 58], [335, 77], [480, 112], [625, 77], [760, 58]].forEach(([x, height]) => {
      const base = 166
      temple.fillStyle(0x28483d).fillRect(x - 37, base - height * 0.5, 74, height * 0.5)
      for (let tier = 0; tier < 5; tier++) {
        const width = 66 - tier * 10
        const y = base - height * 0.5 - tier * height * 0.1
        temple.fillStyle(tier % 2 ? 0x2c4c40 : 0x325344).fillRoundedRect(x - width / 2, y, width, height * 0.13, 2)
      }
      temple.fillStyle(0x41604c).fillTriangle(x - 9, base - height * 0.9, x + 9, base - height * 0.9, x, base - height - 12)
      temple.fillStyle(0x0b2426).fillRoundedRect(x - 8, base - 27, 16, 27, { tl: 8, tr: 8, bl: 0, br: 0 })
    })
    temple.fillStyle(0x375143).fillRect(104, 177, 752, 6)
    temple.fillStyle(0x203c34).fillRect(86, 183, 788, 6)

    const ground = this.add.graphics().setDepth(2)
    ground.fillStyle(0x103336).fillRoundedRect(34, 190, 892, 379, 24)
    ground.fillStyle(0x33493c).fillRoundedRect(48, 198, 864, 357, 16)
    ground.fillStyle(0x3a5140).fillRoundedRect(65, 213, 830, 324, 12)
    ground.lineStyle(1, 0x7e9770, 0.13)
    for (let y = 224; y < 548; y += 42) {
      ground.lineBetween(61, y, 899, y)
      for (let x = 62 + ((y / 42) % 2) * 32; x < 895; x += 67) ground.lineBetween(x, y, x, Math.min(y + 42, 549))
    }
    ground.fillStyle(0x9caa79, 0.07).fillRoundedRect(442, 210, 76, 340, 4)
    ground.lineStyle(2, 0x9eac7b, 0.18).strokeRoundedRect(58, 207, 844, 339, 10)

    const water = this.add.graphics().setDepth(3)
    ;[112, 848].forEach((x) => {
      water.fillStyle(0x071e24).fillEllipse(x, 168, 160, 36)
      water.lineStyle(1, 0x507d70, 0.35).strokeEllipse(x, 166, 146, 24)
      ;[-35, 0, 30].forEach((offset) => {
        water.fillStyle(0x42765b).fillEllipse(x + offset, 168 + offset * 0.1, 22, 9)
        water.fillStyle(0xd8af9b).fillEllipse(x + offset + 2, 165 + offset * 0.1, 7, 5)
      })
    })

    const foliage = this.add.graphics().setDepth(610)
    ;[[22, 147, 1], [935, 151, -1], [23, 540, 1], [940, 541, -1]].forEach(([x, y, flip]) => {
      foliage.lineStyle(8, 0x17372e).lineBetween(x, y, x + flip * 17, y - 87)
      for (let leaf = -2; leaf <= 2; leaf++) {
        foliage.fillStyle(leaf % 2 ? 0x235b40 : 0x2f6647)
        foliage.fillTriangle(x + flip * 17, y - 88, x + flip * 17 + leaf * 20, y - 119 + Math.abs(leaf) * 13, x + flip * 17 + leaf * 27, y - 83 + Math.abs(leaf) * 8)
      }
    })

    const particles = this.add.graphics().setDepth(4)
    for (let i = 0; i < 62; i++) {
      particles.fillStyle(i % 4 ? 0x75a77c : 0xe2cb8b, 0.25)
      particles.fillCircle(Phaser.Math.Between(55, 905), Phaser.Math.Between(200, 548), i % 3 ? 1 : 2)
    }
    this.add.text(35, 25, 'ANGKOR GARDEN', { fontFamily: 'Georgia, serif', fontSize: '15px', color: '#bacba3', letterSpacing: 4 }).setDepth(10)
    this.add.text(36, 48, 'A LITTLE LIGHT GOES A LONG WAY', { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#7caa96', letterSpacing: 2 }).setDepth(10)
    this.add.text(923, 570, 'A CAMBODIA-INSPIRED ADVENTURE', { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#719886', letterSpacing: 2 }).setOrigin(1, 0).setDepth(10)
  }

  createLanterns() {
    this.lanterns = [185, 480, 775].map((x, index) => {
      const y = 245
      const glow = this.add.circle(x, y - 16, 58, 0xf9cd76, 0.04).setDepth(20)
      const pedestal = this.add.graphics().setDepth(y)
      pedestal.fillStyle(0x1c342d).fillEllipse(x, y + 18, 62, 18)
      pedestal.fillStyle(0x8d9470).fillRoundedRect(x - 24, y + 7, 48, 11, 3)
      pedestal.fillStyle(0x64725a).fillRoundedRect(x - 17, y - 28, 34, 36, 3)
      pedestal.fillStyle(0x2a4237).fillRect(x - 11, y - 23, 22, 24)
      pedestal.fillStyle(0xa5a77a).fillTriangle(x - 28, y - 28, x + 28, y - 28, x, y - 46)
      pedestal.fillStyle(0xd0ba7c).fillRect(x - 2, y - 47, 4, 6)
      const flame = this.add.circle(x, y - 12, 7, 0xf8c76e, 0.22).setDepth(y + 1)
      const label = this.add.text(x, y + 35, `0 / ${FIREFLIES_PER_LANTERN}`, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#c4cca0', backgroundColor: '#263c31', padding: { x: 7, y: 4 } }).setOrigin(0.5).setDepth(600)
      this.add.text(x, y - 65, ['WEST', 'HEART', 'EAST'][index], { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#a2b28c', letterSpacing: 3 }).setOrigin(0.5).setDepth(600)
      return { x, y, lit: false, glow, flame, label }
    })
  }

  createPlayer() {
    this.playerShadow = this.add.ellipse(480, 504, 32, 13, 0x071a19, 0.4).setDepth(12)
    this.player = this.physics.add.sprite(480, 490, 'angkor-explorer').setOrigin(0.5, 0.72).setDepth(490)
    this.player.body.setCircle(10, 10, 24)
    this.player.body.setCollideWorldBounds(true)
    this.player.setMaxVelocity(DASH_SPEED).setDrag(0)
  }

  createPlanters() {
    this.obstacles = this.physics.add.staticGroup()
    PLANTERS.forEach(({ x, y }) => {
      const obstacle = this.add.rectangle(x, y, 66, 34, 0x50604b).setDepth(y)
      this.physics.add.existing(obstacle, true)
      this.obstacles.add(obstacle)
      const plant = this.add.graphics().setDepth(y + 1)
      plant.fillStyle(0x718064).fillRoundedRect(x - 36, y - 19, 72, 12, 4)
      plant.fillStyle(0x264f39).fillEllipse(x, y - 23, 59, 28)
      plant.fillStyle(0x3e7250).fillEllipse(x - 11, y - 30, 23, 25).fillEllipse(x + 12, y - 28, 23, 23)
      plant.fillStyle(0xc5b484).fillCircle(x - 15, y - 28, 2).fillCircle(x + 11, y - 34, 2)
    })
    this.physics.add.collider(this.player, this.obstacles)
  }

  spawnFirefly(x, y) {
    if (x === undefined) {
      let attempts = 0
      do {
        x = Phaser.Math.Between(105, 855)
        y = Phaser.Math.Between(310, 515)
        attempts++
      } while (attempts < 30 && PLANTERS.some((planter) => Math.abs(x - planter.x) < 64 && Math.abs(y - planter.y) < 55))
      // The central path is always reachable, even if every random sample was blocked.
      if (PLANTERS.some((planter) => Math.abs(x - planter.x) < 64 && Math.abs(y - planter.y) < 55)) {
        x = 480
        y = Phaser.Math.Between(330, 490)
      }
    }
    const firefly = this.add.image(x, y, 'angkor-firefly').setDepth(590)
    this.pickups.add(firefly)
    this.tweens.add({ targets: firefly, y: y - 6, alpha: 0.55, duration: Phaser.Math.Between(850, 1250), yoyo: true, repeat: -1 })
  }

  spawnWisp() {
    if (this.wisps.countActive() >= MAX_WISPS) return
    const left = this.wisps.countActive() % 2 === 0
    const wisp = this.physics.add.sprite(left ? 75 : 885, Phaser.Math.Between(310, 500), 'angkor-wisp').setOrigin(0.5, 0.65)
    this.wisps.add(wisp)
    wisp.body.setCircle(10, 10, 16)
    wisp.setCollideWorldBounds(true)
    wisp.stunnedUntil = 0
  }

  onCommand(command = {}) {
    const { type, direction, isDown } = command
    if (type === 'move') {
      if (this.phase === 'playing' && ['up', 'down', 'left', 'right'].includes(direction)) {
        if (isDown) this.virtualKeys.add(direction)
        else this.virtualKeys.delete(direction)
      }
      return
    }
    if (type === 'start' && this.phase === 'ready') {
      this.phase = 'playing'
      this.resetControls()
      this.physics.resume()
      this.spawnWisp()
      this.spawnWisp()
    } else if (type === 'pause' && this.phase === 'playing') {
      this.phase = 'paused'
      this.resetControls()
      this.physics.pause()
      this.tweens.pauseAll()
    } else if (type === 'resume' && this.phase === 'paused') {
      this.phase = 'playing'
      this.resetControls()
      this.physics.resume()
      this.tweens.resumeAll()
    } else if (type === 'restart' && ['won', 'lost', 'paused'].includes(this.phase)) {
      this.scene.restart({ autoStart: true })
      return
    } else if (type === 'dash') {
      this.dash()
    }
    this.publishState(true)
  }

  resetControls() {
    this.virtualKeys.clear()
    this.input.keyboard.resetKeys()
    this.player.setVelocity(0)
    this.wisps?.children.iterate((wisp) => wisp?.setVelocity(0))
  }

  dash() {
    if (this.phase !== 'playing' || this.elapsed < this.nextDashAt) return
    this.dashDirection.copy(this.facing)
    this.dashUntil = this.elapsed + DASH_DURATION
    this.nextDashAt = this.elapsed + DASH_COOLDOWN
    this.cameras.main.flash(90, 170, 224, 172, false)
  }

  hitWisp(player, wisp) {
    if (this.phase !== 'playing' || wisp.stunnedUntil > this.elapsed) return
    if (this.elapsed < this.dashUntil) {
      wisp.stunnedUntil = this.elapsed + 1600
      const away = new Phaser.Math.Vector2(wisp.x - player.x, wisp.y - player.y).normalize().scale(130)
      wisp.setVelocity(away.x, away.y).setAlpha(0.35)
      return
    }
    if (this.elapsed - this.lastHitAt < 1200) return
    this.lastHitAt = this.elapsed
    this.health--
    wisp.stunnedUntil = this.elapsed + 1200
    wisp.setVelocity(0).setAlpha(0.35)
    this.cameras.main.shake(130, 0.004)
    if (this.health <= 0) this.finish('lost')
    this.publishState(true)
  }

  collectAndLight() {
    if (this.carry < FIREFLIES_PER_LANTERN) {
      for (const firefly of [...this.pickups.getChildren()]) {
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, firefly.x, firefly.y) < 27) {
          this.carry++
          this.tweens.killTweensOf(firefly)
          firefly.destroy()
          this.nextPickupAt = this.elapsed + 650
          if (this.carry === FIREFLIES_PER_LANTERN) break
        }
      }
    }
    for (const lantern of this.lanterns) {
      if (lantern.lit || this.carry < FIREFLIES_PER_LANTERN || Phaser.Math.Distance.Between(this.player.x, this.player.y, lantern.x, lantern.y) > 55) continue
      this.carry -= FIREFLIES_PER_LANTERN
      this.lit++
      lantern.lit = true
      lantern.glow.setAlpha(0.18)
      lantern.flame.setAlpha(1).setScale(1.15)
      lantern.label.setText('ALIGHT').setColor('#f9d89b')
      this.tweens.add({ targets: lantern.glow, scale: 1.15, alpha: 0.11, duration: 1200, yoyo: true, repeat: -1 })
      this.cameras.main.flash(170, 239, 201, 120, false)
      if (this.lit === 3) this.finish('won')
    }
    if (this.elapsed >= this.nextPickupAt && this.pickups.countActive() < 6) {
      this.spawnFirefly()
      this.nextPickupAt = this.elapsed + 650
    }
  }

  finish(phase) {
    this.phase = phase
    this.resetControls()
    this.physics.pause()
    this.player.setAlpha(1).clearTint()
    if (phase === 'won') this.cameras.main.flash(400, 245, 213, 149, false)
    this.publishState(true)
  }

  publishState(force = false) {
    const message = this.carry === FIREFLIES_PER_LANTERN
      ? 'Your pouch is full. Walk to an unlit lantern.'
      : `Collect ${FIREFLIES_PER_LANTERN - this.carry} more fireflies, then visit an unlit lantern.`
    const state = {
      phase: this.phase,
      health: this.health,
      carry: this.carry,
      lit: this.lit,
      remaining: Math.max(0, Math.ceil(ROUND_SECONDS - this.elapsed / 1000)),
      dashReady: this.elapsed >= this.nextDashAt,
      message,
    }
    const signature = JSON.stringify(state)
    if (force || signature !== this.lastPublished) {
      this.lastPublished = signature
      this.game.events.emit(ANGKOR_STATE, state)
    }
  }

  update(time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.P)) {
      this.onCommand({ type: this.phase === 'playing' ? 'pause' : 'resume' })
    }
    if (['won', 'lost'].includes(this.phase) && Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart({ autoStart: true })
      return
    }
    if (this.phase !== 'playing') return

    this.elapsed += Math.min(delta, 80)
    if (this.elapsed >= ROUND_SECONDS * 1000) {
      this.finish('lost')
      return
    }

    const x = Number(this.keys.D.isDown || this.cursors.right.isDown || this.virtualKeys.has('right')) - Number(this.keys.A.isDown || this.cursors.left.isDown || this.virtualKeys.has('left'))
    const y = Number(this.keys.S.isDown || this.cursors.down.isDown || this.virtualKeys.has('down')) - Number(this.keys.W.isDown || this.cursors.up.isDown || this.virtualKeys.has('up'))
    const direction = new Phaser.Math.Vector2(x, y).normalize()
    if (direction.lengthSq()) this.facing.copy(direction)
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.dash()
    const dashing = this.elapsed < this.dashUntil
    const movement = dashing ? this.dashDirection.clone().scale(DASH_SPEED) : direction.scale(WALK_SPEED)
    this.player.setVelocity(movement.x, movement.y).setDepth(this.player.y)
    this.player.setTint(dashing ? 0xe5ffbb : 0xffffff)
    this.player.setAlpha(this.elapsed - this.lastHitAt < 1200 ? (Math.floor(this.elapsed / 90) % 2 ? 0.45 : 1) : 1)
    this.playerShadow.setPosition(this.player.x, this.player.y + 13)

    this.wisps.children.iterate((wisp) => {
      if (!wisp?.body) return
      if (wisp.stunnedUntil > this.elapsed) {
        wisp.body.velocity.scale(0.95)
        return
      }
      wisp.setAlpha(0.9).setDepth(wisp.y)
      this.physics.moveToObject(wisp, this.player, 45 + this.lit * 9 + this.elapsed / 7000)
    })
    if (this.elapsed >= this.nextSpawnAt) {
      this.spawnWisp()
      this.nextSpawnAt = this.elapsed + 9000
    }
    this.collectAndLight()
    if (time >= this.nextPublishAt) {
      this.publishState()
      this.nextPublishAt = time + 100
    }
  }
}

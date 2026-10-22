import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

// Run the real scene logic without a browser. These substitutes provide only the
// rendering/input/physics interfaces; they do not implement any game rules.
class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y }
  copy(other) { this.x = other.x; this.y = other.y; return this }
  clone() { return new Vector2(this.x, this.y) }
  lengthSq() { return this.x ** 2 + this.y ** 2 }
  normalize() {
    const length = Math.hypot(this.x, this.y)
    if (length) { this.x /= length; this.y /= length }
    return this
  }
  scale(amount) { this.x *= amount; this.y *= amount; return this }
}

const Phaser = {
  Scene: class {},
  Scenes: { Events: { SHUTDOWN: 'shutdown' } },
  Math: {
    Vector2,
    Between: (min, max) => Math.floor((min + max) / 2),
    Distance: { Between: (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2) },
  },
  Input: { Keyboard: { JustDown: (key) => {
    const pressed = Boolean(key.justDown)
    key.justDown = false
    return pressed
  } } },
}

const source = readFileSync(new URL('./AngkorScene.js', import.meta.url), 'utf8')
  .replace("import Phaser from 'phaser'", '')
  .replace(/^export const /gm, 'const ')
  .replace('export default class AngkorScene', 'class AngkorScene')
const context = { Phaser }
runInNewContext(`${source}\nglobalThis.sceneExports = { AngkorScene, ANGKOR_STATE, ANGKOR_COMMAND }`, context)
const { AngkorScene, ANGKOR_STATE, ANGKOR_COMMAND } = context.sceneExports

function entity(x = 0, y = 0) {
  return {
    x, y, active: true, alpha: 1,
    body: {
      velocity: new Vector2(),
      setCircle() { return this },
      setCollideWorldBounds() { return this },
    },
    setDepth(value) { this.depth = value; return this },
    setOrigin() { return this },
    setVelocity(x, y = x) { this.body.velocity.x = x; this.body.velocity.y = y; return this },
    setAlpha(value) { this.alpha = value; return this },
    setScale(value) { this.scale = value; return this },
    setPosition(x, y) { this.x = x; this.y = y; return this },
    setTint() { return this },
    clearTint() { return this },
    setText(value) { this.text = value; return this },
    setColor() { return this },
    setCollideWorldBounds() { return this },
    destroy() {
      this.active = false
      if (this.group) this.group.items = this.group.items.filter((item) => item !== this)
    },
  }
}

function group() {
  const result = {
    items: [],
    add(item) { this.items.push(item); item.group = this; return this },
    countActive() { return this.items.filter((item) => item.active).length },
    getChildren() { return this.items },
  }
  result.children = { iterate: (callback) => result.items.forEach(callback) }
  return result
}

function setup() {
  const scene = new AngkorScene()
  const states = []
  const restartRequests = []
  const keyboardKeys = []
  scene.game = { events: new EventEmitter() }
  scene.events = new EventEmitter()
  scene.scene = { restart: (data) => restartRequests.push({ ...data }) }
  scene.game.events.on(ANGKOR_STATE, (state) => states.push({ ...state }))
  scene.input = { keyboard: {
    createCursorKeys: () => {
      const keys = Object.fromEntries(['up', 'down', 'left', 'right'].map((key) => [key, { isDown: false }]))
      keyboardKeys.push(...Object.values(keys))
      return keys
    },
    addKeys: (names) => {
      const keys = Object.fromEntries(names.split(',').map((key) => [key, { isDown: false }]))
      keyboardKeys.push(...Object.values(keys))
      return keys
    },
    resetKeys: () => keyboardKeys.forEach((key) => { key.isDown = false; key.justDown = false }),
  } }
  scene.physics = {
    paused: false,
    world: { setBounds() {} },
    add: { group, sprite: (x, y) => entity(x, y), overlap() {} },
    pause() { this.paused = true },
    resume() { this.paused = false },
    moveToObject() {},
  }
  scene.add = { group, image: (x, y) => entity(x, y) }
  scene.tweens = {
    paused: false,
    add() {},
    killTweensOf() {},
    pauseAll() { this.paused = true },
    resumeAll() { this.paused = false },
  }
  scene.cameras = { main: { flash() {}, shake() {} } }
  scene.createTextures = () => {}
  scene.drawGarden = () => {}
  scene.createPlayer = () => {
    scene.player = entity(480, 490)
    scene.playerShadow = entity(480, 503)
  }
  scene.createPlanters = () => {}
  scene.createLanterns = () => {
    scene.lanterns = [185, 480, 775].map((x) => ({
      x, y: 245, lit: false, glow: entity(), flame: entity(), label: entity(),
    }))
  }
  scene.create()
  return { scene, states, restartRequests }
}

test('first load is ready; start/pause/resume publish valid snapshots', () => {
  const { scene, states } = setup()
  assert.equal(states.at(-1).phase, 'ready')
  assert.equal(scene.physics.paused, true)
  assert.equal(scene.game.events.listenerCount(ANGKOR_COMMAND), 1)

  scene.game.events.emit(ANGKOR_COMMAND, { type: 'start' })
  assert.equal(scene.phase, 'playing')
  assert.equal(scene.wisps.countActive(), 2)
  assert.equal(scene.physics.paused, false)
  scene.game.events.emit(ANGKOR_COMMAND, { type: 'pause' })
  assert.equal(states.at(-1).phase, 'paused')
  assert.equal(scene.physics.paused, true)
  assert.equal(scene.tweens.paused, true)
  scene.game.events.emit(ANGKOR_COMMAND, { type: 'resume' })
  assert.equal(states.at(-1).phase, 'playing')
  assert.equal(scene.physics.paused, false)
  assert.equal(scene.tweens.paused, false)

  for (const snapshot of states) {
    assert.ok(['ready', 'playing', 'paused', 'won', 'lost'].includes(snapshot.phase))
    assert.ok(Number.isInteger(snapshot.remaining))
    assert.equal(typeof snapshot.dashReady, 'boolean')
  }
})

test('pause freezes elapsed time and dash cooldown; resume advances active time', () => {
  const { scene } = setup()
  scene.onCommand({ type: 'start' })
  scene.elapsed = 1000
  scene.dash()
  const nextDashAt = scene.nextDashAt
  scene.onCommand({ type: 'pause' })
  scene.update(50_000, 50_000)
  assert.equal(scene.elapsed, 1000)
  assert.equal(scene.nextDashAt, nextDashAt)
  scene.onCommand({ type: 'resume' })
  scene.update(50_016, 16)
  assert.equal(scene.elapsed, 1016)
  assert.equal(scene.nextDashAt, nextDashAt)
})

test('collecting caps the pouch at four and replenishes spent pickups', () => {
  const { scene } = setup()
  scene.onCommand({ type: 'start' })
  scene.carry = 3
  scene.pickups.getChildren().forEach((pickup) => pickup.setPosition(scene.player.x, scene.player.y))
  scene.collectAndLight()
  assert.equal(scene.carry, 4)
  assert.equal(scene.pickups.countActive(), 5)
  scene.collectAndLight()
  assert.equal(scene.carry, 4)
  assert.equal(scene.pickups.countActive(), 5)
  scene.elapsed += 650
  scene.collectAndLight()
  assert.equal(scene.carry, 4)
  assert.equal(scene.pickups.countActive(), 6)
})

test('a lantern requires four fireflies; all three lit lanterns win the round', () => {
  const { scene, states } = setup()
  scene.onCommand({ type: 'start' })
  scene.player.setPosition(185, 245)
  scene.carry = 3
  scene.collectAndLight()
  assert.equal(scene.lit, 0)
  assert.equal(scene.carry, 3)

  scene.lanterns.forEach((lantern, index) => {
    scene.player.setPosition(lantern.x, lantern.y)
    scene.carry = 4
    scene.collectAndLight()
    assert.equal(scene.carry, 0)
    assert.equal(scene.lit, index + 1)
    assert.equal(lantern.lit, true)
    assert.equal(lantern.label.text, 'ALIGHT')
  })
  assert.equal(scene.phase, 'won')
  assert.equal(states.at(-1).phase, 'won')
  assert.equal(scene.physics.paused, true)
})

test('damage has a shared invulnerability window and zero health ends the round', () => {
  const { scene, states } = setup()
  scene.onCommand({ type: 'start' })
  const [first, second] = scene.wisps.getChildren()
  scene.elapsed = 2000
  scene.hitWisp(scene.player, first)
  assert.equal(scene.health, 2)
  scene.hitWisp(scene.player, second)
  assert.equal(scene.health, 2)
  scene.elapsed = 3199
  scene.hitWisp(scene.player, second)
  assert.equal(scene.health, 2)
  scene.elapsed = 3200
  scene.hitWisp(scene.player, second)
  assert.equal(scene.health, 1)
  scene.elapsed = 4400
  scene.hitWisp(scene.player, first)
  assert.equal(scene.health, 0)
  assert.equal(scene.phase, 'lost')
  assert.equal(states.at(-1).phase, 'lost')
})

test('dashing stuns a wisp without health loss and enforces its cooldown', () => {
  const { scene, states } = setup()
  scene.onCommand({ type: 'start' })
  scene.elapsed = 100
  scene.dash()
  assert.equal(scene.dashUntil, 280)
  assert.equal(scene.nextDashAt, 2900)
  scene.hitWisp(scene.player, scene.wisps.getChildren()[0])
  assert.equal(scene.health, 3)
  assert.equal(scene.wisps.getChildren()[0].stunnedUntil, 1700)
  scene.elapsed = 200
  scene.dash()
  assert.equal(scene.nextDashAt, 2900)
  scene.publishState()
  assert.equal(states.at(-1).dashReady, false)
  scene.elapsed = 2900
  scene.publishState()
  assert.equal(states.at(-1).dashReady, true)
})

test('enemy spawning remains bounded even over a long round', () => {
  const { scene } = setup()
  scene.onCommand({ type: 'start' })
  for (let i = 0; i < 100; i++) scene.spawnWisp()
  assert.equal(scene.wisps.countActive(), 6)
  scene.elapsed = 80_000
  scene.update(80_016, 16)
  assert.equal(scene.wisps.countActive(), 6)
})

test('diagonal walking and dashing preserve their intended total speed', () => {
  const { scene } = setup()
  scene.onCommand({ type: 'start' })
  scene.keys.D.isDown = true
  scene.keys.S.isDown = true
  scene.update(16, 16)
  assert.ok(Math.abs(Math.hypot(scene.player.body.velocity.x, scene.player.body.velocity.y) - 190) < 0.001)
  assert.equal(scene.player.body.velocity.x, scene.player.body.velocity.y)
  scene.keys.SPACE.justDown = true
  scene.update(32, 16)
  assert.ok(Math.abs(Math.hypot(scene.player.body.velocity.x, scene.player.body.velocity.y) - 430) < 0.001)
})

test('virtual direction release and pause clear movement', () => {
  const { scene } = setup()
  scene.onCommand({ type: 'start' })
  scene.onCommand({ type: 'move', direction: 'right', isDown: true })
  scene.update(16, 16)
  assert.equal(scene.player.body.velocity.x, 190)
  scene.onCommand({ type: 'move', direction: 'right', isDown: false })
  scene.update(32, 16)
  assert.equal(scene.player.body.velocity.x, 0)
  scene.onCommand({ type: 'move', direction: 'left', isDown: true })
  scene.onCommand({ type: 'pause' })
  assert.equal(scene.virtualKeys.size, 0)
  scene.onCommand({ type: 'resume' })
  scene.update(48, 16)
  assert.equal(scene.player.body.velocity.x, 0)
})

test('restart auto-starts a clean round and shutdown removes the command listener', () => {
  const { scene, states, restartRequests } = setup()
  scene.onCommand({ type: 'start' })
  scene.elapsed = 45_000
  scene.health = 1
  scene.carry = 3
  scene.lit = 2
  scene.onCommand({ type: 'pause' })
  scene.onCommand({ type: 'restart' })
  assert.deepEqual(restartRequests.at(-1), { autoStart: true })
  scene.events.emit('shutdown')
  assert.equal(scene.game.events.listenerCount(ANGKOR_COMMAND), 0)
  scene.create(restartRequests.at(-1))
  assert.equal(scene.phase, 'playing')
  assert.equal(scene.elapsed, 0)
  assert.equal(scene.health, 3)
  assert.equal(scene.carry, 0)
  assert.equal(scene.lit, 0)
  assert.equal(scene.wisps.countActive(), 2)
  assert.equal(scene.pickups.countActive(), 6)
  assert.equal(states.at(-1).remaining, 90)
  assert.equal(scene.game.events.listenerCount(ANGKOR_COMMAND), 1)
})

test('timeout loses, while R requests immediate replay after a terminal state', () => {
  const { scene, restartRequests } = setup()
  scene.onCommand({ type: 'start' })
  scene.elapsed = 89_999
  scene.update(90_000, 16)
  assert.equal(scene.phase, 'lost')
  scene.keys.R.justDown = true
  scene.update(90_016, 16)
  assert.deepEqual(restartRequests.at(-1), { autoStart: true })
})

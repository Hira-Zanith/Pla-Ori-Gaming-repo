import assert from 'node:assert/strict'
import test from 'node:test'
import { createRun, startRun, pauseRun, resumeRun, stepRun, snapshotRun, WORLD, LIMITS, ENEMY_TYPES } from './engine.js'

function arena(seed = 7) {
  const run = createRun({ seed })
  startRun(run)
  run.nextSpawnAt = Infinity
  run.nextCacheAt = Infinity
  return run
}

function advance(run, duration, input = { x: 0, y: 0 }) {
  let remaining = duration
  while (remaining > 0.001) {
    const delta = Math.min(1000 / 60, remaining)
    stepRun(run, delta, input)
    remaining -= delta
  }
}

function enemy(run, kind = 'crawler', overrides = {}) {
  const spec = ENEMY_TYPES[kind]
  const value = { id: run.nextId++, kind, x: run.player.x + 200, y: run.player.y, hp: spec.hp, maxHp: spec.hp, radius: spec.radius, damage: spec.damage, points: spec.points, speed: 0, angle: 0, hitAt: -Infinity, ...overrides }
  run.enemies.push(value)
  return value
}

function bullet(run, overrides = {}) {
  const value = { id: run.nextId++, x: run.player.x + 20, y: run.player.y, angle: 0, vx: 720, vy: 0, radius: 4, damage: 24, life: 650, ...overrides }
  run.bullets.push(value)
  return value
}

function pickup(run, overrides = {}) {
  const value = { id: run.nextId++, x: run.player.x, y: run.player.y, radius: 13, amount: 25, expiresAt: run.time + 30000, ...overrides }
  run.pickups.push(value)
  return value
}

test('a fresh run starts ready with the complete UI contract and only Play begins time', () => {
  const run = createRun({ seed: 11 })
  assert.deepEqual(snapshotRun(run), { phase: 'ready', health: 100, maxHealth: 100, elapsed: 0, kills: 0, score: 0, wave: 1, enemyCount: 0, bulletCount: 0, healthPickupCount: 0, invulnerable: false, weaponRange: 360 })
  stepRun(run, 100, { x: 1, y: 1 })
  assert.equal(run.time, 0)
  resumeRun(run)
  assert.equal(run.phase, 'ready')
  startRun(run)
  stepRun(run, 100)
  assert.equal(run.phase, 'playing')
  assert.ok(run.time > 99)
})

test('cardinal, diagonal and analog movement accelerate smoothly without a diagonal boost', () => {
  const straight = arena()
  const diagonal = arena()
  const analog = arena()
  stepRun(straight, 16, { x: 1, y: 0 })
  assert.ok(straight.player.vx > 0 && straight.player.vx < 220)
  advance(straight, 1484, { x: 1, y: 0 })
  advance(diagonal, 1500, { x: 1, y: 1 })
  advance(analog, 1500, { x: 0.5, y: 0 })
  const origin = { x: WORLD.width / 2, y: WORLD.height / 2 }
  const travelled = (run) => Math.hypot(run.player.x - origin.x, run.player.y - origin.y)
  assert.ok(Math.abs(travelled(straight) - travelled(diagonal)) < 0.01)
  assert.ok(Math.abs(Math.hypot(diagonal.player.vx, diagonal.player.vy) - 220) < 0.001)
  assert.equal(analog.player.vx, 110)
  const before = straight.player.x
  advance(straight, 300)
  assert.equal(straight.player.vx, 0)
  assert.ok(straight.player.x > before)
})

test('movement remains inside every world edge and invalid analog input is harmless', () => {
  const run = arena()
  run.player.x = WORLD.width - 30
  run.player.y = WORLD.height - 30
  advance(run, 1000, { x: 100, y: 100 })
  assert.ok(run.player.x <= WORLD.width - run.player.radius)
  assert.ok(run.player.y <= WORLD.height - run.player.radius)
  run.player.x = 28; run.player.y = 28
  advance(run, 1000, { x: -1, y: -1 })
  assert.ok(run.player.x >= run.player.radius && run.player.y >= run.player.radius)
  advance(run, 1000, { x: NaN, y: Infinity })
  assert.ok(Number.isFinite(run.player.x) && Number.isFinite(run.player.y))
})

test('auto fire selects the nearest live target and remains silent outside its range', () => {
  const run = arena()
  enemy(run, 'brute', { x: run.player.x + 300 })
  const near = enemy(run, 'runner', { x: run.player.x, y: run.player.y - 120 })
  stepRun(run, 1)
  assert.equal(run.bullets.length, 1)
  assert.ok(Math.abs(run.player.angle + Math.PI / 2) < 0.001)
  advance(run, 200)
  assert.equal(run.enemies.includes(near), false)
  assert.equal(run.kills, 1)
  const distant = arena()
  enemy(distant, 'crawler', { x: distant.player.x + 400 })
  advance(distant, 1000)
  assert.equal(distant.bullets.length, 0)
  assert.equal(distant.events.some((event) => event.cue === 'shot'), false)
})

test('real automatic shots reduce enemy HP, kill exactly once and add score', () => {
  const run = arena()
  const target = enemy(run)
  advance(run, 260)
  assert.equal(target.hp, 12)
  assert.equal(run.kills, 0)
  advance(run, 350)
  assert.equal(run.enemies.length, 0)
  assert.equal(run.kills, 1)
  assert.equal(run.score, ENEMY_TYPES.crawler.points)
  advance(run, 500)
  assert.equal(run.score, ENEMY_TYPES.crawler.points + 10)
  assert.equal(run.events.filter((event) => event.cue === 'kill').length, 1)
})

test('auto fire can hit an enemy inside the muzzle instead of locking onto an unhittable target', () => {
  for (const offset of [0, 3, 10]) {
    const run = arena()
    enemy(run, 'runner', { x: run.player.x + offset })
    stepRun(run, 1)
    assert.equal(run.enemies.length, 0)
    assert.equal(run.kills, 1)
    assert.equal(run.bullets.length, 0)
  }
})

test('fast bullets hit the first intersected enemy even when array order is reversed', () => {
  const run = arena()
  run.nextShotAt = Infinity
  const farther = enemy(run, 'crawler', { x: run.player.x + 450 })
  const nearer = enemy(run, 'runner', { x: run.player.x + 150 })
  bullet(run, { vx: 180000, damage: 200 })
  stepRun(run, 8)
  assert.equal(run.enemies.includes(nearer), false)
  assert.equal(farther.hp, farther.maxHp)
  assert.equal(run.bullets.length, 0)
  assert.equal(run.kills, 1)
})

test('multiple bullets cannot count one enemy twice and missed shots expire or leave the world', () => {
  const run = arena()
  run.nextShotAt = Infinity
  enemy(run, 'runner', { x: run.player.x + 40 })
  bullet(run, { damage: 100 })
  bullet(run, { damage: 100 })
  stepRun(run, 40)
  assert.equal(run.kills, 1)
  advance(run, 800)
  assert.equal(run.bullets.length, 0)
  bullet(run, { x: WORLD.width - 1 })
  stepRun(run, 100)
  assert.equal(run.bullets.length, 0)
})

test('contact damage has one shared invulnerability period and visible feedback', () => {
  const run = arena()
  run.nextShotAt = Infinity
  const crawler = enemy(run, 'crawler', { x: run.player.x + 10, hp: 999 })
  enemy(run, 'brute', { x: run.player.x + 15, hp: 999 })
  stepRun(run, 1)
  assert.equal(run.player.hp, 88)
  assert.equal(snapshotRun(run).invulnerable, true)
  assert.ok(run.events.some((event) => event.type === 'effect' && event.kind === 'hit' && event.target === 'player'))
  for (let i = 0; i < 9; i++) {
    crawler.x = run.player.x; crawler.y = run.player.y
    stepRun(run, 100)
  }
  assert.equal(run.player.hp, 88)
  crawler.x = run.player.x; crawler.y = run.player.y
  advance(run, 150)
  assert.equal(run.player.hp, 76)
})

test('health pickups heal to the cap, stay available at full HP, and expire safely', () => {
  const run = arena()
  pickup(run)
  stepRun(run, 1)
  assert.equal(run.pickups.length, 1)
  run.player.hp = 90
  stepRun(run, 1)
  assert.equal(run.player.hp, 100)
  assert.equal(run.pickups.length, 0)
  assert.equal(run.events.filter((event) => event.cue === 'pickup').length, 1)
  assert.equal(run.events.find((event) => event.kind === 'pickup').amount, 10)
  pickup(run, { expiresAt: run.time + 10 })
  stepRun(run, 20)
  assert.equal(run.pickups.length, 0)
})

test('a timed health cache appears nearby without relying on enemy-drop luck', () => {
  const run = arena()
  run.nextCacheAt = 18000
  advance(run, 18100)
  assert.equal(run.pickups.length, 1)
  const item = run.pickups[0]
  assert.ok(Math.hypot(item.x - run.player.x, item.y - run.player.y) <= 170)
  assert.ok(item.x >= 0 && item.x <= WORLD.width && item.y >= 0 && item.y <= WORLD.height)
})

test('pause freezes every gameplay deadline, projectile and pickup and clears movement', () => {
  const run = arena()
  enemy(run)
  pickup(run, { x: run.player.x + 80 })
  advance(run, 100, { x: 1, y: 0 })
  pauseRun(run)
  assert.equal(run.player.vx, 0)
  const before = structuredClone(run)
  advance(run, 20000, { x: 1, y: 1 })
  assert.deepEqual(run, before)
  startRun(run)
  assert.equal(run.phase, 'paused')
  resumeRun(run)
  stepRun(run, 100)
  assert.ok(run.time > before.time)
})

test('game over happens once, freezes simulation, and a new run resets all gameplay', () => {
  const run = arena()
  run.nextShotAt = Infinity
  enemy(run, 'brute', { x: run.player.x, damage: 100 })
  stepRun(run, 50)
  assert.equal(run.phase, 'gameover')
  assert.equal(run.player.hp, 0)
  const time = run.time
  advance(run, 10000, { x: 1, y: 0 })
  resumeRun(run); startRun(run)
  assert.equal(run.phase, 'gameover')
  assert.equal(run.time, time)
  assert.equal(run.events.filter((event) => event.cue === 'gameover').length, 1)
  const fresh = createRun({ seed: 7 })
  assert.equal(fresh.player.hp, 100)
  assert.equal(fresh.time, 0)
  assert.equal(fresh.kills, 0)
  assert.equal(fresh.score, 0)
  assert.deepEqual(fresh.enemies, [])
  assert.deepEqual(fresh.bullets, [])
  assert.deepEqual(fresh.pickups, [])
  assert.equal(fresh.player.invulnerableUntil, 0)
})

test('spawning preserves a safe distance even at the four corners and edges', () => {
  for (const [x, y] of [[26, 26], [1774, 26], [26, 1374], [1774, 1374], [900, 26], [26, 700], [900, 700]]) {
    for (let seed = 0; seed < 20; seed++) {
      const run = arena(seed)
      run.player.x = x; run.player.y = y
      run.nextSpawnAt = 0
      stepRun(run, 1)
      assert.equal(run.enemies.length, 1)
      assert.ok(Math.hypot(run.enemies[0].x - run.player.x, run.enemies[0].y - run.player.y) >= 340)
    }
  }
})

test('all three enemy types appear as difficulty increases and runs remain deterministic', () => {
  const makeProgression = () => {
    const run = arena(912)
    const kinds = new Set()
    for (let i = 0; i < 150; i++) {
      run.time = i * 600
      run.nextSpawnAt = 0
      stepRun(run, 1)
      for (const candidate of run.enemies) kinds.add(candidate.kind)
      run.enemies = []
    }
    return { run, kinds }
  }
  const first = makeProgression()
  const second = makeProgression()
  assert.deepEqual([...first.kinds].sort(), ['brute', 'crawler', 'runner'])
  assert.deepEqual(first.run, second.run)
  assert.equal(first.run.wave, 3)
  assert.ok(ENEMY_TYPES.runner.speed > ENEMY_TYPES.crawler.speed)
  assert.ok(ENEMY_TYPES.brute.hp > ENEMY_TYPES.crawler.hp)
  assert.ok(first.run.nextSpawnAt - first.run.time < 1450)
})

test('sustained play keeps enemy, pickup and queued effect counts bounded', () => {
  const run = arena(25)
  run.nextSpawnAt = 0
  run.nextCacheAt = 0
  run.nextShotAt = Infinity
  run.player.invulnerableUntil = Infinity
  for (let i = 0; i < 1800; i++) stepRun(run, 100)
  assert.equal(run.enemies.length, LIMITS.enemies)
  assert.ok(run.pickups.length <= LIMITS.pickups)
  assert.ok(run.events.length <= LIMITS.events)
  assert.ok(run.player.hp === 100)
  assert.ok(run.time >= 179999)
})

test('the projectile cap prevents a new shot until an existing bullet is cleaned up', () => {
  const run = arena()
  enemy(run, 'brute')
  for (let i = 0; i < LIMITS.bullets; i++) bullet(run, { x: 100, y: 100 + i, vx: 0, vy: 0, life: 1 })
  stepRun(run, 1)
  assert.equal(run.bullets.length, 0)
  assert.equal(run.events.some((event) => event.cue === 'shot'), false)
  stepRun(run, 1)
  assert.equal(run.bullets.length, 1)
})

test('invalid or suspended-frame deltas cannot corrupt state or fast-forward a run', () => {
  const run = arena()
  const before = structuredClone(run)
  for (const delta of [NaN, Infinity, -1, 0]) stepRun(run, delta)
  assert.deepEqual(run, before)
  stepRun(run, 100000, { x: 1, y: 0 })
  assert.ok(Math.abs(run.time - 100) < 0.0001)
  assert.ok(run.player.x - before.player.x < 22)
})

test('a real unattended run fires, heals, escalates through all enemy types and ends only once', () => {
  const run = createRun({ seed: 1 })
  startRun(run)
  const kinds = new Set()
  let damageEvents = 0
  let healing = 0
  let endings = 0
  for (let frame = 0; frame < 10800 && run.phase === 'playing'; frame++) {
    stepRun(run, 1000 / 60)
    for (const candidate of run.enemies) kinds.add(candidate.kind)
    for (const event of run.events.splice(0)) {
      if (event.target === 'player') damageEvents++
      if (event.kind === 'pickup') healing += event.amount
      if (event.cue === 'gameover') endings++
    }
  }
  assert.equal(run.phase, 'gameover')
  assert.equal(run.player.hp, 0)
  assert.ok(run.time > 30000 && run.time < 180000)
  assert.ok(run.kills > 30 && run.score > 1000)
  assert.deepEqual([...kinds].sort(), ['brute', 'crawler', 'runner'])
  assert.ok(damageEvents > 1 && healing > 0)
  assert.equal(endings, 1)
  const final = snapshotRun(run)
  advance(run, 1000, { x: 1, y: 1 })
  assert.deepEqual(snapshotRun(run), final)
})

test('real movement can survive two minutes of normal encounters without granting health or removing enemies', () => {
  const run = createRun({ seed: 1 })
  startRun(run)
  const origin = { ...run.player }
  let travelled = 0
  for (let frame = 0; frame < 7200 && run.phase === 'playing'; frame++) {
    const time = run.time / 1000
    const x = 900 + 430 * Math.cos(time / 3) - run.player.x
    const y = 700 + 330 * Math.sin(time / 3) - run.player.y
    const length = Math.max(1, Math.hypot(x, y))
    const previous = { ...run.player }
    stepRun(run, 1000 / 60, { x: x / length, y: y / length })
    travelled += Math.hypot(run.player.x - previous.x, run.player.y - previous.y)
    run.events.length = 0
    assert.ok(run.enemies.length <= LIMITS.enemies)
    assert.ok(run.bullets.length <= LIMITS.bullets)
    assert.ok(run.pickups.length <= LIMITS.pickups)
    assert.ok(run.player.hp <= 100)
  }
  assert.equal(run.phase, 'playing')
  assert.ok(run.time >= 119999)
  assert.ok(run.kills > 100 && run.score > 2000)
  assert.ok(travelled > 15000)
  assert.ok(Math.hypot(run.player.x - origin.x, run.player.y - origin.y) > 100)
})

// Pure survival rules. Phaser owns rendering and input; this model owns the run.
export const WORLD = Object.freeze({ width: 1800, height: 1400 })
export const LIMITS = Object.freeze({ enemies: 70, bullets: 48, pickups: 6, events: 256, spawnDistance: 380, weaponRange: 360 })
export const ENEMY_TYPES = Object.freeze({
  crawler: Object.freeze({ speed: 64, hp: 36, radius: 16, damage: 12, points: 15 }),
  runner: Object.freeze({ speed: 118, hp: 24, radius: 12, damage: 9, points: 20 }),
  brute: Object.freeze({ speed: 43, hp: 108, radius: 25, damage: 24, points: 50 }),
})

const PLAYER_SPEED = 220
const FIRE_INTERVAL = 280
const BULLET_SPEED = 720
const BULLET_DAMAGE = 24
const INVULNERABILITY = 1000
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const distanceSquared = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

function random(run) {
  // Mulberry32: a seed reproduces the same encounters without browser globals.
  run.randomState = (run.randomState + 0x6d2b79f5) >>> 0
  let value = run.randomState
  value = Math.imul(value ^ (value >>> 15), value | 1)
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296
}

function emit(run, event) {
  if (run.events.length >= LIMITS.events) run.events.shift()
  run.events.push(event)
}

function sound(run, cue) { emit(run, { type: 'sound', cue }) }
function effect(run, kind, x, y, extra = {}) { emit(run, { type: 'effect', kind, x, y, ...extra }) }

export function createRun({ seed = Date.now() } = {}) {
  return {
    phase: 'ready', time: 0, kills: 0, score: 0, killScore: 0, wave: 1,
    player: { x: WORLD.width / 2, y: WORLD.height / 2, vx: 0, vy: 0, radius: 16, hp: 100, maxHp: 100, angle: 0, invulnerableUntil: 0, knockbackX: 0, knockbackY: 0 },
    enemies: [], bullets: [], pickups: [], events: [],
    randomState: Number.isFinite(seed) ? seed >>> 0 : 1,
    nextId: 1, nextSpawnAt: 900, nextShotAt: 0, nextCacheAt: 18000,
  }
}

export function startRun(run) {
  if (run.phase === 'ready') run.phase = 'playing'
}

export function pauseRun(run) {
  if (run.phase !== 'playing') return
  run.phase = 'paused'
  run.player.vx = 0
  run.player.vy = 0
}

export function resumeRun(run) {
  if (run.phase === 'paused') run.phase = 'playing'
}

function spawnPosition(run, radius) {
  const margin = radius + 18
  for (let attempt = 0; attempt < 28; attempt++) {
    const angle = random(run) * Math.PI * 2
    const distance = 430 + random(run) * 200
    const position = {
      x: clamp(run.player.x + Math.cos(angle) * distance, margin, WORLD.width - margin),
      y: clamp(run.player.y + Math.sin(angle) * distance, margin, WORLD.height - margin),
    }
    if (distanceSquared(position, run.player) >= LIMITS.spawnDistance ** 2) return position
  }
  // Corners remain a safe fallback even when the player hugs a world boundary.
  return [
    { x: margin, y: margin }, { x: WORLD.width - margin, y: margin },
    { x: margin, y: WORLD.height - margin }, { x: WORLD.width - margin, y: WORLD.height - margin },
  ].sort((a, b) => distanceSquared(b, run.player) - distanceSquared(a, run.player))[0]
}

function spawnEnemy(run) {
  if (run.enemies.length >= LIMITS.enemies) return
  const roll = random(run)
  const kind = run.time >= 35000 && roll < 0.2 ? 'brute' : run.time >= 15000 && roll < 0.55 ? 'runner' : 'crawler'
  const spec = ENEMY_TYPES[kind]
  const position = spawnPosition(run, spec.radius)
  run.enemies.push({
    id: run.nextId++, kind, ...position, radius: spec.radius,
    hp: spec.hp, maxHp: spec.hp, angle: 0,
    speed: spec.speed * Math.min(1.7, 1 + run.time / 210000),
    damage: spec.damage, points: spec.points, hitAt: -Infinity, spawnedAt: run.time,
  })
}

function addPickup(run, x, y) {
  if (run.pickups.length >= LIMITS.pickups) return
  run.pickups.push({ id: run.nextId++, x: clamp(x, 28, WORLD.width - 28), y: clamp(y, 28, WORLD.height - 28), radius: 13, amount: 25, expiresAt: run.time + 30000, spawnedAt: run.time })
}

function scheduleEncounters(run) {
  const wave = Math.floor(run.time / 30000) + 1
  if (wave !== run.wave) { run.wave = wave; sound(run, 'wave') }
  if (run.time >= run.nextSpawnAt) {
    const batch = 1 + Math.min(2, Math.floor(run.time / 90000))
    for (let i = 0; i < batch; i++) spawnEnemy(run)
    run.nextSpawnAt = run.time + Math.max(300, 1450 - run.time / 130)
  }
  if (run.time >= run.nextCacheAt) {
    const angle = random(run) * Math.PI * 2
    const distance = 100 + random(run) * 70
    addPickup(run, run.player.x + Math.cos(angle) * distance, run.player.y + Math.sin(angle) * distance)
    run.nextCacheAt = run.time + 20000
  }
}

function movePlayer(run, dt, input) {
  const player = run.player
  let x = Number.isFinite(input.x) ? input.x : 0
  let y = Number.isFinite(input.y) ? input.y : 0
  const magnitude = Math.hypot(x, y)
  if (magnitude > 1) { x /= magnitude; y /= magnitude }
  const differenceX = x * PLAYER_SPEED - player.vx
  const differenceY = y * PLAYER_SPEED - player.vy
  const difference = Math.hypot(differenceX, differenceY)
  const acceleration = (magnitude ? 1500 : 1900) * dt
  if (difference > acceleration) {
    player.vx += differenceX / difference * acceleration
    player.vy += differenceY / difference * acceleration
  } else { player.vx = x * PLAYER_SPEED; player.vy = y * PLAYER_SPEED }
  const min = player.radius + 10
  player.x = clamp(player.x + (player.vx + player.knockbackX) * dt, min, WORLD.width - min)
  player.y = clamp(player.y + (player.vy + player.knockbackY) * dt, min, WORLD.height - min)
  player.knockbackX *= Math.exp(-11 * dt)
  player.knockbackY *= Math.exp(-11 * dt)
}

function fireAtNearest(run) {
  if (run.time < run.nextShotAt || run.bullets.length >= LIMITS.bullets) return
  let target = null
  let nearest = LIMITS.weaponRange ** 2
  for (const enemy of run.enemies) {
    const distance = distanceSquared(enemy, run.player)
    if (enemy.hp > 0 && distance <= nearest) { target = enemy; nearest = distance }
  }
  if (!target) return
  const player = run.player
  const angle = Math.atan2(target.y - player.y, target.x - player.x)
  player.angle = angle
  const x = player.x + Math.cos(angle) * 21
  const y = player.y + Math.sin(angle) * 21
  // Collision starts at the player so touching enemies cannot sit behind the
  // muzzle and trap auto-aim forever. The flash still appears at the gun tip.
  run.bullets.push({ id: run.nextId++, x: player.x, y: player.y, angle, vx: Math.cos(angle) * BULLET_SPEED, vy: Math.sin(angle) * BULLET_SPEED, radius: 4, damage: BULLET_DAMAGE, life: 650 })
  run.nextShotAt = run.time + FIRE_INTERVAL
  effect(run, 'shot', x, y, { angle })
  sound(run, 'shot')
}

function moveEnemies(run, dt) {
  for (const enemy of run.enemies) {
    const dx = run.player.x - enemy.x
    const dy = run.player.y - enemy.y
    const distance = Math.hypot(dx, dy)
    enemy.angle = Math.atan2(dy, dx)
    if (distance > 0.01) {
      const speed = enemy.speed ?? ENEMY_TYPES[enemy.kind].speed
      enemy.x += dx / distance * speed * dt
      enemy.y += dy / distance * speed * dt
    }
  }
  // Gentle separation keeps silhouettes readable without a costly physics world.
  for (let i = 0; i < run.enemies.length; i++) {
    for (let j = i + 1; j < run.enemies.length; j++) {
      const a = run.enemies[i]
      const b = run.enemies[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy)
      const minimum = (a.radius + b.radius) * 0.8
      if (distance > 0.01 && distance < minimum) {
        const push = (minimum - distance) * Math.min(0.5, dt * 6)
        a.x -= dx / distance * push; a.y -= dy / distance * push
        b.x += dx / distance * push; b.y += dy / distance * push
      }
    }
  }
  for (const enemy of run.enemies) {
    enemy.x = clamp(enemy.x, enemy.radius, WORLD.width - enemy.radius)
    enemy.y = clamp(enemy.y, enemy.radius, WORLD.height - enemy.radius)
  }
}

// Earliest intersection along a bullet's movement, so a fast bullet cannot skip
// a narrow target or hit a farther target simply because of array order.
function segmentHit(x, y, nextX, nextY, enemy, radius) {
  const dx = nextX - x
  const dy = nextY - y
  const offsetX = x - enemy.x
  const offsetY = y - enemy.y
  const c = offsetX ** 2 + offsetY ** 2 - radius ** 2
  if (c <= 0) return 0
  const a = dx ** 2 + dy ** 2
  if (a === 0) return Infinity
  const b = 2 * (offsetX * dx + offsetY * dy)
  const discriminant = b ** 2 - 4 * a * c
  if (discriminant < 0) return Infinity
  const t = (-b - Math.sqrt(discriminant)) / (2 * a)
  return t >= 0 && t <= 1 ? t : Infinity
}

function moveBullets(run, dt) {
  for (const bullet of run.bullets) {
    const nextX = bullet.x + bullet.vx * dt
    const nextY = bullet.y + bullet.vy * dt
    let target = null
    let closest = Infinity
    for (const enemy of run.enemies) {
      if (enemy.hp <= 0) continue
      const hit = segmentHit(bullet.x, bullet.y, nextX, nextY, enemy, enemy.radius + bullet.radius)
      if (hit < closest) { closest = hit; target = enemy }
    }
    if (target) {
      target.hp = Math.max(0, target.hp - bullet.damage)
      target.hitAt = run.time
      bullet.life = 0
      effect(run, 'hit', target.x, target.y, { target: 'enemy', enemyKind: target.kind })
      if (target.hp === 0) {
        run.kills++
        run.killScore += target.points ?? ENEMY_TYPES[target.kind].points
        effect(run, 'kill', target.x, target.y, { enemyKind: target.kind })
        sound(run, 'kill')
        if (random(run) < 0.12) addPickup(run, target.x, target.y)
      }
    } else { bullet.x = nextX; bullet.y = nextY; bullet.life -= dt * 1000 }
  }
  run.bullets = run.bullets.filter((bullet) => bullet.life > 0 && bullet.x >= -20 && bullet.y >= -20 && bullet.x <= WORLD.width + 20 && bullet.y <= WORLD.height + 20)
  run.enemies = run.enemies.filter((enemy) => enemy.hp > 0)
}

function resolveContact(run) {
  const player = run.player
  if (run.time < player.invulnerableUntil) return
  const enemy = run.enemies.find((candidate) => distanceSquared(candidate, player) < (candidate.radius + player.radius) ** 2)
  if (!enemy) return
  player.hp = Math.max(0, player.hp - (enemy.damage ?? ENEMY_TYPES[enemy.kind].damage))
  player.invulnerableUntil = run.time + INVULNERABILITY
  const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x)
  player.knockbackX = Math.cos(angle) * 175
  player.knockbackY = Math.sin(angle) * 175
  effect(run, 'hit', player.x, player.y, { target: 'player' })
  sound(run, 'hit')
  if (player.hp === 0) {
    run.phase = 'gameover'
    player.vx = 0; player.vy = 0
    sound(run, 'gameover')
  }
}

function collectPickups(run) {
  run.pickups = run.pickups.filter((pickup) => {
    if (run.time >= pickup.expiresAt) return false
    if (run.player.hp >= run.player.maxHp || distanceSquared(pickup, run.player) > (pickup.radius + run.player.radius + 5) ** 2) return true
    const healed = Math.min(run.player.maxHp - run.player.hp, pickup.amount)
    run.player.hp += healed
    effect(run, 'pickup', pickup.x, pickup.y, { amount: healed })
    sound(run, 'pickup')
    return false
  })
}

export function stepRun(run, deltaMs, input = { x: 0, y: 0 }) {
  if (run.phase !== 'playing' || !Number.isFinite(deltaMs) || deltaMs <= 0) return
  let remaining = Math.min(100, deltaMs)
  while (remaining > 0.0001 && run.phase === 'playing') {
    const milliseconds = Math.min(1000 / 120, remaining)
    const dt = milliseconds / 1000
    run.time += milliseconds
    movePlayer(run, dt, input)
    scheduleEncounters(run)
    moveEnemies(run, dt)
    fireAtNearest(run)
    moveBullets(run, dt)
    collectPickups(run)
    resolveContact(run)
    run.score = Math.floor(run.time / 1000) * 10 + run.killScore
    remaining -= milliseconds
  }
}

export function snapshotRun(run) {
  return {
    phase: run.phase, health: run.player.hp, maxHealth: run.player.maxHp,
    elapsed: Math.floor(run.time / 1000), kills: run.kills, score: run.score,
    wave: run.wave, enemyCount: run.enemies.length, bulletCount: run.bullets.length,
    healthPickupCount: run.pickups.length,
    invulnerable: run.phase === 'playing' && run.time < run.player.invulnerableUntil,
    weaponRange: LIMITS.weaponRange,
  }
}

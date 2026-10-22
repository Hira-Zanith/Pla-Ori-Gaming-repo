import { LEVELS } from './levels.js'

export { LEVELS }
const MAX_HEALTH = 5
const WIDTH = 28
const HEIGHT = 44
const GRAVITY = 1400
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const integer = (value, fallback = 0) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback
const sound = (run, cue) => run.events.push({ type: 'sound', cue })
const near = (a, b, radius) => Math.hypot(a.x - b.x, a.y - b.y) < radius

// Phaser resets key state at phase changes; an OS repeat must not become a new action.
export function freshKeyPress(key, justDown) {
  const pressed = justDown(key)
  return pressed && key.originalEvent?.repeat !== true
}

function prepareLevel(run, checkpoint = 0) {
  const level = LEVELS[run.level]
  run.checkpoint = checkpoint === 1 ? 1 : 0
  run.player = { x: run.checkpoint ? level.checkpointX : 105, y: 450, vx: 0, vy: 0, facing: 1, grounded: true, jumps: 0 }
  run.health = MAX_HEALTH
  run.collected = new Set()
  run.enemies = level.enemies.map((enemy, index) => ({ ...enemy, id: `enemy-${index}`, y: 450, health: run.difficulty === 'story' ? 1 : 2, direction: index % 2 ? -1 : 1, hitAt: -1000, lastSwing: -1 }))
  run.boss = level.boss ? { ...level.boss, y: 450, health: run.difficulty === 'story' ? 8 : level.boss.health, maxHealth: run.difficulty === 'story' ? 8 : level.boss.health, mode: 'idle', until: 0, nextAttack: run.time + 1100, direction: -1, lastSwing: -1, hitAt: -1000 } : null
  run.projectiles = []
  run.groundedAt = run.time
  run.jumpUntil = 0
  run.attackUntil = 0
  run.nextAttack = run.time
  run.dashUntil = 0
  run.nextDash = run.time
  run.invulnerableUntil = run.time + 900
  run.swing = 0
  run.message = 'Find three ember sigils, then reach the beacon.'
  run.messageUntil = run.time + 2600
  if (run.checkpoint) {
    for (const kind of ['sigils', 'gems', 'heals']) level[kind].forEach((pickup, index) => { if (pickup.x < level.checkpointX) run.collected.add(`${kind}-${index}`) })
    run.enemies.forEach((enemy) => { if (enemy.x < level.checkpointX) enemy.health = 0 })
  }
  run.checkpointState = captureCheckpoint(run)
}

function captureCheckpoint(run) {
  return { score: run.score, gems: run.gems, collected: [...run.collected], dead: run.enemies.filter((enemy) => enemy.health <= 0).map((enemy) => enemy.id) }
}

export function createRun(progress = null, difficulty = 'normal') {
  const run = {
    phase: 'ready', level: clamp(integer(progress?.level), 0, LEVELS.length - 1),
    difficulty: difficulty === 'story' ? 'story' : 'normal', score: integer(progress?.score),
    gems: integer(progress?.gems), deaths: integer(progress?.deaths), time: integer(progress?.elapsed) * 1000,
    events: [], reason: '', canContinue: Boolean(progress),
  }
  prepareLevel(run, progress?.checkpoint)
  return run
}

export function progressOf(run) {
  return { level: run.level, checkpoint: run.checkpoint, score: run.checkpointState.score, gems: run.checkpointState.gems, deaths: run.deaths, elapsed: Math.floor(run.time / 1000) }
}

export function beginRun(run) {
  if (run.phase !== 'ready') return
  run.phase = 'playing'
  run.events.push({ type: 'save', progress: progressOf(run) })
}

export function pauseRun(run) { if (run.phase === 'playing') run.phase = 'paused' }
export function resumeRun(run) { if (run.phase === 'paused') run.phase = 'playing' }

export function respawnRun(run) {
  if (!['dead', 'paused'].includes(run.phase)) return
  const checkpointState = run.checkpointState
  prepareLevel(run, run.checkpoint)
  run.score = checkpointState.score
  run.gems = checkpointState.gems
  run.collected = new Set(checkpointState.collected)
  run.enemies.forEach((enemy) => { if (checkpointState.dead.includes(enemy.id)) enemy.health = 0 })
  run.checkpointState = checkpointState
  run.phase = 'playing'
  run.events.push({ type: 'save', progress: progressOf(run) })
}

export function nextLevel(run) {
  if (run.phase !== 'chapter') return
  run.level++
  prepareLevel(run)
  run.phase = 'playing'
  run.events.push({ type: 'save', progress: progressOf(run) })
}

export function requestJump(run) { if (run.phase === 'playing') run.jumpUntil = run.time + 140 }

export function requestAttack(run) {
  if (run.phase !== 'playing' || run.time < run.nextAttack) return false
  run.attackUntil = run.time + 180
  run.nextAttack = run.time + 310
  run.swing++
  sound(run, 'attack')
  return true
}

export function requestDash(run) {
  if (run.phase !== 'playing' || run.time < run.nextDash) return false
  run.dashUntil = run.time + 130
  run.nextDash = run.time + 1050
  sound(run, 'dash')
  return true
}

function die(run, reason) {
  if (run.phase !== 'playing') return
  run.phase = 'dead'
  run.health = 0
  run.deaths++
  run.reason = reason
  sound(run, 'death')
  run.events.push({ type: 'save', progress: progressOf(run) })
}

export function hurtPlayer(run, amount = 1) {
  if (run.phase !== 'playing' || run.time < run.invulnerableUntil || run.time < run.dashUntil) return false
  run.health = Math.max(0, run.health - amount)
  run.invulnerableUntil = run.time + (run.difficulty === 'story' ? 1700 : 1100)
  run.player.vx = -run.player.facing * 150
  run.player.vy = -130
  sound(run, 'hit')
  if (run.health <= 0) die(run, 'The light is still waiting. Rise again at your last checkpoint.')
  return true
}

function setMessage(run, message) { run.message = message; run.messageUntil = run.time + 2400 }

function updateCombat(run, delta) {
  const player = run.player
  const swinging = run.time < run.attackUntil
  for (const enemy of run.enemies) {
    if (enemy.health <= 0) continue
    enemy.x += enemy.direction * (run.difficulty === 'story' ? 35 : 48) * delta
    if (enemy.x >= enemy.max) { enemy.x = enemy.max; enemy.direction = -1 }
    if (enemy.x <= enemy.min) { enemy.x = enemy.min; enemy.direction = 1 }
    if (swinging && enemy.lastSwing !== run.swing && Math.abs(player.y - enemy.y) < 66 && (enemy.x - player.x) * player.facing > -14 && (enemy.x - player.x) * player.facing < 86) {
      enemy.lastSwing = run.swing
      enemy.health--
      enemy.hitAt = run.time
      enemy.x = clamp(enemy.x + player.facing * 20, enemy.min, enemy.max)
      if (enemy.health <= 0) { run.score += 150; sound(run, 'pickup') }
    }
    if (enemy.health > 0 && Math.abs(enemy.x - player.x) < 30 && Math.abs(enemy.y - player.y) < 43) {
      if (player.vy > 70 && player.y < enemy.y - 22) {
        enemy.health = 0; player.vy = -330; run.score += 150; sound(run, 'pickup')
      } else hurtPlayer(run)
    }
  }
  const boss = run.boss
  if (!boss || boss.health <= 0 || player.x < 2650) return
  if (run.time >= boss.nextAttack && boss.mode === 'idle') {
    boss.mode = 'telegraph'; boss.until = run.time + 750; boss.direction = player.x > boss.x ? 1 : -1
  }
  if (boss.mode === 'telegraph' && run.time >= boss.until) {
    boss.mode = 'charge'; boss.until = run.time + 650
    const speed = run.difficulty === 'story' ? 165 : 215
    for (const offset of [-0.18, 0, 0.18]) {
      const direction = player.x > boss.x ? 1 : -1
      run.projectiles.push({ x: boss.x, y: boss.y - 25, vx: direction * speed, vy: offset * speed, life: 2400 })
    }
    sound(run, 'boss')
  }
  if (boss.mode === 'charge') {
    boss.x = clamp(boss.x + boss.direction * (run.difficulty === 'story' ? 160 : 230) * delta, boss.min, boss.max)
    if (run.time >= boss.until) { boss.mode = 'idle'; boss.nextAttack = run.time + (boss.health < 6 ? 1000 : 1500) }
  }
  if (swinging && boss.lastSwing !== run.swing && Math.abs(player.y - boss.y) < 92 && (boss.x - player.x) * player.facing > -24 && (boss.x - player.x) * player.facing < 112) {
    boss.lastSwing = run.swing; boss.health--; boss.hitAt = run.time; sound(run, 'hit')
    if (boss.health <= 0) { run.score += 1200; run.projectiles = []; setMessage(run, 'The Ashen Warden has fallen. Bring the embers to the beacon!'); sound(run, 'clear') }
  }
  if (boss.health > 0 && Math.abs(player.x - boss.x) < 49 && Math.abs(player.y - boss.y) < 66) hurtPlayer(run)
}

function updatePickups(run) {
  const level = LEVELS[run.level]
  const player = { x: run.player.x, y: run.player.y - 24 }
  for (const kind of ['sigils', 'gems', 'heals']) level[kind].forEach((pickup, index) => {
    const id = `${kind}-${index}`
    if (run.collected.has(id) || !near(player, pickup, kind === 'sigils' ? 34 : 29)) return
    if (kind === 'heals' && run.health >= MAX_HEALTH) return
    run.collected.add(id)
    if (kind === 'sigils') { run.score += 250; setMessage(run, 'An ember remembers. Carry all three to the beacon.') }
    if (kind === 'gems') { run.gems++; run.score += 50 }
    if (kind === 'heals') { run.health = Math.min(MAX_HEALTH, run.health + 2); setMessage(run, 'A quiet warmth restores your strength.') }
    sound(run, 'pickup')
  })
  if (!run.checkpoint && run.player.x >= level.checkpointX && run.player.grounded) {
    const earlierSigils = level.sigils.every((pickup, index) => pickup.x >= level.checkpointX || run.collected.has(`sigils-${index}`))
    if (earlierSigils) {
      run.checkpoint = 1; run.health = MAX_HEALTH; run.checkpointState = captureCheckpoint(run)
      setMessage(run, 'Checkpoint kindled. Your journey is safely remembered.'); sound(run, 'checkpoint')
      run.events.push({ type: 'save', progress: progressOf(run) })
    }
  }
  if (run.player.x > level.exitX - 30 && run.player.grounded) {
    const sigils = level.sigils.filter((_, index) => run.collected.has(`sigils-${index}`)).length
    if (sigils < 3) { if (run.time >= run.messageUntil) setMessage(run, `The beacon needs ${3 - sigils} more ember sigil${sigils === 2 ? '' : 's'}. Search the paths behind you.`); return }
    if (run.boss && run.boss.health > 0) { if (run.time >= run.messageUntil) setMessage(run, 'The Ashen Warden still guards this beacon.'); return }
    run.score += 750 + run.health * 100
    if (run.level === LEVELS.length - 1) {
      run.phase = 'won'; sound(run, 'win')
      run.events.push({ type: 'save', progress: null, completed: true, score: run.score, elapsed: Math.floor(run.time / 1000), deaths: run.deaths })
    } else {
      run.phase = 'chapter'
      sound(run, 'clear')
      run.events.push({ type: 'save', progress: { level: run.level + 1, checkpoint: 0, score: run.score, gems: run.gems, deaths: run.deaths, elapsed: Math.floor(run.time / 1000) } })
    }
  }
}

function tick(run, seconds, input) {
  run.time += seconds * 1000
  const player = run.player
  const level = LEVELS[run.level]
  const dx = Number(Boolean(input.right)) - Number(Boolean(input.left))
  if (dx) player.facing = dx
  if (run.jumpUntil > run.time && (player.grounded || (run.time - run.groundedAt < 100 && player.jumps === 0) || player.jumps < 2)) {
    player.jumps = player.grounded || (run.time - run.groundedAt < 100 && player.jumps === 0) ? 1 : player.jumps + 1
    player.vy = -520; player.grounded = false; run.jumpUntil = 0; sound(run, 'jump')
  }
  const dashing = run.time < run.dashUntil
  if (dashing) { player.vx = player.facing * 600; player.vy = 0 }
  else {
    player.vx += (dx * 250 - player.vx) * Math.min(1, seconds * (player.grounded ? 18 : 10))
    player.vy = Math.min(750, player.vy + GRAVITY * seconds)
  }
  player.x = clamp(player.x + player.vx * seconds, WIDTH / 2, level.width - WIDTH / 2)
  const oldY = player.y
  player.y += player.vy * seconds
  player.grounded = false
  if (player.vy >= 0) {
    const landings = level.platforms.filter((platform) => oldY <= platform.y + 1 && player.y >= platform.y && player.x + WIDTH / 2 > platform.x && player.x - WIDTH / 2 < platform.x + platform.width)
    if (landings.length) {
      player.y = Math.min(...landings.map((platform) => platform.y)); player.vy = 0; player.grounded = true; player.jumps = 0; run.groundedAt = run.time
    }
  }
  if (player.y > 650) { die(run, 'The hollow took your footing. Your last kindled checkpoint will guide you back.'); return }
  for (const spikes of level.spikes) if (player.y >= 437 && player.x + 9 > spikes.x && player.x - 9 < spikes.x + spikes.width) hurtPlayer(run)
  if (run.phase !== 'playing') return
  updateCombat(run, seconds)
  for (const projectile of run.projectiles) {
    projectile.x += projectile.vx * seconds; projectile.y += projectile.vy * seconds; projectile.life -= seconds * 1000
    if (Math.abs(projectile.x - player.x) < 22 && Math.abs(projectile.y - (player.y - 24)) < 27) { if (hurtPlayer(run)) projectile.life = 0 }
  }
  run.projectiles = run.projectiles.filter((projectile) => projectile.life > 0 && projectile.x > 0 && projectile.x < level.width)
  if (run.phase === 'playing') updatePickups(run)
}

export function stepRun(run, milliseconds, input = {}) {
  if (run.phase !== 'playing' || !Number.isFinite(milliseconds)) return
  let remaining = clamp(milliseconds, 0, 100) / 1000
  while (remaining > 0 && run.phase === 'playing') {
    const seconds = Math.min(1 / 120, remaining)
    tick(run, seconds, input)
    remaining -= seconds
  }
}

export function snapshotRun(run) {
  const level = LEVELS[run.level]
  const sigils = level.sigils.filter((_, index) => run.collected.has(`sigils-${index}`)).length
  const defaultMessage = sigils === 3 ? 'All three embers found. Follow the path to the beacon.' : `Find ${3 - sigils} more ember sigil${sigils === 2 ? '' : 's'}. Double jump to reach the high paths.`
  return {
    phase: run.phase, level: run.level, levelName: level.name, health: run.health, maxHealth: MAX_HEALTH,
    sigils, gems: run.gems, score: run.score, deaths: run.deaths, elapsed: Math.floor(run.time / 1000),
    checkpoint: run.checkpoint, dashReady: run.time >= run.nextDash,
    bossHealth: run.boss?.health || 0, bossMaxHealth: run.boss?.maxHealth || 0,
    progress: clamp(Math.round(run.player.x / level.width * 100) / 100, 0, 1),
    message: run.phase === 'dead' ? run.reason : run.time < run.messageUntil ? run.message : defaultMessage,
    canContinue: run.canContinue,
  }
}

export const PLAYER_SIZE = { width: WIDTH, height: HEIGHT }

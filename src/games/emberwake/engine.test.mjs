import assert from 'node:assert/strict'
import test from 'node:test'
import { LEVELS, beginRun, createRun, freshKeyPress, hurtPlayer, nextLevel, pauseRun, progressOf, requestAttack, requestDash, requestJump, respawnRun, resumeRun, snapshotRun, stepRun } from './engine.js'

function playing(progress = null, difficulty = 'normal') {
  const run = createRun(progress, difficulty)
  beginRun(run)
  return run
}
function advance(run, milliseconds, input = {}) {
  for (let remaining = milliseconds; remaining > 0; remaining -= 16) stepRun(run, Math.min(16, remaining), input)
}
function peaceful(run) { run.enemies.forEach((enemy) => { enemy.health = 0 }); run.invulnerableUntil = Infinity }

test('the initial scene snapshot exposes the complete UI contract', () => {
  const state = snapshotRun(createRun())
  assert.equal(state.phase, 'ready')
  assert.equal(state.levelName, 'MOSSWAKE FOREST')
  assert.equal(state.health, 5)
  assert.equal(state.sigils, 0)
  assert.equal(state.dashReady, true)
  assert.equal(state.bossHealth, 0)
  assert.equal(state.elapsed, 0)
  assert.deepEqual(Object.keys(state).sort(), ['phase', 'level', 'levelName', 'health', 'maxHealth', 'sigils', 'gems', 'score', 'deaths', 'elapsed', 'checkpoint', 'dashReady', 'bossHealth', 'bossMaxHealth', 'progress', 'message', 'canContinue'].sort())
})

test('ready and paused phases freeze simulation; resume advances it', () => {
  const run = createRun()
  advance(run, 1000, { right: true })
  assert.equal(run.player.x, 105)
  assert.equal(run.time, 0)
  beginRun(run)
  advance(run, 200, { right: true })
  assert.ok(run.player.x > 105)
  pauseRun(run)
  const frozen = { x: run.player.x, time: run.time, enemy: run.enemies[0].x }
  advance(run, 2000, { right: true })
  assert.deepEqual({ x: run.player.x, time: run.time, enemy: run.enemies[0].x }, frozen)
  resumeRun(run)
  advance(run, 100)
  assert.ok(run.time > frozen.time)
})

test('fixed substeps land on one-way ledges without tunneling', () => {
  const run = playing()
  peaceful(run)
  run.player.x = 400
  run.player.y = 250
  run.player.vy = 730
  run.player.grounded = false
  advance(run, 300)
  assert.equal(run.player.y, 372)
  assert.equal(run.player.grounded, true)
})

test('jump has a strict two-jump limit even inside the coyote window', () => {
  const run = playing()
  peaceful(run)
  requestJump(run); stepRun(run, 8)
  assert.equal(run.player.jumps, 1)
  requestJump(run); stepRun(run, 8)
  assert.equal(run.player.jumps, 2)
  const secondJumpVelocity = run.player.vy
  requestJump(run); stepRun(run, 8)
  assert.equal(run.player.jumps, 2)
  assert.ok(run.player.vy > secondJumpVelocity)
})

test('a buffered jump activates on landing after both air jumps are spent', () => {
  const run = playing()
  peaceful(run)
  run.player.y = 438
  run.player.vy = 260
  run.player.jumps = 2
  run.player.grounded = false
  run.groundedAt = -1000
  requestJump(run)
  advance(run, 75)
  assert.equal(run.player.jumps, 1)
  assert.ok(run.player.vy < 0)
  assert.ok(run.player.y < 450)
})

test('all mandatory sigils are reachable by a simulated double jump from their ground lane', () => {
  for (let levelIndex = 0; levelIndex < LEVELS.length; levelIndex++) {
    for (let index = 0; index < 3; index++) {
      const run = playing({ level: levelIndex })
      peaceful(run)
      const target = LEVELS[levelIndex].sigils[index]
      run.player.x = target.x - 70
      requestJump(run)
      let second = false
      for (let elapsed = 0; elapsed < 1700 && !run.collected.has(`sigils-${index}`); elapsed += 16) {
        if (!second && elapsed >= 220) { requestJump(run); second = true }
        stepRun(run, 16, { right: run.player.x < target.x - 3, left: run.player.x > target.x + 3 })
      }
      assert.ok(run.collected.has(`sigils-${index}`), `level ${levelIndex + 1}, sigil ${index + 1} must be reachable`)
    }
  }
})

test('every authored ground gap is traversable with the intended double jump', () => {
  for (let levelIndex = 0; levelIndex < LEVELS.length; levelIndex++) {
    const grounds = LEVELS[levelIndex].platforms.filter((platform) => platform.ground)
    for (let index = 1; index < grounds.length; index++) {
      const edge = grounds[index - 1].x + grounds[index - 1].width
      const run = playing({ level: levelIndex })
      peaceful(run)
      run.player.x = edge - 55
      requestJump(run)
      advance(run, 350, { right: true })
      requestJump(run)
      advance(run, 1000, { right: true })
      assert.equal(run.phase, 'playing', `level ${levelIndex + 1} gap ${index} must not cause a fall`)
      assert.ok(run.player.x > grounds[index].x)
    }
  }
})

test('a fall ends the attempt once and respawn returns to the checkpoint', () => {
  const run = playing()
  run.player.x = 760
  advance(run, 1300)
  assert.equal(run.phase, 'dead')
  assert.equal(run.deaths, 1)
  advance(run, 2000)
  assert.equal(run.deaths, 1)
  respawnRun(run)
  assert.equal(run.phase, 'playing')
  assert.equal(run.player.x, 105)
  assert.equal(run.health, 5)
})

test('melee deals damage once per swing and respects the attack cooldown', () => {
  const run = playing()
  const enemy = run.enemies[0]
  run.player.x = enemy.x - 65
  peaceful(run)
  enemy.health = 2
  requestAttack(run)
  assert.equal(requestAttack(run), false)
  advance(run, 160)
  assert.equal(enemy.health, 1)
  advance(run, 180)
  run.player.x = enemy.x - 60
  requestAttack(run)
  advance(run, 30)
  assert.equal(enemy.health, 0)
  assert.equal(run.score, 150)
})

test('contact damage has one shared invulnerability window and story mode extends it', () => {
  const run = playing(null, 'story')
  run.invulnerableUntil = 0
  assert.equal(hurtPlayer(run), true)
  assert.equal(run.health, 4)
  assert.equal(hurtPlayer(run), false)
  assert.equal(run.invulnerableUntil, 1700)
  advance(run, 1800)
  assert.equal(hurtPlayer(run), true)
  assert.equal(run.health, 3)
})

test('dash grants temporary protection and cannot be spammed', () => {
  const run = playing()
  run.invulnerableUntil = 0
  assert.equal(requestDash(run), true)
  assert.equal(requestDash(run), false)
  advance(run, 50, { right: true })
  assert.equal(hurtPlayer(run), false)
  assert.ok(run.player.x > 130)
  advance(run, 1100)
  assert.equal(requestDash(run), true)
})

test('checkpoint restoration rolls back later loot rather than allowing score farming', () => {
  const run = playing()
  peaceful(run)
  run.collected.add('sigils-0'); run.collected.add('sigils-1')
  run.score = 600; run.gems = 2
  run.player.x = LEVELS[0].checkpointX
  stepRun(run, 16)
  assert.equal(run.checkpoint, 1)
  const gem = LEVELS[0].gems[6]
  run.player.x = gem.x; run.player.y = gem.y + 24
  stepRun(run, 8)
  assert.equal(run.score, 650)
  run.invulnerableUntil = 0
  hurtPlayer(run, 5)
  respawnRun(run)
  assert.equal(run.score, 600)
  assert.equal(run.gems, 2)
  assert.equal(run.player.x, LEVELS[0].checkpointX)
  assert.equal(run.collected.has('gems-6'), false)
  assert.equal(snapshotRun(run).sigils, 2)
})

test('compact saved checkpoints restore earlier sigils and completed enemies safely', () => {
  const run = playing({ level: 1, checkpoint: 1, score: 2200, gems: 12, deaths: 3, elapsed: 150 })
  assert.equal(run.player.x, LEVELS[1].checkpointX)
  assert.equal(snapshotRun(run).sigils, 2)
  assert.ok(run.enemies.filter((enemy) => enemy.x < LEVELS[1].checkpointX).every((enemy) => enemy.health === 0))
  assert.deepEqual(progressOf(run), { level: 1, checkpoint: 1, score: 2200, gems: 12, deaths: 3, elapsed: 150 })
})

test('restarting from the pause menu restores the checkpoint without counting a death', () => {
  const run = playing({ level: 1, checkpoint: 1, score: 2100, deaths: 2 })
  run.player.x += 80
  run.score += 50
  pauseRun(run)
  respawnRun(run)
  assert.equal(run.phase, 'playing')
  assert.equal(run.player.x, LEVELS[1].checkpointX)
  assert.equal(run.score, 2100)
  assert.equal(run.deaths, 2)
})

test('a beacon remains locked without all three sigils and chapters advance explicitly', () => {
  const run = playing()
  peaceful(run)
  run.player.x = LEVELS[0].exitX
  stepRun(run, 16)
  assert.equal(run.phase, 'playing')
  for (let index = 0; index < 3; index++) run.collected.add(`sigils-${index}`)
  stepRun(run, 16)
  assert.equal(run.phase, 'chapter')
  const savedEntrance = run.events.filter((event) => event.type === 'save').at(-1).progress
  assert.equal(savedEntrance.level, 1)
  assert.equal(savedEntrance.checkpoint, 0)
  assert.equal(savedEntrance.score, run.score)
  const restored = playing(savedEntrance)
  assert.equal(restored.level, 1)
  assert.equal(restored.player.x, 105)
  assert.equal(restored.score, run.score)
  const score = run.score
  advance(run, 1000)
  assert.equal(run.score, score)
  nextLevel(run)
  assert.equal(run.level, 1)
  assert.equal(run.phase, 'playing')
  assert.equal(run.health, 5)
  assert.equal(snapshotRun(run).sigils, 0)
})

test('the guardian telegraphs its attack, fires bounded projectiles, and gates the ending', () => {
  const run = playing({ level: 2 }, 'story')
  peaceful(run)
  run.player.x = 2950
  advance(run, 1150)
  assert.equal(run.boss.mode, 'telegraph')
  assert.equal(run.projectiles.length, 0)
  advance(run, 800)
  assert.equal(run.boss.mode, 'charge')
  assert.equal(run.projectiles.length, 3)
  for (let index = 0; index < 3; index++) run.collected.add(`sigils-${index}`)
  run.player.x = LEVELS[2].exitX
  stepRun(run, 16)
  assert.equal(run.phase, 'playing')
  run.boss.health = 0
  stepRun(run, 16)
  assert.equal(run.phase, 'won')
  assert.ok(run.events.some((event) => event.completed === true && event.progress === null))
  const score = run.score
  advance(run, 1000)
  assert.equal(run.score, score)
})

test('large frame deltas are bounded and invalid deltas do not corrupt the world', () => {
  const run = playing()
  stepRun(run, Infinity, { right: true })
  assert.equal(run.time, 0)
  stepRun(run, 10000, { right: true })
  assert.ok(run.time <= 100.00001)
  assert.ok(Number.isFinite(run.player.x))
})

test('OS key repeats are consumed without becoming a new edge after a phase reset', () => {
  let consumed = 0
  const justDown = () => { consumed++; return true }
  assert.equal(freshKeyPress({ originalEvent: { repeat: true } }, justDown), false)
  assert.equal(consumed, 1)
  assert.equal(freshKeyPress({ originalEvent: { repeat: false } }, justDown), true)
  assert.equal(freshKeyPress({ originalEvent: { repeat: false } }, () => false), false)
})

test('the guardian can be defeated through repeated real melee attacks with normal health', () => {
  const run = playing({ level: 2 })
  run.enemies.forEach((enemy) => { enemy.health = 0 })
  run.player.x = run.boss.x - 80
  for (let time = 0; time < 8000 && run.boss.health > 0 && run.phase === 'playing'; time += 16) {
    requestAttack(run)
    const desired = run.boss.x - 80
    stepRun(run, 16, { left: run.player.x > desired + 3, right: run.player.x < desired - 3 })
    // Face the guardian between movement adjustments, as a player can with A/D.
    run.player.facing = 1
  }
  assert.equal(run.boss.health, 0)
  assert.equal(run.phase, 'playing')
  assert.ok(run.health > 0)
})

function followAuthoredRoute(run) {
  for (let frame = 0; frame < 9000 && run.phase === 'playing'; frame++) {
    const level = LEVELS[run.level]
    const player = run.player
    const index = level.sigils.findIndex((_, number) => !run.collected.has(`sigils-${number}`))
    let target = index >= 0 ? level.sigils[index] : { x: level.exitX }
    if (index < 0 && run.boss?.health > 0) target = { x: run.boss.x - 55 }
    const dx = target.x - player.x
    const direction = Math.abs(dx) < 7 ? 0 : Math.sign(dx)
    const ground = level.platforms.find((platform) => platform.ground && player.x >= platform.x && player.x <= platform.x + platform.width)
    const nearEdge = ground && direction > 0 && ground.x + ground.width - player.x < 76
    const spikeAhead = level.spikes.some((spike) => spike.x - player.x > 0 && spike.x - player.x < 95)
    if (player.grounded && (nearEdge || spikeAhead || (index >= 0 && Math.abs(dx) < 120))) requestJump(run)
    if (!player.grounded && player.jumps === 1 && player.vy > -90 && (Math.abs(dx) < 160 || !ground || player.y > 425)) requestJump(run)
    requestAttack(run)
    if (run.boss?.mode === 'charge' && Math.abs(player.x - run.boss.x) < 130) requestDash(run)
    stepRun(run, 1000 / 60, { left: direction < 0, right: direction > 0 })
  }
}

test('a complete Story campaign is playable through real input actions without moving state or granting collectibles', () => {
  const run = playing(null, 'story')
  for (let chapter = 0; chapter < 3; chapter++) {
    followAuthoredRoute(run)
    assert.equal(run.level, chapter)
    assert.equal(snapshotRun(run).sigils, 3)
    assert.equal(run.phase, chapter === 2 ? 'won' : 'chapter', `chapter ${chapter + 1} route must complete`)
    if (chapter < 2) nextLevel(run)
  }
  assert.equal(run.phase, 'won')
  assert.equal(run.boss.health, 0)
  assert.ok(run.health > 0)
})

test('a compact mid-chapter Continue can complete the remaining authored route without a sigil softlock', () => {
  const run = playing({ level: 0, checkpoint: 1, score: 700, gems: 2, elapsed: 20 }, 'story')
  followAuthoredRoute(run)
  assert.equal(run.phase, 'chapter')
  assert.equal(snapshotRun(run).sigils, 3)
})

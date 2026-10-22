import assert from 'node:assert/strict'
import test from 'node:test'
import { STAGES, activateSurge, addRiverObject, continueRun, createRun, pauseRun, resolveArrival, resumeRun, snapshotRun, startRun, stepRun } from './rules.js'

const fixedRandom = () => 0.5

function playing() {
  const run = createRun()
  startRun(run)
  return run
}

function advance(run, milliseconds, input = {}) {
  for (let remaining = milliseconds; remaining > 0; remaining -= 100) stepRun(run, Math.min(100, remaining), input, fixedRandom)
}

test('ready snapshot exposes the complete React contract and three route chapters', () => {
  const state = snapshotRun(createRun())
  assert.deepEqual(Object.keys(state).sort(), ['phase', 'stage', 'stageName', 'stageSubtitle', 'health', 'parcelCount', 'quota', 'totalDelivered', 'score', 'remaining', 'progress', 'surge', 'surging', 'message', 'reason'].sort())
  assert.equal(state.phase, 'ready')
  assert.equal(state.remaining, 28)
  assert.equal(state.health, 3)
  assert.equal(state.surge, 100)
  assert.equal(STAGES.length, 3)
})

test('ready and paused rounds freeze player, objects, clock and surge charge', () => {
  const run = createRun()
  stepRun(run, 100, { right: true })
  assert.equal(run.elapsed, 0)
  startRun(run)
  activateSurge(run)
  addRiverObject(run, 'parcel', 300, 50)
  pauseRun(run)
  const before = structuredClone(run)
  advance(run, 2000, { right: true })
  assert.deepEqual(run, before)
  resumeRun(run)
  stepRun(run, 100, {}, fixedRandom)
  assert.equal(run.elapsed, 100)
  assert.equal(run.surge, 2)
  assert.ok(run.objects[0].y > 50)
})

test('diagonal steering preserves total speed and respects playable bounds', () => {
  const run = playing()
  const start = { ...run.player }
  stepRun(run, 100, { right: true, up: true }, fixedRandom)
  assert.ok(Math.abs(Math.hypot(run.player.x - start.x, run.player.y - start.y) - 31) < 0.001)
  advance(run, 2000, { left: true, up: true })
  assert.ok(run.player.x >= 165)
  assert.equal(run.player.y, 260)
})

test('the first parcel arrives in the boat lane, followed by collectible variety', () => {
  const run = playing()
  run.player.x = 332
  advance(run, 1000)
  assert.equal(run.objects[0].type, 'parcel')
  assert.equal(run.objects[0].x, 332)
  assert.equal(run.nextParcelAt, 3300)
})

test('new parcels do not spawn on a recent hazard in their preferred lane', () => {
  const run = playing()
  run.elapsed = 900
  const hazard = addRiverObject(run, 'rock', run.player.x, -40)
  stepRun(run, 100, {}, fixedRandom)
  const parcel = run.objects.find((object) => object.type === 'parcel')
  assert.ok(parcel)
  assert.ok(Math.abs(parcel.x - hazard.x) >= 95)
})

test('collecting a parcel increments cargo and score exactly once', () => {
  const run = playing()
  const parcel = addRiverObject(run, 'parcel', run.player.x, run.player.y - 1)
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.parcelCount, 1)
  assert.equal(run.score, 100)
  assert.ok(!run.objects.includes(parcel))
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.parcelCount, 1)
  assert.deepEqual(run.cues, ['pickup'])
})

test('hazard damage is guarded by shared invulnerability and zero hearts ends a run', () => {
  const run = playing()
  addRiverObject(run, 'rock', run.player.x, run.player.y)
  addRiverObject(run, 'log', run.player.x, run.player.y)
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.health, 2)
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.health, 2)
  run.elapsed = run.invulnerableUntil
  addRiverObject(run, 'rock', run.player.x, run.player.y)
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.health, 1)
  run.elapsed = run.invulnerableUntil
  addRiverObject(run, 'rock', run.player.x, run.player.y)
  stepRun(run, 1, {}, fixedRandom)
  assert.equal(run.health, 0)
  assert.equal(run.phase, 'lost')
  assert.match(run.reason, /current/)
})

test('surge clears a colliding hazard, protects hearts and cannot be spammed', () => {
  const run = playing()
  assert.equal(activateSurge(run), true)
  assert.equal(activateSurge(run), false)
  addRiverObject(run, 'rock', run.player.x, run.player.y)
  stepRun(run, 100, {}, fixedRandom)
  assert.equal(run.health, 3)
  assert.equal(run.score, 26)
  assert.equal(run.objects.length, 0)
  assert.equal(snapshotRun(run).surging, true)
  advance(run, 700)
  assert.equal(snapshotRun(run).surging, false)
  assert.equal(run.surge, 16)
})

test('arrival fails clearly when the mailbag quota is missing', () => {
  const run = playing()
  run.parcelCount = 2
  resolveArrival(run)
  assert.equal(run.phase, 'lost')
  assert.equal(run.totalDelivered, 0)
  assert.match(run.reason, /3 parcels/)
})

test('a successful leg tallies delivery and restores one heart at the harbor', () => {
  const run = playing()
  run.health = 1
  run.parcelCount = 4
  resolveArrival(run)
  assert.equal(run.phase, 'harbor')
  assert.equal(run.totalDelivered, 4)
  assert.equal(run.health, 2)
  assert.equal(run.score, 350)
  assert.equal(continueRun(run), true)
  assert.equal(run.stage, 1)
  assert.equal(run.phase, 'playing')
  assert.equal(run.parcelCount, 0)
  assert.equal(run.elapsed, 0)
  assert.equal(run.surge, 100)
  assert.equal(run.objects.length, 0)
  assert.equal(continueRun(run), false)
})

test('the next leg clears the previous hint deadline and immediately shows its quota', () => {
  const run = playing()
  run.elapsed = 27000
  addRiverObject(run, 'parcel', run.player.x, run.player.y)
  stepRun(run, 1, {}, fixedRandom)
  assert.ok(run.messageUntil > 27000)
  run.parcelCount = 3
  resolveArrival(run)
  continueRun(run)
  assert.equal(run.messageUntil, 0)
  assert.equal(snapshotRun(run).message, 'Collect 3 more amber parcels before arrival.')
})

test('delivering to all three villages wins exactly once', () => {
  const run = playing()
  for (let stage = 0; stage < 3; stage++) {
    run.parcelCount = 3
    resolveArrival(run)
    if (stage < 2) continueRun(run)
  }
  assert.equal(run.stage, 2)
  assert.equal(run.phase, 'won')
  assert.equal(run.totalDelivered, 9)
  const finalScore = run.score
  resolveArrival(run)
  assert.equal(run.totalDelivered, 9)
  assert.equal(run.score, finalScore)
})

test('live object count is bounded and offscreen objects are removed', () => {
  const run = playing()
  for (let i = 0; i < 40; i++) addRiverObject(run, 'rock', 200, -45)
  assert.equal(run.objects.length, 24)
  run.objects.forEach((object) => { object.y = 680 })
  stepRun(run, 100, {}, fixedRandom)
  assert.equal(run.objects.length, 0)
})

test('the round clock triggers arrival and snapshots clamp progress and remaining', () => {
  const run = playing()
  run.parcelCount = 3
  run.elapsed = 27950
  run.nextHazardAt = 99999
  run.nextParcelAt = 99999
  stepRun(run, 100, {}, fixedRandom)
  const state = snapshotRun(run)
  assert.equal(state.phase, 'harbor')
  assert.equal(state.remaining, 0)
  assert.equal(state.progress, 1)
})

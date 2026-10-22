import assert from 'node:assert/strict'
import test from 'node:test'
import { SURVIVOR_SAVE_KEY, readSurvivorSave, saveSurvivorResult, saveSurvivorSettings } from './storage.js'

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[SURVIVOR_SAVE_KEY, initial]])
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

const defaults = { version: 1, bestScore: 0, longestSurvival: 0, bestKills: 0, runs: 0, muted: false }

test('missing storage returns independent complete defaults without a browser', () => {
  assert.equal(SURVIVOR_SAVE_KEY, 'pla-ori:last-survivor:v1')
  assert.deepEqual(readSurvivorSave(), defaults)
  const save = readSurvivorSave(null)
  save.muted = true
  assert.deepEqual(readSurvivorSave(null), defaults)
})

test('invalid JSON, old versions, arrays and primitive saves reset safely', () => {
  for (const raw of ['{broken', 'null', '[]', 'true', '42', '"save"', '{}', '{"version":2,"bestScore":9000}']) {
    assert.deepEqual(readSurvivorSave(memoryStorage(raw)), defaults)
  }
})

test('record fields normalize to bounded nonnegative integers; mute accepts booleans only', () => {
  const save = readSurvivorSave(memoryStorage(JSON.stringify({
    version: 1, bestScore: 250.9, longestSurvival: -5, bestKills: '20', runs: 1e30, muted: 'false', unexpected: 10,
  })))
  assert.deepEqual(save, { ...defaults, bestScore: 250, runs: Number.MAX_SAFE_INTEGER })
  assert.deepEqual(saveSurvivorResult({ score: Infinity, elapsed: NaN, kills: -5 }, null), { ...defaults, runs: 1 })
})

test('successive results independently retain each record and preserve sound settings', () => {
  const storage = memoryStorage()
  saveSurvivorSettings({ muted: true }, storage)
  assert.deepEqual(saveSurvivorResult({ score: 950, elapsed: 80, kills: 18 }, storage), {
    version: 1, bestScore: 950, longestSurvival: 80, bestKills: 18, runs: 1, muted: true,
  })
  const next = saveSurvivorResult({ score: 700, elapsed: 120, kills: 30 }, storage)
  assert.deepEqual(next, { version: 1, bestScore: 950, longestSurvival: 120, bestKills: 30, runs: 2, muted: true })
  assert.deepEqual(readSurvivorSave(storage), next)
  assert.equal(saveSurvivorResult({ score: -1, elapsed: Infinity, kills: '999' }, storage).bestScore, 950)
})

test('settings writes leave records intact and ignore unsupported fields', () => {
  const storage = memoryStorage()
  saveSurvivorResult({ score: 500, elapsed: 60, kills: 10 }, storage)
  saveSurvivorSettings({ muted: true }, storage)
  const unchanged = saveSurvivorSettings({ muted: 'false', bestScore: 0, runs: 90 }, storage)
  assert.deepEqual(unchanged, { version: 1, bestScore: 500, longestSurvival: 60, bestKills: 10, runs: 1, muted: true })
  assert.equal(saveSurvivorSettings({ muted: false }, storage).muted, false)
  assert.equal(saveSurvivorSettings(null, storage).muted, false)
})

test('result counters saturate and invalid new results never erase old records', () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, bestScore: 1e30, longestSurvival: 1e30, bestKills: 1e30, runs: 1e30 }))
  const result = saveSurvivorResult(null, storage)
  for (const field of ['bestScore', 'longestSurvival', 'bestKills', 'runs']) assert.equal(result[field], Number.MAX_SAFE_INTEGER)
})

test('blocked reads, failed writes and missing methods never interrupt callers', () => {
  const blocked = { getItem() { throw new Error('Blocked') }, setItem() { throw new Error('Quota') } }
  assert.deepEqual(readSurvivorSave(blocked), defaults)
  assert.equal(saveSurvivorResult({ score: 125 }, blocked).bestScore, 125)
  assert.equal(saveSurvivorSettings({ muted: true }, blocked).muted, true)
  assert.equal(saveSurvivorResult({ elapsed: 35 }, {}).longestSurvival, 35)
  const readable = { getItem: () => '{"version":1,"bestScore":700,"runs":2}', setItem() { throw new Error('Full') } }
  assert.equal(saveSurvivorResult({ score: 100 }, readable).bestScore, 700)
  assert.equal(saveSurvivorResult({ score: 100 }, readable).runs, 3)
})

test('a denied browser localStorage getter also falls back safely', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { get localStorage() { throw new Error('Security') } } })
    assert.deepEqual(readSurvivorSave(), defaults)
    assert.equal(saveSurvivorResult({ score: 40 }).bestScore, 40)
    assert.equal(saveSurvivorSettings({ muted: true }).muted, true)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  }
})

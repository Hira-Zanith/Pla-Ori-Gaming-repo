import assert from 'node:assert/strict'
import test from 'node:test'
import { MONSOON_SAVE_KEY, readMonsoonSave, writeMonsoonPreferences, writeMonsoonResult } from './storage.js'

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[MONSOON_SAVE_KEY, initial]])
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

test('missing and unavailable storage return independent defaults without browser globals', () => {
  assert.equal(readMonsoonSave().bestScore, 0)
  assert.equal(readMonsoonSave(null).totalRuns, 0)
  const first = readMonsoonSave(null)
  first.preferences.muted = true
  assert.equal(readMonsoonSave(null).preferences.muted, false)
})

test('corrupt JSON, unknown versions, arrays and primitive saves are ignored', () => {
  for (const raw of ['{broken', 'null', '[]', 'true', '42', '{"version":2,"bestScore":9000}']) {
    assert.equal(readMonsoonSave(memoryStorage(raw)).bestScore, 0)
  }
})

test('scores and run counts are bounded integers and preferences accept booleans only', () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, bestScore: 451.8, totalRuns: 5.9, completedRuns: 80, preferences: { muted: 'yes', reducedMotion: true } }))
  const save = readMonsoonSave(storage)
  assert.deepEqual(save, { version: 1, bestScore: 451, totalRuns: 5, completedRuns: 5, preferences: { muted: false, reducedMotion: true } })
  const invalid = readMonsoonSave(memoryStorage('{"version":1,"bestScore":1e999,"totalRuns":-7,"completedRuns":"5","preferences":null}'))
  assert.equal(invalid.bestScore, 0)
  assert.equal(invalid.totalRuns, 0)
  assert.equal(invalid.completedRuns, 0)
  const enormous = readMonsoonSave(memoryStorage(JSON.stringify({ version: 1, bestScore: 1e30, totalRuns: 1e30, completedRuns: 1e30 })))
  assert.equal(enormous.bestScore, Number.MAX_SAFE_INTEGER)
  assert.equal(enormous.totalRuns, Number.MAX_SAFE_INTEGER)
})

test('saving results tracks attempts and victories while preserving the highest score', () => {
  const storage = memoryStorage()
  const win = writeMonsoonResult({ score: 1250, won: true }, storage)
  assert.equal(win.bestScore, 1250)
  assert.equal(win.totalRuns, 1)
  assert.equal(win.completedRuns, 1)
  const loss = writeMonsoonResult({ score: 350, won: false }, storage)
  assert.equal(loss.bestScore, 1250)
  assert.equal(loss.totalRuns, 2)
  assert.equal(loss.completedRuns, 1)
  assert.deepEqual(readMonsoonSave(storage), loss)
})

test('invalid result scores never replace a valid best score or imply a win', () => {
  const storage = memoryStorage()
  writeMonsoonResult({ score: 200, won: true }, storage)
  for (const score of [-10, NaN, Infinity, '900', undefined]) writeMonsoonResult({ score, won: 'true' }, storage)
  const save = readMonsoonSave(storage)
  assert.equal(save.bestScore, 200)
  assert.equal(save.completedRuns, 1)
  assert.equal(save.totalRuns, 6)
})

test('preferences merge independently and leave scores and run statistics untouched', () => {
  const storage = memoryStorage()
  writeMonsoonResult({ score: 780, won: true }, storage)
  writeMonsoonPreferences({ muted: true, reducedMotion: true, bestScore: 0 }, storage)
  const save = writeMonsoonPreferences({ muted: false, reducedMotion: 'false' }, storage)
  assert.deepEqual(save.preferences, { muted: false, reducedMotion: true })
  assert.equal(save.bestScore, 780)
  assert.equal(save.totalRuns, 1)
  assert.equal(save.completedRuns, 1)
})

test('blocked reads and writes never interrupt the game', () => {
  const blocked = { getItem() { throw new Error('Storage blocked') }, setItem() { throw new Error('Quota exceeded') } }
  assert.equal(readMonsoonSave(blocked).bestScore, 0)
  assert.equal(writeMonsoonResult({ score: 900, won: true }, blocked).bestScore, 900)
  assert.equal(writeMonsoonPreferences({ muted: true }, blocked).preferences.muted, true)
  assert.equal(writeMonsoonResult({ score: 100 }, null).totalRuns, 1)
})

test('run counters remain safe at the numeric limit', () => {
  const storage = memoryStorage(JSON.stringify({ version: 1, bestScore: 1, totalRuns: Number.MAX_SAFE_INTEGER, completedRuns: Number.MAX_SAFE_INTEGER }))
  const save = writeMonsoonResult({ score: 2, won: true }, storage)
  assert.equal(save.totalRuns, Number.MAX_SAFE_INTEGER)
  assert.equal(save.completedRuns, Number.MAX_SAFE_INTEGER)
  assert.equal(save.bestScore, 2)
})

test('reduced motion follows the system initially, while an explicit saved preference wins', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia: (query) => ({ matches: query === '(prefers-reduced-motion: reduce)' }) } })
    assert.equal(readMonsoonSave(memoryStorage()).preferences.reducedMotion, true)
    assert.equal(readMonsoonSave(memoryStorage('{"version":1,"preferences":{}}')).preferences.reducedMotion, true)
    assert.equal(readMonsoonSave(memoryStorage('{"version":1,"preferences":{"reducedMotion":false}}')).preferences.reducedMotion, false)
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia() { throw new Error('Unavailable') } } })
    assert.equal(readMonsoonSave(memoryStorage()).preferences.reducedMotion, false)
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
  }
})

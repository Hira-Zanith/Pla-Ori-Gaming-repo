import assert from 'node:assert/strict'
import test from 'node:test'
import { EMBER_SAVE_KEY, completeEmberRun, readEmberSave, saveEmberPreferences, saveEmberProgress } from './storage.js'

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[EMBER_SAVE_KEY, initial]])
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

const progress = (patch = {}) => ({ level: 0, checkpoint: 0, score: 250, deaths: 2, elapsed: 48, gems: 7, ...patch })

test('Node and missing storage return independent complete defaults', () => {
  assert.equal(EMBER_SAVE_KEY, 'pla-ori:emberwake:v1')
  assert.deepEqual(readEmberSave(), {
    version: 1, progress: null, bestScore: 0, completions: 0,
    preferences: { muted: false, reducedMotion: false, difficulty: 'normal' },
  })
  const first = readEmberSave(null)
  first.preferences.muted = true
  assert.equal(readEmberSave(null).preferences.muted, false)
})

test('corrupt JSON, unknown versions and invalid root values reset safely', () => {
  for (const raw of ['{broken', 'null', '[]', 'true', '42', '"save"', '{"version":2,"bestScore":9000}', '{}']) {
    const save = readEmberSave(memoryStorage(raw))
    assert.equal(save.progress, null)
    assert.equal(save.bestScore, 0)
    assert.equal(save.completions, 0)
  }
})

test('all three levels and both checkpoints round trip as independent objects', () => {
  const storage = memoryStorage()
  for (let level = 0; level <= 2; level++) {
    for (let checkpoint = 0; checkpoint <= 1; checkpoint++) {
      const input = progress({ level, checkpoint })
      const saved = saveEmberProgress(input, storage)
      assert.deepEqual(saved.progress, input)
      assert.notEqual(saved.progress, input)
      input.score = 0
      assert.equal(readEmberSave(storage).progress.score, 250)
    }
  }
})

test('invalid level or checkpoint rejects the progress without discarding other save data', () => {
  const storage = memoryStorage()
  completeEmberRun({ score: 850 }, storage)
  for (const patch of [{ level: -1 }, { level: 3 }, { level: 1.5 }, { level: '1' }, { level: undefined }, { checkpoint: -1 }, { checkpoint: 2 }, { checkpoint: 0.5 }, { checkpoint: '0' }, { checkpoint: undefined }]) {
    const saved = saveEmberProgress(progress(patch), storage)
    assert.equal(saved.progress, null)
    assert.equal(saved.bestScore, 850)
    assert.equal(saved.completions, 1)
    const loaded = readEmberSave(memoryStorage(JSON.stringify({ ...saved, progress: progress(patch) })))
    assert.equal(loaded.progress, null)
  }
  for (const invalid of [null, undefined, [], 3, 'progress']) assert.equal(saveEmberProgress(invalid, storage).progress, null)
})

test('progress metrics become nonnegative safe integers and discard unexpected fields', () => {
  const storage = memoryStorage()
  const saved = saveEmberProgress(progress({ score: 25.9, deaths: -7, elapsed: Infinity, gems: '4', health: 99 }), storage)
  assert.deepEqual(saved.progress, { level: 0, checkpoint: 0, score: 25, deaths: 0, elapsed: 0, gems: 0 })
  const huge = saveEmberProgress(progress({ score: 1e30, deaths: NaN, elapsed: 1e30, gems: 1e30 }), storage)
  assert.equal(huge.progress.score, Number.MAX_SAFE_INTEGER)
  assert.equal(huge.progress.elapsed, Number.MAX_SAFE_INTEGER)
  assert.equal(huge.progress.gems, Number.MAX_SAFE_INTEGER)
  assert.equal(huge.progress.deaths, 0)
  assert.deepEqual(saveEmberProgress({ level: 2, checkpoint: 1 }, storage).progress, { level: 2, checkpoint: 1, score: 0, deaths: 0, elapsed: 0, gems: 0 })
})

test('progress writes and explicit clearing preserve preferences and completed scores', () => {
  const storage = memoryStorage()
  completeEmberRun({ score: 900 }, storage)
  saveEmberPreferences({ muted: true, reducedMotion: true, difficulty: 'story' }, storage)
  const saved = saveEmberProgress(progress({ level: 1, checkpoint: 1 }), storage)
  assert.equal(saved.bestScore, 900)
  assert.equal(saved.completions, 1)
  assert.deepEqual(saved.preferences, { muted: true, reducedMotion: true, difficulty: 'story' })
  const cleared = saveEmberProgress(null, storage)
  assert.equal(cleared.progress, null)
  assert.equal(cleared.bestScore, 900)
  assert.deepEqual(cleared.preferences, saved.preferences)
})

test('preferences merge allowed values only, preserving progress and statistics', () => {
  const storage = memoryStorage()
  saveEmberProgress(progress(), storage)
  saveEmberPreferences({ muted: true, difficulty: 'story' }, storage)
  const saved = saveEmberPreferences({ muted: 'false', reducedMotion: true, difficulty: 'hard', bestScore: 999 }, storage)
  assert.deepEqual(saved.preferences, { muted: true, reducedMotion: true, difficulty: 'story' })
  assert.deepEqual(saved.progress, progress())
  assert.equal(saved.bestScore, 0)
  assert.equal(saveEmberPreferences({ difficulty: 'normal', muted: false }, storage).preferences.difficulty, 'normal')
  assert.equal(saveEmberPreferences(null, storage).preferences.muted, false)
})

test('completion updates the best score, increments safely and clears resumable progress', () => {
  const storage = memoryStorage()
  saveEmberPreferences({ difficulty: 'story' }, storage)
  saveEmberProgress(progress(), storage)
  const first = completeEmberRun({ score: 1200.8, elapsed: 180, deaths: 2 }, storage)
  assert.equal(first.bestScore, 1200)
  assert.equal(first.completions, 1)
  assert.equal(first.progress, null)
  assert.equal(first.preferences.difficulty, 'story')
  const second = completeEmberRun({ score: 500 }, storage)
  assert.equal(second.bestScore, 1200)
  assert.equal(second.completions, 2)
  assert.deepEqual(readEmberSave(storage), second)
  for (const score of [-5, NaN, Infinity, '9000', undefined]) assert.equal(completeEmberRun({ score }, storage).bestScore, 1200)
  const saturated = memoryStorage(JSON.stringify({ version: 1, bestScore: 1e30, completions: 1e30 }))
  const limit = completeEmberRun({ score: 10 }, saturated)
  assert.equal(limit.bestScore, Number.MAX_SAFE_INTEGER)
  assert.equal(limit.completions, Number.MAX_SAFE_INTEGER)
})

test('blocked reads, blocked writes and absent storage never interrupt the caller', () => {
  const blocked = { getItem() { throw new Error('Blocked') }, setItem() { throw new Error('Quota') } }
  assert.equal(readEmberSave(blocked).progress, null)
  assert.deepEqual(saveEmberProgress(progress(), blocked).progress, progress())
  assert.equal(saveEmberPreferences({ muted: true }, blocked).preferences.muted, true)
  assert.equal(completeEmberRun({ score: 450 }, blocked).bestScore, 450)
  assert.equal(completeEmberRun({}, null).completions, 1)
  const readable = { getItem: () => '{"version":1,"bestScore":700,"completions":2}', setItem() { throw new Error('Full') } }
  assert.equal(completeEmberRun({ score: 100 }, readable).bestScore, 700)
  assert.equal(saveEmberProgress(progress(), readable).completions, 2)
})

test('OS motion preference is evaluated lazily and explicit saved booleans override it', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia: () => ({ matches: true }) } })
    assert.equal(readEmberSave(null).preferences.reducedMotion, true)
    const explicit = readEmberSave(memoryStorage('{"version":1,"preferences":{"reducedMotion":false,"muted":true,"difficulty":"story"}}'))
    assert.deepEqual(explicit.preferences, { muted: true, reducedMotion: false, difficulty: 'story' })
    const invalid = readEmberSave(memoryStorage('{"version":1,"preferences":{"reducedMotion":"false","muted":1,"difficulty":"hard"}}'))
    assert.deepEqual(invalid.preferences, { muted: false, reducedMotion: true, difficulty: 'normal' })
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia() { throw new Error('Unavailable') }, get localStorage() { throw new Error('Security') } } })
    assert.equal(readEmberSave().preferences.reducedMotion, false)
    assert.deepEqual(saveEmberProgress(progress()).progress, progress())
    assert.equal(completeEmberRun({ score: 88 }).bestScore, 88)
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
  }
})

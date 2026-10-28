import { DEFAULT_APPEARANCE } from './profile.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { KEY, readProgress, resetProgress, writeProgress } from './storage.js'
import { applyAction, createProgress, getChapterSummary, getObjective } from './progress.js'
import { SPAWN } from './map.js'

function memoryStorage(entries = []) {
  const data = new Map(entries)
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) }
}

test('saved progress, position and mute survive a complete write/read cycle', () => {
  const storage = memoryStorage()
  let progress = applyAction(createProgress(), { type: 'start' })
  progress = applyAction(progress, { type: 'greeting' })
  progress = applyAction(progress, { type: 'position', position: { x: 610, y: 1010 } })
  progress = applyAction(progress, { type: 'sound', muted: true })
  assert.equal(writeProgress(progress, storage), true)
  assert.deepEqual(readProgress(storage), progress)
  assert.equal(JSON.parse(storage.data.get(KEY)).version, 3)
})

test('missing, corrupt, or incompatible saves do not crash Continue', () => {
  const storage = memoryStorage()
  assert.equal(readProgress(storage), null)
  for (const value of ['{broken', 'null', '[]', '{"version":999}', '{"version":1,"started":true}']) {
    storage.setItem(KEY, value)
    assert.equal(readProgress(storage), null)
  }
  storage.setItem(KEY, JSON.stringify({ ...createProgress(), started: true, position: { x: 1500, y: 700 } }))
  assert.deepEqual(readProgress(storage).position, SPAWN)
})

test('blocked or unavailable storage reports failure without throwing', () => {
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('quota') }, removeItem() { throw new Error('blocked') } }
  for (const storage of [null, blocked]) {
    assert.equal(readProgress(storage), null)
    assert.equal(writeProgress(createProgress(), storage), false)
    assert.equal(resetProgress(storage), false)
  }
})

test('a browser denying access to localStorage is handled gracefully', () => {
  const previous = globalThis.window
  globalThis.window = Object.defineProperty({}, 'localStorage', { get() { throw new Error('SecurityError') } })
  try {
    assert.equal(readProgress(), null)
    assert.equal(writeProgress(createProgress()), false)
    assert.equal(resetProgress(), false)
  } finally { globalThis.window = previous }
})

test('reset removes only Khmer Village data, preserving LAST SURVIVOR and other games', () => {
  const storage = memoryStorage([[KEY, JSON.stringify(createProgress())], ['pla-ori:last-survivor:v1', '{"bestScore":17625}'], ['other-game', 'keep']])
  assert.equal(resetProgress(storage), true)
  assert.equal(storage.getItem(KEY), null)
  assert.equal(storage.getItem('pla-ori:last-survivor:v1'), '{"bestScore":17625}')
  assert.equal(storage.getItem('other-game'), 'keep')
  assert.equal(resetProgress(storage), true)
})

test('invalid write requests do not replace a valid saved journey', () => {
  const storage = memoryStorage()
  const state = applyAction(createProgress(), { type: 'start' })
  assert.equal(writeProgress(state, storage), true)
  const saved = storage.getItem(KEY)
  assert.equal(writeProgress({ version: 2 }, storage), false)
  assert.equal(storage.getItem(KEY), saved)
})

// Literal v1 fixtures intentionally omit every field added for chapter 2.
const legacyPartial = {
  version: 1, started: true, completed: ['greeting', 'textiles'], inspected: ['krama', 'sampot'],
  items: ['flowers'], delivered: false, journal: ['greeting', 'krama', 'sampot', 'newyear', 'home', 'rice'],
  position: { x: 610, y: 1010 }, muted: true,
}
const legacyFinished = {
  version: 1, started: true, completed: ['greeting', 'textiles', 'preparation', 'scarf'], inspected: ['krama', 'sampot'],
  items: ['flowers', 'basket', 'cloth'], delivered: true, journal: ['greeting', 'krama', 'sampot', 'newyear', 'scarf', 'home', 'rice', 'pond'],
  position: { x: 1210, y: 1100 }, muted: true,
}

test('migration preserves an authentic mid-chapter v1 save and does not rewrite it during read', () => {
  const raw = JSON.stringify(legacyPartial)
  const storage = memoryStorage([[KEY, raw], ['last-survivor-record', 'untouched']])
  const next = readProgress(storage)
  assert.deepEqual(next, { ...legacyPartial, version: 3, chapter: 1, collection: {}, appearance: { ...DEFAULT_APPEARANCE }, replays: [] })
  assert.equal(getObjective(next).targetId, 'basket')
  assert.equal(getChapterSummary(next, 2).unlocked, false)
  assert.equal(storage.getItem(KEY), raw)
  assert.equal(writeProgress(next, storage), true)
  assert.equal(JSON.parse(storage.getItem(KEY)).version, 3)
  assert.equal(storage.getItem('last-survivor-record'), 'untouched')
})

test('migration keeps old 4/4 completion and allows chapter 2 without replay', () => {
  const storage = memoryStorage([[KEY, JSON.stringify(legacyFinished)]])
  const next = readProgress(storage)
  assert.deepEqual(next, { ...legacyFinished, version: 3, chapter: 1, collection: {}, appearance: { ...DEFAULT_APPEARANCE }, replays: [] })
  assert.equal(getChapterSummary(next, 1).completed, 4)
  assert.equal(getChapterSummary(next, 2).unlocked, true)
  const selected = applyAction(next, { type: 'chapter', chapter: 2 })
  assert.equal(getObjective(selected).targetId, 'farmer')
  assert.equal(writeProgress(selected, storage), true)
  assert.deepEqual(readProgress(storage), selected)
})

test('version 2 saves missing additive chapter fields receive coherent defaults', () => {
  const storage = memoryStorage([[KEY, JSON.stringify({ ...legacyFinished, version: 2 })]])
  const restored = readProgress(storage)
  assert.equal(restored.chapter, 1)
  assert.deepEqual(restored.collection, {})
  assert.deepEqual(restored.completed, legacyFinished.completed)
  assert.deepEqual(restored.position, legacyFinished.position)
})

test('all chapter 2 records and chosen collection styles survive reload', () => {
  const storage = memoryStorage([[KEY, JSON.stringify(legacyFinished)]])
  let state = applyAction(readProgress(storage), { type: 'chapter', chapter: 2 })
  for (const id of ['farmer', 'paddy-display', 'rice-display']) state = applyAction(state, { type: 'inspect', id })
  const answers = [
    ['rice-cycle', { sequence: ['grow', 'harvest', 'thresh', 'dry', 'mill'] }],
    ['weaving', { pattern: ['cross', 'square', 'cross'], palette: 'coral' }],
    ['ansom', { ingredients: ['sticky-rice', 'banana', 'coconut'], sequence: ['leaf', 'rice', 'banana', 'cover', 'tie'] }],
    ['pottery', { shape: 'pot', use: 'cook', pattern: 'lines' }],
  ]
  for (const [type, result] of answers) state = applyAction(state, { type, result })
  assert.equal(state.completed.length, 8)
  assert.equal(writeProgress(state, storage), true)
  assert.deepEqual(readProgress(storage), state)
  assert.deepEqual(readProgress(storage).collection, { weaving: { palette: 'coral' }, pottery: { shape: 'pot', pattern: 'lines' } })
  assert.equal(readProgress(storage).muted, true)
})

// Literal v2 journeys represent saves made before chapter 3 existed.
const versionTwoMidChapter = {
  ...legacyFinished, version: 2, chapter: 2,
  completed: [...legacyFinished.completed, 'rice-cycle', 'weaving'],
  inspected: [...legacyFinished.inspected, 'farmer', 'paddy-display', 'rice-display'],
  journal: [...legacyFinished.journal, 'rice-cycle', 'weaving'],
  collection: { weaving: { palette: 'coral' } },
}
const versionTwoFinished = {
  ...versionTwoMidChapter,
  completed: [...versionTwoMidChapter.completed, 'ansom', 'pottery'],
  journal: [...versionTwoMidChapter.journal, 'ansom', 'pottery'],
  collection: { weaving: { palette: 'coral' }, pottery: { shape: 'jar', pattern: 'dots' } },
}

test('literal mid-chapter and full chapter 2 saves migrate additively without rewriting the original', () => {
  for (const fixture of [versionTwoMidChapter, versionTwoFinished]) {
    const raw = JSON.stringify(fixture)
    const storage = memoryStorage([[KEY, raw], ['another-game', 'keep']])
    const restored = readProgress(storage)
    assert.deepEqual(restored, { ...fixture, version: 3, appearance: { ...DEFAULT_APPEARANCE }, replays: [] })
    assert.equal(storage.getItem(KEY), raw)
    assert.equal(getChapterSummary(restored, 3).unlocked, fixture === versionTwoFinished)
    assert.equal(getObjective(restored).targetId, fixture === versionTwoFinished ? 'craft-showcase' : 'cook')
    assert.equal(writeProgress(restored, storage), true)
    assert.deepEqual(readProgress(storage), restored)
    assert.equal(JSON.parse(storage.getItem(KEY)).version, 3)
    assert.equal(storage.getItem('another-game'), 'keep')
  }
})

test('version 2 cannot accidentally migrate unrecognized chapter 3 fields into earned progress', () => {
  const fixture = { ...versionTwoFinished, chapter: 3, completed: [...versionTwoFinished.completed, 'instruments', 'performance'], journal: [...versionTwoFinished.journal, 'instruments', 'performance'] }
  const restored = readProgress(memoryStorage([[KEY, JSON.stringify(fixture)]]))
  assert.equal(restored.chapter, 1)
  assert.deepEqual(restored.completed, versionTwoFinished.completed)
  assert.deepEqual(restored.journal, versionTwoFinished.journal)
  assert.deepEqual(restored.collection, versionTwoFinished.collection)
})

test('chapter 3 checkpoints and final 12/12 completion survive reload with old artwork and sound setting', () => {
  const storage = memoryStorage([[KEY, JSON.stringify(versionTwoFinished)]])
  let state = applyAction(readProgress(storage), { type: 'chapter', chapter: 3 })
  assert.equal(getObjective(state).targetId, 'musician')
  const answers = [
    ['instruments', { matches: ['strike', 'blow', 'clash'] }],
    ['performance', { roles: { gesture: 'dancer', voice: 'singer', music: 'musician' } }],
    ['shadow-story', { hero: 'bird', panels: ['arrive', 'rain', 'shelter'] }],
    ['water-festival', { route: [1, 0, 2, 1, 2, 0] }],
  ]
  for (const [type, result] of answers) {
    state = applyAction(state, { type, result })
    assert.equal(writeProgress(state, storage), true)
    assert.deepEqual(readProgress(storage), state)
  }
  assert.equal(state.completed.length, 12)
  assert.equal(getObjective(state).targetId, 'heritage-showcase')
  assert.equal(state.muted, true)
  assert.deepEqual(state.position, versionTwoFinished.position)
  assert.deepEqual(state.collection, versionTwoFinished.collection)
  assert.equal(getChapterSummary(state, 1).completed, 4)
  assert.equal(getChapterSummary(state, 2).completed, 4)
  assert.equal(getChapterSummary(state, 3).completed, 4)
  const earlierChapter = applyAction(state, { type: 'chapter', chapter: 2 })
  assert.equal(writeProgress(earlierChapter, storage), true)
  assert.deepEqual(readProgress(storage), earlierChapter)
  assert.equal(applyAction(readProgress(storage), { type: 'chapter', chapter: 3 }).completed.length, 12)
})

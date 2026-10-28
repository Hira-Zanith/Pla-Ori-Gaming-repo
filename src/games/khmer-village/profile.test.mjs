import test from 'node:test'
import assert from 'node:assert/strict'
import { applyAction, createProgress, getAchievements, normalizeProgress, QUESTS, JOURNAL, ITEMS, CHAPTERS } from './progress.js'
import { DEFAULT_APPEARANCE, normalizeAppearance, getAppearancePalette, REPLAY_GAMES } from './profile.js'
import { readProgress, writeProgress, KEY } from './storage.js'
import { getDialogue } from './dialogue.js'

const legacy = () => ({ version: 3, started: true, chapter: 3, completed: QUESTS.map(q => q.id), inspected: ['krama', 'sampot', 'farmer', 'paddy-display', 'rice-display'], items: ITEMS.map(item => item.id), delivered: true, journal: JOURNAL.map(entry => entry.id), collection: { weaving: { palette: 'indigo' }, pottery: { shape: 'jar', pattern: 'dots' } }, position: { x: 280, y: 1050 }, muted: true })
const results = {
  greeting: { choice: 0 }, textiles: { choice: 0 }, scarf: { places: [2, 5, 1] },
  'rice-cycle': { sequence: ['grow', 'harvest', 'thresh', 'dry', 'mill'] },
  weaving: { pattern: ['cross', 'square', 'cross'], palette: 'coral' },
  ansom: { ingredients: ['sticky-rice', 'banana', 'coconut'], sequence: ['leaf', 'rice', 'banana', 'cover', 'tie'] },
  pottery: { shape: 'pot', use: 'cook', pattern: 'lines' },
  instruments: { matches: ['strike', 'blow', 'clash'] },
  performance: { roles: { gesture: 'dancer', voice: 'singer', music: 'musician' } },
  'shadow-story': { hero: 'cat', panels: ['arrive', 'rain', 'shelter'] },
  'water-festival': { route: [1, 0, 2, 1, 2, 0] },
}

test('legacy completed journey retains every existing field, adds defaults and derives historical achievements silently', () => {
  const old = legacy(); const next = normalizeProgress(old)
  for (const key of Object.keys(old)) assert.deepEqual(next[key], old[key], key)
  assert.deepEqual(next.appearance, DEFAULT_APPEARANCE); assert.deepEqual(next.replays, [])
  const achievements = getAchievements(next)
  assert.equal(achievements.filter(item => item.unlocked).length, 5)
  assert.equal(achievements.find(item => item.id === 'all-replays').current, 0)
  assert.ok(achievements.every(item => !('unlockedAt' in item)))
})

test('v1/v2 saves missing new fields remain valid without invented replays', () => {
  for (const version of [1, 2]) {
    const next = normalizeProgress({ ...legacy(), version })
    assert.equal(next.version, 3); assert.deepEqual(next.appearance, DEFAULT_APPEARANCE)
    assert.deepEqual(next.replays, []); assert.ok(next.completed.includes('scarf'))
  }
})

test('appearance allowlists reject malformed values and locked colors', () => {
  for (const value of [null, [], 'bad', { style: 'unknown', shirt: '#ffffff', scarf: 'gold' }]) assert.deepEqual(normalizeAppearance(value), DEFAULT_APPEARANCE)
  assert.deepEqual(normalizeAppearance({ style: 'tied-hair', shirt: 'sunrise', scarf: 'gold' }, ['chapter-1', 'all-quests']), { style: 'tied-hair', shirt: 'sunrise', scarf: 'gold' })
  assert.equal(getAppearancePalette({ scarf: 'bad' }).scarf, getAppearancePalette().scarf)
})

test('appearance can be saved before Start and round-trips without starting a journey', () => {
  let raw
  const storage = { getItem: key => key === KEY ? raw : null, setItem: (key, value) => { assert.equal(key, KEY); raw = value } }
  const initial = createProgress()
  const next = applyAction(initial, { type: 'appearance', appearance: { style: 'tied-hair', shirt: 'indigo', scarf: 'blue' } })
  assert.equal(writeProgress(next, storage), true)
  assert.deepEqual(readProgress(storage), next)
  assert.equal(next.started, false); assert.deepEqual(next.completed, [])
  assert.deepEqual(initial.appearance, DEFAULT_APPEARANCE)
})

test('earned reward palette survives save normalization, while forged rewards do not', () => {
  const full = applyAction(normalizeProgress(legacy()), { type: 'appearance', appearance: { style: 'tied-hair', shirt: 'plum', scarf: 'gold' } })
  assert.deepEqual(normalizeProgress(full).appearance, full.appearance)
  assert.equal(normalizeProgress({ ...createProgress(), appearance: full.appearance }).appearance.scarf, 'red')
})

test('achievement totals use actual content; duplicates and unknown IDs cannot increase them', () => {
  const state = normalizeProgress(legacy())
  const dirty = { ...state, completed: [...state.completed, ...state.completed, 'unknown'], journal: [...state.journal, ...state.journal, 'unknown'] }
  const entries = getAchievements(dirty)
  assert.equal(entries.find(a => a.id === 'all-quests').total, QUESTS.length)
  assert.equal(entries.find(a => a.id === 'all-journal').total, JOURNAL.length)
  for (const chapter of CHAPTERS) assert.equal(entries.find(a => a.id === `chapter-${chapter.id}`).current, chapter.questIds.length)
  const missingObservation = getAchievements({ ...state, journal: state.journal.filter(id => id !== 'pond') }).find(a => a.id === 'all-journal')
  assert.equal(missingObservation.current, JOURNAL.length - 1); assert.equal(missingObservation.unlocked, false)
})

test('replay IDs are unique, allowlisted and gated by normalized completed quests', () => {
  const full = normalizeProgress({ ...legacy(), replays: ['greeting', 'greeting', 'invented', 'water-festival'] })
  assert.deepEqual(full.replays, ['greeting', 'water-festival'])
  assert.deepEqual(normalizeProgress({ ...createProgress(), started: true, replays: REPLAY_GAMES.map(g => g.id) }).replays, [])
  assert.deepEqual(normalizeProgress({ ...legacy(), replays: 'greeting' }).replays, [])
})

for (const game of REPLAY_GAMES) test(`${game.id}: successful replay is isolated and deduplicated; incomplete/locked attempts ignored`, () => {
  const before = normalizeProgress(legacy())
  const action = { type: 'replay-complete', id: game.id, result: results[game.id] }
  const after = applyAction(before, action)
  assert.deepEqual(after.replays, [game.id])
  const { replays: ignored, ...unchanged } = after
  assert.deepEqual(unchanged, Object.fromEntries(Object.entries(before).filter(([key]) => key !== 'replays')))
  assert.strictEqual(applyAction(after, action), after)
  assert.strictEqual(applyAction(before, { ...action, result: {} }), before)
  const locked = { ...createProgress(), started: true }
  assert.strictEqual(applyAction(locked, action), locked)
})

test('all replay achievement is earned only after every distinct successful replay and persists', () => {
  let state = normalizeProgress(legacy())
  for (const game of REPLAY_GAMES) state = applyAction(state, { type: 'replay-complete', id: game.id, result: results[game.id] })
  assert.equal(getAchievements(state).find(a => a.id === 'all-replays').unlocked, true)
  state = applyAction(state, { type: 'appearance', appearance: { ...state.appearance, scarf: 'violet' } })
  assert.equal(normalizeProgress(state).appearance.scarf, 'violet')
  assert.equal(normalizeProgress(state).replays.length, REPLAY_GAMES.length)
})

test('completed NPCs welcome players in every selected chapter without restarting quests', () => {
  const state = normalizeProgress(legacy())
  for (const chapter of [1, 2, 3]) for (const id of ['elder', 'seller', 'organizer', 'child', 'farmer', 'weaver', 'cook', 'potter', 'musician', 'dance-guide', 'storyteller', 'boat-guide']) {
    const dialogue = getDialogue({ ...state, chapter }, id)
    assert.equal(dialogue.activity, null, id); assert.equal(dialogue.action, null, id)
    assert.ok(dialogue.pages.some(page => page.includes('លេងសកម្មភាពម្ដងទៀត')), id)
    assert.ok(!dialogue.pages.some(page => page.includes('ជ្រើស «ជំពូកទី')), id)
  }
})

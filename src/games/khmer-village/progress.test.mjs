import test from 'node:test'
import assert from 'node:assert/strict'
import { applyAction, CHAPTERS, createProgress, getChapterSummary, getObjective, normalizeProgress } from './progress.js'
import { getDialogue } from './dialogue.js'
import { getHeritageDialogue } from './heritageDialogue.js'
import { HERITAGE_QUESTS } from './heritageActivities.js'
import { SPAWN } from './map.js'

const act = (state, type, extra = {}) => applyAction(state, { type, ...extra })
const start = () => act(createProgress(), 'start')
function textilesComplete() {
  let state = act(start(), 'greeting')
  state = act(state, 'inspect', { id: 'krama' })
  state = act(state, 'inspect', { id: 'sampot' })
  return act(state, 'textiles')
}
function preparationComplete() {
  let state = act(textilesComplete(), 'inspect', { id: 'newyear' })
  for (const id of ['flowers', 'basket', 'cloth']) state = act(state, 'collect', { id })
  return act(state, 'deliver')
}

test('a new journey starts at home without awarding progress before Play', () => {
  const state = createProgress()
  assert.deepEqual(state.position, SPAWN)
  assert.equal(state.started, false)
  for (const type of ['greeting', 'textiles', 'deliver', 'scarf']) assert.equal(act(state, type), state)
  assert.deepEqual(state.completed, [])
  assert.equal(getObjective(state).targetId, 'elder')
})

test('the actual dialogue actions complete the whole four-quest story in order', () => {
  let state = start()
  const targets = []
  for (const id of ['elder', 'krama', 'sampot', 'seller', 'organizer', 'flowers', 'basket', 'cloth', 'organizer', 'child']) {
    targets.push(getObjective(state).targetId)
    const dialogue = getDialogue(state, id)
    assert.ok(dialogue.speaker && dialogue.pages.length > 0, `${id} must have readable dialogue`)
    assert.ok(dialogue.pages.every(page => typeof page === 'string' && page.length > 0))
    const before = structuredClone(state)
    // Reading and reopening a conversation must not silently grant its reward.
    getDialogue(state, id)
    assert.deepEqual(state, before)
    assert.ok(dialogue.action || dialogue.activity, `${id} should advance this walkthrough`)
    state = applyAction(state, dialogue.action || { type: dialogue.activity })
  }
  assert.deepEqual(targets, ['elder', 'krama', 'sampot', 'seller', 'organizer', 'flowers', 'basket', 'cloth', 'organizer', 'child'])
  assert.deepEqual(state.completed, ['greeting', 'textiles', 'preparation', 'scarf'])
  assert.equal(state.delivered, true)
  assert.deepEqual([...state.items].sort(), ['basket', 'cloth', 'flowers'])
  assert.deepEqual(state.journal, ['greeting', 'krama', 'sampot', 'newyear', 'scarf'])
  assert.deepEqual(normalizeProgress(state), state)
  assert.equal(getDialogue(state, 'child').activity, null)
})

test('later quests cannot bypass greeting, two textile inspections, or the organizer briefing', () => {
  let state = start()
  for (const type of ['textiles', 'deliver', 'scarf']) assert.equal(act(state, type), state)
  assert.equal(act(state, 'inspect', { id: 'krama' }), state)
  assert.equal(act(state, 'inspect', { id: 'newyear' }), state)
  state = act(state, 'greeting')
  assert.equal(act(state, 'textiles'), state)
  state = act(state, 'inspect', { id: 'krama' })
  assert.equal(act(state, 'textiles'), state)
  state = act(state, 'inspect', { id: 'sampot' })
  state = act(state, 'textiles')
  assert.equal(getObjective(state).targetId, 'organizer')
  assert.equal(act(state, 'collect', { id: 'flowers' }), state)
  state = applyAction(state, getDialogue(state, 'organizer').action)
  assert.equal(getObjective(state).targetId, 'flowers')
  assert.notEqual(act(state, 'collect', { id: 'flowers' }), state)
})

test('repeated interactions award each item and quest exactly once', () => {
  let state = act(textilesComplete(), 'inspect', { id: 'newyear' })
  state = act(state, 'collect', { id: 'flowers' })
  assert.equal(act(state, 'collect', { id: 'flowers' }), state)
  assert.equal(getDialogue(state, 'flowers').action, null)
  assert.equal(act(state, 'collect', { id: 'sacred-object' }), state)
  assert.equal(act(state, 'deliver'), state)
  for (const id of ['basket', 'cloth']) state = act(state, 'collect', { id })
  state = act(state, 'deliver')
  assert.equal(act(state, 'deliver'), state)
  for (const id of ['flowers', 'basket', 'cloth']) assert.equal(act(state, 'collect', { id }), state)
  state = act(state, 'scarf')
  for (const type of ['greeting', 'textiles', 'deliver', 'scarf']) assert.equal(act(state, type), state)
  assert.equal(state.completed.length, 4)
  assert.equal(state.items.length, 3)
})

test('optional exploration unlocks journal entries without skipping required quests', () => {
  let state = start()
  for (const id of ['home', 'rice', 'pond', 'pagoda']) state = applyAction(state, getDialogue(state, id).action)
  assert.deepEqual(state.completed, [])
  assert.deepEqual(state.journal, ['home', 'rice', 'pond', 'pagoda'])
  assert.equal(getObjective(state).targetId, 'elder')
  assert.equal(act(state, 'inspect', { id: 'pagoda' }), state)
  assert.equal(act(state, 'inspect', { id: 'unknown' }), state)
  assert.deepEqual(normalizeProgress(state), state)
})

test('actions leave earlier snapshots unchanged and invalid actions are ignored', () => {
  const previous = start()
  const copy = structuredClone(previous)
  const next = act(previous, 'greeting')
  assert.deepEqual(previous, copy)
  assert.notEqual(next, previous)
  for (const action of [null, undefined, false, 'greeting', {}, { type: 'unknown' }]) assert.equal(applyAction(next, action), next)
})

test('normalization rejects unknown formats and malformed state containers', () => {
  for (const value of [null, [], {}, { ...createProgress(), version: 9 }, { ...createProgress(), started: 'yes' }, { ...createProgress(), items: null }, { ...createProgress(), journal: 'scarf' }]) {
    assert.equal(normalizeProgress(value), null)
  }
})

test('normalization removes impossible progress, duplicate IDs, and forged journal unlocks', () => {
  const invalidOrder = { ...start(), completed: ['scarf', 'preparation', 'textiles'], inspected: ['krama', 'sampot'], delivered: true, items: ['flowers', 'basket', 'cloth'], journal: ['scarf', 'newyear'] }
  const safe = normalizeProgress(invalidOrder)
  assert.deepEqual(safe.completed, [])
  assert.deepEqual(safe.items, [])
  assert.deepEqual(safe.journal, [])
  assert.equal(safe.delivered, false)
  const partial = normalizeProgress({ ...textilesComplete(), completed: ['greeting', 'greeting', 'textiles', 'scarf'], inspected: ['krama', 'krama', 'sampot', 'unknown'], journal: ['home', 'home', 'scarf', 'unknown'], items: ['flowers', 'flowers'] })
  assert.deepEqual(partial.completed, ['greeting', 'textiles'])
  assert.deepEqual(partial.inspected, ['krama', 'sampot'])
  assert.deepEqual(partial.items, [])
  assert.deepEqual(partial.journal, ['greeting', 'krama', 'sampot', 'home'])
})

test('incomplete delivery cannot restore a celebration or final quest', () => {
  const valid = preparationComplete()
  const incomplete = normalizeProgress({ ...valid, completed: [...valid.completed, 'scarf'], items: ['flowers', 'basket'] })
  assert.deepEqual(incomplete.completed, ['greeting', 'textiles'])
  assert.equal(incomplete.delivered, false)
  assert.equal(getObjective(incomplete).targetId, 'cloth')
})

test('saved positions are finite, outside buildings, and sound preference is boolean', () => {
  for (const position of [{ x: NaN, y: 500 }, { x: Infinity, y: 200 }, { x: '500', y: 200 }, { x: 200, y: 850 }, null]) {
    assert.deepEqual(normalizeProgress({ ...start(), position }).position, SPAWN)
  }
  const valid = normalizeProgress({ ...start(), position: { x: 600, y: 1000 }, muted: true })
  assert.deepEqual(valid.position, { x: 600, y: 1000 })
  assert.equal(valid.muted, true)
  assert.equal(normalizeProgress({ ...start(), muted: 'false' }).muted, false)
  const ready = normalizeProgress({ ...preparationComplete(), started: false, muted: true })
  assert.deepEqual(ready, { ...createProgress(), muted: true })
})

const results = {
  'rice-cycle': { sequence: ['grow', 'harvest', 'thresh', 'dry', 'mill'] },
  weaving: { pattern: ['cross', 'square', 'cross'], palette: 'indigo' },
  ansom: { ingredients: ['sticky-rice', 'banana', 'coconut'], sequence: ['leaf', 'rice', 'banana', 'cover', 'tie'] },
  pottery: { shape: 'jar', use: 'store-water', pattern: 'dots' },
}
const chapterOneComplete = () => act(preparationComplete(), 'scarf')
const chapterTwoStart = () => act(chapterOneComplete(), 'chapter', { chapter: 2 })
function riceInspected() {
  let state = chapterTwoStart()
  for (const id of ['farmer', 'paddy-display', 'rice-display']) state = act(state, 'inspect', { id })
  return state
}
const completeNew = (state, id) => act(state, id, { result: results[id] })

test('chapter 2 unlocks after quest 4 without changing the completed chapter 1 count', () => {
  assert.equal(CHAPTERS.length, 3)
  assert.deepEqual(CHAPTERS.map(chapter => chapter.questIds.length), [4, 4, 4])
  const locked = preparationComplete()
  assert.equal(getChapterSummary(locked, 2).unlocked, false)
  assert.equal(act(locked, 'chapter', { chapter: 2 }), locked)
  const complete = chapterOneComplete()
  assert.equal(complete.chapter, 1)
  assert.equal(getChapterSummary(complete).completed, 4)
  assert.equal(getChapterSummary(complete).total, 4)
  assert.equal(getChapterSummary(complete, 2).unlocked, true)
  const selected = act(complete, 'chapter', { chapter: 2 })
  assert.equal(getObjective(selected).targetId, 'farmer')
  assert.equal(getChapterSummary(selected).completed, 0)
  assert.equal(getChapterSummary(selected, 1).completed, 4)
  assert.deepEqual(selected.position, complete.position)
  assert.equal(act(selected, 'chapter', { chapter: 3 }), selected)
})

test('rice quest requires the farmer briefing, both displays, and the completed ordering activity', () => {
  let state = chapterTwoStart()
  assert.equal(act(state, 'inspect', { id: 'paddy-display' }), state)
  assert.equal(completeNew(state, 'rice-cycle'), state)
  state = act(state, 'inspect', { id: 'farmer' })
  assert.equal(getObjective(state).targetId, 'paddy-display')
  state = act(state, 'inspect', { id: 'paddy-display' })
  assert.equal(completeNew(state, 'rice-cycle'), state)
  assert.equal(getObjective(state).targetId, 'rice-display')
  state = act(state, 'inspect', { id: 'rice-display' })
  assert.equal(getObjective(state).targetId, 'farmer')
  assert.equal(act(state, 'rice-cycle', { result: { sequence: ['grow', 'dry', 'harvest', 'thresh', 'mill'] } }), state)
  state = completeNew(state, 'rice-cycle')
  assert.equal(getObjective(state).targetId, 'weaver')
  assert.ok(state.journal.includes('rice-cycle'))
  assert.equal(getChapterSummary(state).completed, 1)
})

test('quests 5–8 complete in order with single collection rewards and journal entries', () => {
  let state = riceInspected()
  for (const future of ['weaving', 'ansom', 'pottery']) assert.equal(completeNew(state, future), state)
  for (const id of CHAPTERS[1].questIds) {
    const before = structuredClone(state)
    const previous = state
    state = completeNew(state, id)
    assert.notEqual(state, previous)
    assert.deepEqual(previous, before)
    assert.equal(state.completed.filter(value => value === id).length, 1)
    assert.equal(state.journal.filter(value => value === id).length, 1)
    assert.equal(completeNew(state, id), state)
    assert.deepEqual(normalizeProgress(state), state)
  }
  assert.equal(getChapterSummary(state, 1).completed, 4)
  assert.equal(getChapterSummary(state, 2).completed, 4)
  assert.deepEqual(state.collection, { weaving: { palette: 'indigo' }, pottery: { shape: 'jar', pattern: 'dots' } })
  assert.deepEqual(state.items, ['flowers', 'basket', 'cloth'])
  assert.equal(state.delivered, true)
  assert.equal(getObjective(state).targetId, 'craft-showcase')
})

test('leaving or only partly completing a mini-game cannot grant a quest or collection', () => {
  const state = riceInspected()
  for (const result of [undefined, null, {}, { sequence: ['grow'] }, { cancelled: true }]) {
    assert.equal(act(state, 'rice-cycle', { result }), state)
  }
  const before = structuredClone(state)
  getDialogue(state, 'farmer')
  assert.deepEqual(state, before)
  const rice = completeNew(state, 'rice-cycle')
  assert.equal(act(rice, 'weaving', { result: { pattern: ['cross'], palette: 'gold' } }), rice)
  assert.deepEqual(rice.collection, {})
  const away = act(rice, 'chapter', { chapter: 1 })
  assert.equal(completeNew(away, 'weaving'), away)
  assert.equal(getChapterSummary(away, 2).completed, 1)
})

test('invalid new quest evidence or cosmetic choices do not produce completion rewards', () => {
  let state = completeNew(riceInspected(), 'rice-cycle')
  assert.equal(act(state, 'weaving', { result: { ...results.weaving, palette: 'unknown' } }), state)
  state = completeNew(state, 'weaving')
  assert.equal(act(state, 'ansom', { result: { ...results.ansom, ingredients: ['sticky-rice', 'banana', 'pork'] } }), state)
  state = completeNew(state, 'ansom')
  assert.equal(act(state, 'pottery', { result: { shape: 'jar', use: 'cook', pattern: 'dots' } }), state)
  assert.equal(act(state, 'pottery', { result: { shape: 'jar', use: 'store-water', pattern: 'sacred-symbol' } }), state)
})

test('normalization strips forged chapter 2 rewards and repairs only cosmetic choices', () => {
  const early = normalizeProgress({ ...chapterTwoStart(), completed: [...CHAPTERS[0].questIds, 'weaving', 'pottery'], collection: { weaving: { palette: 'coral' }, pottery: { shape: 'jar', pattern: 'lines' } }, journal: ['newyear', 'weaving', 'pottery'] })
  assert.deepEqual(early.completed, CHAPTERS[0].questIds)
  assert.deepEqual(early.collection, {})
  assert.equal(early.journal.includes('weaving'), false)
  let full = riceInspected()
  for (const id of CHAPTERS[1].questIds) full = completeNew(full, id)
  const repaired = normalizeProgress({ ...full, collection: { weaving: { palette: 'invalid' }, pottery: { shape: 'artifact', pattern: 'invalid' }, extra: 'ignore' }, completed: [...full.completed, 'pottery', 'unreleased-quest'], inspected: [...full.inspected, 'farmer'] })
  assert.deepEqual(repaired.completed, full.completed)
  assert.deepEqual(repaired.collection, { weaving: { palette: 'gold' }, pottery: { shape: 'pot', pattern: 'triangles' } })
  assert.deepEqual(repaired.inspected, full.inspected)
  assert.deepEqual(repaired.journal, full.journal)
})

const heritageResults = {
  instruments: { matches: ['strike', 'blow', 'clash'] },
  performance: { roles: { gesture: 'dancer', voice: 'singer', music: 'musician' } },
  'shadow-story': { hero: 'cat', panels: ['arrive', 'rain', 'shelter'] },
  'water-festival': { route: [1, 0, 2, 1, 2, 0] },
}
function chapterTwoComplete() {
  let state = riceInspected()
  for (const id of CHAPTERS[1].questIds) state = completeNew(state, id)
  return state
}
const completeHeritage = (state, id) => act(state, id, { result: heritageResults[id] })
const chapterThreeStart = () => act(chapterTwoComplete(), 'chapter', { chapter: 3 })

test('chapter 3 unlocks only after all eight earlier quests and keeps earlier rewards', () => {
  let locked = riceInspected()
  for (const id of ['rice-cycle', 'weaving', 'ansom']) locked = completeNew(locked, id)
  assert.equal(getChapterSummary(locked, 3).unlocked, false)
  assert.equal(act(locked, 'chapter', { chapter: 3 }), locked)
  for (const quest of HERITAGE_QUESTS) {
    assert.equal(completeHeritage(locked, quest.id), locked)
    assert.equal(getHeritageDialogue(locked, quest.targetId).activity, null)
  }
  const complete = act(completeNew(locked, 'pottery'), 'sound', { muted: true })
  assert.equal(getChapterSummary(complete, 3).unlocked, true)
  assert.equal(complete.chapter, 2)
  assert.equal(getHeritageDialogue(complete, 'musician').activity, null)
  const selected = act(complete, 'chapter', { chapter: 3 })
  assert.equal(getChapterSummary(selected).completed, 0)
  assert.equal(getObjective(selected).targetId, 'musician')
  assert.deepEqual(selected.completed, complete.completed)
  assert.deepEqual(selected.collection, complete.collection)
  assert.deepEqual(selected.position, complete.position)
  assert.equal(selected.muted, true)
})

test('quests 9–12 require valid results in order and award one journal entry without new collection state', () => {
  let state = chapterThreeStart()
  const previousCollection = structuredClone(state.collection)
  for (const quest of HERITAGE_QUESTS) {
    assert.equal(getObjective(state).targetId, quest.targetId)
    const before = structuredClone(state)
    const dialogue = getHeritageDialogue(state, quest.targetId)
    assert.equal(dialogue.activity, quest.id)
    assert.ok(dialogue.pages.every(page => typeof page === 'string' && page.length > 0))
    assert.deepEqual(state, before, 'opening dialogue must not award completion')
    for (const future of HERITAGE_QUESTS.filter(item => item.id !== quest.id && !state.completed.includes(item.id))) {
      assert.equal(completeHeritage(state, future.id), state)
      assert.equal(getHeritageDialogue(state, future.targetId).activity, null)
    }
    for (const result of [undefined, null, {}, { cancelled: true }]) assert.equal(act(state, quest.id, { result }), state)
    const previous = state
    state = completeHeritage(state, quest.id)
    assert.notEqual(state, previous)
    assert.deepEqual(previous, before)
    assert.equal(state.completed.filter(id => id === quest.id).length, 1)
    assert.equal(state.journal.filter(id => id === quest.id).length, 1)
    assert.equal(completeHeritage(state, quest.id), state)
    assert.equal(getHeritageDialogue(state, quest.targetId).activity, null)
    assert.deepEqual(normalizeProgress(state), state)
    assert.deepEqual(state.collection, previousCollection)
  }
  assert.equal(state.completed.length, 12)
  for (const chapter of [1, 2, 3]) assert.equal(getChapterSummary(state, chapter).completed, 4)
  assert.equal(getObjective(state).targetId, 'heritage-showcase')
  assert.equal(getHeritageDialogue(state, 'heritage-showcase').activity, null)
})

test('chapter switching and incomplete heritage results cannot silently complete activities', () => {
  const state = chapterThreeStart()
  assert.equal(act(state, 'instruments', { result: { matches: ['strike', 'blow'] } }), state)
  assert.equal(act(state, 'instruments', { result: { matches: ['blow', 'strike', 'clash'] } }), state)
  const instruments = completeHeritage(state, 'instruments')
  assert.equal(act(instruments, 'performance', { result: { roles: { gesture: 'dancer', voice: 'singer' } } }), instruments)
  const performance = completeHeritage(instruments, 'performance')
  assert.equal(act(performance, 'shadow-story', { result: { hero: 'cat', panels: ['rain', 'arrive', 'shelter'] } }), performance)
  const story = completeHeritage(performance, 'shadow-story')
  assert.equal(act(story, 'water-festival', { result: { route: [1, 0, 2, 1, 2] } }), story)
  const away = act(story, 'chapter', { chapter: 1 })
  assert.equal(completeHeritage(away, 'water-festival'), away)
  assert.equal(getHeritageDialogue(away, 'boat-guide').activity, null)
  const resumed = act(away, 'chapter', { chapter: 3 })
  assert.equal(getObjective(resumed).targetId, 'boat-guide')
  assert.deepEqual(resumed, story)
})

test('version 3 normalization removes future and duplicate heritage progress without losing chapter 2', () => {
  const complete = chapterTwoComplete()
  const missingFirst = normalizeProgress({ ...complete, chapter: 3, completed: [...complete.completed, 'performance', 'shadow-story', 'water-festival'], journal: [...complete.journal, ...CHAPTERS[2].questIds] })
  assert.deepEqual(missingFirst.completed, complete.completed)
  assert.deepEqual(missingFirst.journal, complete.journal)
  assert.equal(missingFirst.chapter, 3)
  assert.equal(getObjective(missingFirst).targetId, 'musician')
  const partial = normalizeProgress({ ...missingFirst, completed: [...complete.completed, 'instruments', 'instruments', 'shadow-story', 'unknown'], journal: [...complete.journal, ...CHAPTERS[2].questIds] })
  assert.deepEqual(partial.completed, [...complete.completed, 'instruments'])
  assert.deepEqual(partial.journal, [...complete.journal, 'instruments'])
  assert.deepEqual(partial.collection, complete.collection)
  const premature = normalizeProgress({ ...chapterOneComplete(), chapter: 3, completed: [...CHAPTERS[0].questIds, ...CHAPTERS[2].questIds] })
  assert.deepEqual(premature.completed, CHAPTERS[0].questIds)
  assert.equal(premature.chapter, 1)
  assert.equal(getChapterSummary(premature, 3).unlocked, false)
})

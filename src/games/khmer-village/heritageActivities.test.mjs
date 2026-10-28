import test from 'node:test'
import assert from 'node:assert/strict'
import { createHeritageActivity, heritageReducer, toHeritageResult, validateHeritageResult, RIVER_GATES } from './heritageActivities.js'
import { getHeritageDialogue } from './heritageDialogue.js'

const act = (state, type, fields = {}) => heritageReducer(state, { type, ...fields })

test('instrument matching explains mistakes and requires all three methods in order', () => {
  let state = createHeritageActivity('instruments')
  state = act(state, 'method', { id: 'blow' })
  assert.equal(state.matches.length, 0)
  assert.ok(state.feedback)
  assert.equal(toHeritageResult(state), null)
  for (const id of ['strike', 'blow', 'clash']) state = act(state, 'method', { id })
  assert.deepEqual(toHeritageResult(state), { matches: ['strike', 'blow', 'clash'] })
  assert.equal(act(state, 'method', { id: 'strike' }), state)
  assert.equal(validateHeritageResult('instruments', { matches: ['strike', 'clash', 'blow'] }), false)
})

test('performance requires three correct distinct roles without rewarding repeated clicks', () => {
  let state = createHeritageActivity('performance')
  state = act(state, 'role', { slot: 'gesture', id: 'musician' })
  assert.deepEqual(state.roles, {})
  state = act(state, 'role', { slot: 'gesture', id: 'dancer' })
  assert.equal(act(state, 'role', { slot: 'gesture', id: 'singer' }), state)
  assert.equal(toHeritageResult(state), null)
  state = act(state, 'role', { slot: 'voice', id: 'singer' })
  state = act(state, 'role', { slot: 'music', id: 'musician' })
  assert.ok(toHeritageResult(state))
})

test('both original story heroes work, but panels must form the complete story', () => {
  for (const hero of ['bird', 'cat']) {
    let state = act(createHeritageActivity('shadow-story'), 'hero', { id: hero })
    state = act(state, 'panel', { id: 'shelter' })
    assert.equal(state.panels.length, 0)
    for (const id of ['arrive', 'rain', 'shelter']) state = act(state, 'panel', { id })
    assert.deepEqual(toHeritageResult(state), { hero, panels: ['arrive', 'rain', 'shelter'] })
  }
  assert.equal(validateHeritageResult('shadow-story', { hero: 'unknown', panels: ['arrive', 'rain', 'shelter'] }), false)
})

test('boat stays in its lanes and only advances through all six correct gates', () => {
  let state = createHeritageActivity('water-festival')
  for (let index = 0; index < 5; index++) state = act(state, 'steer', { direction: -1 })
  assert.equal(state.lane, 0)
  state = act(state, 'row')
  assert.equal(state.route.length, 0)
  assert.equal(toHeritageResult(state), null)
  for (const target of RIVER_GATES) {
    while (state.lane !== target) state = act(state, 'steer', { direction: Math.sign(target - state.lane) })
    state = act(state, 'row')
  }
  assert.deepEqual(toHeritageResult(state), { route: RIVER_GATES })
  assert.equal(act(state, 'row'), state)
  assert.equal(act(state, 'steer', { direction: 1 }), state)
  let right = createHeritageActivity('water-festival')
  for (let index = 0; index < 5; index++) right = act(right, 'steer', { direction: 1 })
  assert.equal(right.lane, 2)
})

test('exit and retry never retain or award partial results', () => {
  for (const [kind, action] of [
    ['instruments', { type: 'method', id: 'strike' }],
    ['performance', { type: 'role', slot: 'gesture', id: 'dancer' }],
    ['shadow-story', { type: 'panel', id: 'arrive' }],
    ['water-festival', { type: 'row' }],
  ]) {
    const partial = heritageReducer(createHeritageActivity(kind), action)
    const exited = act(partial, 'exit')
    assert.equal(toHeritageResult(exited), null)
    assert.equal(heritageReducer(exited, action), exited)
    assert.deepEqual(act(partial, 'reset'), createHeritageActivity(kind))
    assert.deepEqual(act(exited, 'reset'), createHeritageActivity(kind))
  }
})

test('malformed and incomplete results do not complete any heritage activity', () => {
  for (const kind of ['instruments', 'performance', 'shadow-story', 'water-festival']) {
    for (const result of [null, undefined, [], 1, true, 'complete', {}, { matches: [], roles: {}, panels: [], route: [] }]) {
      assert.equal(validateHeritageResult(kind, result), false)
    }
  }
  assert.equal(validateHeritageResult('unknown', { route: RIVER_GATES }), false)
})

test('NPC conversations enforce chapter and quest prerequisites, and completed visits are safe', () => {
  const state = { completed: [], chapter: 1 }
  assert.equal(getHeritageDialogue(state, 'musician').activity, null)
  state.completed.push('pottery')
  assert.equal(getHeritageDialogue(state, 'musician').activity, null)
  state.chapter = 3
  assert.equal(getHeritageDialogue(state, 'boat-guide').activity, null)
  for (const [npc, quest] of [['musician', 'instruments'], ['dance-guide', 'performance'], ['storyteller', 'shadow-story'], ['boat-guide', 'water-festival']]) {
    assert.equal(getHeritageDialogue(state, npc).activity, quest)
    state.completed.push(quest)
    assert.equal(getHeritageDialogue(state, npc).activity, null)
  }
  assert.match(getHeritageDialogue(state, 'heritage-showcase').pages[0], /12/)
  assert.equal(getHeritageDialogue(state, 'unknown'), null)
})

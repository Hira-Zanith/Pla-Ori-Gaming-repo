import test from 'node:test'
import assert from 'node:assert/strict'
import { activityReducer, createActivity, RICE_STEPS, toActivityResult, validateActivityResult, WEAVE_PATTERN, WRAP_STEPS } from './activities.js'
import { getDialogue } from './dialogue.js'
import { applyAction, createProgress } from './progress.js'

test('rice sequence explains wrong answers and accepts only the complete ordered model', () => {
  let state = createActivity('rice-cycle')
  state = activityReducer(state, { type: 'step', id: 'mill' })
  assert.deepEqual(state.sequence, [])
  assert.ok(state.feedback.length)
  for (const step of RICE_STEPS) {
    assert.equal(toActivityResult(state), null)
    state = activityReducer(state, { type: 'step', id: step.id })
  }
  assert.equal(validateActivityResult('rice-cycle', toActivityResult(state)), true)
  assert.strictEqual(activityReducer(state, { type: 'step', id: 'mill' }), state)
  assert.equal(validateActivityResult('rice-cycle', { sequence: ['grow', 'harvest', 'mill', 'dry', 'thresh'] }), false)
})

test('weaving requires three non-colour pattern steps and a supported palette', () => {
  let state = createActivity('weaving')
  state = activityReducer(state, { type: 'weave', id: 'circle' })
  assert.deepEqual(state.pattern, [])
  for (const id of WEAVE_PATTERN) state = activityReducer(state, { type: 'weave', id })
  state = activityReducer(state, { type: 'palette', id: 'indigo' })
  assert.deepEqual(toActivityResult(state), { pattern: WEAVE_PATTERN, palette: 'indigo' })
  assert.equal(validateActivityResult('weaving', { pattern: WEAVE_PATTERN, palette: 'unknown' }), false)
})

test('banana ansom rejects the other filling and requires ingredients before wrapping', () => {
  let state = createActivity('ansom')
  assert.strictEqual(activityReducer(state, { type: 'step', id: 'leaf' }), state)
  state = activityReducer(state, { type: 'ingredient', id: 'pork' })
  assert.deepEqual(state.ingredients, [])
  for (const id of ['banana', 'coconut', 'sticky-rice']) state = activityReducer(state, { type: 'ingredient', id })
  assert.strictEqual(activityReducer(state, { type: 'ingredient', id: 'banana' }), state)
  for (const step of WRAP_STEPS) state = activityReducer(state, { type: 'step', id: step.id })
  assert.equal(validateActivityResult('ansom', toActivityResult(state)), true)
  assert.equal(validateActivityResult('ansom', { ingredients: ['banana', 'banana', 'coconut'], sequence: WRAP_STEPS.map(item => item.id) }), false)
})

test('pottery matches the selected shape before decorating and clears a changed shape', () => {
  let state = createActivity('pottery')
  assert.strictEqual(activityReducer(state, { type: 'decorate', id: 'dots' }), state)
  state = activityReducer(state, { type: 'use', id: 'store-water' })
  assert.equal(state.use, null)
  state = activityReducer(state, { type: 'use', id: 'cook' })
  assert.equal(toActivityResult(state), null)
  state = activityReducer(state, { type: 'decorate', id: 'dots' })
  assert.deepEqual(toActivityResult(state), { shape: 'pot', use: 'cook', pattern: 'dots' })
  state = activityReducer(state, { type: 'shape', id: 'jar' })
  assert.equal(state.use, null)
  assert.equal(state.decoration, null)
  state = activityReducer(state, { type: 'use', id: 'store-water' })
  state = activityReducer(state, { type: 'decorate', id: 'lines' })
  assert.deepEqual(toActivityResult(state), { shape: 'jar', use: 'store-water', pattern: 'lines' })
})

test('exiting a partial or finished activity cannot issue a completion result', () => {
  for (const kind of ['rice-cycle', 'weaving', 'ansom', 'pottery']) {
    let state = activityReducer(createActivity(kind), { type: 'exit' })
    assert.equal(toActivityResult(state), null)
    assert.strictEqual(activityReducer(state, { type: 'step', id: 'grow' }), state)
    state = activityReducer(state, { type: 'reset' })
    assert.equal(state.exited, false)
    assert.equal(toActivityResult(state), null)
  }
  let done = createActivity('weaving')
  for (const id of WEAVE_PATTERN) done = activityReducer(done, { type: 'weave', id })
  assert.ok(toActivityResult(done))
  assert.equal(toActivityResult(activityReducer(done, { type: 'exit' })), null)
})

test('invalid and missing completion payloads never pass validation', () => {
  for (const kind of ['rice-cycle', 'weaving', 'ansom', 'pottery', 'unknown']) {
    for (const value of [null, undefined, [], {}, true, { complete: true }]) assert.equal(validateActivityResult(kind, value), false)
  }
})

function chapterTwoState() {
  let state = createProgress()
  for (const action of [{ type: 'start' }, { type: 'greeting' }, { type: 'inspect', id: 'krama' }, { type: 'inspect', id: 'sampot' }, { type: 'textiles' }, { type: 'inspect', id: 'newyear' }, ...['flowers', 'basket', 'cloth'].map(id => ({ type: 'collect', id })), { type: 'deliver' }, { type: 'scarf' }, { type: 'chapter', chapter: 2 }]) state = applyAction(state, action)
  return state
}

test('chapter-two dialogue gates activities, guides inspections, and exits without progress changes', () => {
  const early = applyAction(createProgress(), { type: 'start' })
  for (const id of ['farmer', 'weaver', 'cook', 'potter']) assert.equal(getDialogue(early, id).activity, null)
  let state = chapterTwoState()
  assert.deepEqual(getDialogue(state, 'farmer').action, { type: 'inspect', id: 'farmer' })
  assert.equal(getDialogue(state, 'paddy-display').action, null)
  state = applyAction(state, getDialogue(state, 'farmer').action)
  for (const id of ['paddy-display', 'rice-display']) state = applyAction(state, getDialogue(state, id).action)
  const before = structuredClone(state)
  assert.equal(getDialogue(state, 'farmer').activity, 'rice-cycle')
  assert.deepEqual(state, before)
  assert.equal(getDialogue(state, 'weaver').activity, null)
  state = applyAction(state, { type: 'rice-cycle', result: { sequence: RICE_STEPS.map(step => step.id) } })
  assert.equal(getDialogue(state, 'weaver').activity, 'weaving')
  assert.equal(getDialogue(state, 'cook').activity, null)
})

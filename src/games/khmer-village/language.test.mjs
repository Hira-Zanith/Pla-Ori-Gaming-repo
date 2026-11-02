import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_LANGUAGE, LANGUAGE_KEY, LANGUAGES, englishMessages, normalizeLanguage, readLanguage, writeLanguage, translate } from './language.js'
import { localizeTree } from './localizeTree.js'
import { KEY, resetProgress } from './storage.js'
import { QUESTS, CHAPTERS, JOURNAL } from './progress.js'

const khmer = /[\u1780-\u17ff]/u
const memoryStorage = (initial = []) => {
  const values = new Map(initial)
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  }
}

test('English is the default and saved language is restricted to English or Khmer', () => {
  assert.equal(DEFAULT_LANGUAGE, 'en')
  assert.deepEqual(LANGUAGES, ['en', 'km'])
  for (const value of [undefined, null, '', 'fr', 'EN', 'constructor', {}, ['km']]) {
    assert.equal(normalizeLanguage(value), 'en')
    assert.equal(readLanguage({ getItem: () => value }), 'en')
  }
  assert.equal(readLanguage(memoryStorage()), 'en')
  assert.equal(readLanguage(memoryStorage([[LANGUAGE_KEY, 'km']])), 'km')
  assert.equal(readLanguage(memoryStorage([[LANGUAGE_KEY, 'en']])), 'en')
})

test('language storage failures are nonfatal, including a blocked browser storage getter', () => {
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('quota') } }
  for (const storage of [null, {}, blocked]) {
    assert.equal(readLanguage(storage), 'en')
    assert.equal(writeLanguage('km', storage), false)
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: Object.defineProperty({}, 'localStorage', { get() { throw new Error('disabled') } }) })
    assert.equal(readLanguage(), 'en')
    assert.equal(writeLanguage('km'), false)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  }
})

test('changing language preserves the original save bytes and resetting a journey preserves language', () => {
  const original = JSON.stringify({ version: 3, completed: QUESTS.map(quest => quest.id), position: { x: 280, y: 1050 }, collection: { weaving: { palette: 'indigo' } } })
  const storage = memoryStorage([[KEY, original], ['unrelated-setting', 'unchanged']])
  assert.notEqual(KEY, LANGUAGE_KEY)
  assert.equal(writeLanguage('km', storage), true)
  assert.equal(readLanguage(storage), 'km')
  assert.equal(storage.getItem(KEY), original)
  assert.equal(writeLanguage('en', storage), true)
  assert.equal(storage.getItem(KEY), original)
  assert.equal(writeLanguage('unknown', storage), false)
  assert.equal(readLanguage(storage), 'en')
  assert.equal(storage.getItem('unrelated-setting'), 'unchanged')
  assert.equal(resetProgress(storage), true)
  assert.equal(storage.getItem(KEY), null)
  assert.equal(readLanguage(storage), 'en')
})

test('Khmer remains unchanged while English translates complete messages and keeps nontext values', () => {
  const source = 'សៀវភៅចំណេះដឹង'
  assert.equal(translate(source), 'Journal')
  assert.equal(translate(source, 'km'), source)
  assert.equal(translate(`  ${source}\n`, 'en'), '  Journal\n')
  assert.equal(translate('PLA ORI GAMING · WASD · E', 'en'), 'PLA ORI GAMING · WASD · E')
  for (const value of [null, undefined, false, 0, 12]) assert.equal(translate(value, 'en'), value)
})

test('dynamic activity counters and composed labels translate without losing progress numbers', () => {
  for (let count = 0; count <= 5; count += 1) {
    assert.equal(translate(`បានរៀប ${count}/5 ជំហាន`), `Steps arranged: ${count}/5`)
  }
  assert.equal(translate('សៀវភៅចំណេះដឹង · 12 / 17'), 'Journal · 12 / 17')
  assert.equal(translate('កន្លែងលេខ 6'), 'Seat 6')
  assert.equal(translate('គំរូក្រមា បំពេញបាន 2 ក្នុង 3 ជួរ'), 'Krama sample: 2 of 3 rows complete')
})

test('all twelve quest titles, chapter names and journal entries have English without mutating authored data', () => {
  const before = JSON.stringify({ QUESTS, CHAPTERS, JOURNAL })
  assert.equal(QUESTS.length, 12)
  assert.equal(CHAPTERS.length, 3)
  for (const source of [...QUESTS.map(item => item.title), ...CHAPTERS.map(item => item.title), ...JOURNAL.flatMap(item => [item.title, item.text])]) {
    assert.equal(khmer.test(translate(source, 'en')), false, source)
    assert.equal(translate(source, 'km'), source)
  }
  assert.equal(JSON.stringify({ QUESTS, CHAPTERS, JOURNAL }), before)
})

test('English catalog entries do not leak untranslated Khmer and translation is idempotent', () => {
  for (const [source, english] of Object.entries(englishMessages)) {
    assert.equal(typeof english, 'string', source)
    assert.equal(khmer.test(english), false, source)
    assert.equal(translate(translate(source)), english, source)
  }
})

test('React localization translates visible and accessible text while keeping element identity, refs and actions', () => {
  const action = () => {}
  const ref = { current: null }
  const original = createElement('button', { key: 'journal', ref, onClick: action, 'aria-label': 'សៀវភៅចំណេះដឹង', title: 'សៀវភៅចំណេះដឹង', 'data-action': 'journal', disabled: false }, 'សៀវភៅចំណេះដឹង')
  const result = localizeTree(original, 'en')
  assert.equal(result.type, original.type)
  assert.equal(result.key, original.key)
  assert.equal(result.props.ref, ref)
  assert.equal(result.props.onClick, action)
  assert.equal(result.props['data-action'], 'journal')
  assert.equal(result.props.disabled, false)
  assert.equal(result.props['aria-label'], 'Journal')
  assert.equal(result.props.title, 'Journal')
  assert.equal(result.props.children, 'Journal')
  assert.equal(original.props.children, 'សៀវភៅចំណេះដឹង')
  assert.match(renderToStaticMarkup(result), /aria-label="Journal"/)
})

test('adjacent React text and counters are translated as a sentence without dropping elements or zero values', () => {
  const marker = createElement('span', { key: 'marker', 'aria-hidden': true }, ' · ')
  const tree = createElement('p', null, 'បានរៀប ', 3, '/5 ជំហាន', marker, 0, null, false)
  const result = localizeTree(tree, 'en')
  assert.equal(result.props.children[0], 'Steps arranged: 3/5')
  assert.equal(result.props.children[1].key, 'marker')
  assert.equal(result.props.children[2], '0')
  assert.equal(result.props.children[3], null)
  assert.equal(result.props.children[4], false)
  assert.equal(renderToStaticMarkup(result), '<p>Steps arranged: 3/5<span aria-hidden="true"> · </span>0</p>')
  assert.equal(renderToStaticMarkup(localizeTree(tree, 'km')), '<p>បានរៀប 3/5 ជំហាន<span aria-hidden="true"> · </span>0</p>')
})

test('custom component props and language-selector subtrees remain intact across localization', () => {
  function Activity() { return null }
  const state = { answer: 'ក្រមា', step: 2 }
  const component = createElement(Activity, { key: 'active-round', state, title: 'ក្រមា' }, 'សៀវភៅចំណេះដឹង')
  const result = localizeTree(component, 'en')
  assert.equal(result.type, Activity)
  assert.equal(result.key, 'active-round')
  assert.equal(result.props.state, state)
  assert.equal(result.props.title, 'ក្រមា')
  assert.equal(result.props.children, 'Journal')
  const selector = createElement('label', { 'data-no-translate': true }, createElement('option', { value: 'km' }, 'ខ្មែរ'))
  assert.equal(localizeTree(selector, 'en'), selector)
})

test('localizing static JSX siblings and nested keyed lists does not introduce React key warnings', () => {
  const warnings = []
  let modalKeys
  function LocalizedModal({ children, language }) {
    return localizeTree(createElement('section', null,
      createElement('h2', null, 'សៀវភៅចំណេះដឹង'),
      children,
      createElement('footer', null, 'សៀវភៅចំណេះដឹង'),
    ), language)
  }
  const originalError = console.error
  console.error = (...args) => warnings.push(args.map(String).join(' '))
  try {
    for (const language of ['en', 'km', 'en']) {
      const staticSiblings = createElement('div', null,
        createElement('span', null, 'សៀវភៅចំណេះដឹង'),
        createElement('button', null, 'សៀវភៅចំណេះដឹង'),
      )
      const translated = localizeTree(staticSiblings, language)
      const label = language === 'en' ? 'Journal' : 'សៀវភៅចំណេះដឹង'
      assert.equal(renderToStaticMarkup(translated), `<div><span>${label}</span><button>${label}</button></div>`)

      const nestedList = createElement('section', null,
        createElement('h2', null, 'សៀវភៅចំណេះដឹង'),
        ['first', 'second'].map(id => createElement('article', { key: id },
          createElement('span', null, 'សៀវភៅចំណេះដឹង'),
          createElement('button', null, 'បិទ'),
        )),
        createElement('footer', null, 'សៀវភៅចំណេះដឹង'),
      )
      const translatedList = localizeTree(nestedList, language)
      assert.deepEqual(translatedList.props.children[1].map(item => item.key), ['first', 'second'])
      const markup = renderToStaticMarkup(translatedList)
      assert.equal((markup.match(/<article>/g) || []).length, 2)
      assert.ok(markup.includes(`<h2>${label}</h2>`))
      assert.ok(markup.includes(`<footer>${label}</footer>`))

      // Static siblings passed through a custom component become a nested
      // children array in its host section, as in CharacterCustomization → Modal.
      const modal = createElement(LocalizedModal, { language },
        createElement('p', null, 'សៀវភៅចំណេះដឹង'),
        createElement('button', null, 'បិទ'),
        createElement('button', { key: 'authored-save-action' }, 'សៀវភៅចំណេះដឹង'),
      )
      const translatedModal = localizeTree(modal, language)
      const keys = translatedModal.props.children.map(child => child.key)
      assert.ok(keys[0] && keys[1])
      assert.notEqual(keys[0], keys[1])
      assert.equal(keys[2], 'authored-save-action')
      if (modalKeys) assert.deepEqual(keys, modalKeys)
      else modalKeys = keys
      assert.equal(modal.props.children[0].key, null)
      assert.equal(translatedModal.type, LocalizedModal)
      const modalMarkup = renderToStaticMarkup(translatedModal)
      assert.ok(modalMarkup.includes(`<p>${label}</p>`))
      assert.equal((modalMarkup.match(/<button>/g) || []).length, 2)
    }
  } finally {
    console.error = originalError
  }
  assert.deepEqual(warnings, [])
})

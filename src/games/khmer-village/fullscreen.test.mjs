// Mock API tests verify browser-resource coordination, not native fullscreen support.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createFullscreenController } from './fullscreen.js'

function target() {
  const listeners = new Map()
  return {
    listeners,
    addEventListener(type, callback, capture) { const list = listeners.get(type) || []; list.push({ callback, capture }); listeners.set(type, list) },
    removeEventListener(type, callback) { listeners.set(type, (listeners.get(type) || []).filter(item => item.callback !== callback)) },
    emit(type, event = {}) { for (const { callback } of [...listeners.get(type) || []]) callback(event) },
  }
}
function style() {
  const properties = new Map()
  return {
    properties,
    getPropertyValue: key => properties.get(key)?.[0] || '',
    getPropertyPriority: key => properties.get(key)?.[1] || '',
    setProperty: (key, value, priority = '') => properties.set(key, [value, priority]),
    removeProperty: key => properties.delete(key),
  }
}
function environment({ supported = true, rejected = false } = {}) {
  const document = { ...target(), fullscreenElement: null, fullscreenEnabled: supported, body: { style: style() }, documentElement: { style: style() } }
  let clock = 1000
  let frameId = 0
  const frames = new Map()
  const window = { ...target(), scrollX: 20, scrollY: 340, performance: { now: () => clock }, scrollTo(x, y) { this.scrollX = x; this.scrollY = y },
    requestAnimationFrame(callback) { frames.set(++frameId, callback); return frameId },
    cancelAnimationFrame(id) { frames.delete(id) },
  }
  const flushFrames = () => { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback()) }
  const element = { isConnected: true }
  const changes = []
  const transitions = []
  let enters = 0
  let exits = 0
  const change = value => { document.fullscreenElement = value; document.emit('fullscreenchange') }
  if (supported) {
    element.requestFullscreen = () => { enters++; if (rejected) return Promise.reject(new Error('permission')); change(element); return Promise.resolve() }
    document.exitFullscreen = () => { exits++; change(null); return Promise.resolve() }
  }
  const controller = createFullscreenController({ element, document, window, onChange: state => changes.push(state), onTransition: state => transitions.push(state) })
  return { controller, element, document, window, changes, transitions, change, flushFrames, frames, count: () => ({ enters, exits }), tick: ms => { clock += ms } }
}
const escape = (repeat = false) => ({ key: 'Escape', repeat, prevented: false, stopped: false, preventDefault() { this.prevented = true }, stopImmediatePropagation() { this.stopped = true } })
const settle = () => new Promise(resolve => setImmediate(resolve))

test('construction never expands automatically; missing API gives an explicit fallback choice', async () => {
  const env = environment({ supported: false })
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.controller.getState().nativeAvailable, false)
  assert.equal(await env.controller.enterNative(), false)
  assert.match(env.controller.getState().error, /ពង្រីកផ្ទៃលេង/)
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.document.body.style.getPropertyValue('position'), '')
  assert.equal(env.controller.enterExpanded(), true)
  assert.equal(env.controller.getState().mode, 'expanded')
  env.controller.destroy()
})

test('fullscreenchange follows native entry and browser-controlled exits', async () => {
  const env = environment()
  assert.equal(await env.controller.enterNative(), true)
  assert.equal(env.controller.getState().mode, 'native')
  assert.equal(env.controller.getState().pending, false)
  assert.equal(env.document.body.style.getPropertyValue('position'), 'fixed')
  env.change(null)
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.document.body.style.getPropertyValue('position'), '')
  assert.deepEqual(env.count(), { enters: 1, exits: 0 })
  assert.ok(env.transitions.some(item => item.reason === 'enter-start'))
  assert.ok(env.transitions.some(item => item.reason === 'enter-settled'))
  env.controller.destroy()
})

test('native entry preserves the scroll position from before the browser scrolls its top layer', async () => {
  const env = environment()
  env.element.requestFullscreen = () => {
    env.window.scrollX = 0
    env.window.scrollY = 0
    env.change(env.element)
    return Promise.resolve()
  }
  assert.equal(await env.controller.enterNative(), true)
  assert.equal(env.document.body.style.getPropertyValue('top'), '-340px')
  await env.controller.exit()
  env.flushFrames()
  assert.deepEqual([env.window.scrollX, env.window.scrollY], [20, 340])
  env.controller.destroy()
})

test('native rejection is contained and never silently selects CSS expansion', async () => {
  const env = environment({ rejected: true })
  assert.equal(await env.controller.enterNative(), false)
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.controller.getState().pending, false)
  assert.match(env.controller.getState().error, /ពង្រីកផ្ទៃលេង/)
  assert.equal(env.controller.enterExpanded(), true)
  assert.equal(env.controller.getState().error, '')
  assert.equal(await env.controller.exit(), true)
  assert.equal(env.controller.getState().mode, 'inline')
  env.controller.destroy()
})

test('scroll locking restores exact touched styles, priority and scroll position', async () => {
  const env = environment()
  const body = env.document.body.style
  const html = env.document.documentElement.style
  body.setProperty('overflow', 'clip', 'important')
  body.setProperty('position', 'relative')
  body.setProperty('color', 'red')
  html.setProperty('scroll-behavior', 'smooth', 'important')
  html.setProperty('overflow', 'auto')
  const expectedBody = [...body.properties]
  const expectedHtml = [...html.properties]
  env.controller.enterExpanded()
  assert.equal(body.getPropertyValue('top'), '-340px')
  env.window.scrollX = 0
  env.window.scrollY = 0
  await env.controller.exit()
  assert.deepEqual([...body.properties], expectedBody)
  assert.deepEqual([...html.properties], expectedHtml)
  assert.deepEqual([env.window.scrollX, env.window.scrollY], [0, 0], 'wait for fixed wrapper to return to document flow')
  env.flushFrames()
  assert.deepEqual([env.window.scrollX, env.window.scrollY], [20, 340])
  assert.deepEqual([...html.properties], expectedHtml)
  env.controller.enterExpanded()
  env.controller.destroy()
  assert.deepEqual([...body.properties], expectedBody)
})

test('rapid re-entry preserves scroll coordinates and unmount cancels deferred route scrolling', async () => {
  const env = environment()
  env.controller.enterExpanded()
  env.window.scrollY = 0
  await env.controller.exit()
  env.controller.enterExpanded()
  assert.equal(env.document.body.style.getPropertyValue('top'), '-340px')
  env.flushFrames()
  assert.equal(env.window.scrollY, 0)
  await env.controller.exit()
  env.flushFrames()
  assert.equal(env.window.scrollY, 340)
  env.controller.enterExpanded()
  await env.controller.exit()
  env.controller.destroy()
  env.window.scrollY = 80 // The next route owns its own scroll position.
  env.flushFrames()
  assert.equal(env.window.scrollY, 80)
  assert.equal(env.frames.size, 0)
})

test('expanded Escape exits once and consumes keyup before gameplay sees it', async () => {
  const env = environment()
  env.controller.enterExpanded()
  const down = escape()
  env.window.emit('keydown', down)
  assert.equal(down.stopped, true)
  assert.equal(down.prevented, true)
  assert.equal(env.controller.getState().mode, 'inline')
  const repeat = escape(true)
  env.window.emit('keydown', repeat)
  assert.equal(repeat.stopped, true)
  const up = escape()
  env.window.emit('keyup', up)
  assert.equal(up.stopped, true)
  env.tick(400)
  const ordinary = escape()
  env.window.emit('keydown', ordinary)
  assert.equal(ordinary.stopped, false)
  assert.ok(env.window.listeners.get('keydown').every(item => item.capture === true))
  env.controller.destroy()
  await settle()
})

test('native Escape preserves browser default and guards events delivered after fullscreenchange', async () => {
  const env = environment()
  await env.controller.enterNative()
  const native = escape()
  env.window.emit('keydown', native)
  await settle()
  assert.equal(native.prevented, false)
  assert.equal(native.stopped, true)
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.count().exits, 1)
  const late = escape()
  env.window.emit('keyup', late)
  assert.equal(late.stopped, true)
  env.controller.destroy()
})

test('rejected native exit retains native mode and exposes manual exit instructions', async () => {
  const env = environment()
  await env.controller.enterNative()
  env.document.exitFullscreen = () => Promise.reject(new Error('exit rejected'))
  assert.equal(await env.controller.exit(), false)
  assert.equal(env.controller.getState().mode, 'native')
  assert.equal(env.controller.getState().pending, false)
  assert.match(env.controller.getState().error, /Escape/)
  env.change(null)
  assert.equal(env.controller.getState().error, '')
  env.controller.destroy()
})

test('a concurrent browser exit does not show a stale exit-rejection message', async () => {
  const env = environment()
  await env.controller.enterNative()
  env.document.exitFullscreen = () => {
    env.change(null)
    return Promise.reject(new Error('browser already exited'))
  }
  await env.controller.exit()
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.controller.getState().error, '')
  env.controller.destroy()
})

test('pending entry is deduplicated and a grant after unmount exits only the owned element', async () => {
  const env = environment()
  let grant
  let requests = 0
  env.element.requestFullscreen = () => { requests++; return new Promise(resolve => { grant = () => { env.change(env.element); resolve() } }) }
  const first = env.controller.enterNative()
  assert.equal(await env.controller.enterNative(), false)
  assert.equal(env.controller.enterExpanded(), false)
  assert.equal(requests, 1)
  env.controller.destroy()
  const callbacks = env.changes.length
  grant()
  await first
  assert.equal(env.document.fullscreenElement, null)
  assert.equal(env.changes.length, callbacks)
  assert.equal(env.window.listeners.get('keydown').length, 0)
  assert.equal(env.window.listeners.get('keyup').length, 0)
  assert.equal(env.document.listeners.get('fullscreenchange').length, 0)
})

test('another fullscreen element is never exited or replaced', async () => {
  const env = environment()
  const other = {}
  env.change(other)
  assert.equal(await env.controller.enterNative(), false)
  assert.equal(env.controller.enterExpanded(), false)
  await env.controller.exit()
  env.controller.destroy()
  assert.equal(env.document.fullscreenElement, other)
  assert.deepEqual(env.count(), { enters: 0, exits: 0 })
})

test('Escape during pending entry cancels a late grant without leaving scroll locked', async () => {
  const env = environment()
  let grant
  env.element.requestFullscreen = () => new Promise(resolve => { grant = () => { env.change(env.element); resolve() } })
  const request = env.controller.enterNative()
  env.window.emit('keydown', escape())
  grant()
  assert.equal(await request, false)
  assert.equal(env.controller.getState().mode, 'inline')
  assert.equal(env.controller.getState().pending, false)
  assert.equal(env.document.body.style.getPropertyValue('position'), '')
  env.controller.destroy()
})

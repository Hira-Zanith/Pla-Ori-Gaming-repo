import assert from 'node:assert/strict'
import test from 'node:test'
import { createMonsoonAudio } from './audio.js'

async function withWindow(value, run) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { configurable: true, value })
  try { await run() } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  }
}

function fakeAudio({ blocked = false } = {}) {
  const stats = { contexts: 0, starts: 0, live: 0, peak: 0, closes: 0, master: null }
  const parameter = () => ({ value: 1, setValueAtTime(value) { this.value = value }, exponentialRampToValueAtTime() {} })
  const AudioContext = class {
    constructor() { stats.contexts++; this.state = 'suspended'; this.currentTime = 0; this.destination = {} }
    createGain() {
      const gain = { gain: parameter(), connect() {}, disconnect() {} }
      if (!stats.master) stats.master = gain
      return gain
    }
    createOscillator() {
      let playing = false
      return {
        frequency: parameter(), onended: null,
        connect() {}, disconnect() {},
        start() { playing = true; stats.starts++; stats.live++; stats.peak = Math.max(stats.peak, stats.live) },
        stop(time) { if (time === undefined && playing) { playing = false; stats.live-- } },
      }
    }
    async resume() { if (blocked) throw new Error('Gesture required'); this.state = 'running' }
    async close() { stats.closes++; this.state = 'closed' }
  }
  return { AudioContext, stats }
}

test('unsupported browsers remain silent and safe before and after cleanup', async () => {
  await withWindow(undefined, async () => {
    const audio = createMonsoonAudio()
    await audio.unlock()
    audio.play('pickup')
    audio.setMuted(true)
    audio.destroy()
    audio.destroy()
    await audio.unlock()
    audio.play('win')
  })
})

test('audio is lazy, mute stops voices, and destroy closes its context exactly once', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createMonsoonAudio()
    assert.equal(stats.contexts, 0)
    audio.play('pickup')
    assert.equal(stats.starts, 0)
    await audio.unlock()
    audio.play('pickup')
    assert.equal(stats.contexts, 1)
    assert.equal(stats.starts, 2)
    audio.setMuted(true)
    assert.equal(stats.master.gain.value, 0)
    assert.equal(stats.live, 0)
    audio.play('win')
    assert.equal(stats.starts, 2)
    audio.setMuted(false)
    audio.play('surge')
    assert.equal(stats.starts, 4)
    audio.destroy()
    audio.destroy()
    await audio.unlock()
    audio.play('win')
    assert.equal(stats.live, 0)
    assert.equal(stats.closes, 1)
    assert.equal(stats.contexts, 1)
  })
})

test('rapid cues stay within the voice limit and unknown cues create no oscillators', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createMonsoonAudio()
    await audio.unlock()
    audio.play('unknown')
    assert.equal(stats.starts, 0)
    for (let i = 0; i < 20; i++) audio.play('win')
    assert.equal(stats.starts, 80)
    assert.ok(stats.peak <= 12)
    audio.destroy()
    assert.equal(stats.live, 0)
  })
})

test('blocked audio resume is contained and never schedules a sound', async () => {
  const { AudioContext, stats } = fakeAudio({ blocked: true })
  await withWindow({ AudioContext }, async () => {
    const audio = createMonsoonAudio()
    await audio.unlock()
    audio.play('pickup')
    assert.equal(stats.starts, 0)
    audio.destroy()
    assert.equal(stats.closes, 1)
  })
})

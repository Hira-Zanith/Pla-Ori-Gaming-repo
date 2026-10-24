import assert from 'node:assert/strict'
import test from 'node:test'
import { createSurvivorAudio } from './audio.js'

async function withWindow(value, run) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { configurable: true, value })
  try { await run() } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  }
}

function fakeAudio({ blocked = false, deferred = false } = {}) {
  const stats = { contexts: 0, starts: 0, live: 0, peak: 0, closes: 0, master: null, context: null, resume: null, oscillators: [] }
  const parameter = () => ({ value: 1, setValueAtTime(value) { this.value = value }, exponentialRampToValueAtTime() {} })
  const AudioContext = class {
    constructor() { stats.contexts++; this.state = 'suspended'; this.currentTime = 0; this.destination = {}; stats.context = this }
    createGain() {
      const gain = { gain: parameter(), connect() {}, disconnect() {} }
      if (!stats.master) stats.master = gain
      return gain
    }
    createOscillator() {
      let playing = false
      const voice = {
        frequency: parameter(), onended: null,
        connect() {}, disconnect() {},
        start() { playing = true; stats.starts++; stats.live++; stats.peak = Math.max(stats.peak, stats.live) },
        stop(time) { if (time === undefined && playing) { playing = false; stats.live-- } },
        finish() { if (playing) { playing = false; stats.live--; voice.onended?.() } },
      }
      stats.oscillators.push(voice)
      return voice
    }
    async resume() {
      if (blocked) throw new Error('Gesture required')
      if (deferred) await new Promise((resolve) => { stats.resume = resolve })
      if (this.state !== 'closed') this.state = 'running'
    }
    async close() { stats.closes++; this.state = 'closed' }
  }
  return { AudioContext, stats }
}

test('unsupported audio environments are safe before and after disposal', async () => {
  await withWindow(undefined, async () => {
    const audio = createSurvivorAudio()
    await audio.unlock()
    audio.play('shot')
    audio.setMuted(true)
    audio.destroy()
    audio.destroy()
    await audio.unlock()
  })
})

test('audio remains lazy until an unmuted user unlock; mute immediately stops voices', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    audio.play('shot')
    audio.setMuted(true)
    await audio.unlock()
    assert.equal(stats.contexts, 0)
    audio.setMuted(false)
    await audio.unlock()
    audio.play('shot')
    assert.equal(stats.contexts, 1)
    assert.equal(stats.starts, 2)
    audio.setMuted(true)
    assert.equal(stats.master.gain.value, 0)
    assert.equal(stats.live, 0)
    audio.play('pickup')
    assert.equal(stats.starts, 2)
    audio.setMuted(false)
    audio.play('pickup')
    assert.equal(stats.starts, 4)
    audio.destroy()
    audio.destroy()
    await audio.unlock()
    audio.play('wave')
    assert.equal(stats.contexts, 1)
    assert.equal(stats.closes, 1)
    assert.equal(stats.live, 0)
  })
})

test('rapid shots are throttled while the next legitimate shot still sounds', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    await audio.unlock()
    for (let i = 0; i < 30; i++) audio.play('shot')
    assert.equal(stats.starts, 2)
    stats.context.currentTime = 0.28
    audio.play('shot')
    assert.equal(stats.starts, 4)
    audio.play('unknown')
    assert.equal(stats.starts, 4)
    audio.destroy()
  })
})

test('overlapping combat cues are bounded and completed voices clean up naturally', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    await audio.unlock()
    for (let i = 0; i < 40; i++) {
      stats.context.currentTime += 0.15
      for (const cue of ['shot', 'hit', 'kill', 'pickup']) audio.play(cue)
    }
    assert.ok(stats.starts > 100)
    assert.ok(stats.peak <= 10)
    for (const oscillator of stats.oscillators) oscillator.finish()
    assert.equal(stats.live, 0)
    audio.destroy()
    assert.equal(stats.closes, 1)
  })
})

test('a denied audio resume creates no voices and is contained', async () => {
  const { AudioContext, stats } = fakeAudio({ blocked: true })
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    await audio.unlock()
    audio.play('gameover')
    assert.equal(stats.starts, 0)
    audio.destroy()
    assert.equal(stats.closes, 1)
  })
})

test('destroying during a pending unlock cannot resurrect audio or create another context', async () => {
  const { AudioContext, stats } = fakeAudio({ deferred: true })
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    const first = audio.unlock()
    const second = audio.unlock()
    assert.equal(stats.contexts, 1)
    audio.destroy()
    stats.resume()
    await Promise.all([first, second])
    await audio.unlock()
    audio.play('shot')
    assert.equal(stats.contexts, 1)
    assert.equal(stats.closes, 1)
    assert.equal(stats.starts, 0)
  })
})

test('a browser-closed audio context can be replaced without stale cue cooldowns', async () => {
  const { AudioContext, stats } = fakeAudio()
  await withWindow({ AudioContext }, async () => {
    const audio = createSurvivorAudio()
    await audio.unlock()
    stats.context.currentTime = 90
    audio.play('shot')
    assert.equal(stats.starts, 2)
    await stats.context.close()
    await audio.unlock()
    assert.equal(stats.contexts, 2)
    assert.equal(stats.live, 0)
    audio.play('shot')
    assert.equal(stats.starts, 4)
    audio.destroy()
    assert.equal(stats.closes, 2)
    assert.equal(stats.live, 0)
  })
})

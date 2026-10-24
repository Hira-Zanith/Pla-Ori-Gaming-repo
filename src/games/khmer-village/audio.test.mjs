import test from 'node:test'
import assert from 'node:assert/strict'
import { createVillageAudio } from './audio.js'

test('audio is optional and unsupported browsers can still interact', async () => {
  const previous = globalThis.window
  globalThis.window = {}
  try {
    const audio = createVillageAudio()
    await audio.unlock()
    audio.play('complete')
    audio.setMuted(true)
    audio.destroy()
  } finally { globalThis.window = previous }
})

test('sound waits for unlock, limits voices, and releases resources on mute and unmount', async () => {
  const previous = globalThis.window
  const nodes = []
  let created = 0
  let closed = 0
  class FakeContext {
    constructor() { created++; this.state = 'suspended'; this.currentTime = 0; this.destination = {} }
    async resume() { this.state = 'running' }
    async close() { closed++; this.state = 'closed' }
    createGain() { return { connect() {}, disconnect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } } }
    createOscillator() {
      const node = { frequency: {}, stops: 0, connect() {}, disconnect() {}, start() {}, stop() { this.stops++ } }
      nodes.push(node)
      return node
    }
  }
  globalThis.window = { AudioContext: FakeContext }
  try {
    const audio = createVillageAudio()
    audio.play('complete')
    assert.equal(created, 0)
    await audio.unlock()
    assert.equal(created, 1)
    audio.play('complete'); audio.play('collect'); audio.play('complete')
    assert.equal(nodes.length, 6)
    audio.play('interact')
    assert.equal(nodes.length, 6)
    audio.setMuted(true)
    assert.ok(nodes.every(node => node.stops === 2))
    audio.play('complete')
    assert.equal(nodes.length, 6)
    audio.setMuted(false)
    audio.play('interact')
    assert.equal(nodes.length, 7)
    audio.destroy()
    assert.equal(closed, 1)
    await audio.unlock()
    audio.play('complete')
    assert.equal(created, 1)
    assert.equal(nodes.length, 7)
  } finally { globalThis.window = previous }
})

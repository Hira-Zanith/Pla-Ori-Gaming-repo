const MAX_VOICES = 10
const MASTER_VOLUME = 0.12

// delay, frequency, duration, gain, waveform, final frequency
const CUES = {
  shot: [[0, 430, 0.055, 0.18, 'triangle', 95], [0, 90, 0.045, 0.09, 'sine', 45]],
  hit: [[0, 125, 0.18, 0.55, 'triangle', 47], [0.018, 68, 0.22, 0.3, 'sine']],
  kill: [[0, 360, 0.07, 0.17, 'triangle', 160]],
  pickup: [[0, 660, 0.16, 0.42, 'sine'], [0.075, 880, 0.22, 0.32, 'sine']],
  wave: [[0, 220, 0.28, 0.28, 'triangle'], [0.13, 330, 0.32, 0.24, 'sine']],
  gameover: [[0, 294, 0.3, 0.35, 'triangle'], [0.18, 220, 0.35, 0.3, 'triangle'], [0.38, 147, 0.5, 0.3, 'sine']],
}
const COOLDOWNS = { shot: 0.1, hit: 0.12, kill: 0.035, pickup: 0.08, wave: 1, gameover: 0.5 }

export function createSurvivorAudio() {
  let context = null
  let master = null
  let muted = false
  let destroyed = false
  let unlocking = null
  const voices = new Set()
  const playedAt = new Map()

  function removeVoice(voice, stop = false) {
    if (!voice || !voices.delete(voice)) return
    voice.oscillator.onended = null
    try { if (stop) voice.oscillator.stop() } catch { /* Already ended. */ }
    try { voice.oscillator.disconnect() } catch { /* Graph closed. */ }
    try { voice.gain.disconnect() } catch { /* Graph closed. */ }
  }

  function clearVoices() {
    for (const voice of [...voices]) removeVoice(voice, true)
  }

  async function unlock() {
    if (destroyed || muted) return
    if (unlocking) return unlocking
    unlocking = (async () => {
      try {
        if (!context || context.state === 'closed') {
          const AudioContextClass = typeof window === 'undefined' ? null : (window.AudioContext || window.webkitAudioContext)
          if (!AudioContextClass || destroyed) return
          // A replacement context starts its clock at zero. Old cue timestamps
          // must not silence the new graph after a browser closes the old one.
          clearVoices()
          playedAt.clear()
          try { master?.disconnect() } catch { /* Previous graph closed. */ }
          const nextContext = new AudioContextClass()
          try {
            const nextMaster = nextContext.createGain()
            nextMaster.gain.value = muted ? 0 : MASTER_VOLUME
            nextMaster.connect(nextContext.destination)
            context = nextContext
            master = nextMaster
          } catch {
            try { nextContext.close()?.catch(() => {}) } catch { /* Audio unavailable. */ }
            return
          }
        }
        if (context.state === 'suspended') await context.resume()
      } catch {
        // Audio support and autoplay restrictions never block the game.
      }
    })()
    try { await unlocking } finally { unlocking = null }
  }

  function play(cue) {
    if (destroyed || muted || !context || !master || context.state !== 'running') return
    const notes = CUES[cue]
    if (!Array.isArray(notes)) return
    const now = context.currentTime
    if (now - (playedAt.get(cue) ?? -Infinity) < COOLDOWNS[cue]) return
    playedAt.set(cue, now)
    for (const [delay, frequency, duration, volume, waveform, endFrequency] of notes) {
      while (voices.size >= MAX_VOICES) removeVoice(voices.values().next().value, true)
      let voice
      try {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        voice = { oscillator, gain }
        voices.add(voice)
        oscillator.type = waveform
        const startsAt = now + delay
        oscillator.frequency.setValueAtTime(frequency, startsAt)
        if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startsAt + duration)
        gain.gain.setValueAtTime(0.0001, startsAt)
        gain.gain.exponentialRampToValueAtTime(volume, startsAt + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration)
        oscillator.connect(gain)
        gain.connect(master)
        oscillator.onended = () => removeVoice(voice)
        oscillator.start(startsAt)
        oscillator.stop(startsAt + duration + 0.02)
      } catch {
        removeVoice(voice, true)
      }
    }
  }

  function setMuted(value) {
    muted = value === true
    if (muted) clearVoices()
    if (!context || !master || destroyed) return
    try { master.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME, context.currentTime) } catch { /* Graph closed. */ }
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    clearVoices()
    playedAt.clear()
    try { master?.disconnect() } catch { /* Graph closed. */ }
    const previousContext = context
    context = null
    master = null
    try { previousContext?.close()?.catch(() => {}) } catch { /* Audio unavailable. */ }
  }

  return { unlock, play, setMuted, destroy }
}

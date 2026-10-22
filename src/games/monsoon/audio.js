const MAX_VOICES = 12
const MASTER_VOLUME = 0.16

// [delay, frequency, duration, gain, waveform, final frequency]
const CUES = {
  pickup: [[0, 660, 0.13, 0.7, 'sine'], [0.075, 990, 0.22, 0.45, 'triangle']],
  hit: [[0, 155, 0.22, 0.6, 'sawtooth', 62], [0.02, 74, 0.28, 0.35, 'sine']],
  surge: [[0, 230, 0.32, 0.55, 'sine', 820], [0.11, 660, 0.28, 0.25, 'triangle', 1046]],
  harbor: [[0, 523.25, 0.4, 0.45, 'triangle'], [0.1, 659.25, 0.4, 0.4, 'triangle'], [0.2, 783.99, 0.5, 0.35, 'sine']],
  win: [[0, 523.25, 0.35, 0.5, 'triangle'], [0.13, 659.25, 0.35, 0.45, 'triangle'], [0.26, 783.99, 0.4, 0.4, 'triangle'], [0.4, 1046.5, 0.6, 0.4, 'sine']],
  lose: [[0, 293.66, 0.3, 0.45, 'triangle'], [0.2, 220, 0.35, 0.4, 'triangle'], [0.4, 146.83, 0.5, 0.3, 'sine']],
}

export function createMonsoonAudio() {
  let context = null
  let master = null
  let muted = false
  let destroyed = false
  let unlocking = null
  const voices = new Set()

  function removeVoice(voice, stop = false) {
    if (!voice || !voices.delete(voice)) return
    voice.oscillator.onended = null
    try {
      if (stop) voice.oscillator.stop()
    } catch { /* It may already have ended. */ }
    try { voice.oscillator.disconnect() } catch { /* The graph may be closed. */ }
    try { voice.gain.disconnect() } catch { /* The graph may be closed. */ }
  }

  function clearVoices() {
    for (const voice of [...voices]) removeVoice(voice, true)
  }

  async function unlock() {
    if (destroyed) return
    if (unlocking) return unlocking
    unlocking = (async () => {
      try {
        if (!context || context.state === 'closed') {
          const AudioContextClass = typeof window === 'undefined' ? null : (window.AudioContext || window.webkitAudioContext)
          if (!AudioContextClass || destroyed) return
          context = new AudioContextClass()
          master = context.createGain()
          master.gain.value = muted ? 0 : MASTER_VOLUME
          master.connect(context.destination)
        }
        if (context.state === 'suspended') await context.resume()
      } catch {
        // Missing audio support or a blocked resume leaves the game fully playable.
      }
    })()
    await unlocking
    unlocking = null
  }

  function play(cue) {
    if (destroyed || muted || !context || !master || context.state !== 'running') return
    const notes = CUES[cue]
    if (!Array.isArray(notes)) return
    const now = context.currentTime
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
        gain.gain.exponentialRampToValueAtTime(volume, startsAt + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration)
        oscillator.connect(gain)
        gain.connect(master)
        oscillator.onended = () => removeVoice(voice)
        oscillator.start(startsAt)
        oscillator.stop(startsAt + duration + 0.025)
      } catch {
        removeVoice(voice, true)
      }
    }
  }

  function setMuted(value) {
    muted = value === true
    if (muted) clearVoices()
    if (!context || !master || destroyed) return
    try { master.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME, context.currentTime) } catch { /* The graph may be closed. */ }
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    clearVoices()
    try { master?.disconnect() } catch { /* The graph may be closed. */ }
    const previousContext = context
    context = null
    master = null
    try { previousContext?.close()?.catch(() => {}) } catch { /* Audio is already unavailable. */ }
  }

  return { unlock, play, setMuted, destroy }
}

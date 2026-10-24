// Original synthesized cues; these are not traditional Khmer music.
export function createVillageAudio() {
  let context
  let muted = false
  let disposed = false
  const voices = new Set()
  const silence = () => {
    for (const voice of voices) { try { voice.stop() } catch { /* already ended */ } }
    voices.clear()
  }
  return {
    async unlock() {
      if (disposed || muted) return
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        if (!AudioContext) return
        if (!context || context.state === 'closed') context = new AudioContext()
        if (context.state === 'suspended') await context.resume()
      } catch { /* Audio is optional. */ }
    },
    setMuted(value) { muted = value; if (muted) silence() },
    play(cue = 'interact') {
      if (disposed || muted || context?.state !== 'running' || voices.size >= 6) return
      const notes = cue === 'complete' ? [523, 659, 784] : cue === 'collect' ? [659, 880] : [440]
      notes.forEach((frequency, index) => {
        if (voices.size >= 6) return
        const oscillator = context.createOscillator()
        const volume = context.createGain()
        const start = context.currentTime + index * .1
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency
        volume.gain.setValueAtTime(0, start)
        volume.gain.linearRampToValueAtTime(.045, start + .018)
        volume.gain.exponentialRampToValueAtTime(.001, start + .25)
        oscillator.connect(volume)
        volume.connect(context.destination)
        voices.add(oscillator)
        oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); volume.disconnect() }
        oscillator.start(start)
        oscillator.stop(start + .27)
      })
    },
    destroy() { disposed = true; silence(); if (context && context.state !== 'closed') void context.close().catch(() => {}) },
  }
}

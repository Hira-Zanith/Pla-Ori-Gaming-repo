import { createMonsoonAudio } from '../monsoon/audio'

// Reuse the bounded, gesture-unlocked audio engine with cues for this adventure.
const cueMap = {
  jump: 'pickup', attack: 'hit', dash: 'surge', pickup: 'pickup', hit: 'hit',
  checkpoint: 'harbor', clear: 'harbor', win: 'win', death: 'lose', boss: 'hit',
}

export function createEmberAudio() {
  const audio = createMonsoonAudio()
  return {
    unlock: audio.unlock,
    setMuted: audio.setMuted,
    destroy: audio.destroy,
    play(cue) { if (cueMap[cue]) audio.play(cueMap[cue]) },
  }
}

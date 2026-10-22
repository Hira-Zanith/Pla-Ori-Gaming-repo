import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUp, Check, ChevronRight, Expand, Flag, Flame, Gem, Heart, Pause, Play, RotateCcw, Settings2, Swords, Volume2, VolumeX, Wind, X } from 'lucide-react'
import Phaser from 'phaser'
import EmberwakeScene, { EMBER_COMMAND, EMBER_SAVE, EMBER_SOUND, EMBER_STATE } from './emberwake/EmberwakeScene'
import { createEmberAudio } from './emberwake/audio'
import { completeEmberRun, readEmberSave, saveEmberPreferences, saveEmberProgress } from './emberwake/storage'
import background from './emberwake/assets/forest-background.png'
import './Emberwake.css'

const chapters = ['Mosswake Forest', 'The Sunken Keep', 'The Cinder Crown']
const initialState = {
  phase: 'ready', level: 0, levelName: 'MOSSWAKE FOREST', health: 5, maxHealth: 5,
  sigils: 0, gems: 0, score: 0, deaths: 0, elapsed: 0, checkpoint: 0,
  dashReady: true, bossHealth: 0, bossMaxHealth: 0, progress: 0,
  message: 'Carry the last light home.', canContinue: false,
}
const formatTime = (value) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`

export default function Emberwake() {
  const containerRef = useRef(null)
  const frameRef = useRef(null)
  const gameRef = useRef(null)
  const audioRef = useRef(null)
  const dialogRef = useRef(null)
  const resumeAfterSettings = useRef(false)
  const [state, setState] = useState(initialState)
  const [save, setSave] = useState(readEmberSave)
  const saveRef = useRef(save)
  const [booted, setBooted] = useState(false)
  const [error, setError] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let game
    let observer
    let disposed = false
    let completed = false
    const audio = createEmberAudio()
    audio.setMuted(saveRef.current.preferences.muted)
    audioRef.current = audio
    const onState = (next) => {
      if (disposed) return
      setState(next)
      setBooted(true)
      audio.setMuted(next.phase === 'paused' || saveRef.current.preferences.muted)
    }
    const onSave = (event) => {
      if (disposed || !event) return
      if (event.completed) {
        if (completed) return
        completed = true
        const stored = completeEmberRun(event)
        setSave((current) => {
          const next = { ...stored, bestScore: Math.max(current.bestScore, stored.bestScore), completions: Math.max(current.completions + 1, stored.completions), preferences: current.preferences }
          saveRef.current = next
          return next
        })
      } else if (event.progress) {
        completed = false
        const stored = saveEmberProgress(event.progress)
        setSave((current) => {
          const next = { ...current, progress: stored.progress }
          saveRef.current = next
          return next
        })
      }
    }
    // Defer boot so StrictMode's verification setup cannot leave an extra canvas.
    const frame = window.requestAnimationFrame(() => {
      if (disposed || !containerRef.current) return
      try {
        game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: containerRef.current,
          width: 960,
          height: 540,
          backgroundColor: '#07171d',
          input: { keyboard: { target: containerRef.current } },
          scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
          render: { antialias: true, roundPixels: true },
          scene: EmberwakeScene,
          callbacks: {
            preBoot: (instance) => {
              instance.registry.set('ember:background', background)
              instance.registry.set('ember:progress', saveRef.current.progress)
              instance.registry.set('ember:reducedMotion', saveRef.current.preferences.reducedMotion)
              instance.registry.set('ember:difficulty', saveRef.current.preferences.difficulty)
              instance.events.on(EMBER_STATE, onState)
              instance.events.on(EMBER_SAVE, onSave)
              instance.events.on(EMBER_SOUND, ({ cue }) => audio.play(cue))
            },
          },
        })
        gameRef.current = game
        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(() => { if (!disposed && game?.isBooted) game.scale.refresh() })
          observer.observe(containerRef.current)
        }
      } catch (cause) {
        console.error('Unable to start Emberwake', cause)
        if (!disposed) setError('The forest could not load. Reload this page to try again.')
      }
    })
    const pause = () => gameRef.current?.events.emit(EMBER_COMMAND, { type: 'pause' })
    const onVisibility = () => { if (document.hidden) pause() }
    const onFullscreen = () => {
      if (!disposed) setFullscreen(document.fullscreenElement === frameRef.current)
      gameRef.current?.scale.refresh()
    }
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreen)
      audio.destroy()
      audioRef.current = null
      gameRef.current = null
      if (game) {
        game.events.removeAllListeners(EMBER_STATE)
        game.events.removeAllListeners(EMBER_SAVE)
        game.events.removeAllListeners(EMBER_SOUND)
        game.destroy(true)
      }
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (settingsOpen && !dialog.open) dialog.showModal()
    else if (!settingsOpen && dialog.open) dialog.close()
  }, [settingsOpen])

  const command = (type, extra = {}) => gameRef.current?.events.emit(EMBER_COMMAND, { type, ...extra })
  const playCommand = (type, extra = {}) => {
    void audioRef.current?.unlock()
    command(type, extra)
    containerRef.current?.focus({ preventScroll: true })
    const bounds = frameRef.current?.getBoundingClientRect()
    if (!document.fullscreenElement && bounds && (bounds.top < 0 || bounds.bottom > window.innerHeight)) {
      frameRef.current.scrollIntoView({ block: 'start', behavior: saveRef.current.preferences.reducedMotion ? 'auto' : 'smooth' })
    }
  }
  const setPreference = (patch) => {
    const next = { ...saveRef.current.preferences, ...patch }
    saveEmberPreferences(next)
    saveRef.current = { ...saveRef.current, preferences: next }
    setSave((current) => ({ ...current, preferences: next }))
    audioRef.current?.setMuted(next.muted || state.phase === 'paused')
    if (!next.muted) void audioRef.current?.unlock()
    command('settings', { reducedMotion: next.reducedMotion, difficulty: next.difficulty })
  }
  const openSettings = () => {
    resumeAfterSettings.current = state.phase === 'playing'
    if (resumeAfterSettings.current) command('pause')
    setSettingsOpen(true)
  }
  const closeSettings = () => {
    // Close the native modal before returning keyboard focus to the game world.
    if (dialogRef.current?.open) dialogRef.current.close()
    setSettingsOpen(false)
    if (resumeAfterSettings.current) playCommand('resume')
    resumeAfterSettings.current = false
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (frameRef.current?.requestFullscreen) await frameRef.current.requestFullscreen()
      else setNotice('Fullscreen is unavailable here. You can keep playing in this window.')
    } catch {
      setNotice('Fullscreen is unavailable here. You can keep playing in this window.')
    }
  }
  const move = (direction, isDown) => command('move', { direction, isDown })
  const pointerAction = (event, type) => {
    event.preventDefault()
    playCommand(type)
  }
  const accessibleAction = (event, type) => {
    // Keyboard and accessibility activation have no pointer click count.
    if (event.detail === 0) playCommand(type)
  }
  const playing = state.phase === 'playing'
  const hasContinue = Boolean(save.progress)
  const overlays = {
    paused: { overline: 'THE FOREST CAN WAIT', title: 'Rest your flame.', body: 'Your journey is paused. Every step forward will still be here.', action: 'Resume journey', command: 'resume' },
    dead: { overline: 'A FALL IS NOT THE END', title: 'Rise with the embers.', body: 'The light remembers your last checkpoint. Take a breath, then try a different path.', action: 'Return to checkpoint', command: 'respawn' },
    chapter: { overline: `CHAPTER ${state.level + 1} COMPLETE`, title: 'A path opens.', body: `The three sigils have awakened the gate. Beyond it lies ${chapters[state.level + 1] || 'the last light'}.`, action: 'Enter the next chapter', command: 'next' },
    won: { overline: 'THE LAST LIGHT LIVES', title: 'You carried it home.', body: 'Beyond the fallen crown, the forest begins to breathe again. One small flame was enough.', action: 'Begin a new journey', command: 'restart' },
  }
  const overlay = overlays[state.phase]

  return (
    <main className={`ember-page ${save.preferences.reducedMotion ? 'ember-reduced-motion' : ''}`}>
      <header className="ember-navigation">
        <Link to="/games" className="ember-back"><ArrowLeft size={15} /><span>ALL GAMES</span></Link>
        <Link to="/" className="ember-studio"><span><Flame size={17} /></span> PLA ORI <small>ORIGINALS</small></Link>
        <div className="ember-navigation-actions"><button type="button" aria-label={save.preferences.muted ? 'Enable Emberwake sound' : 'Mute Emberwake sound'} onClick={() => setPreference({ muted: !save.preferences.muted })}>{save.preferences.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button><button type="button" onClick={openSettings} aria-label="Open game settings"><Settings2 size={17} /></button><button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit Emberwake fullscreen' : 'Enter Emberwake fullscreen'}><Expand size={17} /></button></div>
      </header>

      <section className="ember-frame" ref={frameRef} aria-label="Emberwake action platformer">
        <div className="ember-fullscreen-tools"><button type="button" onClick={() => setPreference({ muted: !save.preferences.muted })} aria-label={save.preferences.muted ? 'Enable sound in fullscreen' : 'Mute sound in fullscreen'}>{save.preferences.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" onClick={openSettings} aria-label="Game settings in fullscreen"><Settings2 size={16} /></button><button type="button" onClick={toggleFullscreen} aria-label="Leave fullscreen"><X size={17} /></button></div>
        <div className="ember-viewport">
          <div className="ember-canvas" ref={containerRef} tabIndex={0} onBlur={() => command('release')} role="group" aria-label="Game world. A and D to move. Space to double jump. J to attack. Shift to dash. P to pause." />
          {state.phase !== 'ready' && !error && <div className="ember-hud">
            <div className="ember-vitals"><div className="ember-hearts" aria-label={`${state.health} of ${state.maxHealth} hearts`}>{Array.from({ length: state.maxHealth }, (_, heart) => <Heart key={heart} size={15} className={heart < state.health ? 'is-full' : ''} />)}</div><span className={`ember-dash-state ${state.dashReady ? 'is-ready' : ''}`}><Wind size={12} />{state.dashReady ? 'DASH READY' : 'RECHARGING'}</span></div>
            <div className="ember-location"><span>CHAPTER {['I', 'II', 'III'][state.level]}</span><strong>{state.levelName}</strong></div>
            <div className="ember-inventory"><span aria-label={`${state.sigils} of 3 sigils`}><Flame size={17} /><strong>{state.sigils}<small>/3</small></strong></span><span aria-label={`${state.gems} gems`}><Gem size={15} /><strong>{state.gems}</strong></span><button type="button" aria-label={playing ? 'Pause Emberwake' : 'Resume Emberwake'} disabled={!['playing', 'paused'].includes(state.phase)} onClick={() => playCommand(playing ? 'pause' : 'resume')}>{playing ? <Pause size={15} /> : <Play size={15} />}</button></div>
          </div>}

          {state.phase === 'ready' && !error && <div className="ember-title-screen" style={{ backgroundImage: `linear-gradient(90deg, rgba(3,12,17,.94), rgba(3,12,17,.32) 68%, rgba(3,12,17,.08)), url(${background})` }}>
            <div className="ember-title-content"><p className="ember-overline"><span /> A PLA ORI ACTION ADVENTURE</p><h1>EMBER<span>WAKE</span></h1><p className="ember-subtitle">THE LAST LIGHT</p><div className="ember-title-divider"><span /><Flame size={17} /><span /></div><h2>Some lights<br />are worth carrying.</h2><p className="ember-title-story">Beyond the old forest, a forgotten crown is waking.<br />Three gates. One small flame. Your journey.</p><div className="ember-title-buttons"><button type="button" className="ember-primary" disabled={!booted} onClick={() => playCommand(hasContinue ? 'load' : 'start', hasContinue ? { progress: save.progress } : {})}><Play size={15} />{!booted ? 'Awakening the forest…' : hasContinue ? 'Continue journey' : 'Begin journey'}<ChevronRight size={16} /></button>{hasContinue && <button type="button" className="ember-secondary" onClick={() => playCommand('start')}>New journey</button>}</div><p className="ember-title-note">{hasContinue ? `SAVED · CHAPTER ${save.progress.level + 1} · ${save.progress.checkpoint ? 'FOREST CHECKPOINT' : 'CHAPTER ENTRANCE'}` : 'Explore. Double jump. Fight for the light.'}</p></div>
            <div className="ember-title-edition"><span>THREE HANDCRAFTED CHAPTERS</span><strong>A journey beyond the dark.</strong><span>PLAY WITH KEYBOARD OR TOUCH</span></div>
          </div>}

          {(overlay || error) && <div className={`ember-overlay ember-overlay-${state.phase}`}><div className="ember-overlay-card"><span className="ember-overlay-emblem">{state.phase === 'won' ? <Flame size={30} /> : state.phase === 'chapter' ? <Flag size={28} /> : <Flame size={25} />}</span><p className="ember-overline">{error ? 'A MOMENT IN THE DARK' : overlay?.overline}</p><h2>{error ? 'The forest is resting.' : overlay?.title}</h2><p className="ember-overlay-story">{error || overlay?.body}</p>{['won', 'chapter'].includes(state.phase) && <div className="ember-results"><div><span>SCORE</span><strong>{String(state.score).padStart(5, '0')}</strong></div><div><span>JOURNEY</span><strong>{formatTime(state.elapsed)}</strong></div><div><span>FALLS</span><strong>{state.deaths}</strong></div></div>}{error ? <Link to="/games" className="ember-primary">Return to games <ArrowRight size={16} /></Link> : <button type="button" className="ember-primary" onClick={() => playCommand(overlay.command)}>{state.phase === 'dead' ? <RotateCcw size={15} /> : <Play size={15} />}{overlay?.action}<ChevronRight size={16} /></button>}{state.phase === 'paused' && <button type="button" className="ember-text-button" onClick={() => playCommand('respawn')}>Restart from checkpoint</button>}<Link to="/games" className="ember-menu-link">Return to games</Link></div></div>}

          {playing && state.bossMaxHealth > 0 && state.bossHealth > 0 && <div className="ember-boss"><span>THE ASHEN WARDEN</span><div role="progressbar" aria-label="Boss health" aria-valuenow={state.bossHealth} aria-valuemin={0} aria-valuemax={state.bossMaxHealth}><i style={{ width: `${state.bossHealth / state.bossMaxHealth * 100}%` }} /></div></div>}
          {playing && <div className="ember-world-footer"><p aria-live="polite"><span />{state.message}</p><span><Flag size={12} />{state.checkpoint ? 'CHECKPOINT LIT' : 'FIND THE BEACON'}</span></div>}
          <div className="ember-journey-progress" role="progressbar" aria-label="Level progress" aria-valuenow={Math.round(state.progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${state.progress * 100}%` }} /></div>
        </div>

        <div className="ember-input-panel"><div className="ember-keyboard"><span><kbd>A D</kbd> move</span><span><kbd>SPACE</kbd> double jump</span><span><kbd>J</kbd> attack</span><span><kbd>SHIFT</kbd> dash</span><span><kbd>P</kbd> pause</span></div><div className="ember-touch" aria-label="Touch controls"><div className="ember-touch-movement">{['left', 'right'].map((direction) => <button type="button" key={direction} aria-label={`Move ${direction} in Emberwake`} disabled={!playing}
          onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); move(direction, true) }} onPointerUp={() => move(direction, false)} onPointerCancel={() => move(direction, false)} onLostPointerCapture={() => move(direction, false)} onBlur={() => move(direction, false)}
          onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); move(direction, true) } }} onKeyUp={(event) => { if (event.key === 'Enter' || event.key === ' ') move(direction, false) }}>{direction === 'left' ? <ArrowLeft size={21} /> : <ArrowRight size={21} />}</button>)}</div><div className="ember-touch-actions"><button type="button" disabled={!playing || !state.dashReady} onPointerDown={(event) => pointerAction(event, 'dash')} onClick={(event) => accessibleAction(event, 'dash')} aria-label="Dash in Emberwake"><Wind size={17} /><span>DASH</span></button><button type="button" disabled={!playing} className="ember-attack-button" onPointerDown={(event) => pointerAction(event, 'attack')} onClick={(event) => accessibleAction(event, 'attack')} aria-label="Attack in Emberwake"><Swords size={19} /><span>ATTACK</span></button><button type="button" disabled={!playing} className="ember-jump-button" onPointerDown={(event) => pointerAction(event, 'jump')} onClick={(event) => accessibleAction(event, 'jump')} aria-label="Jump in Emberwake"><ArrowUp size={22} /><span>JUMP</span></button></div></div></div>
      </section>

      <section className="ember-below-frame"><div className="ember-chapter-route">{chapters.map((chapter, index) => <span key={chapter} className={`${index === state.level ? 'is-active' : ''} ${index < state.level || state.phase === 'won' ? 'is-complete' : ''}`}><i>{index < state.level || state.phase === 'won' ? <Check size={11} /> : ['I', 'II', 'III'][index]}</i>{chapter}</span>)}</div><span className="ember-record"><Gem size={12} />BEST {String(save.bestScore).padStart(5, '0')}<span>·</span>{save.completions} JOURNEYS COMPLETED</span></section>
      <p className="ember-portrait-hint">A wider view awaits. Rotate your phone or use fullscreen for more room to explore.</p>
      <footer className="ember-footer"><span>AN ORIGINAL WORLD BY PLA ORI GAMING</span><p role="status">{notice || 'Checkpoints save your journey on this device.'}</p><Link to="/games/emberwake">ABOUT THE JOURNEY <ArrowRight size={12} /></Link></footer>

      <dialog ref={dialogRef} className="ember-settings-dialog" onCancel={(event) => { event.preventDefault(); closeSettings() }} aria-labelledby="ember-settings-title"><button type="button" className="ember-dialog-close" onClick={closeSettings} aria-label="Close game settings"><X size={19} /></button><p className="ember-overline">MAKE THE JOURNEY YOURS</p><h2 id="ember-settings-title">A little comfort.</h2><label className="ember-setting-row"><span><strong>Sound effects</strong><small>The echoes of your journey.</small></span><input type="checkbox" checked={!save.preferences.muted} onChange={(event) => setPreference({ muted: !event.target.checked })} /></label><label className="ember-setting-row"><span><strong>Reduced effects</strong><small>Less camera movement and flashing light.</small></span><input type="checkbox" checked={save.preferences.reducedMotion} onChange={(event) => setPreference({ reducedMotion: event.target.checked })} /></label><label className="ember-setting-row"><span><strong>Journey difficulty</strong><small>Story makes combat more forgiving.</small></span><select value={save.preferences.difficulty} onChange={(event) => setPreference({ difficulty: event.target.value })}><option value="normal">Adventurer</option><option value="story">Story</option></select></label><p className="ember-settings-note">Difficulty applies when beginning a journey or returning to a checkpoint. Your progress saves at beacons and chapter entrances.</p><button type="button" className="ember-primary" onClick={closeSettings}>Back to the journey <ChevronRight size={16} /></button></dialog>
    </main>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronRight, Expand, Heart, Mail, Moon, Pause, Play, RotateCcw, Volume2, VolumeX, Waves, Wind, Zap } from 'lucide-react'
import Phaser from 'phaser'
import MonsoonScene, { MONSOON_AUDIO, MONSOON_COMMAND, MONSOON_STATE } from './monsoon/MonsoonScene'
import { createMonsoonAudio } from './monsoon/audio'
import { readMonsoonSave, writeMonsoonPreferences, writeMonsoonResult } from './monsoon/storage'
import cover from './monsoon/monsoon-cover.svg'
import './MonsoonPost.css'

const chapters = [
  { name: 'The Reedbanks', note: 'A quiet departure', distance: '01' },
  { name: 'Rain Country', note: 'Follow the current', distance: '02' },
  { name: 'The Last Light', note: 'Someone is waiting', distance: '03' },
]
const initialState = {
  phase: 'ready', stage: 0, stageName: 'THE REEDBANKS', stageSubtitle: 'A quiet departure',
  health: 3, parcelCount: 0, quota: 3, totalDelivered: 0, score: 0, remaining: 28,
  progress: 0, surge: 100, surging: false, message: 'Three villages. One last delivery.', reason: '',
}
const directionButtons = [
  { direction: 'up', Icon: ArrowUp }, { direction: 'left', Icon: ArrowLeft },
  { direction: 'down', Icon: ArrowDown }, { direction: 'right', Icon: ArrowRight },
]
const formatScore = (score) => String(score).padStart(5, '0')

export default function MonsoonPost() {
  const containerRef = useRef(null)
  const playerRef = useRef(null)
  const gameRef = useRef(null)
  const audioRef = useRef(null)
  const [state, setState] = useState(initialState)
  const [save, setSave] = useState(readMonsoonSave)
  const preferencesRef = useRef(save.preferences)
  const [booted, setBooted] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    let game
    let resizeObserver
    let disposed = false
    let terminalSaved = false
    let previousPhase = 'ready'
    const audio = createMonsoonAudio()
    audio.setMuted(preferencesRef.current.muted)
    audioRef.current = audio
    const onState = (next) => {
      if (disposed) return
      setState(next)
      setBooted(true)
      audio.setMuted(next.phase === 'paused' || preferencesRef.current.muted)
      if (next.phase === 'ready' || (next.phase === 'playing' && ['won', 'lost'].includes(previousPhase))) terminalSaved = false
      if (['won', 'lost'].includes(next.phase) && !terminalSaved) {
        terminalSaved = true
        const won = next.phase === 'won'
        const stored = writeMonsoonResult({ score: next.score, won })
        setSave((current) => ({
          ...stored,
          bestScore: Math.max(current.bestScore, stored.bestScore),
          totalRuns: Math.max(current.totalRuns + 1, stored.totalRuns),
          completedRuns: Math.max(current.completedRuns + Number(won), stored.completedRuns),
          preferences: preferencesRef.current,
        }))
      }
      previousPhase = next.phase
    }
    // Cancel StrictMode's first setup before Phaser starts its render loop.
    const frame = window.requestAnimationFrame(() => {
      if (disposed || !containerRef.current) return
      try {
        game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: containerRef.current,
          width: 960,
          height: 600,
          backgroundColor: '#102e39',
          input: { keyboard: { target: containerRef.current } },
          scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
          render: { antialias: true, roundPixels: true },
          scene: MonsoonScene,
          callbacks: {
            preBoot: (instance) => {
              instance.registry.set('monsoon:reducedMotion', preferencesRef.current.reducedMotion)
              instance.events.on(MONSOON_STATE, onState)
              instance.events.on(MONSOON_AUDIO, ({ cue }) => audio.play(cue))
            },
          },
        })
        gameRef.current = game
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            if (!disposed && game?.isBooted) game.scale.refresh()
          })
          resizeObserver.observe(containerRef.current)
        }
      } catch (cause) {
        console.error('Unable to start Monsoon Post', cause)
        if (!disposed) setError('The river could not load. Reload this page to try again.')
      }
    })
    const pause = () => gameRef.current?.events.emit(MONSOON_COMMAND, { type: 'pause' })
    const onVisibility = () => { if (document.hidden) pause() }
    const onFullscreen = () => {
      if (!disposed) setFullscreen(document.fullscreenElement === playerRef.current)
      gameRef.current?.scale.refresh()
    }
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreen)
      resizeObserver?.disconnect()
      gameRef.current = null
      audioRef.current = null
      audio.destroy()
      if (game) {
        game.events.removeAllListeners(MONSOON_STATE)
        game.events.removeAllListeners(MONSOON_AUDIO)
        game.destroy(true)
      }
    }
  }, [])

  const command = (type, extra = {}) => gameRef.current?.events.emit(MONSOON_COMMAND, { type, ...extra })
  const playCommand = (type) => {
    void audioRef.current?.unlock()
    command(type)
    containerRef.current?.focus({ preventScroll: true })
    if (['start', 'restart', 'continue'].includes(type) && !document.fullscreenElement) {
      const bounds = playerRef.current?.getBoundingClientRect()
      if (bounds && (bounds.top < 0 || bounds.bottom > window.innerHeight)) {
        playerRef.current.scrollIntoView({ block: 'start', behavior: preferencesRef.current.reducedMotion ? 'auto' : 'smooth' })
      }
    }
  }
  const setPreferences = (patch) => {
    const next = { ...preferencesRef.current, ...patch }
    preferencesRef.current = next
    writeMonsoonPreferences(next)
    setSave((current) => ({ ...current, preferences: next }))
    audioRef.current?.setMuted(next.muted || state.phase === 'paused')
    if (!next.muted) void audioRef.current?.unlock()
    command('settings', { reducedMotion: next.reducedMotion })
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (playerRef.current?.requestFullscreen) await playerRef.current.requestFullscreen()
      else setNotice('Fullscreen is not available in this browser.')
    } catch {
      setNotice('Fullscreen is not available in this browser. You can keep playing here.')
    }
  }
  const move = (direction, isDown) => command('move', { direction, isDown })
  const playing = state.phase === 'playing'
  const modal = {
    ready: { label: 'A PLA ORI INDIE ORIGINAL', title: <>The river<br />is waiting.</>, description: 'A boat, a bag of letters, and three villages before nightfall. Bring at least three parcels to each stop. Someone is waiting for you.', action: 'Begin the delivery', command: 'start' },
    paused: { label: 'LET THE CURRENT REST', title: <>Take your<br />time.</>, description: 'Your crossing is paused. The river will be right where you left it.', action: 'Back to the river', command: 'resume' },
    harbor: { label: `DELIVERY ${state.stage + 1} / 3 COMPLETE`, title: <>A little closer<br />to home.</>, description: `The mail has reached ${chapters[state.stage].name}. One heart restored. Next: ${chapters[state.stage + 1]?.name || 'the last light'}.`, action: 'Continue the journey', command: 'continue' },
    won: { label: 'ALL THREE VILLAGES REACHED', title: <>You made<br />their evening.</>, description: `Delivered ${state.totalDelivered} parcels. The windows are warm, the letters are home, and the river can finally rest.`, action: 'Take another journey', command: 'restart' },
    lost: { label: 'THERE IS ALWAYS ANOTHER MORNING', title: <>The river<br />has its ways.</>, description: state.reason || 'Keep an eye on the driftwood, collect the amber parcels, and use your surge when the river gets crowded.', action: 'Try the crossing again', command: 'restart' },
  }[state.phase]

  return (
    <main className={`monsoon-page ${save.preferences.reducedMotion ? 'monsoon-reduced-motion' : ''}`}>
      <div className="monsoon-shell">
        <header className="monsoon-nav">
          <Link to="/games" className="monsoon-back"><ArrowLeft size={15} /> THE ARCADE</Link>
          <span className="monsoon-brand"><span className="monsoon-brand-mark">p.</span> PLA ORI <span>INDEPENDENT PLAY</span></span>
          <div className="monsoon-nav-actions">
            <button type="button" className="monsoon-icon-button" aria-label={save.preferences.muted ? 'Enable sound' : 'Mute sound'} onClick={() => setPreferences({ muted: !save.preferences.muted })}>{save.preferences.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
            <span className="monsoon-edition">EST. AFTER DARK</span>
          </div>
        </header>

        <section className="monsoon-title-row">
          <div><p className="monsoon-eyebrow"><span /> A RIVER COURIER ADVENTURE</p><h1>MONSOON <em>POST</em><span className="monsoon-title-dot">.</span></h1><p className="monsoon-tagline">One boat. Three villages. A little hope against the current.</p></div>
          <div className="monsoon-record"><span>YOUR PERSONAL BEST</span><strong>{formatScore(save.bestScore)}</strong><small>SAVED ON THIS DEVICE <span>↗</span></small></div>
        </section>

        <div className="monsoon-layout">
          <aside className="monsoon-sidebar">
            <div className="monsoon-postcard"><img src={cover} alt="A small mailboat following a moonlit river toward a village" /><span className="monsoon-postcard-label">LETTERS FROM THE RIVER</span><span className="monsoon-postmark">NIGHT<br />POST<br /><small>№ 003</small></span></div>
            <div className="monsoon-route-title"><span>YOUR JOURNEY</span><span>3 CROSSINGS</span></div>
            <ol className="monsoon-chapters">
              {chapters.map((chapter, index) => {
                const complete = index < state.stage || (index === state.stage && ['harbor', 'won'].includes(state.phase))
                return <li key={chapter.name} className={`${index === state.stage ? 'is-current' : ''} ${complete ? 'is-complete' : ''}`}><span className="monsoon-chapter-number">{complete ? <Check size={13} /> : chapter.distance}</span><div><strong>{chapter.name}</strong><span>{chapter.note}</span></div>{index === state.stage && <ChevronRight size={13} />}</li>
              })}
            </ol>
            <div className="monsoon-field-note"><Wind size={19} /><p>Good couriers read the water.<br /><strong>Great ones know when to surge.</strong></p></div>
            <details className="monsoon-settings"><summary>Make yourself comfortable <span>+</span></summary><label><span>Sound effects</span><input type="checkbox" checked={!save.preferences.muted} onChange={(event) => setPreferences({ muted: !event.target.checked })} /></label><label><span>Reduce visual effects</span><input type="checkbox" checked={save.preferences.reducedMotion} onChange={(event) => setPreferences({ reducedMotion: event.target.checked })} /></label><p>{save.totalRuns} journeys · {save.completedRuns} completed</p></details>
          </aside>

          <section className="monsoon-player" ref={playerRef} aria-label="Monsoon Post game">
            <div className="monsoon-hud">
              <div className="monsoon-health" aria-label={`${state.health} of 3 hearts`}>{[0, 1, 2].map((heart) => <Heart key={heart} size={17} className={heart < state.health ? 'is-full' : ''} />)}</div>
              <div className="monsoon-mail"><Mail size={17} /><strong>{state.parcelCount}<span>/{state.quota}</span></strong><small>MAILBAG</small></div>
              <div className="monsoon-score"><span>SCORE</span><strong>{formatScore(state.score)}</strong></div>
              <div className={`monsoon-time ${state.remaining < 8 ? 'is-urgent' : ''}`}><span>NEXT VILLAGE</span><strong>0:{String(state.remaining).padStart(2, '0')}</strong></div>
              <button type="button" className="monsoon-icon-button" onClick={() => playCommand(playing ? 'pause' : 'resume')} disabled={!['playing', 'paused'].includes(state.phase)} aria-label={playing ? 'Pause Monsoon Post' : 'Resume Monsoon Post'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
              <button type="button" className="monsoon-icon-button monsoon-fullscreen" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}><Expand size={16} /></button>
            </div>

            <div className="monsoon-stage">
              <div ref={containerRef} className="monsoon-canvas" tabIndex={0} onBlur={() => command('release')} role="group" aria-label="River game. WASD or arrow keys to steer. Space to surge. P or Escape to pause." />
              {(!playing || error) && <div className={`monsoon-overlay monsoon-overlay-${state.phase}`}><div className="monsoon-menu">
                <span className="monsoon-menu-emblem">{state.phase === 'won' ? <Mail size={25} /> : state.phase === 'harbor' ? <Moon size={25} /> : <Waves size={25} />}</span>
                <p className="monsoon-eyebrow">{error ? 'A MOMENT ON THE SHORE' : modal?.label}</p>
                <h2>{error ? <>A little<br />headwind.</> : modal?.title}</h2>
                <p className="monsoon-menu-description">{error || modal?.description}</p>
                {['won', 'lost', 'harbor'].includes(state.phase) && <div className="monsoon-round-stats"><div><span>YOUR SCORE</span><strong>{formatScore(state.score)}</strong></div><div><span>DELIVERED</span><strong>{state.totalDelivered}<small> PARCELS</small></strong></div></div>}
                {error ? <Link className="monsoon-primary" to="/games">Back to the arcade <ArrowRight size={16} /></Link> : <button type="button" className="monsoon-primary" disabled={!booted} onClick={() => playCommand(modal.command)}>{['won', 'lost'].includes(state.phase) ? <RotateCcw size={16} /> : <Play size={15} />}{booted ? modal?.action : 'Preparing your boat…'}<ArrowRight size={16} /></button>}
                {state.phase === 'ready' && <p className="monsoon-menu-footnote">3 parcels per village · 3 hearts · one memorable evening</p>}
                {state.phase === 'paused' && <button type="button" className="monsoon-text-button" onClick={() => playCommand('restart')}>Start a fresh journey</button>}
              </div></div>}
              <div className="monsoon-crossing-progress" role="progressbar" aria-label="Crossing progress" aria-valuenow={Math.round(state.progress * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${state.progress * 100}%` }} /></div>
            </div>

            <div className="monsoon-statusbar"><p aria-live="polite"><span />{notice || state.message}</p><div className={`monsoon-charge ${state.surge >= 100 ? 'is-ready' : ''}`}><Zap size={12} /><span>{state.surging ? 'SURGING' : state.surge >= 100 ? 'SURGE READY' : 'RECHARGING'}</span><i><b style={{ width: `${state.surge}%` }} /></i></div></div>
            <div className="monsoon-input-bar"><div className="monsoon-keyboard"><span><kbd>W A S D</kbd> steer</span><span><kbd>SPACE</kbd> surge</span><span><kbd>P</kbd> pause</span></div><div className="monsoon-touch"><div className="monsoon-dpad" role="group" aria-label="Boat steering controls">{directionButtons.map(({ direction, Icon }) => <button key={direction} type="button" className={`monsoon-steer monsoon-steer-${direction}`} aria-label={`Steer ${direction}`} disabled={!playing}
              onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); move(direction, true) }} onPointerUp={() => move(direction, false)} onPointerCancel={() => move(direction, false)} onLostPointerCapture={() => move(direction, false)} onBlur={() => move(direction, false)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); move(direction, true) } }} onKeyUp={(event) => { if (event.key === 'Enter' || event.key === ' ') move(direction, false) }}><Icon size={15} /></button>)}</div><button type="button" className="monsoon-surge-button" disabled={!playing || state.surge < 100} onClick={() => { command('surge'); containerRef.current?.focus({ preventScroll: true }) }}><Zap size={17} /><span>SURGE</span></button></div></div>
          </section>
        </div>

        <section className="monsoon-guide" aria-label="How to play"><article><span>01 / COLLECT</span><h2>Every letter matters.</h2><p>Find the glowing amber parcels. Bring at least three to each village.</p></article><article><span>02 / NAVIGATE</span><h2>Read the current.</h2><p>Steer clear of rocks and driftwood. Each crossing brings a wilder river.</p></article><article><span>03 / KEEP GOING</span><h2>A little burst of courage.</h2><p>Surge through danger with Space. Breathe, recharge, and carry on.</p></article><Link to="/games/monsoon-post" className="monsoon-game-info">THE STORY<br />BEHIND THE JOURNEY <ArrowUpRight size={23} /></Link></section>
        <footer className="monsoon-footer"><span>SMALL GAMES. LONG-LASTING FEELINGS.</span><span>MONSOON POST <span>©</span> PLA ORI GAMING</span></footer>
      </div>
    </main>
  )
}

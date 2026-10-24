import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Phaser from 'phaser'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight, Crosshair, Expand, Heart, Pause, Play, Radio, RotateCcw, Shield, Skull, Trophy, Volume2, VolumeX, X } from 'lucide-react'
import SurvivalScene, { SURVIVOR_COMMAND, SURVIVOR_SOUND, SURVIVOR_STATE } from './survival/SurvivalScene'
import { createSurvivorAudio } from './survival/audio'
import { readSurvivorSave, saveSurvivorResult, saveSurvivorSettings } from './survival/storage'
import cover from './survival/survivor-cover.svg'
import './SurvivalGame.css'

const initialState = { phase: 'ready', health: 100, maxHealth: 100, elapsed: 0, kills: 0, score: 0, wave: 1, enemyCount: 0, healthPickupCount: 0, invulnerable: false }
const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const formatScore = (score) => String(score).padStart(5, '0')
const directions = [
  { name: 'up', x: 0, y: -1, Icon: ArrowUp },
  { name: 'left', x: -1, y: 0, Icon: ArrowLeft },
  { name: 'down', x: 0, y: 1, Icon: ArrowDown },
  { name: 'right', x: 1, y: 0, Icon: ArrowRight },
]

function DirectionPad({ active, onMove }) {
  const held = useRef(new Map())
  const [pressed, setPressed] = useState([])
  const update = (key, direction) => {
    if (direction) held.current.set(key, direction)
    else held.current.delete(key)
    const values = [...held.current.values()]
    onMove(values.reduce((sum, value) => sum + value.x, 0), values.reduce((sum, value) => sum + value.y, 0))
    setPressed(values.map((value) => value.name))
  }
  return <div className="survivor-direction-pad" role="group" aria-label="Touch movement controls">
    <Crosshair className="survivor-pad-center" size={15} aria-hidden="true" />
    {directions.map(({ Icon, ...direction }) => <button key={direction.name} type="button" className={`survivor-pad-${direction.name} ${pressed.includes(direction.name) ? 'is-held' : ''}`} disabled={!active} aria-label={`Move ${direction.name}`}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); update(event.pointerId, direction) }}
      onPointerUp={(event) => update(event.pointerId)} onPointerCancel={(event) => update(event.pointerId)} onLostPointerCapture={(event) => update(event.pointerId)}
      onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); update(`key-${direction.name}`, direction) } }}
      onKeyUp={(event) => { if (event.key === ' ' || event.key === 'Enter') update(`key-${direction.name}`) }}
      onBlur={() => update(`key-${direction.name}`)}><Icon size={23} /></button>)}
  </div>
}

export default function SurvivalGame() {
  const containerRef = useRef(null)
  const frameRef = useRef(null)
  const gameRef = useRef(null)
  const audioRef = useRef(null)
  const phaseRef = useRef('ready')
  const [state, setState] = useState(initialState)
  const [save, setSave] = useState(readSurvivorSave)
  const saveRef = useRef(save)
  const [booted, setBooted] = useState(false)
  const [error, setError] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let game
    let observer
    let resizeFrame
    let disposed = false
    let recorded = false
    const audio = createSurvivorAudio()
    audio.setMuted(saveRef.current.muted)
    audioRef.current = audio
    const onState = (next) => {
      if (disposed) return
      const previousPhase = phaseRef.current
      if (next.phase === 'playing' && previousPhase === 'gameover') recorded = false
      phaseRef.current = next.phase
      audio.setMuted(saveRef.current.muted || next.phase === 'paused')
      if (next.phase === 'playing' && ['paused', 'gameover'].includes(previousPhase)) void audio.unlock()
      if (next.phase === 'gameover' && !recorded) {
        recorded = true
        const stored = saveSurvivorResult(next)
        const current = saveRef.current
        const records = { ...stored, muted: current.muted,
          bestScore: Math.max(current.bestScore, stored.bestScore),
          longestSurvival: Math.max(current.longestSurvival, stored.longestSurvival),
          bestKills: Math.max(current.bestKills, stored.bestKills),
          runs: Math.min(Number.MAX_SAFE_INTEGER, Math.max(current.runs + 1, stored.runs)),
        }
        saveRef.current = records
        setSave(records)
      }
      setState(next)
      setBooted(true)
    }
    const resize = () => {
      window.cancelAnimationFrame(resizeFrame)
      resizeFrame = window.requestAnimationFrame(() => {
        const parent = containerRef.current
        if (!disposed && game?.isBooted && parent) {
          const width = Math.max(1, Math.floor(parent.clientWidth))
          const height = Math.max(1, Math.floor(parent.clientHeight))
          if (game.scale.width !== width || game.scale.height !== height) game.scale.resize(width, height)
        }
      })
    }
    // StrictMode cancels its trial setup before a canvas or animation loop starts.
    const bootFrame = window.requestAnimationFrame(() => {
      const parent = containerRef.current
      if (disposed || !parent) return
      try {
        game = new Phaser.Game({
          type: Phaser.AUTO, parent,
          width: parent.clientWidth || 960, height: parent.clientHeight || 540,
          backgroundColor: '#10211e', input: { keyboard: { target: parent } },
          scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
          render: { antialias: true, roundPixels: true }, scene: SurvivalScene,
          callbacks: { preBoot: (instance) => {
            instance.registry.set('survivor:reducedMotion', window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true)
            instance.events.on(SURVIVOR_STATE, onState)
            instance.events.on(SURVIVOR_SOUND, ({ cue }) => audio.play(cue))
          } },
        })
        gameRef.current = game
        if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(resize); observer.observe(parent) }
      } catch {
        if (!disposed) setError('The forest could not load. Reload the page to try again.')
      }
    })
    const pause = () => gameRef.current?.events.emit(SURVIVOR_COMMAND, { type: 'pause' })
    const onVisibility = () => { if (document.hidden) pause() }
    const onFullscreen = () => { if (!disposed) setFullscreen(document.fullscreenElement === frameRef.current); resize() }
    window.addEventListener('blur', pause)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      disposed = true
      window.cancelAnimationFrame(bootFrame)
      window.cancelAnimationFrame(resizeFrame)
      observer?.disconnect()
      window.removeEventListener('blur', pause)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreen)
      audio.destroy()
      audioRef.current = null
      gameRef.current = null
      if (game) { game.events.off(SURVIVOR_STATE, onState); game.events.removeAllListeners(SURVIVOR_SOUND); game.destroy(true) }
    }
  }, [])

  const command = (type, extra = {}) => gameRef.current?.events.emit(SURVIVOR_COMMAND, { type, ...extra })
  const playCommand = (type) => {
    command(type)
    void audioRef.current?.unlock()
    containerRef.current?.focus({ preventScroll: true })
    if (['start', 'restart', 'resume'].includes(type) && !document.fullscreenElement) {
      frameRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }
  const toggleSound = () => {
    const muted = !saveRef.current.muted
    saveSurvivorSettings({ muted })
    const next = { ...saveRef.current, muted }
    saveRef.current = next
    setSave(next)
    audioRef.current?.setMuted(muted || phaseRef.current === 'paused')
    if (!muted) void audioRef.current?.unlock()
    containerRef.current?.focus({ preventScroll: true })
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (frameRef.current?.requestFullscreen) await frameRef.current.requestFullscreen()
      else setNotice('Fullscreen is unavailable in this browser. Rotate your device for a wider view.')
    } catch { setNotice('Fullscreen is unavailable in this browser. You can keep playing here.') }
    containerRef.current?.focus({ preventScroll: true })
  }
  const playing = state.phase === 'playing'
  const paused = state.phase === 'paused'
  const gameover = state.phase === 'gameover'

  return <main className="survivor-page">
    <header className="survivor-nav"><Link to="/games/last-survivor"><ArrowLeft size={15} /> GAME DETAILS</Link><Link to="/" className="survivor-brand"><Radio size={20} /> PLA ORI <span>GAMING</span></Link><span className="survivor-nav-label">ORIGINALS / 01</span></header>
    <div className="survivor-heading"><div><p className="survivor-eyebrow">THE NIGHT IS LONG. KEEP MOVING.</p><h1>LAST <span>SURVIVOR</span><i>™</i></h1></div><div className="survivor-personal-best"><Trophy size={16} /><div><span>PERSONAL BEST</span><strong>{formatScore(save.bestScore)}</strong></div><div><span>LONGEST RUN</span><strong>{formatTime(save.longestSurvival)}</strong></div></div></div>
    <section className={`survivor-frame survivor-phase-${state.phase} ${state.invulnerable ? 'survivor-taking-hit' : ''}`} ref={frameRef} aria-label="Last Survivor game">
      <div className="survivor-hud">
        <div className={`survivor-health ${state.health <= 25 ? 'is-low' : ''}`}><div><span><Heart size={12} /> VITALS</span><strong>{state.health}<small> / 100</small></strong></div><div className="survivor-health-track" role="progressbar" aria-label="Player health" aria-valuenow={state.health} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${state.health}%` }} /></div></div>
        <div className="survivor-clock"><span>SURVIVAL TIME</span><strong>{formatTime(state.elapsed)}</strong></div>
        <div className="survivor-stat"><span>KILLS</span><strong>{String(state.kills).padStart(2, '0')}</strong></div><div className="survivor-stat survivor-score"><span>SCORE</span><strong>{formatScore(state.score)}</strong></div>
        <div className="survivor-tools"><button type="button" aria-label={save.muted ? 'Enable sound' : 'Mute sound'} onClick={toggleSound}>{save.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button><button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>{fullscreen ? <X size={18} /> : <Expand size={17} />}</button><button type="button" className="survivor-pause" disabled={!playing && !paused} aria-label={paused ? 'Resume Last Survivor' : 'Pause Last Survivor'} onClick={() => playCommand(paused ? 'resume' : 'pause')}>{paused ? <Play size={17} /> : <Pause size={17} />}</button></div>
      </div>
      <div className="survivor-viewport">
        <div ref={containerRef} className="survivor-canvas" tabIndex={0} role="group" aria-label="Survival game world. Move with WASD or arrow keys. Shooting is automatic. Escape pauses." onBlur={() => command('release')} />
        {playing && <><div className="survivor-field-label"><span /> RELAY 07 <i>/</i> THREAT {String(state.wave).padStart(2, '0')}</div><div className="survivor-field-status"><Crosshair size={12} /> AUTO-FIRE ACTIVE {state.healthPickupCount > 0 && <span><Heart size={11} /> MEDKITS AVAILABLE</span>}</div></>}
        {state.phase === 'ready' && !error && <div className="survivor-start" style={{ backgroundImage: `linear-gradient(90deg, rgba(4,15,15,.94), rgba(4,15,15,.64) 47%, rgba(4,15,15,.03)), url(${cover})` }}>
          <div className="survivor-start-copy"><p className="survivor-eyebrow"><span /> SIGNAL LOST · SECTOR 07</p><h2>ONE RANGER.<br />NO BACKUP.</h2><p>The forest has changed. Hold your ground,<br className="survivor-desktop-break" /> outlast the swarm, and make every second count.</p><button type="button" className="survivor-primary" disabled={!booted} onClick={() => playCommand('start')}><Play size={16} />{booted ? 'Play Last Survivor' : 'Preparing the forest…'}<ChevronRight size={17} /></button><div className="survivor-start-controls"><span><kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> Move</span><span><Crosshair size={13} /> Aim & fire automatically</span><span><kbd>ESC</kbd> Pause · Touch controls below</span></div></div><span className="survivor-cover-note">SURVIVE AS LONG AS YOU CAN</span>
        </div>}
        {(paused || gameover || error) && <div className="survivor-overlay"><div className="survivor-overlay-card"><div className="survivor-overlay-icon">{gameover ? <Skull size={29} /> : <Shield size={29} />}</div><p className="survivor-eyebrow">{error ? 'SIGNAL INTERRUPTED' : gameover ? 'END OF TRANSMISSION' : 'TAKE A BREATH'}</p><h2>{error ? 'Unable to enter.' : gameover ? 'You held the line.' : 'The forest can wait.'}</h2><p>{error || (gameover ? 'Every run leaves a mark. Find your next opening.' : 'Your run is paused. Ready when you are.')}</p>{gameover && <><div className="survivor-results"><div><span>SCORE</span><strong>{formatScore(state.score)}</strong></div><div><span>KILLS</span><strong>{state.kills}</strong></div><div><span>SURVIVED</span><strong>{formatTime(state.elapsed)}</strong></div></div><p className="survivor-run-best"><Trophy size={13} /> BEST SCORE {formatScore(save.bestScore)} <span>·</span> LONGEST {formatTime(save.longestSurvival)}</p></>}{!error && <button type="button" className="survivor-primary" onClick={() => playCommand(gameover ? 'restart' : 'resume')}>{gameover ? <RotateCcw size={17} /> : <Play size={17} />}{gameover ? 'Play again' : 'Resume run'}<ChevronRight size={17} /></button>}<Link to="/games" className="survivor-return">Return to games <ArrowRight size={13} /></Link></div></div>}
      </div>
      <div className="survivor-control-deck"><div className="survivor-control-guide"><span className="survivor-eyebrow">STAY MOBILE. STAY ALIVE.</span><p><kbd>W A S D</kbd> or arrow keys to move</p><p><kbd>ESC</kbd> pause <span>·</span> <kbd>R</kbd> restart after a run</p><small><Crosshair size={12} /> Your weapon handles the aiming.</small></div><DirectionPad key={state.phase} active={playing} onMove={(x, y) => command('move', { x, y })} /><button className="survivor-touch-pause" type="button" disabled={!playing && !paused} onClick={() => playCommand(paused ? 'resume' : 'pause')}>{paused ? <Play size={19} /> : <Pause size={19} />}<span>{paused ? 'RESUME' : 'PAUSE'}</span></button></div>
    </section>
    <div className="survivor-field-notes"><div><i className="survivor-enemy-dot crawler" /><span>CRAWLER</span><small>Relentless pursuit</small></div><div><i className="survivor-enemy-dot runner" /><span>RUNNER</span><small>Fast & fragile</small></div><div><i className="survivor-enemy-dot brute" /><span>BRUTE</span><small>Heavy & resilient</small></div><div className="survivor-medkit-note"><Heart size={13} /><span>MEDKITS</span><small>Recover up to 25 HP</small></div></div>
    <footer className="survivor-footer"><span>PLA ORI GAMING <i>/</i> LAST SURVIVOR</span><p role="status">{notice || 'Your best runs are saved on this device.'}</p><Link to="/games">EXPLORE GAMES <ArrowRight size={12} /></Link></footer>
  </main>
}

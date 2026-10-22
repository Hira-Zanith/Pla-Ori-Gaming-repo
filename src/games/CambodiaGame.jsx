import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, Heart, Pause, Play, RotateCcw, Sparkles, Zap } from 'lucide-react'
import Phaser from 'phaser'
import AngkorScene, { ANGKOR_COMMAND, ANGKOR_STATE } from './cambodia/AngkorScene'
import './CambodiaGame.css'

const initialState = {
  phase: 'ready',
  health: 3,
  carry: 0,
  lit: 0,
  remaining: 90,
  dashReady: true,
  message: 'Collect four fireflies, then walk to an unlit lantern.',
}

const directions = [
  { direction: 'up', Icon: ArrowUp },
  { direction: 'left', Icon: ArrowLeft },
  { direction: 'down', Icon: ArrowDown },
  { direction: 'right', Icon: ArrowRight },
]

export default function CambodiaGame() {
  const containerRef = useRef(null)
  const gameRef = useRef(null)
  const [state, setState] = useState(initialState)
  const [error, setError] = useState(null)

  useEffect(() => {
    let game
    let disposed = false
    // Defer boot so StrictMode can cancel its first setup before a canvas exists.
    const frame = window.requestAnimationFrame(() => {
      if (disposed || !containerRef.current) return
      try {
        game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: containerRef.current,
          width: 960,
          height: 600,
          backgroundColor: '#102e2d',
          physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
          scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
          render: { antialias: true, roundPixels: true },
          scene: AngkorScene,
          callbacks: {
            preBoot: (instance) => {
              instance.events.on(ANGKOR_STATE, (nextState) => {
                if (!disposed) setState(nextState)
              })
            },
          },
        })
        gameRef.current = game
      } catch (cause) {
        console.error('Unable to start Angkor Lanterns', cause)
        if (!disposed) setError('The game could not start. Please reload this page and try again.')
      }
    })

    const pauseWhenAway = () => {
      gameRef.current?.events.emit(ANGKOR_COMMAND, { type: 'pause' })
    }
    const onVisibilityChange = () => {
      if (document.hidden) pauseWhenAway()
    }
    window.addEventListener('blur', pauseWhenAway)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      window.removeEventListener('blur', pauseWhenAway)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      gameRef.current = null
      if (game) {
        game.events.removeAllListeners(ANGKOR_STATE)
        game.destroy(true)
      }
    }
  }, [])

  const command = (type, extra = {}) => {
    gameRef.current?.events.emit(ANGKOR_COMMAND, { type, ...extra })
  }

  const playCommand = (type) => {
    command(type)
    containerRef.current?.focus({ preventScroll: true })
  }

  const move = (direction, isDown) => command('move', { direction, isDown })
  const isPlaying = state.phase === 'playing'
  const showOverlay = !isPlaying
  const overlay = {
    ready: { eyebrow: 'A LITTLE ADVENTURE IN CAMBODIA', title: 'ពន្លឺអង្គរ', subtitle: 'Keep the garden glowing.', body: 'Gather fireflies, light three lanterns, and guide the garden through the night. A fictional adventure inspired by Cambodia.', action: 'ចាប់ផ្ដើមលេង · Begin adventure', command: 'start' },
    paused: { eyebrow: 'TAKE A BREATH', title: 'ផ្អាកការលេង', subtitle: 'The garden can wait.', body: 'Your time and movement are paused. Come back when you are ready.', action: 'បន្តលេង · Resume', command: 'resume' },
    won: { eyebrow: 'ALL THREE LANTERNS ARE LIT', title: 'ពន្លឺបានត្រឡប់មកវិញ', subtitle: 'You brought back the light.', body: `You lit the garden with ${state.remaining} seconds to spare. Another evening, another adventure?`, action: 'លេងម្ដងទៀត · Play again', command: 'restart' },
    lost: { eyebrow: 'EVERY NIGHT HAS A NEW BEGINNING', title: 'សាកល្បងម្ដងទៀត', subtitle: 'A little light goes a long way.', body: `You lit ${state.lit} of 3 lanterns. Collect four fireflies at a time, and use your dash to slip past the shadows.`, action: 'ព្យាយាមម្ដងទៀត · Try again', command: 'restart' },
  }[state.phase]

  return (
    <main className="angkor-page">
      <div className="angkor-shell">
        <header className="angkor-topbar">
          <Link to="/games" className="angkor-back"><ArrowLeft size={16} /> All games</Link>
          <span className="angkor-studio"><span /> PLA ORI ORIGINAL</span>
          <span className="angkor-prototype">PLAYABLE PROTOTYPE</span>
        </header>

        <section className="angkor-heading">
          <div>
            <p className="angkor-eyebrow">CAMBODIA · AN EVENING IN THE TEMPLE GARDEN</p>
            <h1>ANGKOR <span>LANTERNS</span><span className="angkor-khmer" lang="km">ពន្លឺអង្គរ</span></h1>
            <p className="angkor-intro" lang="km">ប្រមូលអំពិលអំពែក បំភ្លឺចង្កៀង និងនាំពន្លឺត្រឡប់មកសួនប្រាសាទ។</p>
          </div>
          <div className="angkor-edition"><Sparkles size={22} /><span>A SMALL WORLD.<br /><strong>A LITTLE WONDER.</strong></span></div>
        </section>

        <section className="angkor-game-panel" aria-label="Angkor Lanterns game">
          <div className="angkor-hud">
            <div className="angkor-health" aria-label={`${state.health} of 3 hearts`}>
              {[0, 1, 2].map((heart) => <Heart key={heart} size={20} className={heart < state.health ? 'is-full' : ''} />)}
            </div>
            <div className="angkor-stat"><Sparkles size={16} /><span>FIREFLIES <strong>{state.carry}<small>/4</small></strong></span></div>
            <div className="angkor-stat"><Flag size={16} /><span>LANTERNS <strong>{state.lit}<small>/3</small></strong></span></div>
            <div className={`angkor-clock ${state.remaining <= 20 ? 'is-urgent' : ''}`} aria-label={`${state.remaining} seconds remaining`}>
              <span>UNTIL NIGHTFALL</span><strong>{Math.floor(state.remaining / 60)}:{String(state.remaining % 60).padStart(2, '0')}</strong>
            </div>
            <button className="angkor-pause" type="button" onClick={() => playCommand(isPlaying ? 'pause' : 'resume')} disabled={!['playing', 'paused'].includes(state.phase)} aria-label={isPlaying ? 'Pause game' : 'Resume game'}>
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
          </div>

          <div className="angkor-stage">
            <div ref={containerRef} className="angkor-canvas" tabIndex={0} role="group" aria-label="Game field. Move with WASD or arrow keys. Space to dash. P to pause." />
            {(showOverlay || error) && (
              <div className={`angkor-overlay ${state.phase === 'ready' ? 'is-welcome' : ''}`}>
                <div className="angkor-overlay-card">
                  <span className="angkor-overlay-mark"><Sparkles size={28} /></span>
                  <p className="angkor-eyebrow">{error ? 'UNABLE TO START' : overlay?.eyebrow}</p>
                  <h2 lang="km">{error ? 'សូមសាកល្បងម្ដងទៀត' : overlay?.title}</h2>
                  <h3>{error ? 'The garden is taking a moment.' : overlay?.subtitle}</h3>
                  <p className="angkor-overlay-copy">{error || overlay?.body}</p>
                  {error ? <Link className="angkor-primary" to="/games">Back to games <ArrowRight size={16} /></Link> : (
                    <button type="button" className="angkor-primary" onClick={() => playCommand(overlay.command)}>
                      {['won', 'lost'].includes(state.phase) ? <RotateCcw size={17} /> : <Play size={17} />} {overlay?.action}
                    </button>
                  )}
                  {state.phase === 'ready' && <span className="angkor-overlay-note">4 fireflies = 1 lantern · 3 lanterns = a brighter night</span>}
                </div>
              </div>
            )}
          </div>

          <div className="angkor-game-footer">
            <p aria-live="polite"><span />{state.message}</p>
            <span><Zap size={13} />{state.dashReady ? 'DASH READY' : 'DASH RECHARGING'}</span>
          </div>
        </section>

        <section className="angkor-controls" aria-label="Game controls">
          <div className="angkor-keyboard-help">
            <div><span className="angkor-key">W A S D</span><span>or arrows to move</span></div>
            <div><span className="angkor-key">SPACE</span><span>dash through shadows</span></div>
            <div><span className="angkor-key">P</span><span>pause</span><span className="angkor-key">R</span><span>retry after a round</span></div>
          </div>
          <div className="angkor-touch-controls">
            <div className="angkor-dpad" role="group" aria-label="Movement controls">
              {directions.map(({ direction, Icon }) => (
                <button key={direction} type="button" className={`angkor-direction angkor-direction-${direction}`} aria-label={`Move ${direction}`} disabled={!isPlaying}
                  onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); move(direction, true) }}
                  onPointerUp={() => move(direction, false)} onPointerCancel={() => move(direction, false)} onLostPointerCapture={() => move(direction, false)}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); move(direction, true) } }}
                  onKeyUp={(event) => { if (event.key === 'Enter' || event.key === ' ') move(direction, false) }}
                  onBlur={() => move(direction, false)}>
                  <Icon size={20} />
                </button>
              ))}
            </div>
            <button className="angkor-dash" type="button" disabled={!isPlaying || !state.dashReady} onClick={() => command('dash')}><Zap size={20} /><span>DASH</span></button>
          </div>
        </section>

        <section className="angkor-how-to" aria-label="How to play">
          <article><span>01</span><div><h2 lang="km">ប្រមូលពន្លឺ</h2><p>Find the mint fireflies. Your pouch holds four.</p></div></article>
          <article><span>02</span><div><h2 lang="km">បំភ្លឺចង្កៀង</h2><p>Walk close to an unlit lantern with a full pouch.</p></div></article>
          <article><span>03</span><div><h2 lang="km">រក្សាពន្លឺឱ្យភ្លឺ</h2><p>Light all three before 90 seconds run out. Avoid the purple shadows.</p></div></article>
        </section>
        <footer className="angkor-bottom"><span>MADE OF CURIOSITY & A LITTLE CAMBODIAN MAGIC.</span><Link to="/games/angkor-lanterns">About this game <ArrowRight size={13} /></Link></footer>
      </div>
    </main>
  )
}

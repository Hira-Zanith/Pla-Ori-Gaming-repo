import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Phaser from 'phaser'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Check, ChevronRight, Compass, Home, Leaf, MapPin, Package, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import VillageScene, { VILLAGE_COMMAND, VILLAGE_INTERACT, VILLAGE_PAUSE, VILLAGE_STATE } from './khmer-village/VillageScene'
import { INTERACTIONS } from './khmer-village/map'
import { applyAction, CHAPTERS, createProgress, getChapterSummary, getObjective, ITEMS, JOURNAL } from './khmer-village/progress'
import ChapterActivities from './khmer-village/ChapterActivities'
import Collection from './khmer-village/Collection'
import { getDialogue } from './khmer-village/dialogue'
import { readProgress, resetProgress, writeProgress } from './khmer-village/storage'
import { createVillageAudio } from './khmer-village/audio'
import './KhmerVillage.css'

const directions = [{ id: 'up', x: 0, y: -1, Icon: ArrowUp }, { id: 'left', x: -1, y: 0, Icon: ArrowLeft }, { id: 'down', x: 0, y: 1, Icon: ArrowDown }, { id: 'right', x: 1, y: 0, Icon: ArrowRight }]
const scarfPlaces = [2, 5, 1]

function MovementPad({ enabled, onMove }) {
  const held = useRef(new Map())
  const [pressed, setPressed] = useState([])
  const update = (key, direction) => {
    if (direction) held.current.set(key, direction)
    else held.current.delete(key)
    const values = [...held.current.values()]
    onMove(values.reduce((sum, item) => sum + item.x, 0), values.reduce((sum, item) => sum + item.y, 0))
    setPressed(values.map((item) => item.id))
  }
  return <div className="village-pad" role="group" aria-label="បញ្ជាចលនា">
    <Compass size={18} className="village-pad-center" aria-hidden="true" />
    {directions.map(({ Icon, ...direction }) => <button key={direction.id} className={`village-direction-${direction.id} ${pressed.includes(direction.id) ? 'held' : ''}`} disabled={!enabled} aria-label={`Move ${direction.id}`} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); update(event.pointerId, direction) }} onPointerUp={(event) => update(event.pointerId)} onPointerCancel={(event) => update(event.pointerId)} onLostPointerCapture={(event) => update(event.pointerId)} onKeyDown={(event) => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); update(direction.id, direction) } }} onKeyUp={(event) => { if (['Enter', ' '].includes(event.key)) update(direction.id) }} onBlur={() => update(direction.id)}><Icon size={22} /></button>)}
  </div>
}

function Modal({ title, label, children, onClose, onPause, onKeyDown, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    ref.current?.querySelector('button, a, [tabindex="0"]')?.focus()
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }) }
  }, [])
  return <div className="village-modal-backdrop"><section ref={ref} role="dialog" aria-modal="true" aria-label={title} className={`village-modal ${wide ? 'is-wide' : ''}`} onKeyDown={(event) => {
    if (event.key === 'Escape' && onClose) { event.preventDefault(); if (!event.repeat) onClose(); return }
    if (event.key === 'Tab') {
      const items = [...ref.current.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')]
      const first = items[0]; const last = items.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    onKeyDown?.(event)
  }}>
    <div className="village-modal-top"><span>{label || 'ភូមិស្រមៃ · PLA ORI GAMING'}</span><div className="village-modal-tools">{onPause && <button className="village-icon-button" onClick={onPause} aria-label="ផ្អាកសកម្មភាព"><Pause size={18} /></button>}{onClose && <button className="village-icon-button" onClick={onClose} aria-label="បិទ"><X size={20} /></button>}</div></div>
    <h2>{title}</h2>{children}
  </section></div>
}

function LearningActivity({ kind, onComplete, onClose }) {
  const firstSeat = useRef(null)
  const nextButton = useRef(null)
  const hideButton = useRef(null)
  const [feedback, setFeedback] = useState('')
  const [round, setRound] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [correct, setCorrect] = useState(false)
  useEffect(() => {
    if (correct) nextButton.current?.focus()
    else if (hidden) firstSeat.current?.focus()
    else if (kind === 'scarf') hideButton.current?.focus()
  }, [correct, hidden, round, kind])
  const choosePlace = (index) => {
    if (!hidden || correct) return
    if (index === scarfPlaces[round]) { setCorrect(true); setFeedback('ត្រឹមត្រូវ! អ្នកបានចងចាំកន្លែងកន្សែង។') }
    else { setFeedback('មិនមែនកន្លែងនេះទេ។ សាកម្តងទៀតបាន ដោយគ្មានការកាត់ពិន្ទុ។') }
  }
  const nextRound = () => {
    if (round === 2) { onComplete('scarf'); return }
    setRound(round + 1); setHidden(false); setCorrect(false); setFeedback('')
  }
  if (kind === 'scarf') return <Modal title="ចាំកន្លែងកន្សែង" label={`សកម្មភាពសង្កេត · ជុំទី ${round + 1} / 3`} onClose={onClose} onKeyDown={(event) => { if (/^[1-6]$/.test(event.key)) { event.preventDefault(); choosePlace(Number(event.key) - 1) } }}>
    <p className="village-activity-note">នេះជាសកម្មភាពសិក្សាសាមញ្ញដែលយកគំនិតពីល្បែងលាក់កន្សែង មិនមែនជាការលេងតាមច្បាប់ពេញលេញទេ។</p>
    <p>{hidden ? 'តើកន្សែងស្ថិតនៅក្រោយអ្នកអង្គុយលេខប៉ុន្មាន?' : 'មើលទីតាំងកន្សែង។ ពេលចងចាំរួច សូមចុច «លាក់កន្សែង»។ មិនមានការរាប់ថយក្រោយទេ។'}</p>
    <div className="village-scarf-circle" role="group" aria-label="អ្នកអង្គុយប្រាំមួយនាក់">{Array.from({ length: 6 }, (_, index) => <button ref={index === 0 ? firstSeat : null} key={index} className={`village-seat seat-${index} ${correct && index === scarfPlaces[round] ? 'is-correct' : ''}`} disabled={!hidden || correct} aria-label={`កន្លែងលេខ ${index + 1}`} onClick={() => choosePlace(index)}><span className="village-person" aria-hidden="true" /><b>{index + 1}</b>{(!hidden || correct) && index === scarfPlaces[round] && <span className="village-scarf" aria-label="កន្សែង" />}</button>)}<span className="village-circle-label">មើល<br />ចងចាំ<br />ជ្រើសរើស</span></div>
    <p className="village-feedback" role="status">{feedback || (hidden ? 'ចុចកន្លែង ឬប្រើគ្រាប់ចុច 1–6។' : 'កន្សែងជាក្រណាត់មានឆ្នូតពណ៌មាស។')}</p>
    {!hidden && <button ref={hideButton} className="village-primary" onClick={() => setHidden(true)}>លាក់កន្សែង <ChevronRight size={17} /></button>}
    {correct && <button ref={nextButton} className="village-primary" onClick={nextRound}>{round === 2 ? 'ចូលរួមពិធីជាមួយអ្នកភូមិ' : 'ទៅជុំបន្ទាប់'} <ChevronRight size={17} /></button>}
    {hidden && !correct && <button className="village-text-button" onClick={() => { setHidden(false); setFeedback('') }}>មើលទីតាំងម្តងទៀត</button>}
  </Modal>
  const greeting = kind === 'greeting'
  const choices = greeting ? ['ជម្រាបសួរលោកតា! ខ្ញុំសូមសំពះ។', 'ខ្ញុំប្រញាប់! ខ្ញុំមិនចង់ស្តាប់ទេ។'] : ['ក្រមា ជាក្រណាត់ប្រើបានច្រើនរបៀប; សំពត់ ជាសម្លៀកបំពាក់សម្រាប់ផ្នែកខាងក្រោម។', 'ក្រមា និងសំពត់ ជាឈ្មោះដូចគ្នាសម្រាប់មួក។']
  return <Modal title={greeting ? 'ជ្រើសរើសការស្វាគមន៍' : 'ផ្គូផ្គងក្រមា និងសំពត់'} label="សាកល្បងចំណេះដឹង · អាចសាកឡើងវិញបាន" onClose={onClose}>
    <p>{greeting ? 'អ្នកបានជួបលោកតានៅមុខផ្ទះ។ តើអ្នកនឹងស្វាគមន៍គាត់យ៉ាងដូចម្តេច?' : 'គិតពីក្រណាត់ទាំងពីរដែលអ្នកបានមើលនៅតូប។ តើការពណ៌នាណាត្រឹមត្រូវ?'}</p>
    <div className="village-choices">{choices.map((choice, index) => <button key={choice} disabled={correct} onClick={() => { setCorrect(index === 0); setFeedback(index === 0 ? 'ត្រឹមត្រូវ! អរគុណដែលបានស្តាប់ដោយយកចិត្តទុកដាក់។' : 'សូមគិតម្តងទៀត។ យើងអាចរៀនដោយសាកល្បងបាន។') }}><span>{index + 1}</span>{choice}</button>)}</div>
    <p role="status" className="village-feedback">{feedback}</p>{correct && <button ref={nextButton} className="village-primary" onClick={() => onComplete(kind)}>បន្តដំណើរ <ChevronRight size={17} /></button>}
  </Modal>
}

export default function KhmerVillage() {
  const [progress, setProgress] = useState(() => readProgress() || createProgress())
  const progressRef = useRef(progress)
  const positionRef = useRef(progress.position)
  const [mode, setMode] = useState('ready')
  const modeRef = useRef('ready')
  const resumeMode = useRef('playing')
  const [dialogue, setDialogue] = useState(null)
  const [page, setPage] = useState(0)
  const [activity, setActivity] = useState(null)
  const [endingChapter, setEndingChapter] = useState(1)
  const [location, setLocation] = useState({ nearby: null, zone: 'ផ្លូវភូមិ' })
  const nearbyRef = useRef(null)
  const [booted, setBooted] = useState(false)
  const [error, setError] = useState('')
  const [saveFailed, setSaveFailed] = useState(false)
  const canvasRef = useRef(null)
  const frameRef = useRef(null)
  const gameRef = useRef(null)
  const audioRef = useRef(null)
  const previousResetMode = useRef('ready')
  const focusFrame = useRef(null)

  const command = useCallback((type, fields = {}) => gameRef.current?.events.emit(VILLAGE_COMMAND, { type, ...fields }), [])
  const transition = useCallback((next) => {
    modeRef.current = next
    setMode(next)
    command('block', { blocked: next !== 'playing' })
    audioRef.current?.setMuted(progressRef.current.muted || ['paused', 'ready', 'reset'].includes(next))
    cancelAnimationFrame(focusFrame.current)
    if (next === 'playing') focusFrame.current = requestAnimationFrame(() => canvasRef.current?.focus({ preventScroll: true }))
  }, [command])
  const persist = useCallback((state) => {
    setSaveFailed(!writeProgress(state))
  }, [])
  const updateProgress = useCallback((action) => {
    const previous = progressRef.current
    const next = applyAction({ ...previous, position: positionRef.current }, action)
    progressRef.current = next
    setProgress(next)
    persist(next)
    command('progress', { ...next, targetId: getObjective(next).targetId })
    if (next.completed.length > previous.completed.length) audioRef.current?.play('complete')
    else if (next.items.length > previous.items.length) audioRef.current?.play('collect')
    return next
  }, [command, persist])
  const interact = useCallback((id) => {
    if (modeRef.current !== 'playing' || !id) return
    const next = getDialogue(progressRef.current, id)
    if (!next) return
    setDialogue(next); setPage(0); transition('dialogue'); audioRef.current?.play('interact')
  }, [transition])
  const pause = useCallback(() => {
    if (['ready', 'paused', 'ending', 'reset'].includes(modeRef.current)) return
    resumeMode.current = modeRef.current
    transition('paused')
    persist({ ...progressRef.current, position: positionRef.current })
  }, [persist, transition])

  useEffect(() => {
    let game
    let observer
    let resizeFrame
    let disposed = false
    let initialized = false
    let lastSavedAt = 0
    const audio = createVillageAudio()
    audioRef.current = audio
    audio.setMuted(true)
    const resize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        if (!disposed && game?.isBooted && canvasRef.current) {
          const width = Math.max(1, canvasRef.current.clientWidth)
          const height = Math.max(1, canvasRef.current.clientHeight)
          if (game.scale.width !== width || game.scale.height !== height) game.scale.resize(width, height)
        }
      })
    }
    const bootFrame = requestAnimationFrame(() => {
      if (disposed || !canvasRef.current) return
      try {
        const parent = canvasRef.current
        game = new Phaser.Game({ type: Phaser.AUTO, parent, width: parent.clientWidth, height: parent.clientHeight, backgroundColor: '#9aaa69', input: { keyboard: { target: parent } }, scale: { mode: Phaser.Scale.RESIZE }, render: { antialias: true, roundPixels: true }, scene: VillageScene,
          callbacks: { preBoot: (instance) => {
            instance.events.on(VILLAGE_STATE, (state) => {
              if (disposed) return
              if (!initialized) {
                initialized = true
                instance.events.emit(VILLAGE_COMMAND, { type: 'load', position: progressRef.current.position })
                instance.events.emit(VILLAGE_COMMAND, { type: 'progress', ...progressRef.current, targetId: getObjective(progressRef.current).targetId })
                setBooted(true)
                return
              }
              positionRef.current = { x: state.x, y: state.y }
              nearbyRef.current = state.nearby
              setLocation((previous) => previous.nearby === state.nearby && previous.zone === state.zone ? previous : { nearby: state.nearby, zone: state.zone })
              if (progressRef.current.started && modeRef.current === 'playing' && performance.now() - lastSavedAt > 2000) {
                lastSavedAt = performance.now()
                persist({ ...progressRef.current, position: positionRef.current })
              }
            })
            instance.events.on(VILLAGE_INTERACT, ({ id }) => interact(id))
            instance.events.on(VILLAGE_PAUSE, () => {
              if (modeRef.current === 'paused') { transition(resumeMode.current); void audio.unlock() }
              else pause()
            })
          } },
        })
        gameRef.current = game
        if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(resize); observer.observe(parent) }
      } catch { setError('មិនអាចបើកភូមិបានទេ។ សូមផ្ទុកទំព័រឡើងវិញ។') }
    })
    const onVisibility = () => { if (document.hidden) pause() }
    window.addEventListener('blur', pause)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      disposed = true
      cancelAnimationFrame(bootFrame); cancelAnimationFrame(resizeFrame); cancelAnimationFrame(focusFrame.current); observer?.disconnect()
      window.removeEventListener('blur', pause); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVisibility)
      if (progressRef.current.started) writeProgress({ ...progressRef.current, position: positionRef.current })
      audio.destroy(); audioRef.current = null; gameRef.current = null
      if (game) { for (const event of [VILLAGE_STATE, VILLAGE_INTERACT, VILLAGE_PAUSE]) game.events.removeAllListeners(event); game.destroy(true) }
    }
  }, [interact, pause, persist, transition])

  const begin = (fresh = false) => {
    setActivity(null)
    if (fresh) {
      resetProgress()
      const next = { ...createProgress(), muted: progressRef.current.muted }
      progressRef.current = next; positionRef.current = next.position; setProgress(next)
      command('load', { position: next.position })
    }
    updateProgress({ type: 'start' }); transition('playing'); void audioRef.current?.unlock()
    frameRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  const requestReset = () => { previousResetMode.current = modeRef.current; transition('reset') }
  const finishDialogue = () => {
    if (page < dialogue.pages.length - 1) { setPage(page + 1); return }
    if (dialogue.activity) { setActivity(dialogue.activity); transition('activity'); return }
    if (dialogue.action) updateProgress(dialogue.action)
    transition('playing')
  }
  const finishActivity = (type, result) => {
    const next = updateProgress({ type, result })
    setActivity(null)
    if (['scarf', 'pottery'].includes(type) && next.completed.includes(type)) {
      setEndingChapter(type === 'scarf' ? 1 : 2)
      transition('ending')
    } else transition('playing')
  }
  const toggleSound = () => {
    const next = updateProgress({ type: 'sound', muted: !progressRef.current.muted })
    audioRef.current?.setMuted(next.muted || ['paused', 'ready', 'reset'].includes(modeRef.current))
    if (!next.muted) void audioRef.current?.unlock()
    if (modeRef.current === 'playing') canvasRef.current?.focus({ preventScroll: true })
  }
  const objective = getObjective(progress)
  const chapterSummary = getChapterSummary(progress)
  const chapterTwoUnlocked = progress.completed.includes('scarf')
  const collectionCount = Object.keys(progress.collection).length
  const nearby = INTERACTIONS.find((item) => item.id === location.nearby)
  const active = mode === 'playing'
  const closeOverlay = () => { setActivity(null); transition('playing') }
  const chooseChapter = (chapter, play = false) => {
    updateProgress({ type: 'chapter', chapter })
    if (play) {
      transition('playing'); void audioRef.current?.unlock()
      frameRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else if (mode === 'playing') canvasRef.current?.focus({ preventScroll: true })
  }

  return <main className="village-page" lang="km">
    <nav className="village-nav"><Link to="/games"><ArrowLeft size={15} /> បណ្ដុំហ្គេម</Link><Link to="/" className="village-brand">PLA ORI <span>GAMING</span></Link><span className="village-edition">រឿងរ៉ាវក្នុងភូមិ / ០១</span></nav>
    <header className="village-heading"><div><p className="village-eyebrow">ដើរលេង · ជួបអ្នកភូមិ · រៀនជាមួយគ្នា</p><h1>ដំណើរផ្សងព្រេង<span>ភូមិខ្មែរ</span></h1><p className="village-english">KHMER VILLAGE ADVENTURE</p></div><div className="village-heading-note"><Leaf size={25} /><p>ព្រឹកថ្មីនៅក្នុងភូមិ<br /><strong>រឿងតូចៗដែលនាំយើងមកជិតគ្នា</strong></p></div></header>
    <div className="village-layout">
      <aside className="village-sidebar">
        <div className="village-section-label"><Compass size={16} /> ជំពូកទី {progress.chapter} <span>{chapterSummary.completed}/{chapterSummary.total}</span></div>
        <h2>{objective.title}</h2><p>{objective.text}</p>
        <ol className="village-quest-list">{chapterSummary.quests.map((quest, index) => <li key={quest.id} className={progress.completed.includes(quest.id) ? 'done' : chapterSummary.completed === index ? 'current' : ''}><span>{progress.completed.includes(quest.id) ? <Check size={13} /> : (progress.chapter - 1) * 4 + index + 1}</span>{quest.title}</li>)}</ol>
        <div className="village-inventory"><h3><Package size={15} /> សម្ភារៈរៀបចំពិធី · ជំពូកទី 1</h3><div>{ITEMS.map((item) => <span key={item.id} className={progress.items.includes(item.id) ? 'collected' : ''}>{progress.items.includes(item.id) ? <Check size={12} /> : <span className="village-item-dot" />}{item.name}</span>)}</div>{progress.delivered && <small>បានប្រគល់ជូនអ្នករៀបចំពិធី</small>}</div>
        <button className="village-journal-button" disabled={!active} onClick={() => transition('collection')}><Package size={18} /><span>ស្នាដៃរបស់អ្នក<small>{collectionCount}/2 ស្នាដៃ · ជំពូកទី 2</small></span><ChevronRight size={17} /></button>
        <button className="village-journal-button" disabled={!active} onClick={() => transition('journal')}><BookOpen size={18} /><span>សៀវភៅចំណេះដឹង<small>{progress.journal.length} កំណត់ត្រា</small></span><ChevronRight size={17} /></button>
        <p className="village-sidebar-tip"><MapPin size={15} /> សម្គាល់ផ្កាយបង្ហាញគោលដៅបន្ទាប់។ ដើរជិត រួចចុច E ឬ Space។</p>
      </aside>
      <section ref={frameRef} className="village-game" aria-label="ហ្គេមភូមិខ្មែរ">
        <div className="village-toolbar"><span><span className="village-live-dot" /> {location.zone || 'ភូមិស្រមៃ'}</span><div><button className="village-icon-button" aria-label={progress.muted ? 'បើកសំឡេង' : 'បិទសំឡេង'} onClick={toggleSound}>{progress.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button><button className="village-icon-button village-toolbar-journal" disabled={!active} aria-label="ស្នាដៃរបស់អ្នក" onClick={() => transition('collection')}><Package size={18} /></button><button className="village-icon-button village-toolbar-journal" disabled={!active} aria-label="សៀវភៅចំណេះដឹង" onClick={() => transition('journal')}><BookOpen size={18} /></button><button className="village-icon-button" disabled={!active} aria-label="ផ្អាកហ្គេម" onClick={pause}><Pause size={18} /></button></div></div>
        <nav className="village-chapters" aria-label="ជ្រើសជំពូក">{CHAPTERS.map((chapter) => {
          const summary = getChapterSummary(progress, chapter.id)
          return <button key={chapter.id} aria-pressed={progress.chapter === chapter.id} disabled={!summary.unlocked || !['playing', 'ready'].includes(mode)} onClick={() => chooseChapter(chapter.id)}><span>ជំពូកទី {chapter.id} · {summary.completed}/{summary.total}</span><strong>{chapter.title}</strong>{!summary.unlocked && <small>បញ្ចប់ជំពូកទី 1 ជាមុន</small>}</button>
        })}</nav>
        <div className="village-mobile-objective"><strong>{chapterSummary.completed}/{chapterSummary.total} · {objective.title}</strong><p>{objective.text}</p><button className="village-text-button" disabled={!active} onClick={() => transition('quests')}>បញ្ជីបេសកកម្ម និងតម្រុយ</button>{progress.chapter === 1 && progress.journal.includes('newyear') && <div>{ITEMS.map((item) => <span key={item.id}>{progress.items.includes(item.id) ? <Check size={11} /> : <Package size={11} />}{item.name}</span>)}</div>}</div>
        <div className="village-viewport"><div ref={canvasRef} className="village-canvas" role="group" tabIndex={0} aria-label="ភូមិ។ ប្រើ WASD ឬព្រួញដើម្បីដើរ និង E ដើម្បីសន្ទនា។" onBlur={() => command('release')} />
          {active && <><div className="village-map-badge"><Leaf size={13} /> ភូមិស្រមៃ <span>·</span> មុនថ្ងៃចូលឆ្នាំ</div>{nearby && <div className="village-nearby"><kbd>E</kbd><span>{nearby.name}</span><span className="village-nearby-space">/ Space</span></div>}</>}
          {mode === 'ready' && <div className="village-welcome"><div><p className="village-eyebrow">សូមស្វាគមន៍មកភូមិរបស់យើង</p><h2>ដំណើរមួយ<br />រឿងរ៉ាវជាច្រើន</h2><p>ជំពូក 2 · បេសកកម្ម 8។ ជួបអ្នកភូមិ រៀបចំពិធី ហើយស្គាល់ជីវិត និងសិប្បកម្ម។</p><div className="village-welcome-actions">{progress.started && <button className="village-primary" disabled={!booted} onClick={() => begin()}><Play size={17} /> បន្តដំណើរ</button>}{chapterTwoUnlocked && progress.chapter === 1 && <button className="village-primary" disabled={!booted} onClick={() => chooseChapter(2, true)}>បន្តជំពូកទី 2 <ArrowRight size={17} /></button>}<button className={progress.started ? 'village-secondary' : 'village-primary'} disabled={!booted || !!error} onClick={() => progress.started ? requestReset() : begin()}><Play size={17} />{!booted ? 'កំពុងរៀបចំភូមិ…' : 'ចាប់ផ្តើមដំណើរ'}</button></div><p className="village-welcome-controls"><kbd>WASD / ↑↓←→</kbd> ដើរ<br /><kbd>E / Space</kbd> សន្ទនា · <kbd>Esc</kbd> ផ្អាក<br />ទូរសព្ទ៖ ប្រើប៊ូតុងខាងក្រោម</p><small>ភូមិបែបស្រមៃសម្រាប់ការសិក្សា។ លេងតាមល្បឿនរបស់អ្នក។</small>{error && <p role="alert">{error}</p>}</div></div>}
        </div>
        <div className="village-controls"><div className="village-key-guide"><span>គ្រប់ជំហានមានរឿងរ៉ាវ</span><p><kbd>W A S D</kbd> ដើរ</p><p><kbd>E</kbd> សន្ទនា <i>·</i> <kbd>Esc</kbd> ផ្អាក</p></div><MovementPad key={mode} enabled={active} onMove={(x, y) => command('move', { x, y })} /><button className="village-interact-button" disabled={!active || !nearby} onClick={() => interact(nearbyRef.current)}><span>E</span>សន្ទនា / មើល</button></div>
      </section>
    </div>
    <footer className="village-footer"><span>PLA ORI ORIGINALS <i>/</i> KHMER VILLAGE</span><p role="status">{saveFailed ? 'មិនអាចរក្សាទុកលើឧបករណ៍នេះបានទេ។ អ្នកនៅតែអាចលេងបាន។' : 'ដំណើររបស់អ្នកត្រូវបានរក្សាទុកដោយស្វ័យប្រវត្តិលើឧបករណ៍នេះ។'}</p><Link to="/games/khmer-village">អំពីហ្គេម <ArrowRight size={13} /></Link></footer>
    {mode === 'dialogue' && dialogue && <Modal title={dialogue.speaker} label={`សន្ទនា · ${page + 1} / ${dialogue.pages.length}`} onClose={closeOverlay}><div className="village-dialogue-avatar" aria-hidden="true"><Leaf size={27} /></div><p className="village-dialogue-text">{dialogue.pages[page]}</p><button className="village-primary" onClick={finishDialogue}>{page < dialogue.pages.length - 1 ? 'បន្ទាប់' : dialogue.activity ? 'សាកល្បងទាំងអស់គ្នា' : 'យល់ហើយ'} <ChevronRight size={17} /></button><p className="village-dialogue-hint">អានតាមល្បឿនរបស់អ្នក។ ពេលសន្ទនា តួអង្គនឹងឈប់ដើរ។</p></Modal>}
    {activity && <div hidden={mode !== 'activity'}>{['rice-cycle', 'weaving', 'ansom', 'pottery'].includes(activity) ? <ChapterActivities key={activity} kind={activity} onComplete={finishActivity} onClose={closeOverlay} onPause={pause} Modal={Modal} /> : <LearningActivity key={activity} kind={activity} onComplete={finishActivity} onClose={closeOverlay} />}</div>}
    {mode === 'collection' && <Modal title="ស្នាដៃរបស់អ្នក" label={`ជំពូកទី 2 · ${collectionCount}/2 ស្នាដៃ`} onClose={closeOverlay} wide><p>គំរូដែលអ្នកបានបង្កើតក្នុងសកម្មភាពសិក្សា។ លំនាំទាំងនេះជាការរចនាថ្មីសម្រាប់ហ្គេម។</p><Collection collection={progress.collection} /><button className="village-primary" onClick={closeOverlay}>បន្តរុករក <ArrowRight size={17} /></button></Modal>}
    {mode === 'quests' && <Modal title={`បេសកកម្មជំពូកទី ${progress.chapter}`} label={`${chapterSummary.completed}/${chapterSummary.total} បានបញ្ចប់`} onClose={closeOverlay}><h3>{objective.title}</h3><p>{objective.text}</p><ol className="village-quest-list">{chapterSummary.quests.map((quest, index) => <li key={quest.id} className={progress.completed.includes(quest.id) ? 'done' : chapterSummary.completed === index ? 'current' : ''}><span>{progress.completed.includes(quest.id) ? <Check size={13} /> : (progress.chapter - 1) * 4 + index + 1}</span>{quest.title}</li>)}</ol><button className="village-primary" onClick={closeOverlay}>បន្តរុករក <ArrowRight size={17} /></button></Modal>}
    {mode === 'journal' && <Modal title="សៀវភៅចំណេះដឹង" label="រឿងដែលអ្នកបានស្គាល់" onClose={closeOverlay} wide><p>កំណត់ត្រាខ្លីៗពីការសន្ទនា និងការរុករកភូមិ។</p><div className="village-journal-entries">{JOURNAL.filter((entry) => progress.journal.includes(entry.id)).map((entry) => <article key={entry.id}><Leaf size={19} /><div><h3>{entry.title}</h3><p>{entry.text}</p></div></article>)}</div>{!progress.journal.length && <p>សូមចាប់ផ្តើមដោយជួបលោកតា សុខ។ ការរកឃើញរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។</p>}<button className="village-primary" onClick={closeOverlay}>បន្តរុករក <ArrowRight size={17} /></button></Modal>}
    {mode === 'paused' && <Modal title="សម្រាកមួយភ្លែត" label="ដំណើររបស់អ្នកត្រូវបានផ្អាក" onClose={() => { transition(resumeMode.current); void audioRef.current?.unlock() }}><p>ភូមិនៅរង់ចាំអ្នក។ បន្តនៅពេលដែលអ្នករួចរាល់។</p><div className="village-menu-actions"><button className="village-primary" onClick={() => { transition(resumeMode.current); void audioRef.current?.unlock() }}><Play size={17} /> បន្តលេង</button><button className="village-secondary" onClick={requestReset}><RotateCcw size={17} /> ចាប់ផ្តើមថ្មី</button><Link to="/games"><Home size={16} /> ត្រឡប់ទៅបណ្ដុំហ្គេម</Link></div></Modal>}
    {mode === 'reset' && <Modal title="ចាប់ផ្តើមដំណើរថ្មី?" label="សូមបញ្ជាក់មុនលុបដំណើរនេះ" onClose={() => transition(previousResetMode.current)}><p>បេសកកម្ម និងកំណត់ត្រាក្នុងភូមិខ្មែរនឹងចាប់ផ្តើមឡើងវិញ។ ទិន្នន័យហ្គេមផ្សេងៗ រួមទាំង LAST SURVIVOR នឹងនៅដដែល។</p><div className="village-menu-actions"><button className="village-primary" onClick={() => begin(true)}>បញ្ជាក់ ចាប់ផ្តើមថ្មី</button><button className="village-secondary" onClick={() => transition(previousResetMode.current)}>រក្សាដំណើរចាស់</button></div></Modal>}
    {mode === 'ending' && <Modal title={endingChapter === 1 ? 'អរគុណដែលបានជួយភូមិ!' : 'រឿងរ៉ាវ និងស្នាដៃរបស់យើង'} label={`ជំពូកទី ${endingChapter} · បេសកកម្ម 4/4 បានបញ្ចប់`} wide><div className="village-ending-mark"><Leaf size={40} /></div><p>{endingChapter === 1 ? 'កន្លែងជួបជុំបានរៀបចំរួច។ អ្នកភូមិរីករាយដែលបានស្គាល់អ្នក និងបានធ្វើការជាមួយគ្នា។ សួស្តីឆ្នាំថ្មី!' : 'អ្នកបានស្គាល់ពីស្រូវទៅអង្ករ ការត្បាញគំរូ អន្សមចេក និងសិប្បកម្មដីឥដ្ឋ។ គំរូក្រមា និងវត្ថុដីឥដ្ឋរបស់អ្នកបានដាក់បង្ហាញនៅទីជួបជុំ។ អរគុណដែលបានរៀន និងចែករំលែកជាមួយអ្នកភូមិ!'}</p><div className="village-ending-topics">{(endingChapter === 1 ? ['សំពះ និងការគោរពគ្នា', 'ក្រមា និងសំពត់', 'ការត្រៀមចូលឆ្នាំខ្មែរ', 'ស្គាល់ល្បែងលាក់កន្សែង'] : ['ពីស្រូវទៅអង្ករ', 'ស្គាល់ការត្បាញក្រមា', 'ស្គាល់អន្សមចេក', 'សិប្បកម្មដីឥដ្ឋ']).map((text) => <span key={text}><Check size={15} />{text}</span>)}</div><p className="village-activity-note">ទំនៀមទម្លាប់អាចខុសគ្នាតាមគ្រួសារ និងសហគមន៍។ អ្នកអាចសួរអ្នកចាស់ទុំបន្ថែមអំពីរឿងរ៉ាវក្នុងតំបន់របស់អ្នក។</p><div className="village-menu-actions">{endingChapter === 1 && <button className="village-primary" onClick={() => chooseChapter(2, true)}>បន្តជំពូកទី 2 <ArrowRight size={17} /></button>}{endingChapter === 2 && <button className="village-primary" onClick={() => transition('collection')}>មើលស្នាដៃរបស់អ្នក <Package size={17} /></button>}<button className="village-secondary" onClick={closeOverlay}>បន្តរុករកភូមិ <ArrowRight size={17} /></button><button className="village-secondary" onClick={requestReset}><RotateCcw size={17} /> លេងម្ដងទៀត</button><Link to="/"><Home size={16} /> ត្រឡប់ទំព័រដើម</Link></div></Modal>}
  </main>
}


import { useVillageLanguage } from './languageContext.js'
import { useEffect, useRef, useState } from 'react'
import { ChevronRight, RotateCcw } from 'lucide-react'
import './ChapterActivities.css'

const scarfPlaces = [2, 5, 1]

export default function LearningActivity({ kind, onComplete, onClose, onPause, replay = false, Modal }) {
  const { localize } = useVillageLanguage()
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
    if (round === 2) { onComplete('scarf', { places: [...scarfPlaces] }); return }
    setRound(round + 1); setHidden(false); setCorrect(false); setFeedback('')
  }
  const reset = () => { setRound(0); setHidden(false); setCorrect(false); setFeedback('') }
  const footer = <div className="village-activity-footer"><button className="village-text-button" onClick={reset}><RotateCcw size={15} />សាកសកម្មភាពនេះឡើងវិញ</button><button className="village-text-button" onClick={onClose}>ចាកចេញពីសកម្មភាព</button></div>
  if (kind === 'scarf') return localize(<Modal title="ចាំកន្លែងកន្សែង" label={`សកម្មភាពសង្កេត · ជុំទី ${round + 1} / 3`} onClose={onClose} onPause={onPause} onKeyDown={(event) => { if (/^[1-6]$/.test(event.key)) { event.preventDefault(); choosePlace(Number(event.key) - 1) } }}>
    <p className="village-activity-note">នេះជាសកម្មភាពសិក្សាសាមញ្ញដែលយកគំនិតពីល្បែងលាក់កន្សែង មិនមែនជាការលេងតាមច្បាប់ពេញលេញទេ។</p>
    <p>{hidden ? 'តើកន្សែងស្ថិតនៅក្រោយអ្នកអង្គុយលេខប៉ុន្មាន?' : 'មើលទីតាំងកន្សែង។ ពេលចងចាំរួច សូមចុច «លាក់កន្សែង»។ មិនមានការរាប់ថយក្រោយទេ។'}</p>
    <div className="village-scarf-circle" role="group" aria-label="អ្នកអង្គុយប្រាំមួយនាក់">{Array.from({ length: 6 }, (_, index) => <button ref={index === 0 ? firstSeat : null} key={index} className={`village-seat seat-${index} ${correct && index === scarfPlaces[round] ? 'is-correct' : ''}`} disabled={!hidden || correct} aria-label={`កន្លែងលេខ ${index + 1}`} onClick={() => choosePlace(index)}><span className="village-person" aria-hidden="true" /><b>{index + 1}</b>{(!hidden || correct) && index === scarfPlaces[round] && <span className="village-scarf" aria-label="កន្សែង" />}</button>)}<span className="village-circle-label">មើល<br />ចងចាំ<br />ជ្រើសរើស</span></div>
    <p className="village-feedback" role="status">{feedback || (hidden ? 'ចុចកន្លែង ឬប្រើគ្រាប់ចុច 1–6។' : 'កន្សែងជាក្រណាត់មានឆ្នូតពណ៌មាស។')}</p>
    {!hidden && <button ref={hideButton} className="village-primary" onClick={() => setHidden(true)}>លាក់កន្សែង <ChevronRight size={17} /></button>}
    {correct && <button ref={nextButton} className="village-primary" onClick={nextRound}>{round === 2 ? (replay ? 'បញ្ចប់ការលេងម្ដងទៀត' : 'ចូលរួមពិធីជាមួយអ្នកភូមិ') : 'ទៅជុំបន្ទាប់'} <ChevronRight size={17} /></button>}
    {hidden && !correct && <button className="village-text-button" onClick={() => { setHidden(false); setFeedback('') }}>មើលទីតាំងម្តងទៀត</button>}
    {footer}
  </Modal>)
  const greeting = kind === 'greeting'
  const choices = greeting ? ['ជម្រាបសួរលោកតា! ខ្ញុំសូមសំពះ។', 'ខ្ញុំប្រញាប់! ខ្ញុំមិនចង់ស្តាប់ទេ។'] : ['ក្រមា ជាក្រណាត់ប្រើបានច្រើនរបៀប; សំពត់ ជាសម្លៀកបំពាក់សម្រាប់ផ្នែកខាងក្រោម។', 'ក្រមា និងសំពត់ ជាឈ្មោះដូចគ្នាសម្រាប់មួក។']
  return localize(<Modal title={greeting ? 'ជ្រើសរើសការស្វាគមន៍' : 'ផ្គូផ្គងក្រមា និងសំពត់'} label="សាកល្បងចំណេះដឹង · អាចសាកឡើងវិញបាន" onClose={onClose} onPause={onPause}>
    <p>{greeting ? 'អ្នកបានជួបលោកតានៅមុខផ្ទះ។ តើអ្នកនឹងស្វាគមន៍គាត់យ៉ាងដូចម្តេច?' : 'គិតពីក្រណាត់ទាំងពីរដែលអ្នកបានមើលនៅតូប។ តើការពណ៌នាណាត្រឹមត្រូវ?'}</p>
    <div className="village-choices">{choices.map((choice, index) => <button key={choice} disabled={correct} onClick={() => { setCorrect(index === 0); setFeedback(index === 0 ? 'ត្រឹមត្រូវ! អរគុណដែលបានស្តាប់ដោយយកចិត្តទុកដាក់។' : 'សូមគិតម្តងទៀត។ យើងអាចរៀនដោយសាកល្បងបាន។') }}><span>{index + 1}</span>{choice}</button>)}</div>
    <p role="status" className="village-feedback">{feedback}</p>{correct && <button ref={nextButton} className="village-primary" onClick={() => onComplete(kind, { choice: 0 })}>{replay ? 'បញ្ចប់ការលេងម្ដងទៀត' : 'បន្តដំណើរ'} <ChevronRight size={17} /></button>}
    {footer}
  </Modal>)
}


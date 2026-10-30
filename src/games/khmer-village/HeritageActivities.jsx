import { useVillageLanguage } from './languageContext.js'
import { useEffect, useReducer, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, RotateCcw } from 'lucide-react'
import { createHeritageActivity, HERITAGE_QUESTS, heritageReducer, INSTRUMENTS, LANE_NAMES, PERFORMANCE_ROLES, PERFORMERS, PLAY_METHODS, RIVER_GATES, STORY_PANELS, toHeritageResult } from './heritageActivities.js'
import './ChapterActivities.css'
import './HeritageActivities.css'

function InstrumentArt({ id, label }) {
  const { localize } = useVillageLanguage()
  return localize(<svg className="heritage-instrument" viewBox="0 0 300 160" role="img" aria-label={`រូបគំរូ${label}`}>
    <ellipse cx="150" cy="140" rx="115" ry="10" fill="#d8d5b9" />
    {id === 'roneat' && <>
      <path d="M25 60 Q150 140 275 60 L257 115 Q150 163 43 115Z" fill="#9c6b49" stroke="#694d34" strokeWidth="4" />
      {Array.from({ length: 12 }, (_, index) => <rect key={index} x={35 + index * 19} y={62 + Math.sin(index / 11 * Math.PI) * 18} width="17" height="32" rx="3" fill={index % 2 ? '#d8b66f' : '#ebce91'} stroke="#84633b" />)}
      <path d="M90 20 L132 61 M210 20 L168 61" stroke="#725234" strokeWidth="5" /><circle cx="132" cy="61" r="10" fill="#e9ddb7" /><circle cx="168" cy="61" r="10" fill="#e9ddb7" />
    </>}
    {id === 'sralai' && <g transform="rotate(-25 150 80)">
      <path d="M144 13 L155 13 L156 30 Q169 80 163 117 L173 138 L127 138 L137 117 Q131 80 143 30Z" fill="#9a6641" stroke="#624a34" strokeWidth="4" />
      <path d="M146 2 L153 2 L155 14 L144 14Z" fill="#dbc68b" />
      {[47, 61, 75, 89, 103].map(y => <circle key={y} cx="150" cy={y} r="3.5" fill="#3d352c" />)}
      <path d="M133 125 H167 M140 35 H160" stroke="#d9ba6b" strokeWidth="5" />
    </g>}
    {id === 'chhing' && <>
      <path d="M115 72 Q150 20 188 72" fill="none" stroke="#8c6043" strokeWidth="4" />
      {[100, 200].map(x => <g key={x}><ellipse cx={x} cy="96" rx="49" ry="22" fill="#c8a350" stroke="#806636" strokeWidth="3" /><ellipse cx={x} cy="88" rx="27" ry="23" fill="#e3c777" stroke="#a68540" strokeWidth="3" /><circle cx={x} cy="77" r="5" fill="#795637" /></g>)}
    </>}
  </svg>)
}

function StageArt({ roles }) {
  const { localize } = useVillageLanguage()
  return localize(<svg className="heritage-stage-art" viewBox="0 0 420 150" role="img" aria-label={`ឆាកគំរូ មានតួនាទីត្រឹមត្រូវ ${Object.keys(roles).length} ក្នុង 3`}>
    <path d="M15 15 H405 V136 H15Z" fill="#e5dcc0" /><path d="M15 15 Q80 70 50 110 H15Z M405 15 Q340 70 370 110 H405Z" fill="#57735b" />
    <path d="M20 130 H400" stroke="#856144" strokeWidth="15" />
    {PERFORMANCE_ROLES.map((item, index) => <g key={item.id} transform={`translate(${105 + index * 105} 0)`} opacity={roles[item.id] ? 1 : .25}>
      <circle cx="0" cy="55" r="14" fill="#ad7955" /><path d="M-12 70 H12 L18 109 H-18Z" fill={index === 0 ? '#a46b65' : index === 1 ? '#c39a47' : '#5c7890'} />
      <path d="M-8 108 V126 M8 108 V126" stroke="#574c3b" strokeWidth="7" /><path d={index === 0 ? 'M-12 78 L-30 62 M12 78 L30 62' : 'M-12 78 L-25 95 M12 78 L25 95'} fill="none" stroke="#ad7955" strokeWidth="7" />
      {index === 2 && <rect x="-30" y="93" width="60" height="13" rx="4" fill="#c09b60" />}
    </g>)}
  </svg>)
}

function StoryArt({ hero, phase }) {
  const { localize } = useVillageLanguage()
  return localize(<svg className="heritage-shadow-art" viewBox="0 0 360 170" role="img" aria-label={`គំនូរស្រមោលប្រឌិត៖ ${hero === 'bird' ? 'បក្សី' : 'ឆ្មា'} · ${STORY_PANELS[phase]?.label || 'ត្រៀមនិទាន'}`}>
    <rect x="5" y="5" width="350" height="160" rx="9" fill="#f2dfaa" stroke="#806449" strokeWidth="10" />
    <path d="M25 142 Q170 128 335 142" fill="none" stroke="#47544a" strokeWidth="7" />
    <path d="M270 140 V64 M270 91 L244 75 M270 82 L293 60" stroke="#3d5044" strokeWidth="12" />
    <ellipse cx="267" cy="54" rx="50" ry="31" fill="#3d5044" />
    <g fill="#3d5044" transform={`translate(${phase === 2 ? 229 : 100} 112)`}>
      {hero === 'bird' ? <><ellipse cx="0" cy="0" rx="22" ry="13" /><circle cx="16" cy="-10" r="10" /><path d="M24 -13 L36 -8 L24 -5 M-19 1 L-34 -7 L-28 9Z" /><path d="M-3 10 V24 M8 9 V24" stroke="#3d5044" strokeWidth="3" /></> : <><ellipse cx="0" cy="0" rx="23" ry="14" /><circle cx="18" cy="-13" r="12" /><path d="M8 -20 L7 -33 L18 -23 M20 -24 L30 -33 L29 -17 M-21 0 Q-43 -25 -35 -32" stroke="#3d5044" strokeWidth="6" /><path d="M-12 8 V25 M13 8 V25" stroke="#3d5044" strokeWidth="6" /></>}
    </g>
    {phase >= 1 && [35, 70, 110, 150, 190].map(x => <path key={x} d={`M${x} 30 l-7 16 M${x + 15} 68 l-7 16`} stroke="#6b7770" strokeWidth="3" />)}
    {phase === 2 && <g fill="#3d5044"><circle cx="300" cy="107" r="9" /><path d="M291 118 H309 V142 H291Z M292 121 L276 111Z" /></g>}
  </svg>)
}

function BoatArt({ lane, route }) {
  const { localize } = useVillageLanguage()
  const target = RIVER_GATES[route.length]
  return localize(<div className="heritage-river" role="img" aria-label={`ទូកនៅ${LANE_NAMES[lane]}។ ${target === undefined ? 'បានដល់ទីជួបជុំ' : `គោលដៅបន្ទាប់នៅ${LANE_NAMES[target]}`}។`}>
    <div className="heritage-gates">{LANE_NAMES.map((name, index) => <span key={name} className={index === target ? 'is-target' : ''}>{index === target ? '↓ ' : ''}{name}</span>)}</div>
    <svg viewBox="0 0 360 150" aria-hidden="true">
      <path d="M120 5 V145 M240 5 V145" stroke="#bad1c5" strokeWidth="2" strokeDasharray="7 8" />
      {[25, 62, 110].map(y => <path key={y} d={`M15 ${y} q20 -8 40 0 t40 0 M265 ${y} q20 -8 40 0 t40 0`} fill="none" stroke="#b3ccc0" strokeWidth="2" />)}
      <g transform={`translate(${60 + lane * 120} 76)`}>
        <path d="M0 -62 Q39 -18 24 42 Q0 79 -24 42 Q-39 -18 0 -62Z" fill="#bd8b49" stroke="#765538" strokeWidth="4" />
        {[-25, 0, 25].map(y => <g key={y}><circle cx="0" cy={y} r="10" fill="#395b4a" /><path d={`M-6 ${y} L-42 ${y + 15} M6 ${y} L42 ${y + 15}`} stroke="#f3d49b" strokeWidth="4" /></g>)}
      </g>
    </svg>
  </div>)
}

export default function HeritageActivities({ kind, onComplete, onClose, onPause, replay = false, Modal }) {
  const { localize } = useVillageLanguage()
  const [state, dispatch] = useReducer(heritageReducer, kind, createHeritageActivity)
  const [example, setExample] = useState(true)
  const panel = useRef(null)
  const rowButton = useRef(null)
  const result = toHeritageResult(state)
  const count = state.matches.length + Object.keys(state.roles).length + state.panels.length + state.route.length
  useEffect(() => {
    const target = panel.current?.querySelector('.village-activity-complete') || rowButton.current || panel.current?.querySelector('.heritage-play-area button:not(:disabled)')
    target?.focus({ preventScroll: true })
  }, [count])
  const exit = () => { dispatch({ type: 'exit' }); onClose() }
  const steer = direction => {
    dispatch({ type: 'steer', direction })
    // A boundary disables the arrow just activated; keep keyboard focus in the dialog.
    rowButton.current?.focus({ preventScroll: true })
  }
  const instrument = INSTRUMENTS[state.matches.length]
  return localize(<Modal title={HERITAGE_QUESTS.find(item => item.id === kind)?.title} label="ជំពូកទី 3 · សកម្មភាពកែសម្រួលសម្រាប់សិក្សា" onClose={exit} onPause={onPause} wide>
    <div className="village-chapter-activity" ref={panel}>
      {replay && <p className="village-activity-note">លេងម្ដងទៀត៖ បេសកកម្ម និងស្នាដៃដើមនៅដដែល។ ចាកចេញមុនបញ្ចប់មិនកត់ត្រា Replay ទេ។</p>}
      <p className="village-activity-note">ប្រើ Mouse ឬ Tab / Enter និងប៊ូតុងទូរសព្ទ។ មិនកំណត់ពេល។ ចាកចេញមុនបញ្ចប់មិនផ្តល់ Quest ទេ។</p>
      <button className="village-text-button" aria-expanded={example} onClick={() => setExample(!example)}>{example ? 'លាក់គំរូ និងការណែនាំ' : 'មើលគំរូម្ដងទៀត'}</button>
      {example && <div className="village-activity-example">
        {kind === 'instruments' && <><p>រនាតឯក → គោះដោយអន្លូង។ ស្រឡៃ → ផ្លុំ។ ឈឹង → វាយប៉ះគ្នា។</p><p>នេះជាគំរូរូបសម្រាប់សង្កេត មិនមែនមេរៀនភ្លេង ឬសំឡេងឧបករណ៍ពិតទេ។</p></>}
        {kind === 'performance' && <><p>អ្នករាំ → កាយវិការ និងទឹកមុខ។ អ្នកច្រៀង → ពាក្យច្រៀង។ អ្នកភ្លេង → ភ្លេងអម។</p><p>កាត និងទីតាំងលើឆាកជាគំរូប្រឌិត។ របាំព្រះរាជទ្រព្យពិតមានចំណេះដឹង និងបរិបទដែលត្រូវរៀនជាមួយគ្រូ។</p></>}
        {kind === 'shadow-story' && <><p>ជ្រើសបក្សី ឬឆ្មា។ រៀប៖ មកដល់សួន → ភ្លៀងធ្លាក់ → មិត្តចែករំលែកម្លប់។</p><p>នេះជារឿងប្រឌិតថ្មី។ វាមិនមែនជាស្បែកធំ ឬរឿងរាមកេរ្តិ៍ទេ។ ស្បែកធំមានបរិបទសិល្បៈ និងពិធីផ្ទាល់ខ្លួន។</p></>}
        {kind === 'water-festival' && <><p>មើលទីតាំងដែលមានព្រួញ។ ប្រើប៊ូតុងឆ្វេង/ស្ដាំ រួចចុច «អុំរួមគ្នា»។ ឆ្លងគោលដៅ 6 ដោយមិនប្រញាប់។</p><p>ផ្លូវនេះជាគំរូហ្គេមអំពីការសហការ មិនមែនក្បួនប្រណាំងទូក ឬការណែនាំចុះទឹកពិតទេ។</p></>}
      </div>}
      <div className="heritage-play-area">
        {kind === 'instruments' && <>
          <p className="village-activity-progress">បានស្គាល់ {state.matches.length}/3 ឧបករណ៍</p>
          {instrument ? <><InstrumentArt {...instrument} /><h3>{instrument.label}</h3><p>តើឧបករណ៍នេះលេងដោយវិធីណា?</p><div className="village-activity-choices">{PLAY_METHODS.map(item => <button key={item.id} onClick={() => dispatch({ type: 'method', id: item.id })}>{item.label}</button>)}</div></> : <div className="heritage-instrument-gallery">{INSTRUMENTS.map(item => <div key={item.id}><InstrumentArt {...item} /><p>{item.label}</p></div>)}</div>}
        </>}
        {kind === 'performance' && <>
          <StageArt roles={state.roles} /><p className="village-activity-progress">បានរៀប {Object.keys(state.roles).length}/3 តួនាទី</p>
          <div className="heritage-role-grid">{PERFORMANCE_ROLES.map(item => <fieldset key={item.id} className="village-activity-field"><legend>{state.roles[item.id] && <Check size={16} />} {item.label}</legend><div className="village-activity-choices">{PERFORMERS.map(person => <button key={person.id} disabled={!!state.roles[item.id]} aria-pressed={state.roles[item.id] === person.id} onClick={() => dispatch({ type: 'role', slot: item.id, id: person.id })}>{person.label}</button>)}</div></fieldset>)}</div>
        </>}
        {kind === 'shadow-story' && <>
          <fieldset className="village-activity-field"><legend>ជ្រើសមិត្តតូចក្នុងរឿង</legend><div className="village-palette-options">{[{ id: 'bird', label: 'បក្សី' }, { id: 'cat', label: 'ឆ្មា' }].map(item => <button key={item.id} aria-pressed={state.hero === item.id} onClick={() => dispatch({ type: 'hero', id: item.id })}>{item.label}</button>)}</div></fieldset>
          <StoryArt hero={state.hero} phase={state.panels.length - 1} /><p className="village-activity-progress">បានរៀប {state.panels.length}/3 ឈុត</p>
          <ol className="village-step-trail">{state.panels.map((id, index) => <li key={id} className="is-done"><span>{index + 1}</span>{STORY_PANELS.find(item => item.id === id).label}</li>)}</ol>
          <div className="village-activity-choices">{[STORY_PANELS[2], STORY_PANELS[0], STORY_PANELS[1]].map(item => <button key={item.id} disabled={state.panels.includes(item.id)} onClick={() => dispatch({ type: 'panel', id: item.id })}>{item.label}</button>)}</div>
        </>}
        {kind === 'water-festival' && <>
          <p className="village-activity-progress">បានឆ្លង {state.route.length}/6 គោលដៅ</p>
          <p className="heritage-river-target" role="status">{result ? 'ក្រុមទូកបានមកដល់ទីជួបជុំ!' : `គោលដៅទី ${state.route.length + 1}៖ ${LANE_NAMES[RIVER_GATES[state.route.length]]}`}</p>
          <BoatArt lane={state.lane} route={state.route} />
          <div className="village-activity-choices heritage-row-controls"><button disabled={!!result || state.lane === 0} onClick={() => steer(-1)}><ArrowLeft size={18} />ទៅឆ្វេង</button><button ref={rowButton} disabled={!!result} onClick={() => dispatch({ type: 'row' })}>អុំរួមគ្នា</button><button disabled={!!result || state.lane === 2} onClick={() => steer(1)}>ទៅស្ដាំ<ArrowRight size={18} /></button></div>
          <p>ទូកនៅ{LANE_NAMES[state.lane]}។ ប៊ូតុងមួយជាការបញ្ជាក្រុមទាំងមូលក្នុងគំរូនេះ។</p>
        </>}
      </div>
      <p className="village-feedback" role="status">{state.feedback}</p>
      {result && <button className="village-primary village-activity-complete" onClick={() => onComplete(kind, result)}>{replay ? 'បញ្ចប់ការលេងម្ដងទៀត' : kind === 'water-festival' ? 'ចូលរួមជួបជុំជាមួយភូមិ' : 'រក្សាកំណត់ត្រាចំណេះដឹង'}<ChevronRight size={17} /></button>}
      <div className="village-activity-footer"><button className="village-text-button" onClick={() => dispatch({ type: 'reset' })}><RotateCcw size={15} />សាកសកម្មភាពនេះឡើងវិញ</button><button className="village-text-button" onClick={exit}>ចាកចេញពីសកម្មភាព</button></div>
    </div>
  </Modal>)
}

import { useVillageLanguage } from './languageContext.js'
import { useEffect, useReducer, useRef, useState } from 'react'
import { Check, ChevronRight, RotateCcw } from 'lucide-react'
import { activityReducer, createActivity, INGREDIENTS, PALETTES, PATTERNS, RICE_STEPS, toActivityResult, WEAVE_CHOICES, WEAVE_PATTERN, WRAP_STEPS } from './activities.js'
import './ChapterActivities.css'

const titles = { 'rice-cycle': 'ពីស្រូវទៅអង្ករ', weaving: 'ស្គាល់ការត្បាញក្រមា', ansom: 'ស្គាល់នំអន្សមចេក', pottery: 'សិប្បកម្មដីឥដ្ឋ' }

function FoodArt({ kind }) {
  return <svg viewBox="0 0 100 74" aria-hidden="true" className="village-food-art">
    {kind === 'sticky-rice' && <><path d="M14 37 Q50 13 86 37 L75 62 Q50 72 25 62Z" fill="#f0e3ba" stroke="#82734e" strokeWidth="3" />{[28, 40, 52, 64].map((x, i) => <g key={x} fill="#fffdf2" stroke="#c4b98e"><ellipse cx={x} cy={31 + i % 2 * 5} rx="7" ry="3" transform={`rotate(-20 ${x} 31)`} /><ellipse cx={x + 4} cy="43" rx="7" ry="3" /></g>)}</>}
    {kind === 'banana' && <><path d="M22 16 Q28 55 79 36 Q63 69 31 52 Q12 39 22 16Z" fill="#dfb951" stroke="#886c2d" strokeWidth="3" /><path d="M25 23 Q35 50 70 43" fill="none" stroke="#fff0aa" strokeWidth="4" /><path d="M21 17 L23 10 M79 36 L85 31" stroke="#725b36" strokeWidth="5" /></>}
    {kind === 'coconut' && <><ellipse cx="50" cy="41" rx="30" ry="23" fill="#886445" /><ellipse cx="50" cy="36" rx="27" ry="21" fill="#f5edce" stroke="#694d38" strokeWidth="3" /><ellipse cx="50" cy="35" rx="18" ry="12" fill="#dac9a2" />{[30, 40, 50, 60, 70].map(x => <path key={x} d={`M${x} 60 l8 3`} stroke="#fff4cf" strokeWidth="3" />)}</>}
    {kind === 'pork' && <><path d="M20 28 Q45 12 77 29 L81 54 Q48 65 20 50Z" fill="#c78f83" stroke="#90655d" strokeWidth="3" /><path d="M20 40 Q48 52 80 41" stroke="#f5d6b9" strokeWidth="8" fill="none" /></>}
    {kind === 'cake' && <><path d="M22 15 L70 13 L82 56 L35 62Z" fill="#668052" stroke="#3e5b3d" strokeWidth="3" /><path d="M25 27 L74 25 M30 49 L79 44 M47 15 L59 59" stroke="#d5c48c" strokeWidth="3" /><path d="M35 19 L65 53" stroke="#a3b37b" strokeWidth="2" /></>}
  </svg>
}

function PotteryPreview({ shape, pattern }) {
  const { localize } = useVillageLanguage()
  return localize(<svg className="village-pottery-preview" viewBox="0 0 180 150" role="img" aria-label={`${shape === 'pot' ? 'ឆ្នាំង' : 'ក្អម'}គំរូ${pattern ? ` លំនាំ${PATTERNS.find(item => item.id === pattern)?.label}` : ''}`}>
    <ellipse cx="90" cy="137" rx="62" ry="8" fill="#dcd5b8" />
    <path d={shape === 'pot' ? 'M39 52 Q20 75 37 120 Q90 147 143 120 Q160 75 141 52Z' : 'M67 23 L65 48 Q22 71 44 124 Q90 144 136 124 Q158 71 115 48 L113 23Z'} fill="#b87853" stroke="#7d523b" strokeWidth="4" />
    <ellipse cx="90" cy={shape === 'pot' ? 51 : 24} rx={shape === 'pot' ? 51 : 24} ry="9" fill="#76553e" stroke="#d5a274" strokeWidth="5" />
    <path d="M47 86 Q90 96 133 86 M45 110 Q90 121 135 110" fill="none" stroke="#eed7a3" strokeWidth="3" />
    {pattern === 'triangles' && [54, 78, 102].map(x => <path key={x} d={`M${x} 108 l9 -16 l9 16Z`} fill="none" stroke="#eed7a3" strokeWidth="3" />)}
    {pattern === 'lines' && [56, 73, 90, 107, 124].map(x => <path key={x} d={`M${x} 94 v16`} stroke="#eed7a3" strokeWidth="3" />)}
    {pattern === 'dots' && [58, 79, 100, 121].map(x => <circle key={x} cx={x} cy="102" r="4" fill="#eed7a3" />)}
  </svg>)
}

function SequenceActivity({ steps, order, selected, dispatch, title }) {
  const { localize } = useVillageLanguage()
  return localize(<section className="village-sequence-activity" aria-label={title}>
    <p className="village-activity-progress">បានរៀប {selected.length}/{steps.length} ជំហាន</p>
    <ol className="village-step-trail" aria-label="លំដាប់ដែលបានជ្រើស">{steps.map((step, index) => <li key={step.id} className={index < selected.length ? 'is-done' : ''}><span>{index + 1}</span>{index < selected.length ? step.label : '…'}</li>)}</ol>
    <div className="village-activity-choices">{order.map(id => { const step = steps.find(item => item.id === id); return <button key={id} disabled={selected.includes(id)} onClick={() => dispatch({ type: 'step', id })}>{selected.includes(id) && <Check size={16} />} {step.label}</button> })}</div>
  </section>)
}

export default function ChapterActivities({ kind, onComplete, onClose, onPause, replay = false, Modal }) {
  const { localize } = useVillageLanguage()
  const [state, dispatch] = useReducer(activityReducer, kind, createActivity)
  const [example, setExample] = useState(true)
  const panel = useRef(null)
  const result = toActivityResult(state)
  useEffect(() => {
    const target = panel.current?.querySelector('.village-activity-complete') || panel.current?.querySelector('.village-sequence-activity .village-activity-choices button:not(:disabled)') || panel.current?.querySelector('.village-decoration-options button') || panel.current?.querySelector('.village-activity-choices button:not(:disabled)')
    target?.focus({ preventScroll: true })
  }, [state.sequence.length, state.ingredients.length, state.pattern.length, state.use, state.decoration])
  const exit = () => { dispatch({ type: 'exit' }); onClose() }
  return localize(<Modal title={titles[kind]} label="ជំពូកទី 2 · សកម្មភាពកែសម្រួលសម្រាប់សិក្សា" onClose={exit} onPause={onPause} wide>
    <div ref={panel} className="village-chapter-activity">
      {replay && <p className="village-activity-note">លេងម្ដងទៀត៖ បេសកកម្ម និងស្នាដៃដើមនៅដដែល។ ចាកចេញមុនបញ្ចប់មិនកត់ត្រា Replay ទេ។</p>}
      <p className="village-activity-note">ប្រើប៊ូតុង ឬ Tab និង Enter។ មិនកំណត់ពេល ហើយអាចសាកឡើងវិញបាន។ ចាកចេញមុនបញ្ចប់មិនផ្តល់រង្វាន់ទេ។</p>
      <button className="village-text-button" aria-expanded={example} onClick={() => setExample(!example)}>{example ? 'លាក់គំរូ និងការណែនាំ' : 'មើលគំរូម្ដងទៀត'}</button>
      {example && <div className="village-activity-example">
        {kind === 'rice-cycle' && <><p>គំរូសាមញ្ញរបស់យើង៖</p><ol>{RICE_STEPS.map(step => <li key={step.id}>{step.label}</li>)}</ol><p>ជីវិតពិតមានដំណាក់កាលលម្អិតផ្សេងទៀត។ ម៉ាស៊ីនខ្លះច្រូត និងបោកបែនក្នុងពេលតែមួយ ហើយវិធីសម្ងួតអាចខុសគ្នា។</p></>}
        {kind === 'weaving' && <><p>ខ្សែបណ្តោយ និងខ្សែទទឹងកាត់គ្នា។ គំរូបំពេញក្រឡាក្នុងហ្គេម៖</p><div className="village-pattern-example" aria-label="សញ្ញាបូក ការ៉េ សញ្ញាបូក">{WEAVE_PATTERN.map((id, i) => <span key={i}>{WEAVE_CHOICES.find(item => item.id === id).mark}</span>)}</div><p>សញ្ញាបូក → ការ៉េ → សញ្ញាបូក។ នេះជាលំនាំសិក្សាដែលបង្កើតថ្មី មិនមែនបច្ចេកទេសត្បាញពេញលេញទេ។</p></>}
        {kind === 'ansom' && <><p>យើងស្គាល់គ្រឿងសំខាន់ 3 មុខ៖ អង្ករដំណើប ចេកទុំ និងសាច់ដូងកោស។ រូបមន្តខ្លះក៏មានសណ្តែក។ នេះមិនមែនជាបញ្ជីរូបមន្តពេញលេញទេ។</p><ol>{WRAP_STEPS.map(step => <li key={step.id}>{step.label}</li>)}</ol><p>អ្នកមីងបានរៀបចំគ្រឿង និងនឹងចម្អិនក្នុងរឿងនេះ។ រូបមន្តអាចខុសគ្នាតាមគ្រួសារ។</p></>}
        {kind === 'pottery' && <><p>គំរូក្នុងហ្គេម៖ ឆ្នាំង → ចម្អិន; ក្អម → ដាក់ទឹក។ ជ្រើសមួយ រួចផ្គូផ្គង និងតុបតែង។</p><p>ត្រីកោណ បន្ទាត់ និងចំណុចជាលំនាំថ្មីក្នុងហ្គេម។ យើងមិនបង្ហាញបច្ចេកទេសដុតដីឥដ្ឋពេញលេញ ឬចម្លងវត្ថុសាសនាទេ។</p></>}
      </div>}
      {kind === 'rice-cycle' && <><p>ជ្រើសដំណាក់កាលបន្ទាប់តាមលំដាប់។</p><SequenceActivity steps={RICE_STEPS} order={['mill', 'thresh', 'grow', 'dry', 'harvest']} selected={state.sequence} dispatch={dispatch} title="រៀបដំណាក់កាលស្រូវ" /></>}
      {kind === 'weaving' && <>
        <fieldset className="village-activity-field"><legend>ជ្រើសពណ៌ក្រមាគំរូ</legend><div className="village-palette-options">{PALETTES.map(item => <button key={item.id} aria-pressed={state.palette === item.id} onClick={() => dispatch({ type: 'palette', id: item.id })}><span style={{ background: item.color }} aria-hidden="true" />{item.label}{state.palette === item.id && <Check size={16} />}</button>)}</div></fieldset>
        <div className={`village-weave-preview palette-${state.palette}`} role="img" aria-label={`គំរូក្រមា បំពេញបាន ${state.pattern.length} ក្នុង 3 ជួរ`}>{WEAVE_PATTERN.map((id, row) => <div key={row}>{Array.from({ length: 6 }, (_, column) => <span key={column} className={(row + column) % 2 ? 'is-light' : ''}>{row < state.pattern.length ? WEAVE_CHOICES.find(item => item.id === id).mark : '?'}</span>)}</div>)}</div>
        <p className="village-activity-progress">បំពេញក្រឡា {state.pattern.length}/3 ជំហាន</p>
        <div className="village-activity-choices">{WEAVE_CHOICES.map(item => <button key={item.id} disabled={state.pattern.length === 3} onClick={() => dispatch({ type: 'weave', id: item.id })}><b className="village-symbol" aria-hidden="true">{item.mark}</b>{item.label}</button>)}</div>
      </>}
      {kind === 'ansom' && <>
        <p className="village-activity-progress">ស្គាល់គ្រឿងសំខាន់ {state.ingredients.length}/3 មុខ</p>
        <div className="village-activity-choices village-ingredient-options">{INGREDIENTS.map(item => <button key={item.id} disabled={state.ingredients.includes(item.id)} onClick={() => dispatch({ type: 'ingredient', id: item.id })}><FoodArt kind={item.id} /><span>{item.label}</span>{state.ingredients.includes(item.id) && <Check size={16} />}</button>)}</div>
        {state.ingredients.length === 3 && <><p>គ្រឿងត្រៀមរួច។ រៀបជំហានវេចសាមញ្ញពីដំបូងទៅចុង។</p><SequenceActivity steps={WRAP_STEPS} order={['banana', 'tie', 'rice', 'leaf', 'cover']} selected={state.sequence} dispatch={dispatch} title="រៀបជំហានវេចនំ" /></>}
        {result && <div className="village-cake-ready"><FoodArt kind="cake" /><p>អ្នកមីងបានចម្អិននំក្នុងរឿងរួចហើយ។ ចុចខាងក្រោមដើម្បីចែកនំជាមួយអ្នកភូមិ។</p></div>}
      </>}
      {kind === 'pottery' && <>
        <fieldset className="village-activity-field"><legend>ជ្រើសវត្ថុធម្មតាមួយ</legend><div className="village-palette-options">{[{ id: 'pot', label: 'ឆ្នាំង' }, { id: 'jar', label: 'ក្អម' }].map(item => <button key={item.id} aria-pressed={state.shape === item.id} onClick={() => dispatch({ type: 'shape', id: item.id })}>{item.label}{state.shape === item.id && <Check size={16} />}</button>)}</div></fieldset>
        <PotteryPreview shape={state.shape} pattern={state.decoration} />
        <p>តើគំរូ{state.shape === 'pot' ? 'ឆ្នាំង' : 'ក្អម'}នេះប្រើសម្រាប់អ្វី?</p>
        <div className="village-activity-choices">{[{ id: 'cook', label: 'ចម្អិន' }, { id: 'store-water', label: 'ដាក់ទឹក' }].map(item => <button key={item.id} disabled={!!state.use} onClick={() => dispatch({ type: 'use', id: item.id })}>{item.label}{state.use === item.id && <Check size={16} />}</button>)}</div>
        {state.use && <fieldset className="village-activity-field"><legend>តុបតែងដោយលំនាំថ្មី</legend><div className="village-palette-options village-decoration-options">{PATTERNS.map(item => <button key={item.id} aria-pressed={state.decoration === item.id} onClick={() => dispatch({ type: 'decorate', id: item.id })}>{item.label}{state.decoration === item.id && <Check size={16} />}</button>)}</div></fieldset>}
      </>}
      <p role="status" className="village-feedback">{state.feedback}</p>
      {result && <button className="village-primary village-activity-complete" onClick={() => onComplete(kind, result)}>{replay ? 'បញ្ចប់ការលេងម្ដងទៀត' : kind === 'ansom' ? 'ចែកនំជាមួយអ្នកភូមិ' : kind === 'pottery' ? 'ដាក់ស្នាដៃក្នុងទីជួបជុំ' : kind === 'weaving' ? 'រក្សាក្រមាគំរូ' : 'បញ្ចប់ការស្គាល់ស្រូវ'}<ChevronRight size={17} /></button>}
      <div className="village-activity-footer"><button className="village-text-button" onClick={() => dispatch({ type: 'reset' })}><RotateCcw size={15} />សាកសកម្មភាពនេះឡើងវិញ</button><button className="village-text-button" onClick={exit}>ចាកចេញពីសកម្មភាព</button></div>
    </div>
  </Modal>)
}

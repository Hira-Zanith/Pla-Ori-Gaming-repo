import { useVillageLanguage } from './languageContext.js'
import { useState } from 'react'
import { Check, Lock, Save, X } from 'lucide-react'
import { DEFAULT_APPEARANCE, getAppearancePalette, STYLE_OPTIONS, SHIRT_COLORS, SCARF_COLORS } from './profile.js'
import './CharacterCustomization.css'

function CharacterPreview({ appearance }) {
  const { localize } = useVillageLanguage()
  const colors = getAppearancePalette(appearance)
  return localize(<svg className="village-character-preview" viewBox="0 0 140 160" role="img" aria-label="រូបតួអង្គសាកល្បងមុនរក្សាទុក">
    <circle cx="70" cy="76" r="63" fill="#e4e8d1" />
    <ellipse cx="70" cy="141" rx="34" ry="8" fill="#b7c4a5" />
    <g transform="translate(22 16) scale(1.5)">
      <rect x="19" y="55" width="11" height="22" rx="4" fill={colors.trousers} /><rect x="35" y="55" width="11" height="22" rx="4" fill={colors.trousers} />
      <rect x="17" y="73" width="14" height="7" rx="3" fill="#5d4a3a" /><rect x="34" y="73" width="14" height="7" rx="3" fill="#5d4a3a" />
      <rect x="15" y="33" width="34" height="31" rx="9" fill={colors.shirt} />
      <rect x="9" y="39" width="10" height="23" rx="5" fill={colors.skin} /><rect x="45" y="39" width="10" height="23" rx="5" fill={colors.skin} />
      <rect x="26" y="32" width="12" height="9" fill={colors.skin} /><circle cx="32" cy="24" r="17" fill={colors.skin} />
      <ellipse cx="32" cy="13" rx="17" ry="9.5" fill={colors.hair} /><ellipse cx="18" cy="24" rx="3.5" ry="8" fill={colors.hair} /><ellipse cx="46" cy="24" rx="3.5" ry="8" fill={colors.hair} />
      {colors.style === 'tied-hair' && <circle cx="43" cy="7" r="7" fill={colors.hair} />}
      <circle cx="25" cy="26" r="1.6" fill="#3b392f" /><circle cx="39" cy="26" r="1.6" fill="#3b392f" /><path d="M29 32 H35" stroke="#835c43" strokeWidth="1.5" />
      <path d="M17 37 H47 V44 H17Z M36 38 H44 V62 H36Z" fill={colors.scarf} /><path d="M18 40 H47 M40 39 V61" stroke="#f3dab2" strokeOpacity=".75" />
    </g>
  </svg>)
}

export default function CharacterCustomization({ appearance, achievements, onSave, onClose, Modal }) {
  const { localize } = useVillageLanguage()
  const [draft, setDraft] = useState(() => ({ ...DEFAULT_APPEARANCE, ...appearance }))
  const earned = achievements.filter(item => item.unlocked).map(item => item.id)
  const choose = (field, id) => setDraft(previous => ({ ...previous, [field]: id }))
  const palettes = (field, title, options) => <fieldset className="village-character-field"><legend>{title}</legend><div className="village-character-options">{options.map(option => {
    const locked = option.reward && !earned.includes(option.reward)
    const condition = achievements.find(item => item.id === option.reward)?.title
    return <button key={option.id} type="button" disabled={locked} aria-pressed={draft[field] === option.id} aria-label={`${title}៖ ${option.label}${locked ? ` · ត្រូវការ ${condition}` : ''}`} onClick={() => choose(field, option.id)}>
      <span className="village-color-swatch" style={{ backgroundColor: option.color }} aria-hidden="true" />
      <span>{option.label}{option.reward && <small>{locked ? `ត្រូវការ៖ ${condition}` : 'រង្វាន់បានបើក'}</small>}</span>{locked ? <Lock size={15} /> : draft[field] === option.id && <Check size={17} />}
    </button>
  })}</div></fieldset>
  return localize(<Modal title="តួអង្គរបស់ខ្ញុំ" label="សម្លៀកបំពាក់ប្រចាំថ្ងៃក្នុងភូមិ" onClose={onClose} wide>
    <div className="village-character-layout"><div className="village-character-card"><CharacterPreview appearance={draft} /><p>មើលរូបសាកល្បង</p><small>រូបរាងមិនប្ដូរល្បឿន ឬសមត្ថភាពលេងទេ។</small></div><div>
      <fieldset className="village-character-field"><legend>រូបរាងមូលដ្ឋាន</legend><div className="village-character-options">{STYLE_OPTIONS.map(option => <button key={option.id} aria-pressed={draft.style === option.id} onClick={() => choose('style', option.id)}>{option.label}{draft.style === option.id && <Check size={17} />}</button>)}</div></fieldset>
      {palettes('shirt', 'ពណ៌អាវ', SHIRT_COLORS)}{palettes('scarf', 'ពណ៌ក្រមា', SCARF_COLORS)}
    </div></div>
    <p className="village-activity-note">ពណ៌រង្វាន់បើកតាមសមិទ្ធផល។ ការជ្រើសរើសអនុវត្តក្រោយចុចរក្សាទុក។</p>
    <div className="village-menu-actions"><button className="village-primary" onClick={() => onSave(draft)}><Save size={17} />រក្សាទុក</button><button className="village-secondary" onClick={onClose}><X size={17} />បោះបង់</button></div>
  </Modal>)
}

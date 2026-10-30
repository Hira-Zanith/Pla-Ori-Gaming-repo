import { useVillageLanguage } from './languageContext.js'
import { useContext } from 'react'
import { Expand, Maximize, Minimize } from 'lucide-react'
import { VillageDisplayContext } from './displayContext.js'

export default function DisplayControls() {
  const { localize } = useVillageLanguage()
  const display = useContext(VillageDisplayContext)
  if (!display) return null
  const expanded = display.mode !== 'inline'
  const label = display.mode === 'native' ? 'ចាកចេញពីពេញអេក្រង់' : expanded ? 'ចាកចេញពីផ្ទៃលេងពង្រីក' : display.nativeAvailable ? 'ពេញអេក្រង់' : 'ពង្រីកផ្ទៃលេង'
  return localize(<div className="village-display-controls">
    <button type="button" data-display-toggle className="village-display-button" disabled={display.pending} aria-label={label} title={label} onClick={expanded ? display.exit : display.nativeAvailable ? display.enterNative : display.enterExpanded}>
      {expanded ? <Minimize size={18} /> : <Maximize size={18} />}<span>{label}</span>
    </button>
    {!expanded && display.nativeAvailable && <button type="button" className="village-display-button village-expand-button" disabled={display.pending} aria-label="ពង្រីកផ្ទៃលេង" title="ពង្រីកផ្ទៃលេង — អាចនៅមាន Browser Toolbar" onClick={display.enterExpanded}><Expand size={18} /><span>ពង្រីកផ្ទៃលេង</span></button>}
  </div>)
}

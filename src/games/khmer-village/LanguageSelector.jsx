import { Languages } from 'lucide-react'
import { useVillageLanguage } from './languageContext.js'
import './Language.css'

export default function LanguageSelector() {
  const { language, changeLanguage, storageUnavailable } = useVillageLanguage()
  const label = language === 'km' ? 'ភាសាហ្គេម' : 'Game language'
  return <label className="village-language-selector" data-no-translate>
    <Languages size={17} aria-hidden="true" />
    <select aria-label={label} value={language} onChange={event => changeLanguage(event.target.value)} onKeyDown={event => { if (event.key !== 'Tab') event.stopPropagation() }}>
      <option value="en" lang="en">English</option><option value="km" lang="km">ខ្មែរ</option>
    </select>
    {storageUnavailable && <span className="village-language-warning" role="status">{language === 'km' ? 'ភាសាត្រូវបានប្ដូរសម្រាប់ការលេងលើកនេះ ប៉ុន្តែមិនអាចរក្សាទុកបាន។' : 'Language changed for this session; this browser could not save the preference.'}</span>}
  </label>
}

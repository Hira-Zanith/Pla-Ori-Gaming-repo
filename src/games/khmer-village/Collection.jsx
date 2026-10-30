import { useVillageLanguage } from './languageContext.js'
import { useId } from 'react'

const paletteNames = { gold: 'មាស', indigo: 'ខៀវ', coral: 'ផ្កាថ្ម' }
const paletteColors = { gold: '#bb8b35', indigo: '#48678d', coral: '#bb6e58' }
const patternNames = { triangles: 'ត្រីកោណ', lines: 'បន្ទាត់', dots: 'ចំណុច' }

/** These are new player designs, not replicas of named traditional patterns. */
export default function Collection({ collection }) {
  const { localize } = useVillageLanguage()
  const patternId = useId().replaceAll(':', '')
  const weaving = collection.weaving
  const pottery = collection.pottery
  return localize(<div className="village-collection">
    {weaving && <article>
      <svg viewBox="0 0 180 140" role="img" aria-label={`ក្រមាគំរូពណ៌${paletteNames[weaving.palette]}`}>
        <defs><pattern id={`${patternId}-cloth`} width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f8ecd1" /><rect width="11" height="24" fill={paletteColors[weaving.palette]} opacity=".72" /><rect width="24" height="11" fill={paletteColors[weaving.palette]} opacity=".72" /></pattern></defs>
        <rect x="28" y="18" width="124" height="100" rx="3" fill={`url(#${patternId}-cloth)`} stroke="#6b634a" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${34 + i * 10} 118v10`} stroke={paletteColors[weaving.palette]} strokeWidth="3" />)}
      </svg><h3>ក្រមាគំរូរបស់អ្នក</h3><p>ពណ៌{paletteNames[weaving.palette]} · ស្នាដៃសិក្សាពី Quest 6</p>
    </article>}
    {pottery && <article>
      <svg viewBox="0 0 180 140" role="img" aria-label={`${pottery.shape === 'pot' ? 'ឆ្នាំង' : 'ក្អម'}គំរូ លំនាំ${patternNames[pottery.pattern]}`}>
        <defs><pattern id={`${patternId}-clay`} width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#c58a60" />{pottery.pattern === 'dots' ? <circle cx="11" cy="11" r="3" fill="#f4ddb4" /> : pottery.pattern === 'lines' ? <path d="M0 7h22M0 14h22" stroke="#f4ddb4" strokeWidth="2" /> : <path d="M3 17 11 4 19 17Z" fill="none" stroke="#f4ddb4" strokeWidth="2" />}</pattern></defs>
        <path d={pottery.shape === 'pot' ? 'M45 44Q20 72 40 112Q90 133 140 112Q160 72 135 44Z' : 'M70 25L69 43Q22 64 45 116Q90 133 135 116Q158 64 111 43L110 25Z'} fill={`url(#${patternId}-clay)`} stroke="#84563d" strokeWidth="3" />
        <ellipse cx="90" cy={pottery.shape === 'pot' ? 44 : 25} rx={pottery.shape === 'pot' ? 45 : 21} ry="7" fill="#6a4937" stroke="#dca97b" strokeWidth="4" />
      </svg><h3>{pottery.shape === 'pot' ? 'ឆ្នាំង' : 'ក្អម'}គំរូរបស់អ្នក</h3><p>លំនាំ{patternNames[pottery.pattern]} · ស្នាដៃសិក្សាពី Quest 8</p>
    </article>}
    {!weaving && !pottery && <p>ស្នាដៃពី Quest 6 និង Quest 8 នឹងបង្ហាញនៅទីនេះ។ វាដាច់ពីសម្ភារៈដែលប្រមូលទៅប្រគល់ក្នុង Quest 3។</p>}
  </div>)
}

import { SPAWN, safePosition } from './map.js'

export const QUESTS = [
  { id: 'greeting', title: 'សួស្តីអ្នកភូមិ' },
  { id: 'textiles', title: 'ស្គាល់ក្រមា និងសំពត់' },
  { id: 'preparation', title: 'ជួយរៀបចំពិធីចូលឆ្នាំខ្មែរ' },
  { id: 'scarf', title: 'ស្គាល់ល្បែងលាក់កន្សែង' },
]

export const ITEMS = [
  { id: 'flowers', name: 'ផ្កាតុបតែង' },
  { id: 'basket', name: 'កន្ត្រក' },
  { id: 'cloth', name: 'ក្រណាត់តុបតែង' },
]

export const JOURNAL = [
  { id: 'greeting', title: 'សំពះដោយការគោរព', text: 'សំពះជារបៀបស្វាគមន៍ដោយការគោរពមួយរបស់ខ្មែរ។ គេផ្គុំបាតដៃ ហើយអាចឱនក្បាលបន្តិច។ ពាក្យសមរម្យ និងការស្តាប់ក៏បង្ហាញការគោរពដែរ។' },
  { id: 'krama', title: 'ក្រមា', text: 'ក្រមាជាក្រណាត់ដែលប្រើបានច្រើនបែប ដូចជាពាក់ក ការពារក្បាលពីកម្ដៅ ឬជូតមុខ។ ក្រមាដែលឃើញញឹកញាប់មានលំនាំក្រឡា ប៉ុន្តែពណ៌ និងការរចនាមានច្រើន។' },
  { id: 'sampot', title: 'សំពត់', text: 'សំពត់ជាសម្លៀកបំពាក់ពាក់ផ្នែកខាងក្រោមនៃរាងកាយ។ មានសំពត់ច្រើនប្រភេទ និងរបៀបពាក់ខុសៗគ្នា។ ក្រមា និងសំពត់គ្រាន់តែជាឧទាហរណ៍ពីរនៃសម្លៀកបំពាក់ និងវាយនភណ្ឌខ្មែរ។' },
  { id: 'newyear', title: 'រួមគ្នាត្រៀមចូលឆ្នាំខ្មែរ', text: 'ចូលឆ្នាំខ្មែរជាឱកាសជួបជុំគ្រួសារ និងសហគមន៍ជាច្រើន។ ក្នុងភូមិស្រមៃនេះ យើងតុបតែងទីជួបជុំ និងលេងល្បែងរួមគ្នា។ ការត្រៀម និងការប្រារព្ធអាចខុសគ្នាតាមគ្រួសារ និងសហគមន៍។' },
  { id: 'scarf', title: 'លាក់កន្សែង', text: 'លាក់កន្សែងជាល្បែងប្រជាប្រិយខ្មែរមួយ។ អ្នកលេងអង្គុយជារង្វង់ ហើយអ្នកកាន់កន្សែងដើរជុំវិញ ដើម្បីលាក់កន្សែងពីក្រោយអ្នកណាម្នាក់។ សកម្មភាពក្នុងហ្គេមនេះគ្រាន់តែហាត់សង្កេត និងជ្រើសរើស មិនមែនជាការបង្ហាញក្បួនល្បែងទាំងមូលទេ។' },
  { id: 'home', title: 'ផ្ទះក្នុងភូមិរបស់យើង', text: 'ផ្ទះនេះជាផ្ទះឈើលើសសរ ដែលយើងគូរសម្រាប់ភូមិស្រមៃនេះ។ ផ្ទះនៅកម្ពុជាមានសម្ភារៈ ទំហំ និងរចនាប័ទ្មច្រើនបែប។ ផ្ទះមួយនេះមិនតំណាងឱ្យផ្ទះទាំងអស់ទេ។' },
  { id: 'rice', title: 'វាលស្រែ', text: 'ក្នុងផែនទីនេះ វាលស្រែជាកន្លែងបៃតងនៅជាប់ផ្លូវភូមិ។ ចូរដើរតាមផ្លូវ ហើយមើលស្រែពីចម្ងាយ ដើម្បីទុកកន្លែងឱ្យអ្នកភូមិធ្វើការ។' },
  { id: 'pond', title: 'ស្រះស្ងប់ស្ងាត់', text: 'ស្រះនេះជាផ្នែកមួយនៃទេសភាពក្នុងហ្គេម។ ឈរមើលពីច្រាំងបាន ប៉ុន្តែយើងមិនចូលទៅក្នុងទឹកទេ។ ការថែរក្សាបរិស្ថាន និងសុវត្ថិភាពគឺសំខាន់សម្រាប់គ្រប់គ្នា។' },
  { id: 'pagoda', title: 'ទីធ្លាវត្ត', text: 'ទីធ្លាវត្តក្នុងភូមិស្រមៃនេះជាកន្លែងស្ងប់ស្ងាត់។ យើងរក្សាឥរិយាបថសមរម្យ និងមិនយកវត្ថុពីទីនេះ។ មិនចាំបាច់ធ្វើពិធីសាសនាណាមួយដើម្បីបញ្ចប់ហ្គេមទេ។' },
]

const textileIds = ['krama', 'sampot']
const observationIds = ['home', 'rice', 'pond', 'pagoda']
const itemIds = ITEMS.map(item => item.id)
const uniqueKnown = (value, allowed) => allowed.filter(id => value.includes(id))
const hasAll = (values, expected) => expected.every(id => values.includes(id))

export function createProgress() {
  return { version: 1, started: false, completed: [], inspected: [], items: [], delivered: false, journal: [], position: { ...SPAWN }, muted: false }
}

function journalFor(state, observations = state.journal) {
  const unlocked = new Set(observations.filter(id => observationIds.includes(id)))
  if (state.completed.includes('greeting')) unlocked.add('greeting')
  state.inspected.forEach(id => unlocked.add(id))
  if (state.completed.includes('textiles') && (observations.includes('newyear') || state.delivered)) unlocked.add('newyear')
  if (state.completed.includes('scarf')) unlocked.add('scarf')
  return JOURNAL.filter(entry => unlocked.has(entry.id)).map(entry => entry.id)
}

/** Saves are untrusted: retain only a coherent, ordered quest prefix. */
export function normalizeProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1 || typeof value.started !== 'boolean') return null
  if (!['completed', 'inspected', 'items', 'journal'].every(key => Array.isArray(value[key]))) return null
  const next = createProgress()
  next.muted = value.muted === true
  if (!value.started) return next
  next.started = true
  next.position = safePosition(value.position)
  if (value.completed.includes('greeting')) next.completed.push('greeting')
  if (next.completed.includes('greeting')) next.inspected = uniqueKnown(value.inspected, textileIds)
  if (value.completed.includes('textiles') && hasAll(next.inspected, textileIds)) next.completed.push('textiles')
  const metOrganizer = next.completed.includes('textiles') && value.journal.includes('newyear')
  if (metOrganizer) next.items = uniqueKnown(value.items, itemIds)
  if (metOrganizer && hasAll(next.items, itemIds) && value.delivered === true && value.completed.includes('preparation')) {
    next.delivered = true
    next.completed.push('preparation')
    if (value.completed.includes('scarf')) next.completed.push('scarf')
  }
  next.journal = journalFor(next, value.journal)
  return next
}

function finishQuest(state, id) {
  const next = { ...state, completed: [...state.completed, id] }
  next.journal = journalFor(next)
  return next
}

/** Ignored/repeated actions retain object identity, avoiding duplicate rewards. */
export function applyAction(state, action) {
  if (!action || typeof action !== 'object') return state
  if (action.type === 'sound') {
    return typeof action.muted === 'boolean' && action.muted !== state.muted ? { ...state, muted: action.muted } : state
  }
  if (action.type === 'start') return state.started ? state : { ...state, started: true }
  if (!state.started) return state
  if (action.type === 'position') {
    const position = safePosition(action.position)
    return position.x === state.position.x && position.y === state.position.y ? state : { ...state, position }
  }
  if (action.type === 'greeting') return state.completed.includes('greeting') ? state : finishQuest(state, 'greeting')
  if (action.type === 'inspect') {
    if (textileIds.includes(action.id) && state.completed.includes('greeting') && !state.inspected.includes(action.id)) {
      const next = { ...state, inspected: [...state.inspected, action.id] }
      next.journal = journalFor(next)
      return next
    }
    const validObservation = observationIds.includes(action.id) || (action.id === 'newyear' && state.completed.includes('textiles'))
    if (validObservation && !state.journal.includes(action.id)) {
      return { ...state, journal: journalFor(state, [...state.journal, action.id]) }
    }
    return state
  }
  if (action.type === 'textiles') {
    return state.completed.includes('greeting') && !state.completed.includes('textiles') && hasAll(state.inspected, textileIds) ? finishQuest(state, 'textiles') : state
  }
  if (action.type === 'collect') {
    if (!state.completed.includes('textiles') || !state.journal.includes('newyear') || state.delivered || !itemIds.includes(action.id) || state.items.includes(action.id)) return state
    return { ...state, items: [...state.items, action.id] }
  }
  if (action.type === 'deliver') {
    if (!state.completed.includes('textiles') || !hasAll(state.items, itemIds) || state.delivered) return state
    return finishQuest({ ...state, delivered: true }, 'preparation')
  }
  if (action.type === 'scarf') {
    return state.completed.includes('preparation') && !state.completed.includes('scarf') ? finishQuest(state, 'scarf') : state
  }
  return state
}

export function getObjective(state) {
  if (!state.completed.includes('greeting')) return { title: QUESTS[0].title, text: 'ទៅជួបលោកតា សុខ ហើយសាកជ្រើសពាក្យស្វាគមន៍ដោយការគោរព។', targetId: 'elder' }
  if (!state.completed.includes('textiles')) {
    const display = textileIds.find(id => !state.inspected.includes(id))
    return { title: QUESTS[1].title, text: display ? `ទៅផ្សារ ហើយមើលតាំងបង្ហាញ${display === 'krama' ? 'ក្រមា' : 'សំពត់'}។ អ្នកស្រី មាលា អាចជួយពន្យល់បាន។` : 'ត្រឡប់ទៅអ្នកស្រី មាលា ដើម្បីសាកផ្គូផ្គងក្រមា និងសំពត់។', targetId: display || 'seller' }
  }
  if (!state.completed.includes('preparation')) {
    if (!state.journal.includes('newyear')) return { title: QUESTS[2].title, text: 'ជួបបង ចន្ទ នៅទីជួបជុំ ដើម្បីស្ដាប់ថាត្រូវជួយរៀបចំអ្វីខ្លះ។', targetId: 'organizer' }
    const missing = ITEMS.find(item => !state.items.includes(item.id))
    return { title: QUESTS[2].title, text: missing ? `រក${missing.name}ដែលមានសញ្ញា។ ប្រមូលបាន ${state.items.length}/3 មុខហើយ។` : 'មានសម្ភារៈគ្រប់ហើយ! យកទៅជូនបង ចន្ទ នៅទីជួបជុំ។', targetId: missing?.id || 'organizer' }
  }
  if (!state.completed.includes('scarf')) return { title: QUESTS[3].title, text: 'ទៅជួប ដារ៉ា ដើម្បីស្គាល់លាក់កន្សែង ហើយសាកល្បងសង្កេតកន្សែង។', targetId: 'child' }
  return { title: 'អរគុណដែលជួយភូមិរបស់យើង!', text: 'បានបញ្ចប់ដំណើរហើយ។ អ្នកអាចបន្តដើរមើលភូមិ អានកំណត់ត្រា និងជជែកជាមួយអ្នកភូមិ។', targetId: 'organizer' }
}

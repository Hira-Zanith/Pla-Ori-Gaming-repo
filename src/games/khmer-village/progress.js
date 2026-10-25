import { SPAWN, safePosition } from './map.js'
import { validateActivityResult } from './activities.js'

export const QUESTS = [
  { id: 'greeting', title: 'សួស្តីអ្នកភូមិ', chapter: 1 },
  { id: 'textiles', title: 'ស្គាល់ក្រមា និងសំពត់', chapter: 1 },
  { id: 'preparation', title: 'ជួយរៀបចំពិធីចូលឆ្នាំខ្មែរ', chapter: 1 },
  { id: 'scarf', title: 'ស្គាល់ល្បែងលាក់កន្សែង', chapter: 1 },
  { id: 'rice-cycle', title: 'ពីស្រូវទៅអង្ករ', chapter: 2 },
  { id: 'weaving', title: 'ស្គាល់ការត្បាញក្រមា', chapter: 2 },
  { id: 'ansom', title: 'ស្គាល់នំអន្សម', chapter: 2 },
  { id: 'pottery', title: 'សិប្បកម្មដីឥដ្ឋ', chapter: 2 },
]

// Only playable chapters belong in the runtime; chapter 3 remains documentation.
export const CHAPTERS = [
  { id: 1, title: 'ស្គាល់ភូមិ', questIds: QUESTS.filter(quest => quest.chapter === 1).map(quest => quest.id) },
  { id: 2, title: 'ជីវិត និងសិប្បកម្ម', questIds: QUESTS.filter(quest => quest.chapter === 2).map(quest => quest.id) },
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
  { id: 'rice-cycle', title: 'ពីស្រូវទៅអង្ករ', text: 'ក្នុងសកម្មភាពនេះ យើងបានរៀបដំណាក់កាលសាមញ្ញពីការដាំស្រូវរហូតដល់ការកិនស្រូវ។ វិធីធ្វើស្រែ និងឧបករណ៍អាចខុសគ្នាតាមតំបន់ និងបច្ចេកទេស។ នេះជាគំរូសម្រាប់សិក្សា មិនមែនជាមេរៀនកសិកម្មពេញលេញទេ។' },
  { id: 'weaving', title: 'លំនាំក្រមាគំរូ', text: 'អ្នកបានបង្កើតក្រមាគំរូដោយជ្រើសពណ៌ និងបំពេញលំនាំក្រឡា។ សកម្មភាពនេះជាការកែសម្រួលសម្រាប់សិក្សា មិនមែនជាការបង្រៀនបច្ចេកទេសត្បាញពេញលេញទេ។ លំនាំដែលអ្នកបង្កើតជាស្នាដៃក្នុងហ្គេម។' },
  { id: 'ansom', title: 'ស្គាល់អន្សមចេក', text: 'យើងបានស្គាល់គ្រឿងផ្សំ និងជំហានវេចសាមញ្ញសម្រាប់អន្សមចេកក្នុងសកម្មភាពសិក្សា។ រូបមន្ត និងរបៀបរៀបចំអាចខុសគ្នាតាមគ្រួសារ។ ហ្គេមមិនជំនួសការណែនាំចម្អិនម្ហូបពេញលេញទេ។' },
  { id: 'pottery', title: 'ស្នាដៃដីឥដ្ឋរបស់ខ្ញុំ', text: 'យើងបានសង្កេតទម្រង់ឆ្នាំង និងក្អមសម្រាប់ការប្រើប្រាស់ធម្មតា។ លំនាំធរណីមាត្រដែលអ្នកជ្រើសតុបតែងជាស្នាដៃប្រឌិតក្នុងហ្គេម មិនមែនជាលំនាំប្រពៃណីដែលមានឈ្មោះ ឬជាការចម្លងវត្ថុបុរាណទេ។' },
]

const textileIds = ['krama', 'sampot']
const riceInspectionIds = ['farmer', 'paddy-display', 'rice-display']
const chapterTwoIds = CHAPTERS[1].questIds
const palettes = ['gold', 'indigo', 'coral']
const potteryShapes = ['pot', 'jar']
const potteryPatterns = ['triangles', 'lines', 'dots']
const observationIds = ['home', 'rice', 'pond', 'pagoda']
const itemIds = ITEMS.map(item => item.id)
const uniqueKnown = (value, allowed) => allowed.filter(id => value.includes(id))
const hasAll = (values, expected) => expected.every(id => values.includes(id))

export function createProgress() {
  return { version: 2, started: false, chapter: 1, completed: [], inspected: [], items: [], delivered: false, journal: [], collection: {}, position: { ...SPAWN }, muted: false }
}

export function getChapterSummary(state, chapter = state.chapter) {
  const selected = CHAPTERS.find(entry => entry.id === chapter) || CHAPTERS[0]
  const quests = QUESTS.filter(quest => quest.chapter === selected.id)
  return { completed: quests.filter(quest => state.completed.includes(quest.id)).length, total: quests.length, quests, unlocked: selected.id === 1 || state.completed.includes('scarf') }
}

function journalFor(state, observations = state.journal) {
  const unlocked = new Set(observations.filter(id => observationIds.includes(id)))
  if (state.completed.includes('greeting')) unlocked.add('greeting')
  state.inspected.forEach(id => unlocked.add(id))
  if (state.completed.includes('textiles') && (observations.includes('newyear') || state.delivered)) unlocked.add('newyear')
  if (state.completed.includes('scarf')) unlocked.add('scarf')
  chapterTwoIds.forEach(id => { if (state.completed.includes(id)) unlocked.add(id) })
  return JOURNAL.filter(entry => unlocked.has(entry.id)).map(entry => entry.id)
}

/** Saves are untrusted: retain only a coherent, ordered quest prefix. */
export function normalizeProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || ![1, 2].includes(value.version) || typeof value.started !== 'boolean') return null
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
  // Migration is deliberately additive: valid version-1 journeys keep their
  // chapter-1 state, including a finished 4/4 chapter, without an automatic jump.
  if (value.version === 2 && next.completed.includes('scarf')) {
    next.chapter = value.chapter === 2 ? 2 : 1
    if (value.inspected.includes('farmer')) next.inspected.push(...uniqueKnown(value.inspected, riceInspectionIds))
    for (const id of chapterTwoIds) {
      if (!value.completed.includes(id) || (id === 'rice-cycle' && !hasAll(next.inspected, riceInspectionIds))) break
      next.completed.push(id)
    }
    // Completion is the reward source of truth. Invalid cosmetic choices fall
    // back to a safe sample; unearned collection entries are never retained.
    if (next.completed.includes('weaving')) next.collection.weaving = { palette: palettes.includes(value.collection?.weaving?.palette) ? value.collection.weaving.palette : 'gold' }
    if (next.completed.includes('pottery')) next.collection.pottery = {
      shape: potteryShapes.includes(value.collection?.pottery?.shape) ? value.collection.pottery.shape : 'pot',
      pattern: potteryPatterns.includes(value.collection?.pottery?.pattern) ? value.collection.pottery.pattern : 'triangles',
    }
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
  if (action.type === 'chapter') {
    if (![1, 2].includes(action.chapter) || action.chapter === state.chapter || !getChapterSummary(state, action.chapter).unlocked) return state
    return { ...state, chapter: action.chapter }
  }
  if (action.type === 'position') {
    const position = safePosition(action.position)
    return position.x === state.position.x && position.y === state.position.y ? state : { ...state, position }
  }
  if (action.type === 'greeting') return state.completed.includes('greeting') ? state : finishQuest(state, 'greeting')
  if (action.type === 'inspect') {
    if (riceInspectionIds.includes(action.id)) {
      if (state.chapter !== 2 || !state.completed.includes('scarf') || state.inspected.includes(action.id) || (action.id !== 'farmer' && !state.inspected.includes('farmer'))) return state
      return { ...state, inspected: [...state.inspected, action.id] }
    }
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
  if (chapterTwoIds.includes(action.type)) {
    if (state.chapter !== 2 || !state.completed.includes('scarf') || state.completed.includes(action.type)) return state
    if (chapterTwoIds.find(id => !state.completed.includes(id)) !== action.type) return state
    if (action.type === 'rice-cycle' && !hasAll(state.inspected, riceInspectionIds)) return state
    if (!validateActivityResult(action.type, action.result)) return state
    let next = state
    if (action.type === 'weaving') next = { ...state, collection: { ...state.collection, weaving: { palette: action.result.palette } } }
    if (action.type === 'pottery') next = { ...state, collection: { ...state.collection, pottery: { shape: action.result.shape, pattern: action.result.pattern } } }
    return finishQuest(next, action.type)
  }
  return state
}

export function getObjective(state) {
  if (state.chapter === 2 && state.completed.includes('scarf')) {
    if (!state.completed.includes('rice-cycle')) {
      const missing = riceInspectionIds.find(id => !state.inspected.includes(id))
      const text = missing === 'farmer' ? 'ជួបកសិករនៅក្បែរស្រែ ដើម្បីស្ដាប់ការណែនាំ។' : missing === 'paddy-display' ? 'មើលតាំងបង្ហាញស្រូវនៅក្បែរកន្លែងធ្វើការកសិករ។' : missing === 'rice-display' ? 'មើលតាំងបង្ហាញអង្ករ រួចត្រឡប់ទៅកសិករ។' : 'ត្រឡប់ទៅកសិករ ដើម្បីរៀបលំដាប់ពីស្រូវទៅអង្ករ។'
      return { title: QUESTS[4].title, text, targetId: missing || 'farmer' }
    }
    if (!state.completed.includes('weaving')) return { title: QUESTS[5].title, text: 'ជួបអ្នកតម្បាញនៅជ្រុងសិប្បកម្មជិតផ្សារ ហើយសាកបំពេញលំនាំក្រឡា។', targetId: 'weaver' }
    if (!state.completed.includes('ansom')) return { title: QUESTS[6].title, text: 'ជួបអ្នកធ្វើនំនៅកន្លែងរៀបចំម្ហូប ដើម្បីស្គាល់អន្សមចេក។', targetId: 'cook' }
    if (!state.completed.includes('pottery')) return { title: QUESTS[7].title, text: 'ទៅតូបសិប្បករដីឥដ្ឋ។ ជ្រើសទម្រង់ ផ្គូផ្គងការប្រើប្រាស់ និងតុបតែងស្នាដៃ។', targetId: 'potter' }
    return { title: 'ជំពូកទី 2 បានបញ្ចប់!', text: 'អ្នកបានស្គាល់ជីវិត និងសិប្បកម្មក្នុងភូមិ។ មើលស្នាដៃរបស់អ្នកនៅទីជួបជុំ ឬបន្តរុករកបាន។', targetId: 'craft-showcase' }
  }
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
  return { title: 'ជំពូកទី 1 បានបញ្ចប់!', text: 'អ្នកបានបញ្ចប់ 4/4 បេសកកម្មក្នុងជំពូកនេះ។ ជ្រើស «បន្តជំពូកទី 2» ដើម្បីស្គាល់ជីវិត និងសិប្បកម្ម ឬបន្តរុករកភូមិ។', targetId: 'organizer' }
}

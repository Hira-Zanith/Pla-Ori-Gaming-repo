// Cultural context and the limits of these original learning games are recorded in
// CULTURAL_SOURCES_CHAPTER3.md. None of these models teaches a complete performance.
export const HERITAGE_QUESTS = [
  { id: 'instruments', title: 'ស្គាល់ឧបករណ៍ភ្លេងខ្មែរ', chapter: 3, targetId: 'musician', hint: 'ជួបអ្នកភ្លេងនៅជ្រុងតន្ត្រីខាងត្បូងផ្ទះ ហើយសង្កេតឧបករណ៍ភ្លេង 3 ប្រភេទ។' },
  { id: 'performance', title: 'របាំ និងអ្នកនៅលើឆាក', chapter: 3, targetId: 'dance-guide', hint: 'ទៅឆាកហាត់ខាងត្បូងភូមិ។ ស្គាល់តួនាទីអ្នករាំ អ្នកច្រៀង និងអ្នកភ្លេង។' },
  { id: 'shadow-story', title: 'ស្រមោល និងការនិទានរឿង', chapter: 3, targetId: 'storyteller', hint: 'ទៅជួបអ្នកនិទានរឿងខាងត្បូងស្រះ។ ស្គាល់ស្បែកធំ រួចរៀបរឿងស្រមោលប្រឌិតខ្លីមួយ។' },
  { id: 'water-festival', title: 'ទូក និងការសហការ', chapter: 3, targetId: 'boat-guide', hint: 'ជួបអ្នកណែនាំទូកនៅច្រាំងខាងកើតស្រះ។ សាកល្បែងទូកគំរូដោយមិនចូលក្នុងទឹក។' },
]
export const INSTRUMENTS = [
  { id: 'roneat', label: 'រនាតឯក', method: 'strike', detail: 'រនាតឯកមានរនាំងដែលគេគោះដោយអន្លូង។ រូបនេះបង្ហាញតែទម្រង់សាមញ្ញ។' },
  { id: 'sralai', label: 'ស្រឡៃ', method: 'blow', detail: 'ស្រឡៃជាឧបករណ៍ផ្លុំ។ ការបង្កើតសំឡេងពិតត្រូវការការហាត់ជាមួយគ្រូ។' },
  { id: 'chhing', label: 'ឈឹង', method: 'clash', detail: 'ឈឹងជាឧបករណ៍ពីរផ្នែកតូចៗ ដែលគេវាយប៉ះគ្នា។' },
]
export const PLAY_METHODS = [{ id: 'blow', label: 'ផ្លុំ' }, { id: 'strike', label: 'គោះដោយអន្លូង' }, { id: 'clash', label: 'វាយប៉ះគ្នា' }]
export const PERFORMANCE_ROLES = [
  { id: 'gesture', label: 'កាយវិការ និងទឹកមុខ', role: 'dancer', detail: 'អ្នករាំបង្ហាញអារម្មណ៍ និងរឿងរ៉ាវតាមកាយវិការ។' },
  { id: 'voice', label: 'ពាក្យច្រៀង', role: 'singer', detail: 'អ្នកច្រៀងរួមចំណែកបង្ហាញអត្ថន័យក្នុងការសម្ដែង។' },
  { id: 'music', label: 'ភ្លេងអមការសម្ដែង', role: 'musician', detail: 'អ្នកភ្លេងលេងភ្លេងអម។ ការសម្ដែងកើតពីការងាររួមគ្នា។' },
]
export const PERFORMERS = [{ id: 'musician', label: 'អ្នកភ្លេង' }, { id: 'dancer', label: 'អ្នករាំ' }, { id: 'singer', label: 'អ្នកច្រៀង' }]
export const STORY_PANELS = [
  { id: 'arrive', label: 'មិត្តតូចមកដល់សួន', detail: 'ចាប់ផ្ដើមដោយណែនាំតួ និងទីកន្លែង។' },
  { id: 'rain', label: 'ភ្លៀងចាប់ផ្ដើមធ្លាក់', detail: 'បន្ទាប់មកមានបញ្ហា៖ មិត្តតូចត្រូវការកន្លែងជ្រក។' },
  { id: 'shelter', label: 'មិត្តភក្តិចែករំលែកម្លប់', detail: 'បញ្ចប់ដោយការជួយគ្នា។ រឿងនេះបង្កើតថ្មីសម្រាប់ហ្គេម។' },
]
export const RIVER_GATES = [1, 0, 2, 1, 2, 0]
export const LANE_NAMES = ['ខាងឆ្វេង', 'កណ្ដាល', 'ខាងស្ដាំ']
const sequenceIs = (value, expected) => Array.isArray(value) && value.length === expected.length && expected.every((id, index) => value[index] === id)

export function validateHeritageResult(kind, result) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) return false
  if (kind === 'instruments') return sequenceIs(result.matches, INSTRUMENTS.map(item => item.method))
  if (kind === 'performance') return PERFORMANCE_ROLES.every(item => result.roles?.[item.id] === item.role)
  if (kind === 'shadow-story') return ['bird', 'cat'].includes(result.hero) && sequenceIs(result.panels, STORY_PANELS.map(item => item.id))
  if (kind === 'water-festival') return sequenceIs(result.route, RIVER_GATES)
  return false
}

export function createHeritageActivity(kind) {
  return { kind, matches: [], roles: {}, hero: 'bird', panels: [], lane: 1, route: [], feedback: '', exited: false }
}

export function heritageReducer(state, action) {
  if (!action || typeof action !== 'object') return state
  if (action.type === 'reset') return createHeritageActivity(state.kind)
  if (action.type === 'exit') return { ...state, exited: true }
  if (state.exited) return state
  if (state.kind === 'instruments' && action.type === 'method') {
    const current = INSTRUMENTS[state.matches.length]
    if (!current) return state
    if (action.id !== current.method) return { ...state, feedback: `សាកម្ដងទៀត។ ${current.detail}` }
    return { ...state, matches: [...state.matches, action.id], feedback: `ត្រឹមត្រូវ! ${current.detail}` }
  }
  if (state.kind === 'performance' && action.type === 'role') {
    const slot = PERFORMANCE_ROLES.find(item => item.id === action.slot)
    if (!slot || state.roles[slot.id]) return state
    if (action.id !== slot.role) return { ...state, feedback: `សាកម្ដងទៀត។ ${slot.detail}` }
    return { ...state, roles: { ...state.roles, [slot.id]: action.id }, feedback: slot.detail }
  }
  if (state.kind === 'shadow-story') {
    if (action.type === 'hero' && ['bird', 'cat'].includes(action.id)) return { ...state, hero: action.id }
    if (action.type === 'panel') {
      const expected = STORY_PANELS[state.panels.length]
      if (!expected) return state
      if (action.id !== expected.id) return { ...state, feedback: `សាករៀបម្តងទៀត។ ${expected.detail}` }
      return { ...state, panels: [...state.panels, action.id], feedback: expected.detail }
    }
  }
  if (state.kind === 'water-festival' && state.route.length < RIVER_GATES.length) {
    if (action.type === 'steer' && [-1, 1].includes(action.direction)) return { ...state, lane: Math.max(0, Math.min(2, state.lane + action.direction)), feedback: '' }
    if (action.type === 'row') {
      const target = RIVER_GATES[state.route.length]
      if (state.lane !== target) return { ...state, feedback: `មើលសញ្ញាទិស។ ប្ដូរទៅ${LANE_NAMES[target]}សិន រួចចុចអុំរួមគ្នា។` }
      return { ...state, route: [...state.route, state.lane], feedback: 'ក្រុមបានឆ្លងចំណុចនេះរួមគ្នា។ មើលគោលដៅបន្ទាប់បាន ដោយមិនប្រញាប់។' }
    }
  }
  return state
}

export function toHeritageResult(state) {
  if (state.exited) return null
  const result = state.kind === 'instruments' ? { matches: state.matches } : state.kind === 'performance' ? { roles: state.roles } : state.kind === 'shadow-story' ? { hero: state.hero, panels: state.panels } : { route: state.route }
  return validateHeritageResult(state.kind, result) ? result : null
}

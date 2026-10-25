// Learning models are deliberately small. See CULTURAL_SOURCES.md for scope and sources.
export const RICE_STEPS = [
  { id: 'grow', label: 'ដាំ និងថែស្រូវ', detail: 'ដាំស្រូវ ហើយថែវារហូតដល់ទុំ។ វិធីដាំ និងថែអាចខុសគ្នា។' },
  { id: 'harvest', label: 'ច្រូតស្រូវទុំ', detail: 'ប្រមូលស្រូវដែលទុំ។ ការច្រូតអាចធ្វើដោយដៃ ឬម៉ាស៊ីន។' },
  { id: 'thresh', label: 'បោកបែនស្រូវ', detail: 'បំបែកគ្រាប់ស្រូវពីកួរ។ ម៉ាស៊ីនខ្លះអាចច្រូត និងបោកបែនក្នុងពេលតែមួយ។' },
  { id: 'dry', label: 'សម្អាត និងសម្ងួត', detail: 'សម្អាត និងសម្ងួតគ្រាប់ស្រូវ ដើម្បីត្រៀមទុក ឬកិន។' },
  { id: 'mill', label: 'កិនស្រូវយកអង្ករ', detail: 'ដកសំបកស្រូវចេញបានអង្ករសំរូប។ ការកិនបន្តអាចបានអង្ករស។' },
]
export const WRAP_STEPS = [
  { id: 'leaf', label: 'រៀបស្លឹកចេក', detail: 'ដាក់ស្លឹកដែលបានរៀបចំរួច ជាមូលដ្ឋានសម្រាប់វេច។' },
  { id: 'rice', label: 'រាយអង្ករដំណើបលាយដូង', detail: 'រាយគ្រឿងអង្ករដំណើបដែលអ្នកមីងបានរៀបចំរួចលើស្លឹក។' },
  { id: 'banana', label: 'ដាក់ស្នូលចេកទុំ', detail: 'ដាក់ចេកជាស្នូលកណ្ដាល។ យើងកំពុងស្គាល់អន្សមចេក។' },
  { id: 'cover', label: 'បិទគ្រឿង និងវេចស្លឹក', detail: 'បិទគ្រឿងជុំវិញស្នូល ហើយរុំស្លឹកឱ្យជិត។' },
  { id: 'tie', label: 'ចងនំដែលវេចរួច', detail: 'ចងនំ។ ក្នុងរឿងនេះ អ្នកមីងនឹងចម្អិនឱ្យរួចដោយមិនបង្ខំឱ្យរង់ចាំ។' },
]
export const INGREDIENTS = [
  { id: 'sticky-rice', label: 'អង្ករដំណើប', wanted: true },
  { id: 'banana', label: 'ចេកទុំ', wanted: true },
  { id: 'coconut', label: 'សាច់ដូងកោស', wanted: true },
  { id: 'pork', label: 'សាច់ជ្រូក', wanted: false },
]
export const PALETTES = [
  { id: 'gold', label: 'មាស និងបៃតង', color: '#c39a47' },
  { id: 'indigo', label: 'ខៀវ និងក្រែម', color: '#596582' },
  { id: 'coral', label: 'ក្រហមដី និងក្រែម', color: '#bc735d' },
]
export const PATTERNS = [{ id: 'triangles', label: 'ត្រីកោណ' }, { id: 'lines', label: 'បន្ទាត់' }, { id: 'dots', label: 'ចំណុច' }]
export const WEAVE_PATTERN = ['cross', 'square', 'cross']
export const WEAVE_CHOICES = [{ id: 'cross', label: 'សញ្ញាបូក', mark: '+' }, { id: 'square', label: 'ការ៉េ', mark: '□' }, { id: 'circle', label: 'រង្វង់', mark: '○' }]
const exactSequence = (value, expected) => Array.isArray(value) && value.length === expected.length && expected.every((id, index) => value[index] === id)
const exactSet = (value, expected) => Array.isArray(value) && value.length === expected.length && new Set(value).size === value.length && expected.every(id => value.includes(id))

export function validateActivityResult(kind, result) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) return false
  if (kind === 'rice-cycle') return exactSequence(result.sequence, RICE_STEPS.map(step => step.id))
  if (kind === 'weaving') return exactSequence(result.pattern, WEAVE_PATTERN) && PALETTES.some(item => item.id === result.palette)
  if (kind === 'ansom') return exactSet(result.ingredients, INGREDIENTS.filter(item => item.wanted).map(item => item.id)) && exactSequence(result.sequence, WRAP_STEPS.map(step => step.id))
  if (kind === 'pottery') return ['pot', 'jar'].includes(result.shape) && result.use === (result.shape === 'pot' ? 'cook' : 'store-water') && PATTERNS.some(item => item.id === result.pattern)
  return false
}

export function createActivity(kind) {
  return { kind, sequence: [], ingredients: [], pattern: [], palette: 'gold', shape: 'pot', use: null, decoration: null, feedback: '', exited: false }
}

export function activityReducer(state, action) {
  if (!action || typeof action !== 'object') return state
  if (action.type === 'exit') return { ...state, exited: true }
  if (action.type === 'reset') return createActivity(state.kind)
  if (state.exited) return state
  if (action.type === 'step' && ['rice-cycle', 'ansom'].includes(state.kind)) {
    if (state.kind === 'ansom' && state.ingredients.length !== 3) return state
    const steps = state.kind === 'rice-cycle' ? RICE_STEPS : WRAP_STEPS
    const expected = steps[state.sequence.length]
    if (!expected) return state
    if (action.id !== expected.id) return { ...state, feedback: `មិនទាន់ដល់ជំហាននេះទេ។ ${expected.detail}` }
    return { ...state, sequence: [...state.sequence, action.id], feedback: `ត្រឹមត្រូវ! ${expected.detail}` }
  }
  if (action.type === 'ingredient' && state.kind === 'ansom') {
    const ingredient = INGREDIENTS.find(item => item.id === action.id)
    if (!ingredient || state.ingredients.includes(action.id)) return state
    if (!ingredient.wanted) return { ...state, feedback: 'សាច់ជ្រូកជាស្នូលសម្រាប់អន្សមមួយប្រភេទផ្សេង។ គំរូនេះជាអន្សមចេក ដូច្នេះសូមរកចេកទុំ។' }
    return { ...state, ingredients: [...state.ingredients, action.id], feedback: `បានជ្រើស${ingredient.label}។` }
  }
  if (action.type === 'weave' && state.kind === 'weaving') {
    const expected = WEAVE_PATTERN[state.pattern.length]
    if (!expected) return state
    if (action.id !== expected) return { ...state, feedback: 'មើលគំរូម្ដងទៀត៖ សញ្ញាបូក → ការ៉េ → សញ្ញាបូក។ ពណ៌មិនមែនជាសញ្ញាតែមួយទេ។' }
    return { ...state, pattern: [...state.pattern, action.id], feedback: `ត្រឹមត្រូវ! បំពេញបាន ${state.pattern.length + 1}/3 ជំហាន។` }
  }
  if (action.type === 'palette' && state.kind === 'weaving' && PALETTES.some(item => item.id === action.id)) return { ...state, palette: action.id }
  if (action.type === 'shape' && state.kind === 'pottery' && ['pot', 'jar'].includes(action.id)) return { ...state, shape: action.id, use: null, decoration: null, feedback: '' }
  if (action.type === 'use' && state.kind === 'pottery') {
    const expected = state.shape === 'pot' ? 'cook' : 'store-water'
    if (action.id !== expected) return { ...state, feedback: state.shape === 'pot' ? 'គំរូឆ្នាំងនេះមានមាត់ទូលាយ សម្រាប់ចម្អិន។ សាកជ្រើសការប្រើប្រាស់នេះ។' : 'គំរូក្អមនេះសម្រាប់ដាក់ទឹក។ មើលរូប និងសាកម្ដងទៀត។' }
    return { ...state, use: action.id, feedback: 'ត្រឹមត្រូវ! ឥឡូវជ្រើសលំនាំធរណីមាត្រសម្រាប់គំរូរបស់អ្នក។' }
  }
  if (action.type === 'decorate' && state.kind === 'pottery' && state.use && PATTERNS.some(item => item.id === action.id)) return { ...state, decoration: action.id }
  return state
}

export function toActivityResult(state) {
  if (state.exited) return null
  const result = state.kind === 'rice-cycle' ? { sequence: state.sequence } : state.kind === 'weaving' ? { pattern: state.pattern, palette: state.palette } : state.kind === 'ansom' ? { ingredients: state.ingredients, sequence: state.sequence } : { shape: state.shape, use: state.use, pattern: state.decoration }
  return validateActivityResult(state.kind, result) ? result : null
}

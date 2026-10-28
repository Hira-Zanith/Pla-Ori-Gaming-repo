export const DEFAULT_APPEARANCE = Object.freeze({ style: 'short-hair', shirt: 'cream', scarf: 'red' })
export const STYLE_OPTIONS = Object.freeze([{ id: 'short-hair', label: 'សក់ខ្លី' }, { id: 'tied-hair', label: 'សក់ចង' }])
export const SHIRT_COLORS = Object.freeze([
  { id: 'cream', label: 'ពណ៌ក្រែម', color: '#f0dda8' },
  { id: 'indigo', label: 'ពណ៌ខៀវ', color: '#5c7196' },
  { id: 'leaf', label: 'ពណ៌ស្លឹកឈើ', color: '#668052' },
  { id: 'sunrise', label: 'ពណ៌ថ្ងៃរះ', color: '#e9b45d', reward: 'chapter-1' },
  { id: 'clay', label: 'ពណ៌ដីឥដ្ឋ', color: '#b87853', reward: 'chapter-2' },
  { id: 'plum', label: 'ពណ៌ស្វាយ', color: '#97729a', reward: 'chapter-3' },
])
export const SCARF_COLORS = Object.freeze([
  { id: 'red', label: 'ពណ៌ក្រហម', color: '#ba6251' },
  { id: 'blue', label: 'ពណ៌ខៀវ', color: '#527f9b' },
  { id: 'green', label: 'ពណ៌បៃតង', color: '#467b60' },
  { id: 'gold', label: 'ពណ៌មាស', color: '#ca9b36', reward: 'all-quests' },
  { id: 'teal', label: 'ពណ៌បៃតងទឹក', color: '#308b86', reward: 'all-journal' },
  { id: 'violet', label: 'ពណ៌ស្វាយស្រាល', color: '#9e7dbc', reward: 'all-replays' },
])
export const REPLAY_GAMES = Object.freeze([
  { id: 'greeting', questId: 'greeting', title: 'ជ្រើសរើសការស្វាគមន៍' },
  { id: 'textiles', questId: 'textiles', title: 'ផ្គូផ្គងក្រមា និងសំពត់' },
  { id: 'scarf', questId: 'scarf', title: 'ចាំកន្លែងកន្សែង' },
  { id: 'rice-cycle', questId: 'rice-cycle', title: 'ពីស្រូវទៅអង្ករ' },
  { id: 'weaving', questId: 'weaving', title: 'ស្គាល់ការត្បាញក្រមា' },
  { id: 'ansom', questId: 'ansom', title: 'ស្គាល់នំអន្សមចេក' },
  { id: 'pottery', questId: 'pottery', title: 'សិប្បកម្មដីឥដ្ឋ' },
  { id: 'instruments', questId: 'instruments', title: 'ស្គាល់ឧបករណ៍ភ្លេង' },
  { id: 'performance', questId: 'performance', title: 'ស្គាល់តួនាទីលើឆាក' },
  { id: 'shadow-story', questId: 'shadow-story', title: 'រៀបរឿងស្រមោល' },
  { id: 'water-festival', questId: 'water-festival', title: 'ទូកគំរូ និងការសហការ' },
])

export function normalizeAppearance(value, unlockedAchievementIds = []) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const allowed = (options, id) => options.some(option => option.id === id && (!option.reward || unlockedAchievementIds.includes(option.reward)))
  return {
    style: allowed(STYLE_OPTIONS, source.style) ? source.style : DEFAULT_APPEARANCE.style,
    shirt: allowed(SHIRT_COLORS, source.shirt) ? source.shirt : DEFAULT_APPEARANCE.shirt,
    scarf: allowed(SCARF_COLORS, source.scarf) ? source.scarf : DEFAULT_APPEARANCE.scarf,
  }
}

/** Drawing resolves known colors only; progress owns earned-reward validation. */
export function getAppearancePalette(value = DEFAULT_APPEARANCE) {
  const source = value || DEFAULT_APPEARANCE
  return {
    style: STYLE_OPTIONS.some(option => option.id === source.style) ? source.style : DEFAULT_APPEARANCE.style,
    shirt: (SHIRT_COLORS.find(option => option.id === source.shirt) || SHIRT_COLORS[0]).color,
    scarf: (SCARF_COLORS.find(option => option.id === source.scarf) || SCARF_COLORS[0]).color,
    trousers: '#3c6875', hair: '#323a32', skin: '#c98b61',
  }
}

// Fictional village coordinates describe feet, not the edge of an overhanging roof.
export const WORLD = Object.freeze({ width: 1800, height: 1400 })
export const SPAWN = Object.freeze({ x: 280, y: 1050 })
export const PLAYER_RADIUS = 14
export const INTERACTION_RANGE = 92
export const INTERACTIONS = Object.freeze([
  { id: 'home', name: 'ផ្ទះរបស់អ្នក', x: 280, y: 1020, kind: 'place' },
  { id: 'elder', name: 'លោកតា សុខ', x: 500, y: 950, kind: 'npc' },
  { id: 'seller', name: 'អ្នកស្រី មាលា', x: 650, y: 575, kind: 'npc' },
  { id: 'krama', name: 'ក្រមា', x: 530, y: 535, kind: 'display' },
  { id: 'sampot', name: 'សំពត់', x: 790, y: 535, kind: 'display' },
  { id: 'organizer', name: 'បង ចន្ទ', x: 1080, y: 890, kind: 'npc' },
  { id: 'child', name: 'ដារ៉ា', x: 1220, y: 1060, kind: 'npc' },
  { id: 'flowers', name: 'ផ្កាតុបតែង', x: 1300, y: 1150, kind: 'item' },
  { id: 'basket', name: 'កន្ត្រក', x: 430, y: 730, kind: 'item' },
  { id: 'cloth', name: 'ក្រណាត់តុបតែង', x: 850, y: 480, kind: 'item' },
  { id: 'rice', name: 'វាលស្រែ', x: 430, y: 400, kind: 'place' },
  { id: 'pond', name: 'មាត់ស្រះ', x: 1350, y: 850, kind: 'place' },
  { id: 'pagoda', name: 'ទីធ្លាមុខវត្ត', x: 1450, y: 480, kind: 'place' },
  { id: 'farmer', name: 'អ្នកមីង សុភា', x: 280, y: 415, kind: 'npc' },
  { id: 'paddy-display', name: 'តាំងបង្ហាញស្រូវ', x: 390, y: 490, kind: 'display' },
  { id: 'rice-display', name: 'តាំងបង្ហាញអង្ករ', x: 355, y: 620, kind: 'display' },
  { id: 'weaver', name: 'អ្នកស្រី ស្រីមុំ', x: 920, y: 360, kind: 'npc' },
  { id: 'loom-display', name: 'តាំងបង្ហាញគំរូកីតម្បាញ', x: 945, y: 225, kind: 'display' },
  { id: 'cook', name: 'អ្នកមីង ចំប៉ី', x: 1200, y: 650, kind: 'npc' },
  { id: 'potter', name: 'លោកពូ វណ្ណា', x: 700, y: 875, kind: 'npc' },
  { id: 'pot-display', name: 'តាំងបង្ហាញឆ្នាំង', x: 630, y: 1010, kind: 'display' },
  { id: 'jar-display', name: 'តាំងបង្ហាញក្អម', x: 825, y: 990, kind: 'display' },
  { id: 'craft-showcase', name: 'ស្នាដៃសហគមន៍', x: 1100, y: 1290, kind: 'place' },
  { id: 'musician', name: 'លោកពូ វិសាល', x: 600, y: 1190, kind: 'npc' },
  { id: 'dance-guide', name: 'អ្នកស្រី មេត្តា', x: 900, y: 1350, kind: 'npc' },
  { id: 'storyteller', name: 'អ្នកមីង សុរិយា', x: 1420, y: 1000, kind: 'npc' },
  { id: 'boat-guide', name: 'បង តារា', x: 1700, y: 675, kind: 'npc' },
  { id: 'heritage-showcase', name: 'មុំចំណេះដឹងរបស់ភូមិ', x: 1040, y: 1070, kind: 'place' },
])
export const PALMS = Object.freeze([
  { x: 130, y: 520, scale: 1 }, { x: 215, y: 650, scale: 0.8 },
  { x: 95, y: 1150, scale: 1 }, { x: 450, y: 1230, scale: 0.9 },
  { x: 730, y: 1280, scale: 1.1 }, { x: 860, y: 760, scale: 0.95 },
  { x: 1080, y: 380, scale: 1.05 }, { x: 1160, y: 180, scale: 0.85 },
  { x: 1650, y: 510, scale: 0.95 }, { x: 1680, y: 1000, scale: 1.05 },
  { x: 1500, y: 1240, scale: 0.9 }, { x: 1580, y: 1180, scale: 1.1 },
])
export const OBSTACLES = Object.freeze([
  { id: 'home-building', x: 150, y: 800, width: 260, height: 150 },
  { id: 'market-building', x: 470, y: 360, width: 360, height: 100 },
  { id: 'krama-table', x: 490, y: 470, width: 80, height: 40 },
  { id: 'sampot-table', x: 740, y: 470, width: 80, height: 40 },
  { id: 'pagoda-building', x: 1320, y: 240, width: 280, height: 150 },
  { id: 'pond-water', x: 1385, y: 615, width: 245, height: 215 },
  { id: 'community-table', x: 995, y: 755, width: 180, height: 50 },
  ...PALMS.map(({ x, y, scale }, index) => ({ id: `palm-${index}`, x: x - 9 * scale, y: y - 14 * scale, width: 18 * scale, height: 20 * scale })),
])
export function isWalkable(position, radius = PLAYER_RADIUS) {
  if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return false
  const { x, y } = position
  if (x < radius || y < radius || x > WORLD.width - radius || y > WORLD.height - radius) return false
  return !OBSTACLES.some((rect) => {
    const nearestX = Math.max(rect.x, Math.min(x, rect.x + rect.width))
    const nearestY = Math.max(rect.y, Math.min(y, rect.y + rect.height))
    return (x - nearestX) ** 2 + (y - nearestY) ** 2 < radius ** 2
  })
}
export function safePosition(position) {
  if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return { ...SPAWN }
  const candidate = { x: Math.max(PLAYER_RADIUS, Math.min(position.x, WORLD.width - PLAYER_RADIUS)), y: Math.max(PLAYER_RADIUS, Math.min(position.y, WORLD.height - PLAYER_RADIUS)) }
  return isWalkable(candidate) ? candidate : { ...SPAWN }
}
// Small steps prevent tunnelling through trunks after a slow frame; separate axes slide along walls.
export function movePosition(position, dx, dy) {
  const next = { ...position }
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6))
  for (let i = 0; i < steps; i++) {
    const x = Math.max(PLAYER_RADIUS, Math.min(WORLD.width - PLAYER_RADIUS, next.x + dx / steps))
    if (isWalkable({ x, y: next.y })) next.x = x
    const y = Math.max(PLAYER_RADIUS, Math.min(WORLD.height - PLAYER_RADIUS, next.y + dy / steps))
    if (isWalkable({ x: next.x, y })) next.y = y
  }
  return next
}
export function findNearby(position, hiddenItems = []) {
  let nearest = null
  let distance = INTERACTION_RANGE ** 2
  for (const entry of INTERACTIONS) {
    if (entry.kind === 'item' && hiddenItems.includes(entry.id)) continue
    const d = (entry.x - position.x) ** 2 + (entry.y - position.y) ** 2
    if (d < distance) { nearest = entry; distance = d }
  }
  return nearest
}
export function zoneAt({ x, y }) {
  if (x > 1635 && y > 540 && y < 900) return 'ជ្រុងសិក្សាក្រុមទូក'
  if (x > 1350 && x < 1570 && y > 850 && y < 1080) return 'ជ្រុងនិទានរឿង'
  if (x > 790 && x < 1010 && y > 1230) return 'កន្លែងស្គាល់សិល្បៈសម្ដែង'
  if (x > 500 && x < 700 && y > 1090 && y < 1250) return 'ជ្រុងស្គាល់ឧបករណ៍ភ្លេង'
  if (x > 1240 && y < 560) return 'ទីធ្លាមុខវត្ត'
  if (x > 1290 && y < 950) return 'មាត់ស្រះ'
  if (x > 850 && x < 1160 && y < 480) return 'ជ្រុងតម្បាញជិតផ្សារ'
  if (x > 560 && x < 880 && y > 800 && y < 1080) return 'ជ្រុងសិប្បកម្មដីឥដ្ឋ'
  if (x > 1100 && x < 1360 && y > 540 && y < 720) return 'កន្លែងរៀបចំនំ'
  if (x > 920 && y > 670) return 'ទីធ្លាសហគមន៍'
  if ((y < 420 && x < 1000) || (x < 420 && y < 670)) return 'ផ្លូវក្បែរវាលស្រែ'
  if (x > 420 && x < 950 && y < 680) return 'ផ្សារភូមិ'
  if (x < 560 && y > 770) return 'ផ្ទះ និងសួនច្បារ'
  return 'ផ្លូវក្នុងភូមិ'
}

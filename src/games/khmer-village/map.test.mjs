import test from 'node:test'
import assert from 'node:assert/strict'
import { INTERACTIONS, INTERACTION_RANGE, OBSTACLES, PLAYER_RADIUS, SPAWN, WORLD, findNearby, isWalkable, movePosition, safePosition, zoneAt } from './map.js'

test('every NPC, display, preparation item and optional place is reachable from home', () => {
  const step = 20
  const queue = [{ ...SPAWN }]
  const visited = new Set([`${SPAWN.x},${SPAWN.y}`])
  const reachable = new Set()
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const point = queue[cursor]
    const nearby = findNearby(point)
    if (nearby) reachable.add(nearby.id)
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const next = { x: point.x + dx, y: point.y + dy }
      const key = `${next.x},${next.y}`
      if (visited.has(key) || !isWalkable(next)) continue
      const actual = movePosition(point, dx, dy)
      if (Math.abs(actual.x - next.x) > .0001 || Math.abs(actual.y - next.y) > .0001) continue
      visited.add(key)
      queue.push(next)
    }
  }
  assert.ok(queue.length > 1000, 'the walkable map must have a connected exploration area')
  for (const entry of INTERACTIONS) assert.ok(reachable.has(entry.id), `${entry.id} must be selectable from a reachable location`)
  assert.equal(INTERACTIONS.filter(entry => entry.kind === 'npc').length, 12)
  assert.equal(INTERACTIONS.length, 28)
  assert.equal(new Set(INTERACTIONS.map(entry => entry.id)).size, INTERACTIONS.length)
})

test('chapter two workspaces preserve old routes and their own interaction targets', () => {
  const ids = ['farmer', 'paddy-display', 'rice-display', 'weaver', 'loom-display', 'cook', 'potter', 'pot-display', 'jar-display', 'craft-showcase']
  for (const id of ids) {
    const entry = INTERACTIONS.find(item => item.id === id)
    assert.ok(entry, `${id} exists for quest dialogue and map guidance`)
    assert.deepEqual(safePosition(entry), { x: entry.x, y: entry.y })
    assert.equal(findNearby(entry)?.id, id)
  }
  // Chapter one saves around these areas must not fall inside new obstructions.
  for (const position of [{ x: 280, y: 415 }, { x: 920, y: 360 }, { x: 1200, y: 650 }, { x: 700, y: 1150 }]) {
    assert.deepEqual(safePosition(position), position)
  }
})

test('chapter three learning stations stay on accessible dry ground without moving old boundaries', () => {
  const stations = ['musician', 'dance-guide', 'storyteller', 'boat-guide', 'heritage-showcase']
  assert.deepEqual(WORLD, { width: 1800, height: 1400 })
  assert.deepEqual(SPAWN, { x: 280, y: 1050 })
  for (const id of stations) {
    const entry = INTERACTIONS.find(item => item.id === id)
    assert.ok(entry, `${id} exists for chapter three dialogue and guidance`)
    assert.ok(isWalkable(entry), `${id} is on dry accessible ground`)
    assert.deepEqual(safePosition(entry), { x: entry.x, y: entry.y })
    assert.equal(findNearby(entry)?.id, id)
  }
  // A boat learning model sits beside the pond; the player never needs to enter it.
  const boat = INTERACTIONS.find(item => item.id === 'boat-guide')
  assert.equal(zoneAt(boat), 'ជ្រុងសិក្សាក្រុមទូក')
  assert.equal(isWalkable({ x: 1500, y: 700 }), false)
  for (const position of [{ x: 600, y: 1190 }, { x: 900, y: 1350 }, { x: 1420, y: 1000 }, { x: 1700, y: 675 }]) {
    assert.deepEqual(safePosition(position), position, 'old saves at new learning stations remain valid')
  }
})

test('movement cannot tunnel through a house, pond, or palm trunk after a slow frame', () => {
  for (const id of ['home-building', 'pond-water', 'palm-0']) {
    const obstacle = OBSTACLES.find(item => item.id === id)
    const from = { x: obstacle.x - PLAYER_RADIUS - 20, y: obstacle.y + obstacle.height / 2 }
    assert.ok(isWalkable(from))
    const next = movePosition(from, obstacle.width + PLAYER_RADIUS * 2 + 40, 0)
    assert.ok(isWalkable(next))
    assert.ok(next.x <= obstacle.x - PLAYER_RADIUS, `${id} blocks horizontal movement`)
  }
})

test('world boundaries stop movement and a blocked diagonal still slides along the wall', () => {
  const edge = movePosition({ x: 50, y: 50 }, -1000, -1000)
  assert.deepEqual(edge, { x: PLAYER_RADIUS, y: PLAYER_RADIUS })
  const otherEdge = movePosition({ x: WORLD.width - 50, y: WORLD.height - 50 }, 1000, 1000)
  assert.deepEqual(otherEdge, { x: WORLD.width - PLAYER_RADIUS, y: WORLD.height - PLAYER_RADIUS })
  const from = { x: 130, y: 860 }
  const next = movePosition(from, 50, 40)
  assert.ok(next.x <= 150 - PLAYER_RADIUS)
  assert.ok(next.y > from.y + 35)
  assert.ok(isWalkable(next))
})

test('nearby prompts respect range and collected objects cannot be interacted with again', () => {
  assert.equal(findNearby({ x: 20, y: 20 }), null)
  for (const entry of INTERACTIONS) {
    assert.ok(isWalkable(entry), `${entry.id} should be placed on accessible ground`)
    assert.equal(findNearby(entry)?.id, entry.id)
  }
  const flowers = INTERACTIONS.find(entry => entry.id === 'flowers')
  assert.notEqual(findNearby(flowers, ['flowers'])?.id, 'flowers')
  const nearest = findNearby(SPAWN)
  assert.ok(Math.hypot(nearest.x - SPAWN.x, nearest.y - SPAWN.y) < INTERACTION_RANGE)
})

test('position validation replaces non-finite and obstructed locations and clamps world edges', () => {
  for (const value of [null, {}, { x: NaN, y: 0 }, { x: 0, y: Infinity }, { x: '20', y: 20 }, { x: 200, y: 850 }]) assert.deepEqual(safePosition(value), SPAWN)
  assert.deepEqual(safePosition({ x: -100, y: -100 }), { x: PLAYER_RADIUS, y: PLAYER_RADIUS })
  assert.deepEqual(safePosition({ x: 600, y: 1000 }), { x: 600, y: 1000 })
  assert.ok(isWalkable(safePosition({ x: WORLD.width + 100, y: WORLD.height + 100 })))
})

export const STAGES = [
  { name: 'THE REEDBANKS', subtitle: 'A small promise, a long river.', duration: 28, speed: 145, hazardInterval: 1650, water: 0x123f49, bank: 0x173d36, accent: 0xf3c688 },
  { name: 'RAIN COUNTRY', subtitle: 'Keep the letters dry. Keep going.', duration: 28, speed: 175, hazardInterval: 1350, water: 0x163a50, bank: 0x203d3b, accent: 0x9ed2cf },
  { name: 'THE LAST LIGHT', subtitle: 'Somebody is still waiting.', duration: 28, speed: 205, hazardInterval: 1100, water: 0x202f4d, bank: 0x263b40, accent: 0xe7b6a0 },
]

export const PARCEL_QUOTA = 3
const MAX_OBJECTS = 24

export function createRun() {
  return {
    phase: 'ready', stage: 0, health: 3, parcelCount: 0, totalDelivered: 0,
    score: 0, elapsed: 0, totalElapsed: 0, surge: 100, surgeUntil: 0,
    invulnerableUntil: 0, nextParcelAt: 1000, nextHazardAt: 2400,
    player: { x: 480, y: 465 }, objects: [], cues: [], reason: '',
    nextObjectId: 1, lastMessage: '', messageUntil: 0, travelRemainder: 0,
  }
}

export function startRun(run) {
  if (run.phase === 'ready') run.phase = 'playing'
}

export function pauseRun(run) {
  if (run.phase === 'playing') run.phase = 'paused'
}

export function resumeRun(run) {
  if (run.phase === 'paused') run.phase = 'playing'
}

export function continueRun(run) {
  if (run.phase !== 'harbor') return false
  run.stage++
  run.phase = 'playing'
  run.elapsed = 0
  run.parcelCount = 0
  run.surge = 100
  run.surgeUntil = 0
  run.invulnerableUntil = 0
  run.nextParcelAt = 1000
  run.nextHazardAt = 2400
  run.player = { x: 480, y: 465 }
  run.objects = []
  run.lastMessage = ''
  run.messageUntil = 0
  run.reason = ''
  return true
}

export function activateSurge(run) {
  if (run.phase !== 'playing' || run.surge < 100) return false
  run.surge = 0
  run.surgeUntil = run.elapsed + 700
  run.cues.push('surge')
  return true
}

export function addRiverObject(run, type, x, y = -45) {
  if (run.objects.length >= MAX_OBJECTS) return null
  const object = { id: run.nextObjectId++, type, x, y, radius: type === 'parcel' ? 17 : type === 'rock' ? 24 : 34, passed: false, dead: false }
  run.objects.push(object)
  return object
}

function setMessage(run, text) {
  run.lastMessage = text
  run.messageUntil = run.elapsed + 2000
}

function safeParcelX(run, preferredX) {
  const hazards = run.objects.filter((object) => object.type !== 'parcel' && object.y < 110)
  const candidates = [preferredX, 210, 345, 480, 615, 750]
  return candidates.find((x) => hazards.every((hazard) => Math.abs(hazard.x - x) >= 95)) ?? preferredX
}

function lose(run, reason) {
  run.phase = 'lost'
  run.reason = reason
  run.cues.push('lose')
}

export function resolveArrival(run) {
  if (run.phase !== 'playing') return
  if (run.parcelCount < PARCEL_QUOTA) {
    lose(run, `The mailbag needed ${PARCEL_QUOTA} parcels. Follow the amber packages and try this route again.`)
    return
  }
  run.totalDelivered += run.parcelCount
  run.score += 300 + run.health * 50
  run.objects = []
  if (run.stage === STAGES.length - 1) {
    run.phase = 'won'
    run.cues.push('win')
  } else {
    run.phase = 'harbor'
    run.health = Math.min(3, run.health + 1)
    run.cues.push('harbor')
  }
}

export function stepRun(run, milliseconds, input = {}, random = Math.random) {
  if (run.phase !== 'playing') return
  const delta = Math.max(0, Math.min(milliseconds, 100))
  const seconds = delta / 1000
  const stage = STAGES[run.stage]
  run.elapsed += delta
  run.totalElapsed += delta
  run.surge = Math.min(100, run.surge + seconds * 20)
  const surging = run.elapsed < run.surgeUntil
  const dx = Number(Boolean(input.right)) - Number(Boolean(input.left))
  const dy = Number(Boolean(input.down)) - Number(Boolean(input.up))
  const length = Math.hypot(dx, dy) || 1
  const speed = surging ? 435 : 310
  run.player.x = Math.max(165, Math.min(795, run.player.x + dx / length * speed * seconds))
  run.player.y = Math.max(260, Math.min(540, run.player.y + dy / length * speed * seconds))
  run.travelRemainder += seconds * 10
  const travelScore = Math.floor(run.travelRemainder)
  run.score += travelScore
  run.travelRemainder -= travelScore

  if (run.elapsed >= run.nextParcelAt) {
    // The opening parcel comes to the boat; later parcels invite exploration.
    const preferredX = run.nextParcelAt === 1000 ? run.player.x : 210 + random() * 540
    const x = safeParcelX(run, preferredX)
    addRiverObject(run, 'parcel', x)
    run.nextParcelAt += 2300
  }
  if (run.elapsed >= run.nextHazardAt) {
    let x = 200 + random() * 560
    // Never stack a new hazard directly onto a collectible at the same entry.
    if (run.objects.some((object) => object.type === 'parcel' && object.y < 110 && Math.abs(object.x - x) < 95)) x = x < 480 ? 745 : 215
    addRiverObject(run, random() > 0.55 ? 'log' : 'rock', x)
    run.nextHazardAt += stage.hazardInterval
  }

  for (const object of run.objects) {
    object.y += stage.speed * seconds
    const distance = Math.hypot(run.player.x - object.x, run.player.y - object.y)
    if (distance < object.radius + 15) {
      if (object.type === 'parcel') {
        object.dead = true
        run.parcelCount++
        run.score += 100
        run.cues.push('pickup')
        setMessage(run, run.parcelCount === PARCEL_QUOTA ? 'Mailbag ready. Stay afloat until the village!' : 'Letter safely aboard. Keep following the amber glow.')
      } else if (surging) {
        object.dead = true
        run.score += 25
        setMessage(run, 'A little courage cuts through the current.')
      } else if (run.elapsed >= run.invulnerableUntil) {
        object.dead = true
        run.health--
        run.invulnerableUntil = run.elapsed + 1100
        run.cues.push('hit')
        setMessage(run, 'Steady now. Space activates your protective surge.')
        if (run.health <= 0) {
          lose(run, 'The current was too strong. Watch the rocks and use Space to surge through danger.')
          break
        }
      }
    }
    if (!object.passed && object.y > run.player.y + object.radius + 20) {
      object.passed = true
      if (object.type !== 'parcel' && !object.dead && Math.abs(object.x - run.player.x) < 85) run.score += 20
    }
  }
  run.objects = run.objects.filter((object) => !object.dead && object.y < 675)
  if (run.elapsed >= stage.duration * 1000 && run.phase === 'playing') resolveArrival(run)
}

export function snapshotRun(run) {
  const stage = STAGES[run.stage]
  let message = run.parcelCount >= PARCEL_QUOTA
    ? 'Mailbag ready. Hold your course until the village.'
    : `Collect ${PARCEL_QUOTA - run.parcelCount} more amber parcels before arrival.`
  if (run.lastMessage && run.elapsed < run.messageUntil) message = run.lastMessage
  if (run.phase === 'harbor') message = 'Delivery made. The village gives you a heart for the next crossing.'
  if (run.phase === 'won') message = 'Three villages. Every promise kept.'
  return {
    phase: run.phase, stage: run.stage, stageName: stage.name, stageSubtitle: stage.subtitle,
    health: run.health, parcelCount: run.parcelCount, quota: PARCEL_QUOTA,
    totalDelivered: run.totalDelivered, score: Math.floor(run.score),
    remaining: Math.max(0, Math.ceil(stage.duration - run.elapsed / 1000)),
    progress: Math.min(1, Math.floor(run.elapsed / (stage.duration * 10)) / 100),
    surge: Math.floor(run.surge), surging: run.phase === 'playing' && run.elapsed < run.surgeUntil,
    message, reason: run.reason,
  }
}

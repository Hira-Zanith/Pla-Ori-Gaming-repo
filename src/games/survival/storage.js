export const SURVIVOR_SAVE_KEY = 'pla-ori:last-survivor:v1'

function emptySave() {
  return { version: 1, bestScore: 0, longestSurvival: 0, bestKills: 0, runs: 0, muted: false }
}

function safeInteger(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value)))
    : 0
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}

function normalizeSave(value) {
  const save = emptySave()
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1) return save
  for (const field of ['bestScore', 'longestSurvival', 'bestKills', 'runs']) save[field] = safeInteger(value[field])
  if (typeof value.muted === 'boolean') save.muted = value.muted
  return save
}

export function readSurvivorSave(storage) {
  try {
    const raw = resolveStorage(storage)?.getItem(SURVIVOR_SAVE_KEY)
    return raw ? normalizeSave(JSON.parse(raw)) : emptySave()
  } catch {
    return emptySave()
  }
}

function persist(save, storage) {
  try { resolveStorage(storage)?.setItem(SURVIVOR_SAVE_KEY, JSON.stringify(save)) } catch {
    // A private session or exhausted quota must not interrupt play.
  }
  return save
}

export function saveSurvivorResult(result = {}, storage) {
  const save = readSurvivorSave(storage)
  save.bestScore = Math.max(save.bestScore, safeInteger(result?.score))
  save.longestSurvival = Math.max(save.longestSurvival, safeInteger(result?.elapsed))
  save.bestKills = Math.max(save.bestKills, safeInteger(result?.kills))
  save.runs = Math.min(Number.MAX_SAFE_INTEGER, save.runs + 1)
  return persist(save, storage)
}

export function saveSurvivorSettings(settings = {}, storage) {
  const save = readSurvivorSave(storage)
  if (typeof settings?.muted === 'boolean') save.muted = settings.muted
  return persist(save, storage)
}

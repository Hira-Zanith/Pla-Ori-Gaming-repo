export const MONSOON_SAVE_KEY = 'pla-ori:monsoon-post:v1'

function systemPrefersReducedMotion() {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true
  } catch {
    return false
  }
}

function emptySave() {
  return {
    version: 1,
    bestScore: 0,
    completedRuns: 0,
    totalRuns: 0,
    preferences: { muted: false, reducedMotion: systemPrefersReducedMotion() },
  }
}

function safeInteger(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value)))
    : 0
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function normalizeSave(value) {
  const result = emptySave()
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1) return result
  result.bestScore = safeInteger(value.bestScore)
  result.totalRuns = safeInteger(value.totalRuns)
  result.completedRuns = Math.min(result.totalRuns, safeInteger(value.completedRuns))
  if (typeof value.preferences?.muted === 'boolean') result.preferences.muted = value.preferences.muted
  if (typeof value.preferences?.reducedMotion === 'boolean') result.preferences.reducedMotion = value.preferences.reducedMotion
  return result
}

export function readMonsoonSave(storage) {
  try {
    const raw = resolveStorage(storage)?.getItem(MONSOON_SAVE_KEY)
    return raw ? normalizeSave(JSON.parse(raw)) : emptySave()
  } catch {
    return emptySave()
  }
}

function persist(save, storage) {
  try {
    resolveStorage(storage)?.setItem(MONSOON_SAVE_KEY, JSON.stringify(save))
  } catch {
    // Private browsing and storage quotas must never interrupt a round.
  }
  return save
}

export function writeMonsoonResult(result = {}, storage) {
  const save = readMonsoonSave(storage)
  save.bestScore = Math.max(save.bestScore, safeInteger(result?.score))
  save.totalRuns = Math.min(Number.MAX_SAFE_INTEGER, save.totalRuns + 1)
  if (result?.won === true) save.completedRuns = Math.min(save.totalRuns, save.completedRuns + 1)
  return persist(save, storage)
}

export function writeMonsoonPreferences(preferences = {}, storage) {
  const save = readMonsoonSave(storage)
  if (typeof preferences?.muted === 'boolean') save.preferences.muted = preferences.muted
  if (typeof preferences?.reducedMotion === 'boolean') save.preferences.reducedMotion = preferences.reducedMotion
  return persist(save, storage)
}

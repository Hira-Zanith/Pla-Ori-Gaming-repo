export const EMBER_SAVE_KEY = 'pla-ori:emberwake:v1'

function prefersReducedMotion() {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true
  } catch {
    return false
  }
}

function emptySave() {
  return {
    version: 1,
    progress: null,
    bestScore: 0,
    completions: 0,
    preferences: { muted: false, reducedMotion: prefersReducedMotion(), difficulty: 'normal' },
  }
}

function safeInteger(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value)))
    : 0
}

function normalizeProgress(progress) {
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return null
  if (!Number.isInteger(progress.level) || progress.level < 0 || progress.level > 2) return null
  if (progress.checkpoint !== 0 && progress.checkpoint !== 1) return null
  return {
    level: progress.level,
    checkpoint: progress.checkpoint,
    score: safeInteger(progress.score),
    deaths: safeInteger(progress.deaths),
    elapsed: safeInteger(progress.elapsed),
    gems: safeInteger(progress.gems),
  }
}

function mergePreferences(current, patch) {
  if (typeof patch?.muted === 'boolean') current.muted = patch.muted
  if (typeof patch?.reducedMotion === 'boolean') current.reducedMotion = patch.reducedMotion
  if (patch?.difficulty === 'normal' || patch?.difficulty === 'story') current.difficulty = patch.difficulty
}

function normalizeSave(value) {
  const save = emptySave()
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1) return save
  save.progress = normalizeProgress(value.progress)
  save.bestScore = safeInteger(value.bestScore)
  save.completions = safeInteger(value.completions)
  mergePreferences(save.preferences, value.preferences)
  return save
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function readEmberSave(storage) {
  try {
    const raw = resolveStorage(storage)?.getItem(EMBER_SAVE_KEY)
    return raw ? normalizeSave(JSON.parse(raw)) : emptySave()
  } catch {
    return emptySave()
  }
}

function persist(save, storage) {
  try {
    resolveStorage(storage)?.setItem(EMBER_SAVE_KEY, JSON.stringify(save))
  } catch {
    // A blocked save must not interrupt the current journey.
  }
  return save
}

export function saveEmberProgress(progress, storage) {
  const save = readEmberSave(storage)
  save.progress = normalizeProgress(progress)
  return persist(save, storage)
}

export function saveEmberPreferences(preferences = {}, storage) {
  const save = readEmberSave(storage)
  mergePreferences(save.preferences, preferences)
  return persist(save, storage)
}

export function completeEmberRun(result = {}, storage) {
  const save = readEmberSave(storage)
  save.bestScore = Math.max(save.bestScore, safeInteger(result?.score))
  save.completions = Math.min(Number.MAX_SAFE_INTEGER, save.completions + 1)
  save.progress = null
  return persist(save, storage)
}

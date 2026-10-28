import { normalizeProgress } from './progress.js'

// Keep the original key: normalizeProgress upgrades payload v1/v2 to v3 in memory.
// The next normal save persists v3; reading alone never rewrites a user's save.
export const KEY = 'pla-ori:khmer-village:v1'

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}

export function readProgress(storage) {
  try {
    const raw = resolveStorage(storage)?.getItem(KEY)
    return raw ? normalizeProgress(JSON.parse(raw)) : null
  } catch { return null }
}

export function writeProgress(state, storage) {
  try {
    const target = resolveStorage(storage)
    const valid = normalizeProgress(state)
    if (!target || !valid) return false
    target.setItem(KEY, JSON.stringify(valid))
    return true
  } catch { return false }
}

export function resetProgress(storage) {
  try {
    const target = resolveStorage(storage)
    if (!target) return false
    target.removeItem(KEY)
    return true
  } catch { return false }
}

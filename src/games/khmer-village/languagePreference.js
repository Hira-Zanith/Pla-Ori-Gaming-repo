export const DEFAULT_LANGUAGE = 'en'
export const LANGUAGE_KEY = 'pla-ori:khmer-village:language'
export const LANGUAGES = Object.freeze(['en', 'km'])

export function normalizeLanguage(value) {
  return LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}

export function readLanguage(storage) {
  try { return normalizeLanguage(resolveStorage(storage)?.getItem(LANGUAGE_KEY)) } catch { return DEFAULT_LANGUAGE }
}

export function writeLanguage(language, storage) {
  if (!LANGUAGES.includes(language)) return false
  try {
    const target = resolveStorage(storage)
    if (!target) return false
    target.setItem(LANGUAGE_KEY, language)
    return true
  } catch { return false }
}


import narrative from './locales/narrative.en.js'
import activities from './locales/activities.en.js'
import ui from './locales/ui.en.js'

import { DEFAULT_LANGUAGE, normalizeLanguage } from './languagePreference.js'
export { DEFAULT_LANGUAGE, LANGUAGE_KEY, LANGUAGES, normalizeLanguage, readLanguage, writeLanguage } from './languagePreference.js'

export const englishMessages = Object.freeze({ ...narrative, ...activities, ...ui })

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const phrases = Object.keys(englishMessages).filter(key => /[\u1780-\u17ff]/u.test(key)).sort((a, b) => b.length - a.length)
const phrasePattern = new RegExp(phrases.map(escapeRegex).join('|'), 'gu')

/** Khmer remains the authored source; translate display text, never saved IDs or actions. */
export function translate(text, language = DEFAULT_LANGUAGE) {
  if (typeof text !== 'string' || normalizeLanguage(language) === 'km' || !/[\u1780-\u17ff]/u.test(text)) return text
  if (Object.hasOwn(englishMessages, text)) return englishMessages[text]
  const trimmed = text.trim()
  if (Object.hasOwn(englishMessages, trimmed)) return text.replace(trimmed, englishMessages[trimmed])
  // Longest phrases win in composed labels such as a translated title plus its count.
  // One pass prevents an English translation from being translated again.
  return text.replace(phrasePattern, phrase => englishMessages[phrase])
}

import { useCallback, useMemo, useState } from 'react'
import { LANGUAGES, readLanguage, translate, writeLanguage } from './language.js'
import { localizeTree } from './localizeTree.js'
import { VillageLanguageContext } from './languageContext.js'

export default function VillageLanguageProvider({ children }) {
  const [language, setLanguage] = useState(readLanguage)
  const [storageUnavailable, setStorageUnavailable] = useState(false)
  const changeLanguage = useCallback(next => {
    if (!LANGUAGES.includes(next)) return
    setLanguage(next)
    setStorageUnavailable(!writeLanguage(next))
  }, [])
  const value = useMemo(() => ({
    language, changeLanguage, storageUnavailable,
    t: text => translate(text, language),
    localize: node => localizeTree(node, language),
  }), [language, changeLanguage, storageUnavailable])
  return <VillageLanguageContext.Provider value={value}>{children}</VillageLanguageContext.Provider>
}

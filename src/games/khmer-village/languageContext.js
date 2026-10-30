import { createContext, useContext } from 'react'

export const VillageLanguageContext = createContext(null)
export function useVillageLanguage() {
  const context = useContext(VillageLanguageContext)
  if (!context) throw new Error('VillageLanguageProvider is required')
  return context
}

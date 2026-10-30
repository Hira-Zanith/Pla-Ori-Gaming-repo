
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppHome from './AppHome'
import Games from './pages/Games'
import GameDetails from './pages/GameDetails'
import { readLanguage } from './games/khmer-village/languagePreference.js'

const SurvivalGame = lazy(() => import('./games/SurvivalGame'))
const CambodiaGame = lazy(() => import('./games/CambodiaGame'))
const MonsoonPost = lazy(() => import('./games/MonsoonPost'))
const Emberwake = lazy(() => import('./games/Emberwake'))
const KhmerVillage = lazy(() => import('./games/KhmerVillage'))

function VillageLoading() {
  const language = readLanguage()
  return <main lang={language} role="status" style={{ padding: '48px', color: '#f5f2ff' }}>{language === 'km' ? 'កំពុងរៀបចំភូមិ…' : 'Preparing the village…'}</main>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppHome />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/:id" element={<GameDetails />} />
        
        {/* GAMES */}
        <Route
          path="/play/khmer-village"
          element={
            <Suspense fallback={<VillageLoading />}>
              <KhmerVillage />
            </Suspense>
          }
        />
        <Route
          path="/play/last-survivor"
          element={
            <Suspense fallback={<main role="status" style={{ padding: '48px', color: '#f5f2ff' }}>Loading Last Survivor…</main>}>
              <SurvivalGame />
            </Suspense>
          }
        />
        <Route
          path="/play/angkor-lanterns"
          element={
            <Suspense fallback={<main role="status" style={{ padding: '48px', color: '#f5f2ff' }}>Loading Angkor Lanterns…</main>}>
              <CambodiaGame />
            </Suspense>
          }
        />
        <Route
          path="/play/monsoon-post"
          element={
            <Suspense fallback={<main role="status" style={{ padding: '48px', color: '#f5f2ff' }}>Loading Monsoon Post…</main>}>
              <MonsoonPost />
            </Suspense>
          }
        />
        <Route
          path="/play/emberwake"
          element={
            <Suspense fallback={<main role="status" style={{ padding: '48px', color: '#f5f2ff' }}>Loading Emberwake…</main>}>
              <Emberwake />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

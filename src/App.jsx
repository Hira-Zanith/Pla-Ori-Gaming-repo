
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppHome from './AppHome'
import Games from './pages/Games'
import GameDetails from './pages/GameDetails'
import SurvivalGame from './games/SurvivalGame'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppHome />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/:id" element={<GameDetails />} />
        
        {/* GAMES */}
        <Route 
        path="/play/last-survivor"
        element={<SurvivalGame />}
        />
      </Routes>
    </BrowserRouter>
  )
}

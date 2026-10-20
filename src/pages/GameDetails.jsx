
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Gamepad2 } from 'lucide-react'
import '../App.css'

const gameInfo = {
  'last-survivor': {
    title: 'LAST SURVIVOR',
    genre: 'SURVIVAL · ACTION',
    status: 'IN DEVELOPMENT',
    description:
      'Gather resources, explore the unknown, and survive as long as you can. This is the first original game planned for the PLA ORI universe.',
    image:
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=90',
  },
  'neon-velocity': {
    title: 'NEON VELOCITY',
    genre: 'RACING · ARCADE',
    status: 'PLANNED',
    description:
      'A concept for a fast-paced arcade racing experience in a neon-inspired world.',
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=90',
  },
  'lost-kingdom': {
    title: 'LOST KINGDOM',
    genre: 'ADVENTURE · RPG',
    status: 'PLANNED',
    description:
      'An adventure concept about discovering mysterious places and forgotten worlds.',
    image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=90',
  },
}

export default function GameDetails() {
  const { id } = useParams()
  const game = gameInfo[id]

  if (!game) {
    return (
      <main className="catalog-empty">
        <Gamepad2 size={40} />
        <h1>GAME NOT FOUND</h1>
        <Link className="button-primary" to="/games">
          <ArrowLeft size={16} /> BACK TO GAMES
        </Link>
      </main>
    )
  }

  return (
    <main className="detail-page">
      <div className="catalog-topline">
        <Link to="/games" className="back-home">
          <ArrowLeft size={15} /> All games
        </Link>
        <span>PLA ORI / {game.genre}</span>
      </div>

      <section
        className="detail-hero"
        style={{ backgroundImage: `url("${game.image}")` }}
      >
        <div className="detail-overlay" />
        <div className="detail-copy">
          <span className="catalog-genre">{game.genre}</span>
          <h1>{game.title}</h1>
          <span className="detail-status">{game.status}</span>
          <p>{game.description}</p>

          {id === 'last-survivor' ? (
            <Link to="/play/last-survivor" className="button-primary">
              <Gamepad2 size={17} /> OPEN GAME PROJECT
              <ArrowUpRight size={16} />
            </Link>
          ) : (
            <span className="button-secondary">COMING LATER</span>
          )}
        </div>
      </section>

      <section className="detail-info">
        <div>
          <span>DEVELOPER</span>
          <strong>PLA ORI GAMING</strong>
        </div>
        <div>
          <span>PLATFORM</span>
          <strong>WEB BROWSER</strong>
        </div>
        <div>
          <span>GENRE</span>
          <strong>{game.genre}</strong>
        </div>
      </section>
    </main>
  )
}

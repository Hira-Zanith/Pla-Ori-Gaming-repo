
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowUpRight, Gamepad2 } from 'lucide-react'
import angkorCover from '../games/cambodia/angkor-cover.svg'
import monsoonCover from '../games/monsoon/monsoon-cover.svg'
import emberwakeCover from '../games/emberwake/assets/forest-background.png'
import survivorCover from '../games/survival/survivor-cover.svg'
import villageCover from '../games/khmer-village/village-cover.svg'
import '../App.css'

const games = [
  {
    id: 'khmer-village',
    title: 'KHMER VILLAGE ADVENTURE',
    genre: 'Adventure',
    description: 'ដំណើរផ្សងព្រេងភូមិខ្មែរ · ស្គាល់អ្នកភូមិ ស្វែងយល់អំពីប្រពៃណី និងជួយរៀបចំការជួបជុំចូលឆ្នាំខ្មែរ។',
    status: 'PLAYABLE',
    playable: true,
    image: villageCover,
  },
  {
    id: 'emberwake',
    title: 'EMBERWAKE',
    genre: 'Platformer',
    description: 'Carry the last light through three perilous realms. Double jump, dash, battle the shadows, and confront the final guardian.',
    status: 'PLAYABLE',
    playable: true,
    image: emberwakeCover,
  },
  {
    id: 'monsoon-post',
    title: 'MONSOON POST',
    genre: 'Arcade',
    description: 'Steer a wooden mailboat through three stormy river crossings. Gather parcels, dodge driftwood, and bring the post home.',
    status: 'PLAYABLE',
    playable: true,
    image: monsoonCover,
  },
  {
    id: 'angkor-lanterns',
    title: 'ANGKOR LANTERNS',
    genre: 'Adventure',
    description: 'ពន្លឺអង្គរ · Gather fireflies, light three lanterns, and escape shadow wisps in a Cambodian-inspired twilight garden.',
    status: 'PLAYABLE PROTOTYPE',
    playable: true,
    image: angkorCover,
  },
  {
    id: 'last-survivor',
    title: 'LAST SURVIVOR',
    genre: 'Survival',
    description: 'Outlast three enemy types in a dark forest. Move, auto-fire, collect health packs, and chase your survival record.',
    status: 'PLAYABLE',
    playable: true,
    image: survivorCover,
  },
  {
    id: 'neon-velocity',
    title: 'NEON VELOCITY',
    genre: 'Racing',
    description: 'Speed through a neon-lit world of futuristic racing.',
    status: 'PLANNED',
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'lost-kingdom',
    title: 'LOST KINGDOM',
    genre: 'Adventure',
    description: 'Discover forgotten places and mysterious worlds.',
    status: 'PLANNED',
    image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85',
  },
]

const categories = ['All Games', 'Platformer', 'Arcade', 'Survival', 'Racing', 'Adventure']

export default function Games() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Games')

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesCategory =
        category === 'All Games' || game.genre === category
      const matchesSearch =
        `${game.title} ${game.genre} ${game.description}`
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesCategory && matchesSearch
    })
  }, [search, category])

  return (
    <main className="catalog-page">
      <div className="catalog-topline">
        <Link to="/" className="back-home">← Back to home</Link>
        <span>PLA ORI / GAMEVERSE</span>
      </div>

      <section className="catalog-hero">
        <div className="eyebrow">
          <span className="eyebrow-line" /> THE COLLECTION
        </div>
        <h1>FIND YOUR<br /><span>NEXT WORLD.</span></h1>
        <p>
          Every adventure starts somewhere.
          Find the world you want to explore.
        </p>

        <div className="catalog-stats">
          <div><strong>{games.length.toString().padStart(2, '0')}</strong><span>PROJECTS</span></div>
          <div><strong>{games.filter((game) => game.playable).length.toString().padStart(2, '0')}</strong><span>PLAYABLE GAMES</span></div>
          <div><strong>∞</strong><span>ADVENTURES</span></div>
        </div>
      </section>

      <section className="catalog-content">
        <div className="catalog-tools">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search games, genres..."
              aria-label="Search games"
            />
            <span>/</span>
          </div>

          <div className="category-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? 'filter active' : 'filter'}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-result-line">
          <span>AVAILABLE WORLDS</span>
          <span>{filteredGames.length.toString().padStart(2, '0')} RESULTS</span>
        </div>

        {filteredGames.length > 0 ? (
          <div className="catalog-grid">
            {filteredGames.map((game, index) => (
              <Link
                to={`/games/${game.id}`}
                className="catalog-card"
                key={game.id}
              >
                <div
                  className="catalog-image"
                  style={{ backgroundImage: `url("${game.image}")` }}
                >
                  <span className="catalog-number">0{index + 1}</span>
                  <span className="catalog-status">{game.status}</span>
                  <span className="catalog-open"><ArrowUpRight size={21} /></span>
                </div>
                <div className="catalog-card-body">
                  <span className="catalog-genre">{game.genre.toUpperCase()}</span>
                  <h2>{game.title}</h2>
                  <p>{game.description}</p>
                  <span className="catalog-discover">
                    DISCOVER GAME <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <Gamepad2 size={34} />
            <h2>NO WORLDS FOUND</h2>
            <p>Try another search or choose a different category.</p>
            <button
              className="button-primary"
              onClick={() => {
                setSearch('')
                setCategory('All Games')
              }}
            >
              RESET FILTERS
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

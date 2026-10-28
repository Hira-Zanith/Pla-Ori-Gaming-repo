
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Gamepad2 } from 'lucide-react'
import angkorCover from '../games/cambodia/angkor-cover.svg'
import monsoonCover from '../games/monsoon/monsoon-cover.svg'
import emberwakeCover from '../games/emberwake/assets/forest-background.png'
import survivorCover from '../games/survival/survivor-cover.svg'
import villageCover from '../games/khmer-village/village-cover.svg'
import '../App.css'

const gameInfo = {
  'khmer-village': {
    title: 'KHMER VILLAGE ADVENTURE',
    genre: 'ADVENTURE · KHMER CULTURE',
    status: 'PLAYABLE',
    description:
      'ដំណើរផ្សងព្រេងភូមិខ្មែរ — ដើរលេងក្នុងភូមិស្រមៃ និងបំពេញបេសកកម្ម ១២ ក្នុងជំពូក ៣។ ស្គាល់សំពះ ក្រមា សំពត់ និងការត្រៀមចូលឆ្នាំ រួចបន្តស្គាល់ស្រូវ ការត្បាញ អន្សមចេក សិប្បកម្មដីឥដ្ឋ ភ្លេង របាំ ស្រមោល និងទូកគំរូតាមសកម្មភាពសិក្សាសាមញ្ញ។ ប្រើ WASD ឬព្រួញដើម្បីដើរ និង E ឬ Space ដើម្បីនិយាយ។ មានប៊ូតុងទូរសព្ទ និងរក្សាទុកដំណើរ។ Save ចាស់អាចបន្តជំពូកទី ២ ក្រោយ Quest 4 និងជំពូកទី ៣ ក្រោយ Quest 8 ដោយមិនលេងឡើងវិញ។',
    image: villageCover,
    playPath: '/play/khmer-village',
  },
  emberwake: {
    title: 'EMBERWAKE',
    genre: 'PLATFORMER · ACTION ADVENTURE',
    status: 'PLAYABLE',
    description:
      'The last light is yours to carry. Explore three distinct platforming levels, cross dangerous gaps with a double jump and dash, and fight the creatures that stand in your way. Find checkpoints, save your progress, and face the guardian waiting at the end of the journey.',
    image: emberwakeCover,
    playPath: '/play/emberwake',
  },
  'monsoon-post': {
    title: 'MONSOON POST',
    genre: 'ARCADE · RIVER COURIER',
    status: 'PLAYABLE',
    description:
      'The river is rising. Three villages are waiting for their post. Guide a wooden mailboat through increasingly stormy crossings, collect at least three parcels on each leg, and avoid rocks and driftwood. Steer with WASD, arrow keys, or touch controls. Press Space for a brief protective surge, pause when you need a breath, and chase your best score.',
    image: monsoonCover,
    playPath: '/play/monsoon-post',
  },
  'angkor-lanterns': {
    title: 'ANGKOR LANTERNS',
    genre: 'ADVENTURE · CAMBODIA',
    status: 'PLAYABLE PROTOTYPE',
    description:
      'ពន្លឺអង្គរ — Explore a Cambodian-inspired twilight garden. Collect 12 fireflies to illuminate three lanterns, avoid shadow wisps, and dash to safety. Move with WASD or arrow keys, dash with Space, or use the touch controls.',
    image: angkorCover,
    playPath: '/play/angkor-lanterns',
  },
  'last-survivor': {
    title: 'LAST SURVIVOR',
    genre: 'SURVIVAL · ACTION',
    status: 'PLAYABLE',
    playPath: '/play/last-survivor',
    description:
      'Stay alive in an overgrown forest as increasingly dangerous enemies close in. Your weapon automatically targets the nearest threat: keep moving, make space, and collect health packs. Face crawlers, swift runners, and armoured brutes with WASD, arrow keys, or touch controls. Pause whenever you need, restart instantly, and beat the score and survival records saved on your device.',
    image: survivorCover,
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

          {game.playPath ? (
            <Link to={game.playPath} className="button-primary">
              <Gamepad2 size={17} /> PLAY NOW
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

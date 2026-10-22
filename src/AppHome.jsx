
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Gamepad2,
  Menu,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react'
import monsoonCover from './games/monsoon/monsoon-cover.svg'
import emberwakeCover from './games/emberwake/assets/forest-background.png'
import survivorCover from './games/survival/survivor-cover.svg'
import './App.css'

const featuredGames = [
  {
    id: 'emberwake',
    category: 'PLATFORMER · ACTION ADVENTURE',
    title: 'EMBERWAKE',
    description:
      'Carry the last light. Cross three forgotten realms, master your movement, and face the darkness beyond.',
    image: emberwakeCover,
    className: 'emberwake',
    status: 'PLAYABLE',
    playable: true,
  },
  {
    id: 'monsoon-post',
    category: 'ARCADE · RIVER COURIER',
    title: 'MONSOON POST',
    description:
      'Three villages. One wooden boat. Brave the monsoon and bring the post home.',
    image: monsoonCover,
    className: 'monsoon',
    status: 'PLAYABLE',
    playable: true,
  },
  {
    id: 'last-survivor',
    category: 'SURVIVAL · ACTION',
    title: 'LAST SURVIVOR',
    description:
      'Keep moving through the forest. Your weapon fires automatically; outlast the horde and find health packs to stay alive.',
    image: survivorCover,
    className: 'survivor',
    status: 'PLAYABLE',
    playable: true,
  },
  {
    id: 'neon-velocity',
    category: 'RACING · ARCADE',
    title: 'NEON VELOCITY',
    description:
      'Push your limits through a futuristic city built for speed.',
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85',
    className: 'velocity',
    status: 'COMING SOON',
  },
  {
    id: 'lost-kingdom',
    category: 'ADVENTURE · RPG',
    title: 'LOST KINGDOM',
    description:
      'Explore forgotten worlds and uncover the secrets left behind.',
    image:
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=85',
    className: 'kingdom',
    status: 'COMING SOON',
  },
]

export default function AppHome() {
  return (
    <main className="home-page">
      {/* Announcement bar */}
      <div className="announcement">
        <span className="announcement-dot" />
        THE NEXT ERA OF PLAY STARTS HERE
        <span className="announcement-arrow">↗</span>
      </div>

      {/* Navigation */}
      <header className="navbar">
        <Link to="/" className="brand" aria-label="PLA ORI Gaming Home">
          <span className="brand-icon">
            <Gamepad2 size={25} strokeWidth={2.3} />
          </span>

          <span className="brand-text">
            PLA ORI
            <span>GAMING</span>
          </span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Discover</Link>
          <Link to="/games">Games</Link>
          <a href="#our-world">Our World</a>
        </nav>

        <Link to="/games" className="nav-cta">
          EXPLORE GAMES
          <ArrowUpRight size={16} />
        </Link>

        <Link
          to="/games"
          className="mobile-menu"
          aria-label="Open games"
        >
          <Menu size={24} />
        </Link>
      </header>

      {/* Hero section */}
      <section className="hero">
        <div className="hero-background-grid" />
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="hero-content">
          <div className="hero-label">
            <Sparkles size={15} />
            <span>GAMING WITHOUT LIMITS</span>
          </div>

          <h1>
            PLAY
            <br />
            BEYOND
            <br />
            <span className="hero-highlight">LIMITS.</span>
          </h1>

          <p className="hero-description">
            Discover new worlds. Challenge yourself.
            <br className="desktop-break" />
            Be part of a new generation of gaming.
          </p>

          <div className="hero-actions">
            <Link to="/games" className="button-primary">
              DISCOVER GAMES
              <ArrowRight size={18} />
            </Link>

            <a href="#our-world" className="button-secondary">
              OUR UNIVERSE
              <ArrowDown size={16} />
            </a>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="stat-number">{featuredGames.length.toString().padStart(2, '0')}</span>
              <span className="stat-label">FEATURED GAMES</span>
            </div>

            <div className="stat-divider" />

            <div className="hero-stat">
              <span className="stat-number">∞</span>
              <span className="stat-label">POSSIBILITIES</span>
            </div>

            <div className="stat-divider" />

            <div className="hero-stat">
              <span className="stat-number">24<span>/7</span></span>
              <span className="stat-label">GAME ON</span>
            </div>
          </div>
        </div>

        {/* CSS artwork */}
        <div className="hero-art" aria-label="Gaming-inspired forest artwork">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun" />

          <div className="art-mountain mountain-back" />
          <div className="art-mountain mountain-middle" />
          <div className="art-mountain mountain-front" />

          <div className="art-forest forest-back" />
          <div className="art-forest forest-front" />

          <div className="art-character">
            <div className="character-glow" />
            <div className="character-head" />
            <div className="character-body" />
            <div className="character-arm character-arm-left" />
            <div className="character-arm character-arm-right" />
            <div className="character-leg character-leg-left" />
            <div className="character-leg character-leg-right" />
          </div>

          <div className="art-coordinate">
            <span>LOCATION UNKNOWN</span>
            <span>SECTOR 001 / 2049</span>
          </div>

          <div className="art-side-label">ENTER THE UNKNOWN</div>
        </div>

        <div className="hero-bottom-label">
          <span>SCROLL TO EXPLORE</span>
          <span className="scroll-line" />
        </div>

        <div className="hero-index">P.O.G — 001</div>
      </section>

      {/* Moving ticker */}
      <section className="ticker" aria-label="Gaming values">
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, index) => (
            <div className="ticker-group" key={index}>
              <span>PLAY DIFFERENT</span>
              <Zap size={19} />
              <span>THINK BIGGER</span>
              <Zap size={19} />
              <span>LEVEL UP</span>
              <Zap size={19} />
              <span>CREATE YOUR WORLD</span>
              <Zap size={19} />
            </div>
          ))}
        </div>
      </section>

      {/* Featured games */}
      <section className="featured-section" id="games">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE COLLECTION
            </div>

            <h2>
              CHOOSE YOUR
              <br />
              <span className="text-accent">NEXT WORLD.</span>
            </h2>
          </div>

          <div className="section-heading-right">
            <p>
              Every game is a new adventure.
              <br />
              Find the world that fits you.
            </p>

            <Link to="/games" className="text-link">
              VIEW ALL GAMES
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <div className="featured-grid">
          {featuredGames.map((game, index) => (
            <Link
              to={`/games/${game.id}`}
              className={`game-card ${game.className}`}
              key={game.id}
            >
              <div className="game-card-image">
                <img src={game.image} alt={game.title} loading="lazy" />

                <div className="game-card-overlay" />

                <span className="game-number">{String(index + 1).padStart(2, '0')}</span>

                <span
                  className={`game-status ${
                    game.playable || game.id === 'last-survivor' ? 'status-active' : ''
                  }`}
                >
                  <span className="status-dot" />
                  {game.status}
                </span>

                <span className="game-card-arrow">
                  <ArrowUpRight size={22} />
                </span>
              </div>

              <div className="game-card-content">
                <span className="game-category">{game.category}</span>

                <h3>{game.title}</h3>

                <p>{game.description}</p>

                <span className="game-card-link">
                  DISCOVER GAME
                  <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="catalog-footer">
          <span>MORE WORLDS ARE IN DEVELOPMENT</span>
          <span className="catalog-footer-line" />
          <span>STAY TUNED ↗</span>
        </div>
      </section>

      {/* Our world */}
      <section className="manifesto-section" id="our-world">
        <div className="manifesto-visual">
          <div className="manifesto-circle circle-outer" />
          <div className="manifesto-circle circle-middle" />
          <div className="manifesto-circle circle-inner" />

          <div className="manifesto-icon">
            <Gamepad2 size={55} strokeWidth={1.3} />
          </div>

          <span className="manifesto-orbit-label">PLAY · DISCOVER · CREATE</span>
          <span className="manifesto-visual-index">FIG. 001</span>
        </div>

        <div className="manifesto-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            MORE THAN A GAME
          </div>

          <h2>
            BUILT FOR
            <br />
            THE <span className="text-accent">PLAYERS.</span>
          </h2>

          <p>
            PLA ORI GAMING is a growing gaming platform built around
            exploration, creativity, and unforgettable experiences.
            Discover games, enter new worlds, and join us as we build
            something different.
          </p>

          <div className="manifesto-points">
            <div className="manifesto-point">
              <span className="point-icon">
                <Gamepad2 size={20} />
              </span>

              <div>
                <h4>PLAY</h4>
                <p>Jump into new gaming experiences.</p>
              </div>
            </div>

            <div className="manifesto-point">
              <span className="point-icon">
                <Sparkles size={20} />
              </span>

              <div>
                <h4>DISCOVER</h4>
                <p>Find your next favorite world.</p>
              </div>
            </div>

            <div className="manifesto-point">
              <span className="point-icon">
                <Trophy size={20} />
              </span>

              <div>
                <h4>CREATE</h4>
                <p>Be part of what comes next.</p>
              </div>
            </div>
          </div>

          <Link to="/games" className="button-primary">
            ENTER OUR WORLD
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Call to action */}
      <section className="final-cta">
        <div className="cta-glow" />

        <div className="eyebrow">
          <span className="eyebrow-line" />
          YOUR NEXT ADVENTURE STARTS HERE
        </div>

        <h2>
          READY TO
          <br />
          <span className="text-accent">PLAY?</span>
        </h2>

        <Link to="/games" className="button-primary">
          EXPLORE ALL GAMES
          <ArrowRight size={18} />
        </Link>

        <p>PLAY. DISCOVER. CREATE.</p>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <Link to="/" className="brand footer-brand">
          <span className="brand-icon">
            <Gamepad2 size={24} strokeWidth={2.3} />
          </span>

          <span className="brand-text">
            PLA ORI
            <span>GAMING</span>
          </span>
        </Link>

        <p>BUILT FOR THE NEXT GENERATION OF PLAY.</p>

        <div className="footer-links">
          <Link to="/">HOME</Link>
          <Link to="/games">GAMES</Link>
          <a href="#our-world">OUR WORLD</a>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PLA ORI GAMING</span>
          <span>PLAY. DISCOVER. CREATE.</span>
        </div>
      </footer>
    </main>
  )
}

# LAST SURVIVOR

The existing PLA ORI GAMING survival game, extended into a local single-player
MVP. Play at `/play/last-survivor`, or choose LAST SURVIVOR from the website.

## Playing

- Choose **Play** to begin with 100 HP.
- Move with **WASD**, **arrow keys**, or the on-screen touch movement control.
- The weapon automatically aims and fires at the nearest enemy within range.
- Press **Escape** or **P**, or use the pause button, to pause and resume.
- After Game Over, choose **Play again** or press **R** for a fresh run.
- Return to the game details or catalog through the page links.

Keep moving and leave room to escape. Crawlers are steady threats, runners are
faster but fragile, and brutes are slower with more HP and stronger contact
damage. Spawn frequency, enemy speed, and encounter size increase over time.
Enemies spawn at safe distances from the player. Brief invulnerability and
knockback prevent an overlap from draining all health in a single frame.

Health packs heal 25 HP, capped at 100. Packs remain available when health is
full and expire after 30 seconds. A nearby health cache appears periodically,
and defeated enemies can also drop one. The score combines survival time and
enemy kills. There is no win timer: survive as long as possible.

## Records and sound

Best score, longest survival, best kill count, completed run count, and sound
preference use `pla-ori:last-survivor:v1` in localStorage. Records are saved
when a run ends. Corrupt, missing, or blocked storage never prevents play;
records cannot survive a reload when the browser denies storage.

Sound is synthesized locally and only unlocks following user interaction.
Mute stops active sound effects. Voices and cue frequency are bounded, and
navigation destroys the audio context. No external audio or image download is
required. The cover is an original local SVG; gameplay textures are procedural.

## Implementation

- `../SurvivalGame.jsx`: React lifecycle, HUD, menus, records, touch control,
  viewport handling, and navigation.
- `../SurvivalGame.css`: the responsive game presentation.
- `SurvivalScene.js`: Phaser textures, scene rendering, camera, effects, input,
  and scene cleanup.
- `engine.js`: deterministic simulation, movement, combat, spawning, pickups,
  scoring, and phase transitions.
- `storage.js`: validated versioned records and preferences.
- `audio.js`: gesture-unlocked sound effects and resource cleanup.
- `survivor-cover.svg`: original forest cover used by the site and game menu.

React sends `survivor:command`; the scene publishes `survivor:state` and
`survivor:sound`. The engine uses bounded frame deltas and fixed substeps with
swept bullet collisions. Enemy, bullet, pickup, effect, and sound counts are
limited to keep sustained runs manageable. Restart creates a fresh run and
disposes old sprites; there are no independent spawn interval loops.

### React / Phaser contract

- Commands: `{ type: 'start' | 'restart' | 'pause' | 'resume' | 'release' }`.
  Touch movement uses `{ type: 'move', x, y }`, with each axis in `[-1, 1]`;
  the engine normalizes the combined direction. `release` clears both touch
  and keyboard state.
- State: `{ phase, health, maxHealth, elapsed, kills, score, wave,
  enemyCount, bulletCount, healthPickupCount, invulnerable, weaponRange }`.
  Phases are `ready`, `playing`, `paused`, and `gameover`; `elapsed` is in
  whole seconds. React saves a result once on the transition to `gameover`.
- Sound: `{ cue }`, where `cue` is `shot`, `hit`, `kill`, `pickup`, `wave`,
  or `gameover`. React owns the audio adapter and saved mute preference.
- The optional `survivor:reducedMotion` Phaser registry flag reduces visual
  effects. Reduced motion follows the player's browser preference.

The world is 1800 × 1400 units. Enemies spawn at least 380 units from the
player; the weapon targets enemies within 360 units. Limits are 70 enemies,
48 projectiles, 6 health packs, 96 visual sparks, and 10 simultaneous audio
voices. Simulation steps are at most 1/120 second, with at most 100 ms of
simulation per rendered frame to avoid a catch-up spiral after a stall.

The project uses its installed React, Vite, and Phaser packages. No additional
dependencies, backend, accounts, or online leaderboard are required.

## Local commands

Run from the project root:

```sh
npm run dev
npm run lint
npm run build
node --test src/games/survival/engine.test.mjs src/games/survival/storage.test.mjs src/games/survival/audio.test.mjs
```

Focused tests cover movement normalization and boundaries, targeting and swept
hits, damage invulnerability, pickups, spawn safety and caps, pause and game
over, records and corrupt/denied storage, and audio unlock/mute/cleanup.

## Verification (2026-10-23)

- `npm run lint` and `npm run build` passed.
- All 35 focused tests passed: 20 simulation, 8 storage, and 7 audio tests.
- Browser checks confirmed start, keyboard movement, automatic kills, contact
  damage, health-pack collection (88 to 100 HP with `+12 HP` feedback),
  pause/resume, Game Over, and restart with a reset timer, kills, and health.
- Saved records and mute preference persisted after reload. Navigating to
  game details removed the canvas; returning created exactly one fresh canvas.
- Tested narrow portrait layouts, landscape resizing, on-screen directional
  buttons, touch-friendly pause, and fullscreen entry/exit. No browser console
  errors were captured during these checks.

The build reports two existing warnings outside the game changes: a late font
`@import` in `src/index.css`, and the shared Phaser chunk exceeding 500 kB.

Automated tests verify the exact invulnerability window and blocked/corrupt
storage behavior. Automatic pausing on document visibility loss is implemented
but was not independently exercised by the browser automation. Actual phone
hardware and mobile-browser fullscreen behavior still need device playtesting;
viewport checks cannot establish performance or audio behavior on every device.

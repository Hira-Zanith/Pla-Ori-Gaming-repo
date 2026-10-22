# Monsoon Post

An original indie river courier game for Pla Ori Gaming. A small wooden mailboat
carries letters through three increasingly stormy crossings: The Reedbanks,
Rain Country, and The Last Light.

Play at `/play/monsoon-post`, or find it in the home page and Games catalog.

## The complete run

- Each crossing lasts 28 seconds of active play. Bring at least three amber
  parcels to the village before the crossing ends.
- Rocks and driftwood cost one of three hearts. A short invulnerability window
  prevents repeated damage from a single collision.
- Surge gives 700 ms of protection and faster steering. Its charge refills
  over five seconds of active play.
- A successful delivery restores one heart, awards a delivery bonus, and opens
  the harbor screen. Continue to begin the next crossing.
- Deliver to all three villages to finish the run. A missing quota or zero
  hearts ends the run with an explanation and immediate replay.
- Extra parcels, close calls, and successful surges add to the score.

## Controls and preferences

| Input | Action |
| --- | --- |
| WASD / arrow keys | Steer in four directions |
| Space / Surge button | Protective surge |
| P | Pause / resume |
| Escape | Pause |
| R after a result | Replay |
| Direction buttons | Pointer or touch steering; hold to move |

Leaving the window or hiding the tab pauses the game. Sound is synthesized
locally with Web Audio and starts only after a user gesture. The sound button
and reduced-effects setting persist locally. On first use, reduced effects
respect the system's reduced-motion preference.

Best score, finished-run statistics, and preferences are stored under
`pla-ori:monsoon-post:v1`. Unavailable, corrupt, or full browser storage does not
interrupt play. Scores remain local to the device; there is no online leaderboard.

## Source layout

- `../MonsoonPost.jsx`: React lifecycle, menus, HUD, touch controls, fullscreen,
  preferences, and result persistence.
- `../MonsoonPost.css`: scoped interface styles and responsive layouts.
- `MonsoonScene.js`: Phaser art, rendering, keyboard input, and lifecycle.
- `rules.js`: independent game simulation, collisions, stages, score, and snapshots.
- `audio.js`: synthesized sound cues, mute, bounded voices, and audio cleanup.
- `storage.js`: validated save format and safe persistence.
- `monsoon-cover.svg`: local cover artwork shared by the catalog and home page.

The scene publishes `monsoon:state` snapshots and `monsoon:audio` cues. React
sends `monsoon:command` actions. Rendering and simulation pause independently
of React menus, so resuming does not require remounting the canvas.

All game art and sound are local and generated with code. This feature uses the
project's installed Phaser 3.90.0 and adds no packages.

## Validation

From the repository root:

```sh
npm run lint
npm run build
node --test src/games/monsoon/rules.test.mjs src/games/monsoon/storage.test.mjs src/games/monsoon/audio.test.mjs
```

The rules suite covers movement, pause, pickup scoring, damage, surge, quotas,
all chapter transitions, victory, and object limits. Storage and audio suites
cover malformed data, denied storage, saved preferences, lazy audio activation,
mute, voice limits, and teardown. Browser checks are still needed when changing
canvas rendering, input, fullscreen, or responsive layout.

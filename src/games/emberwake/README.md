# EMBERWAKE: The Last Light

A complete local 2D action-platformer campaign for Pla Ori Gaming. Carry a small
flame through three authored chapters, recover three ember sigils in each, and
defeat the Ashen Warden to rekindle the final beacon.

Play at `/play/emberwake`, or open it from Home or the Platformer catalog filter.

## Campaign

1. **Mosswake Forest** introduces the double jump, high paths, shades, and beacons.
2. **The Sunken Keep** adds wider crossings and more demanding platform routes.
3. **The Cinder Crown** ends in a telegraphed charge/projectile guardian encounter.

Every chapter has three mandatory sigils, optional gems, healing pickups, a
midpoint checkpoint, and a gate that explains any missing objective. Levels
have authored geometry and encounters rather than an endless timer loop.

## Movement and combat

| Input | Action |
| --- | --- |
| A/D or Left/Right | Move |
| Space, W, or Up | Jump; press again in the air for a double jump |
| J or X | Melee attack |
| Shift or K | Short protective dash |
| P | Pause or resume |
| Escape | Pause |
| R when fallen | Return to the last checkpoint |

Touch controls offer left/right, jump, attack, and dash. Actions activate on
pointer down so moving jumps remain responsive. Keyboard input is scoped to the
game world, leaving menu buttons and settings usable with standard keyboard
navigation. Focus loss releases held controls; hiding the window pauses play.

Jump buffering, coyote time, fixed simulation substeps, shared hit invulnerability,
clear hazard silhouettes, and unlimited checkpoint retries make failure
recoverable. Story difficulty makes combat more forgiving; Adventurer is the
normal challenge. Difficulty changes apply on a fresh journey, checkpoint
restart, or chapter transition.

## Progress and settings

Checkpoint and chapter entrance saves use `pla-ori:emberwake:v1` in localStorage.
Continue restores the latest safe position. Earlier required sigils are restored
at midpoint checkpoints, preventing an inaccessible-objective softlock. Respawns
restore checkpoint score and pickups so repeated death cannot farm gems.
Completing a chapter saves the next chapter entrance immediately.

Victory clears the active campaign save and records the highest completion
score and completion count. Sound, reduced effects, and difficulty persist.
Initial reduced effects follow the system preference. Corrupt or unavailable
browser storage falls back safely without preventing play.

This is a local single-player game; the save is device-specific. It has no
account, cloud save, purchases, or online leaderboard.

## Source

- `../Emberwake.jsx` and `../Emberwake.css`: interface, HUD, menus, native settings
  dialog, responsive canvas, fullscreen, touch input, audio, and persistence.
- `levels.js`: authored collision geometry, pickups, checkpoints, and encounters.
- `engine.js`: deterministic platforming, combat, campaign rules, and save events.
- `EmberwakeScene.js`: Phaser rendering, textures, animations, camera, input,
  particles, and scene lifecycle.
- `storage.js`: validated, versioned persistence.
- `audio.js`: cue adapter for the project's gesture-unlocked, bounded synth audio.
- `assets/forest-background.png`: original generated environment artwork.
- `ART.md`: exact image generation prompt, provenance, and saved asset details.

The scene publishes `ember:state`, `ember:save`, and `ember:sound`. React sends
`ember:command` events. No game internals or cheat controls are exposed in the UI.
The project uses its installed Phaser 3.90.0; this feature adds no packages.

## Validation

```sh
npm run lint
npm run build
node --test src/games/emberwake/engine.test.mjs src/games/emberwake/storage.test.mjs
```

The engine suite includes real-input completion of the entire Story campaign,
guardian defeat with normal health, reachability, checkpoint continuation,
anti-farming, phase transitions, buffered/double jumps, dash, and keyboard-repeat
handling. Storage tests cover checkpoint validation, progress preservation,
preferences, completion records, corrupt data, and denied storage.

Manual browser checks should accompany changes to rendering or UI: start,
pause/resume, settings focus, fullscreen settings/exit controls, phone layout,
touch actions, saving/reloading, and catalog-to-play navigation. Human playtests
remain useful for tuning Adventurer difficulty and device-specific controls.

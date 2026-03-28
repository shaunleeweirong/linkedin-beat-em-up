# Learnings

## 2026-03-28 Session Start
- KickPunch uses Phaser CE 2.9.2, Webpack 3, JavaScript, 240×160 resolution
- Lowercase filenames: hero.js, npc.js, gameplay.js, etc.
- No globals file - constants spread across files
- No existing tests
- Git LFS needed for audio files
- Node/Webpack 3 compatibility issues on modern Node expected

## 2026-03-28T20:36:00+08:00 Task 1 verification
- Repo contents are present at project root, not nested in a subdirectory
- package.json scripts use NODE_OPTIONS=--openssl-legacy-provider for Webpack 3 compatibility
- .nvmrc is set to Node 22 in the current environment
- Production build emits dist/index.html successfully
- Audio assets are real M4A files, not unresolved Git LFS pointers

## 2026-03-28 Task 3 asset audit
- OpenGameArt `punchingqueen_gfx.zip` extracts cleanly into `src/assets/new/` and contains 61 exported runtime assets plus 20 source art files
- The pack is sized for a 320x180 game; the main player sprite is 74x75 per frame and the enemy is 76x58, both larger than KickPunch's approximate 32 px visible character scale
- Queen provides walk, hurt, death, jab, hook, uppercut, jump, throw, powered variants, and win poses, but no dedicated idle or kick animation
- Fist-Bot provides walk, hurt, and jab only; explosion FX can stand in for enemy death for MVP
- Background art is precomposed scrolling strips (`stage_bg`, `stage_bg2`, `stage_fg`) rather than modular tiles

## 2026-03-28 Task 2 Jest setup
- Jest 23.6.0 and babel-jest 23.6.0 work with the project's babel-core 6.26.0 stack; newer Jest would require Babel 7
- Jest needed `testEnvironment: 'jsdom'` because `src/globals.js` reads `window.location` and `localStorage` during module import
- Mapping both `phaser` and `phaser-ce` to a setup mock avoids Phaser runtime dependency issues for module imports in tests

## 2026-03-28 Task 7 keyboard-only controls cleanup
- `src/controls.js` can stay API-compatible for hero/options code by keeping the same directional and attack getters while removing all pad state access.
- Intro skip flow and bootstrap were the only runtime state files that still depended on Phaser gamepad setup after control cleanup.
- Jest setup and the Phaser CE mock both carried removable gamepad scaffolding once `Controls` stopped reading `game.input.gamepad`.

## 2026-03-28 Task 5 PowerUpManager
- PowerUpManager is pure JS (no Phaser) with ES6 export default, works with babel-jest transform
- getRemainingTime needs currentTime as parameter since module has no internal clock
- gameTimeMock works well for time-based tests: reset() in beforeEach, advance(ms) to simulate passage
- Stacking rules: same type refreshes timer (no multiplier stack), different types combine (2.0x for both)
- 12 test cases cover activation, multiplier, stacking, expiry, callbacks, timer refresh, getRemainingTime

## 2026-03-28 Task 4 ComboSystem
- ComboSystem is a pure JS state machine: IDLE → JAB1 → JAB2 → UPPERCUT → RECOVERY → IDLE
- Only 'punch' input advances the chain; kick/other inputs are ignored
- Time is passed as parameter (no Phaser dependency) — `input(action, currentTime)` and `update(currentTime)`
- Window expiry: if input() is called past window, combo restarts at jab1 (not idle); update() resets to idle
- Uppercut → update() transitions to RECOVERY; after recoveryDuration ms, another update() resets to IDLE
- Inputs during UPPERCUT or RECOVERY states are silently ignored
- 21 tests covering: single/double/triple punch, timeout, non-punch input, reset, spam, recovery flow, callbacks, boundary cases, custom windows, STATES export
- ES6 `export default class` + named `export { STATES }` works fine with babel-jest 23.6.0 + babel-core 6.26.0

## 2026-03-28 Task 6 WaveManager
- WaveManager is pure JS state machine: SCROLLING → FIGHTING → CLEARED → SCROLLING
- Softlock prevention: update() initializes fightStartTime on first call after trigger, then force-clears after 60s
- Wave definitions enriched at construction with index/triggered/cleared tracking fields
- _clearWave transitions through CLEARED then immediately back to SCROLLING so next wave can trigger
- On softlock, both onSoftlockClear and onWaveCleared callbacks fire (softlock first)
- getRemainingWaves() filters untriggered waves — used by Task 15 for end-of-stage detection
- 13 test cases: trigger/no-trigger, lock/unlock, clear, double-trigger prevention, sequential waves, softlock, callbacks, getRemainingWaves, edge cases (empty constructor, ignored inputs)

## 2026-03-28 Task 8 Sprite Atlas
- `sharp` works well for atlas building: read raw → extract → composite pipeline
- Source Aseprite JSONs use hash format (`"frames": {"Name N.ase": {...}}`) with frame coords, not array
- New atlas uses JSON Array format (`"frames": [{"filename": "...", "frame": {...}}]`) matching existing sprites.json
- Atlas is 1406x231 with 70 frames across 3 rows: hero (row 1), enemy+explosion (row 2), pickups+effects (row 3)
- Row height is determined by tallest frame in that row (explosion frames are 129x117, taller than fistbot's 58)
- Frame naming: `{entity}_{action}_{NN}` with 2-digit zero-padded numbers (matches Phaser.Animation.generateFrameNames)
- Duplicate frame reuse: same source pixel data placed at different atlas positions with different names (hero_kick = hero_jab2, hero_idle = hero_walk, enemy_idle = enemy_walk, pickup_health = pickup_engagement)
- Script at `scripts/build-atlas.js` is deterministic and re-runnable

## 2026-03-28 Task 9 Sprite Integration
- Preloader atlas format: both old and new atlas JSON use array format (`"frames": [...]`), so `TEXTURE_ATLAS_JSON_ARRAY` is correct (Phaser CE also auto-detects)
- Atlas key must stay `atlas_sprites` — it's referenced throughout the codebase via string literals
- Hero sprite: 74x75px (was ~48x48), Enemy sprite: 76x58px (was ~48x48) — hitboxes scaled proportionally
- Gloria and Dido entities have no new art — used hero_idle frames as placeholders (Task 12 will address)
- `door` and `hand` sprite frames don't exist in new atlas — used `pickup_health_01` as placeholder
- Resolution change 240x160 → 320x180: TileMapConsts FG_Y scaled 123→138, WALK_CONSTRAINT_Y 96→108 (proportional to height ratio 180/160)
- webpack build process hangs after completion on macOS — the dist/ output is correct, just the node process doesn't exit. Use timeout wrapper or check dist/ contents
- All 5 enemy types (p1, pii, k1, k2, arkian) share identical fistbot frames — differentiation deferred to Task 12
- Collectables in TileMapConsts remapped: food items → `pickup_health_01/04/07/10` (different frame indices for variety)

## 2026-03-28 Task 10 Combo System Integration into Hero
- ComboSystem constructor takes positional args `(comboWindow, recoveryDuration)` not an options object — constructed as `new ComboSystem(400, 300)`
- `onComboStep` callback receives `(stepName, currentTime)` — two args, not one
- Old punch logic set damage/checkHits in `onComplete` handler; combo system sets them immediately in `_executeComboStep` (called by onComboStep callback)
- Combo jab animations (jab1/jab2/uppercut) onComplete handlers only call `.stop(true)` — no damage setting since `_executeComboStep` already handles it
- Kick remains entirely independent of combo system — still uses the old pattern (play anim → onComplete sets damage/checkHits)
- Hitstop works by decrementing `_hitstopTimer` using `game.time.elapsed` and returning false to freeze the entire update loop
- Hitstop is triggered in the `arcade.collide` callback — `this._hitstopTimer = this._hitstopDuration`
- Combo state reset check: `comboState === STATES.IDLE && isAttacking && !checkHits` — the `!checkHits` guard prevents clearing isAttacking before hit detection runs
- Punch input while already attacking (`else if` branch) feeds into combo system for chain continuation
- `this.getAttackSpeedMultiplier = () => 1.0` is the Task 12 integration point for PowerUpManager
- Legacy `punch` animation kept in anims dict (maps to jab1 frame) but no longer played by combo system

## 2026-03-28 Task 10 Stage Tilemap
- act1.json tile layers use base64 encoding (Buffer of uint32LE GIDs) — linkedin-stage.json must match this format
- Tileset definition must be copied exactly from act1.json: columns:11, firstgid:1, imageheight:384, imagewidth:528, tilecount:88, name:"gd-tileset"
- LinkedIn stage: 35×5 tiles = 1680px wide (~5.25 screens at 320px) vs original 25×5 = 1200px
- Hotpoints at x=384, 672, 1056, 1344 — spaced across the wider map for 4 wave encounters
- Wave difficulty progression: 2×P1 → 2×P1+1×K1 → 2×P1+2×K1 → 2×P1+2×K1+1×K2
- nextLevelOffset = 33 * TILE_SIZE + TILE_SIZE/2 (for 35-tile map, leaving ~1 tile margin)
- End-of-stage routes to `this.state.start('victory')` — victory state doesn't exist yet (Task 15)
- Power-up collectables (brandAwareness, engagement) added to TileMapConsts.COLLECTABLES with powerUp:true flag
- updatePlayerCollisions() treats all collectables as food — Task 12 will override for power-ups
- Tile GIDs from act1.json: Row 0 bg uses 12/15/16, Row 2 uses 36-39 (sidewalk upper), Rows 3-4 use 47-50 (sidewalk), foreground row 2 uses 30/35/45/46/51/52/56-58 (curb)

## 2026-03-28 Task 12 Power-Up Pickup Wiring
- PowerUpManager constructor takes array of `{name, duration, speedMultiplier}` — NOT `{duration, singleMultiplier, dualMultiplier}`. Using `new PowerUpManager()` with no args uses DEFAULT_POWER_UP_CONFIG which has brandAwareness and engagement already defined
- BOTH_ACTIVE_MULTIPLIER (2.0x) is a module-level constant in PowerUpManager, not configurable via constructor
- gameplay.js `updatePlayerCollisions` now branches on `collectable.powerUp` flag — power-ups call `powerUpManager.collect()`, food calls `player.heal()`
- Hero.powerUpManager is set in `_placeActors()` after `this.player = actor` — ensures it's wired before first update
- `getAttackSpeedMultiplier` was a stub `() => 1.0` from Task 11 — replaced with real implementation that reads `this.powerUpManager.getAttackSpeedMultiplier()`
- Kick cooldown applies multiplier: `HeroConsts.KICK_COOLDOWN / this.getAttackSpeedMultiplier()` — combo system hitstop durations are NOT multiplied (intentional: hitstop is a "feel" mechanic, not a speed mechanic)
- Activation flash uses sprite tint (0xFFFF00 → 0xFFFFFF after 200ms) — simpler than alpha tweening
- Parallel task (Task 10) committed gameplay.js with our changes mid-session — hero.js was the only file needing separate commit

## 2026-03-28 Task 13 WaveManager Integration
- WaveManager replaces the manual hotpoint check pattern entirely — WAVE_DEFINITIONS array at module level holds all wave data
- `spawnEnemy()` now returns the actor reference (added `return actor`) — needed for tracking wave enemy deaths
- Camera lock: `new Phaser.Rectangle(camera.x, 0, 320, mapHeight)` restricts scrolling to current screen
- Camera unlock: reset bounds to full world dimensions `(0, 0, world.width, world.height)`
- Enemy death tracking: poll `enemy.dead || !enemy.sprite.alive` each frame, diff against previous dead count, call `enemyKilled()` for each newly dead — avoids modifying npc.js
- `_trackWaveDeaths()` only runs when `waveManager.isLocked()` — prevents spurious calls during SCROLLING state
- `adjustLayers()` called on wave clear to fix depth sorting after camera bounds change
- `showThisWay()` called on every wave clear (not just final wave) — gives player direction feedback between waves
- Victory condition: `_allWavesCleared && isEnemiesDead()` — both flags needed since softlock clear may leave enemies in death animation
- Softlock handler kills remaining alive enemies from current wave — wave clear callback fires immediately after

## 2026-03-28T14:53:00Z Task LinkedIn UI branding
- Main menu title words can stay readable on the 320px-wide screen by dropping the bitmap font size from 30 to 20 and widening the tween landing offsets.
- HUD text elements need `fixedToCamera = true` plus `bringToTop()` during `update()` so branding labels and power-up timers stay visible above scrolling gameplay layers.
- Power-up countdown HUD text can read directly from `PowerUpManager.isActive()` and `getRemainingTime(type, currentTime)` without touching gameplay mechanics.

## 2026-03-28 Task 15 Victory state
- Victory state should mirror `game-over.js` by extending `Renderer`, creating menu-mode `Controls`, stopping audio on entry, and gating return-to-menu input until the title tween completes
- Registering a new Phaser state in this repo requires both `src/states/index.js` export wiring and `src/index.js` `game.state.add()` registration with the exact lowercase key used by callers

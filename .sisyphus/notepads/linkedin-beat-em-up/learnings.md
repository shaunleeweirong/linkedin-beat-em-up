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

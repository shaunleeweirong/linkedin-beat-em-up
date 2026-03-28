# LinkedIn Campaigns Beat-Em-Up — MVP Work Plan

## TL;DR

> **Quick Summary**: Fork the KickPunch Phaser CE beat-em-up, reskin it with free OpenGameArt assets, add SOR2-style combo combat and wave encounters, and integrate 2 LinkedIn-branded power-ups ("Brand Awareness" and "Engagement") that make the player attack faster — creating a marketing demo that lets clients viscerally experience the value of LinkedIn campaign objectives.
> 
> **Deliverables**:
> - Playable browser game with 1 character, 1 multi-section stage, basic enemies
> - 2 branded power-ups (Brand Awareness + Engagement = attack speed boost)
> - Jab-jab-uppercut combo system
> - Wave-based encounters with screen-lock
> - Test suite (Jest unit tests + Playwright smoke test)
> - Production build deployable to static hosting
> 
> **Estimated Effort**: Large
> **Parallel Execution**: YES — 4 waves
> **Critical Path**: Task 1 → Task 4 → Task 8 → Task 11 → Task 14 → Task 16 → F1-F4

---

## Context

### Original Request
Build a retro pixel-art side-scrolling beat-em-up browser game inspired by Streets of Rage 2, forking the KickPunch repo. The game is a LinkedIn Campaigns branded marketing demo where "Brand Awareness" and "Engagement" power-ups showcase the value of LinkedIn campaign objectives to clients. MVP: 1 character, 1 stage, basic enemies, 2 power-ups.

### Interview Summary
**Key Discussions**:
- Character is "LinkedIn Campaigns" — a branded mascot (not a person named Grandin)
- Power-ups are SIMPLE: both increase attack speed, differentiated only by name/visual
- Light branding: generic gameplay, LinkedIn labels on character name, power-ups, UI only
- All art from free OpenGameArt packs (CC0 license) — no custom art
- Keyboard only, single-player only
- Keep KickPunch's existing audio, engine (Phaser CE 2.9.2), and difficulty system
- Deploy to static web hosting

**Research Findings**:
- **KickPunch repo** (`kenamick/game-off-2017`): Phaser CE 2.9.2, Webpack 3, JavaScript, 240×160 resolution, Game Boy style. Has punch/kick combat, food pickups, destructible objects, enemy AI with engagement throttling, Y-sorted depth groups, Tiled tilemaps with hotpoint triggers for enemy spawning. Uses lowercase filenames: `src/entities/main-character/hero.js`, `src/states/gameplay.js`, `src/entities/foes/npc.js`, `src/entities/foes/animations.js`. No separate globals file — constants are spread across entity files and state files. NO combos, NO screen-lock, NO power-up buffs, NO tests.
- **SOR2 mechanics**: Jab-jab-uppercut combo flow, 6-11 frame hitstop, Y-axis depth sorting (already partially in KickPunch), async enemy attack AI, screen-lock → clear → scroll pattern.
- **Asset pack**: "Beat em Up Graphics Pack" by Chewbatrij (CC0) — complete kit with character/enemy spritesheets (PNG+JSON), BG layers, pickups, hit sparks, power-up sprites.

### Metis Review
**Identified Gaps** (addressed):
- **Resolution mismatch**: KickPunch is 240×160 (Game Boy), new art is 16-bit scale → Resolution decision needed early, all pixel constants must be recalibrated
- **Node/Webpack 3 compatibility**: 2017-era build tools may break on modern Node → Must verify build as Task 0
- **Git LFS for audio**: Audio files are LFS pointers → Must verify LFS is configured
- **Sprite atlas replacement**: Single atlas with named frames → Must map ALL frame references before swapping art
- **Combo system complexity**: Input buffering, timing windows, animation canceling → Build in isolation with tests first
- **Screen-lock is new paradigm**: KickPunch uses hotpoint triggers, not screen-lock → Extend hotpoints with camera bounds locking
- **Power-up stacking/expiry edge cases**: What if player collects two? → Define rules explicitly
- **No test infrastructure**: Zero tests in KickPunch → Set up Jest for unit tests, Playwright for smoke tests

---

## Work Objectives

### Core Objective
Create a playable LinkedIn Campaigns branded beat-em-up that demonstrates campaign objective value through gameplay power-ups, built by forking and extending KickPunch with new art, combat mechanics, and wave encounters.

### Concrete Deliverables
- Forked and reskinned KickPunch game with new pixel art (OpenGameArt Beat em Up Graphics Pack)
- Combo combat system (jab → jab → uppercut chain)
- Wave-based encounter system with screen-lock (clear all enemies → scroll → next wave)
- 2 power-up pickups: "Brand Awareness" and "Engagement" (both increase attack speed)
- LinkedIn-branded UI (character name, power-up labels, victory screen)
- Jest unit tests for combo, power-up, and wave systems
- Playwright smoke test (game loads → plays → completes)
- Production build (`npm run build` → `dist/` folder) ready for static hosting

### Definition of Done
- [ ] `npm run build` exits code 0 and produces `dist/index.html`
- [ ] `npx jest` passes all tests (combo, power-up, wave systems)
- [ ] `npx playwright test` passes smoke test (game loads, gameplay works)
- [ ] Game plays end-to-end: title → gameplay → victory screen, no crashes
- [ ] Power-ups visibly increase attack speed when collected
- [ ] Combo chain (punch × 3) triggers uppercut animation
- [ ] At least 3 wave encounters with screen-lock in the stage

### Must Have
- Jab-jab-uppercut combo chain (ONE chain only)
- 2 branded power-ups that increase attack speed
- Wave/screen-lock encounter system (minimum 3 waves)
- New art from OpenGameArt pack replacing KickPunch's Game Boy sprites
- "LinkedIn Campaigns" character name in HUD
- Working keyboard controls (WASD + arrow keys for movement, attack keys)
- Victory screen when stage is completed
- Unit tests for new game systems
- Production build that serves from static hosting

### Must NOT Have (Guardrails)
- NO grab/throw mechanics
- NO jump attacks (jump stays disabled)
- NO special moves / super meter
- NO branching combos (only jab-jab-uppercut)
- NO kick combos
- NO boss fights
- NO mobile/touch controls
- NO gamepad support (remove existing gamepad code)
- NO multiple playable characters
- NO custom-drawn art assets (only free pack assets)
- NO Webpack migration (stay on Webpack 3)
- NO Phaser engine migration (stay on Phaser CE 2.9.2)
- NO multiplayer/co-op
- NO air combos or juggle states
- NO enemy types beyond what the asset pack provides
- NO over-engineered power-up mechanics (no meters, no auras, no ability unlocks)

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO (KickPunch has zero tests)
- **Automated tests**: YES (Tests-after for game systems)
- **Framework**: Jest for unit tests, Playwright for smoke/integration tests
- **Setup**: Jest configured in Task 2, Playwright in Task 15

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Game Logic**: Use Bash (node/jest) — import modules, run assertions
- **Game Running**: Use Playwright — navigate to localhost, send keyboard input, screenshot
- **Build**: Use Bash — run build commands, verify output files exist
- **TUI/Dev Server**: Use interactive_bash (tmux) — start dev server, verify it serves

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 0 (Bootstrap — MUST complete before anything):
└── Task 1: Clone repo, fix build, verify it runs [quick]

Wave 1 (Foundation — after Task 1, all parallel):
├── Task 2: Set up Jest test framework (depends: 1) [quick]
├── Task 3: Download and audit OpenGameArt asset pack (depends: 1) [quick]

Wave 2 (New Systems — MAX PARALLEL, after Wave 1):
├── Task 4: Build ComboSystem module + tests (depends: 2) [deep]
├── Task 5: Build PowerUpManager module + tests (depends: 2) [deep]
├── Task 6: Build WaveManager module + tests (depends: 2) [deep]
├── Task 7: Remove gamepad code, clean up controls (depends: 1) [quick]

Wave 3 (Integration — after Waves 1+2):
├── Task 8: Create new sprite atlas from asset pack (depends: 1, 3) [unspecified-high]
├── Task 9: Integrate sprite atlas into game, remap animations (depends: 8) [unspecified-high]
├── Task 10: Create new stage tilemap in Tiled (depends: 3, 8) [unspecified-high]
├── Task 11: Wire ComboSystem into Hero class (depends: 4, 9) [deep]
├── Task 12: Wire PowerUpManager into gameplay + pickups (depends: 5, 9) [deep]
├── Task 13: Wire WaveManager into stage + screen-lock (depends: 6, 10) [deep]

Wave 4 (Polish + Verification — after Wave 3):
├── Task 14: Add LinkedIn branding to UI (depends: 9, 11, 12) [quick]
├── Task 15: Add victory screen + end-of-stage flow (depends: 13, 14) [quick]
├── Task 16: Playwright smoke test + production build (depends: 15) [unspecified-high]

Wave FINAL (After ALL tasks — 4 parallel reviews, then user okay):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high)
├── Task F4: Scope fidelity check (deep)
-> Present results -> Get explicit user okay

Critical Path: Task 1 → Task 2 → Task 4 → Task 8 → Task 11 → Task 14 → Task 16 → F1-F4 → user okay
Parallel Speedup: ~55% faster than sequential
Max Concurrent: 4 (Wave 2)
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | — | 2,3,7 | 0 |
| 2 | 1 | 4,5,6 | 1 |
| 3 | 1 | 8,10 | 1 |
| 4 | 2 | 11 | 2 |
| 5 | 2 | 12 | 2 |
| 6 | 2 | 13 | 2 |
| 7 | 1 | — | 2 |
| 8 | 1,3 | 9,10 | 3 |
| 9 | 8 | 11,12,14 | 3 |
| 10 | 3,8 | 13 | 3 |
| 11 | 4,9 | 14 | 3 |
| 12 | 5,9 | 14 | 3 |
| 13 | 6,10 | 15 | 3 |
| 14 | 9,11,12 | 15 | 4 |
| 15 | 13,14 | 16 | 4 |
| 16 | 15 | F1-F4 | 4 |

### Agent Dispatch Summary

- **Wave 0**: **1** — T1 → `quick`
- **Wave 1**: **2** — T2 → `quick`, T3 → `quick`
- **Wave 2**: **4** — T4 → `deep`, T5 → `deep`, T6 → `deep`, T7 → `quick`
- **Wave 3**: **6** — T8 → `unspecified-high`, T9 → `unspecified-high`, T10 → `unspecified-high`, T11 → `deep`, T12 → `deep`, T13 → `deep`
- **Wave 4**: **3** — T14 → `quick`, T15 → `quick`, T16 → `unspecified-high`
- **FINAL**: **4** — F1 → `oracle`, F2 → `unspecified-high`, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

> **⚠ IMPORTANT FILE PATH NOTE**: KickPunch uses lowercase filenames and nested directories. Key paths:
> - Player entity: `src/entities/main-character/hero.js` (NOT `Hero.js`, NOT `src/entities/hero.js`)
> - Enemy entity: `src/entities/foes/npc.js` (NOT `src/entities/npc.js` — it's inside the `foes/` subdirectory)
> - Enemy animations: `src/entities/foes/animations.js` (NOT `src/entities/animations.js` — also inside `foes/`)
> - Gameplay state: `src/states/gameplay.js` (NOT `GamePlay.js`)
> - Menu state: `src/states/main-menu.js` (NOT `Menu.js`)
> - Preloader state: `src/states/preloader.js` — loads tilemap and atlas assets
> - Act 1 state: `src/states/act01.js` — calls `createLevel('act1')` and later `goLevel('act2')`
> - States index: `src/states/index.js` — registers/exports all states
> - Sprite atlas: `src/assets/sprites/sprites.json` + `src/assets/sprites/sprites.png`
> - No `src/globals.js` — game constants (resolution, damage, cooldowns) are spread across `src/index.js`, `src/states/gameplay.js`, and entity files
> - No `src/entities/Pickup.js` — pickup/collectable logic lives inside `src/states/gameplay.js`
> - Tilemap layer names: `paralax`, `background`, `background-items`, `foreground` (tile layers); `collectables`, `actors`, `hotpoints` (object layers)
> - Hotpoints and collectables are read from tilemap object layers inside `src/states/gameplay.js`
>
> When a task references a file, **always verify the actual path in the cloned repo** using `glob` or `find`. The paths above reflect the known structure but the agent should confirm at execution time.

- [ ] 1. Clone KickPunch Repo, Fix Build, Verify It Runs

  **What to do**:
  - Clone `kenamick/game-off-2017` into the project directory (or initialize from the repo)
  - Install Git LFS (required for audio assets — `.m4a` files are LFS pointers)
  - Run `git lfs pull` to fetch actual audio files
  - Run `npm install` — expect possible failures with Webpack 3.8.1 on modern Node
  - If Node version incompatibility: use `nvm` to switch to Node 16 or add `--openssl-legacy-provider` flag to webpack scripts; do NOT upgrade to Webpack 5
  - If `node-gyp` or native module errors: fix with `npm rebuild` or pin problematic packages
  - Run `npm start` and verify the game loads at `http://localhost:3000`
  - Open in browser, verify: title screen renders, game starts, character moves, enemies spawn
  - Record the working Node version in a `.nvmrc` file for team consistency
  - Verify `npm run build` produces a `dist/` folder with playable output

  **Must NOT do**:
  - Do NOT upgrade Webpack to v4 or v5
  - Do NOT migrate to Phaser 3
  - Do NOT modify any game code — this task is build verification ONLY

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: Straightforward environment setup — clone, install, verify. No complex logic.

  **Parallelization**:
  - **Can Run In Parallel**: NO (must complete before all other tasks)
  - **Parallel Group**: Wave 0 (runs alone)
  - **Blocks**: Tasks 2, 3, 7 (and transitively all downstream tasks)
  - **Blocked By**: None (can start immediately)

  **References**:
  - `https://github.com/kenamick/game-off-2017` — the repo to clone
  - KickPunch README: requires Node 8.6.0+, npm 5.5.1+, Git LFS
  - `package.json` scripts: `start` (dev server), `build` (production), `lint`
  - Webpack 3 + Node 18+ compatibility issue: `ERR_OSSL_EVP_UNSUPPORTED` → fix with `NODE_OPTIONS=--openssl-legacy-provider`

  **Acceptance Criteria**:
  - [ ] `.nvmrc` file exists with working Node version
  - [ ] `npm install` completes without errors
  - [ ] `npm start` serves game at localhost:3000
  - [ ] `npm run build` produces `dist/index.html`

  **QA Scenarios**:

  ```
  Scenario: Dev server serves playable game
    Tool: Playwright
    Preconditions: npm install completed, npm start running
    Steps:
      1. Navigate to http://localhost:3000
      2. Wait for canvas element to appear (selector: 'canvas', timeout: 10s)
      3. Assert canvas element exists and has non-zero dimensions
      4. Take screenshot of title screen
    Expected Result: Canvas renders with game title screen visible
    Failure Indicators: 404 error, blank page, JavaScript console errors, canvas missing
    Evidence: .sisyphus/evidence/task-1-dev-server.png

  Scenario: Production build produces valid output
    Tool: Bash
    Preconditions: npm install completed
    Steps:
      1. Run `npm run build`
      2. Assert exit code is 0
      3. Assert `dist/index.html` exists
      4. Assert `dist/` contains at least one `.js` bundle file
      5. Serve dist/ with `npx serve dist -l 8080` and verify it loads
    Expected Result: dist/ folder contains complete deployable game
    Failure Indicators: Build errors, missing files, empty dist/
    Evidence: .sisyphus/evidence/task-1-build-output.txt
  ```

  **Commit**: YES
  - Message: `chore: fork kickpunch repo and verify build`
  - Files: entire repo + `.nvmrc`
  - Pre-commit: `npm run build`

- [ ] 2. Set Up Jest Test Framework

  **What to do**:
  - Install Jest as a dev dependency: `npm install --save-dev jest babel-jest`
  - Create `jest.config.js` with Babel transform (KickPunch uses ES6 imports via Babel)
  - Configure Jest to handle Phaser CE: mock `phaser-ce` module in `test/__mocks__/phaser-ce.js` (game logic tests should NOT depend on Phaser runtime)
  - Create `test/` directory structure: `test/systems/`, `test/__mocks__/`
  - Add `"test"` script to `package.json`: `"test": "jest"`
  - Write one trivial passing test to verify setup: `test/setup.test.js` — `expect(1+1).toBe(2)`
  - Create a mock helper `test/__mocks__/gameTimeMock.js` that provides a controllable `game.time.now` for timing-dependent tests (combo windows, power-up durations)
  - Verify `npm test` runs and passes

  **Must NOT do**:
  - Do NOT try to render Phaser sprites or physics in tests
  - Do NOT install Playwright yet (that's Task 16)
  - Do NOT write game logic tests yet (Tasks 4-6 do that)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: Standard test framework setup. Configuration only, no game logic.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 3, after Task 1 completes)
  - **Parallel Group**: Wave 1 (with Task 3)
  - **Blocks**: Tasks 4, 5, 6
  - **Blocked By**: Task 1 (needs cloned repo with package.json and .babelrc)

  **References**:
  - `package.json` — existing scripts and Babel config (`.babelrc` uses `preset-env` + `stage-0`)
  - Jest + Babel 6 compatibility: need `babel-jest` version compatible with `babel-core@6.26.0`
  - Phaser CE mock strategy: mock the module to return stubs for `Phaser.Game`, `Phaser.Sprite`, etc.

  **Acceptance Criteria**:
  - [ ] `jest.config.js` exists at project root
  - [ ] `test/` directory exists with `__mocks__/` subdirectory
  - [ ] `npm test` runs and passes (at least 1 test)
  - [ ] Phaser CE mock exists so game logic modules can be imported without Phaser runtime

  **QA Scenarios**:

  ```
  Scenario: Jest test suite runs successfully
    Tool: Bash
    Preconditions: npm install completed with jest dependency
    Steps:
      1. Run `npm test`
      2. Assert exit code is 0
      3. Assert output contains "Tests:" with at least 1 passed
      4. Assert output contains "Test Suites:" with at least 1 passed
    Expected Result: Jest runs, finds test files, all pass
    Failure Indicators: Module resolution errors, Babel transform failures, "no tests found"
    Evidence: .sisyphus/evidence/task-2-jest-output.txt

  Scenario: Phaser CE mock prevents runtime dependency
    Tool: Bash
    Preconditions: Jest configured with Phaser mock
    Steps:
      1. Create a temporary test that does `const Phaser = require('phaser-ce'); expect(Phaser).toBeDefined();`
      2. Run `npm test`
      3. Assert it passes without launching a browser or canvas
    Expected Result: Phaser CE import resolves to mock, no runtime errors
    Failure Indicators: "Cannot find module", canvas/WebGL errors, JSDOM errors
    Evidence: .sisyphus/evidence/task-2-mock-test.txt
  ```

  **Commit**: YES
  - Message: `chore: add jest test framework with initial config`
  - Files: package.json, jest.config.js, test/
  - Pre-commit: `npm test`

- [ ] 3. Download and Audit OpenGameArt Asset Pack

  **What to do**:
  - Download "Beat em Up Graphics Pack" by Chewbatrij from https://opengameart.org/sites/default/files/punchingqueen_gfx.zip
  - Extract into `src/assets/new/` (keep separate from KickPunch's existing assets initially)
  - Audit the pack contents and document what's available:
    - Character spritesheet: list all animation states (idle, walk, punch, kick, hurt, death, etc.)
    - Enemy spritesheet: list all animation states
    - Background/foreground layers: dimensions, style, count
    - Pickup sprites: what types, dimensions
    - Hit spark effects: frame count, dimensions
    - Power-up sprites: what's included
  - Compare sprite dimensions to KickPunch's existing sprites (KickPunch uses 48px tile size, ~32px character sprites)
  - Document the scale factor needed (e.g., "new sprites are 64px, KickPunch expects ~32px, need 0.5x scale or resolution change")
  - Create `src/assets/new/ASSET_AUDIT.md` documenting everything found
  - Assess whether the pack has sufficient animation states for: player idle, walk, 3-hit combo (jab, jab, uppercut), kick, hurt, death; enemy idle, walk, attack, hurt, death
  - If any critical animations are MISSING, document what's missing and suggest alternatives (e.g., flip existing frames, use Universal Prototype pack for extras)
  - Also download the health_pickup.png separately from the same page

  **Must NOT do**:
  - Do NOT integrate assets into the game yet (Task 8 does that)
  - Do NOT modify any existing KickPunch assets
  - Do NOT create a sprite atlas yet (Task 8 does that)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: Download, extract, audit. No coding required.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 2, after Task 1 completes)
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Tasks 8, 10
  - **Blocked By**: Task 1 (needs cloned repo with src/assets/ directory)

  **References**:
  - Asset pack URL: https://opengameart.org/content/beat-em-up-graphics-pack
  - Download: https://opengameart.org/sites/default/files/punchingqueen_gfx.zip (383.3 KB)
  - Health pickup: https://opengameart.org/sites/default/files/health_pickup_0.png (1.1 KB)
  - License: CC0 (public domain — no attribution required)
  - Pack contents (from listing): animated character (PNG+JSON), enemy sprites, BG/FG layers, animated pickups, hitspark effects, menu screens (PSD)
  - KickPunch sprite reference: `src/assets/` contains `sprites.png` + `sprites.json` (JSON Hash atlas), `gd-tileset.png`

  **Acceptance Criteria**:
  - [ ] `src/assets/new/` directory exists with extracted pack contents
  - [ ] `src/assets/new/ASSET_AUDIT.md` documents all available sprites, animations, dimensions
  - [ ] Audit identifies any missing animation states needed for MVP
  - [ ] Scale factor documented (new sprite size vs KickPunch expected size)

  **QA Scenarios**:

  ```
  Scenario: Asset pack downloaded and extracted
    Tool: Bash
    Preconditions: Internet access available
    Steps:
      1. Verify `src/assets/new/` directory exists
      2. List files recursively: `find src/assets/new -type f | wc -l`
      3. Assert at least 5 files present (character, enemy, bg, pickups, effects)
      4. Verify PNG files are valid: `file src/assets/new/*.png` should show "PNG image data"
    Expected Result: Asset pack extracted with valid image files
    Failure Indicators: Empty directory, corrupt downloads, missing files
    Evidence: .sisyphus/evidence/task-3-asset-audit.txt

  Scenario: Asset audit document is comprehensive
    Tool: Bash
    Preconditions: ASSET_AUDIT.md created
    Steps:
      1. Read `src/assets/new/ASSET_AUDIT.md`
      2. Assert it contains sections for: Character, Enemies, Backgrounds, Pickups, Effects
      3. Assert it lists specific animation states per entity
      4. Assert it includes dimension/scale information
    Expected Result: Complete audit documenting all available and missing assets
    Failure Indicators: Missing sections, no dimension info, no gap analysis
    Evidence: .sisyphus/evidence/task-3-audit-review.txt
  ```

  **Commit**: YES
  - Message: `chore: download and audit opengameart asset pack`
  - Files: src/assets/new/
  - Pre-commit: files exist

- [ ] 4. Build ComboSystem Module + Unit Tests

  **What to do**:
  - Create `src/systems/ComboSystem.js` — a standalone module that tracks input sequences and detects combo chains
  - The combo system is a state machine: `IDLE → JAB1 → JAB2 → UPPERCUT → RECOVERY → IDLE`
  - Track inputs in a buffer with timestamps. If next input arrives within the combo window (e.g., 400ms), advance the chain. If window expires, reset to IDLE.
  - Combo definition: `PUNCH → PUNCH → PUNCH` within timing window triggers the uppercut finisher
  - The module must be **pure logic** — no Phaser dependencies. Accept time as a parameter, not from `game.time.now`.
  - API:
    - `constructor(comboWindow = 400)` — timing window in ms between hits
    - `input(action, currentTime)` — register an input ('punch')
    - `getState()` — returns current combo state ('idle', 'jab1', 'jab2', 'uppercut', 'recovery')
    - `update(currentTime)` — call each frame to check for timeout/expiry
    - `reset()` — force reset to idle
    - `onComboStep(callback)` — fires when combo advances (for triggering animations)
    - `onComboComplete(callback)` — fires when full chain executes (for uppercut)
    - `onComboReset(callback)` — fires when combo times out
  - Write comprehensive Jest tests in `test/systems/combo.test.js`:
    - Test: single punch → state is 'jab1'
    - Test: punch → punch within window → state is 'jab2'
    - Test: punch × 3 within window → state is 'uppercut', onComboComplete fires
    - Test: punch → wait too long → state resets to 'idle'
    - Test: kick input does NOT advance combo (only punch does)
    - Test: combo reset during chain → state is 'idle'
    - Test: rapid inputs (spam) still only advance one step per input
    - Test: uppercut state → recovery timer → back to idle

  **Must NOT do**:
  - Do NOT import Phaser or any game-specific code
  - Do NOT handle animations or sprites (that's Task 11)
  - Do NOT add kick combos or branching combo trees
  - Do NOT add air combos or directional inputs

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: State machine design with precise timing logic. Needs careful edge case handling. Pure logic — no UI complexity.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 5, 6, 7)
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 11
  - **Blocked By**: Task 2 (needs Jest setup)

  **References**:
  - SOR2 research: "jab-jab-uppercut" combo flow, windup → active → recovery with cancel windows
  - KickPunch `src/entities/main-character/hero.js` — current attack system: `punch()` and `kick()` methods, `isAttacking` flag, animation onComplete callback. The combo system will REPLACE this simple attack flow.
  - KickPunch combat constants are defined inline in entity files and `src/states/gameplay.js` — look for `PUNCH_DMG`, `KICK_DMG`, `PUNCH_COOLDOWN`, `KICK_COOLDOWN` or their equivalents (may be hardcoded numbers like `10`, `15`, `100`, `80` rather than named constants)
  - SOR2 hitstop research: 6-11 frames per hit. Consider adding a `hitstopFrames` property per combo step.

  **Acceptance Criteria**:
  - [ ] `src/systems/ComboSystem.js` exists and exports the module
  - [ ] `test/systems/combo.test.js` exists with ≥8 test cases
  - [ ] `npx jest combo` passes all tests
  - [ ] Module has zero Phaser dependencies (pure JS)

  **QA Scenarios**:

  ```
  Scenario: Full combo chain executes correctly
    Tool: Bash (Jest)
    Preconditions: Jest configured, ComboSystem module exists
    Steps:
      1. Run `npx jest --testPathPattern=combo --verbose`
      2. Assert exit code 0
      3. Assert output shows ≥8 tests passed
      4. Assert output shows 0 tests failed
    Expected Result: All combo tests pass — chain detection, timeout, reset all work
    Failure Indicators: Test failures, import errors, timing edge cases
    Evidence: .sisyphus/evidence/task-4-combo-tests.txt

  Scenario: Combo timeout prevents stale state
    Tool: Bash (Jest)
    Preconditions: ComboSystem module exists
    Steps:
      1. In test: create ComboSystem(400ms window)
      2. Input punch at t=0 → state should be 'jab1'
      3. Call update at t=500 (past window)
      4. Assert state is 'idle'
    Expected Result: Combo resets after window expires
    Failure Indicators: State stuck in 'jab1' after timeout
    Evidence: .sisyphus/evidence/task-4-combo-timeout.txt
  ```

  **Commit**: YES
  - Message: `feat: implement combo system with unit tests`
  - Files: src/systems/ComboSystem.js, test/systems/combo.test.js
  - Pre-commit: `npx jest combo`

- [ ] 5. Build PowerUpManager Module + Unit Tests

  **What to do**:
  - Create `src/systems/PowerUpManager.js` — standalone module managing power-up state and effects
  - Both "Brand Awareness" and "Engagement" power-ups do the SAME thing: increase attack speed
  - The module tracks active power-ups with timers and applies stat multipliers
  - Pure logic — no Phaser dependencies. Accept time as parameter.
  - API:
    - `constructor(config)` — config defines power-up types with `{ name, duration, speedMultiplier }`
    - `collect(type, currentTime)` — activate a power-up ('brandAwareness' or 'engagement')
    - `update(currentTime)` — check expiry timers, deactivate expired power-ups
    - `isActive(type)` — returns boolean
    - `getAttackSpeedMultiplier()` — returns combined multiplier (e.g., 1.5x for one power-up, 2.0x for both)
    - `getActivePowerUps()` — returns array of active power-up names
    - `getRemainingTime(type)` — returns remaining seconds for a given power-up (0 if inactive). Used by HUD countdown in Task 14.
    - `onActivate(callback)` — fires when a power-up activates (for visual effects)
    - `onExpire(callback)` — fires when a power-up expires
  - Stacking rules: collecting the SAME power-up refreshes its timer (doesn't stack). Collecting a DIFFERENT power-up adds it alongside (both can be active = bigger speed boost).
  - Default config: each power-up lasts 15 seconds and gives 1.5x attack speed. Both active = 2.0x.
  - Write Jest tests in `test/systems/powerup.test.js`:
    - Test: collect Brand Awareness → isActive('brandAwareness') returns true
    - Test: collect → getAttackSpeedMultiplier() returns 1.5
    - Test: collect both → getAttackSpeedMultiplier() returns 2.0
    - Test: collect same type twice → timer refreshes, multiplier stays 1.5 (no stack)
    - Test: wait past duration → isActive returns false, multiplier returns 1.0
    - Test: onActivate callback fires on collect
    - Test: onExpire callback fires when timer runs out
    - Test: collect during active → timer resets to full duration
    - Test: getRemainingTime('brandAwareness') returns correct seconds remaining after partial expiry

  **Must NOT do**:
  - Do NOT import Phaser
  - Do NOT handle pickup sprites, particles, or visual effects (Task 12 does that)
  - Do NOT add meter/gauge mechanics
  - Do NOT add different effects per power-up type (both = attack speed only)

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: Timed state management with stacking rules. Needs precise timer logic and edge case handling.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 4, 6, 7)
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 12
  - **Blocked By**: Task 2 (needs Jest setup)

  **References**:
  - KickPunch `src/states/gameplay.js` — contains the pickup/collectable system. Look for overlap callbacks where food pickups restore health. The PowerUpManager will hook into the same collision/overlap callback pattern but apply speed buffs instead of health.
  - KickPunch combat cooldown values (in `src/entities/main-character/hero.js` or `src/states/gameplay.js`) — e.g., punch cooldown ~100ms, kick cooldown ~80ms — the PowerUpManager's `getAttackSpeedMultiplier()` will be applied to these cooldown values (divide by multiplier = faster attacks)
  - Power-up research: recommended meter system, but user chose SIMPLE stat buff. Keep it simple.

  **Acceptance Criteria**:
  - [ ] `src/systems/PowerUpManager.js` exists and exports the module
  - [ ] `test/systems/powerup.test.js` exists with ≥8 test cases
  - [ ] `npx jest powerup` passes all tests
  - [ ] Module has zero Phaser dependencies

  **QA Scenarios**:

  ```
  Scenario: Power-up tests all pass
    Tool: Bash (Jest)
    Preconditions: Jest configured, PowerUpManager module exists
    Steps:
      1. Run `npx jest --testPathPattern=powerup --verbose`
      2. Assert exit code 0
      3. Assert ≥8 tests passed, 0 failed
    Expected Result: All power-up tests pass — activation, expiry, stacking, callbacks
    Failure Indicators: Timer logic bugs, stacking errors, callback not firing
    Evidence: .sisyphus/evidence/task-5-powerup-tests.txt

  Scenario: Dual power-up stacking gives correct multiplier
    Tool: Bash (Jest)
    Preconditions: PowerUpManager module exists
    Steps:
      1. Create PowerUpManager with default config
      2. Collect 'brandAwareness' at t=0
      3. Collect 'engagement' at t=1000
      4. Assert getAttackSpeedMultiplier() returns 2.0
      5. Advance to t=16000 (past first power-up expiry)
      6. Assert getAttackSpeedMultiplier() returns 1.5 (only engagement active)
    Expected Result: Multipliers stack correctly and expire independently
    Failure Indicators: Wrong multiplier value, both expire at same time
    Evidence: .sisyphus/evidence/task-5-powerup-stacking.txt
  ```

  **Commit**: YES
  - Message: `feat: implement power-up manager with unit tests`
  - Files: src/systems/PowerUpManager.js, test/systems/powerup.test.js
  - Pre-commit: `npx jest powerup`

- [ ] 6. Build WaveManager Module + Unit Tests

  **What to do**:
  - Create `src/systems/WaveManager.js` — standalone module managing wave-based encounter flow
  - State machine: `SCROLLING → WAVE_TRIGGERED → FIGHTING → WAVE_CLEARED → SCROLLING`
  - When player crosses a trigger point, enter WAVE_TRIGGERED: lock camera, spawn enemies
  - Track alive enemy count. When all dead → WAVE_CLEARED → unlock camera → SCROLLING
  - Softlock prevention: if a wave has been FIGHTING for more than 60 seconds, force-clear it
  - Pure logic — no Phaser dependencies. Camera locking and enemy spawning are delegated via callbacks.
  - API:
    - `constructor(waves)` — array of wave definitions: `[{ triggerX, enemies: [{type, x, y}], ... }]`
    - `checkTrigger(playerX)` — call each frame with player position, triggers wave if player crosses threshold
    - `enemyKilled()` — decrement alive count, check if wave is cleared
    - `update(currentTime)` — check softlock timer
    - `getState()` — returns current state
    - `isLocked()` — returns true when camera should be locked
    - `getCurrentWave()` — returns current wave definition (for spawning)
    - `onWaveTrigger(callback)` — fires with wave definition when triggered (handler should lock camera + spawn enemies)
    - `onWaveCleared(callback)` — fires when all enemies dead (handler should unlock camera)
    - `onSoftlockClear(callback)` — fires if forced clear happens
  - Write Jest tests in `test/systems/wave.test.js`:
    - Test: player at x=0, trigger at x=100 → no trigger
    - Test: player at x=100 → wave triggers, state is 'fighting', isLocked() returns true
    - Test: wave triggered → enemyKilled() × N → state is 'cleared', isLocked() returns false
    - Test: same trigger doesn't fire twice (wave already completed)
    - Test: multiple waves trigger in sequence as player advances
    - Test: softlock timer → 60s in 'fighting' → force clear
    - Test: onWaveTrigger callback receives correct wave definition
    - Test: onWaveCleared callback fires when last enemy killed

  **Must NOT do**:
  - Do NOT import Phaser or handle camera/sprites directly
  - Do NOT implement enemy spawning logic (Task 13 wires that up)
  - Do NOT add boss wave types
  - Do NOT add branching paths or non-linear wave ordering

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: State machine with trigger logic and softlock prevention. Needs careful sequencing.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 4, 5, 7)
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 13
  - **Blocked By**: Task 2 (needs Jest setup)

  **References**:
  - KickPunch `src/states/gameplay.js` — contains `_initHotpoints()` (or similar) and the hotpoint trigger system. Currently triggers enemy spawns at specific X positions WITHOUT camera locking. The WaveManager will REPLACE this hotpoint-based spawning with lock-based waves. Also look for `createLevel()` which sets up tilemap layers.
  - SOR2 research: "clear enemies → screen unlocks → camera scrolls → next wave" pattern
  - KickPunch camera handling: camera follows player and has bounds set by the tilemap. Camera bounds will need manipulation for screen-lock. Look for `game.camera.follow()` and `game.camera.bounds` usage.

  **Acceptance Criteria**:
  - [ ] `src/systems/WaveManager.js` exists and exports the module
  - [ ] `test/systems/wave.test.js` exists with ≥8 test cases
  - [ ] `npx jest wave` passes all tests
  - [ ] Module has zero Phaser dependencies

  **QA Scenarios**:

  ```
  Scenario: Wave system tests all pass
    Tool: Bash (Jest)
    Preconditions: Jest configured, WaveManager module exists
    Steps:
      1. Run `npx jest --testPathPattern=wave --verbose`
      2. Assert exit code 0
      3. Assert ≥8 tests passed, 0 failed
    Expected Result: All wave tests pass — trigger, clear, softlock, callbacks
    Failure Indicators: State transition bugs, trigger logic errors, softlock not firing
    Evidence: .sisyphus/evidence/task-6-wave-tests.txt

  Scenario: Softlock prevention activates after timeout
    Tool: Bash (Jest)
    Preconditions: WaveManager module exists
    Steps:
      1. Create WaveManager with 1 wave (3 enemies)
      2. Trigger wave at playerX=100
      3. Kill 2 enemies (1 remaining)
      4. Advance time by 61 seconds without killing last enemy
      5. Call update(currentTime)
      6. Assert state is 'cleared' and isLocked() returns false
      7. Assert onSoftlockClear callback was called
    Expected Result: Wave force-clears after 60s to prevent softlock
    Failure Indicators: Still locked after 60s, callback not firing
    Evidence: .sisyphus/evidence/task-6-wave-softlock.txt
  ```

  **Commit**: YES
  - Message: `feat: implement wave manager with unit tests`
  - Files: src/systems/WaveManager.js, test/systems/wave.test.js
  - Pre-commit: `npx jest wave`

- [ ] 7. Remove Gamepad Code, Clean Up Controls

  **What to do**:
  - Open `src/controls.js` — this file contains both keyboard AND gamepad input handling
  - Remove ALL gamepad/xinput code: gamepad connection listeners, gamepad button mappings, `pad.isDown()` calls, gamepad axis reading
  - Keep keyboard controls intact: WASD movement, arrow keys, attack keys
  - Verify the `controls` object exported still provides the same interface for keyboard input (move up/down/left/right, punch, kick)
  - Search all files for any references to `gamepad`, `pad`, `xinput`, `controller` and remove or replace with keyboard-only equivalents
  - Check `src/index.js` and `src/states/*.js` for gamepad initialization code and remove
  - Verify game still plays correctly with keyboard after removal
  - Keep the control interface clean — the combo system (Task 11) will hook into this

  **Must NOT do**:
  - Do NOT change the keyboard control scheme
  - Do NOT add new controls (combo inputs come in Task 11)
  - Do NOT touch the combat system or game logic

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: Search-and-remove refactoring. Find gamepad code, delete it, verify game still works.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 4, 5, 6)
  - **Parallel Group**: Wave 2
  - **Blocks**: None directly (but cleaner controls make Task 11 easier)
  - **Blocked By**: Task 1 (needs working repo)

  **References**:
  - `src/controls.js` — primary target. Contains the input manager with both keyboard and gamepad bindings. Search for `gamepad`, `pad`, `xinput`, `controller`.
  - `src/index.js` — may have gamepad plugin initialization in Phaser game config
  - KickPunch README mentions "Gamepad support (xinput)" as a feature — all traces must be removed
  - `src/entities/main-character/hero.js` — may reference gamepad state; ensure keyboard path is sole input source

  **Acceptance Criteria**:
  - [ ] Zero references to `gamepad`, `pad`, `xinput`, `controller` in codebase (grep returns empty)
  - [ ] `npm start` serves game, character moves with keyboard
  - [ ] Punch and kick work with keyboard controls

  **QA Scenarios**:

  ```
  Scenario: No gamepad references remain in codebase
    Tool: Bash
    Preconditions: Gamepad code removed
    Steps:
      1. Run `grep -ri "gamepad\|xinput\|pad\.isDown\|controller" src/ --include="*.js"`
      2. Assert output is empty (exit code 1 = no matches)
    Expected Result: Zero gamepad references in any source file
    Failure Indicators: Any grep match means leftover gamepad code
    Evidence: .sisyphus/evidence/task-7-gamepad-grep.txt

  Scenario: Game plays with keyboard after gamepad removal
    Tool: Playwright
    Preconditions: npm start running, gamepad code removed
    Steps:
      1. Navigate to http://localhost:3000
      2. Wait for canvas (selector: 'canvas', timeout: 10s)
      3. Press Enter/Space to start game (past title screen)
      4. Send arrow key right for 500ms → character should move right
      5. Send punch key → character should attack
      6. Screenshot the gameplay
      7. Check browser console for errors (assert no JavaScript errors)
    Expected Result: Character moves and attacks with keyboard, no console errors
    Failure Indicators: Character doesn't move, attack doesn't trigger, JS errors in console
    Evidence: .sisyphus/evidence/task-7-keyboard-play.png
  ```

  **Commit**: YES
  - Message: `refactor: remove gamepad code and clean controls`
  - Files: src/controls.js, any other files with gamepad references
  - Pre-commit: `npm start` serves without errors

- [ ] 8. Create New Sprite Atlas from Asset Pack

  **What to do**:
  - Using the asset audit from Task 3 (`src/assets/new/ASSET_AUDIT.md`), identify all sprites needed for the game
  - Create a unified sprite atlas (PNG + JSON Hash format) that Phaser CE can load via `game.load.atlasJSONHash()`
  - The atlas must include ALL of the following named frame sequences:
    - **Player**: idle (4+ frames), walk (6+ frames), jab1 (3-4 frames), jab2 (3-4 frames), uppercut (4-5 frames), kick (3-4 frames), hurt (2-3 frames), death (4+ frames)
    - **Enemy**: idle (4+ frames), walk (4+ frames), attack (3-4 frames), hurt (2-3 frames), death (4+ frames)
    - **Pickups**: brandAwareness (animated, 4+ frames), engagement (animated, 4+ frames), food/health (from existing KickPunch or new pack)
    - **Effects**: hitspark (4-6 frames)
  - Frame naming convention must follow: `{entity}_{action}_{frameNumber}` (e.g., `hero_idle_0`, `hero_idle_1`, `enemy_attack_0`)
  - Use a sprite packing tool (TexturePacker CLI free mode, or a Node.js packer like `free-tex-packer-core`, or manually create JSON if pack is small enough)
  - If the asset pack's sprite dimensions differ from KickPunch's expected size, determine the correct game resolution:
    - Option A: Scale sprites down to match KickPunch's 240×160 → may lose detail
    - Option B: Increase game resolution to match sprite size → better quality, more work to adjust constants
    - Document the decision and the new resolution in `src/assets/RESOLUTION.md`
  - Map EVERY animation state needed by the game to a specific sprite/frame range in the pack
  - If any animation state is MISSING from the pack, create it by:
    - Flipping existing frames (e.g., mirror walk for alternate direction)
    - Reusing similar frames (e.g., jab2 = jab1 with slight modification)
    - Using frames from KickPunch's original atlas as fallback
    - Document any workarounds in `src/assets/RESOLUTION.md`

  **Must NOT do**:
  - Do NOT draw or create custom pixel art
  - Do NOT modify existing KickPunch sprite references yet (Task 9 does that)
  - Do NOT integrate the atlas into the game yet (Task 9 does that)
  - Do NOT create Tiled tilemap (Task 10 does that)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []
  - **Reason**: Asset pipeline work — image inspection, JSON construction, sprite packing. Needs careful mapping of frame names to game requirements.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with nothing in Wave 3 — it starts Wave 3 and other tasks depend on it)
  - **Parallel Group**: Wave 3 (starts first, blocks Tasks 9, 10)
  - **Blocks**: Tasks 9, 10
  - **Blocked By**: Tasks 1 (working repo), 3 (asset audit)

  **References**:
  - `src/assets/new/ASSET_AUDIT.md` — created by Task 3, lists all available sprites with dimensions and animation states
  - `src/assets/sprites/sprites.json` — KickPunch's EXISTING atlas JSON (JSON Hash format). Study this format EXACTLY — the new atlas must match the same structure: `{ "frames": { "frameName": { "frame": {"x","y","w","h"}, "rotated": false, "trimmed": false, "spriteSourceSize": {...}, "sourceSize": {...} } } }`
  - `src/assets/sprites/sprites.png` — KickPunch's existing atlas image. Compare dimensions to understand the expected sprite scale.
  - Phaser CE `atlasJSONHash` loader: expects `{ frames: { "name": { frame: {x,y,w,h} } } }` format
  - KickPunch entity files (`src/entities/main-character/hero.js`, `src/entities/foes/npc.js`, `src/entities/foes/animations.js`) — contain `this.animations.add('animName', Phaser.Animation.generateFrameNames('prefix', start, end, suffix, pad))` calls. The new atlas frame names MUST be compatible with these calls (or Task 9 will update them).

  **Acceptance Criteria**:
  - [ ] `src/assets/sprites-new.png` exists (the new atlas image)
  - [ ] `src/assets/sprites-new.json` exists (JSON Hash format atlas data)
  - [ ] Atlas JSON contains frames for: hero_idle, hero_walk, hero_jab1, hero_jab2, hero_uppercut, hero_kick, hero_hurt, hero_death, enemy_idle, enemy_walk, enemy_attack, enemy_hurt, enemy_death, pickup_brandAwareness, pickup_engagement, effect_hitspark
  - [ ] `src/assets/RESOLUTION.md` documents resolution decision and any animation workarounds
  - [ ] Frame names follow `{entity}_{action}_{frameNumber}` convention

  **QA Scenarios**:

  ```
  Scenario: Atlas JSON is valid and contains all required frames
    Tool: Bash (node)
    Preconditions: sprites-new.json created
    Steps:
      1. Run: node -e "const a = require('./src/assets/sprites-new.json'); const f = Object.keys(a.frames); console.log('Total frames:', f.length); const required = ['hero_idle', 'hero_walk', 'hero_jab1', 'hero_uppercut', 'enemy_idle', 'enemy_attack', 'pickup_brandAwareness', 'effect_hitspark']; required.forEach(r => { const found = f.filter(k => k.startsWith(r)); console.log(r + ':', found.length, 'frames'); if(found.length === 0) throw new Error('MISSING: ' + r); });"
      2. Assert exit code 0
      3. Assert each required prefix has ≥1 frame
    Expected Result: All required animation prefixes have frames in the atlas
    Failure Indicators: Missing prefix, 0 frames for any required animation, JSON parse error
    Evidence: .sisyphus/evidence/task-8-atlas-validation.txt

  Scenario: Atlas PNG is valid image with correct dimensions
    Tool: Bash
    Preconditions: sprites-new.png created
    Steps:
      1. Run `file src/assets/sprites-new.png` — assert "PNG image data"
      2. Run: node -e "const s = require('fs').statSync('./src/assets/sprites-new.png'); console.log('Size:', s.size, 'bytes'); if(s.size < 1000) throw new Error('Atlas too small');"
      3. Assert file is >1KB (not empty/corrupt)
    Expected Result: Valid PNG image of reasonable size
    Failure Indicators: Not a PNG, file too small, corrupt image
    Evidence: .sisyphus/evidence/task-8-atlas-image.txt
  ```

  **Commit**: YES
  - Message: `art: create new sprite atlas from asset pack`
  - Files: src/assets/sprites-new.png, src/assets/sprites-new.json, src/assets/RESOLUTION.md
  - Pre-commit: atlas JSON parses without error

- [ ] 9. Integrate Sprite Atlas into Game, Remap Animations

  **What to do**:
  - Replace KickPunch's original sprite atlas with the new one from Task 8
  - In the Phaser preloader state (look in `src/states/` for the preload/boot state — likely `src/states/preloader.js` or `src/states/boot.js`), change the atlas load call:
    - From: `game.load.atlasJSONHash('sprites', 'assets/sprites/sprites.png', 'assets/sprites/sprites.json')` (or similar)
    - To: `game.load.atlasJSONHash('sprites', 'assets/sprites-new.png', 'assets/sprites-new.json')`
  - Update ALL animation definitions in entity files to use new frame names:
    - `src/entities/main-character/hero.js` — remap idle, walk, punch, kick, hurt, death animations to `hero_idle_N`, `hero_walk_N`, etc.
    - `src/entities/foes/npc.js` and `src/entities/foes/animations.js` — remap to `enemy_idle_N`, `enemy_walk_N`, etc.
    - Any pickup/collectable handling in `src/states/gameplay.js` — remap to new pickup frame names
  - Use `Phaser.Animation.generateFrameNames()` with the new naming convention: `generateFrameNames('hero_idle_', 0, 3, '', 0)` for `hero_idle_0` through `hero_idle_3`
  - If the resolution changed (documented in `src/assets/RESOLUTION.md`):
    - Update game resolution constants wherever they are defined — check `src/index.js` (Phaser.Game constructor), `src/states/gameplay.js`, and entity files for hardcoded pixel values
    - Update `src/index.js` — change Phaser.Game constructor dimensions
    - Recalibrate: foreground Y position, walk constraint Y, spawn positions, hitbox sizes, movement speeds — these may be hardcoded numbers rather than named constants, so search for the specific values (e.g., `123`, `96`, `240`, `160`)
    - Scale ALL numeric constants proportionally (e.g., if resolution doubled: positions × 2, speeds × 2)
  - Update entity constructors to use correct sprite dimensions (anchor points, collision bodies, group sorting thresholds)
  - Test that ALL animations play correctly: no missing frames, no flickering, correct loop settings
  - Keep KickPunch's original atlas files in place as backup (don't delete them)

  **Must NOT do**:
  - Do NOT modify the combo system logic (Task 11 does that)
  - Do NOT add new animation states beyond what KickPunch already has
  - Do NOT modify enemy AI or combat behavior
  - Do NOT touch audio

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []
  - **Reason**: File-by-file sprite remapping. Requires reading existing animation code, understanding Phaser CE animation API, and carefully updating every frame reference. Medium complexity, high tedium.

  **Parallelization**:
  - **Can Run In Parallel**: NO (sequential after Task 8)
  - **Parallel Group**: Wave 3 (but sequential dependency within wave)
  - **Blocks**: Tasks 11, 12, 14
  - **Blocked By**: Task 8 (needs new atlas)

  **References**:
  - `src/assets/sprites-new.json` — the new atlas from Task 8, defines all available frame names
  - `src/assets/RESOLUTION.md` — from Task 8, documents resolution change and scaling factors
  - Preloader state (find in `src/states/` — likely `src/states/preloader.js` or `src/states/boot.js`) — where the atlas is loaded. Look for `game.load.atlasJSONHash` call.
  - `src/entities/main-character/hero.js` — `this.animations.add()` calls define player animations. Each call references frame name prefixes. Must update ALL of them.
  - `src/entities/foes/npc.js` and `src/entities/foes/animations.js` — enemy animation definitions. Same pattern as hero.
  - Game resolution and pixel constants are NOT in a `globals.js` file — they're spread across `src/index.js` (game dimensions), `src/states/gameplay.js` (level layout), and entity files (sprite sizes, collision boxes). Search for values like `240`, `160`, `123`, `96`, `48` to find all resolution-dependent constants.
  - Phaser CE Animation API: `animations.add(name, frames, fps, loop)` — frames is an array of frame name strings from the atlas

  **Acceptance Criteria**:
  - [ ] Game loads new sprite atlas (no missing atlas errors in console)
  - [ ] Player character displays with new art (idle, walk, attack animations all play)
  - [ ] Enemies display with new art (idle, walk, attack, hurt, death all play)
  - [ ] No "frame not found" or "missing animation" warnings in browser console
  - [ ] If resolution changed: all constants updated, game still plays correctly (no sprites offscreen, proper collision)
  - [ ] `npm start` → game is playable with new sprites

  **QA Scenarios**:

  ```
  Scenario: New sprites render correctly in-game
    Tool: Playwright
    Preconditions: npm start running, new atlas integrated
    Steps:
      1. Navigate to http://localhost:3000
      2. Wait for canvas (selector: 'canvas', timeout: 10s)
      3. Start game (press Enter/Space past title)
      4. Wait 2 seconds for gameplay to load
      5. Screenshot gameplay — assert canvas is not blank
      6. Check browser console for warnings containing "frame" or "animation" — assert none
      7. Send right arrow key for 1 second → screenshot (character should be walking with new art)
      8. Send punch key → screenshot (attack animation should play)
    Expected Result: Character displays new art, all animations play smoothly, no console warnings
    Failure Indicators: Black/missing sprites, animation warnings, original KickPunch art still showing
    Evidence: .sisyphus/evidence/task-9-sprites-gameplay.png

  Scenario: No missing frame errors in console
    Tool: Playwright
    Preconditions: Game running with new atlas
    Steps:
      1. Navigate to http://localhost:3000
      2. Collect all console warnings/errors during 30 seconds of gameplay
      3. Filter for "frame", "animation", "atlas", "sprite" related messages
      4. Assert zero warnings matching these terms
    Expected Result: Clean console — all frames resolve correctly
    Failure Indicators: Any "Cannot find frame" or "Missing animation" warnings
    Evidence: .sisyphus/evidence/task-9-console-clean.txt
  ```

  **Commit**: YES
  - Message: `art: integrate new sprites and remap animations`
  - Files: src/entities/main-character/hero.js, src/entities/foes/npc.js, src/entities/foes/animations.js, src/states/preloader.js (or boot.js), src/index.js (if resolution changed)
  - Pre-commit: `npm start` serves, no missing frame errors

- [ ] 10. Create New Stage Tilemap in Tiled

  **What to do**:
  - Create a new stage tilemap using Tiled Map Editor (JSON export format)
  - The map should use background/foreground layers from the "Beat em Up Graphics Pack"
  - Design a single stage with 5-7 screen widths of scrollable area (enough for 3+ wave encounters)
  - Tilemap layers — MUST match KickPunch's existing layer naming (verify in the cloned repo's existing tilemap files). The actual layer names used by `createLevel()` in `src/states/gameplay.js` are likely: `paralax` (background), `background` (mid-ground), `foreground` (walkable surface). Object layers for spawn points and collectables may use names like `actors`, `hotpoints`, `collectables`. **Check the existing tilemap JSON files and `createLevel()` method to get exact names before creating the new map.**
    - Match whatever layer names `src/states/gameplay.js` expects in its `createLayer()` and object layer parsing calls
    - **collectables** layer (or whatever the existing name is) — pickup spawn positions (food + 2 power-up locations)
    - **hotpoints** layer (or matching name) — wave trigger positions (3+ trigger points along the X axis, spaced apart)
  - Each hotpoint must include custom properties that the WaveManager (Task 13) can read:
    - `waveId` — which wave definition to trigger
    - `enemyCount` — how many enemies to spawn
    - `enemyTypes` — comma-separated list of enemy types
  - Place power-up pickups at strategic locations:
    - "Brand Awareness" pickup before the hardest wave
    - "Engagement" pickup at the midpoint
  - Use tilesets from the asset pack (`src/assets/new/` — background/foreground layers)
  - Export as JSON format compatible with Phaser CE's `game.load.tilemap('map', path, null, Phaser.Tilemap.TILED_JSON)`
  - Save tileset images alongside the tilemap in `src/assets/maps/`
  - **Wire the new tilemap into the game's asset loading and level flow** (CRITICAL — without this the game won't use the new map):
    - In `src/states/preloader.js`: add a `game.load.tilemap()` call for the new stage JSON file (e.g., `game.load.tilemap('linkedin-stage', 'assets/maps/stage1.json', null, Phaser.Tilemap.TILED_JSON)`)
    - Also load any new tileset images the map references: `game.load.image('new-tileset', 'assets/maps/tileset.png')` (or however the pack tiles are named)
    - In `src/states/act01.js`: currently calls `createLevel('act1')` which loads the old KickPunch tilemap. Change this to load the new tilemap key (e.g., `createLevel('linkedin-stage')` or update the tilemap key mapping)
    - Also in `src/states/act01.js`: currently calls `goLevel('act2')` to transition to a second act — since we only have 1 stage, change this to transition to the Victory state instead (or remove the act2 transition entirely). Coordinate with Task 15 which creates the Victory state.
    - Verify that `src/states/gameplay.js`'s `createLevel()` method can load the new map by checking what key it expects and how it resolves tilemap layer names
  - The existing KickPunch map files provide the template for property naming and layer structure

  **Must NOT do**:
  - Do NOT create multiple stages (one stage for MVP)
  - Do NOT add boss encounter areas
  - Do NOT use KickPunch's existing tileset images (use new pack art)
  - Do NOT manually edit JSON — use Tiled Editor for map creation

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []
  - **Reason**: Map design with specific layer structure and custom properties. Requires understanding of Tiled JSON format and Phaser CE tilemap loading. Creative+technical.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 9, once Task 8 is done)
  - **Parallel Group**: Wave 3 (parallel with Task 9 after Task 8 completes)
  - **Blocks**: Task 13
  - **Blocked By**: Tasks 3 (asset audit), 8 (sprite atlas — shared tilesets)

  **References**:
  - `src/assets/new/` — background/foreground layer images from the asset pack (identified in Task 3 audit)
  - KickPunch's existing tilemap: Look for `.json` tilemap files in `src/assets/` (possibly in `src/assets/levels/` or similar). Study the layer names, property format, and hotpoint structure. The new map MUST use the same layer name conventions that `src/states/gameplay.js` expects, or the loading code must be updated.
  - `src/states/gameplay.js` — contains `createLevel()` and hotpoint/collectable initialization methods. Read how it parses tilemap layers: which layer names it looks for (`createLayer('layerName')`), which object layers it iterates, and what properties it expects on hotpoint and collectable objects.
  - `src/states/preloader.js` — where tilemap and tileset assets are loaded. Study the existing `game.load.tilemap()` and `game.load.image()` calls to understand the key naming pattern. Add new load calls for the new stage tilemap and its tileset images.
  - `src/states/act01.js` — calls `createLevel('act1')` to load the first act's tilemap, and `goLevel('act2')` to transition to act 2. This file must be updated to use the new tilemap key and to route end-of-stage to Victory instead of act2.
  - Phaser CE Tilemap: loaded via `game.load.tilemap()` + `game.add.tilemap()`, layers accessed via `map.createLayer('layerName')`
  - Check existing tileset file locations and naming — tilesets may be in `src/assets/sprites/` or a dedicated `src/assets/tilesets/` folder.
  - Tilemap layer names MUST match: `paralax`, `background`, `background-items`, `foreground` (tile layers); `collectables`, `actors`, `hotpoints` (object layers) — these are the exact names `createLevel()` uses.

  **Acceptance Criteria**:
  - [ ] New tilemap JSON file exists (in `src/assets/` or `src/assets/maps/` — match existing convention)
  - [ ] Tilemap has layers matching what `src/states/gameplay.js` `createLevel()` expects: `paralax`, `background`, `background-items`, `foreground` (tile layers); `collectables`, `actors`, `hotpoints` (object layers)
  - [ ] At least 3 hotpoints placed along X axis with wave trigger properties (waveId, enemyCount, enemyTypes or equivalent)
  - [ ] At least 2 power-up pickup positions (Brand Awareness + Engagement) on the collectables/object layer
  - [ ] Tileset images saved alongside tilemap and referenced correctly in the JSON
  - [ ] Map is 5-7 screens wide (enough for scroll + 3 wave encounters)
  - [ ] `src/states/preloader.js` updated to load the new tilemap and tileset assets
  - [ ] `src/states/act01.js` updated to use the new tilemap key and route end-of-stage appropriately (no act2 transition)

  **QA Scenarios**:

  ```
  Scenario: Tilemap JSON is valid and has required structure
    Tool: Bash (node)
    Preconditions: stage1.json created
    Steps:
      1. Run: node -e "const m = require('./src/assets/maps/stage1.json'); console.log('Layers:', m.layers.map(l=>l.name)); const tileLayers = ['paralax','background','background-items','foreground']; const objectLayers = ['collectables','actors','hotpoints']; const allRequired = [...tileLayers, ...objectLayers]; allRequired.forEach(r => { if(!m.layers.find(l=>l.name===r)) throw new Error('Missing layer: '+r); }); const hp = m.layers.find(l=>l.name==='hotpoints'); console.log('Hotpoints:', hp.objects ? hp.objects.length : 0); if(!hp.objects || hp.objects.length < 3) throw new Error('Need 3+ hotpoints');"
      2. Assert exit code 0
      3. Assert output shows all required layers (paralax, background, background-items, foreground, collectables, actors, hotpoints) and ≥3 hotpoints
    Expected Result: Valid Tiled JSON with all required tile and object layers and adequate hotpoints
    Failure Indicators: Missing layers, <3 hotpoints, invalid JSON, wrong layer names
    Evidence: .sisyphus/evidence/task-10-tilemap-validation.txt

  Scenario: Hotpoints have required custom properties
    Tool: Bash (node)
    Preconditions: stage1.json created
    Steps:
      1. Run: node -e "const m = require('./src/assets/maps/stage1.json'); const hp = m.layers.find(l=>l.name==='hotpoints'); hp.objects.forEach((o,i) => { console.log('Hotpoint', i, ':', JSON.stringify(o.properties)); const props = o.properties || {}; if(!props.waveId && !props.waveId===0) throw new Error('Hotpoint '+i+' missing waveId'); });"
      2. Assert each hotpoint has waveId property
    Expected Result: All hotpoints have waveId and enemyCount properties
    Failure Indicators: Missing properties on any hotpoint object
    Evidence: .sisyphus/evidence/task-10-hotpoint-props.txt

  Scenario: Preloader loads new tilemap and game starts with new map
    Tool: Playwright
    Preconditions: npm start running, preloader.js and act01.js updated
    Steps:
      1. Navigate to http://localhost:3000
      2. Wait for canvas (selector: 'canvas', timeout: 10s)
      3. Start game (press Enter/Space past title)
      4. Wait 3 seconds for gameplay to load
      5. Screenshot gameplay — assert canvas shows game world (not black/blank)
      6. Check browser console for errors related to tilemap loading (e.g., "Cannot read property", "tilemap", "createLayer") — assert none
    Expected Result: Game loads with new tilemap, no asset loading errors
    Failure Indicators: Black screen, tilemap loading errors in console, crash on level creation
    Evidence: .sisyphus/evidence/task-10-tilemap-ingame.png
  ```

  **Commit**: YES
  - Message: `feat: create new stage tilemap and wire into game flow`
  - Files: src/assets/maps/stage1.json, src/assets/maps/*.png (tilesets), src/states/preloader.js, src/states/act01.js
  - Pre-commit: JSON parses without error, `npm start` loads new map

- [ ] 11. Wire ComboSystem into Hero Class

  **What to do**:
  - Import and instantiate `ComboSystem` (from Task 4) inside `src/entities/main-character/hero.js`
  - Replace KickPunch's existing simple punch/kick attack logic with combo-driven attacks:
    - Current flow: press punch → play punch animation → deal damage → cooldown
    - New flow: press punch → ComboSystem.input('punch', now) → ComboSystem fires `onComboStep` → play appropriate animation (jab1, jab2, or uppercut) → deal appropriate damage → apply hitstop
  - Map combo states to new animation names (from Task 9's remapped atlas):
    - `jab1` → play `hero_jab1` animation
    - `jab2` → play `hero_jab2` animation
    - `uppercut` → play `hero_uppercut` animation (bigger hitbox, more damage, more hitstop)
  - Add **hitstop** on hit: freeze both attacker and target for N frames (6 frames for jabs, 11 frames for uppercut). Implement by pausing animations and position updates for the hitstop duration.
  - Apply attack speed multiplier from PowerUpManager (Task 12 will provide the reference, but this task should read the multiplier):
    - The combo window and attack cooldowns should be divided by `powerUpManager.getAttackSpeedMultiplier()` if a PowerUpManager reference is available on the Hero
    - If PowerUpManager is not yet wired (Task 12 runs in parallel), use a stub: `this.getAttackSpeedMultiplier = () => 1.0;` that Task 12 will override
  - Kick remains as a standalone attack (NOT part of the combo chain) — press kick → play `hero_kick` animation → deal kick damage → normal cooldown
  - Update damage values:
    - Jab1: 10 damage (same as current punch)
    - Jab2: 10 damage
    - Uppercut: 25 damage (finisher bonus)
    - Kick: 15 damage (unchanged)
  - Wire `ComboSystem.update()` into the Hero's `update()` loop so timeout/expiry is checked each frame

  **Must NOT do**:
  - Do NOT add grab/throw, jump attacks, or special moves
  - Do NOT add kick combos or branching combo trees
  - Do NOT modify enemy AI (enemies react to hits the same as before)
  - Do NOT add air combos or juggle physics

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: Integrating state machine into existing entity code with animation callbacks, hitstop timing, and damage logic. Requires understanding both ComboSystem API and Hero.js internals.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 12, 13 — within Wave 3)
  - **Parallel Group**: Wave 3 (parallel with Tasks 12, 13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 4 (ComboSystem), 9 (new sprite animations)

  **References**:
  - `src/systems/ComboSystem.js` — the module built in Task 4. API: `input(action, time)`, `update(time)`, `getState()`, `onComboStep(cb)`, `onComboComplete(cb)`, `onComboReset(cb)`.
  - `src/entities/main-character/hero.js` — the player entity. Key methods: `punch()`, `kick()`, `update()`. Contains `this.animations.play('animName')` calls and `isAttacking` flag. The combo integration replaces the punch() method internals.
  - Combat constants (damage values, cooldowns) — these may be hardcoded numbers in `src/entities/main-character/hero.js` rather than named constants in a globals file. Search for values like `10` (punch damage), `15` (kick damage), `100` (punch cooldown), `80` (kick cooldown). Add new constants for combo damage values and hitstop durations.
  - SOR2 hitstop research: 6 frames for light attacks, 11 frames for heavy (uppercut). At 60fps: 100ms for jabs, 183ms for uppercut. Implement by setting a `hitstopTimer` that blocks update() logic.
  - `src/assets/sprites-new.json` — frame names: `hero_jab1_N`, `hero_jab2_N`, `hero_uppercut_N` (from Task 8/9)

  **Acceptance Criteria**:
  - [ ] Pressing punch 3 times in succession plays jab1 → jab2 → uppercut animations
  - [ ] Uppercut deals 25 damage (more than jab's 10)
  - [ ] Hitstop freezes action briefly on each hit (visible pause)
  - [ ] Combo resets if player waits too long between punches
  - [ ] Kick still works independently (not part of combo chain)
  - [ ] ComboSystem.update() called every frame in Hero.update()

  **QA Scenarios**:

  ```
  Scenario: Combo chain plays correct animations in-game
    Tool: Playwright
    Preconditions: npm start running, combo system wired into Hero
    Steps:
      1. Navigate to http://localhost:3000
      2. Start game past title screen
      3. Wait for gameplay to load (2s)
      4. Press punch key 3 times with ~200ms gaps
      5. Take screenshot after each press (3 screenshots total)
      6. Assert canvas content changes between screenshots (different animation frames)
      7. Check console for any errors
    Expected Result: Three visually distinct attack animations play in sequence
    Failure Indicators: Same animation repeating, no animation change, console errors
    Evidence: .sisyphus/evidence/task-11-combo-animation-1.png, task-11-combo-animation-2.png, task-11-combo-animation-3.png

  Scenario: Combo times out and resets
    Tool: Playwright
    Preconditions: npm start running, combo wired
    Steps:
      1. Start game, enter gameplay
      2. Press punch once → wait 1 second (past 400ms combo window)
      3. Press punch again → should play jab1 (not jab2)
      4. Screenshot after second punch
    Expected Result: Second punch plays jab1 animation (combo reset, not continuation)
    Failure Indicators: Second punch plays jab2 (combo didn't reset)
    Evidence: .sisyphus/evidence/task-11-combo-timeout.png
  ```

  **Commit**: YES
  - Message: `feat: wire combo system into hero combat`
  - Files: src/entities/main-character/hero.js
  - Pre-commit: `npm start` serves, combo executes

- [ ] 12. Wire PowerUpManager into Gameplay + Pickups

  **What to do**:
  - Import and instantiate `PowerUpManager` (from Task 5) in `src/states/gameplay.js`
  - Add 2 new pickup types to the game's pickup/collectable system:
    - `brandAwareness` — "Brand Awareness" power-up pickup
    - `engagement` — "Engagement" power-up pickup
  - When the player overlaps a power-up pickup sprite:
    1. Call `powerUpManager.collect('brandAwareness', game.time.now)` or `collect('engagement', ...)`
    2. Destroy the pickup sprite
    3. Play a pickup sound effect (reuse existing food pickup SFX)
    4. Show a brief text label floating up from the player: "Brand Awareness!" or "Engagement!" (use Phaser BitmapText or Text object, tween it upward and fade out over 1 second)
  - Wire the attack speed multiplier into the Hero:
    - Pass a reference to `powerUpManager` to the Hero instance
    - In Hero.js, `this.getAttackSpeedMultiplier = () => this.powerUpManager ? this.powerUpManager.getAttackSpeedMultiplier() : 1.0;`
    - Apply multiplier to combo window and attack cooldowns: `effectiveCooldown = baseCooldown / this.getAttackSpeedMultiplier()`
  - Call `powerUpManager.update(game.time.now)` in the state's update loop (to expire timers)
  - Wire `onActivate` callback: when power-up activates, flash the player sprite briefly (tint → untint over 200ms)
  - Wire `onExpire` callback: when power-up expires, show brief "Power-Up Expired" text above player
  - Create power-up pickup sprites using frames from the new atlas: `pickup_brandAwareness_N`, `pickup_engagement_N`
  - Load pickup positions from the tilemap's `collectables` layer (same pattern as existing food pickups, but filtered by type property)

  **Must NOT do**:
  - Do NOT add meters, gauges, or aura effects
  - Do NOT give different mechanical effects to different power-ups (both = attack speed)
  - Do NOT add permanent upgrades (power-ups are timed: 15 seconds)
  - Do NOT modify the PowerUpManager module's core logic (only consume its API — the `getRemainingTime(type)` method is already provided by Task 5)

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: Integration of PowerUpManager into game state + entity layer. Requires understanding pickup collision system, tilemap collectables layer, Phaser tweens for visual feedback, and Hero attack timing.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 11, 13 — within Wave 3)
  - **Parallel Group**: Wave 3 (parallel with Tasks 11, 13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 5 (PowerUpManager), 9 (new sprite atlas with pickup frames)

  **References**:
  - `src/systems/PowerUpManager.js` — the module built in Task 5. API: `collect(type, time)`, `update(time)`, `getAttackSpeedMultiplier()`, `isActive(type)`, `getRemainingTime(type)`, `onActivate(cb)`, `onExpire(cb)`.
  - `src/states/gameplay.js` — the main gameplay state. Contains: collectable/pickup initialization that reads pickup positions from tilemap. Study how food pickups are created and their overlap callback. This is where PowerUpManager instantiation and update calls go.
  - `src/entities/main-character/hero.js` — needs `powerUpManager` reference for attack speed. Task 11 adds `this.getAttackSpeedMultiplier()` stub; this task replaces it with the real manager.
  - Pickup/collectable logic is inside `src/states/gameplay.js` (there is NO separate `src/entities/Pickup.js` file) — study the existing overlap callback pattern for food pickups to add power-up type handling alongside it.
  - `src/assets/sprites-new.json` — atlas frames: `pickup_brandAwareness_N`, `pickup_engagement_N` (from Task 8)
  - New tilemap (from Task 10) — collectables/object layer with power-up positions and type properties

  **Acceptance Criteria**:
  - [ ] Walking over "Brand Awareness" pickup activates it (pickup disappears, "Brand Awareness!" text appears)
  - [ ] Walking over "Engagement" pickup activates it similarly
  - [ ] Attack speed visibly increases when power-up is active (combo/cooldown feels faster)
  - [ ] Both power-ups active simultaneously → even faster attacks (2.0x multiplier)
  - [ ] Power-up expires after 15 seconds with "Power-Up Expired" text
  - [ ] `powerUpManager.update()` called in state update loop

  **QA Scenarios**:

  ```
  Scenario: Power-up pickup collected and attack speed increases
    Tool: Playwright
    Preconditions: npm start running, power-ups wired, at least 1 power-up pickup on map
    Steps:
      1. Navigate to http://localhost:3000, start game
      2. Move character to known power-up pickup location
      3. Walk over the pickup sprite
      4. Assert pickup sprite disappears from screen
      5. Screenshot — look for floating "Brand Awareness!" or "Engagement!" text
      6. Rapidly press punch 3 times → observe combo speed is noticeably faster
      7. Wait 16 seconds (past 15s expiry)
      8. Press punch 3 times → speed should return to normal
    Expected Result: Pickup collected, text shown, attacks feel faster, returns to normal after expiry
    Failure Indicators: Pickup doesn't disappear, no text, no speed change, doesn't expire
    Evidence: .sisyphus/evidence/task-12-powerup-collect.png

  Scenario: Power-up expiry resets attack speed
    Tool: Playwright
    Preconditions: Game running, power-up just collected
    Steps:
      1. Collect a power-up
      2. Note attack speed (count punches possible in 3 seconds)
      3. Wait 16 seconds for expiry
      4. Count punches possible in 3 seconds again
      5. Assert post-expiry punch count is lower than during power-up
    Expected Result: Attack speed returns to 1.0x multiplier after 15 seconds
    Failure Indicators: Speed stays fast forever, or speed doesn't change at all
    Evidence: .sisyphus/evidence/task-12-powerup-expiry.txt
  ```

  **Commit**: YES
  - Message: `feat: wire power-up pickups into gameplay`
  - Files: src/states/gameplay.js, src/entities/main-character/hero.js (add powerUpManager reference)
  - Pre-commit: `npm start` serves, power-ups work

- [ ] 13. Wire WaveManager into Stage + Screen-Lock

  **What to do**:
  - Import and instantiate `WaveManager` (from Task 6) in `src/states/gameplay.js`
  - Replace KickPunch's existing hotpoint trigger system with WaveManager-driven encounters:
    - Current: hotpoints spawn enemies at fixed X positions, camera scrolls freely
    - New: hotpoints trigger waves → camera locks to current screen bounds → enemies spawn → kill all → camera unlocks → scroll continues
  - Read wave definitions from the tilemap hotpoints layer (Task 10):
    - For each hotpoint object in `stage1.json`, create a wave definition: `{ triggerX, enemies: [{type, x, y}] }`
    - Use the hotpoint's `waveId`, `enemyCount`, `enemyTypes` properties
  - Implement camera lock/unlock in response to WaveManager callbacks:
    - `onWaveTrigger`: set `game.camera.bounds` to the current screen (lock X scrolling). Player can still move vertically within the screen.
    - `onWaveCleared`: reset `game.camera.bounds` to the full map width (unlock scrolling). Optionally add a brief "GO →" arrow indicator.
  - Wire enemy tracking:
    - When enemies are spawned for a wave, track how many are alive
    - When an enemy dies (in its death callback or health check), call `waveManager.enemyKilled()`
  - Call `waveManager.checkTrigger(player.x)` in the state update loop
  - Call `waveManager.update(game.time.now)` in the state update loop (for softlock timer)
  - Wire `onSoftlockClear`: if triggered, destroy all remaining enemies in the wave and show brief warning text
  - Ensure at least 3 wave encounters work in sequence across the stage

  **Must NOT do**:
  - Do NOT modify the WaveManager module itself (only consume its API)
  - Do NOT add boss encounters or special wave types
  - Do NOT add branching paths or player choice about wave order
  - Do NOT modify enemy AI or spawn patterns beyond positioning

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []
  - **Reason**: Most complex integration task — wiring WaveManager into Phaser camera system, enemy lifecycle, tilemap hotpoints, and game state loop. Requires deep understanding of Phaser CE camera bounds and KickPunch's enemy spawn system.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 11, 12 — within Wave 3)
  - **Parallel Group**: Wave 3 (parallel with Tasks 11, 12)
  - **Blocks**: Task 15
  - **Blocked By**: Tasks 6 (WaveManager), 10 (new tilemap with hotpoints)

  **References**:
  - `src/systems/WaveManager.js` — the module built in Task 6. API: `checkTrigger(playerX)`, `enemyKilled()`, `update(time)`, `isLocked()`, `onWaveTrigger(cb)`, `onWaveCleared(cb)`, `onSoftlockClear(cb)`.
  - `src/states/gameplay.js` — the main gameplay state. Key areas:
    - Hotpoint initialization method (e.g., `_initHotpoints()` or similar) — EXISTING hotpoint trigger system to REPLACE. Study how it reads tilemap object layer and spawns enemies.
    - Enemy spawn method (e.g., `_spawnEnemy()`, `_addEnemy()`, or `addEnemy()`) — how enemies are created and added to the game world. May use `TileMapConsts` for position lookups.
    - `update()` — main loop where WaveManager.checkTrigger and .update must be called
  - New tilemap (from Task 10) — hotpoints object layer with wave definitions
  - Phaser CE camera system: `game.camera.bounds = new Phaser.Rectangle(x, y, w, h)` for lock, `game.camera.bounds = null` or set to full map for unlock. Also `game.camera.follow(player)` should remain active.
  - `src/entities/foes/npc.js` — enemy entity. Find the death/destroy callback where `waveManager.enemyKilled()` must be called. Look for `kill()`, `die()`, or health <= 0 check.

  **Acceptance Criteria**:
  - [ ] Walking to a trigger point locks the camera (can't scroll past current screen)
  - [ ] Enemies spawn when wave triggers
  - [ ] Killing all enemies unlocks the camera (scrolling resumes)
  - [ ] At least 3 waves work in sequence across the stage
  - [ ] Softlock prevention: wave auto-clears after 60 seconds if enemies get stuck
  - [ ] `waveManager.checkTrigger()` and `waveManager.update()` called each frame

  **QA Scenarios**:

  ```
  Scenario: Wave triggers and screen locks on enemy encounter
    Tool: Playwright
    Preconditions: npm start running, waves wired, stage has 3+ hotpoints
    Steps:
      1. Navigate to http://localhost:3000, start game
      2. Walk right continuously toward first hotpoint trigger
      3. When camera stops scrolling → wave triggered. Screenshot.
      4. Assert enemies are visible on screen
      5. Attack enemies until all dead
      6. Assert camera starts scrolling again (move right → screen follows)
      7. Screenshot after unlock
    Expected Result: Camera locks during wave, enemies spawn, camera unlocks after clearing
    Failure Indicators: Camera never locks, no enemies spawn, camera stays locked after clearing
    Evidence: .sisyphus/evidence/task-13-wave-lock.png, task-13-wave-unlock.png

  Scenario: Multiple waves trigger in sequence
    Tool: Playwright
    Preconditions: Game running with wave system
    Steps:
      1. Clear wave 1 → scroll right → hit wave 2 trigger → camera locks again
      2. Clear wave 2 → scroll right → hit wave 3 trigger → camera locks again
      3. Clear wave 3 → camera unlocks, can scroll to end of stage
    Expected Result: 3 distinct wave encounters with lock/unlock cycle each time
    Failure Indicators: Second wave doesn't trigger, camera stays locked permanently, enemies don't spawn
    Evidence: .sisyphus/evidence/task-13-wave-sequence.txt
  ```

  **Commit**: YES
  - Message: `feat: wire wave manager and screen-lock into stage`
  - Files: src/states/gameplay.js, src/entities/foes/npc.js (death callback)
  - Pre-commit: `npm start` serves, waves trigger and clear

- [ ] 14. Add LinkedIn Branding to UI

  **What to do**:
  - Update the HUD (heads-up display) to show "LinkedIn Campaigns" as the character name:
    - Find the HUD code in `src/ui/` — there should be a health bar, score, or status display
    - Add or update the player name label to read "LinkedIn Campaigns"
    - Use a clean pixel font — reuse whatever font KickPunch already uses for its HUD
  - Add power-up status indicators to the HUD:
    - Show active power-up names and remaining time near the health bar
    - "Brand Awareness" with a countdown timer (e.g., "Brand Awareness: 12s")
    - "Engagement" with a countdown timer
    - If no power-up is active, these indicators are hidden
    - Read state from `powerUpManager.isActive(type)` and remaining time
  - Update the title screen / menu:
    - Change the game title text to "LinkedIn Campaigns: Street Brawl" (or similar — keep it fun/punchy)
    - Keep the existing title screen layout, just update the text
  - Add a brief intro text on game start: "Use Brand Awareness and Engagement power-ups to gain the competitive advantage!" — show for 3 seconds, then fade out. This reinforces the marketing message.
  - Ensure branding is LIGHT — no LinkedIn logo, no corporate color scheme forced onto the game. The game should feel like a retro brawler first, LinkedIn branding second.

  **Must NOT do**:
  - Do NOT add LinkedIn logos or corporate imagery
  - Do NOT change the game's color palette to LinkedIn blue
  - Do NOT add loading screens with marketing copy
  - Do NOT modify gameplay or mechanics — UI/text only
  - Do NOT add analytics or tracking

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: Text updates and minor UI additions. No complex logic — just changing labels, adding text objects, and reading PowerUpManager state for indicators.

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 15 if dependencies met, but typically sequential in Wave 4)
  - **Parallel Group**: Wave 4
  - **Blocks**: Task 15
  - **Blocked By**: Tasks 9 (sprites integrated), 11 (combo wired), 12 (power-ups wired)

  **References**:
  - `src/ui/` — HUD components. Look for health bar, score display, player name text. KickPunch likely uses Phaser.BitmapText or Phaser.Text for HUD elements.
  - `src/states/main-menu.js` — title screen / menu state. Find where game title is rendered and update the text. (Verify exact filename — may be `main-menu.js` or similar.)
  - `src/systems/PowerUpManager.js` — `isActive(type)`, `getActivePowerUps()`, `getRemainingTime(type)` — read these for HUD indicators. The `getRemainingTime(type)` method returns remaining seconds for countdown display.
  - `src/states/gameplay.js` — where HUD is created/updated. Power-up indicators should be added here or in a HUD manager.
  - Phaser CE Text: `game.add.text(x, y, 'text', style)` or `game.add.bitmapText(x, y, font, text, size)` — use whichever KickPunch already uses.

  **Acceptance Criteria**:
  - [ ] "LinkedIn Campaigns" visible as character name in the HUD during gameplay
  - [ ] Title screen shows updated game title (not "KickPunch")
  - [ ] Power-up indicators show when active (name + countdown)
  - [ ] Power-up indicators hide when no power-up is active
  - [ ] Intro message displays briefly on game start and fades out
  - [ ] Branding feels light — game still looks like a retro brawler

  **QA Scenarios**:

  ```
  Scenario: LinkedIn branding visible in HUD and title
    Tool: Playwright
    Preconditions: npm start running, branding applied
    Steps:
      1. Navigate to http://localhost:3000
      2. Screenshot title screen — assert text "LinkedIn Campaigns" appears somewhere on screen (OCR or visual check)
      3. Start game
      4. Screenshot gameplay HUD — assert "LinkedIn Campaigns" visible as player name
      5. Check that the game doesn't look "corporate" — art style is still retro pixel
    Expected Result: Character name and title screen show LinkedIn branding, game aesthetic is still retro
    Failure Indicators: No branding visible, original "KickPunch" title still showing, game looks corporate
    Evidence: .sisyphus/evidence/task-14-title-screen.png, task-14-hud-branding.png

  Scenario: Power-up HUD indicators appear and disappear
    Tool: Playwright
    Preconditions: Game running with power-ups and branding
    Steps:
      1. Start game, screenshot HUD before any power-up → assert NO power-up indicator visible
      2. Collect a Brand Awareness power-up
      3. Screenshot HUD → assert "Brand Awareness" text with countdown visible
      4. Wait 16 seconds for expiry
      5. Screenshot HUD → assert power-up indicator is gone
    Expected Result: Indicators dynamically show/hide based on active power-ups
    Failure Indicators: Indicator always visible, no countdown, indicator doesn't disappear after expiry
    Evidence: .sisyphus/evidence/task-14-powerup-hud-active.png, task-14-powerup-hud-expired.png
  ```

  **Commit**: YES
  - Message: `feat: add linkedin branding to ui`
  - Files: src/ui/*.js, src/states/main-menu.js, src/states/gameplay.js
  - Pre-commit: `npm start` serves, branding visible

- [ ] 15. Add Victory Screen + End-of-Stage Flow

  **What to do**:
  - Create a new Phaser state: `src/states/Victory.js` — displayed when the player completes the stage
  - Trigger condition: after the last wave is cleared AND the player reaches the end of the map (rightmost walkable position)
  - Victory screen content:
    - Large title text: "VICTORY!" or "STAGE COMPLETE!"
    - Score summary (if KickPunch has scoring) or simple stats: "Enemies Defeated: N", "Power-Ups Used: N"
    - Marketing callout: "Brand Awareness and Engagement gave you the edge!" — reinforces the LinkedIn message
    - "Press ENTER to play again" — restarts the game from title
  - Register the Victory state in Phaser's state manager (in `src/index.js` or wherever states are registered)
  - Detect end-of-stage:
    - Option A: Add a final hotpoint at the map's right edge that triggers the victory state
    - Option B: Check if `waveManager` has no more waves and player X > map end threshold
    - Wire this into `src/states/gameplay.js` update loop
  - Transition to victory state: `game.state.start('Victory')` — pass stats if needed via Phaser's state data or a global
  - Also handle the game-over flow (player loses all lives):
    - KickPunch likely already has a game-over state — verify it still works
    - If not, add a simple "GAME OVER — Press ENTER to retry" screen
    - Game-over should restart from the beginning (not mid-stage)

  **Must NOT do**:
  - Do NOT add end-of-stage boss fights
  - Do NOT add cutscenes or story sequences
  - Do NOT add leaderboards or online scoring
  - Do NOT add multiple endings

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
  - **Reason**: New Phaser state with text rendering. Standard state machine addition — create state, register, transition. Light integration with existing state flow.

  **Parallelization**:
  - **Can Run In Parallel**: NO (needs Tasks 13 + 14 complete)
  - **Parallel Group**: Wave 4 (sequential after Tasks 13, 14)
  - **Blocks**: Task 16
  - **Blocked By**: Tasks 13 (waves — need to know when last wave clears), 14 (branding — consistent text styling)

  **References**:
  - `src/states/` — all existing Phaser states. Study how they're registered — check `src/states/index.js` for state exports and `src/index.js` for `game.state.add('StateName', StateClass)` calls. Follow the same pattern for Victory.
  - `src/states/gameplay.js` — end-of-stage detection must be added here. Check for: last wave cleared + player at map edge.
  - `src/states/main-menu.js` — existing menu state. Study the text rendering and transition pattern for consistency.
  - `src/systems/WaveManager.js` — need to check if all waves are completed. May need to add `isAllCleared()` or check `getCurrentWave() === null` after last wave. If the API doesn't expose this, track wave completion locally in `src/states/gameplay.js` using the `onWaveCleared` callback count vs total waves.
  - KickPunch game-over handling: search for `lives`, `gameOver`, `game-over`, or `die` in the codebase to find existing death/restart flow. There may be a `src/states/game-over.js` file. Verify it still works with the new systems.

  **Acceptance Criteria**:
  - [ ] `src/states/Victory.js` exists and is registered in the state manager
  - [ ] Completing the stage (clear all waves + reach end) shows the victory screen
  - [ ] Victory screen shows stats and marketing message
  - [ ] "Press ENTER to play again" restarts the game
  - [ ] Game-over flow still works (player dies → game over → restart)
  - [ ] Full game loop works: title → gameplay → victory → title (no crashes)

  **QA Scenarios**:

  ```
  Scenario: Victory screen appears after clearing all waves
    Tool: Playwright
    Preconditions: npm start running, all systems wired, stage completable
    Steps:
      1. Start game from title screen
      2. Play through all 3+ wave encounters (clear each one)
      3. Walk to the right edge of the map after final wave
      4. Assert a victory/completion screen appears
      5. Screenshot the victory screen
      6. Assert text contains "Brand Awareness" or "Engagement" (marketing message)
      7. Press ENTER — assert game returns to title screen
    Expected Result: Victory screen with stats and marketing message, restartable
    Failure Indicators: No victory screen, game hangs after last wave, crash on restart
    Evidence: .sisyphus/evidence/task-15-victory-screen.png

  Scenario: Game-over restarts correctly
    Tool: Playwright
    Preconditions: Game running
    Steps:
      1. Start game
      2. Intentionally take damage from enemies until player dies / loses all lives
      3. Assert game-over screen appears
      4. Press ENTER/Space to restart
      5. Assert game returns to title screen or restarts gameplay
    Expected Result: Game-over handled gracefully, restart works
    Failure Indicators: Game freezes on death, no restart option, crash on restart
    Evidence: .sisyphus/evidence/task-15-game-over.png
  ```

  **Commit**: YES
  - Message: `feat: add victory screen and end-of-stage flow`
  - Files: src/states/victory.js (new), src/states/gameplay.js, src/states/index.js, src/index.js
  - Pre-commit: `npm start` serves, stage completable

- [ ] 16. Playwright Smoke Test + Production Build Verification

  **What to do**:
  - Install Playwright as a dev dependency: `npm install --save-dev @playwright/test`
  - Run `npx playwright install chromium` (only need Chromium for this game)
  - Create `playwright.config.js` with:
    - Base URL: `http://localhost:3000`
    - Timeout: 60 seconds (game takes time to load/play)
    - Screenshot on failure: enabled
    - Video recording: off (save disk)
  - Create `tests/e2e/game.spec.js` with comprehensive smoke tests:
    - **Test 1: Game loads**: Navigate to /, assert canvas renders, no console errors
    - **Test 2: Title screen**: Assert title text visible (screenshot comparison or text detection)
    - **Test 3: Game starts**: Press Enter/Space, assert gameplay begins (canvas content changes)
    - **Test 4: Player moves**: Send arrow keys, assert character position changes
    - **Test 5: Combo works**: Press punch 3 times, assert no errors (can't easily assert animation but can verify no crash)
    - **Test 6: Full playthrough** (optional, longer): Script an automated playthrough — walk right, fight enemies, collect pickups, complete stage
  - Add `"test:e2e"` script to `package.json`: `"test:e2e": "playwright test"`
  - Add a `"pretest:e2e"` or document that dev server must be running before e2e tests
  - Verify production build:
    - Run `npm run build`
    - Assert `dist/index.html` exists
    - Serve `dist/` with `npx serve dist -l 8080`
    - Run a subset of Playwright tests against `http://localhost:8080` to verify prod build is playable
  - Create a `test:all` script that runs both Jest and Playwright: `"test:all": "jest && playwright test"`

  **Must NOT do**:
  - Do NOT install all Playwright browsers (only Chromium needed)
  - Do NOT write visual regression tests (too brittle for pixel art games)
  - Do NOT add Playwright tests for every single feature (smoke coverage, not exhaustive)
  - Do NOT modify any game code in this task — tests only

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: [`playwright`]
  - **Reason**: E2E test setup and authoring against a game (not a typical web app). Needs Playwright expertise for canvas interaction, keyboard simulation, and game-specific timing. The `playwright` skill provides MCP tools for browser automation.

  **Parallelization**:
  - **Can Run In Parallel**: NO (needs everything else complete — final task before verification wave)
  - **Parallel Group**: Wave 4 (last task)
  - **Blocks**: F1-F4 (Final Verification Wave)
  - **Blocked By**: Task 15 (game must be fully playable end-to-end)

  **References**:
  - `package.json` — add Playwright dependency and test scripts
  - `playwright.config.js` — standard Playwright config. Set `webServer` to auto-start dev server: `{ command: 'npm start', port: 3000, reuseExistingServer: true }`
  - Playwright Canvas testing: interact via keyboard events (`page.keyboard.press('ArrowRight')`), verify by screenshots and console log absence. Canvas content is opaque to DOM assertions.
  - `src/states/` — state names for understanding expected game flow: Boot → Preloader → Menu → GamePlay → Victory
  - `dist/` output from `npm run build` — should contain all assets, bundled JS, and index.html
  - All previous QA scenarios from Tasks 1-15 — this test codifies the most critical ones into automated Playwright specs

  **Acceptance Criteria**:
  - [ ] `playwright.config.js` exists at project root
  - [ ] `tests/e2e/game.spec.js` exists with ≥4 test cases
  - [ ] `npx playwright test` passes all tests (with dev server running)
  - [ ] `npm run build` exits 0 and produces playable `dist/`
  - [ ] Production build serves and loads in browser (verified by Playwright against dist/)
  - [ ] `package.json` has `test:e2e` and `test:all` scripts

  **QA Scenarios**:

  ```
  Scenario: Playwright smoke tests pass
    Tool: Bash
    Preconditions: npm install completed, Playwright + Chromium installed
    Steps:
      1. Start dev server: `npm start &` (background)
      2. Wait for server to be ready (curl localhost:3000 with retries)
      3. Run `npx playwright test --reporter=list`
      4. Assert exit code 0
      5. Assert output shows ≥4 tests passed, 0 failed
      6. Kill dev server
    Expected Result: All Playwright smoke tests pass against dev server
    Failure Indicators: Tests fail, server doesn't start, Chromium not installed
    Evidence: .sisyphus/evidence/task-16-playwright-results.txt

  Scenario: Production build is playable
    Tool: Playwright
    Preconditions: npm run build completed, dist/ exists
    Steps:
      1. Serve dist/: `npx serve dist -l 8080 &`
      2. Navigate to http://localhost:8080
      3. Assert canvas renders (selector: 'canvas', timeout: 10s)
      4. Assert no JavaScript errors in console
      5. Start game (press Enter)
      6. Assert gameplay loads (canvas content changes — take before/after screenshots)
      7. Kill serve process
    Expected Result: Production build loads and is playable from static files
    Failure Indicators: 404 errors, missing assets, blank canvas, JS errors
    Evidence: .sisyphus/evidence/task-16-prod-build.png
  ```

  **Commit**: YES
  - Message: `test: add playwright smoke test and verify prod build`
  - Files: playwright.config.js, tests/e2e/game.spec.js, package.json
  - Pre-commit: `npx playwright test` passes

---

## Final Verification Wave

> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.

- [ ] F1. **Plan Compliance Audit** — `oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
  Run linter (`npm run lint`) + `npm run build`. Review all changed files for: `as any`/`@ts-ignore` (N/A — JavaScript project), empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names (data/result/item/temp). Verify no Phaser CE deprecation warnings in console.
  Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill)
  Start from clean state. Load game in browser via Playwright. Test: title screen → start game → move character → execute combo (punch × 3) → collect Brand Awareness power-up → verify attack speed increase → collect Engagement power-up → clear wave → screen scrolls → complete stage → victory screen. Test edge cases: die during power-up, collect 2 power-ups in sequence, walk into screen boundaries during lock. Save screenshots to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
  For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance: no grab/throw, no jump attacks, no special moves, no gamepad code, no boss fights. Flag unaccounted changes.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

| Commit | Message | Files | Pre-commit Check |
|--------|---------|-------|-----------------|
| 1 | `chore: fork kickpunch repo and verify build` | entire repo | `npm start` serves without error |
| 2 | `chore: add jest test framework with initial config` | package.json, jest.config.js, test/ | `npx jest --passWithNoTests` |
| 3 | `chore: download and audit opengameart asset pack` | src/assets/new/ | files exist |
| 4 | `feat: implement combo system with unit tests` | src/systems/ComboSystem.js, test/systems/combo.test.js | `npx jest combo` |
| 5 | `feat: implement power-up manager with unit tests` | src/systems/PowerUpManager.js, test/systems/powerup.test.js | `npx jest powerup` |
| 6 | `feat: implement wave manager with unit tests` | src/systems/WaveManager.js, test/systems/wave.test.js | `npx jest wave` |
| 7 | `refactor: remove gamepad code and clean controls` | src/controls.js + any files with gamepad refs | `npm start` serves |
| 8 | `art: create new sprite atlas from asset pack` | src/assets/sprites-new.png, src/assets/sprites-new.json, src/assets/RESOLUTION.md | files valid |
| 9 | `art: integrate new sprites and remap animations` | src/entities/main-character/hero.js, src/entities/foes/npc.js, src/entities/foes/animations.js, preloader state | `npm start` serves, no missing frame errors |
| 10 | `feat: create new stage tilemap and wire into game flow` | new tilemap JSON + tilesets, src/states/preloader.js, src/states/act01.js | tilemap loads, game uses new map |
| 11 | `feat: wire combo system into hero combat` | src/entities/main-character/hero.js | combo executes in-game |
| 12 | `feat: wire power-up pickups into gameplay` | src/states/gameplay.js, src/entities/main-character/hero.js | power-up works in-game |
| 13 | `feat: wire wave manager and screen-lock into stage` | src/states/gameplay.js, src/entities/foes/npc.js | waves trigger and clear |
| 14 | `feat: add linkedin branding to ui` | src/ui/*.js, src/states/main-menu.js, src/states/gameplay.js | branding visible |
| 15 | `feat: add victory screen and end-of-stage flow` | src/states/victory.js (new), src/states/gameplay.js, src/states/index.js | game completable |
| 16 | `test: add playwright smoke test and verify prod build` | tests/e2e/*.spec.js, playwright.config.js | `npx playwright test` passes |

---

## Success Criteria

### Verification Commands
```bash
npm install          # Expected: installs without errors
npm start            # Expected: dev server on localhost:3000, game loads
npm test             # Expected: all Jest tests pass (combo, power-up, wave)
npm run build        # Expected: dist/ folder with index.html, no errors
npx playwright test  # Expected: smoke test passes (game loads, plays, completes)
```

### Final Checklist
- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] All Jest tests pass
- [ ] Playwright smoke test passes
- [ ] Production build serves correctly from static file server
- [ ] Game plays start to finish without crashes
- [ ] Power-ups visibly increase attack speed
- [ ] Combo chain triggers uppercut
- [ ] Wave encounters lock/unlock screen correctly
- [ ] LinkedIn branding visible in HUD and victory screen

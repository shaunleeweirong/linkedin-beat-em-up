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

## 2026-03-28 Task 2 Jest setup
- Jest 23.6.0 and babel-jest 23.6.0 work with the project's babel-core 6.26.0 stack; newer Jest would require Babel 7
- Jest needed `testEnvironment: 'jsdom'` because `src/globals.js` reads `window.location` and `localStorage` during module import
- Mapping both `phaser` and `phaser-ce` to a setup mock avoids Phaser runtime dependency issues for module imports in tests

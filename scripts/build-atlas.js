#!/usr/bin/env node
/**
 * build-atlas.js
 *
 * Builds a unified sprite atlas (PNG + JSON) from the OpenGameArt
 * Beat em Up Graphics Pack source spritesheets.
 *
 * Output:
 *   src/assets/sprites-new.png   — composite atlas image
 *   src/assets/sprites-new.json  — Phaser CE JSON Array atlas data
 *
 * Usage:  node scripts/build-atlas.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src', 'assets', 'new', 'ingame_spritesheets');
const OUT_DIR = path.join(__dirname, '..', 'src', 'assets');

// ---------------------------------------------------------------------------
// Frame mapping definitions
// ---------------------------------------------------------------------------
// Each entry: { src, prefix, frameIndex, atlasName }
// src: source filename (without extension) in SRC directory
// We'll build a flat list of { atlasName, srcFile, srcFrameKey, w, h, srcX, srcY }

function pad(n) {
  return String(n).padStart(2, '0');
}

function buildFrameList() {
  const frames = [];

  // Helper to add a range of source frames → atlas names
  function addRange(srcBase, srcPrefix, fromIdx, toIdx, atlasPrefix) {
    const json = JSON.parse(fs.readFileSync(path.join(SRC, `${srcBase}.json`), 'utf8'));
    const srcFrames = json.frames;
    for (let i = fromIdx; i <= toIdx; i++) {
      const key = `${srcPrefix} ${i}.ase`;
      const f = srcFrames[key];
      if (!f) throw new Error(`Frame "${key}" not found in ${srcBase}.json`);
      const atlasIdx = i - fromIdx + 1;
      frames.push({
        atlasName: `${atlasPrefix}${pad(atlasIdx)}`,
        srcFile: `${srcBase}.png`,
        w: f.frame.w,
        h: f.frame.h,
        srcX: f.frame.x,
        srcY: f.frame.y,
      });
    }
  }

  // Helper for single frame
  function addSingle(srcBase, srcPrefix, idx, atlasName) {
    addRange(srcBase, srcPrefix, idx, idx, '');
    // Fix the last pushed frame's atlasName
    frames[frames.length - 1].atlasName = atlasName;
  }

  // --- HERO (queen) ---
  // Walk 0-2 → hero_idle_01..03
  addRange('queen', 'Queen', 0, 2, 'hero_idle_');
  // Walk 0-2 → hero_walk_01..03
  addRange('queen', 'Queen', 0, 2, 'hero_walk_');
  // Jab frame 9 → hero_jab1_01
  addSingle('queen', 'Queen', 9, 'hero_jab1_01');
  // Hook frame 10 → hero_jab2_01
  addSingle('queen', 'Queen', 10, 'hero_jab2_01');
  // Uppercut frame 11 → hero_uppercut_01
  addSingle('queen', 'Queen', 11, 'hero_uppercut_01');
  // Hook frame 10 → hero_kick_01 (kick substitute)
  addSingle('queen', 'Queen', 10, 'hero_kick_01');
  // Hit frame 3 → hero_hurt_01
  addSingle('queen', 'Queen', 3, 'hero_hurt_01');
  // Death frames 3-8 → hero_death_01..06
  addRange('queen', 'Queen', 3, 8, 'hero_death_');
  // Win frames 26-27 → hero_win_01..02
  addRange('queen', 'Queen', 26, 27, 'hero_win_');

  // --- ENEMY (fistbot) ---
  // Walk 0-2 → enemy_idle_01..03
  addRange('fistbot', 'Fist-Bot', 0, 2, 'enemy_idle_');
  // Walk 0-2 → enemy_walk_01..03
  addRange('fistbot', 'Fist-Bot', 0, 2, 'enemy_walk_');
  // Jab frame 4 → enemy_attack_01
  addSingle('fistbot', 'Fist-Bot', 4, 'enemy_attack_01');
  // Hit frame 3 → enemy_hurt_01
  addSingle('fistbot', 'Fist-Bot', 3, 'enemy_hurt_01');

  // --- ENEMY DEATH (fistbot_explosion) ---
  // frames 0-3 → enemy_death_01..04
  addRange('fistbot_explosion', 'SpecialFX', 0, 3, 'enemy_death_');

  // --- PICKUPS ---
  // PowerUp 0-12 → pickup_brandAwareness_01..13
  addRange('powerup', 'PowerUp', 0, 12, 'pickup_brandAwareness_');
  // Health 0-11 → pickup_engagement_01..12
  addRange('health_pickup', 'Health', 0, 11, 'pickup_engagement_');
  // Health 0-11 → pickup_health_01..12 (reused)
  addRange('health_pickup', 'Health', 0, 11, 'pickup_health_');

  // --- EFFECTS ---
  // Hitspark 0-1 → effect_hitspark_01..02
  addRange('hitspark', 'SpecialFX', 0, 1, 'effect_hitspark_');

  return frames;
}

// ---------------------------------------------------------------------------
// Atlas layout — pack frames into rows by entity group
// ---------------------------------------------------------------------------

function layoutAtlas(frames) {
  // Group into rows by entity/category for readability
  const rowGroups = [
    { label: 'hero', filter: f => f.atlasName.startsWith('hero_') },
    { label: 'enemy', filter: f => f.atlasName.startsWith('enemy_') },
    { label: 'pickups+effects', filter: f => f.atlasName.startsWith('pickup_') || f.atlasName.startsWith('effect_') },
  ];

  let y = 0;
  const positioned = [];

  for (const group of rowGroups) {
    const groupFrames = frames.filter(group.filter);
    if (groupFrames.length === 0) continue;

    let x = 0;
    let rowMaxH = 0;

    for (const frame of groupFrames) {
      positioned.push({ ...frame, atlasX: x, atlasY: y });
      x += frame.w;
      if (frame.h > rowMaxH) rowMaxH = frame.h;
    }

    y += rowMaxH;
  }

  // Calculate total dimensions
  const totalW = Math.max(...positioned.map(f => f.atlasX + f.w));
  const totalH = Math.max(...positioned.map(f => f.atlasY + f.h));

  return { positioned, totalW, totalH };
}

// ---------------------------------------------------------------------------
// Build the atlas PNG and JSON
// ---------------------------------------------------------------------------

async function buildAtlas() {
  console.log('Building sprite atlas...');

  const frames = buildFrameList();
  console.log(`  ${frames.length} frames defined`);

  const { positioned, totalW, totalH } = layoutAtlas(frames);
  console.log(`  Atlas size: ${totalW}x${totalH}`);

  // Load source PNGs into a cache (avoid re-reading the same file)
  const srcBuffers = {};
  for (const frame of positioned) {
    if (!srcBuffers[frame.srcFile]) {
      srcBuffers[frame.srcFile] = await sharp(path.join(SRC, frame.srcFile))
        .raw()
        .toBuffer({ resolveWithObject: true });
    }
  }

  // Extract each frame and prepare composite operations
  const compositeOps = [];
  for (const frame of positioned) {
    const srcBuf = srcBuffers[frame.srcFile];
    // Extract the frame region from source using sharp
    const extracted = await sharp(srcBuf.data, {
      raw: { width: srcBuf.info.width, height: srcBuf.info.height, channels: srcBuf.info.channels },
    })
      .extract({ left: frame.srcX, top: frame.srcY, width: frame.w, height: frame.h })
      .png()
      .toBuffer();

    compositeOps.push({
      input: extracted,
      left: frame.atlasX,
      top: frame.atlasY,
    });
  }

  // Create transparent base canvas and composite all frames
  const atlas = sharp({
    create: {
      width: totalW,
      height: totalH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .png();

  const outputPng = path.join(OUT_DIR, 'sprites-new.png');
  await atlas.composite(compositeOps).toFile(outputPng);
  console.log(`  Written: ${outputPng}`);

  // Build JSON atlas data (JSON Array format matching existing sprites.json)
  const atlasJson = {
    frames: positioned.map(f => ({
      filename: f.atlasName,
      frame: { x: f.atlasX, y: f.atlasY, w: f.w, h: f.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: f.w, h: f.h },
      sourceSize: { w: f.w, h: f.h },
    })),
  };

  const outputJson = path.join(OUT_DIR, 'sprites-new.json');
  fs.writeFileSync(outputJson, JSON.stringify(atlasJson, null, 2));
  console.log(`  Written: ${outputJson}`);

  // Summary
  console.log('\nFrame summary:');
  const groups = {};
  for (const f of positioned) {
    const prefix = f.atlasName.replace(/_\d+$/, '_');
    groups[prefix] = (groups[prefix] || 0) + 1;
  }
  for (const [prefix, count] of Object.entries(groups)) {
    console.log(`  ${prefix}*: ${count} frames`);
  }

  console.log(`\nTotal: ${positioned.length} frames in ${totalW}x${totalH} atlas`);
}

buildAtlas().catch(err => {
  console.error('Atlas build failed:', err);
  process.exit(1);
});

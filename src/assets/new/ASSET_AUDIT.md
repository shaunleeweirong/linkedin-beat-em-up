# Beat em Up Graphics Pack Audit

Source pack: `punchingqueen_gfx.zip` from OpenGameArt (Chewbatrij, CC0)

## Extraction summary

- Extracted into `src/assets/new/`
- Primary runtime-ready assets live in `src/assets/new/ingame_spritesheets/`
- Source/editable files live in `src/assets/new/open_gfx/`
- Separate health pickup also downloaded as `src/assets/new/health_pickup.png`

## Directory inventory

### Runtime/exported assets

- 61 files in `ingame_spritesheets/`
- Includes gameplay spritesheets, backgrounds, HUD, title screen, cutscene screens, and message graphics

### Source files

- 20 source art files in `open_gfx/`
- Formats present: `.ase` and `.psd`

## Sprite scale comparison vs KickPunch

KickPunch context:

- Existing atlas frames are mostly `48x48`
- User-provided target comparison is approximately **32 px tall visible characters** in a `240x160` game

New pack gameplay character sizes:

- `queen.png`: **74x75 per frame**
- `fistbot.png`: **76x58 per frame**

Scale comparison:

- Queen vs ~32 px KickPunch character height: `75 / 32 = 2.34x larger`
- Fistbot vs ~32 px KickPunch character height: `58 / 32 = 1.81x larger`
- Queen vs KickPunch 48 px atlas cell height: `75 / 48 = 1.56x larger`
- Fistbot vs KickPunch 48 px atlas cell height: `58 / 48 = 1.21x larger`

Recommended import/downscale target for MVP:

- Queen downscale to about **0.43x** to land near a 32 px visible character height
- Fistbot downscale to about **0.55x** to land near a 32 px visible enemy height
- If the project instead standardizes around the existing 48x48 atlas cell, Queen still needs downscaling to about **0.64x** and Fistbot to about **0.83x**

## Character spritesheet: Queen (player candidate)

- File: `ingame_spritesheets/queen.png`
- Metadata: `ingame_spritesheets/queen.json`
- Sheet size: `2146x75`
- Frame size: `74x75`
- Total frames: `29`

### Tagged animation states

| State | Frames | Frame range | Notes |
|---|---:|---|---|
| Walk | 3 | 0-2 | Main locomotion |
| Death | 6 | 3-8 | Full knockdown/death sequence |
| Hit | 1 | 3 | Reuses first death frame as hurt |
| Jab | 1 | 9 | Single-frame light attack |
| Hook | 1 | 10 | Single-frame medium attack |
| Uppercut | 1 | 11 | Single-frame launcher/finisher candidate |
| Jump | 1 | 12 | Airborne pose |
| Jump_Attack | 1 | 13 | Air attack pose |
| Throw | 1 | 14 | Throw pose |
| Walk+Knuckles | 3 | 15-17 | Alternate powered locomotion |
| Hit+Knuckles | 1 | 18 | Powered hurt pose |
| Jab+Knuckles | 1 | 19 | Powered jab |
| Hook+Knuckles | 1 | 20 | Powered hook |
| Uppercut+Knuckles | 1 | 21 | Powered uppercut |
| Jump+Knuckles | 1 | 22 | Powered jump |
| Jump_Attack+Knuckles | 1 | 23 | Powered air attack |
| KnuckleBuster_Charge | 1 | 24 | Charge pose |
| KnuckleBuster_Punch | 1 | 25 | Special attack impact pose |
| Win | 2 | 26-27 | Victory loop |
| Win_Jump | 1 | 28 | Victory accent pose |

### MVP readiness

Required MVP player states:

- Idle: **missing explicit tag**
- Walk: **available** (3 frames)
- 3-hit combo: **partially available** as Jab + Hook + Uppercut, but each attack is only 1 frame
- Kick: **missing**
- Hurt: **available** (1 frame, shared with death start)
- Death: **available** (6 frames)

### Suggested workarounds

- Idle: hold one walk frame, preferably frame 0 or 1, as a faux idle
- 3-hit combo: map `Jab`, `Hook`, and `Uppercut` to the combo chain
- Kick: substitute `Hook`, `Uppercut`, or `Jump_Attack` until dedicated kick art exists
- Facing direction: horizontally flip frames in-engine for left/right movement

## Enemy spritesheet: Fist-Bot (enemy candidate)

- File: `ingame_spritesheets/fistbot.png`
- Metadata: `ingame_spritesheets/fistbot.json`
- Sheet size: `380x58`
- Frame size: `76x58`
- Total frames: `5`

### Tagged animation states

| State | Frames | Frame range | Notes |
|---|---:|---|---|
| Walk | 3 | 0-2 | Main locomotion |
| Hit | 1 | 3 | Hurt reaction |
| Jab | 1 | 4 | Attack pose |

### MVP readiness

Required MVP enemy states:

- Idle: **missing explicit tag**
- Walk: **available** (3 frames)
- Attack: **available** as Jab (1 frame)
- Hurt: **available** (1 frame)
- Death: **missing on core sheet**

### Suggested workarounds

- Idle: hold one walk frame as a stand-in idle
- Death: use `fistbot_explosion.png` as the defeat sequence for a robotic enemy
- Attack variety: duplicate Jab with timing changes or screen shake/hitspark support

## Background / foreground layers

| File | Dimensions | Role | Notes |
|---|---:|---|---|
| `stage_bg.png` | 640x180 | Main background | Hand-authored arena backdrop, about 2 screens wide at the pack's native 320x180 resolution |
| `stage_bg2.png` | 640x24 | Secondary background strip | Thin overlay/upper strip; likely parallax or horizon accent |
| `stage_fg.png` | 785x58 | Foreground clutter | Ground-level silhouette/debris strip for foreground depth |

Observations:

- No discrete tile sheet was included for environment construction
- No fixed tile size is exposed in exported gameplay PNGs
- The stage art is delivered as precomposed scrolling strips rather than modular tiles
- At KickPunch's `240x160` resolution, these will require cropping, scaling, or selective reuse

## Pickup sprites

### Health pickup

- Files:
  - `ingame_spritesheets/health_pickup.png`
  - `ingame_spritesheets/health_pickup.json`
  - duplicate standalone download: `src/assets/new/health_pickup.png`
- Sheet size: `228x35`
- Frame size: `19x35`
- Total frames: `12`
- Shadow: `health_shadow.png` = `20x6`
- Visual read: red bottle/canister-style pickup with animated bounce/spin frames

### General power-up pickup

- Files:
  - `ingame_spritesheets/powerup.png`
  - `ingame_spritesheets/powerup.json`
- Sheet size: `247x35`
- Frame size: `19x35`
- Total frames: `13`
- Visual read: orange-brown bottle/capsule variant; close in silhouette to the health pickup

Repurpose potential for LinkedIn-themed power-ups:

- `powerup.png` can be reused as a generic collectible for **Brand Awareness** or **Engagement**
- `health_pickup.png` can remain health, morale, or caffeine/energy restoration
- Distinction will likely need palette swaps, icon overlays, or UI labeling later because both pickups are small and visually similar

## Hit spark / effects

| File | Sheet size | Frame size | Frames | Use |
|---|---:|---:|---:|---|
| `hitspark.png` | 80x39 | 40x39 | 2 | Basic impact flash |
| `hitspark_powerup.png` | 297x70 | 99x70 | 3 | Larger powered impact effect |
| `knucklebuster_boost.png` | 318x60 | 106x60 | 3 | Charge/special effect |
| `fistbot_explosion.png` | 516x117 | 129x117 | 4 | Robot death/explosion sequence |

Additional supporting sprites:

- `queen_shadow.png`: `40x11`
- `fistbot_shadow.png`: `61x13`

## HUD / messaging / screen assets also included

Not required for MVP combat integration, but present:

- HUD: HP bar pieces, punch meter pieces, bot counter, victory/defeat banners
- Messages: level start, throw, supercharge, supercharge throw
- Cutscene/title assets: intros, outros, control cards, credits, title logo, punch-to-play prompt, space art, ships

These are useful reference assets but separate from the immediate combat sprite need.

## Missing MVP animation coverage summary

### Player needs

| Needed state | Present? | Notes |
|---|---|---|
| Idle | No | Fake with held walk frame |
| Walk | Yes | 3 frames |
| Jab 1 | Yes | Single frame |
| Jab 2 / follow-up | Sort of | Use Hook as combo step 2 |
| Uppercut finisher | Yes | Single frame |
| Kick | No | Needs substitute or new art |
| Hurt | Yes | 1 frame |
| Death | Yes | 6 frames |

### Enemy needs

| Needed state | Present? | Notes |
|---|---|---|
| Idle | No | Fake with held walk frame |
| Walk | Yes | 3 frames |
| Attack | Yes | Jab only |
| Hurt | Yes | 1 frame |
| Death | No on base sheet | Explosion effect can cover robotic death |

## Overall assessment

This pack is strong for a **single playable protagonist + single robotic enemy + arena background + pickups + impact FX** prototype. It is weaker for a traditional beat-'em-up moveset because the combat actions are mostly **single-pose attacks** instead of multi-frame windup/impact/recovery sequences. For MVP, it is usable if the implementation accepts:

- faux idle from held walk frames
- no dedicated kick animation
- combo attacks built from single attack poses
- robotic enemy death handled by explosion FX
- moderate downscaling to fit KickPunch proportions

## Files most relevant for Task 8 integration later

- `ingame_spritesheets/queen.png` + `queen.json`
- `ingame_spritesheets/fistbot.png` + `fistbot.json`
- `ingame_spritesheets/health_pickup.png` + `health_pickup.json`
- `ingame_spritesheets/powerup.png` + `powerup.json`
- `ingame_spritesheets/hitspark.png` + `hitspark.json`
- `ingame_spritesheets/hitspark_powerup.png` + `hitspark_powerup.json`
- `ingame_spritesheets/fistbot_explosion.png` + `fistbot_explosion.json`
- `ingame_spritesheets/stage_bg.png`
- `ingame_spritesheets/stage_bg2.png`
- `ingame_spritesheets/stage_fg.png`

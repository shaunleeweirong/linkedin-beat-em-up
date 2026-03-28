# Sprite Resolution Decision

## Decision
Keep sprites at their native sizes from the OpenGameArt Beat em Up Graphics Pack.
Increase game resolution from 240x160 to 320x180 (Task 9).

## Sprite Dimensions
| Entity | Frame Size | Source |
|--------|-----------|--------|
| Hero (Queen) | 74x75 | queen.png |
| Enemy (Fistbot) | 76x58 | fistbot.png |
| Enemy Death (Explosion) | 129x117 | fistbot_explosion.png |
| PowerUp | 19x35 | powerup.png |
| Health Pickup | 19x35 | health_pickup.png |
| Hitspark | 40x39 | hitspark.png |

## Rationale
- The art pack is designed for ~320x180 resolution
- Queen is 74x75 per frame vs KickPunch's original 48x48 atlas cells (~32px visible characters)
- Downscaling would destroy the pixel art detail
- 320x180 maintains the 16:9 aspect ratio and fits standard displays cleanly

## Animation Workarounds
The art pack has fewer animation frames than the original KickPunch sprites.
These workarounds map available frames to required game animations:

| Game Animation | Source Frames | Notes |
|---------------|---------------|-------|
| hero_idle | Queen walk 0-2 | No dedicated idle; walk used as faux idle |
| hero_kick | Queen hook (frame 10) | No kick frame; hook reused as kick substitute |
| enemy_idle | Fistbot walk 0-2 | No dedicated idle; walk used as faux idle |
| enemy_death | fistbot_explosion 0-3 | Explosion FX used instead of body animation |
| pickup_health | health_pickup 0-11 | Same frames reused for food/health pickup |

## Game Resolution Change (Task 9)
The game canvas will be updated from 240x160 to 320x180 to accommodate these native-size sprites.
This change will happen in Task 9 when the new atlas is integrated into the game.

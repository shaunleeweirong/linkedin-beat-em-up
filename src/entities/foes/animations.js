// animations.js - supplier of foes animations

/**
 * Something to note here is that changing the attack animation speed also
 * affects how fast the enemy will swing towards hitting the player.
 * So it's kind of a part of the gameplay balance calculations!
 */

const FISTBOT_IDLE = [
  'enemy_idle_01', 'enemy_idle_02', 'enemy_idle_03', 'enemy_idle_02',
];
const FISTBOT_WALK = [
  'enemy_walk_01', 'enemy_walk_02', 'enemy_walk_03', 'enemy_walk_02',
];

class Animations {

  static get standFrameP1() {
    return 'enemy_idle_01';
  }

  static p1(sprite) {
    return {
      dyingFrame: 'enemy_hurt_01',
      stand: sprite.animations.add('stand', FISTBOT_IDLE, 8, true),
      walk: sprite.animations.add('walk', FISTBOT_WALK, 6, true),
      hit: sprite.animations.add('hit', ['enemy_hurt_01'], 5, false),
      attack: sprite.animations.add('attack', ['enemy_attack_01'], 8, false)
    };
  }

  static p2(sprite) {
    return {
      dyingFrame: 'enemy_hurt_01',
      stand: sprite.animations.add('stand', FISTBOT_IDLE, 8, true),
      walk: sprite.animations.add('walk', FISTBOT_WALK, 6, true),
      hit: sprite.animations.add('hit', ['enemy_hurt_01'], 5, false),
      attack: sprite.animations.add('attack', ['enemy_attack_01'], 8, false)
    };
  }

  static k1(sprite) {
    return {
      dyingFrame: 'enemy_hurt_01',
      stand: sprite.animations.add('stand', FISTBOT_IDLE, 8, true),
      walk: sprite.animations.add('walk', FISTBOT_WALK, 6, true),
      hit: sprite.animations.add('hit', ['enemy_hurt_01'], 5, false),
      attack: sprite.animations.add('attack', ['enemy_attack_01'], 8, false)
    };
  }

  static get standFrameK1() {
    return 'enemy_idle_01';
  }

  static k2(sprite) {
    return {
      dyingFrame: 'enemy_hurt_01',
      stand: sprite.animations.add('stand', FISTBOT_IDLE, 8, true),
      walk: sprite.animations.add('walk', FISTBOT_WALK, 6, true),
      hit: sprite.animations.add('hit', ['enemy_hurt_01'], 5, false),
      attack: sprite.animations.add('attack', ['enemy_attack_01'], 8, false)
    };
  }

  static get standFrameArkian() {
    return 'enemy_idle_01';
  }

  static arkian(sprite) {
    return {
      dyingFrame: 'enemy_hurt_01',
      stand: sprite.animations.add('stand', FISTBOT_IDLE, 8, true),
      walk: sprite.animations.add('walk', FISTBOT_WALK, 7, true),
      hit: sprite.animations.add('hit', ['enemy_hurt_01'], 5, false),
      attack: sprite.animations.add('attack', ['enemy_attack_01'], 8, false)
    };
  }

}

export { Animations };

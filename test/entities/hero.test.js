import { Hero, HeroConsts } from '../../src/entities/main-character';

const makeAnim = () => {
  const onCompleteHandlers = [];

  return {
    isPlaying: false,
    onComplete: {
      add(handler) {
        onCompleteHandlers.push(handler);
      }
    },
    play() {
      this.isPlaying = true;
    },
    stop() {
      this.isPlaying = false;
    },
    triggerComplete() {
      this.isPlaying = false;
      for (const handler of onCompleteHandlers) {
        handler();
      }
    }
  };
};

const makeSprite = () => {
  const animations = {};

  return {
    x: 0,
    y: 0,
    width: 74,
    height: 75,
    health: 100,
    maxHealth: 100,
    alive: true,
    alpha: 1,
    frameName: 'hero_idle_01',
    body: {
      velocity: { x: 0, y: 0 },
      setSize: jest.fn(),
      collideWorldBounds: false
    },
    anchor: { set: jest.fn() },
    scale: { x: 1, y: 1 },
    addChild(child) {
      this.child = child;
    },
    damage(amount) {
      this.health -= amount;
    },
    heal(amount) {
      this.health += amount;
    },
    revive(amount) {
      this.alive = true;
      this.health = amount;
    },
    kill() {
      this.alive = false;
    },
    events: {
      onKilled: { add: jest.fn() }
    },
    animations: {
      add(name) {
        const anim = makeAnim();
        animations[name] = anim;
        return anim;
      },
      play: jest.fn(),
      stop: jest.fn()
    },
    _animations: animations
  };
};

const makeHitbox = () => ({
  anchor: { set: jest.fn() },
  body: {
    setSize: jest.fn()
  },
  reset: jest.fn(),
  scale: { x: 1 },
  name: ''
});

const makeGame = () => {
  const overlapChecks = [];
  const hitboxes = [];

  return {
    time: {
      now: 0,
      elapsed: 16,
      events: {
        add: jest.fn((_, handler) => handler())
      }
    },
    camera: {
      follow: jest.fn(),
      shake: jest.fn()
    },
    state: {
      start: jest.fn()
    },
    audio: {
      play: jest.fn(),
      sfx: {
        hero: {
          punch: 'punch',
          kick: 'kick'
        }
      }
    },
    input: {
      keyboard: {
        addKey: jest.fn(() => ({
          isDown: false,
          justPressed: jest.fn(() => false)
        }))
      }
    },
    add: {
      group() {
        return {
          enableBody: false,
          children: hitboxes,
          create() {
            const hitbox = makeHitbox();
            hitboxes.push(hitbox);
            return hitbox;
          }
        };
      },
      tween() {
        return {
          to: jest.fn(() => ({
            onComplete: { add: jest.fn() }
          }))
        };
      }
    },
    physics: {
      arcade: {
        enable: jest.fn(),
        collide: jest.fn((a, b, callback) => {
          overlapChecks.push([a, b]);
          if (callback) {
            callback(a, b);
          }
        })
      }
    },
    math: {
      distanceSq: jest.fn((x1, y1, x2, y2) => {
        const dx = x1 - x2;
        const dy = y1 - y2;
        return dx * dx + dy * dy;
      })
    },
    rnd: {
      integerInRange: jest.fn(() => 0)
    },
    overlapChecks
  };
};

describe('Hero hit windows', () => {
  it('keeps punch hit detection active until it lands or expires', () => {
    const game = makeGame();
    const hero = new Hero(game, makeSprite());
    const enemy = {
      hit: false,
      dead: false,
      sprite: { x: 40, y: 0 },
      torso: { body: {} },
      damage: jest.fn(),
      knockBack: jest.fn()
    };

    hero._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
    hero.state.damage = HeroConsts.JAB1_DAMAGE;
    hero.state.knockback = HeroConsts.KNOCKBACK_PUNCH;

    hero.update([enemy]);
    expect(enemy.damage).toHaveBeenCalledWith(HeroConsts.JAB1_DAMAGE);
    expect(enemy.knockBack).toHaveBeenCalled();
    expect(hero.state.checkHits).toBe(HeroConsts.NO_HIT);
  });

  it('expires hit detection after the hit window closes', () => {
    const game = makeGame();
    const hero = new Hero(game, makeSprite());
    const enemy = {
      hit: false,
      dead: false,
      sprite: { y: 0 },
      torso: { body: {} },
      damage: jest.fn(),
      knockBack: jest.fn()
    };

    hero._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
    hero.state.damage = HeroConsts.JAB1_DAMAGE;

    game.time.now += HeroConsts.PUNCH_HIT_WINDOW + 1;
    hero.update([enemy]);

    expect(enemy.damage).not.toHaveBeenCalled();
    expect(hero.state.checkHits).toBe(HeroConsts.NO_HIT);
  });

  it('only hits enemies in front of the hero within strike range', () => {
    const game = makeGame();
    const hero = new Hero(game, makeSprite());
    const inFront = {
      hit: false,
      dead: false,
      sprite: { x: 40, y: 0 },
      damage: jest.fn(),
      knockBack: jest.fn()
    };
    const behind = {
      hit: false,
      dead: false,
      sprite: { x: -24, y: 0 },
      damage: jest.fn(),
      knockBack: jest.fn()
    };

    hero.sprite.x = 0;
    hero.sprite.y = 0;
    hero.faceRight();
    hero._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
    hero.state.damage = HeroConsts.JAB1_DAMAGE;
    hero.state.knockback = HeroConsts.KNOCKBACK_PUNCH;

    hero.update([inFront, behind]);

    expect(inFront.damage).toHaveBeenCalledWith(HeroConsts.JAB1_DAMAGE);
    expect(behind.damage).not.toHaveBeenCalled();
  });

  it('hits enemies in front while facing left', () => {
    const game = makeGame();
    const hero = new Hero(game, makeSprite());
    const inFront = {
      hit: false,
      dead: false,
      sprite: { x: -40, y: 0 },
      damage: jest.fn(),
      knockBack: jest.fn()
    };
    const behind = {
      hit: false,
      dead: false,
      sprite: { x: 20, y: 0 },
      damage: jest.fn(),
      knockBack: jest.fn()
    };

    hero.sprite.x = 0;
    hero.sprite.y = 0;
    hero.faceLeft();
    hero._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
    hero.state.damage = HeroConsts.JAB1_DAMAGE;
    hero.state.knockback = HeroConsts.KNOCKBACK_PUNCH;

    hero.update([inFront, behind]);

    expect(inFront.damage).toHaveBeenCalledWith(HeroConsts.JAB1_DAMAGE);
    expect(behind.damage).not.toHaveBeenCalled();
  });

  it('allows a little more overlap when facing right at touching range', () => {
    const game = makeGame();
    const hero = new Hero(game, makeSprite());
    const overlappingEnemy = {
      hit: false,
      dead: false,
      sprite: { x: -18, y: 0 },
      damage: jest.fn(),
      knockBack: jest.fn()
    };

    hero.sprite.x = 0;
    hero.sprite.y = 0;
    hero.faceRight();
    hero._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
    hero.state.damage = HeroConsts.JAB1_DAMAGE;
    hero.state.knockback = HeroConsts.KNOCKBACK_PUNCH;

    hero.update([overlappingEnemy]);

    expect(overlappingEnemy.damage).toHaveBeenCalledWith(HeroConsts.JAB1_DAMAGE);
  });
});

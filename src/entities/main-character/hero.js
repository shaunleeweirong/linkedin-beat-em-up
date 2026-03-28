// hero.js - Brian Freezby
import Controls from '../../controls';
import Actor from '../actor';
import ComboSystem, { STATES } from '../../systems/ComboSystem';

const HeroConsts = {
  PUNCH_DAMAGE: 10,
  KICK_DAMAGE: 15,
  PUNCH_COOLDOWN: 100, // ms
  KICK_COOLDOWN: 80, // ms
  HEALTH: 100,
  SPEED: 40,
  WEIGHT: 1, // plays a role when player's being knocked back afer being hit
  KNOCKOUT_TIME: 500, // ms
  KNOCKBACK_PUNCH: 3, // pixels
  KNOCKBACK_KICK: 10, // pixels
  // combo damage
  JAB1_DAMAGE: 10,
  JAB2_DAMAGE: 10,
  UPPERCUT_DAMAGE: 25,
  JAB_HITSTOP: 100,      // ms - freeze duration for jabs
  UPPERCUT_HITSTOP: 183,  // ms - freeze duration for uppercut
  KNOCKBACK_UPPERCUT: 15, // pixels - uppercut knocks back more
  PUNCH_HIT_WINDOW: 140,
  KICK_HIT_WINDOW: 180,
  HIT_RANGE_Y: 24,
  PUNCH_RANGE_X: 52,
  KICK_RANGE_X: 58,
  RIGHT_FACING_OVERLAP_TOLERANCE: 20,
  LEFT_FACING_OVERLAP_TOLERANCE: 12,
  // types
  NO_HIT: false,
  PUNCH_HIT: 1,
  KICK_HIT: 2,
};

class Hero extends Actor {

  constructor(game, sprite) {
    super(game, sprite, 'hero_idle_01');

    this.resetHealth(HeroConsts.HEALTH);

    const anims = this._sprite.animations;
    this.anims = {
      stand: anims.add('stand', [
        'hero_idle_01', 'hero_idle_02', 'hero_idle_03', 'hero_idle_02',
      ], 8, true),
      walk: anims.add('walk', [
        'hero_walk_01', 'hero_walk_02', 'hero_walk_03', 'hero_walk_02',
      ], 8, true),
      punch: anims.add('punch', [
        'hero_jab1_01',
      ], 12, false),
      kick: anims.add('kick', [
        'hero_kick_01',
      ], 9, false),
      jump: anims.add('jump', [
        'hero_idle_01',
      ], 10, false),
      divekick: anims.add('divekick', ['hero_idle_01'], 1, false),
      hit: anims.add('hit', ['hero_hurt_01'], 1, true),
      jab1: anims.add('jab1', ['hero_jab1_01'], 12, false),
      jab2: anims.add('jab2', ['hero_jab2_01'], 12, false),
      uppercut: anims.add('uppercut', ['hero_uppercut_01'], 10, false),
    };
    this._attachAnimEvents();
    this._sprite.animations.play('stand');

    this.state = {
      isHit: false,
      isKnockedOut: false,
      isAttacking: false,
      damage: 0,
      knockback: 0,
      checkHits: HeroConsts.NO_HIT,
      hitWindowUntil: 0,
      facing: 'right'
    };

    // setup physics
    this._setupBody();

    // sets anchor in the middle of the sprite, so that we can flip it
    // when moving left/right
    this._sprite.anchor.set(0.5);
    this.faceRight();

    // camera always follows the main player
    game.camera.follow(this._sprite);

    this.controls = new Controls(game);
    this._controlsEnabled = true;

    this.powerUpManager = null;

    // game ends when the player's killed
    this._sprite.events.onKilled.add(() => this.game.state.start('gameover'));

    this._hitstopTimer = 0;
    this._hitstopDuration = 0;

    this.comboSystem = new ComboSystem(400, 300);

    this.getAttackSpeedMultiplier = () => {
      return this.powerUpManager ? this.powerUpManager.getAttackSpeedMultiplier() : 1.0;
    };

    this.comboSystem.onComboStep((state) => {
      this._executeComboStep(state);
    });

    this.comboSystem.onComboComplete(() => {});

    this.comboSystem.onComboReset(() => {});
  }

  _setupBody() {
    // weight factor when being knocked back
    this.weight = HeroConsts.WEIGHT;

    // walk body
    this.game.physics.arcade.enable(this._sprite);
    this._sprite.body.setSize(34, 16, 20, 52);
    this._sprite.body.collideWorldBounds = true;

    // fight hit boxes
    const hitboxes = this.game.add.group();
    hitboxes.enableBody = true;
    this.game.physics.arcade.enable(hitboxes);

    // punch
    const punch = hitboxes.create(0, 0, null);
    punch.anchor.set(0.5);
    punch.body.setSize(34, 24, 50, 14);
    punch.name = 'punch';

    // kick
    const kick = hitboxes.create(0, 0, null);
    kick.anchor.set(0.5);
    kick.body.setSize(30, 22, 50, 20);
    kick.name = 'kick';

    // torso
    const torso = hitboxes.create(0, 0, null);
    torso.anchor.set(0.5);
    torso.body.setSize(34, 48, 20, 8);
    torso.name = 'torso';

    for (const h of hitboxes.children) {
      h.reset(0, 0);
    }

    this._sprite.addChild(hitboxes);
    this.hitboxes = hitboxes;
  }

  get torso() {
    // torso
    return this.hitboxes.children[2];
  }

  _attachAnimEvents() {
    this.anims.jab1.onComplete.add(() => {
      this.anims.jab1.stop(true);
    });
    this.anims.jab2.onComplete.add(() => {
      this.anims.jab2.stop(true);
    });
    this.anims.uppercut.onComplete.add(() => {
      this.anims.uppercut.stop(true);
    });
    this.anims.kick.onComplete.add(() => {
      this.anims.kick.stop(true);

      const kickCooldown = HeroConsts.KICK_COOLDOWN / this.getAttackSpeedMultiplier();
      this.game.time.events.add(kickCooldown,
        () => this.state.isAttacking = false);

      //this.state.isAttacking = false;
      this.state.damage = HeroConsts.KICK_DAMAGE;
      this.state.knockback = HeroConsts.KNOCKBACK_KICK;
      this._armHitWindow(HeroConsts.KICK_HIT, HeroConsts.KICK_HIT_WINDOW);

      // play sfx
      this.game.audio.play(this.game.audio.sfx.hero.kick, true);
    });
  }

  _armHitWindow(hitType, duration) {
    this.state.checkHits = hitType;
    this.state.hitWindowUntil = this.game.time.now + duration;
  }

  _clearHitWindow() {
    this.state.checkHits = HeroConsts.NO_HIT;
    this.state.hitWindowUntil = 0;
  }

  _isActorInHitRange(actor, hitType) {
    const xDist = actor.sprite.x - this._sprite.x;
    const yDist = Math.abs(actor.sprite.y - this._sprite.y);
    const facingRight = this.state.facing === 'right';
    const reach = hitType === HeroConsts.KICK_HIT ?
      HeroConsts.KICK_RANGE_X : HeroConsts.PUNCH_RANGE_X;

    if (yDist > HeroConsts.HIT_RANGE_Y) {
      return false;
    }

    if (facingRight && xDist < -HeroConsts.RIGHT_FACING_OVERLAP_TOLERANCE) {
      return false;
    }

    if (!facingRight && xDist > HeroConsts.LEFT_FACING_OVERLAP_TOLERANCE) {
      return false;
    }

    return Math.abs(xDist) <= reach;
  }

  _executeComboStep(state) {
    this.state.isAttacking = true;
    this._sprite.body.velocity.x = 0;
    this._sprite.body.velocity.y = 0;

    switch (state) {
      case STATES.JAB1:
        this.anims.jab1.play();
        this.state.damage = HeroConsts.JAB1_DAMAGE;
        this.state.knockback = HeroConsts.KNOCKBACK_PUNCH;
        this._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
        this._hitstopDuration = HeroConsts.JAB_HITSTOP;
        break;
      case STATES.JAB2:
        this.anims.jab2.play();
        this.state.damage = HeroConsts.JAB2_DAMAGE;
        this.state.knockback = HeroConsts.KNOCKBACK_PUNCH;
        this._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
        this._hitstopDuration = HeroConsts.JAB_HITSTOP;
        break;
      case STATES.UPPERCUT:
        this.anims.uppercut.play();
        this.state.damage = HeroConsts.UPPERCUT_DAMAGE;
        this.state.knockback = HeroConsts.KNOCKBACK_UPPERCUT;
        this._armHitWindow(HeroConsts.PUNCH_HIT, HeroConsts.PUNCH_HIT_WINDOW);
        this._hitstopDuration = HeroConsts.UPPERCUT_HITSTOP;
        break;
    }

    this.game.audio.play(this.game.audio.sfx.hero.punch, true);
  }

  kill() {
    this.stop(null);

    // make the player sprite kind of lying on the ground
    this._sprite.angle = -90;
    this._sprite.y += this._sprite.height * 0.35;
    // detach camera
    this.game.camera.follow(null);

    super.kill(false);
  }

  damage(amount) {
    if (super.damage(amount)) {
      this.kill();
    } else {
      this.stop(null)
      this._sprite.animations.play('hit');

      // shake the screen a bit
      this.game.camera.shake(0.001, 100);

      // don't move
      this._controlsEnabled = false;
      this.state.isHit = true;

      // respawn move
      this.game.time.events.add(HeroConsts.KNOCKOUT_TIME, () => {
        this._controlsEnabled = true;
        // player can hit again
        this.state.isAttacking = false;

        // leave the player some time to move out of the mele
        this._sprite.alpha = 1;
        const tween = this.game.add.tween(this._sprite).to({ alpha: 0 },
          HeroConsts.KNOCKOUT_TIME / 5, Phaser.Easing.Linear.None, true, 0,
          HeroConsts.KNOCKOUT_TIME / 100, true);

        tween.onComplete.add(() => {
          this.state.isHit = false;
        });
      });
    }
  }

  get isHit() {
    return this.state.isHit;
  }

  get controlsEnabled() {
    return this._controlsEnabled;
  }

  set controlsEnabled(value) {
    this._controlsEnabled = value;
    if (!value) {
      this.stop();
    }
  }
  
  stand() {
    this._sprite.animations.stop();
    this._sprite.frameName = 'hero_idle_01';
  }

  relax() {
    this._sprite.animations.stop();
    this._sprite.frameName = 'hero_walk_01';
  }

  faceLeft() {
    this.state.facing = 'left';
    this._sprite.scale.x = -1;
    // mirror hitboxes
    for (const h of this.hitboxes.children) {
      h.scale.x = 1;
    }
  }

  faceRight() {
    this.state.facing = 'right';
    this._sprite.scale.x = 1;
    // mirror hitboxes
    for (const h of this.hitboxes.children) {
      h.scale.x = -1;
    }
  }

  update(enemies) {
    if (!super.update()) {
      return false;
    }

    if (!this._controlsEnabled) {
      return false;
    }

    // Hitstop: freeze all action
    if (this._hitstopTimer > 0) {
      this._hitstopTimer -= this.game.time.elapsed;
      if (this._hitstopTimer > 0) {
        return false;
      }
      this._hitstopTimer = 0;
    }

    this.comboSystem.setSpeedMultiplier(this.getAttackSpeedMultiplier());
    this.comboSystem.update(this.game.time.now);

    const comboState = this.comboSystem.getState();
    if (comboState === STATES.IDLE && this.state.isAttacking && !this.state.checkHits) {
      this.state.isAttacking = false;
    }

    if (this.state.checkHits !== HeroConsts.NO_HIT &&
      this.game.time.now >= this.state.hitWindowUntil) {
      this._clearHitWindow();
    }

    if (this.state.checkHits !== HeroConsts.NO_HIT && !this.state.isHit) {
      let didLandHit = false;

      // hit test enemies
      for (const actor of enemies) {
        if (!actor.hit && !actor.dead) {
          if (this._isActorInHitRange(actor, this.state.checkHits)) {
            didLandHit = true;
            actor.damage(this.state.damage);
            actor.knockBack(this._sprite.x, this.state.knockback);
            this._hitstopTimer = this._hitstopDuration;
          }
        }
      }

      if (didLandHit) {
        this._clearHitWindow();
      }
    }

    if (!this.state.isAttacking) {
      if (this.controls.punch) {
        this.comboSystem.input('punch', this.game.time.now);
      } else if (this.controls.kick) {
        this.state.isAttacking = true;
        this.anims.kick.play();
      }

      if (this.state.isAttacking) {
        // reset movement vector when attacking
        this._sprite.body.velocity.x = 0;
        this._sprite.body.velocity.y = 0;
      }
    } else if (this.controls.punch) {
      this.comboSystem.input('punch', this.game.time.now);
    }

    if (!this.state.isAttacking) {
      let moving = false;

      // The idea here is not to be able to move while fighting
      // Player has to attack from standing position.

      if (this.controls.up && !this.controls.down) {
        moving = true;
        this._sprite.animations.play('walk');

        this._sprite.body.velocity.x =
          this.controls.left || this.controls.right ?
            this._sprite.body.velocity.x : 0;
        this._sprite.body.velocity.y = -HeroConsts.SPEED;
      }

      if (this.controls.down && !this.controls.up) {
        moving = true;
        this._sprite.animations.play('walk');

        this._sprite.body.velocity.x =
          this.controls.left || this.controls.right ?
            this._sprite.body.velocity.x : 0;
        this._sprite.body.velocity.y = HeroConsts.SPEED;
      }

      if (this.controls.left && !this.controls.right) {
        moving = true;

        this.faceLeft();
        this._sprite.animations.play('walk');

        this._sprite.body.velocity.x = -HeroConsts.SPEED;
        this._sprite.body.velocity.y =
          this.controls.up || this.controls.down ?
            this._sprite.body.velocity.y : 0;
      }

      if (this.controls.right && !this.controls.left) {
        moving = true;

        this.faceRight();
        this._sprite.animations.play('walk');

        this._sprite.body.velocity.x = HeroConsts.SPEED;
        this._sprite.body.velocity.y =
          this.controls.up || this.controls.down ?
            this._sprite.body.velocity.y : 0;
      }

      if (moving) {
        this._sprite.animations.play('walk');
      } else {
        this._sprite.body.velocity.x = 0;
        this._sprite.body.velocity.y = 0;
        this._sprite.animations.play('stand');
      }

    }
  }

}

export { Hero, HeroConsts };

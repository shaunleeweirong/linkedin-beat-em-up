// gameplay.js
// Common game levels routines, mechanics, entities, etc.
import Audio from '../audio';
import Globals from '../globals';
import Controls from '../controls';
import Renderer from './renderer';
import SpecialFx from '../specialfx';
import PowerUpManager from '../systems/PowerUpManager';
import {
  Hero, Gloria, Dido,
  FoeP1, FoeK1, FoeP2, FoeK2, Arkian
} from '../entities';
// Ui components
import DialogBox from '../ui/containers/dialog-box';
import Hud from '../ui/containers/hud';

const TileMapConsts = {
  TILE_SIZE: 48,
  LAYER_PARALAX: 'paralax',
  LAYER_BG: 'background',
  LAYER_BG_ITEMS: 'background-items',
  LAYER_FG: 'foreground',
  OBJECTS_COLLECT: 'collectables',
  OBJECTS_ACTORS: 'actors',
  FG_Y: 138,
  WALK_CONSTRAINT_Y: 108,
  COLLECTABLES: {
    'food25': { frame: 'pickup_health_01', hp: 20, text: 'Health +20%' },
    'food50': { frame: 'pickup_health_04', hp: 50, text: 'Health +50%' },
    'food75': { frame: 'pickup_health_07', hp: 75, text: 'Health +75%' },
    'food100': { frame: 'pickup_health_10', hp: 100, text: 'Health +100%' },
    'brandAwareness': { frame: 'pickup_brandAwareness_01', hp: 0, text: 'Brand Awareness!', powerUp: true },
    'engagement': { frame: 'pickup_engagement_01', hp: 0, text: 'Engagement!', powerUp: true }
  },
  pos: (x) => x * 48,
  ACTORS: {
    HERO: { name: 'hero', classType: Hero, frame: 'hero_idle_01' },
    GLORIA: { name: 'gloria', classType: Gloria, frame: 'hero_idle_01' },
    DIDO: { name: 'dido', classType: Dido, frame: 'hero_idle_01' },
    P1: { name: 'p1', classType: FoeP1, frame: 'enemy_idle_01' },
    P2: { name: 'p2', classType: FoeP2, frame: 'enemy_idle_01' },
    K1: { name: 'k1', classType: FoeK1, frame: 'enemy_idle_01' },
    K2: { name: 'k2', classType: FoeK2, frame: 'enemy_idle_01' },
    ARKIAN: { name: 'arkian', classType: Arkian, frame: 'enemy_idle_01' },
  }
};

class GamePlay extends Renderer {

  create(level) {
    // difficulty level (atm, each act should increase this by one)
    this._level = level;

    // default sky color
    this.game.stage.backgroundColor = Globals.palette.sky.hex;

    this.specialFx = new SpecialFx(this.game);
    this.controls = new Controls(this.game);
    this.audio = new Audio(this.game);
    // short cut to our custom audio manager
    this.game.audio = this.audio;

    // Power-up manager (uses default config from PowerUpManager)
    this.powerUpManager = new PowerUpManager();

    this.powerUpManager.onActivate(() => {
      if (this.player && this.player.sprite) {
        this.player.sprite.tint = 0xFFFF00;
        this.game.time.events.add(200, () => {
          if (this.player && this.player.sprite) {
            this.player.sprite.tint = 0xFFFFFF;
          }
        });
      }
    });

    this.powerUpManager.onExpire(() => {
      if (this.player && this.specialFx) {
        this.specialFx.textdraw.fadingUp(
          this.player.sprite.x,
          this.player.sprite.y - 20,
          'Power-Up Expired',
          2000
        );
      }
    });

    // The 'behind' group is basically a layer in the level the contains sprites
    // behind the sidewalk objects layer. We need to put objects either in front
    // or behind the sidewalk layer
    this.behindGroup = this.add.group();
    // The 'middle' group IS the sidewalk layer objects. This is just a static
    // image that Tiled gives us
    this.middleGroup = this.add.group();
    // The 'front' group contains all sprites that are 'in front' of the sidewalk
    this.frontGroup = this.add.group();

    // static AABB objects loaded from the game level
    this.obstaclesGroup = this.add.group();
    this.collectables = [];

    // all level npcs
    this.actors = [];
    // enemy actors only
    this.enemies = [];

    // hotpoints - stuff happens when the player crosses them
    this.hotpoints = {};
  }

  jukebox(music, playGo = true) {
    this.audio.stop();

    // play level music
    this.audio.play(music);

    // play ready sound
    if (playGo) {
      this.audio.play(this.audio.sfx.go);
      this.specialFx.textdraw.fadingUp(this.player.sprite.x,
        this.player.sprite.y - TileMapConsts.TILE_SIZE * 0.5, 'Go!', 4000);
    }
  }

  goLevel(act) {
    this.specialFx.screenFade(() => {
      if (sessionStorage) {
        sessionStorage.setItem('playerHealth', this.player.sprite.health);
      }
      this.state.start('loading', true, false, act)
    });
  }

  get level() {
    return this._level;
  }

  attachHud() {
    // The HUD group contains all hud ui
    this.playerHud = new Hud(this.game, this.player.sprite);
  }

  /**
   * Sets health from last level
   */
  adjustPlayer() {
    if (sessionStorage && sessionStorage.getItem('playerHealth')) {
      this.player.sprite.health = sessionStorage.getItem('playerHealth');
    }
  }

  /**
   * Brings game layers to their default arrangement positions
   */
  adjustLayers() {
    this.game.world.bringToTop(this.behindGroup);
    this.game.world.bringToTop(this.middleGroup);
    this.game.world.bringToTop(this.frontGroup);

    this.game.physics.arcade.setBoundsToWorld();

    // a bit stupid to call this here, but that's the easiest way atm
    this.showFps();
  }

  createLevel(name) {
    this.map = this.game.add.tilemap(name);
    this.map.addTilesetImage('gd-tileset', 'gd-tiles');

    this.layers = {
      paralax: this.map.createLayer(TileMapConsts.LAYER_PARALAX),
      background: this.map.createLayer(TileMapConsts.LAYER_BG),
      backgroundItems: this.map.createLayer(TileMapConsts.LAYER_BG_ITEMS),
      foreground: this.map.createLayer(TileMapConsts.LAYER_FG)
    };
    // set size of world
    this.layers.background.resizeWorld();

    for (const obj of this.map.objects.obstacles) {
      const sprite = this.game.add.sprite(obj.x, obj.y, null);

      this.game.physics.arcade.enable(sprite);
      sprite.body.setSize(obj.width, obj.height);
      // this is a non-moveable sprite
      sprite.body.immovable = true;

      // add to group of non-walkable areas
      this.obstaclesGroup.add(sprite);
    }

    // map all level hotpoints
    if (this.map.objects.hotpoints) {
      for (const hot of this.map.objects.hotpoints) {
        this.hotpoints[hot.name] = hot;
      }
    }

    this._placeCollectables(this.map);
    this._placeActors(this.map);

    // sidewalk items layer needs to be either behind or in-front
    // of on-screen sprites
    this.middleGroup.add(this.layers.foreground);
  }

  _placeCollectables() {
    const collectablesGroup = this.add.group();

    for (const [k, v] of Object.entries(TileMapConsts.COLLECTABLES)) {
      this.map.createFromObjects(TileMapConsts.OBJECTS_COLLECT,
        k, 'atlas_sprites', v.frame, true, true, collectablesGroup,
        Phaser.Sprite, false, false);
    }

    // XXX this is a bit crappy, but there does not seem to be away
    // to put createFromObjects() sprites directly into an array instead of
    // in a group
    for (const sprite of collectablesGroup.children) {
      this.collectables.push(sprite);
    }
    for (const sprite of this.collectables) {
      this.addSpriteToLayer(sprite, true);
    }
    //collectablesGroup.removeAll();

    this.game.physics.arcade.enable(this.collectables);

    // define foods physics bodies
    for (const sprite of this.collectables) {
      if (sprite.name.indexOf('food') > -1) {
        sprite.body.setSize(sprite.width - 4, sprite.height * 0.6,
          2, sprite.height * 0.4);
      }
    }
  }

  _placeActors() {
    const actorsGroup = this.add.group();

    for (const v of Object.values(TileMapConsts.ACTORS)) {
      this.map.createFromObjects(TileMapConsts.OBJECTS_ACTORS,
        v.name, 'atlas_sprites', v.frame, true, true, actorsGroup,
        Phaser.Sprite, false, false);
    }

    for (const sprite of actorsGroup.children) {
      /**
       * Correct Tiled spawn position.
       */
      sprite.x += sprite.width * 0.5;
      sprite.y += sprite.height * 0.5;

      // new enemy entity with corresponding difficulty level
      const actor = new TileMapConsts.ACTORS[sprite.name.toUpperCase()].classType(
        this.game, sprite, this.level);

      // just an ugly special case here, nothing to see folks, move on ...
      if (sprite.name === TileMapConsts.ACTORS.HERO.name) {
        this.player = actor;
        actor.powerUpManager = this.powerUpManager;
      } else if (sprite.name === TileMapConsts.ACTORS.GLORIA.name) {
        this.gloria = actor;
      } else if (sprite.name === TileMapConsts.ACTORS.DIDO.name) {
        this.dido = actor;
      } else if (sprite.name === TileMapConsts.ACTORS.ARKIAN.name) {
        this.arkian = actor;
        this.enemies.push(actor);
      } else {
        this.enemies.push(actor);
      }

      this.actors.push(actor);
    }

    for (const actor of this.actors) {
      this.addSpriteToLayer(actor.sprite, true);
    }
  }

  spawnEnemy(ACTOR, x, y, level, options = {}) {
    const actor = new ACTOR.classType(this.game, this.game.add.sprite(x, y,
      'atlas_sprites', ''), level, options);
    this.actors.push(actor);
    this.enemies.push(actor);
    this.addSpriteToLayer(actor.sprite, true);
    return actor;
  }

  lockCamera() {
    const lockX = this.game.camera.x;
    const mapHeight = this.game.world.height;
    this.game.camera.bounds = new Phaser.Rectangle(lockX, 0, 320, mapHeight);
  }

  unlockCamera() {
    this.game.camera.bounds = new Phaser.Rectangle(
      0, 0, this.game.world.width, this.game.world.height
    );
  }

  isEnemiesDead() {
    return this.enemies.reduce(
      (s, o) => s += !o.dead && o.sprite.alive ? 1 : 0, 0) === 0;
  }

  addDoor(tx, ty) {
    const door = this.game.add.sprite(TileMapConsts.pos(tx),
      TileMapConsts.pos(ty), 'atlas_sprites', 'pickup_health_01');
    this.addSpriteToLayer(door, true);

    // play sfx
    this.audio.play(this.audio.sfx.door, true);
  }

  /**
   * Adds a sprite to the appropriate layer based on it's coordinates.
   *
   * @param {*} noParent true, if the sprite's neither in the behind
   * nor in the front group.
   */
  addSpriteToLayer(sprite, noParent) {
    const isInBehind = this.behindGroup.children.indexOf(sprite) > -1;

    if (sprite.bottom > TileMapConsts.FG_Y && (isInBehind || noParent)) {
      this.behindGroup.remove(sprite);
      this.frontGroup.add(sprite);
      // console.log('move to front', sprite.name, sprite.y, sprite.bottom);
    } else if (sprite.bottom < TileMapConsts.FG_Y && (!isInBehind || noParent)) {
      this.frontGroup.remove(sprite);
      this.behindGroup.add(sprite);
      // console.log('move to back', sprite.name, sprite.y, sprite.bottom);
    }
  }

  /**
   * Checks position constraints of sprites in behind/front groups.
   * This will move moveable bodies, ergo sprites, from 'behind' to 'front'
   * and vice versa.
   */
  _updateZOrders() {
    for (const sprite of this.behindGroup.children) {
      if (!sprite.immovable) {
        this.addSpriteToLayer(sprite);
      }
    }

    for (const sprite of this.frontGroup.children) {
      if (!sprite.immovable) {
        this.addSpriteToLayer(sprite);
      }
    }

    // sort all sprites by their bottom coords
    // to make overlapping more realistic
    this.behindGroup.sort('bottom', Phaser.Group.SORT_ASCENDING);
    this.frontGroup.sort('bottom', Phaser.Group.SORT_ASCENDING);
  }

  _updateCollisions(group) {
    // show obstacles positions
    if (Globals.debugPhysics) {
      for (const obj of this.obstaclesGroup.children) {
        this.game.debug.body(obj);
      }
      for (const obj of this.collectables) {
        this.game.debug.body(obj);
      }
    }

    for (const sprite of group.children) {
      // all moveable sprites in the group should not be allowed
      // to move across obstacles
      if (sprite.body && !sprite.body.immovable) {

        // apply sidewalk constraint
        // XXX Maybe pass walk constraints as params, so that other levels
        // can specify something different
        if (sprite.bottom - 5 < TileMapConsts.WALK_CONSTRAINT_Y &&
          sprite.body.velocity.y < 0) {

          //sprite.body.velocity.x = 0;
          sprite.body.velocity.y = 0;
        }

        // check against obstacles in the loaded level 'obstacles' layer
        this.physics.arcade.collide(sprite, this.obstaclesGroup);
      }
    }
  }

  updatePlayerCollisions(sprite) {
    this.physics.arcade.collide(sprite, this.collectables, (_, o2) => {
      const collectable = TileMapConsts.COLLECTABLES[o2.name];
      if (!collectable) return;

      if (collectable.powerUp) {
        this.powerUpManager.collect(o2.name, this.game.time.now);
        this.specialFx.textdraw.fadingUp(o2.x, o2.y, collectable.text, 2000);
        o2.destroy();
        this.audio.play(this.audio.sfx.foodpickup);
      } else {
        this.specialFx.textdraw.fadingUp(o2.x, o2.y, collectable.text);
        o2.destroy();
        this.player.heal(collectable.hp);
        this.audio.play(this.audio.sfx.foodpickup);
      }
    });
  }

  collectEnemiesEngaging() {
    let result = [];

    let engagedCount = this.enemies.reduce(
      (s, actor) => s += actor.engaged ? 1 : 0,
    0);

    for (const actor of this.enemies) {
      if (actor.isCanEngage(engagedCount) &&
        actor.isInEngageRange(this.player.sprite.x, this.player.sprite.y)) {

        actor.engaged = true;
        result.push(actor);
        // count of enemies already attacking
        engagedCount += 1;
      }
    }

    return result;
  }

  update() {
    super.update();

    // Hangs everything else updates dialog box only
    if(this.dialogBox) {
      this.dialogBox.update();
      if(this.dialogBox.active)
        return;

      // end of dialog
      this.dialogBox.destroy();
      this.dialogBox = null;
    }

    if (this.player) {
      if (this.playerHud) {
        this.playerHud.update();
        if (this.powerUpManager) {
          this.playerHud.updatePowerUps(this.powerUpManager, this.game.time.now);
        }
      }
      this.player.update(this.enemies);
      this.updatePlayerCollisions(this.player.sprite);

      if (this.powerUpManager) {
        this.powerUpManager.update(this.game.time.now);
      }
    }

    // update NPCs & AI
    const engaging = this.collectEnemiesEngaging();
    //console.log(engaging.length)

    for (const actor of this.enemies) {
      actor.update(this.player, engaging);
    }

    this._updateZOrders();
    this._updateCollisions(this.frontGroup);
    this._updateCollisions(this.behindGroup);

    // debug keys/events
    if (Globals.debug) {
      if (this.controls.debug('warpAtEnd')) {
        // teleport player at the end of the level
        //this.player.sprite.x = this.game.world.width - TileMapConsts.TILE_SIZE * 1.5;
        this.player.sprite.x += TileMapConsts.TILE_SIZE * 2;
      } else if (this.controls.debug('killAll')) {
        // kill all existing enemies on the map
        this.enemies.forEach(o => o.kill());
      } else if (this.controls.debug('killNearby')) {
        this.enemies.forEach((actor) => {
          if (actor.isInAttackRange(this.player.sprite.x, this.player.sprite.y)) {
            actor.kill();
          }
        });
      } else if (this.controls.debug('killVisible')) {
        this.enemies.forEach((actor) => {
          if (actor.isInEngageRange(this.player.sprite.x, this.player.sprite.y)) {
            actor.kill();
          }
        });
      } else if (this.controls.debug('hurtHero')) {
        this.player.damage(25);
      } else if (this.controls.debug('healHero')) {
        this.player.heal(25);
      } else if (this.controls.debug('showDialog')) {
        const dialog = [
          {
            character_avatar: '',
            text: ['Lorem ipsum dolor sit amet.', 'Placeat ipsam ad in recusandae.', 'Soluta at eum deserunt repudiandae.']
          },
          {
            character_avatar: '',
            text: ['Tempora iste qui debitis, veniam.', 'Officia cum voluptas nesciunt quam?', 'Commodi provident, facilis numquam ipsa.']
          },
          {
            character_avatar: '',
            text: ['Provident, odio est necessitatibus vero.', 'Nesciunt dolorem hic sit consequuntur!', 'Voluptatibus neque id tenetur magnam.' ]
          },
        ];
        this.dialogBox = new DialogBox(this.game, dialog);
      } else if(this.controls.debug('makeRain')) {
        this.specialFx.weather.addRain();
      }
    }
  }

}

export { GamePlay, TileMapConsts };

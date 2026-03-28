// act01.js - LinkedIn Campaigns stage implementation
import Globals from '../globals';
import { GamePlay, TileMapConsts } from './gameplay';
import WaveManager from '../systems/WaveManager';

const DIFFICULTY_LEVEL = 1;

const WAVE_DEFINITIONS = [
  {
    triggerX: 384,
    enemies: [
      { type: TileMapConsts.ACTORS.P1, tx: 7, ty: 3 },
      { type: TileMapConsts.ACTORS.P1, tx: 9, ty: 5 }
    ]
  },
  {
    triggerX: 672,
    enemies: [
      { type: TileMapConsts.ACTORS.P1, tx: 12, ty: 5 },
      { type: TileMapConsts.ACTORS.P1, tx: 15, ty: 2 },
      { type: TileMapConsts.ACTORS.K1, tx: 13, ty: 3 }
    ]
  },
  {
    triggerX: 1056,
    enemies: [
      { type: TileMapConsts.ACTORS.P1, tx: 20, ty: 2 },
      { type: TileMapConsts.ACTORS.P1, tx: 22, ty: 4 },
      { type: TileMapConsts.ACTORS.K1, tx: 21, ty: 3 },
      { type: TileMapConsts.ACTORS.K1, tx: 23, ty: 5 }
    ]
  },
  {
    triggerX: 1344,
    enemies: [
      { type: TileMapConsts.ACTORS.P1, tx: 26, ty: 2 },
      { type: TileMapConsts.ACTORS.P1, tx: 28, ty: 5 },
      { type: TileMapConsts.ACTORS.K1, tx: 27, ty: 3 },
      { type: TileMapConsts.ACTORS.K1, tx: 29, ty: 4 },
      { type: TileMapConsts.ACTORS.K2, tx: 30, ty: 3 }
    ]
  }
];

class Act1 extends GamePlay {

  create() {
    super.create(DIFFICULTY_LEVEL);

    this.createLevel('linkedin-stage');
    this.adjustLayers();
    this.attachHud();

    this.nextLevelOffset = 33 * TileMapConsts.TILE_SIZE + TileMapConsts.TILE_SIZE / 2;

    this._waveEnemies = [];
    this._waveDeadCount = 0;
    this._allWavesCleared = false;

    this.waveManager = new WaveManager(WAVE_DEFINITIONS);

    this.waveManager.onWaveTrigger((wave) => {
      this.lockCamera();
      this._waveEnemies = [];
      this._waveDeadCount = 0;

      for (const def of wave.enemies) {
        const actor = this._addEnemy(def.type, def.tx, def.ty);
        this._waveEnemies.push(actor);
      }
    });

    this.waveManager.onWaveCleared(() => {
      this.unlockCamera();
      this.adjustLayers();
      if (this.waveManager.getRemainingWaves() === 0) {
        this._allWavesCleared = true;
      }
      this.playerHud.showThisWay();
    });

    this.waveManager.onSoftlockClear(() => {
      for (const enemy of this._waveEnemies) {
        if (!enemy.dead && enemy.sprite.alive) {
          enemy.kill();
        }
      }
    });

    this.jukebox(this.audio.musics.maintheme);

    const introText = this.game.add.bitmapText(
      this.game.world.centerX, 90, Globals.bitmapFont,
      'Use Brand Awareness and Engagement\npower-ups to gain the competitive advantage!', 8
    );
    introText.anchor.setTo(0.5);
    introText.fixedToCamera = true;
    this.game.add.tween(introText).to(
      { alpha: 0 }, 1000, Phaser.Easing.Linear.None, true, 3000
    );
  }

  _addEnemy(type, tx, ty, offsetX = 0, offsetY = 0) {
    const halfSize = TileMapConsts.TILE_SIZE * 0.5;
    return this.spawnEnemy(type,
      TileMapConsts.pos(tx) - halfSize + offsetX,
      TileMapConsts.pos(ty) + halfSize + offsetY,
      this.level,
      {
        ai: { ENGAGE_RANGE: 1000 * 1000 }
      });
  }

  update() {
    this.waveManager.checkTrigger(this.player.sprite.x);
    this.waveManager.update(this.game.time.now);

    this._trackWaveDeaths();

    if (this._allWavesCleared && super.isEnemiesDead()) {
      if (this.player.sprite.x > this.nextLevelOffset) {
        this.state.start('victory');
      }
    }

    super.update();
  }

  _trackWaveDeaths() {
    if (!this.waveManager.isLocked()) return;

    let deadNow = 0;
    for (const enemy of this._waveEnemies) {
      if (enemy.dead || !enemy.sprite.alive) {
        deadNow++;
      }
    }

    const newlyDead = deadNow - this._waveDeadCount;
    for (let i = 0; i < newlyDead; i++) {
      this.waveManager.enemyKilled();
    }
    this._waveDeadCount = deadNow;
  }

}

export { Act1 };

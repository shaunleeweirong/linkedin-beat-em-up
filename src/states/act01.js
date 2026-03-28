// act01.js - LinkedIn Campaigns stage implementation
import Globals from '../globals';
import Renderer from './renderer';
import DialogBox from '../ui/containers/dialog-box';
import { GamePlay, TileMapConsts } from './gameplay';

const DIFFICULTY_LEVEL = 1;

class Act1 extends GamePlay {

  create() {
    super.create(DIFFICULTY_LEVEL);

    this.createLevel('linkedin-stage');
    this.adjustLayers();
    this.attachHud();

    // reset state
    this.isGoHand = false;
    this.hotpointsDone = 0;
    this.hotpoints.hotpoint0.active = false;
    this.hotpoints.hotpoint1.active = false;
    this.hotpoints.hotpoint2.active = false;
    this.hotpoints.hotpoint3.active = false;

    // edge of the screen (35-tile-wide map)
    this.nextLevelOffset = 33 * TileMapConsts.TILE_SIZE + TileMapConsts.TILE_SIZE / 2;

    // hit the juke box
    this.jukebox(this.audio.musics.maintheme);
  }

  _addEnemy(type, tx, ty, offsetX = 0, offsetY = 0) {
    const halfSize = TileMapConsts.TILE_SIZE * 0.5;
    this.spawnEnemy(type, 
      TileMapConsts.pos(tx) - halfSize + offsetX, 
      TileMapConsts.pos(ty) + halfSize + offsetY, 
      this.level, 
      // engage from far away
      {
        ai: { ENGAGE_RANGE: 1000 * 1000 }
      });
  }

  update() {
   /**
     * Hotpoint #0 — Easy intro: 2 × P1
     */
    if (!this.hotpoints.hotpoint0.active && 
      this.player.sprite.x > this.hotpoints.hotpoint0.x) {
      this.hotpoints.hotpoint0.active = true;
      this.hotpointsDone += 1;
      // spawn enemies
      this._addEnemy(TileMapConsts.ACTORS.P1, 7, 3);
      this._addEnemy(TileMapConsts.ACTORS.P1, 9, 5);
    }

    /**
     * Hotpoint #1 — Introduce variety: 2 × P1 + 1 × K1
     */
    if (!this.hotpoints.hotpoint1.active && 
      this.player.sprite.x > this.hotpoints.hotpoint1.x) {
      this.hotpoints.hotpoint1.active = true;
      this.hotpointsDone += 1;
      // spawn enemies
      this._addEnemy(TileMapConsts.ACTORS.P1, 12, 5);
      this._addEnemy(TileMapConsts.ACTORS.P1, 15, 2);
      this._addEnemy(TileMapConsts.ACTORS.K1, 13, 3);
    }

    /**
     * Hotpoint #2 — Harder: 2 × P1 + 2 × K1
     */
    if (!this.hotpoints.hotpoint2.active && 
      this.player.sprite.x > this.hotpoints.hotpoint2.x) {
      this.hotpoints.hotpoint2.active = true;
      this.hotpointsDone += 1;
      // spawn enemies
      this._addEnemy(TileMapConsts.ACTORS.P1, 20, 2);
      this._addEnemy(TileMapConsts.ACTORS.P1, 22, 4);
      this._addEnemy(TileMapConsts.ACTORS.K1, 21, 3);
      this._addEnemy(TileMapConsts.ACTORS.K1, 23, 5);
    }

    /**
     * Hotpoint #3 — Final wave: 2 × P1 + 2 × K1 + 1 × K2
     */
    if (!this.hotpoints.hotpoint3.active && 
      this.player.sprite.x > this.hotpoints.hotpoint3.x) {
      this.hotpoints.hotpoint3.active = true;
      this.hotpointsDone += 1;
      // spawn enemies
      this._addEnemy(TileMapConsts.ACTORS.P1, 26, 2);
      this._addEnemy(TileMapConsts.ACTORS.P1, 28, 5);
      this._addEnemy(TileMapConsts.ACTORS.K1, 27, 3);
      this._addEnemy(TileMapConsts.ACTORS.K1, 29, 4);
      this._addEnemy(TileMapConsts.ACTORS.K2, 30, 3);
    }

    /**
     * All enemies dead => go to victory
     */
    if (super.isEnemiesDead() && this.hotpointsDone === 4) {
      if (!this.isGoHand) {
        this.isGoHand = true;
        this.playerHud.showThisWay();
      }
      if (this.player.sprite.x > this.nextLevelOffset) {
        this.state.start('victory');
      }
    }

    // do collisions checks, etc. after player & NPC movements
    super.update();
  }

}

export { Act1 };

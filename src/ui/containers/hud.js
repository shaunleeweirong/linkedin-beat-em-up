// hud.js - Container for showing player stats

import Globals from '../../globals';
import HealthBar from '../components/health-bar';
import GoHand from '../components/go-hand';

class Hud {

  constructor(game, sprite) {
    this.game = game;

    // create health bar
    const options = {
        x: 10,
        y: 10,
        fixedToCamera: true,
        visible: true
    };
    this._healthbar = new HealthBar(game, sprite, options);

    this.characterNameText = this.game.add.bitmapText(10, 24,
      Globals.bitmapFont, 'LinkedIn Campaigns', 8);
    this.characterNameText.fixedToCamera = true;

    this.brandAwarenessText = this.game.add.bitmapText(200, 10,
      Globals.bitmapFont, '', 8);
    this.brandAwarenessText.fixedToCamera = true;
    this.brandAwarenessText.visible = false;

    this.engagementText = this.game.add.bitmapText(200, 20,
      Globals.bitmapFont, '', 8);
    this.engagementText.fixedToCamera = true;
    this.engagementText.visible = false;
  }

  get thisWay() {
    return this.hand;
  }

  showThisWay() {
    this.hand = new GoHand(this.game);
    return this.hand;
  }

  hideThisWay() {
    if (this.hand) {
      this.hand.sprite.destroy();
    }
  }

  update() {
    this._healthbar.update();
    this.game.world.bringToTop(this.characterNameText);
    this.game.world.bringToTop(this.brandAwarenessText);
    this.game.world.bringToTop(this.engagementText);
  }

  updatePowerUps(powerUpManager, currentTime) {
    if (powerUpManager.isActive('brandAwareness')) {
      this.brandAwarenessText.text = `Brand Awareness: ${Math.ceil(powerUpManager.getRemainingTime('brandAwareness', currentTime) / 1000)}s`;
      this.brandAwarenessText.visible = true;
    } else {
      this.brandAwarenessText.visible = false;
      this.brandAwarenessText.text = '';
    }

    if (powerUpManager.isActive('engagement')) {
      this.engagementText.text = `Engagement: ${Math.ceil(powerUpManager.getRemainingTime('engagement', currentTime) / 1000)}s`;
      this.engagementText.visible = true;
    } else {
      this.engagementText.visible = false;
      this.engagementText.text = '';
    }
  }

}

export default Hud;

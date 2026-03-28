import Globals from '../globals';
import Controls from '../controls';
import Audio from '../audio';
import Renderer from './renderer';

class Victory extends Renderer {

  create() {
    super.create();

    this.controls = new Controls(this.game, true);
    this.isReady = false;

    this.audio = new Audio(this.game);
    this.audio.stop();
    this.audio.play(this.audio.sfx.go);

    const screenCenter = this.game.world.centerX;
    const FONT_SIZE = 20;

    const titleText = this.game.add.bitmapText(screenCenter, 30,
      Globals.bitmapFont, 'STAGE COMPLETE!', FONT_SIZE);
    titleText.anchor.setTo(0.5);
    titleText.alpha = 0;

    const titleTween = this.game.add.tween(titleText).to(
      { alpha: 1 }, 1000, Phaser.Easing.Linear.None, true);

    titleTween.onComplete.add(() => {
      this.isReady = true;

      const messageText = this.game.add.bitmapText(screenCenter, 70,
        Globals.bitmapFont, 'Brand Awareness and Engagement\ngave you the edge!', 8);
      messageText.anchor.setTo(0.5);
      messageText.alpha = 0;

      this.game.add.tween(messageText).to(
        { alpha: 1 }, 1000, Phaser.Easing.Linear.None, true);

      const leaveText = this.game.add.bitmapText(screenCenter, 155,
        Globals.bitmapFont, '(Press Punch to play again)', 8);
      leaveText.anchor.setTo(0.5);
      leaveText.alpha = 0;

      this.game.add.tween(leaveText).to(
        { alpha: 1 }, 1000, Phaser.Easing.Linear.None, true, 0, -1, true);
    });
  }

  update() {
    super.update();

    if ((this.controls.punch || this.controls.jump) && this.isReady) {
      this.state.start('mainmenu');
    }
  }

}

export { Victory };

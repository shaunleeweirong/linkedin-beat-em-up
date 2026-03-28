// controls.js - handles all user input

import Globals from './globals';

class Controls {

  constructor(game, justPressed = false) {
    this.game = game;
    // This might need a better way of being passed to the class!
    this.justPressed = justPressed;

    // add all possible keyboard inputs
    this.keys = {
      ups: [
        game.input.keyboard.addKey(Phaser.Keyboard.UP),
        game.input.keyboard.addKey(Phaser.Keyboard.W)
      ],
      downs: [
        game.input.keyboard.addKey(Phaser.Keyboard.DOWN),
        game.input.keyboard.addKey(Phaser.Keyboard.S)
      ],
      lefts: [
        game.input.keyboard.addKey(Phaser.Keyboard.A),
        game.input.keyboard.addKey(Phaser.Keyboard.LEFT)
      ],
      rights: [
        game.input.keyboard.addKey(Phaser.Keyboard.D),
        game.input.keyboard.addKey(Phaser.Keyboard.RIGHT)
      ],
      punches: [
        game.input.keyboard.addKey(Phaser.Keyboard.H),
        game.input.keyboard.addKey(Phaser.Keyboard.O),
        game.input.keyboard.addKey(Phaser.Keyboard.ENTER)
      ],
      kicks: [
        game.input.keyboard.addKey(Phaser.Keyboard.J),
        game.input.keyboard.addKey(Phaser.Keyboard.P),
        game.input.keyboard.addKey(Phaser.Keyboard.BACKSPACE)
      ],
      jumps: [
        game.input.keyboard.addKey(Phaser.Keyboard.J),
        game.input.keyboard.addKey(Phaser.Keyboard.SPACE)
      ]
    };

    // allow for testing game stuff
    // these should be disabled in production builds
    if (Globals.debug) {
      this.keys = {
        ...this.keys,
        killAll: game.input.keyboard.addKey(Phaser.Keyboard.X),
        killNearby: game.input.keyboard.addKey(Phaser.Keyboard.C),
        killVisible: game.input.keyboard.addKey(Phaser.Keyboard.V),
        warpAtEnd: game.input.keyboard.addKey(Phaser.Keyboard.B),
        hurtHero: game.input.keyboard.addKey(Phaser.Keyboard.N),
        healHero: game.input.keyboard.addKey(Phaser.Keyboard.M),
        showDialog: game.input.keyboard.addKey(Phaser.Keyboard.Q),
        makeRain: game.input.keyboard.addKey(Phaser.Keyboard.R),
      };
    }
  }

  _keyPressed(keys) {
    for (const k of keys) {

      if (this.justPressed) {
        if (k.justPressed())
          return true;
      } else {
        if (k.isDown)
          return true;
      }

    }
    return false;
  }

  get up () {
    return this._keyPressed(this.keys.ups);
  }

  get down () {
    return this._keyPressed(this.keys.downs);
  }

  get left () {
    return this._keyPressed(this.keys.lefts);
  }

  get right () {
    return this._keyPressed(this.keys.rights);
  }

  get punch () {
    return this._keyPressed(this.keys.punches);
  }

  get kick () {
    return this._keyPressed(this.keys.kicks);
  }

  get jump () {
    return false;
  }

  // DEBUG

  debug(what) {
    return this.keys[what].justPressed();
  }

}

export default Controls;

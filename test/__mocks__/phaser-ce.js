import gameTimeMock from './gameTimeMock';

const noop = () => {};

class Game {
  constructor() {
    this.time = gameTimeMock;
    this.state = {
      add: noop,
      start: noop
    };
    this.camera = {
      follow: noop
    };
    this.canvas = {};
    this.add = {
      tween() {
        return {
          to: () => ({ start: noop })
        };
      }
    };
    this.input = {
      keyboard: {
        addKey: () => ({
          isDown: false,
          justPressed: () => false
        })
      }
    };
  }
}

class Sprite {
  constructor(game, x = 0, y = 0, key = '') {
    this.game = game;
    this.x = x;
    this.y = y;
    this.key = key;
    this.anchor = { set: noop };
    this.scale = { set: noop };
    this.body = {};
    this.events = {
      onKilled: { add: noop }
    };
    this.animations = {
      add: (name, frames = [], frameRate = 0, loop = false) => ({
        name,
        frames,
        frameRate,
        loop,
        onComplete: { add: noop },
        play: noop
      }),
      play: noop
    };
  }
}

class Group {}

const Physics = {
  ARCADE: 'ARCADE'
};

const Animation = {
  generateFrameNames(prefix, start, end, suffix = '', zeroPad = 0) {
    const frames = [];
    const step = start <= end ? 1 : -1;

    for (let frame = start; step > 0 ? frame <= end : frame >= end; frame += step) {
      const padded = String(frame).padStart(zeroPad, '0');
      frames.push(`${prefix}${padded}${suffix}`);
    }

    return frames;
  }
};

const Easing = {
  Linear: { None: 'Linear.None' },
  Bounce: { Out: 'Bounce.Out' }
};

const Keyboard = {
  UP: 'UP',
  W: 'W',
  DOWN: 'DOWN',
  S: 'S',
  A: 'A',
  LEFT: 'LEFT',
  D: 'D',
  RIGHT: 'RIGHT',
  H: 'H',
  O: 'O',
  ENTER: 'ENTER',
  J: 'J',
  P: 'P',
  BACKSPACE: 'BACKSPACE',
  SPACE: 'SPACE',
  X: 'X',
  C: 'C',
  V: 'V',
  B: 'B',
  N: 'N',
  M: 'M',
  Q: 'Q',
  R: 'R',
  ESC: 'ESC'
};

const ScaleManager = {
  USER_SCALE: 'USER_SCALE'
};

const Canvas = {
  setImageRenderingCrisp: noop
};

const Color = {
  hexToRGB: () => ({ r: 0, g: 0, b: 0 })
};

const Phaser = {
  AUTO: 'AUTO',
  Game,
  Sprite,
  Group,
  Physics,
  Animation,
  Easing,
  Keyboard,
  ScaleManager,
  Canvas,
  Color
};

global.Phaser = Phaser;

export default Phaser;

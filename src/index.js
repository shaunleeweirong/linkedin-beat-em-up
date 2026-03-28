import 'pixi';
import 'p2';
import Phaser from 'phaser';

import {
  Bootstrap,
  Preloader,
  MainMenu,
  OptionsAudio,
  Options,
  Credits,
  Loading,
  Intro,
  Act1,
  Act2,
  Act5,
  GameOver,
  Victory
} from './states';

window.onload = function () {
  // aspect ratio - (320/180)= 16:9
  const game = new Phaser.Game(320, 180, Phaser.AUTO, '');
  window.__GAME__ = game;

  game.state.add('bootstrap', new Bootstrap(game));
  game.state.add('preload', Preloader);
  game.state.add('mainmenu', MainMenu);
  game.state.add('options', Options);
  game.state.add('options-audio', OptionsAudio);
  game.state.add('credits', Credits);
  game.state.add('loading', Loading);
  game.state.add('intro', Intro);
  game.state.add('act1', Act1);
  game.state.add('act2', Act2);
  game.state.add('act5', Act5);
  game.state.add('gameover', GameOver);
  game.state.add('victory', Victory);

  game.state.start('bootstrap');
};

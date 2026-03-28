import Phaser from 'phaser';
import Controls from '../src/controls';

test('jest is configured and phaser is mocked', () => {
  const key = {
    isDown: false,
    justPressed: () => false
  };
  const game = {
    input: {
      keyboard: {
        addKey: jest.fn(() => key)
      },
      gamepad: {
        pad1: {
          justPressed: () => false,
          isDown: () => false,
          axis: () => 0
        }
      }
    }
  };

  const controls = new Controls(game);

  expect(1 + 1).toBe(2);
  expect(controls).toBeInstanceOf(Controls);
  expect(Phaser.Animation.generateFrameNames('hero_', 1, 2, '', 2)).toEqual([
    'hero_01',
    'hero_02'
  ]);
});

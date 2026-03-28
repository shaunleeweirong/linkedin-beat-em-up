import PowerUpManager from '../../src/systems/PowerUpManager';
import gameTime from '../__mocks__/gameTimeMock';

describe('PowerUpManager', () => {
  let pm;

  beforeEach(() => {
    gameTime.reset();
    pm = new PowerUpManager();
  });

  it('collect brandAwareness makes it active', () => {
    pm.collect('brandAwareness', gameTime.now);
    expect(pm.isActive('brandAwareness')).toBe(true);
  });

  it('single power-up gives 1.5x attack speed', () => {
    pm.collect('brandAwareness', gameTime.now);
    expect(pm.getAttackSpeedMultiplier()).toBe(1.5);
  });

  it('both power-ups active gives 2.0x attack speed', () => {
    pm.collect('brandAwareness', gameTime.now);
    pm.collect('engagement', gameTime.now);
    expect(pm.getAttackSpeedMultiplier()).toBe(2.0);
  });

  it('collecting same type twice refreshes timer without stacking multiplier', () => {
    pm.collect('brandAwareness', gameTime.now);
    gameTime.advance(5000);
    pm.collect('brandAwareness', gameTime.now);
    expect(pm.getAttackSpeedMultiplier()).toBe(1.5);
    expect(pm.getActivePowerUps()).toEqual(['brandAwareness']);
  });

  it('power-up expires after duration elapses', () => {
    pm.collect('brandAwareness', gameTime.now);
    gameTime.advance(15000);
    pm.update(gameTime.now);
    expect(pm.isActive('brandAwareness')).toBe(false);
    expect(pm.getAttackSpeedMultiplier()).toBe(1.0);
  });

  it('onActivate callback fires on collect', () => {
    const activated = [];
    pm.onActivate(type => activated.push(type));
    pm.collect('brandAwareness', gameTime.now);
    pm.collect('engagement', gameTime.now);
    expect(activated).toEqual(['brandAwareness', 'engagement']);
  });

  it('onExpire callback fires when timer runs out', () => {
    const expired = [];
    pm.onExpire(type => expired.push(type));
    pm.collect('brandAwareness', gameTime.now);
    gameTime.advance(15000);
    pm.update(gameTime.now);
    expect(expired).toEqual(['brandAwareness']);
  });

  it('re-collecting during active resets timer to full duration', () => {
    pm.collect('brandAwareness', gameTime.now);
    gameTime.advance(10000);
    pm.collect('brandAwareness', gameTime.now);

    gameTime.advance(10000);
    pm.update(gameTime.now);
    expect(pm.isActive('brandAwareness')).toBe(true);

    gameTime.advance(5000);
    pm.update(gameTime.now);
    expect(pm.isActive('brandAwareness')).toBe(false);
  });

  it('getRemainingTime returns correct ms remaining after partial expiry', () => {
    pm.collect('brandAwareness', gameTime.now);
    gameTime.advance(6000);
    expect(pm.getRemainingTime('brandAwareness', gameTime.now)).toBe(9000);
  });

  it('getRemainingTime returns 0 for inactive power-up', () => {
    expect(pm.getRemainingTime('brandAwareness', gameTime.now)).toBe(0);
  });

  it('getActivePowerUps returns empty array when none active', () => {
    expect(pm.getActivePowerUps()).toEqual([]);
  });

  it('isActive returns false for unknown type', () => {
    expect(pm.isActive('nonexistent')).toBe(false);
  });
});

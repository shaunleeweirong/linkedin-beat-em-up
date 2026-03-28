import WaveManager from '../../src/systems/WaveManager';

function makeWaves() {
  return [
    {
      triggerX: 100,
      enemies: [
        { type: 'grunt', x: 120, y: 80 },
        { type: 'grunt', x: 150, y: 90 }
      ]
    },
    {
      triggerX: 300,
      enemies: [
        { type: 'grunt', x: 320, y: 80 },
        { type: 'grunt', x: 350, y: 90 },
        { type: 'grunt', x: 380, y: 70 }
      ]
    },
    {
      triggerX: 500,
      enemies: [
        { type: 'grunt', x: 520, y: 80 }
      ]
    }
  ];
}

describe('WaveManager', () => {
  let wm;

  beforeEach(() => {
    wm = new WaveManager(makeWaves());
  });

  test('player before trigger point does not trigger wave', () => {
    wm.checkTrigger(0);
    expect(wm.getState()).toBe('scrolling');
    expect(wm.isLocked()).toBe(false);
    expect(wm.getCurrentWave()).toBeNull();
  });

  test('player at trigger point triggers wave and locks screen', () => {
    wm.checkTrigger(100);
    expect(wm.getState()).toBe('fighting');
    expect(wm.isLocked()).toBe(true);
    expect(wm.getCurrentWave().triggerX).toBe(100);
    expect(wm.getCurrentWave().enemies).toHaveLength(2);
  });

  test('killing all enemies clears wave and unlocks screen', () => {
    wm.checkTrigger(100);
    wm.enemyKilled();
    expect(wm.getState()).toBe('fighting');
    expect(wm.isLocked()).toBe(true);

    wm.enemyKilled();
    expect(wm.getState()).toBe('scrolling');
    expect(wm.isLocked()).toBe(false);
  });

  test('same trigger does not fire twice after wave is completed', () => {
    const triggerCb = jest.fn();
    wm.onWaveTrigger(triggerCb);

    wm.checkTrigger(100);
    wm.enemyKilled();
    wm.enemyKilled();

    wm.checkTrigger(100);
    expect(triggerCb).toHaveBeenCalledTimes(1);
  });

  test('multiple waves trigger in sequence as player advances', () => {
    wm.checkTrigger(100);
    wm.enemyKilled();
    wm.enemyKilled();
    expect(wm.getState()).toBe('scrolling');

    wm.checkTrigger(300);
    expect(wm.getState()).toBe('fighting');
    expect(wm.getCurrentWave().triggerX).toBe(300);
    expect(wm.getCurrentWave().enemies).toHaveLength(3);

    wm.enemyKilled();
    wm.enemyKilled();
    wm.enemyKilled();
    expect(wm.getState()).toBe('scrolling');

    wm.checkTrigger(500);
    expect(wm.getState()).toBe('fighting');
    expect(wm.getCurrentWave().triggerX).toBe(500);
  });

  test('softlock timer force-clears wave after 60 seconds', () => {
    const softlockCb = jest.fn();
    wm.onSoftlockClear(softlockCb);

    wm.checkTrigger(100);

    wm.update(0);
    expect(wm.getState()).toBe('fighting');

    wm.update(59999);
    expect(wm.getState()).toBe('fighting');

    wm.update(60000);
    expect(wm.getState()).toBe('scrolling');
    expect(wm.isLocked()).toBe(false);
    expect(softlockCb).toHaveBeenCalledTimes(1);
  });

  test('onWaveTrigger callback receives correct wave definition', () => {
    const triggerCb = jest.fn();
    wm.onWaveTrigger(triggerCb);

    wm.checkTrigger(100);

    expect(triggerCb).toHaveBeenCalledTimes(1);
    const receivedWave = triggerCb.mock.calls[0][0];
    expect(receivedWave.triggerX).toBe(100);
    expect(receivedWave.enemies).toHaveLength(2);
    expect(receivedWave.enemies[0].type).toBe('grunt');
  });

  test('onWaveCleared callback fires when last enemy killed', () => {
    const clearedCb = jest.fn();
    wm.onWaveCleared(clearedCb);

    wm.checkTrigger(100);
    wm.enemyKilled();
    expect(clearedCb).not.toHaveBeenCalled();

    wm.enemyKilled();
    expect(clearedCb).toHaveBeenCalledTimes(1);
    expect(clearedCb.mock.calls[0][0].triggerX).toBe(100);
  });

  test('getRemainingWaves returns correct count', () => {
    expect(wm.getRemainingWaves()).toBe(3);

    wm.checkTrigger(100);
    expect(wm.getRemainingWaves()).toBe(2);

    wm.enemyKilled();
    wm.enemyKilled();

    wm.checkTrigger(300);
    expect(wm.getRemainingWaves()).toBe(1);

    wm.enemyKilled();
    wm.enemyKilled();
    wm.enemyKilled();

    wm.checkTrigger(500);
    expect(wm.getRemainingWaves()).toBe(0);
  });

  test('enemyKilled is ignored when not in fighting state', () => {
    wm.enemyKilled();
    expect(wm.getState()).toBe('scrolling');
  });

  test('checkTrigger is ignored when already fighting', () => {
    const triggerCb = jest.fn();
    wm.onWaveTrigger(triggerCb);

    wm.checkTrigger(100);
    wm.checkTrigger(300);
    expect(triggerCb).toHaveBeenCalledTimes(1);
    expect(wm.getCurrentWave().triggerX).toBe(100);
  });

  test('softlock also fires onWaveCleared after onSoftlockClear', () => {
    const clearedCb = jest.fn();
    const softlockCb = jest.fn();
    wm.onWaveCleared(clearedCb);
    wm.onSoftlockClear(softlockCb);

    wm.checkTrigger(100);
    wm.update(0);
    wm.update(60000);

    expect(softlockCb).toHaveBeenCalledTimes(1);
    expect(clearedCb).toHaveBeenCalledTimes(1);
  });

  test('constructor with no waves starts in scrolling with 0 remaining', () => {
    const empty = new WaveManager();
    expect(empty.getState()).toBe('scrolling');
    expect(empty.getRemainingWaves()).toBe(0);
    expect(empty.getCurrentWave()).toBeNull();
  });
});

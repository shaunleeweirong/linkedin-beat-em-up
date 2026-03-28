// State machine: SCROLLING → FIGHTING → CLEARED → SCROLLING
// Softlock prevention: force-clears after 60s in FIGHTING state

const STATES = {
  SCROLLING: 'scrolling',
  FIGHTING: 'fighting',
  CLEARED: 'cleared'
};

const SOFTLOCK_TIMEOUT_MS = 60000;

export default class WaveManager {
  constructor(waves = []) {
    this._waves = waves.map((w, i) => ({
      ...w,
      index: i,
      triggered: false,
      cleared: false
    }));

    this._state = STATES.SCROLLING;
    this._currentWaveIndex = -1;
    this._aliveCount = 0;
    this._fightStartTime = null;

    this._onWaveTrigger = [];
    this._onWaveCleared = [];
    this._onSoftlockClear = [];
  }

  checkTrigger(playerX) {
    if (this._state !== STATES.SCROLLING) return;

    for (let i = 0; i < this._waves.length; i++) {
      const wave = this._waves[i];
      if (!wave.triggered && playerX >= wave.triggerX) {
        this._triggerWave(i);
        return;
      }
    }
  }

  enemyKilled() {
    if (this._state !== STATES.FIGHTING) return;

    this._aliveCount = Math.max(0, this._aliveCount - 1);

    if (this._aliveCount === 0) {
      this._clearWave(false);
    }
  }

  update(currentTime) {
    if (this._state !== STATES.FIGHTING) return;

    if (this._fightStartTime === null) {
      this._fightStartTime = currentTime;
      return;
    }

    if (currentTime - this._fightStartTime >= SOFTLOCK_TIMEOUT_MS) {
      this._clearWave(true);
    }
  }

  getState() {
    return this._state;
  }

  isLocked() {
    return this._state === STATES.FIGHTING;
  }

  getCurrentWave() {
    if (this._currentWaveIndex < 0) return null;
    return this._waves[this._currentWaveIndex];
  }

  getRemainingWaves() {
    return this._waves.filter(w => !w.triggered).length;
  }

  onWaveTrigger(callback) {
    this._onWaveTrigger.push(callback);
  }

  onWaveCleared(callback) {
    this._onWaveCleared.push(callback);
  }

  onSoftlockClear(callback) {
    this._onSoftlockClear.push(callback);
  }

  _triggerWave(index) {
    const wave = this._waves[index];
    wave.triggered = true;

    this._currentWaveIndex = index;
    this._aliveCount = wave.enemies.length;
    this._state = STATES.FIGHTING;
    this._fightStartTime = null;

    for (const cb of this._onWaveTrigger) {
      cb(wave);
    }
  }

  _clearWave(isSoftlock) {
    const wave = this._waves[this._currentWaveIndex];
    wave.cleared = true;

    this._aliveCount = 0;
    this._state = STATES.CLEARED;
    this._fightStartTime = null;

    if (isSoftlock) {
      for (const cb of this._onSoftlockClear) {
        cb(wave);
      }
    }

    for (const cb of this._onWaveCleared) {
      cb(wave);
    }

    this._state = STATES.SCROLLING;
  }
}

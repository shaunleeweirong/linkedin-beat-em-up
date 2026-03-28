/**
 * ComboSystem — Pure logic state machine for jab-jab-uppercut combo chain.
 * States: IDLE → JAB1 → JAB2 → UPPERCUT → RECOVERY → IDLE
 * Zero Phaser dependencies — accepts time as parameter.
 */

const STATES = {
  IDLE: 'idle',
  JAB1: 'jab1',
  JAB2: 'jab2',
  UPPERCUT: 'uppercut',
  RECOVERY: 'recovery',
};

const DEFAULT_RECOVERY_DURATION = 600;

export default class ComboSystem {
  /**
   * @param {number} comboWindow - Max ms between inputs to continue chain
   * @param {number} recoveryDuration - Ms in recovery state after uppercut
   */
  constructor(comboWindow = 400, recoveryDuration = DEFAULT_RECOVERY_DURATION) {
    this._comboWindow = comboWindow;
    this._recoveryDuration = recoveryDuration;
    this._speedMultiplier = 1.0;
    this._state = STATES.IDLE;
    this._lastInputTime = 0;
    this._recoveryStartTime = 0;

    this._onComboStep = [];
    this._onComboComplete = [];
    this._onComboReset = [];
  }

  /**
   * @param {string} action - Only 'punch' advances the combo chain
   * @param {number} currentTime - Current game time in ms
   */
  input(action, currentTime) {
    if (action !== 'punch') {
      return;
    }

    if (this._state === STATES.RECOVERY || this._state === STATES.UPPERCUT) {
      return;
    }

    switch (this._state) {
      case STATES.IDLE:
        this._state = STATES.JAB1;
        this._lastInputTime = currentTime;
        this._fireComboStep(STATES.JAB1, currentTime);
        break;

      case STATES.JAB1:
        if (this._withinWindow(currentTime)) {
          this._state = STATES.JAB2;
          this._lastInputTime = currentTime;
          this._fireComboStep(STATES.JAB2, currentTime);
        } else {
          this._state = STATES.JAB1;
          this._lastInputTime = currentTime;
          this._fireComboStep(STATES.JAB1, currentTime);
        }
        break;

      case STATES.JAB2:
        if (this._withinWindow(currentTime)) {
          this._state = STATES.UPPERCUT;
          this._lastInputTime = currentTime;
          this._recoveryStartTime = currentTime;
          this._fireComboStep(STATES.UPPERCUT, currentTime);
          this._fireComboComplete(currentTime);
        } else {
          this._state = STATES.JAB1;
          this._lastInputTime = currentTime;
          this._fireComboStep(STATES.JAB1, currentTime);
        }
        break;

      default:
        break;
    }
  }

  /** @param {number} currentTime - Call each frame to check timeout/expiry */
  update(currentTime) {
    switch (this._state) {
      case STATES.JAB1:
      case STATES.JAB2:
        if (!this._withinWindow(currentTime)) {
          this._resetToIdle(currentTime);
        }
        break;

      case STATES.UPPERCUT:
        this._state = STATES.RECOVERY;
        this._recoveryStartTime = currentTime;
        break;

      case STATES.RECOVERY:
        if (currentTime - this._recoveryStartTime >= this._recoveryDuration / this._speedMultiplier) {
          this._resetToIdle(currentTime);
        }
        break;

      default:
        break;
    }
  }

  /** @returns {string} Current combo state */
  getState() {
    return this._state;
  }

  reset() {
    this._state = STATES.IDLE;
    this._lastInputTime = 0;
    this._recoveryStartTime = 0;
  }

  /** @param {Function} callback - Receives (stepName, currentTime) on combo advance */
  onComboStep(callback) {
    this._onComboStep.push(callback);
  }

  /** @param {Function} callback - Receives (currentTime) when full chain executes */
  onComboComplete(callback) {
    this._onComboComplete.push(callback);
  }

  /** @param {Function} callback - Receives (currentTime) when combo times out */
  onComboReset(callback) {
    this._onComboReset.push(callback);
  }

  /** @param {number} multiplier - Speed multiplier (>1 = faster combos) */
  setSpeedMultiplier(multiplier) {
    this._speedMultiplier = multiplier;
  }

  _withinWindow(currentTime) {
    return (currentTime - this._lastInputTime) <= this._comboWindow / this._speedMultiplier;
  }

  _resetToIdle(currentTime) {
    const wasIdle = this._state === STATES.IDLE;
    this._state = STATES.IDLE;
    this._lastInputTime = 0;
    this._recoveryStartTime = 0;
    if (!wasIdle) {
      this._fireComboReset(currentTime);
    }
  }

  _fireComboStep(step, currentTime) {
    for (let i = 0; i < this._onComboStep.length; i++) {
      this._onComboStep[i](step, currentTime);
    }
  }

  _fireComboComplete(currentTime) {
    for (let i = 0; i < this._onComboComplete.length; i++) {
      this._onComboComplete[i](currentTime);
    }
  }

  _fireComboReset(currentTime) {
    for (let i = 0; i < this._onComboReset.length; i++) {
      this._onComboReset[i](currentTime);
    }
  }
}

export { STATES };

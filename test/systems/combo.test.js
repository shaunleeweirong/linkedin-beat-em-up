import ComboSystem, { STATES } from '../../src/systems/ComboSystem';

describe('ComboSystem', () => {
  let combo;
  let t;

  beforeEach(() => {
    combo = new ComboSystem(400);
    t = 0;
  });

  describe('single punch', () => {
    it('transitions from idle to jab1', () => {
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab1');
    });
  });

  describe('double punch within window', () => {
    it('transitions from jab1 to jab2', () => {
      combo.input('punch', t);
      t += 200;
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab2');
    });
  });

  describe('triple punch within window (full combo)', () => {
    it('transitions to uppercut and fires onComboComplete', () => {
      const completeCb = jest.fn();
      combo.onComboComplete(completeCb);

      combo.input('punch', t);
      t += 150;
      combo.input('punch', t);
      t += 150;
      combo.input('punch', t);

      expect(combo.getState()).toBe('uppercut');
      expect(completeCb).toHaveBeenCalledTimes(1);
      expect(completeCb).toHaveBeenCalledWith(t);
    });
  });

  describe('combo timeout', () => {
    it('resets to idle when window expires between punches', () => {
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab1');

      t += 500;
      combo.update(t);
      expect(combo.getState()).toBe('idle');
    });

    it('fires onComboReset callback on timeout', () => {
      const resetCb = jest.fn();
      combo.onComboReset(resetCb);

      combo.input('punch', t);
      t += 500;
      combo.update(t);

      expect(resetCb).toHaveBeenCalledTimes(1);
    });
  });

  describe('non-punch input', () => {
    it('does not advance combo on kick input', () => {
      combo.input('kick', t);
      expect(combo.getState()).toBe('idle');
    });

    it('does not advance combo on arbitrary input', () => {
      combo.input('special', t);
      expect(combo.getState()).toBe('idle');
    });

    it('preserves current combo state when kick is pressed mid-chain', () => {
      combo.input('punch', t);
      t += 100;
      combo.input('kick', t);
      expect(combo.getState()).toBe('jab1');
    });
  });

  describe('reset during chain', () => {
    it('returns to idle immediately', () => {
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab2');

      combo.reset();
      expect(combo.getState()).toBe('idle');
    });

    it('allows starting a new combo after reset', () => {
      combo.input('punch', t);
      combo.reset();
      t += 100;
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab1');
    });
  });

  describe('rapid spam inputs', () => {
    it('advances one step per input, not multiple', () => {
      const stepCb = jest.fn();
      combo.onComboStep(stepCb);

      combo.input('punch', t);
      expect(combo.getState()).toBe('jab1');
      expect(stepCb).toHaveBeenCalledTimes(1);

      t += 50;
      combo.input('punch', t);
      expect(combo.getState()).toBe('jab2');
      expect(stepCb).toHaveBeenCalledTimes(2);

      t += 50;
      combo.input('punch', t);
      expect(combo.getState()).toBe('uppercut');
      expect(stepCb).toHaveBeenCalledTimes(3);
    });
  });

  describe('uppercut → recovery → idle', () => {
    it('transitions through recovery back to idle', () => {
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);
      expect(combo.getState()).toBe('uppercut');

      t += 16;
      combo.update(t);
      expect(combo.getState()).toBe('recovery');

      t += 700;
      combo.update(t);
      expect(combo.getState()).toBe('idle');
    });

    it('ignores punch input during recovery', () => {
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);

      t += 16;
      combo.update(t);
      expect(combo.getState()).toBe('recovery');

      combo.input('punch', t);
      expect(combo.getState()).toBe('recovery');
    });

    it('fires onComboReset after recovery completes', () => {
      const resetCb = jest.fn();
      combo.onComboReset(resetCb);

      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);
      t += 100;
      combo.input('punch', t);

      t += 16;
      combo.update(t);
      t += 700;
      combo.update(t);

      expect(combo.getState()).toBe('idle');
      expect(resetCb).toHaveBeenCalledTimes(1);
    });
  });

  describe('onComboStep callback', () => {
    it('fires with correct step name for each advancement', () => {
      const stepCb = jest.fn();
      combo.onComboStep(stepCb);

      combo.input('punch', 0);
      expect(stepCb).toHaveBeenLastCalledWith('jab1', 0);

      combo.input('punch', 100);
      expect(stepCb).toHaveBeenLastCalledWith('jab2', 100);

      combo.input('punch', 200);
      expect(stepCb).toHaveBeenLastCalledWith('uppercut', 200);
    });
  });

  describe('window boundary edge cases', () => {
    it('advances when input arrives exactly at window boundary', () => {
      combo.input('punch', 0);
      combo.input('punch', 400);
      expect(combo.getState()).toBe('jab2');
    });

    it('resets when input arrives 1ms past window', () => {
      combo.input('punch', 0);
      combo.update(401);
      expect(combo.getState()).toBe('idle');
    });

    it('restarts jab1 when late input arrives via input() instead of update()', () => {
      combo.input('punch', 0);
      combo.input('punch', 500);
      expect(combo.getState()).toBe('jab1');
    });
  });

  describe('custom combo window', () => {
    it('respects shorter combo window', () => {
      const fastCombo = new ComboSystem(100);
      fastCombo.input('punch', 0);
      fastCombo.input('punch', 150);
      expect(fastCombo.getState()).toBe('jab1');
    });

    it('respects longer combo window', () => {
      const slowCombo = new ComboSystem(1000);
      slowCombo.input('punch', 0);
      slowCombo.input('punch', 800);
      expect(slowCombo.getState()).toBe('jab2');
    });
  });

  describe('STATES export', () => {
    it('exports all state constants', () => {
      expect(STATES.IDLE).toBe('idle');
      expect(STATES.JAB1).toBe('jab1');
      expect(STATES.JAB2).toBe('jab2');
      expect(STATES.UPPERCUT).toBe('uppercut');
      expect(STATES.RECOVERY).toBe('recovery');
    });
  });

  describe('speed multiplier', () => {
    it('defaults to 1.0 so base timing is unchanged', () => {
      combo.input('punch', 0);
      combo.input('punch', 350);
      expect(combo.getState()).toBe('jab2');
    });

    it('shortens effective combo window at 2.0x (400/2=200ms)', () => {
      combo.setSpeedMultiplier(2.0);
      combo.input('punch', 0);
      combo.input('punch', 350);
      expect(combo.getState()).toBe('jab1');
    });

    it('shortens recovery duration at 1.5x (600/1.5=400ms)', () => {
      combo.setSpeedMultiplier(1.5);
      combo.input('punch', 0);
      combo.input('punch', 100);
      combo.input('punch', 200);
      expect(combo.getState()).toBe('uppercut');

      combo.update(216);
      expect(combo.getState()).toBe('recovery');

      combo.update(216 + 450);
      expect(combo.getState()).toBe('idle');
    });
  });
});

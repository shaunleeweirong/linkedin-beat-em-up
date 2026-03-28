const DEFAULT_POWER_UP_CONFIG = [
  { name: 'brandAwareness', duration: 15000, speedMultiplier: 1.5 },
  { name: 'engagement', duration: 15000, speedMultiplier: 1.5 }
];

const BOTH_ACTIVE_MULTIPLIER = 2.0;

export default class PowerUpManager {
  constructor(config) {
    const powerUpDefs = config || DEFAULT_POWER_UP_CONFIG;

    this._powerUps = new Map();

    powerUpDefs.forEach(def => {
      this._powerUps.set(def.name, {
        duration: def.duration,
        speedMultiplier: def.speedMultiplier,
        activatedAt: null
      });
    });

    this._onActivateCallbacks = [];
    this._onExpireCallbacks = [];
  }

  collect(type, currentTime) {
    const pu = this._powerUps.get(type);
    if (!pu) return;

    pu.activatedAt = currentTime;

    this._onActivateCallbacks.forEach(cb => cb(type));
  }

  update(currentTime) {
    this._powerUps.forEach((pu, name) => {
      if (pu.activatedAt !== null && currentTime - pu.activatedAt >= pu.duration) {
        pu.activatedAt = null;
        this._onExpireCallbacks.forEach(cb => cb(name));
      }
    });
  }

  isActive(type) {
    const pu = this._powerUps.get(type);
    return pu ? pu.activatedAt !== null : false;
  }

  getAttackSpeedMultiplier() {
    const activeList = [];
    this._powerUps.forEach(pu => {
      if (pu.activatedAt !== null) activeList.push(pu);
    });

    if (activeList.length === 0) return 1.0;
    if (activeList.length >= 2) return BOTH_ACTIVE_MULTIPLIER;
    return activeList[0].speedMultiplier;
  }

  getActivePowerUps() {
    const result = [];
    this._powerUps.forEach((pu, name) => {
      if (pu.activatedAt !== null) result.push(name);
    });
    return result;
  }

  getRemainingTime(type, currentTime) {
    const pu = this._powerUps.get(type);
    if (!pu || pu.activatedAt === null) return 0;

    const remaining = pu.duration - (currentTime - pu.activatedAt);
    return Math.max(0, remaining);
  }

  onActivate(callback) {
    this._onActivateCallbacks.push(callback);
  }

  onExpire(callback) {
    this._onExpireCallbacks.push(callback);
  }
}

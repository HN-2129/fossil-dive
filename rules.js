(() => {
  'use strict';

  const DEFAULTS = Object.freeze({
    draftSize: 6,
    hp: 9,
    suddenHP: 100,
    suddenMaxTurns: 6,
    baseAttack: 1,
    affinityBonus: 2,
    favoredTimeBonus: 1,
    rushBonus: 1,
    gaugeStart: 1,
    gaugeMax: 2,
    gaugeCost: 2,
    normalGain: 1,
    extinctionChance: 0.5,
    extinctionDamage: 2,
    extinctionShiftReduction: 1,
    maxTurns: 40
  });

  function make(overrides = {}) {
    const rules = {...DEFAULTS, ...overrides};
    if (Object.hasOwn(overrides,'shortRangeBonus') && !Object.hasOwn(overrides,'favoredTimeBonus')) delete rules.favoredTimeBonus;
    for (const key of Object.keys(rules)) {
      if (!Object.hasOwn(DEFAULTS, key) && key !== 'shortRangeBonus') throw new RangeError('未知の対戦設定 ' + key);
      if (key === 'extinctionChance') {
        if (!Number.isFinite(rules[key]) || rules[key] < 0 || rules[key] > 1) throw new RangeError(key);
      } else if (!Number.isSafeInteger(rules[key]) || rules[key] < 0) {
        throw new RangeError(key);
      }
    }
    if (rules.hp < 1 || rules.suddenHP < 1 || rules.suddenMaxTurns < 1 || rules.maxTurns < 1 || rules.draftSize < 3 || rules.gaugeCost < 1 ||
        rules.gaugeCost > rules.gaugeMax || rules.gaugeStart > rules.gaugeMax) {
      throw new RangeError('対戦設定の範囲を確認してください。');
    }
    return Object.freeze(rules);
  }

  window.BrawlRules = Object.freeze({DEFAULTS, make});
})();

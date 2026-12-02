(() => {
  'use strict';

  const SIDES = [0, 1];
  const STANCES = ['normal', 'rush', 'guard'];
  const PERIOD_ORDER = ['hadean', 'archean', 'proterozoic', 'cambrian', 'ordovician',
    'silurian', 'devonian', 'carboniferous', 'permian', 'triassic', 'jurassic',
    'cretaceous', 'paleogene', 'neogene', 'quaternary'];
  // The threshold is the first position on the younger side. The two Devonian
  // phases have distinct positions but share one period for card matching.
  const BIG_FIVE = [['OS', 5], ['FF', 6.5], ['PT', 9], ['TJ', 10], ['KPg', 12]];
  const fieldCache = new Map();
  const matchCache = new Map();

  function fieldInfo(key) {
    if (fieldCache.has(key)) return fieldCache.get(key);
    const [phase, habitat, ...extra] = typeof key === 'string' ? key.split(':') : [];
    const period = phase === 'devonian-post' ? 'devonian' : phase;
    const roster = window.BrawlRoster;
    if (!Object.hasOwn(roster.periods, period) || !roster.environments.includes(habitat) || extra.length) {
      throw new RangeError('未知の地層です。');
    }
    const index = PERIOD_ORDER.indexOf(period);
    const info = Object.freeze({period, phase, habitat, eraKey: roster.periods[period].eraKey,
      index, position: index + (phase === 'devonian-post' ? .5 : 0)});
    fieldCache.set(key, info);
    return info;
  }

  function match(id, field) {
    let cached = matchCache.get(id);
    if (!cached) { cached = new Map(); matchCache.set(id, cached); }
    if (!cached.has(field)) {
      const c = window.BrawlRoster.cards[id], f = fieldInfo(field);
      cached.set(field, Object.freeze({
        era: c.livedEras.includes(f.eraKey),
        period: c.periods.includes(f.period),
        environment: c.environments.includes(f.habitat)
      }));
    }
    return cached.get(field);
  }

  function isShortRange(id) {
    // Legacy bonus for saved matches played under the original eleven-card rule.
    return window.BrawlStudy.narrowPeriodIds.includes(id);
  }

  function timeBonusFor(id, rules = window.BrawlRules.DEFAULTS) {
    if (rules.favoredTimeBonus === undefined) return isShortRange(id) ? rules.shortRangeBonus || 0 : 0;
    const count = window.BrawlRoster.cards[id].periods.length;
    return count > 0 && count <= 2 ? rules.favoredTimeBonus : 0;
  }

  function affinity(id, field, rules = window.BrawlRules.DEFAULTS) {
    const m = match(id, field);
    const unknown = window.BrawlRoster.cards[id].periods.length === 0;
    let reason = null;
    if (m.period) reason = 'period';
    else if (m.era && m.environment) reason = 'era-environment';
    else if (unknown && m.environment) reason = 'environment';
    // Saved matches carry their original rules, including those before this bonus.
    const timeBonus = m.period ? timeBonusFor(id,rules) : 0;
    const bonus = reason === null ? 0 : rules.affinityBonus + timeBonus;
    return {...m, bonus, timeBonus, reason};
  }

  function homeField(id, fromKey) {
    const target = window.BrawlRoster.cards[id].shiftTarget;
    const phase = target.periodKey ?? fieldInfo(fromKey).phase;
    return phase + ':' + target.habitat;
  }

  function boundary(fromKey, toKey) {
    const from = fieldInfo(fromKey), to = fieldInfo(toKey);
    const low = Math.min(from.position, to.position), high = Math.max(from.position, to.position);
    const events = BIG_FIVE.filter(([, start]) => low < start && start <= high).map(([id]) => id);
    if (to.position < from.position) events.reverse();
    return {events, distance: Math.abs(from.index - to.index)};
  }

  function create({teams, field, difficulties = ['easy', 'easy'], seed = 0, rules: overrides = {}, suddenRound = 0}) {
    if (!Number.isSafeInteger(suddenRound) || suddenRound < 0) throw new RangeError('サドンデスの回数');
    const teamSize = suddenRound ? 1 : 3;
    const cards = window.BrawlRoster.cards;
    let r = window.BrawlRules.make(overrides);
    if (suddenRound) r = Object.freeze({...r, hp: r.suddenHP});
    const validTeam = team => Array.isArray(team) && team.length === teamSize &&
      new Set(team).size === teamSize && [...team].every(id => typeof id === 'string' && Object.hasOwn(cards, id));
    if (!Array.isArray(teams) || teams.length !== 2 || !SIDES.every(side => validTeam(teams[side]))) {
      throw new RangeError('各チームに' + teamSize + '種類の生物を選んでください。');
    }
    if (!Array.isArray(difficulties) || difficulties.length !== 2 ||
        !difficulties.every(value => value === 'easy' || value === 'hard')) throw new RangeError('難易度');
    if (!Number.isSafeInteger(seed)) throw new TypeError('シード');
    fieldInfo(field);
    const maxHP = teams.map(team => team.map(() => r.hp));
    const initialGauge = suddenRound ? r.gaugeMax : r.gaugeStart;
    return {version: 5, suddenRound, teams: teams.map(team => [...team]), maxHP, hp: maxHP.map(row => [...row]),
      active: [0, 0], revealed: teams.map(team => team.map((_, i) => i === 0)), turn: 1, currentField: field, difficulties: [...difficulties],
      gauge: [initialGauge, initialGauge], rules: r, winner: null, last: null, log: [], rng: seed >>> 0};
  }

  function gaugeFor(state, side) {
    if (!state.suddenRound) return state.gauge[side];
    if (state.turn === 1 && !state.last) return state.rules.gaugeMax;
    return Math.max(1, state.gauge[side]);
  }

  function canShift(state, side, slot) {
    return state.winner === null && SIDES.includes(side) && Number.isInteger(slot) &&
      state.hp[side][slot] > 0 && gaugeFor(state, side) >= state.rules.gaugeCost &&
      homeField(state.teams[side][slot], state.currentField) !== state.currentField;
  }

  function revealedSlots(state, side) {
    if (state.revealed?.[side]) return [...state.revealed[side]];
    // Older saves have no reveal list. Only restore appearances supported by the saved state.
    const seen = state.teams[side].map((_, i) => i === 0 || i === state.active[side] ||
      (Number.isFinite(state.hp[side][i]) && state.hp[side][i] < state.maxHP[side][i]));
    for (const entry of [...(state.log || []), state.last]) {
      if (!entry) continue;
      seen[entry.contestants[side]] = true;
      seen[entry.afterActive[side]] = true;
    }
    return seen;
  }

  function isLegal(state, side, a) {
    return state.winner === null && SIDES.includes(side) && a !== null && typeof a === 'object' &&
      Number.isInteger(a.slot) && state.hp[side][a.slot] > 0 && STANCES.includes(a.stance) &&
      !(a.stance === 'guard' && (a.shift || state.last?.actions[side].stance === 'guard')) &&
      typeof a.shift === 'boolean' && (!a.shift || canShift(state, side, a.slot)) &&
      Object.keys(a).every(k => k === 'slot' || k === 'stance' || k === 'shift');
  }

  function legal(state, side) {
    if (state.winner !== null || !SIDES.includes(side)) return [];
    const choices = [];
    for (const [slot, id] of state.teams[side].entries()) {
      if (!id || state.hp[side][slot] <= 0) continue;
      const shift = canShift(state, side, slot);
      for (const stance of STANCES) {
        if (stance === 'guard' && state.last?.actions[side].stance === 'guard') continue;
        choices.push({slot, stance, shift: false});
        if (shift && stance !== 'guard') choices.push({slot, stance, shift: true});
      }
    }
    return choices;
  }

  function attackPower(state, side, slot, field = state.currentField, stance = 'normal') {
    if (stance === 'guard') return 0;
    const r = state.rules, fit = affinity(state.teams[side][slot], field, r);
    const hit = r.baseAttack + fit.bonus + Number(stance === 'rush') * r.rushBonus;
    return slot === state.active[side] ? hit : Math.ceil(hit / 2);
  }

  function damagePacket(amount, stance) {
    return stance === 'guard' ? Math.min(1, amount) : amount;
  }

  function gaugeAfterAction(before, action, bothShift, rules, suddenRound) {
    if (bothShift) return 1;
    const spent = action.shift ? rules.gaugeCost : 0;
    const gained = action.stance === 'guard' ? 1 : action.stance === 'normal' ? rules.normalGain : 0;
    return Math.max(suddenRound ? 1 : 0, Math.min(rules.gaugeMax, before - spent + gained));
  }

  function opening(state, actions) {
    const contestants = actions.map(a => a.slot);
    const declarations = SIDES.filter(s => actions[s].shift);
    const normals = state.suddenRound && declarations.length === 2 ? declarations.filter(s => actions[s].stance === 'normal') : [];
    const prioritySide = normals.length === 1 ? normals[0] : null;
    const changedSide = declarations.length === 1 ? declarations[0] : prioritySide;
    const collision = declarations.length === 2 && changedSide === null;
    const shifts = declarations.map(side => ({
      side, field: homeField(state.teams[side][contestants[side]], state.currentField), applied: side === changedSide
    }));
    const field = shifts.find(shift => shift.applied)?.field ?? state.currentField;
    const boundaries = field === state.currentField ? [] : boundary(state.currentField, field).events;
    const shockChance = boundaries.length ? (state.suddenRound ? 1 : state.rules.extinctionChance) : 0;
    const power = SIDES.map(s => attackPower(state, s, contestants[s], field, actions[s].stance));
    const attackDamage = SIDES.map(s => damagePacket(power[1 - s], actions[s].stance));
    const gauge = SIDES.map(s => gaugeAfterAction(gaugeFor(state,s),actions[s],declarations.length===2,state.rules,state.suddenRound));
    return {contestants, swapped: contestants.map((n, s) => n !== state.active[s]), shifts,
      field, collision, prioritySide, changedSide, boundaries, shockChance, power, attackDamage, gauge};
  }

  function remaining(hp) { return hp.reduce((total, n) => total + n, 0); }
  function turnLimit(state) {
    return state.suddenRound ? Math.min(state.rules.maxTurns,state.rules.suddenMaxTurns ?? window.BrawlRules.DEFAULTS.suddenMaxTurns) : state.rules.maxTurns;
  }

  function needsSudden(state) {
    return state?.winner === 'draw' && !state.suddenRound;
  }

  function damageScore(state, side, hp=state.hp) {
    const opponent=1-side;
    return state.maxHP[opponent][0]-hp[opponent][0];
  }

  function ageDistance(id, field) {
    const periods = window.BrawlRoster.cards[id].periods;
    if (!periods.length) return null;
    const position = fieldInfo(field).index;
    return Math.min(...periods.map(period => Math.abs(position - PERIOD_ORDER.indexOf(period))));
  }

  function outcome(state, actions, round, extinction) {
    const hp = state.hp.map(team => [...team]);
    const active = [...round.contestants], defeated = [false, false];
    const extinctionDamage = [0, 0];
    if (extinction && state.rules.extinctionDamage > 0) {
      const reduction = state.rules.extinctionShiftReduction ?? window.BrawlRules.DEFAULTS.extinctionShiftReduction;
      for (const s of SIDES) {
        const amount = s === round.changedSide ? Math.max(1, state.rules.extinctionDamage - reduction) : state.rules.extinctionDamage;
        extinctionDamage[s] = damagePacket(amount, actions[s].stance);
      }
    }
    const damage = SIDES.map(s => Math.min(hp[s][active[s]], round.attackDamage[s] + extinctionDamage[s]));
    for (const s of SIDES) {
      hp[s][active[s]] -= damage[s];
      if (hp[s][active[s]] === 0) {
        defeated[s] = true;
        const survivor = hp[s].findIndex(n => n > 0);
        if (survivor !== -1) active[s] = survivor;
      }
    }
    const totals = hp.map(remaining);
    let winner = null, decision = null;
    if (totals.includes(0) || state.turn >= turnLimit(state)) {
      const scores = state.suddenRound ? SIDES.map(s=>damageScore(state,s,hp)) : totals;
      winner = scores[0] === scores[1] ? 'draw' : scores[0] > scores[1] ? 0 : 1;
    }
    if (state.suddenRound && winner !== null) {
      decision = 'damage';
      if (winner === 'draw') {
        const [first, second] = SIDES.map(s => ageDistance(state.teams[s][0], round.field));
        if (first === null || second === null) decision = 'unknownAge';
        else if (first === second) decision = 'equalAge';
        else {
          winner = first < second ? 0 : 1;
          decision = 'closestAge';
        }
      }
    }
    return {hp, active, defeated, extinctionDamage, damage, winner, decision};
  }

  // Both sides finish the entire turn. Replacing a knocked-out fighter never
  // transfers damage to a reserve or charges the next turn's voluntary switch.
  function resolve(state, actions, {history = true} = {}) {
    if (!Array.isArray(actions) || actions.length !== 2 || !SIDES.every(s => isLegal(state, s, actions[s]))) {
      throw new RangeError('このターンに選べない行動です。');
    }
    if (!Number.isInteger(state.rng)) throw new Error('この対戦の乱数状態がありません。');
    const round = opening(state, actions);
    let rng = state.rng, extinction = round.shockChance === 1;
    if (!state.suddenRound && round.boundaries.length) {
      // A single shared draw even if both fighters guard or several boundaries are crossed.
      rng = (rng + 0x6d2b79f5) >>> 0;
      let bits = Math.imul(rng ^ (rng >>> 15), rng | 1);
      bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
      extinction = ((bits ^ (bits >>> 14)) >>> 0) / 4294967296 < round.shockChance;
    }
    const end = outcome(state, actions, round, extinction);
    // Keep a lottery neutral in CPU forecasts and resolve it once for both players.
    if (state.suddenRound && end.winner === 'draw') end.winner = rng >>> 31;
    const event = {turn: state.turn, actions: actions.map(a => ({...a})), contestants: round.contestants,
      swapped: round.swapped, shifts: round.shifts, fieldBefore: state.currentField, field: round.field,
      collision: round.collision, prioritySide: round.prioritySide, boundaries: round.boundaries, extinction, extinctionDamage: end.extinctionDamage,
      power: round.power, attackDamage: round.attackDamage, damage: end.damage, defeated: end.defeated,
      afterActive: [...end.active], winner: end.winner};
    if(end.decision)event.decision=end.decision;
    const revealed = SIDES.map(side => {
      const seen = revealedSlots(state, side);
      seen[round.contestants[side]] = true;
      seen[end.active[side]] = true;
      return seen;
    });
    Object.assign(event,{hpAfter:end.hp,gaugeAfter:round.gauge,revealedAfter:revealed});
    return {...state, hp: end.hp, active: end.active, revealed, currentField: round.field, gauge: round.gauge,
      winner: end.winner, turn: state.turn + Number(end.winner === null), rng, last: event,
      log: history ? [...state.log, event] : []};
  }

  // Estimate actions from public information. Neither AI reads the other player's
  // locked command or the private future extinction roll.
  function potential(teams, active, hp, field, side, rules) {
    const id = teams[side][active[side]];
    return (id ? affinity(id, field, rules).bonus : 0) +
      .12 * Math.min(6, hp[side][active[side]]);
  }

  function valuation(state, side, round, end) {
    if (end.winner === 'draw') return 0;
    if (end.winner !== null) return end.winner === side ? 140 : -140;
    function sideValue(s) {
      return remaining(end.hp[s]) + end.hp[s].filter(n => n > 0).length * 1.4 + round.gauge[s] * .45 +
        potential(state.teams, end.active, end.hp, round.field, s, state.rules) * 1.25;
    }
    return sideValue(side) - sideValue(1 - side);
  }

  function tendency(state, side, move) {
    const slot = move.slot, id = state.teams[side][slot], current = state.currentField;
    const target = move.shift ? homeField(id, current) : current;
    let weight = slot === state.active[side] ? 6 : 1.25;
    if (move.shift) weight *= target !== current &&
      attackPower(state, side, slot, target) > attackPower(state, side, slot, current) ? .9 : .16;
    if (move.stance === 'guard') weight *= state.last?.actions[side].stance === 'guard' ? .25 : .45;
    if (move.stance === 'normal' && gaugeFor(state, side) < state.rules.gaugeCost) weight *= 1.5;
    return weight;
  }

  function cpuView(state, side) {
    const enemy = 1 - side, seen = revealedSlots(state, enemy);
    const teams = [...state.teams], hp = [...state.hp];
    teams[enemy] = state.teams[enemy].map((id, i) => seen[i] ? id : null);
    hp[enemy] = state.hp[enemy].map((n, i) => seen[i] ? n : state.maxHP[enemy][i]);
    return {...state, teams, hp};
  }

  function fraction(n) {
    const mixed = Math.imul(n + 1, 0x9e3779b1);
    return (Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b) >>> 0) / 4294967296;
  }

  function practiceMove(state, side) {
    if (state.winner !== null) return null;
    const team = state.teams[side], field = state.currentField;
    const bonus = (slot, key) => affinity(team[slot], key, state.rules).bonus;
    const active = state.active[side];
    let salt = Math.imul(state.turn, 239) + active;
    for (const ch of field + team.join(',')) salt = Math.imul(salt ^ ch.charCodeAt(0), 16777619);

    let slot = active;
    if (bonus(active, field) === 0 && fraction(salt) < .25) {
      const reserve = team.findIndex((id, i) => i !== active && state.hp[side][i] > 0 && bonus(i, field) > 0);
      if (reserve >= 0) slot = reserve;
    }
    const shift = slot === active && canShift(state, side, slot) && fraction(salt + 1) < .35 &&
      bonus(slot, homeField(team[slot], field)) > bonus(slot, field);
    const canGuard = !shift && state.last?.actions[side].stance !== 'guard' && state.hp[side][slot] * 2 <= state.maxHP[side][slot];
    if (canGuard && fraction(salt + 2) < .16) return {slot, stance:'guard', shift};
    const preferNormal = shift || gaugeFor(state, side) < state.rules.gaugeCost;
    const stance = fraction(salt + 3) < (preferNormal ? .72 : .40) ? 'normal' : 'rush';
    return {slot, stance, shift};
  }

  function cpu(fullState, side, difficulty = fullState.difficulties[side]) {
    if (difficulty === 'easy') return practiceMove(fullState, side);
    const state = cpuView(fullState, side);
    const ours = legal(state, side);
    if (!ours.length) return null;
    const enemy = 1 - side;
    const theirs = legal(state, enemy).map(move => ({move, weight: tendency(state, enemy, move)}));
    let publicSalt = state.turn * 239 + side * 19 + gaugeFor(state, side) * 7;
    for (const row of state.hp) for (const n of row) publicSalt = Math.imul(publicSalt ^ n, 16777619);
    const rival = state.teams[enemy][state.active[enemy]];
    for (const ch of state.currentField + rival + state.teams[side].join(',')) {
      publicSalt = Math.imul(publicSalt ^ ch.charCodeAt(0), 16777619);
    }
    // When both gauges are full, often keep ours for a later turn instead of
    // canceling the player's chance to demonstrate a fossil's home field.
    const contested = gaugeFor(state, enemy) >= state.rules.gaugeCost;
    const considerShift = !contested || fraction(publicSalt) < .40;
    const bonus = (id, field) => affinity(id, field, state.rules).bonus;
    const worthwhile = new Set();
    if (!state.suddenRound && considerShift) {
      for (const slot of state.teams[side].keys()) {
        if (!canShift(state, side, slot)) continue;
        const id = state.teams[side][slot], home = homeField(id, state.currentField);
        const gain = bonus(id, home) - bonus(id, state.currentField);
        const rivalGain = bonus(rival, home) - bonus(rival, state.currentField);
        if (gain > 0 && gain > rivalGain) worthwhile.add(slot);
      }
    }
    let best = null, bestScore = -Infinity;
    for (const [index, move] of ours.entries()) {
      if (move.shift && !state.suddenRound && !worthwhile.has(move.slot)) continue;
      let sum = 0, mass = 0, worst = Infinity;
      for (const foe of theirs) {
        const pair = side === 0 ? [move, foe.move] : [foe.move, move];
        const round = opening(state, pair);
        const safe = valuation(state, side, round, outcome(state, pair, round, false));
        const risk = round.shockChance;
        const score = risk ? (1 - risk) * safe + risk * valuation(state, side, round, outcome(state, pair, round, true)) : safe;
        sum += score * foe.weight; mass += foe.weight; worst = Math.min(worst, score);
      }
      const bias = (fraction(publicSalt + index + 1) - .5) * .12;
      const score = .8 * sum / mass + .2 * worst + bias;
      if (score > bestScore) { bestScore = score; best = move; }
    }
    return best;
  }

  window.BrawlDuel = Object.freeze({create, resolve, turnLimit, needsSudden, damageScore, isLegal, legal, cpu, gaugeFor, gaugeAfterAction, canShift, revealedSlots,
    homeField, match, isShortRange, timeBonusFor, affinity, boundary, attackPower, damagePacket});
})();

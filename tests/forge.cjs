'use strict';
// Run with node tests/forge.cjs. Exercise the actual rules, without a DOM or persistent saves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let percentile = 0, draws = 0;
const game = vm.createContext({
  s: null,
  sample: () => { draws++; return (percentile + 0.5) / 100; },
});
for (const file of ['pixel.js', 'world.js', 'rules.js', 'walk.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), game, { filename: file });
}
const { forgeSteps, forgeLevel, enhanceItem, item, current, maxHP, gear, ac, atk, ability, rest } = vm.runInContext(
  'Math.random = sample; ({forgeSteps, forgeLevel, enhanceItem, item, current, maxHP, gear, ac, atk, ability, rest})',
  game,
);
const copy = (v) => JSON.parse(JSON.stringify(v));
const reload = () => (game.s = game.restore(copy(game.s)));
const results = ['success', 'keep', 'down', 'break'];
assert.equal(forgeSteps.length, 6);
assert.deepEqual(copy(forgeSteps[0].odds), [90, 9, 0, 1]);
assert.deepEqual(copy(forgeSteps[5].odds), [28, 32, 29, 11]);

function start() {
  const s = game.s = game.createGame([{ hero: 'mage' }, { hero: 'warrior' }]);
  s.x = 210;
  s.active = 1;
  game.story('shopgran');
  s.gold = 100000;
  s.bag = Array.from({ length: 13 }, (_, i) => item(i % 4, i % 5, '장비 ' + i));
  for (const h of s.party) h.gear = [0, 1, 2, 3].map((slot) => item(slot, slot));
  rest();
  return s;
}
function reject(key) {
  const before = copy(game.s);
  draws = 0;
  assert.equal(enhanceItem(key), false, 'accepted invalid request ' + key);
  assert.equal(draws, 0, 'a rejected request consumed a roll');
  assert.deepEqual(copy(game.s), before, 'a rejected request changed the save');
}
function attempt(key, roll, expected) {
  const { s } = game, index = Number(key.slice(1));
  const target = key[0] === 'e' ? current().gear : s.bag;
  const it = target[index], original = copy(it), before = forgeLevel(it);
  const gold = s.gold, cost = forgeSteps[before].cost;
  percentile = roll;
  draws = 0;
  assert.equal(enhanceItem(key), true);
  assert.equal(draws, 1);
  assert.equal(s.gold, gold - cost);
  assert.equal(s.forge.key, key);
  assert.equal(s.forge.cost, cost);
  assert.equal(s.forge.outcome, expected, key + ' level ' + before + ', roll ' + roll);
  assert.notEqual(s.forge.before, it);
  assert.deepEqual(copy(s.forge.before), original);
}

// Enumerate every integer bucket, including each transition and zero-length
// interval. Check bag removal in the middle of the list as well as slot loss.
let checked = 0;
for (const [level, { cost, odds }] of forgeSteps.entries()) {
  assert.ok(Number.isSafeInteger(cost) && cost > 0);
  assert.equal(odds.length, 4);
  assert.ok(odds.every((n) => Number.isInteger(n) && n >= 0));
  const expected = results.flatMap((name, i) => Array(odds[i]).fill(name));
  assert.equal(expected.length, 100);
  for (const key of ['b0', 'b11', 'e0', 'e1', 'e2', 'e3']) {
    const equipped = key[0] === 'e', index = Number(key.slice(1));
    for (const [roll, outcome] of expected.entries()) {
      const s = start(), hero = current();
      const target = equipped ? hero.gear : s.bag;
      target[index].plus = level;
      rest();
      const hp = hero.hp;
      const bag = copy(s.bag), slots = copy(hero.gear), untouched = copy(s.party[0]);
      const model = equipped ? slots : bag;
      attempt(key, roll, outcome);
      if (outcome === 'break') {
        if (equipped) model[index] = null;
        else model.splice(index, 1);
      } else {
        model[index].plus = level + (outcome === 'success' ? 1 : outcome === 'down' ? -1 : 0);
        assert.equal(forgeLevel(target[index]), model[index].plus);
      }
      const normal = (arr) => copy(arr).map((it) => it && { ...it, plus: it.plus || 0 });
      assert.deepEqual(normal(s.bag), normal(bag));
      assert.deepEqual(normal(hero.gear), normal(slots));
      assert.deepEqual(copy(s.party[0]), untouched);
      for (const [i, it] of slots.entries()) assert.equal(gear(hero, i), it ? it.rank + 1 + (it.plus || 0) : 0);
      assert.equal(hero.hp, Math.min(hp, maxHP(hero)), 'stale HP after ' + key + ' ' + outcome);
      checked++;
    }
  }
}

start();
for (const key of [null, undefined, 0, '', 'b', 'b-1', 'b00', 'b0x', 'b0.5', 'b13', 'e4', 'x0']) reject(key);
current().gear[2] = null;
reject('e2');
for (const plus of [-1, 0.5, '1', 7]) {
  start().bag[0].plus = plus;
  reject('b0');
}
for (const changes of [{ node: 'shopcelin' }, { phase: 'walk' }, { gold: forgeSteps[0].cost - 1 }]) {
  Object.assign(start(), changes);
  reject('b0');
}
start().gold = forgeSteps[0].cost;
attempt('b0', 0, 'success');
assert.equal(game.s.gold, 0);
game.s.gold = 100000;
reject('b0');
reject('e0');
const pending = copy(game.s);
reload();
assert.equal(game.s.gold, pending.gold);
assert.deepEqual(copy(game.s.bag), pending.bag);
if (game.s.forge) reject('b0');

// A pre-forge v3 save has no enhancement fields. Advance an equipped item
// through all six levels, then verify the cap and the actual combat bonuses.
const legacy = start();
delete legacy.forge;
for (const it of [...legacy.bag, ...current().gear]) delete it.plus;
reload();
assert.equal(forgeLevel(game.s.bag[0]), 0);
assert.equal(forgeLevel(current().gear[0]), 0);
const hero = current();
const baseline = [ac(hero), atk(hero), ability(hero, 0), maxHP(hero)];
function damageBonus() {
  game.fight('wolf');
  game.s.active = 1;
  game.battleAction('attack');
  assert.equal(game.recordRoll([20]), true);
  game.resolveRoll();
  assert.equal(game.s.roll.job, 'damage');
  const damage = game.s.roll.bonus;
  game.clearBattle();
  game.s.active = 1;
  game.story('shopgran');
  return damage;
}
const baseDamage = damageBonus();
for (const key of ['e0', 'e1', 'e2', 'e3', 'b0']) {
  const steps = key === 'e0' || key === 'b0' ? 6 : 1;
  for (let i = 0; i < steps; i++) {
    attempt(key, 0, 'success');
    game.s.forge = null; // Simulate acknowledging the result before the next request.
  }
  if (steps === 6) reject(key);
}
reload();
const h = current();
assert.equal(forgeLevel(game.s.bag[0]), 6);
assert.equal(ac(h), baseline[0] + 1);
assert.equal(atk(h), baseline[1] + 1);
assert.equal(ability(h, 0), baseline[2] + 1);
assert.equal(maxHP(h), baseline[3] + 4);
assert.equal(damageBonus(), baseDamage + 6);
console.log('PASS forge:', checked, 'rolls across bag and equipped slots, costs, guards, saves and combat');

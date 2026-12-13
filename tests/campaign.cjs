'use strict';
// Run with node tests/campaign.cjs. No DOM, network, npm packages or real saves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const game = vm.createContext({ s: null });
for (const filename of ['pixel.js', 'world.js', 'rules.js', 'walk.js']) {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', filename), 'utf8');
  vm.runInContext(source, game, { filename });
}
const { classes, enemies, allTasks, current, maxHP } = vm.runInContext(
  'Math.random=seed(1463); ({classes,enemies,allTasks,current,maxHP})',
  game,
);
const heroes = Object.keys(classes);
const orders = ['012', '021', '102', '120', '201', '210'];
const fights = new Set();
const campaign = { runs: 0, rolls: 0, wins: 0 };
let passes = true;

function start(size, first = 0) {
  game.s = game.createGame(Array.from({ length: size }, (_, i) => ({ hero: heroes[(i + first) % 4] })));
  assert.equal(game.s.party.length, size);
  for (const h of game.s.party) assert.equal(h.hp, maxHP(h));
}
function reload() {
  const data = JSON.parse(JSON.stringify(game.s));
  game.s = game.restore(data);
  assert.ok(game.s && game.s.open.includes(game.s.area));
}
function scene(id) {
  assert.equal(game.s.phase, 'story', id);
  assert.equal(game.s.node, id);
  const view = game.sceneData();
  assert.notEqual(view.title, '숨 고르기', 'missing story ' + id);
  assert.ok(view.choices.length > 0, 'no choices ' + id);
  return view;
}
function choose(id, choice = 0) {
  const options = scene(id).choices;
  const selected = typeof choice === 'number' ? options[choice] : options.find((c) => c[2] === choice);
  assert.ok(selected && !selected[3], 'unavailable choice ' + id + ' / ' + choice);
  game.outcome(selected[2]);
}
function visit(id) {
  const { s } = game;
  assert.equal(s.phase, 'walk', id);
  const point = game.moveInfo().allowed.find((p) => p[1] === id);
  assert.ok(point, 'missing or blocked ' + id + ' in ' + s.area);
  for (let n = 0; game.moveInfo().near?.[1] !== id; n++) {
    assert.ok(n < 12, 'movement stalled approaching ' + id);
    const step = game.moveInfo()[point[0] > s.x ? 'next' : 'prev'];
    assert.ok(step, 'no path to ' + id);
    s.x = step[0];
  }
  game.pointAction(id);
}
function roll(high) {
  const { s } = game,
    d = s.roll;
  assert.equal(s.phase, 'roll');
  assert.ok(d.dice.length);
  const values = d.dice.map((n) => (high ? n : 1));
  assert.equal(game.recordRoll(d.dice.map((n) => n + 1)), false);
  assert.equal(game.recordRoll(values), true);
  assert.equal(game.recordRoll(values), false, 'roll accepted twice');
  campaign.rolls++;
  game.resolveRoll();
  return d;
}
function check(success = passes) {
  assert.equal(game.s.roll?.job, 'check');
  const d = roll(success);
  assert.equal(d.pass, success, d.title);
  if (!success) assert.equal(d.retry, game.s.luck > 0);
}
function encounter(id, choice = 0) {
  visit(id);
  choose(id, choice);
  if (game.s.roll?.job === 'check') check();
}
// Use real attack and damage rolls. A doomed attempt rolls low for the
// party and high for enemies, allowing deterministic tests of both exits.
function fight(id, win = true) {
  const { s } = game;
  assert.equal(s.battle?.id, id);
  fights.add(id);
  const b = s.battle,
    tier = ['dragon', 'cultist'].includes(id) ? 0 : s.relics.length;
  const hp = enemies[id][1] * [0.5, 1, 1.35, 1.7][s.party.length - 1] * (1 + 0.2 * tier);
  assert.equal(b.max, Math.round(hp * (id === 'troll' && s.flags.night ? 1.2 : 1)));
  const gold = s.gold;
  for (let limit = 0; s.battle; limit++) {
    assert.ok(limit < 320, 'stalled in ' + id + ' at ' + s.phase + ' / ' + s.roll?.job);
    assert.ok(current().hp > 0, 'unconscious actor');
    if (s.phase === 'battle') {
      const h = current();
      game.battleAction(win && h.sp && h.hero !== 'cleric' ? 'special' : 'attack');
    } else {
      const d = s.roll;
      if (id === 'dragon' && d?.job === 'damage') assert.deepEqual(Array.from(d.dice.slice(-2)), [6, 6]);
      roll(['foe', 'hurt', 'area'].includes(d?.job) ? !win : win);
    }
  }
  if (!win) {
    scene('defeat');
    return;
  }
  campaign.wins++;
  assert.equal(s.phase, 'walk');
  assert.ok(s.chest && !game.moveInfo().near);
  const bag = s.bag.length;
  game.pointAction('spoils');
  assert.equal(s.gold, gold, 'distant chest must stay closed');
  assert.equal(s.bag.length, bag);
  const before = game.s;
  if (campaign.wins === 1) {
    reload();
    assert.deepEqual(JSON.stringify(game.s.chest), JSON.stringify(before.chest));
  }
  visit('spoils');
  if (game.s !== before) {
    Object.assign(before, game.s);
    game.s = before;
  }
  assert.equal(s.chest, null);
  assert.equal(s.bag.length, bag + 1);
  game.pointAction('spoils');
  assert.equal(s.bag.length, bag + 1, 'loot must not duplicate');
  if (id === 'dragon') {
    scene('dawn');
    assert.equal(s.flags.won, true);
    assert.equal(s.gold - gold, 142);
  } else {
    assert.ok(s.gold > gold);
    choose('victory');
  }
}
function bounty(id) {
  visit('!' + id);
  choose('bounty' + id);
  fight(id);
  assert.ok(game.s.requests.includes(id), 'no credit for ' + id);
}
function bog() {
  encounter('boards');
  if (!passes) fight('leech');
  visit('herbs');
  encounter('ghost');
  if (!passes) fight('wraith');
  visit('>roots');
  bounty('queen');
  encounter('witch', campaign.runs % 2 === 0 ? 3 : passes ? 1 : 0);
  choose('stone');
  check();
  choose('guardian');
  fight('guardian');
  choose('shield');
}
function mine() {
  encounter('miner');
  encounter('bats');
  if (!passes) fight('bat');
  visit('hammer');
  encounter('torin', campaign.runs % 2);
  visit('>warren');
  encounter('bron');
  bounty('master');
  visit('tunnels');
  // Search both empty tunnels first, regardless of the actual hideout.
  for (let off = 1; off <= 3; off++) {
    const i = (game.s.hideout + off) % 3;
    choose('tunnels', 'hunt:' + i);
    fight(['scout', 'guard', 'nest'][i]);
    reload();
    if (off < 3) {
      assert.ok(game.s.tunnels.includes(i));
      choose('clue');
    }
  }
  choose('found');
  fight('grak');
  assert.ok(game.s.flags.tooth && game.marked('tunnels'));
  encounter('forge');
}
function woods(night) {
  encounter('logger');
  encounter('watch');
  if (passes) choose('oil');
  encounter('ambush', +night);
  assert.equal(game.s.area, night ? 'eyewood_n' : 'trollcave');
  if (night) {
    encounter('snare');
    encounter('pitch');
    encounter('helpers');
    encounter('hungry');
    assert.equal(game.s.battle.opening, passes ? 32 : 13);
    assert.equal(game.s.battle.bonus, 5);
  } else {
    encounter('bones');
    encounter('treasure');
    assert.equal(game.s.noise, passes ? 0 : 2);
    encounter('sleep');
    assert.equal(game.s.battle.opening, passes ? 15 : 0);
  }
  fight('troll');
  choose('eye');
}
function run(order, size, night, success, hideout) {
  passes = success;
  start(size, (orders.indexOf(order) + hideout) % 4);
  game.s.hideout = hideout;
  choose('intro');
  check();
  choose(passes ? 'weak' : 'rumor');
  visit('>forest');
  encounter('trap', +night);
  visit('ring');
  encounter('wolves');
  if (!passes) fight('wolf');
  bounty('king');
  visit('>fork');
  for (const digit of order) {
    const i = +digit;
    visit('routes');
    assert.ok(!scene('routes').choices.some((c) => c[2] === 'go:hill'));
    assert.ok(!game.s.open.includes('hill'));
    choose('routes', i);
    [bog, mine, woods][i](night);
    assert.ok(game.s.relics.includes(i));
    choose('relic' + i);
    reload();
    assert.equal(game.s.area, 'fork');
  }
  assert.equal(game.s.relics.join(''), order);
  assert.ok(game.s.open.includes('hill'));
  encounter('routes', 'go:hill');
  bounty('leader');
  assert.deepEqual(Array.from(game.s.requests).sort(), Array.from(allTasks).sort());
  encounter('gate', passes ? (night ? 3 : 2) : 1);
  if (!passes) {
    choose('wrong');
    choose('gate');
  }
  assert.ok(game.marked('gate'));
  visit('>tower');
  encounter('hall');
  fight('cultist');
  if (!passes && night) encounter('library');
  encounter('altar');
  visit('>nest');
  encounter('dragon');
  assert.equal(game.s.battle.ac, passes || night ? 12 : 14);
  fight('dragon');
  choose('dawn');
  assert.equal(game.s.area, 'village');
  assert.equal(game.s.phase, 'walk');
  assert.ok(game.s.level <= 7);
  campaign.runs++;
}

function recovery() {
  start(1);
  game.travel('warren');
  encounter('bron');
  const i = game.s.hideout,
    hunt = 'hunt:' + i,
    foe = ['scout', 'guard', 'nest'][i];
  encounter('tunnels', hunt);
  fight(foe, false);
  choose('defeat', 1);
  game.travel('warren');
  encounter('tunnels', hunt);
  fight(foe);
  choose('found');
  fight('grak', false);
  choose('defeat', 1);
  game.travel('warren');
  visit('tunnels');
  if (game.s.node === 'tunnels') {
    choose('tunnels', hunt);
    fight(foe);
  }
  choose('found');
  fight('grak', false);
  reload();
  choose('defeat', 0);
  fight('grak');
  encounter('forge');
  scene('relic1');
}

function breaths() {
  for (const id of ['dragon', 'guardian']) {
    start(2);
    const { s } = game;
    game.gain(2500);
    assert.equal(s.level, 7);
    s.relics = [0, 1, 2];
    game.fight(id);
    const before = s.party.map((h) => h.hp);
    // Three rounds of misses force an actual save for each living hero.
    for (let r = 1; r <= 3; r++) {
      for (let h = 0; h < 2; h++) {
        game.battleAction('attack');
        roll(false);
      }
      if (r < 3) roll(false);
    }
    assert.equal(s.roll.job, 'resist');
    roll(false);
    roll(true);
    assert.equal(s.roll.job, 'area');
    roll(true);
    const damage = id === 'dragon' ? 15 : 12;
    assert.equal(before[0] - s.party[0].hp, damage);
    assert.equal(before[1] - s.party[1].hp, Math.floor(damage / 2));
  }
}

function techniques() {
  for (const hero of heroes)
    for (const move of ['special', 'skill0', 'skill1', 'skill2']) {
      start(2, heroes.indexOf(hero));
      const { s } = game,
        [caster, other] = s.party;
      caster.skills = [0, 1, 2];
      game.fight('dragon');
      const b = s.battle;
      if (hero === 'cleric') other.hp = move === 'skill1' ? 0 : 1;
      game.battleAction(move);
      if (move === 'special') assert.equal(caster.sp, hero === 'cleric' ? 1 : 0);
      else assert.deepEqual(Array.from(caster.used), [Number(move.at(-1))]);
      if (s.roll?.job === 'attack') {
        if (hero === 'rogue' && (move === 'special' || move === 'skill0')) {
          assert.equal(s.roll.adv, true);
          assert.equal(game.recordRoll([1, 20]), true);
          assert.equal(s.roll.critical, true);
          game.resolveRoll();
          campaign.rolls++;
        } else roll(true);
      }
      if (s.roll?.job === 'damage') {
        const d = roll(true);
        assert.equal(b.hp, b.max - d.total);
        if (hero === 'warrior' && move === 'skill2') assert.equal(b.stunned, true);
        if (hero === 'rogue' && move === 'skill1') assert.equal(b.poison, 3);
      } else if (s.roll?.job === 'heal') {
        roll(true);
        assert.ok(other.hp > 1);
      } else assert.ok(b.bless || b.shield, 'no effect from ' + hero + ' ' + move);
      game.fight('dragon');
      assert.equal(caster.used.length, 0);
      assert.ok(caster.sp > 0);
    }
  start(1);
  game.walk();
  const h = current(),
    before = game.s.potions;
  game.drink();
  assert.equal(game.s.potions, before, 'wasted a potion at full health');
  h.hp = 1;
  game.drink();
  roll(true);
  assert.equal(h.hp, 11);
  assert.equal(game.s.potions, before - 1);
}

for (const order of orders)
  for (let size = 1; size <= 4; size++)
    for (const night of [false, true])
      for (const success of [true, false])
        for (let hideout = 0; hideout < 3; hideout++) {
          try {
            run(order, size, night, success, hideout);
          } catch (err) {
            console.error({ order, size, night, success, hideout, area: game.s?.area, node: game.s?.node });
            throw err;
          }
        }
recovery();
breaths();
techniques();
assert.deepEqual([...fights].sort(), Object.keys(enemies).sort());
console.log('Campaign checks passed', campaign, 'Enemy types:', fights.size);

// A lone cleric can block three rounds of troll regeneration using a torch.
start(1, 3);
game.fight('troll');
game.battleAction('torch');
assert.equal(game.s.battle.scorched, 3);
assert.equal(game.s.roll.job, 'damage');
roll(true);
const hpAfterTorch = game.s.battle.hp;
for (let i = 0; i < 3; i++) {
  if (i) {
    game.battleAction('attack');
    roll(false);
  }
  roll(false);
  assert.equal(game.s.battle.hp, hpAfterTorch);
}
game.battleAction('attack');
roll(false);
roll(false);
assert.equal(game.s.battle.hp, hpAfterTorch + 6);
console.log('Torch and regeneration passed');

for (const job of ['attack', 'foe', 'check', 'resist']) {
  for (const dc of [4, 12, 13, 16, 22, 25]) {
    for (let bonus = -2; bonus <= 14; bonus++) {
      for (let die = 1; die <= 20; die++) {
        game.roll(job, '판정 시험', [20], bonus, dc);
        const d = game.s.roll;
        const normal = die + bonus >= dc;
        const expected = ['foe', 'attack'].includes(job) ? die === 20 || (die > 1 && normal) : normal;
        assert.equal(die >= game.rollTarget(d), expected);
        game.recordRoll([die]);
        assert.equal(d.pass, expected);
      }
    }
  }
}
console.log('All 8,160 d20 thresholds matched the outcome, including automatic 1 and 20 rules.');

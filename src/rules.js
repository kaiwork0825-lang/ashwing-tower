const classes = {
  warrior: {
    name: '전사',
    die: 10,
    ac: 16,
    stat: 0,
    stats: [17, 12, 16, 10, 11, 12],
    attack: '장검 베기',
    weapon: 8,
    special: '강타',
    desc: '명중 시 피해 +1d8',
    color: '#ff9a79',
  },
  mage: {
    name: '마법사',
    die: 6,
    ac: 11,
    stat: 3,
    stats: [8, 14, 14, 18, 12, 11],
    attack: '화염 화살',
    weapon: 10,
    special: '마법 화살',
    desc: '반드시 명중 · 3d4+3',
    color: '#b1a7ff',
  },
  rogue: {
    name: '도적',
    die: 8,
    ac: 12,
    stat: 1,
    stats: [11, 18, 14, 12, 11, 15],
    attack: '단검 찌르기',
    weapon: 6,
    special: '급소 찌르기',
    desc: '유리 굴림 · 피해 +2d6',
    color: '#7ee3bc',
  },
  cleric: {
    name: '성직자',
    die: 8,
    ac: 14,
    stat: 4,
    stats: [13, 11, 16, 10, 18, 13],
    attack: '철퇴',
    weapon: 6,
    special: '치유의 빛',
    desc: '아군 회복 · 1d8+지혜+3',
    color: '#fad585',
  },
};
const stats = ['힘', '민첩', '건강', '지능', '지혜', '매력'],
  xpTable = [0, 100, 240, 420, 1400, 1900, 2500],
  slots = ['무기', '방어구', '반지', '목걸이'],
  prices = [12, 30, 70, 150, 300],
  ranks = ['일반', '고급', '희귀', '영웅', '전설'],
  colors = ['#a4afba', '#71d99b', '#73c4ff', '#c898ff', '#ffc15d'],
  names = [
    ['강철검', '사냥꾼의 검', '별빛 장검', '용철검', '태양의 검'],
    ['가죽 갑옷', '사슬 갑옷', '서리 갑주', '용철 갑주', '왕의 갑주'],
    ['구리 반지', '은빛 반지', '청금석 반지', '안개의 인장', '불사조 인장'],
    ['부적', '달빛 부적', '정령석', '빛의 목걸이', '새벽의 심장'],
  ],
  relicNames = ['재의 방패', '용살의 검', '진실의 눈'],
  relicFx = ['용의 숨결 피해 절반', '용에게 +2d6 피해', '용의 방어도 −2'],
  relicIcons = ['shieldRelic', 'swordRelic', 'eyeRelic'];
const skills = {
  warrior: [
    ['회전베기', '피해 +1d8', { plus: [8] }],
    ['방패 진형', '파티 방어도 +3 · 2라운드', { shield: 3, duration: 2 }],
    ['기절의 일격', '피해 +1d6 · 한 턴 기절', { plus: [6], stun: true }],
  ],
  rogue: [
    ['연속 찌르기', '유리 굴림 · 피해 +2d4', { adv: true, plus: [4, 4] }],
    ['독 바르기', '명중 시 매 라운드 1d6 · 3회', { poison: true }],
    ['연막탄', '파티 방어도 +4 · 1라운드', { shield: 4, duration: 1 }],
  ],
  mage: [
    ['얼음 창', '피해 2d8', { dice: [8, 8] }],
    ['화염구', '피해 4d6', { dice: [6, 6, 6, 6] }],
    ['마력 방벽', '파티 방어도 +3 · 2라운드', { shield: 3, duration: 2 }],
  ],
  cleric: [
    ['축복', '파티 명중 +2 · 3라운드', { bless: true }],
    ['치유의 물결', '모두 2d8+지혜 회복 · 부활', { wave: true }],
    ['성스러운 일격', '피해 +2d8', { plus: [8, 8] }],
  ],
};
const enemies = {
  wolf: ['잿털 늑대', 25, 12, '물어뜯기', [6], 0, 3, 2],
  leech: ['썩은 늪 거머리', 30, 11, '달라붙어 빨기', [4, 4], 0, 2, 3, { drain: 2 }],
  wraith: ['늪 망령', 36, 12, '차가운 손길', [6], 2, 4, 2, { armor: 1 }],
  guardian: ['늪지기', 56, 13, '진흙 주먹', [8, 6], 2, 4, 1, { aoe: 3, boss: true }],
  bat: ['동굴 박쥐 떼', 26, 14, '저공 습격', [4, 4], 0, 3, 3],
  scout: ['고블린 정찰병', 28, 12, '돌팔매', [6], 1, 3, 2],
  guard: ['고블린 경비병', 32, 13, '내려베기', [6], 2, 4, 2],
  nest: ['고블린 둥지', 36, 12, '떼 지어 덮치기', [6], 2, 3, 3],
  grak: ['고블린 대장 그라크', 58, 15, '모루망치', [8, 6], 2, 5, 1, { boss: true, stun: 3 }],
  troll: ['외눈 트롤 고르그', 66, 13, '통나무 휘두르기', [8, 8], 3, 5, 1, { regen: 6, boss: true }],
  cultist: ['잿빛 광신도', 44, 13, '불씨의 검', [8], 2, 4, 2, { burn: 2 }],
  dragon: ['잿날개 바르쿠스', 130, 16, '발톱 내려치기', [6, 6], 3, 6, 1, { aoe: 3, boss: true }],
  king: ['늑대왕', 40, 13, '송곳니', [8], 2, 4, 1, { skin: 'wolf' }],
  queen: ['거머리 여왕', 48, 12, '생명력 흡수', [8], 2, 4, 1, { skin: 'leech', drain: 3 }],
  master: ['해골 감독관', 50, 14, '쇠사슬', [8, 4], 1, 4, 1, { skin: 'skeleton' }],
  leader: ['잿불 우두머리', 52, 14, '불길한 불꽃', [6, 6], 1, 5, 1, { skin: 'cultist', burn: 2 }],
};
const mod = (h, i) => Math.floor((classes[h.hero].stats[i] - 10) / 2),
  sgn = (x) => (x < 0 ? '' : '+') + x;
// Enhancement is independent of rarity. Old saves omit plus.
const forgeSteps = [
  { cost: 4, odds: [90, 9, 0, 1] },
  { cost: 8, odds: [80, 12, 6, 2] },
  { cost: 14, odds: [68, 17, 12, 3] },
  { cost: 22, odds: [55, 22, 18, 5] },
  { cost: 32, odds: [41, 27, 24, 8] },
  { cost: 44, odds: [28, 32, 29, 11] },
];
const forgeOutcomes = ['success', 'keep', 'down', 'break'];
const forgeLabels = ['성공', '보존', '한 단계 하락', '파괴'];
const forgeLevel = (it) => it?.plus ?? 0;
const itemPower = (it) => (it ? it.rank + 1 + forgeLevel(it) : 0);
const itemName = (it) => it.name + (forgeLevel(it) ? ' +' + it.plus : '');
const gear = (h, i) => itemPower(h.gear[i]);
const ability = (h, i) => mod(h, i) + (classes[h.hero].stat === i || i === 2 ? 2 : 0) + gear(h, 2);
const maxHP = (h, l = s.level) => {
  let d = classes[h.hero].die;
  return d + mod(h, 2) + 6 + (l - 1) * (d / 2 + 1 + mod(h, 2)) + gear(h, 3) * 4;
};
const ac = (h) =>
  classes[h.hero].ac +
  (h.hero === 'warrior' ? 0 : mod(h, 1)) +
  gear(h, 1) +
  (s.battle?.shield || 0) -
  (h.weak || 0);
const atk = (h) =>
  mod(h, classes[h.hero].stat) + 2 + Math.floor(s.level / 2) + gear(h, 2) + (s.battle?.bless ? 2 : 0);
const effect = (i) =>
  ['피해 +', '방어도 +', '명중·판정 +', '최대 체력 +'][i.slot] + itemPower(i) * (i.slot === 3 ? 4 : 1);
const salePrice = (it) => Math.floor(prices[it.rank] * 0.4);
const item = (slot, rank, name) => ({ slot, rank, name: name || names[slot][rank] });
function createGame(team) {
  return {
    version: 3,
    party: team.map(({ hero, nick }) => {
      let h = { hero, nick: nick || classes[hero].name, gear: [null, null, null, null], skills: [] };
      h.hp = maxHP(h, 1);
      return h;
    }),
    active: 0,
    xp: 0,
    level: 1,
    gold: 42,
    potions: 3 + team.length,
    luck: 1,
    bag: [],
    relics: [],
    area: 'village',
    x: 36,
    open: ['village'],
    positions: {},
    loot: {},
    chest: null,
    flags: {},
    requests: [],
    tunnels: [],
    hideout: rng(3),
    log: [],
    node: 'intro',
    phase: 'story',
    rev: 0,
    noise: 0,
  };
}
function restore(old) {
  if (
    !old?.party?.every((h) => Object.hasOwn(classes, h.hero) && h.gear) ||
    !old.party.length ||
    old.party.length > 4 ||
    !areas[old.area]
  )
    return null;
  let g = { ...createGame(old.party), ...old };
  g.open ||= ['village'];
  g.tunnels ||= [];
  if (!g.open.includes(g.area)) g.open.push(g.area);
  return g;
}
const current = () => s.party[s.active],
  heal = (h, n) => {
    h.hp = Math.min(maxHP(h), h.hp + n);
  },
  rest = () => s.party.forEach((h) => heal(h, 9999));
function note(msg, fx) {
  s.log.unshift(msg);
  s.log.length = Math.min(38, s.log.length);
  s.event = { n: (s.event?.n || 0) + 1, msg, fx };
}
function forgeItem(key) {
  if (typeof key !== 'string' || !/^[be](0|[1-9]\d*)$/.test(key)) return null;
  return (key[0] === 'e' ? current().gear : s.bag)[Number(key.slice(1))];
}

// Commit once on the host before playback so restoring midway cannot reroll the attempt.
function enhanceItem(key) {
  if (s.phase !== 'story' || s.node !== 'shopgran' || s.forge) return false;
  const it = forgeItem(key);
  if (!it) return false;
  const level = forgeLevel(it),
    step = forgeSteps[level];
  if (!step || !Number.isInteger(level) || s.gold < step.cost) return false;
  let ticket = rng(100);
  const index = step.odds.findIndex((chance) => (ticket -= chance) < 0);
  const outcome = forgeOutcomes[index];
  s.gold -= step.cost;
  s.forge = { key, before: { ...it }, outcome, cost: step.cost };
  if (outcome === 'break') {
    const slot = Number(key.slice(1));
    if (key[0] === 'e') current().gear[slot] = null;
    else s.bag.splice(slot, 1);
  } else if (outcome !== 'keep') it.plus = level + (outcome === 'success' ? 1 : -1);
  const h = current();
  if (key[0] === 'e' && it.slot === 3) h.hp = Math.min(h.hp, maxHP(h));
  const change = '+' + level + (outcome === 'break' ? '' : ' → +' + forgeLevel(it));
  note(it.name + ' ' + change + ' · 강화 ' + forgeLabels[index] + ' · −' + step.cost + '금', 'forge');
  return true;
}
function gain(xp, gold = 0) {
  s.xp += xp;
  s.gold += gold;
  let up = false;
  while (s.level < 7 && s.xp >= xpTable[s.level]) {
    s.level++;
    rest();
    up = true;
  }
  if (up) note('레벨 ' + s.level + ' 달성! 체력을 모두 회복했습니다.', 'win');
}
function acquire(i) {
  if (!s.relics.includes(i)) {
    s.relics.push(i);
    s.potions += 2;
    gain(235, 55);
    rest();
    note(relicNames[i] + ' 획득 · 파티 완전 회복', 'relic');
    if (s.relics.length === 3) unlock('hill');
  }
  story('relic' + i);
}
function story(node) {
  s.phase = 'story';
  s.node = node;
  s.roll = null;
}
function walk() {
  s.phase = 'walk';
  s.node = null;
  s.roll = null;
}
function roll(job, title, dice, bonus = 0, dc = 0, options = {}) {
  s.roll = { job, title, dice, bonus, dc, ...options };
  s.phase = 'roll';
}
function check(label, stat, dc, yes, no) {
  roll('check', label + ' · ' + stats[stat], [20], ability(current(), stat), dc, { yes, no });
}
const monsterRoll = (d) => !!d && ['foe', 'hurt', 'area'].includes(d.job);
function rollTarget(d) {
  if (!d.dc) return null;
  // Only attack rolls have automatic misses on natural 1 and hits on natural 20.
  const attack = d.job === 'attack' || d.job === 'foe';
  return clamp(d.dc - d.bonus, attack ? 2 : 1, attack ? 20 : 21);
}
function recordRoll(values) {
  const d = s.roll;
  if (
    !d ||
    d.values ||
    !Array.isArray(values) ||
    values.length !== d.dice.length ||
    !values.every((v, i) => Number.isInteger(v) && v > 0 && v <= d.dice[i])
  )
    return false;
  d.values = values;
  let base = d.adv ? Math.max(...values) : sum(values);
  d.total = base + d.bonus;
  d.pass = !d.dc || base >= rollTarget(d);
  d.critical = d.job === 'attack' && base === 20;
  d.retry = !d.pass && d.job !== 'foe' && s.luck > 0;
  return true;
}
function resolveRoll() {
  const d = s.roll,
    b = s.battle,
    h = current();
  if (!d?.values) return;
  s.roll = null;
  if (d.job === 'check') {
    note(d.title + ' ' + d.total + ' · ' + (d.pass ? '성공' : '실패'), d.pass ? 'success' : 'fail');
    return outcome(d.pass ? d.yes : d.no);
  }
  if (d.job === 'potion') {
    heal(h, d.total);
    note(h.nick + ' 체력 +' + d.total, 'heal');
    return b ? endHero() : walk();
  }
  if (d.job === 'heal') {
    let target = s.party.slice().sort((u, v) => u.hp / maxHP(u) - v.hp / maxHP(v))[0];
    if (d.wave) s.party.forEach((u) => heal(u, d.total));
    else heal(target, d.total);
    note((d.wave ? '파티 전체' : target.nick) + ' 체력 +' + d.total, 'heal');
    return endHero();
  }
  if (d.job === 'attack') {
    if (!d.pass) {
      note(h.nick + '의 공격이 빗나갔습니다.', 'miss');
      return endHero();
    }
    return damageRoll(d.skill, d.critical);
  }
  if (d.job === 'damage' || d.job === 'poison') {
    b.hp = Math.max(0, b.hp - d.total);
    if (d.skill?.stun) b.stunned = true;
    if (d.skill?.poison) b.poison = 3;
    note((d.job === 'poison' ? '맹독' : d.title) + ' · ' + d.total + ' 피해', 'slash');
    if (!b.hp) return victory();
    return d.job === 'poison' ? enemyTurn() : endHero();
  }
  if (d.job === 'foe') {
    if (!d.pass) {
      note(b.name + '의 공격을 피했습니다.', 'miss');
      return newRound();
    }
    return roll('hurt', b.move + ' 피해', b.dice, b.bonus);
  }
  if (d.job === 'resist') {
    b.saves[s.active] = d.pass;
    let n = s.party.findIndex((u, i) => u.hp > 0 && i > s.active);
    if (n >= 0) {
      s.active = n;
      return resist();
    }
    return roll('area', b.id === 'dragon' ? '잿빛 숨결' : '썩은 숨', b.id === 'dragon' ? [10, 10, 10] : [6, 6]);
  }
  if (d.job === 'hurt' || d.job === 'area') {
    let hit = d.total;
    if (d.job === 'area') {
      if (b.id === 'dragon' && s.relics.includes(0)) hit = Math.ceil(hit / 2);
      s.party.forEach((u, i) => (u.hp = Math.max(0, u.hp - (b.saves[i] ? Math.floor(hit / 2) : hit))));
      note('광역 피해 ' + hit + ' · 저항 성공 시 절반', 'hit');
    } else {
      h.hp = Math.max(0, h.hp - hit);
      if (b.hooks.drain) b.hp = Math.min(b.max, b.hp + b.hooks.drain);
      if (b.hooks.armor) h.weak = 1;
      if (b.hooks.burn) h.burn = 2;
      if (b.hooks.stun && b.round % b.hooks.stun === 0) h.stun = true;
      note(
        h.nick + ' 체력 −' + hit + (h.stun ? ' · 기절' : h.burn ? ' · 화상' : h.weak ? ' · 방어도 −1' : ''),
        'hit',
      );
    }
    return newRound();
  }
}
function fight(id, after = 'walk', opening = 0) {
  const [name, hp, armor, move, dice, bonus, hit, count, hooks = {}] = enemies[id],
    tier = ['dragon', 'cultist'].includes(id) ? 0 : s.relics.length,
    night = id === 'troll' && s.flags.night,
    max = Math.round(hp * [0.5, 1, 1.35, 1.7][s.party.length - 1] * (1 + 0.2 * tier) * (night ? 1.2 : 1));
  s.battle = {
    id,
    name,
    max,
    hp: Math.max(1, max - opening),
    ac: armor - (id === 'dragon' ? (s.relics.includes(2) ? 2 : 0) + (s.flags.weak ? 2 : 0) : 0),
    move,
    dice,
    bonus: bonus + (night ? 2 : 0),
    hit: hit + tier,
    count,
    hooks,
    after,
    round: 1,
    opening,
  };
  s.party.forEach((u) => {
    u.sp = u.hero === 'cleric' ? 2 : 1;
    u.used = [];
    u.burn = 0;
    u.weak = 0;
    u.stun = false;
  });
  if (opening) note('기습 성공! 선제 피해 ' + opening, 'slash');
  nextHero(0);
}
function nextHero(start) {
  const b = s.battle;
  for (let i = start; i < s.party.length; i++) {
    let h = s.party[i];
    if (!h.hp) continue;
    if (h.burn) {
      h.burn--;
      h.hp = Math.max(0, h.hp - 2);
      note(h.nick + ' 화상 피해 2', 'hit');
      if (!h.hp) continue;
    }
    if (h.stun) {
      h.stun = false;
      note(h.nick + '은 기절해 움직일 수 없습니다.', 'fail');
      continue;
    }
    s.active = i;
    s.phase = 'battle';
    return;
  }
  if (!s.party.some((u) => u.hp)) return defeat();
  if (b.poison) {
    b.poison--;
    return roll('poison', '맹독 피해', [6]);
  }
  enemyTurn();
}
function endHero() {
  nextHero(s.active + 1);
}
function enemyTurn() {
  const b = s.battle;
  if (b.stunned) {
    b.stunned = false;
    note(b.name + ' 기절 · 적 행동 생략', 'success');
    return newRound();
  }
  if (b.hooks.aoe && b.round % b.hooks.aoe === 0) {
    b.saves = {};
    s.active = s.party.findIndex((u) => u.hp > 0);
    return resist();
  }
  let targets = s.party.map((u, i) => i).filter((i) => s.party[i].hp > 0);
  s.active = pick(targets);
  roll('foe', b.move + ' → ' + current().nick, [20], b.hit, ac(current()));
}
function resist() {
  roll('resist', '숨결 저항 · 건강', [20], ability(current(), 2), 13);
}
function newRound() {
  if (!s.party.some((u) => u.hp)) return defeat();
  let b = s.battle;
  b.round++;
  if (b.duration && !--b.duration) b.shield = 0;
  if (b.bless) b.bless--;
  if (b.scorched) b.scorched--;
  else if (b.hooks.regen && !b.poison) b.hp = Math.min(b.max, b.hp + b.hooks.regen);
  nextHero(0);
}
function battleAction(id) {
  const h = current(),
    j = classes[h.hero],
    b = s.battle;
  let a = { name: j.attack };
  if (id === 'potion') return drink();
  if (id === 'torch' && b.id === 'troll' && !b.torchUsed) {
    b.torchUsed = true;
    b.scorched = 3;
    return damageRoll({ name: '횃불 일격', dice: [4] });
  }
  if (id === 'special') {
    if (!h.sp) return;
    h.sp--;
    a = {
      name: j.special,
      ...{
        warrior: { plus: [8] },
        mage: { auto: true, dice: [4, 4, 4], fixed: 3 },
        rogue: { adv: true, plus: [6, 6] },
        cleric: { heal: true },
      }[h.hero],
    };
  } else if (id.startsWith('skill')) {
    let i = +id.slice(5);
    if (!h.skills.includes(i) || h.used.includes(i)) return;
    h.used.push(i);
    let [name, , z] = skills[h.hero][i];
    a = { name, ...z };
  } else if (id !== 'attack') return;
  if (a.wave || a.heal)
    return roll('heal', a.name, a.wave ? [8, 8] : [8], mod(h, 4) + (a.wave ? 0 : 3), 0, { wave: !!a.wave });
  if (a.shield || a.bless) {
    if (a.shield) {
      b.shield = a.shield;
      b.duration = a.duration;
    } else b.bless = 3;
    note(a.name + ' · ' + (a.shield ? '방어도 +' + a.shield : '명중 +2'), 'heal');
    return endHero();
  }
  if (a.auto) return damageRoll(a);
  roll('attack', a.name + ' · 명중', a.adv ? [20, 20] : [20], atk(h), b.ac, { skill: a, adv: !!a.adv });
}
function damageRoll(a, crit = false) {
  let h = current(),
    j = classes[h.hero],
    dice = [...(a.dice || [j.weapon]), ...(a.plus || [])],
    sword = s.battle.id === 'dragon' && s.relics.includes(1);
  if (crit) dice.push(...dice);
  if (sword) dice.push(6, 6);
  roll(
    'damage',
    (crit ? '치명타! ' : '') + a.name + (sword ? ' + 용살의 검' : ''),
    dice,
    (a.fixed ?? mod(h, j.stat)) + gear(h, 0),
    0,
    { skill: a },
  );
}
function drink() {
  if (!s.potions || current().hp >= maxHP(current())) return;
  s.potions--;
  roll('potion', '회복 물약', [4, 4], 2);
}
function clearBattle() {
  s.party.forEach((u) => {
    u.weak = 0;
    u.stun = false;
    u.burn = 0;
  });
  s.active = 0;
  s.battle = null;
}
function victory() {
  const b = s.battle,
    xp = b.hooks.boss ? 185 : 85,
    gold = b.hooks.boss ? 42 : 18;
  clearBattle();
  s.party.forEach((u) => heal(u, Math.ceil(maxHP(u) * 0.32)));
  gain(xp);
  const dragon = b.id === 'dragon';
  const i = item(rng(4), dragon ? 4 : Math.min(4, rng(2) + s.relics.length + (b.hooks.boss ? 1 : 0)));
  // A short stretch of the battlefield stays open until the party recovers its loot.
  // Keep the exact encounter position and story continuation, including nested tunnel choices.
  const pos = Math.max(112, s.x);
  s.chest = { pos, origin: s.x, name: b.name, xp, gold, i, after: b.after, dragon };
  s.x = pos - 94;
  walk();
  note(b.name + ' 격파 · ' + xp + ' XP 획득', 'win');
}
function openSpoils() {
  const chest = s.chest;
  if (!chest || s.phase !== 'walk' || moveInfo().near?.[1] !== 'spoils') return;
  s.chest = null;
  chest.openedAt = s.x;
  s.x = chest.origin;
  s.gold += chest.gold;
  s.bag.push(chest.i);
  s.reward = chest;
  note(chest.i.name + ' · ' + chest.gold + '금 획득', 'coin');
  if (chest.dragon) {
    s.gold += 100;
    s.flags.won = true;
    note('의뢰 완료 · 보수 100금', 'relic');
    return story('dawn');
  }
  story('victory');
}
function defeat() {
  let b = s.battle;
  s.retry = { id: b.id, after: b.after, opening: b.opening };
  clearBattle();
  note('파티가 쓰러졌습니다.', 'lose');
  story('defeat');
}

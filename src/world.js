// Each route is a line of encounters. Required scenes gate the next stretch.
const areas = {
  village: [
    '불씨골 마을',
    null,
    '여관에서 채비하고 동쪽 숲길로 떠나세요.',
    [
      [38, 'inn', '꺼진 화로', 'fire'],
      [121, 'board', '의뢰 게시판', 'board'],
      [210, 'gran', '대장장이 그란', 'smith'],
      [300, 'celin', '마법상인 셀린', 'merchant'],
      [400, '>forest', '잿빛 숲길', 'sign'],
    ],
  ],
  forest: [
    '잿빛 숲길',
    'village',
    '덫과 늑대를 지나 갈림길로 향하세요.',
    [
      [126, 'trap', '풀숲의 쇳소리', 'trap', 1],
      [225, 'ring', '반짝이는 물건', 'chest'],
      [335, 'wolves', '잿털 늑대', 'wolf', 1],
      [454, '!king', '늑대왕의 흔적', 'wolf'],
      [560, '>fork', '세 갈래 길', 'sign'],
    ],
  ],
  fork: ['갈림길', 'forest', '세 지역에서 전설의 유물을 찾으세요.', [[108, 'routes', '세 갈래 이정표', 'sign']]],
  bog: [
    '악취나는 늪',
    'fork',
    '안개 너머 널빤지 길을 따라가세요.',
    [
      [105, 'boards', '물에 잠긴 길', 'leech', 1],
      [217, 'herbs', '푸른 약초', 'herb'],
      [330, 'ghost', '안개 속의 등불', 'wraith', 1],
      [470, '>roots', '썩은 뿌리 굴', 'door'],
    ],
  ],
  roots: [
    '썩은 뿌리 굴',
    'bog',
    '그레타의 세 시험을 통과하세요.',
    [
      [126, '!queen', '붉은 웅덩이', 'leech'],
      [267, 'witch', '마녀 그레타', 'witch', 1],
      [410, '<fork', '갈림길로', 'sign'],
    ],
  ],
  mtn: [
    '드워프 광산',
    'fork',
    '토린이 남긴 표식을 따라 갱도를 찾으세요.',
    [
      [93, 'miner', '수심 깊은 광부', 'miner', 1],
      [205, 'bats', '박쥐 떼', 'bat', 1],
      [328, 'hammer', '버려진 도구함', 'chest'],
      [431, 'torin', '드워프 소년 토린', 'boy', 1],
      [551, '>warren', '고블린 갱도', 'door'],
    ],
  ],
  warren: [
    '고블린 갱도',
    'mtn',
    '브론을 만나 그라크의 은신처를 찾으세요.',
    [
      [109, 'bron', '대장장이 브론', 'smith', 1],
      [245, '!master', '부서진 작업대', 'skeleton'],
      [422, 'tunnels', '세 갈래 갱도', 'door', 1],
      [674, 'forge', '용철 모루', 'anvil', 1],
      [800, '<fork', '갈림길로', 'sign'],
    ],
  ],
  eyewood: [
    '외눈박이 숲',
    'fork',
    '나무꾼의 경고를 듣고 트롤을 추적하세요.',
    [
      [125, 'logger', '외눈 표식', 'woodman', 1],
      [253, 'watch', '숲의 눈', 'eyeRelic', 1],
      [410, 'ambush', '트롤의 발자국', 'sign', 1],
    ],
  ],
  trollcave: [
    '트롤 굴',
    'eyewood',
    '소음이 두 번 쌓이기 전에 고르그를 기습하세요.',
    [
      [95, 'bones', '뼛조각 길', 'trap', 1],
      [195, 'treasure', '트롤의 보물', 'chest', 1],
      [305, 'sleep', '잠든 고르그', 'troll', 1],
      [436, '<fork', '갈림길로', 'sign'],
    ],
  ],
  eyewood_n: [
    '밤의 외눈박이 숲',
    'eyewood',
    '함정을 준비하고 굶주린 고르그를 유인하세요.',
    [
      [99, 'snare', '덫 놓기', 'trap', 1],
      [219, 'pitch', '불 함정', 'fire', 1],
      [338, 'helpers', '주민의 도움', 'villager', 1],
      [460, 'hungry', '굶주린 고르그', 'troll', 1],
      [590, '<fork', '갈림길로', 'sign'],
    ],
  ],
  hill: [
    '탑 아래 언덕',
    'fork',
    '마지막 정비를 마치고 탑 문을 여세요.',
    [
      [116, 'moro', '떠돌이 상인 모로', 'merchant'],
      [266, '!leader', '잿불 야영지', 'cultist'],
      [428, 'gate', '탑의 봉인', 'door', 1],
      [530, '>tower', '잿빛 탑', 'sign'],
    ],
  ],
  tower: [
    '잿빛 탑',
    'hill',
    '광신도의 홀을 지나 최상층으로 오르세요.',
    [
      [106, 'hall', '광신도의 홀', 'cultist', 1],
      [256, 'library', '불탄 도서관', 'chest'],
      [387, 'altar', '마지막 사당', 'shieldRelic'],
      [546, '>nest', '잿날개의 둥지', 'door'],
    ],
  ],
  nest: [
    '잿날개의 둥지',
    'tower',
    '세 유물의 힘으로 바르쿠스를 쓰러뜨리세요.',
    [[170, 'dragon', '잿날개 바르쿠스', 'dragon', 1]],
  ],
};
const patrols = {
  forest: 'wolf',
  bog: 'leech',
  roots: 'wraith',
  mtn: 'bat',
  warren: 'scout',
  eyewood: 'wolf',
  eyewood_n: 'wraith',
  trollcave: 'bat',
  hill: 'cultist',
  tower: 'cultist',
};
const errands = {
  ring: ['오르나의 반지', '잿빛 숲길', '잃어버린 반지', '오르나'],
  herbs: ['셀린의 약초', '악취나는 늪', '안개꽃', '셀린'],
  hammer: ['그란의 망치', '드워프 광산', '룬 망치', '그란'],
};
const bounties = ['king', 'queen', 'master', 'leader'],
  allTasks = [...Object.keys(errands), ...bounties];
const taskName = (k) => errands[k]?.[0] || enemies[k][0] + ' 현상금';
function unlock(id) {
  if (!s.open.includes(id)) s.open.push(id);
}
function travel(id) {
  if (!Object.hasOwn(areas, id)) return;
  s.positions[s.area] = s.x;
  unlock(id);
  s.area = id;
  s.x = s.positions[id] ?? (id === 'fork' ? 108 : 30);
  walk();
  note(areas[id][0] + ' 도착', 'door');
}
function marked(id) {
  return s.flags['done' + id];
}
function mark(id) {
  s.flags['done' + id] = true;
}
function finish(id) {
  mark(id);
  walk();
}
function routePoints(id = s.area) {
  if (s.chest && id === s.area) return [[s.chest.pos, 'spoils', '전리품 상자', 'chest']];
  let a = areas[id],
    pts = a[3].map((q) => [...q]),
    end = pts.at(-1)[0];
  if (a[1]) pts.unshift([10, '<' + a[1], areas[a[1]][0] + ' 복귀', 'sign']);
  if (end >= 350) {
    let lo = s.loot[id];
    if (!lo) {
      let slots = [];
      for (let n = 1; n < pts.length; n++)
        if (pts[n][0] - pts[n - 1][0] > 88) slots.push(Math.round((pts[n][0] + pts[n - 1][0]) / 2));
      lo = s.loot[id] = pick(slots) || 54;
    }
    pts.push([lo, 'loot' + id, '수상한 궤짝', 'chest']);
  }
  return pts.filter(([, k]) => !marked(k) || k === 'ambush').sort((a, b) => a[0] - b[0]);
}
function pointAction(id) {
  if (!id || s.phase !== 'walk' || moveInfo().near?.[1] !== id) return;
  if (id === 'spoils') return openSpoils();
  if (id[0] === '>' || id[0] === '<') {
    let loc = id.slice(1);
    return travel(loc);
  }
  if (id[0] === '!') return story('bounty' + id.slice(1));
  if (id.startsWith('loot')) {
    let it = item(rng(4), Math.min(4, s.relics.length + rng(2)));
    s.bag.push(it);
    s.gold += 12;
    s.potions++;
    mark(id);
    note(it.name + ' · 물약 1병 · 12금', 'coin');
    return;
  }
  if (errands[id]) {
    s.requests.push(id);
    mark(id);
    note(errands[id][2] + ' 획득 · 마을 게시판에서 보상 받기', 'coin');
    return;
  }
  if (['inn', 'board', 'gran', 'celin', 'moro'].includes(id)) return story('shop' + id);
  if (id === 'ambush' && s.flags.route) return travel(s.flags.route);
  story(id);
}
function outcome(key) {
  if (typeof key === 'function') return key();
  if (key === 'walk') return walk();
  if (key.startsWith('fight:')) {
    let [, id, ...after] = key.split(':');
    return fight(id, after.join(':') || 'walk');
  }
  if (key.startsWith('done:')) return finish(key.slice(5));
  if (key.startsWith('go:')) return travel(key.slice(3));
  if (key.startsWith('relic:')) return acquire(+key.slice(6));
  if (key.startsWith('hunt:')) {
    let i = +key.slice(5);
    s.attempt = i;
    let found = s.hideout === i;
    return fight(['scout', 'guard', 'nest'][i], found ? 'found' : 'clue');
  }
  if (key.startsWith('reward:')) {
    let id = key.slice(7);
    if (!s.requests.includes(id)) s.requests.push(id);
    note(taskName(id) + ' · 게시판에서 보상 받기', 'success');
    return walk();
  }
  if (key === 'trapSafe') {
    gain(35, 10);
    note('덫 해체 · 10금', 'coin');
    return finish('trap');
  }
  if (key === 'trapHit') {
    cost(4);
    return finish('trap');
  }
  if (key === 'talk') {
    s.flags.weak = true;
    return story('weak');
  }
  if (key === 'tame') {
    gain(65, 8);
    note('늑대들이 조용히 길을 비켰습니다.', 'success');
    return finish('wolves');
  }
  if (key === 'cauldronFail' || key === 'stoneFail') {
    cost(4);
    return story(key === 'stoneFail' ? 'guardian' : 'stone');
  }
  if (key === 'caveNoise' || key === 'chestNoise') {
    s.noise++;
    note('소음 ' + s.noise + ' / 2' + (s.noise === 2 ? ' · 트롤이 깨어났습니다!' : ''), 'fail');
    if (key === 'chestNoise') return treasure();
    return finish('bones');
  }
  if (key === 'takeChest') return treasure();
  if (key === 'snared') {
    s.flags.damage = (s.flags.damage || 0) + 9;
    return finish('snare');
  }
  if (key === 'team') {
    s.flags.damage = (s.flags.damage || 0) + 10;
    return finish('helpers');
  }
  if (key === 'openGate') {
    unlock('tower');
    return finish('gate');
  }
  if (key === 'fee') {
    cost(3);
    return finish('torin');
  }
  if (key === 'leechHit') {
    cost(3);
    return fight('leech', 'done:boards');
  }
  if (key === 'clue' && !s.tunnels.includes(s.attempt)) s.tunnels.push(s.attempt);
  if (key === 'grakTooth') {
    s.flags.tooth = true;
    return finish('tunnels');
  }
  if (key === 'back') {
    return travel('fork');
  }
  return story(key);
}
function treasure() {
  let it = item(rng(4), 3);
  s.gold += 40;
  s.bag.push(it);
  note(it.name + ' · 40금', 'coin');
  finish('treasure');
}
function cost(n) {
  s.party.forEach((u) => (u.hp = Math.max(1, u.hp - n)));
  note('파티 전체 체력 −' + n, 'hit');
}
function trial(label, stat, dc, yes, no, hint = '') {
  return [
    label,
    stats[stat] + ' DC ' + dc + ' (' + sgn(ability(current(), stat)) + ')' + (hint ? ' · ' + hint : ''),
    () => check(label, stat, dc, yes, no),
  ];
}
const tunnels = ['쇠사슬 갱도', '횃불 갱도', '무너진 갱도'];
function sceneData() {
  const q = s.node,
    f = s.flags,
    t = trial,
    a = (title, body, actor, ...choices) => ({ title, body, actor, choices }),
    go = ['길을 나선다', '불씨골 마을', 'walk'],
    back = ['뒤로 돌아간다', '', 'walk'];
  if (q?.startsWith('bounty')) {
    let id = q.slice(6);
    let done = s.requests.includes(id);
    return a(
      (done ? '재도전' : '현상금') + ' · ' + enemies[id][0],
      done
        ? '현상금 의뢰는 이미 해결했다. 다시 싸우면 경험치와 전리품을 얻을 수 있다.'
        : '게시판에 걸린 수배 대상이다. 쓰러뜨린 뒤 마을 게시판에서 현상금과 장비를 받을 수 있다.',
      id,
      ['맞서 싸운다', done ? '일반 전리품' : '현상금 45금', 'fight:' + id + (done ? ':walk' : ':reward:' + id)],
      back,
    );
  }
  if (q?.startsWith('relic')) {
    let i = +q.slice(-1);
    return a(
      relicNames[i] + ' 획득',
      [
        '그레타가 재 속에서 푸른 방패를 꺼냈다. “불길 한가운데에서도 서로를 잊지 말거라.”',
        '브론이 그라크의 쇠어금니를 모루에 올렸다. 한 번, 두 번. 용의 비늘을 가를 검이 태어났다.',
        '고르그의 눈에서 초록빛이 걷히고 투명한 결정이 남았다. 그 속으로 탑의 문이 보인다.',
      ][i],
      relicIcons[i],
      ['갈림길로 돌아간다', s.relics.length === 3 ? '탑 아래 언덕 개방' : relicFx[i], 'back'],
      ['주변을 더 둘러본다', relicFx[i], 'walk'],
    );
  }
  switch (q) {
    case 'patrol': {
      const id = patrols[s.area],
        e = enemies[id];
      return a(
        '주변 사냥  ·  ' + e[0],
        '근처에서 ' + e[0] + '의 흔적이 보인다. 승리하면 장비와 금화를 얻고 지금 있는 길로 돌아온다.',
        id,
        ['사냥을 시작한다', '경험치 85 · 18금 · 장비 1개', () => fight(id)],
        back,
      );
    }
    case 'intro':
      return a(
        '오르나  ·  꺼진 화로',
        '“사흘째 재가 눈처럼 내리는구나. 북쪽 탑의 용, 잿날개 바르쿠스가 깨어났어. 마을을 구해 준다면 금화 백 닢을 주마.”',
        'orna',
        t('용의 약점을 묻는다', 3, 13, 'talk', 'rumor', '성공 시 용 방어도 −2'),
        ['의뢰를 받아들인다', '보수 100금', 'rumor'],
      );
    case 'weak':
      return a(
        '오르나의 비밀',
        '“왼쪽 가슴을 노려라. 오래전 용사 하나가 딱 한 장의 비늘을 뜯어냈지. 세 유물까지 갖춘다면 승산이 있을 게다.”',
        'orna',
        go,
      );
    case 'rumor':
      return a(
        '세 유물의 전설',
        '“늪의 방패, 광산의 검, 외눈박이 숲의 눈을 모으거라. 잿빛 숲길 끝에서 어느 길로 먼저 갈지 정할 수 있을 게다.”',
        'orna',
        go,
      );
    case 'trap':
      return a(
        '낙엽 아래의 톱니',
        '마른 잎 사이로 쇠붙이가 빛난다. 사냥꾼의 덫이다. 해체에 성공하면 쇳조각을 팔 수 있지만 실패하면 모두 다친다.',
        'trap',
        t('재빨리 쐐기를 끼운다', 1, 12, 'trapSafe', 'trapHit', '실패 시 체력 −4'),
        t('덫의 구조를 살핀다', 4, 12, 'trapSafe', 'trapHit', '실패 시 체력 −4'),
      );
    case 'wolves':
      return a(
        '두 쌍의 노란 눈',
        '잿털 늑대 두 마리가 길을 막는다. 한 마리는 다리를 절고 있다. 경계심을 풀 수만 있다면 피를 보지 않아도 된다.',
        'wolf',
        t('천천히 손을 내민다', 4, 14, 'tame', 'fight:wolf:done:wolves', '실패 시 전투'),
        ['무기를 뽑는다', '전투 · 전리품 획득', () => fight('wolf', 'done:wolves')],
      );
    case 'routes':
      return a(
        '세 갈래 이정표',
        s.relics.length === 3
          ? '세 유물이 떨리며 언덕으로 이어지는 길을 밝힌다.'
          : '나무판 셋이 서로 다른 방향을 가리킨다. 유물 하나를 얻을 때마다 다른 지역의 적도 강해진다.',
        'sign',
        ...['bog', 'mtn', 'eyewood', ...(s.relics.length === 3 ? ['hill'] : [])].map((id, i) => [
          areas[id][0],
          i === 3 ? '잿빛 탑으로' : relicNames[i] + (s.relics.includes(i) ? ' · 획득' : ' '),
          'go:' + id,
        ]),
        back,
      );
    case 'boards':
      return a(
        '물 위를 걷는 법',
        '뻐끔거리는 거머리 아래로 널빤지들이 흩어졌다. 발을 헛디디면 거머리 떼가 달려들 것이다.',
        'leech',
        t('널빤지를 건너뛴다', 1, 13, 'done:boards', 'leechHit', '실패 시 피해 3과 전투'),
        ['거머리를 먼저 걷어낸다', '전투 · 안전한 진입', () => fight('leech', 'done:boards')],
      );
    case 'ghost':
      return a(
        '늪 망령의 초롱불',
        '초롱불이 안개 속에서 흔들린다. “그레타를 찾느냐? 거짓을 담은 솥에는 아무것도 비치지 않아.”',
        'wraith',
        t('망령을 달랜다', 5, 13, 'done:ghost', 'fight:wraith:done:ghost', '실패 시 전투'),
        ['등불을 빼앗는다', '전투', () => fight('wraith', 'done:ghost')],
      );
    case 'witch':
      return a(
        '마녀 그레타  ·  첫 번째 시험',
        '“한 솥만 참말을 한다. 왼쪽은 ‘열쇠는 내 안에’, 가운데는 ‘열쇠는 왼쪽에’, 오른쪽은 ‘열쇠는 내 안에 없다’고 하지. 어디에 손을 넣겠느냐?”',
        'witch',
        ['왼쪽 솥', '오답 시 체력 −4', 'cauldronFail'],
        ['가운데 솥', '오답 시 체력 −4', 'stone'],
        ['오른쪽 솥', '오답 시 체력 −4', 'cauldronFail'],
        t('진실을 꿰뚫어 본다', 3, 12, 'stone', 'cauldronFail'),
      );
    case 'stone':
      return a(
        '두 번째 시험  ·  닻돌',
        '“이번에는 네 힘을 보마. 검은 물 밑의 닻돌을 끌어올려라.” 뿌리들이 밧줄처럼 팽팽해진다.',
        'witch',
        t('단숨에 들어 올린다', 0, 13, 'guardian', 'stoneFail', '실패 시 체력 −4'),
        [
          '지렛대로 천천히 민다',
          '파티 체력 −2 확정',
          () => {
            cost(2);
            story('guardian');
          },
        ],
      );
    case 'guardian':
      return a(
        '세 번째 시험  ·  썩은 숨',
        '“방패는 마지막까지 버티는 자의 것.” 진흙이 솟구쳐 거인의 형상이 된다. 세 라운드마다 모두가 건강 판정을 해야 한다.',
        'guardian',
        ['늪지기에 맞선다', '건강 DC 13 · 광역 피해 2d6', () => fight('guardian', 'shield')],
      );
    case 'shield':
      return a('그레타의 인정', '늪지기가 진흙으로 녹아내린다. 차갑고도 단단한 기운이 손끝을 감싼다.', 'witch', [
        '재의 방패를 받는다',
        relicFx[0],
        () => {
          mark('witch');
          acquire(0);
        },
      ]);
    case 'miner':
      return a(
        '녹슨 곡괭이',
        '“고블린 대장이 브론의 모루를 훔쳤소! 토린이란 꼬마가 뒤를 쫓았는데, 박쥐 떼를 지나서부터 발자국이 끊겼지.”',
        'miner',
        ['토린을 찾는다', '', 'done:miner'],
      );
    case 'bats':
      return a(
        '천장이 움직인다',
        '작은 발자국이 검은 날갯짓 아래로 이어진다. 소리를 죽이거나 견고한 벽을 등지고 맞설 수 있다.',
        'bat',
        t('숨을 죽이고 지나간다', 1, 13, 'done:bats', 'fight:bat:done:bats'),
        ['벽을 등지고 싸운다', '선제 피해 4', () => fight('bat', 'done:bats', 4)],
      );
    case 'torin':
      return a(
        '무너진 갱도  ·  토린',
        '“여기예요! 모루를 가져간 놈이 바위를 굴렸어요. 이 틈만 넓히면 브론 아저씨에게 갈 수 있어요.”',
        'boy',
        t('바위를 옮긴다', 0, 12, 'done:torin', 'fee', '실패 시 피해 3'),
        t('받침목을 세운다', 3, 12, 'done:torin', 'fee', '실패 시 피해 3'),
      );
    case 'bron':
      return a(
        '대장장이 브론',
        '“대장 그라크는 세 굴 중 하나에 있어. 녀석의 쇠어금니를 가져와 주게. 그 용철을 벼려 용살의 검을 만들어 주지.”',
        'smith',
        ['망치 소리를 좇는다', '세 갱도 조사', 'done:bron'],
      );
    case 'tunnels':
      return a(
        '모루 소리가 울린다',
        '서로 다른 발자국이 세 갈래로 흩어진다. 병사들을 물리치고 그라크의 행방을 알아내자.',
        'door',
        ...tunnels
          .map((name, i) => [name, enemies[['scout', 'guard', 'nest'][i]][0], 'hunt:' + i])
          .filter((_, i) => !s.tunnels.includes(i)),
        back,
      );
    case 'clue':
      return a(
        '남겨진 단서',
        '버려진 쪽지에는 이렇게 적혀 있다. “대장이 ' +
          (s.hideout === 0 ? '사슬을 걷어라' : s.hideout === 1 ? '횃불을 더 밝혀라' : '낙석을 치워라') +
          '고 했다.”',
        'scout',
        ['다른 길을 돌아본다', '단서 기억하기', 'tunnels'],
        back,
      );
    case 'found':
      return a(
        '고블린 대장 그라크',
        '부서진 문 뒤로 브론의 모루가 보인다. 쇠어금니를 드러낸 그라크가 거대한 망치를 쳐든다.',
        'grak',
        ['모루를 되찾는다', '3라운드마다 기절 공격', () => fight('grak', 'grakTooth')],
      );
    case 'forge':
      return a(
        '다시 타오르는 용광로',
        '“그 어금니를 이리 주게. 용철을 녹이기에는 이 모루가 딱이지.” 브론이 시뻘겋게 달군 쇠를 꺼낸다.',
        'smith',
        [
          '검을 벼린다',
          relicFx[1],
          () => {
            mark('forge');
            acquire(1);
          },
        ],
      );
    case 'logger':
      return a(
        '나무꾼의 경고',
        '“나무에 눈 하나가 새겨져 있으면 고르그의 땅이오. 낮엔 굴에서 자지만 밤이 되면 굶주려 마을로 내려오지.”',
        'woodman',
        ['표식을 뒤쫓는다', '', 'done:logger'],
      );
    case 'watch':
      return a(
        '숲의 눈',
        '나무마다 새겨진 눈이 일제히 움직인다. 시선 끝에 쏟아진 수레와 묵직한 발자국이 보인다.',
        'eyeRelic',
        t('수레에서 기름병을 찾는다', 4, 12, 'oil', 'done:watch', '성공 시 20금'),
        ['발자국을 따라간다', '', 'done:watch'],
      );
    case 'oil':
      return a('수레 밑의 주머니', '수레바퀴 사이에 작은 금화 주머니가 끼어 있었다.', 'chest', [
        '챙긴다',
        '20금',
        () => {
          s.gold += 20;
          finish('watch');
        },
      ]);
    case 'ambush':
      return a(
        '낮의 기습, 밤의 매복',
        '지금 굴에 들어가면 트롤은 잠들어 있다. 밤까지 기다리면 주민의 도움을 받을 수 있지만 트롤이 더 강해진다.',
        'woodman',
        ...['trollcave', 'eyewood_n'].map((id, i) => [
          i ? '밤에 매복한다' : '낮에 굴을 습격한다',
          i ? '함정 3종 · 적 체력 +20%, 피해 +2' : '보물과 기습 · 소음 2회 주의',
          () => {
            f.night = !!i;
            f.route = id;
            travel(id);
          },
        ]),
        back,
      );
    case 'bones':
      return a(
        '소리 나는 뼛조각',
        '바닥 가득 깨진 뼈가 흩어져 있다. 두 번의 소음이면 고르그가 잠에서 깬다.',
        'trap',
        t('발끝으로 살금살금 걷는다', 1, 13, 'done:bones', 'caveNoise', '실패 시 소음 +1'),
        ['바닥을 치우며 간다', '소음 +1', 'caveNoise'],
      );
    case 'treasure':
      return a(
        '녹슨 보물상자',
        '자물쇠에 방울이 달렸다. 안에는 금화와 오래된 영웅의 장비가 있다.',
        'chest',
        t('조심스럽게 자물쇠를 딴다', 1, 14, 'takeChest', 'chestNoise', '실패해도 획득 · 소음 +1'),
        ['그대로 지나간다', '소음 없음', 'done:treasure'],
      );
    case 'sleep':
    case 'hungry': {
      let hit = f.night ? f.damage || 0 : s.noise < 2 ? 15 : 0;
      return a(
        f.night ? '굶주린 눈동자' : s.noise < 2 ? '잠든 거인' : '깨어난 거인',
        '초록 불꽃이 외눈에서 피어오른다. 고르그는 라운드가 끝날 때마다 체력을 6 회복한다. 횃불로 지지면 세 라운드 동안 재생을 막을 수 있다.',
        'troll',
        [hit ? '기습을 시작한다' : '정면으로 맞선다', '선제 피해 ' + hit, () => fight('troll', 'eye', hit)],
      );
    }
    case 'snare':
      return a(
        '첫 번째 함정',
        '덩굴과 나뭇가지로 트롤의 발목을 묶을 수 있을 듯하다.',
        'trap',
        t('올가미를 만든다', 1, 12, 'snared', 'done:snare', '성공 시 선제 피해 9'),
      );
    case 'pitch':
      return a(
        '기름 냄새',
        '마을에 남은 기름 한 통을 사서 길에 뿌리면 진입로를 불태울 수 있다.',
        'fire',
        [
          '기름을 구입한다',
          '12금 · 선제 피해 13',
          () => {
            s.gold -= 12;
            f.damage = (f.damage || 0) + 13;
            finish('pitch');
          },
          s.gold < 12,
        ],
        ['금화를 아낀다', '', 'done:pitch'],
      );
    case 'helpers':
      return a(
        '마지막 횃불',
        '“우리가 뭘 할 수 있겠소?” 모인 주민들의 손이 떨린다.',
        'villager',
        t('함께 싸우자고 설득한다', 5, 12, 'team', 'done:helpers', '성공 시 선제 피해 10'),
        ['주민을 대피시킨다', '', 'done:helpers'],
      );
    case 'eye':
      return a('거인의 마지막 눈물', '고르그가 쓰러진 자리에서 보석 하나가 빛난다.', 'eyeRelic', [
        '진실의 눈을 집는다',
        relicFx[2],
        () => {
          mark(f.night ? 'hungry' : 'sleep');
          acquire(2);
        },
      ]);
    case 'gate':
      return a(
        '잿빛 탑의 봉인',
        '“나는 나무를 먹고, 바람을 마시며, 물 한 방울에도 목숨을 잃는다. 나는 무엇인가?”',
        'door',
        ['불', '수수께끼에 답한다', 'openGate'],
        ['재', '수수께끼에 답한다', 'wrong'],
        t('자물쇠를 딴다', 1, 13, 'openGate', 'wrong'),
        t('문을 밀어젖힌다', 0, 15, 'openGate', 'wrong'),
      );
    case 'wrong':
      return a('움직이지 않는 문', '푸른 글씨가 지워지더니 다시 같은 수수께끼가 떠오른다.', 'door', [
        '다시 살핀다',
        '',
        'gate',
      ]);
    case 'hall':
      return a(
        '광신도의 홀',
        '재를 뒤집어쓴 이들이 마지막 계단을 가로막는다. “잿날개께 모든 것이 돌아가리라!”',
        'cultist',
        ['돌파한다', '피격 시 화상', () => fight('cultist', 'done:hall')],
      );
    case 'library':
      return a('도서관의 마지막 장', '그을린 기록에 용의 왼쪽 가슴이 그려져 있다.', 'merchant', [
        '고문서를 해독한다',
        '용 방어도 −2 · 약점 중복 불가',
        () => {
          f.weak = true;
          finish('library');
        },
      ]);
    case 'altar':
      return a('무명의 사당', '작은 촛불 네 개가 기울지도 않고 타고 있다.', 'shieldRelic', [
        '사당에서 쉰다',
        '모두 회복 · 행운 토큰 +1',
        () => {
          rest();
          s.luck++;
          finish('altar');
        },
      ]);
    case 'dragon':
      return a(
        '잿날개 바르쿠스',
        '“재 속에서 또 기어 나왔구나. 이번에는 무엇을 지키려 하느냐?” 세 유물이 일제히 울기 시작한다.',
        'dragon',
        ['잿날개와 맞선다', '검 +2d6 · 숨결 반감 · 방어도 −' + (f.weak ? 4 : 2), () => fight('dragon')],
        back,
      );
    case 'victory': {
      let { name, xp, after } = s.reward;
      return a(
        '전리품  ·  ' + name,
        '장비를 파티 가방에 넣었다. 전투 경험치 +' + xp + ' · 파티 체력 32% 회복',
        'chest',
        ['계속하기', 'Lv. ' + s.level, after],
      );
    }
    case 'defeat':
      return a(
        '다시 일어설 시간',
        '꺼져 가는 의식 속에서 오르나의 목소리가 들린다. “아직 불씨가 남아 있구나.”',
        'orna',
        [
          '전투에 재도전',
          '체력 회복 · 소모품은 유지되지 않음',
          () => {
            rest();
            let b = s.retry;
            fight(b.id, b.after, b.opening);
          },
        ],
        [
          '마을로 귀환',
          '체력 회복 · 장비 정비',
          () => {
            rest();
            travel('village');
          },
        ],
      );
    case 'dawn':
      return a(
        '새벽  ·  불씨골의 첫 햇살',
        '잿빛 탑 위로 해가 떠올랐다. 밤새 내리던 재가 멎고, 오르나의 식은 화로에 다시 불이 붙는다. “돌아왔구나, 우리의 용사들.”',
        'orna',
        [
          '마을로 돌아간다',
          '보수 100금 · 탐험 계속',
          () => {
            rest();
            travel('village');
          },
        ],
        ['여정을 마친다', '시작 화면', 'ending'],
      );
    default:
      return a('숨 고르기', '다시 길을 나설 시간이다.', 'sign', go);
  }
}

const icons = {
  sword:
    'M1 1h2v1H1zM13 1h2v1H13zM1 2h3v1H1zM12 2h3v1H12zM2 3h3v1H2zM11 3h3v1H11zM3 4h3v1H3zM10 4h3v1H10zM4 5h3v1H4zM9 5h3v1H9zM5 6h6v1H5zM6 7h4v1H6zM2 8h1v1H2zM6 8h4v1H6zM13 8h1v1H13zM2 9h2v1H2zM5 9h6v1H5zM12 9h2v1H12zM3 10h4v1H3zM9 10h4v1H9zM4 11h2v1H4zM10 11h2v1H10zM3 12h4v1H3zM9 12h4v1H9zM2 13h2v1H2zM6 13h1v1H6zM9 13h1v1H9zM12 13h2v1H12zM1 14h2v1H1zM13 14h2v1H13z',
  book: 'M1 2h5v1h1v1h2V3h1V2h5v11h-5v1H6v-1H1zm2 2v7h3v1h1V6H6V5H5V4zm10 0h-3v1H9v7h1v-1h3z',
  group:
    'M6 1h4v1h1v4h-1v1H6V6H5V2h1zM1 4h3v4H1zm11 0h3v4h-3zM6 8h4v1h1v1h1v4H4v-4h1V9h1zM1 9h2v4H0v-3h1zm12 0h2v1h1v3h-3z',
  audio: 'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm9-1h1v1h1v4h-1v1h-1zm2-3h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
  muted:
    'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm9-1h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z',
  full: 'M1 1h5v2H3v3H1zm9 0h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3z',
  gear: 'M6 1h4v2h2V2h2v2h-1v2h2v4h-2v2h1v2h-2v-1h-2v2H6v-2H4v1H2v-2h1v-2H1V6h2V4H2V2h2v1h2zM7 5v1H6v1H5v2h1v1h1v1h2v-1h1V9h1V7h-1V6H9V5z',
  close:
    'M2 2h2v1h1v1h1v1h1v1h2V5h1V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v-1H7v1H6v1H5v1H4v1H2v-2h1v-1h1v-1h1v-1h1V7H5V6H4V5H3V4H2z',
  bag: 'M5 1h6v2h2v2h1v9H2V5h1V3h2zm2 2v1h2V3zM4 7v1h3v2h2V8h3V7z',
  map: 'M1 3h2V2h2V1h1v1h2v1h2V2h2V1h3v12h-2v1h-2v1h-1v-1H8v-1H6v1H4v1H1zm3 1H3v8h1zm3 1v6h2V5zm5-1v8h1V4z',
  left: 'M10 2h3v2h-2v2H9v2H7v1h2v2h2v2h2v2h-3v-1H8v-2H6v-2H4V7h2V5h2V3h2z',
  right: 'M3 2h3v1h2v2h2v2h2v3h-2v2H8v2H6v1H3v-2h2v-2h2V9h2V8H7V6H5V4H3z',
};
const ico = (name) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill-rule="evenodd" d="' +
  icons[name] +
  '"/></svg>';
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[q],
  );
const btn = (id, label, cls = '', disabled = false, extra = '') =>
  '<button type="button" data-do="' +
  id +
  '" class="' +
  cls +
  '" ' +
  (disabled ? 'disabled ' : '') +
  extra +
  '>' +
  label +
  '</button>';
const sq = (id, name, label) =>
  btn(id, ico(name), 'sq', false, 'title="' + label + '" aria-label="' + label + '"');
const scene = $('#scene'),
  ctx = scene.getContext('2d'),
  ui = $('#ui'),
  sheet = $('#sheet'),
  tools = $('#tools');
// The classic Pages build has a different campaign schema. Keep local v3.2 saves intact.
const published = location.hostname === 'kaiwork0825-lang.github.io';
const SAVE = published ? 'ashwing-tower-tome-v1' : 'ashwing-tower-save-v3';
function get(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function put(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
let s = null,
  mode = 'title',
  muted = get('ash-mute') ?? false,
  reduced = get('ash-motion') ?? matchMedia('(prefers-reduced-motion:reduce)').matches;
let room = null,
  overlay = '',
  tr = null,
  saveError = false;
function topTools() {
  tools.innerHTML =
    mode === 'title'
      ? [
          sq('sound', muted ? 'muted' : 'audio', muted ? '소리 켜기' : '소리 끄기'),
          sq('settings', 'gear', '설정'),
          sq('full', 'full', '전체 화면'),
        ].join('')
      : '';
}
function title() {
  mode = 'title';
  s = null;
  overlay = '';
  sheet.innerHTML = '';
  document.body.className = 'intro';
  ui.innerHTML =
    '<div class="home"><canvas id="cover" width="254" height="318" aria-hidden="true"></canvas><canvas width="73" height="24" id="crest"></canvas><h1><canvas aria-label="잿날개의 탑" id="logo" width="118" height="30"></canvas></h1><div class="english"><i></i>ASHWING TOWER<i></i></div><div class="menus">' +
    btn('new', ico('sword') + '새 모험', 'primary') +
    btn('load', ico('book') + '이어하기', '', !get(SAVE)?.party) +
    btn('online', ico('group') + '온라인 협동') +
    '</div></div><span class="version">v3.3</span>' +
    (published && get('ashwing-tower-save-v3')?.screen === 'game'
      ? '<a class="oldSave" href="/ashwing-tower/classic.html">이전판 이어하기</a>'
      : '');
  logo();
  crest();
  paintCover();
  topTools();
  window.sound?.music('title');
}
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  if (ms - last < 1000 / (mode === 'play' && s?.phase === 'walk' ? 62 : reduced ? 18 : 36)) return;
  let dt = Math.min(0.12, (ms - last) / 1000);
  last = ms;
  let t = reduced ? 0 : ms / 1000,
    home = mode !== 'play',
    w = Math.round((288 * scene.clientWidth) / scene.clientHeight);
  w = clamp(w, home ? 320 : 275, 850);
  if (scene.width !== w || scene.height !== 288) {
    scene.width = w;
    scene.height = 288;
  }
  if (home) splash(ctx, t);
  else {
    drawWorld(ctx, t, dt);
    if (!reduced && shopPage === 'forge' && s.node === 'shopgran' && !s.forge) {
      const anvil = $('.anvil');
      if (anvil) paintForge(anvil, forgeItem(forgeSelection), -1);
    }
  }
}
title();
requestAnimationFrame(frame);

// UI helpers and party setup
let selected = ['warrior'],
  nicks = {},
  userCode = '',
  bagIndex = 0,
  tipTimer,
  autoTimer,
  previousEvent = -1,
  shopPage = 'buy';
const hosting = () => !room || room.isHost,
  seat = () => room?.seat ?? 0;
const controls = (i = s.active) => !room || room.seat === i || (hosting() && !room.players[i]?.connected);
const phaseFree = () => s?.phase === 'walk' || s?.node?.startsWith('shop');
function toast(text) {
  let el = $('#notice');
  el.textContent = text;
  el.classList.add('shown');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => el.classList.remove('shown'), 2600);
}
function closeSheet() {
  overlay = '';
  sheet.innerHTML = '';
}
function modal(id, label, content, wide = false) {
  stopWalk();
  overlay = id;
  sheet.innerHTML =
    '<div class="veil"><section class="panel modal page-' +
    id +
    ' ' +
    (wide ? 'wide' : '') +
    '" role="dialog" aria-modal="true"><header><h2>' +
    label +
    '</h2>' +
    sq('close', 'close', '닫기') +
    '</header>' +
    content +
    '</section></div>';
  paintThumbs();
}
function thumb(id, h, w = 42, H = 40, cls = '') {
  return (
    '<canvas class="thumb ' +
    cls +
    '" width="' +
    w +
    '" height="' +
    H +
    '" data-sprite="' +
    id +
    '" data-index="' +
    (h ? s.party.indexOf(h) : -1) +
    '"></canvas>'
  );
}
function paintThumbs() {
  for (let el of $$('canvas[data-sprite]')) {
    let h = s?.party[+el.dataset.index];
    let c = el.getContext('2d');
    c.clearRect(0, 0, el.width, el.height);
    sprite(c, el.dataset.sprite, el.width / 2, el.height - 3, h ? outfit(h, 0) : {});
  }
}
function setup(online = false) {
  mode = online ? 'online' : 'setup';
  topTools();
  setupFolio(online);
}
function lobby() {
  if (!room) return;
  modal(
    'lobby',
    '모험가 대기실',
    '<div class="code">방 코드　<strong>' +
      esc(room.code) +
      '</strong></div><p>' +
      esc(room.message) +
      '</p>' +
      room.players
        .map(
          (p) =>
            '<div class="line">' +
            thumb(p.hero, null, 42, 40, 'tiny') +
            '<b>' +
            esc(p.nick) +
            '</b><span>' +
            classes[p.hero].name +
            '</span><small>' +
            (p.seat === 0 ? '방장' : p.connected ? '접속 중' : '연결 끊김') +
            '</small></div>',
        )
        .join('') +
      '<p class="desc">현재 ' +
      room.players.length +
      ' / 4명 · 같은 버전으로 접속하세요.</p>' +
      (room.isHost
        ? btn('launch', '함께 출발', 'primary stretch', room.players.length < 2)
        : '<p>방장이 모험을 시작하면 함께 출발합니다.</p>'),
  );
}
function network(host) {
  let hero = selected[0],
    nick = nicks[hero]?.trim() || classes[hero].name;
  room = new Room({
    onRoster() {
      if (mode !== 'play') lobby();
      else if (s) render(true);
    },
    onStatus(status, msg) {
      if (status === 'error') {
        toast(msg);
        if (mode !== 'play') {
          room = null;
          setup(true);
        } else exitGame();
        return;
      }
      if (mode !== 'play') lobby();
      else toast(msg);
    },
    onState(state) {
      if (state.phase === 'ending') {
        exitGame();
        return;
      }
      if (mode !== 'play') {
        mode = 'play';
        closeSheet();
        topTools();
        document.body.className = '';
        previousEvent = -1;
      }
      if (followMotion(state)) return;
      resetWalker();
      s = state;
      walkNumber = Math.max(walkNumber, s.ack?.[seat()] || 0);
      if ((!phaseFree() || s.forge) && ['map', 'bag', 'journal'].includes(overlay)) closeSheet();
      render();
    },
    onAction(by, act) {
      if (s && act?.rev === s.rev && typeof act.id === 'string') {
        if (act.id === 'stride') remoteStride(by, act.data);
        else dispatch(act.id, by, act.data);
      }
    },
    onPose(by, data) {
      if (s?.phase !== 'roll' || (monsterRoll(s.roll) ? 0 : s.active) !== by) return false;
      tr?.pose(data);
    },
  });
  if (host) room.host(nick, hero);
  else room.join(userCode, nick, hero);
}
function startGame(g) {
  s = g;
  mode = 'play';
  previousEvent = -1;
  visArea = '';
  resetWalker();
  document.body.className = '';
  closeSheet();
  topTools();
  render();
}
function exitGame() {
  stopWalk();
  clearTimeout(autoTimer);
  tr?.destroy();
  tr = null;
  room?.leave();
  room = null;
  mode = 'title';
  closeSheet();
  title();
}
function settings() {
  modal(
    'settings',
    '설정',
    '<div class="line"><b>음악과 효과음</b>' +
      btn('sound', ico(muted ? 'muted' : 'audio') + (muted ? '꺼짐' : '켜짐')) +
      '</div><div class="line"><b>모션 줄이기</b>' +
      btn('motion', reduced ? '켜짐' : '꺼짐') +
      '</div><div class="line"><b>화면 크기</b>' +
      btn('full', ico('full') + '전체 화면') +
      '</div>' +
      btn('guide', ico('book') + '플레이 방법', 'stretch') +
      (s
        ? '<hr><small>' +
          (room
            ? '방 ' +
              room.code +
              ' · ' +
              room.players.filter((p) => p.connected).length +
              '명 접속 중 · ' +
              (hosting() ? '방장이 자동 저장합니다.' : '방장이 진행을 저장합니다.')
            : saveError
              ? '저장 공간을 사용할 수 없습니다.'
              : '진행 상황은 이 브라우저에 자동 저장됩니다.') +
          '</small>' +
          btn('quit', '시작 화면으로', 'stretch')
        : ''),
  );
}
function guide() {
  modal(
    'guide',
    '플레이 방법',
    '<h3>탐험</h3><p>방향키나 아래 화살표를 누르는 동안 걷습니다. 이름표를 눌러 그곳까지 걸어갈 수도 있습니다. 대상에 가까워지면 나타나는 가운데 버튼이나 Space를 눌러 상호작용하세요. 지나온 지역은 지도로 다시 갈 수 있습니다.</p><h3>판정</h3><p>주사위를 잡고 흔들다가 놓거나 던지기를 누르세요. 주사위 눈과 보정치의 합이 목표치(DC) 이상이면 성공합니다. 뜨거워진 주사위도 확률은 같습니다.</p><h3>전투</h3><p>명중 판정 후 피해를 굴립니다. 적의 명중과 피해는 몬스터가 직접 굴립니다. 저항 판정은 각 영웅이 맡습니다. 전투가 끝나면 오른쪽 상자까지 걸어가 전리품을 챙기세요. 특기와 기술서는 전투마다 충전됩니다. 비전투 판정 전에는 위쪽 영웅을 눌러 대표를 바꿀 수 있습니다.</p><p>주변 사냥으로 경험치와 장비를 더 얻을 수 있습니다. 의뢰품과 현상금은 마을 게시판에서 정산하세요.</p><h3>장비 강화</h3><p>대장장이 그란의 강화 탭에서 거래 영웅이 장착한 장비나 파티 가방의 장비를 선택하세요. 성공하면 한 단계 오르고, 보존되면 그대로입니다. 한 단계 하락하거나 장비가 파괴될 수도 있습니다. 시도할 때마다 금화가 소모되니 비용과 확률을 확인하세요.</p><p class="desc">← → 또는 A D 이동 · Space 상호작용과 던지기 · 숫자 1~7 선택 · Esc 설정과 닫기</p>' +
      btn('settings', '설정으로', 'stretch'),
  );
}
function confirmBox(id, label, text, ok) {
  modal(
    id,
    label,
    '<p>' + text + '</p><div class="flex">' + btn('close', '취소') + btn(ok, '확인', 'primary') + '</div>',
  );
}
function atlas() {
  const path = [
    'village',
    'forest',
    'fork',
    'bog',
    'roots',
    'mtn',
    'warren',
    'eyewood',
    s.flags.route || 'trollcave',
    'hill',
    'tower',
    'nest',
  ];
  showAtlas(path);
}
function journal() {
  showChronicle();
}
function taskHint(k) {
  return s.flags['reward' + k]
    ? '완료'
    : s.requests.includes(k)
      ? '마을 게시판에서 보상 받기'
      : errands[k]?.[1] || ['잿빛 숲길', '썩은 뿌리 굴', '고블린 갱도', '탑 아래 언덕'][bounties.indexOf(k)];
}
function itemText(i) {
  return '<span style="color:' + colors[i.rank] + '">' + esc(itemName(i)) + '</span>';
}

// Shops and notice board
function stock() {
  let id = s.node.slice(4),
    h = current(),
    rows = [],
    goods = (label, desc, price, take, disabled = false, art = null) =>
      rows.push({ label, desc, price, take, disabled, art });
  if (id === 'board') {
    for (let key of allTasks) {
      let done = s.flags['reward' + key],
        num = errands[key] ? 30 : 45;
      goods(
        taskName(key),
        taskHint(key),
        -num,
        () => {
          s.flags['reward' + key] = true;
          s.bag.push(item(rng(4), 2));
          s.gold += num;
          note('의뢰 완료 · 희귀 장비와 ' + num + '금 획득', 'coin');
        },
        done || !s.requests.includes(key),
      );
    }
    return rows;
  }
  if (id === 'inn')
    goods(
      '화롯가에서 휴식',
      '모두 완전히 회복',
      0,
      rest,
      s.party.every((u) => u.hp === maxHP(u)),
    );
  if (['inn', 'moro'].includes(id)) {
    goods('회복 물약', '체력 2d4+2 회복', 12, () => s.potions++, false, 'potion');
    goods('행운 토큰', '실패한 판정 다시 던지기', 30, () => s.luck++, false, 'luck');
  }
  if (id !== 'inn') {
    for (let rank of id === 'moro' ? [3, 4] : [0, 1, 2])
      for (let slot of id === 'gran' ? [0, 1, 2] : id === 'celin' ? [0, 1, 3] : [0, 1, 2, 3]) {
        let alias =
          id === 'celin'
            ? [
                ['떡갈나무 지팡이', '수정 지팡이', '별빛 지팡이'],
                ['수련자 법의', '마도사의 법의', '은하의 법의'],
              ][slot]?.[rank]
            : null;
        let it = item(slot, rank, alias);
        goods(itemText(it), effect(it), prices[rank], () => s.bag.push(it), false, it);
      }
    if (
      (id === 'gran' && ['warrior', 'rogue'].includes(h.hero)) ||
      (id === 'celin' && ['mage', 'cleric'].includes(h.hero)) ||
      id === 'moro'
    )
      skills[h.hero].forEach(([name, desc], i) =>
        goods(
          '기술서 · ' + name,
          h.skills.includes(i) ? '이미 습득함' : desc,
          35 + i * 20,
          () => h.skills.push(i),
          h.skills.includes(i),
          'book',
        ),
      );
  }
  return rows;
}
function shopHTML() {
  const id = s.node.slice(4);
  if (id !== 'board') return merchantHTML(id);
  const rewards = stock()
    .map(({ label, desc, price, disabled }, i) =>
      btn('buy-' + i, `<div>${label}<small>${desc}</small></div><b>+${-price}금</b>`, '', !controls() || disabled),
    )
    .join('');
  return `<div class="veil store"><section class="panel modal wide">
    <header><h2>마을 의뢰 게시판</h2><span class="gold">${s.gold}금</span>${sq('leave', 'close', '나가기')}</header>
    <p>대상을 처치하거나 물건을 찾은 뒤 여기서 금화와 희귀 장비를 받으세요.</p>
    <div class="wares">${rewards}</div>
    <footer>${btn('leave', '길로 돌아가기', 'stretch')}</footer>
  </section></div>`;
}
function hud() {
  let h = current(),
    b = s.battle,
    objective = s.chest
      ? '반짝이는 전리품 상자를 여세요.'
      : s.area === 'fork' && s.relics.length === 3
        ? '세 유물이 모였습니다. 언덕으로 향하세요.'
        : s.area === 'trollcave'
          ? '소음 ' + s.noise + ' / 2　' + areas[s.area][2]
          : areas[s.area][2];
  return (
    '<div class="hud"><div class="bar"><div class="place">' +
    ico('map') +
    '<b>' +
    areas[s.area][0] +
    '</b><span class="gold">유물 ' +
    s.relics.length +
    '/3</span></div><div class="funds"><span class="gold">' +
    iconFor('gold') +
    s.gold +
    '금</span><span>' +
    iconFor('potion') +
    '물약 ' +
    s.potions +
    '</span><span>' +
    iconFor('luck') +
    '행운 ' +
    s.luck +
    '</span></div><div class="tools">' +
    sq('map', 'map', '세계 지도') +
    sq('journal', 'book', '모험 일지') +
    sq('bag', 'bag', '가방과 장비') +
    sq('settings', 'gear', '설정') +
    '</div></div><div class="party">' +
    s.party
      .map((u, i) =>
        btn(
          'lead-' + i,
          thumb(u.hero, u, 42, 40, 'tiny') +
            '<div><b>' +
            esc(u.nick) +
            '</b> <small>Lv.' +
            s.level +
            '</small><div class="meter"><i style="width:' +
            (100 * u.hp) / maxHP(u) +
            '%"></i></div><small>HP ' +
            u.hp +
            '/' +
            maxHP(u) +
            '　AC ' +
            ac(u) +
            '</small></div>',
          i === s.active ? 'selected' : '',
          false,
          'title="대표 영웅 선택"',
        ),
      )
      .join('') +
    '</div>' +
    (s.phase === 'walk' ? '<span class="objective">' + objective + '</span>' : '') +
    '</div>' +
    (b
      ? '<div class="enemy panel"><div><span class="gold">' +
        b.name +
        '</span>　AC ' +
        b.ac +
        '</div><div class="meter"><i style="width:' +
        (100 * b.hp) / b.max +
        '%"></i></div>HP ' +
        b.hp +
        ' / ' +
        b.max +
        '　·　' +
        b.round +
        '라운드' +
        (b.scorched ? '　재생 차단 ' + b.scorched + 'R' : b.hooks.regen ? '　재생 6' : '') +
        (b.poison ? '　독 ' + b.poison : '') +
        '</div>'
      : '')
  );
}
function foot(text = '') {
  return (
    '<div class="foot">' +
    (room && !controls() ? '<span class="gold">' + esc(current().nick) + ' 님의 차례</span>　' : '') +
    esc(text) +
    '</div>'
  );
}
function walkHTML() {
  const drink = s.chest
    ? '<span class="gold">획득 경험치 +' + s.chest.xp + '</span>'
    : btn(
        'drink',
        iconFor('potion') + '물약 ' + s.potions,
        'mini',
        !controls() || !s.potions || current().hp === maxHP(current()),
      );
  return `<div id="tags"></div><div class="reading"><section class="dock panel walking">
    <div class="leafLeft trail">
      <h2>${ico('map')} ${areas[s.area][0]}</h2>
      <div class="direction">
        ${btn('prev', ico('left') + '<span>왼쪽</span>', 'stride', false, 'aria-label="왼쪽으로 걷기"')}
        ${btn('next', '<span>오른쪽</span>' + ico('right'), 'stride', false, 'aria-label="오른쪽으로 걷기"')}
      </div>
      ${foot('← → 길게 눌러 걷기　·　Space 상호작용')}
    </div>
    <div class="leafRight encounters">
      <div id="proximity" aria-live="polite"></div>
      <div class="walkFooter">${!s.chest && patrols[s.area] ? btn('patrol', ico('sword') + '주변 사냥', 'mini', !controls()) : ''}${drink}</div>
    </div>
  </section></div>`;
}
function choice(label, desc, id, i, disabled = false, cls = '') {
  return btn(
    id,
    '<span class="key">' +
      (i + 1) +
      '</span><div>' +
      esc(label) +
      (desc ? '<small>' + esc(desc) + '</small>' : '') +
      '</div>',
    'answer ' + cls,
    disabled || !controls(),
  );
}
function storyHTML() {
  if (s.node.startsWith('shop')) return shopHTML();
  let { title, body, choices, actor } = sceneData();
  return (
    '<div class="reading"><section class="dock panel storyBook"><div class="leafLeft">' +
    bookHeading(actor, areas[s.area][0]) +
    '<h2>' +
    title +
    '</h2>' +
    (s.node === 'victory' || (s.node === 'dawn' && s.reward?.dragon)
      ? '<div class="prize" style="--rarity:' +
        colors[s.reward.i.rank] +
        '">' +
        iconFor(s.reward.i) +
        '<div>' +
        itemText(s.reward.i) +
        '<small>' +
        ranks[s.reward.i.rank] +
        ' ' +
        slots[s.reward.i.slot] +
        ' · ' +
        effect(s.reward.i) +
        '</small></div>' +
        iconFor('gold') +
        '+' +
        s.reward.gold +
        '</div>'
      : '') +
    '<p>' +
    esc(body) +
    '</p></div><div class="leafRight"><div class="choices count' +
    choices.length +
    '">' +
    choices
      .map(([label, desc, , off], i) => choice(label, desc, 'choice-' + i, i, off, i === 0 ? 'emphasis' : ''))
      .join('') +
    '</div>' +
    foot() +
    '</div></section></div>'
  );
}
function battleHTML() {
  let h = current(),
    j = classes[h.hero],
    b = s.battle;
  let acts = [
    [j.attack, '명중 ' + sgn(atk(h)) + ' · 1d' + j.weapon + sgn(mod(h, j.stat) + gear(h, 0)), 'attack'],
    [j.special + ' ×' + h.sp, j.desc, 'special', !h.sp],
    ...h.skills.map((i) => [...skills[h.hero][i].slice(0, 2), 'skill' + i, h.used.includes(i)]),
    ['물약 ×' + s.potions, '2d4+2 회복', 'potion', !s.potions || h.hp >= maxHP(h)],
  ];
  if (b.id === 'troll' && !b.torchUsed) acts.splice(2, 0, ['횃불 일격', '필중 1d4 · 재생 3라운드 차단', 'torch']);
  return (
    '<div class="reading"><section class="dock panel combat"><div class="leafLeft">' +
    bookHeading(b.id, b.name) +
    '<h2>' +
    esc(h.nick) +
    '의 차례 <small>　' +
    b.round +
    '라운드' +
    (b.bless ? '　축복 ' + b.bless : '') +
    (b.shield ? '　방어 +' + b.shield : '') +
    '</small></h2><p class="desc">' +
    esc(s.log[0] || '공격할 기술을 선택하세요.') +
    '</p></div><div class="leafRight"><div class="choices count' +
    acts.length +
    '">' +
    acts.map(([name, desc, id, off], i) => choice(name, desc, id, i, off, i === 0 ? 'emphasis' : '')).join('') +
    '</div>' +
    foot() +
    '</div></section></div>'
  );
}
function rangesHTML(d) {
  const minimum = rollTarget(d);
  if (minimum === null) return '';
  const foe = d.job === 'foe',
    attack = d.job === 'attack' || foe;
  const values = (a, z) => (a > z ? '없음' : a === z ? a : a + '~' + z);
  const chance = 100 * (1 - Math.pow((minimum - 1) / 20, d.adv ? 2 : 1));
  return (
    '<div class="chances">' +
    '<span class="hitRange">' +
    (foe ? '명중' : '성공') +
    ' <b>' +
    values(minimum, 20) +
    '</b></span>' +
    '<span class="missRange">' +
    (foe ? '빗나감' : '실패') +
    ' <b>' +
    values(1, minimum - 1) +
    '</b></span>' +
    '<span class="odds">' +
    (attack ? '명중률' : '성공률') +
    ' <b>' +
    Number(chance.toFixed(2)) +
    '%</b></span></div>'
  );
}
function rollHTML() {
  const d = s.roll,
    auto = monsterRoll(d),
    h = current();
  const formula =
    [...new Set(d.dice)].map((v) => d.dice.filter((x) => x === v).length + 'd' + v).join('+') +
    (d.bonus ? sgn(d.bonus) : '') +
    (d.adv ? ' · 높은 눈' : '');
  const actor = auto ? s.battle.name : h.nick;
  return (
    '<div class="veil tossing"><section class="panel roller ' +
    (auto ? 'enemyRoll' : '') +
    '">' +
    '<div class="rollHead"><span class="gold">' +
    (auto ? '적의 차례　' : '') +
    esc(actor) +
    '</span><span>' +
    formula +
    '</span></div>' +
    '<h2>' +
    esc(d.title) +
    (d.dc ? '　<small>' + (d.job === 'foe' || d.job === 'attack' ? 'AC ' : 'DC ') + d.dc + '</small>' : '') +
    '</h2>' +
    rangesHTML(d) +
    '<div id="traySlot" ' +
    (auto ? 'inert' : '') +
    '><canvas id="tray" aria-label="' +
    (auto ? '몬스터의 주사위' : '주사위 던지기') +
    '"></canvas></div>' +
    '<div id="rollFoot" aria-live="polite"></div></section></div>'
  );
}
function rollControls() {
  const d = s.roll,
    done = !!d.values,
    auto = monsterRoll(d),
    enemy = d.job === 'foe',
    can = controls() && !auto;
  const label = enemy
    ? d.pass
      ? '명중'
      : '빗나감'
    : auto
      ? '피해'
      : d.dc
        ? d.critical
          ? '치명타'
          : d.pass
            ? '성공'
            : '실패'
        : '결과';
  const color = (auto ? enemy && !d.pass : d.pass) ? 'var(--cyan)' : 'var(--red)';
  let html = '';
  if (done) {
    html =
      '<div class="total">' +
      (d.adv ? '최댓값(' : '') +
      d.values.join(d.adv ? ', ' : ' + ') +
      (d.adv ? ')' : '') +
      (d.bonus ? ' ' + sgn(d.bonus) : '') +
      ' = <strong>' +
      d.total +
      '</strong>　<span style="color:' +
      color +
      '">' +
      label +
      '</span></div>';
    if (!auto)
      html +=
        '<div class="flex">' +
        (d.retry ? btn('retry', '행운으로 다시 던지기 (' + s.luck + ')', '', !can) : '') +
        btn('accept', '계속하기', 'primary', !can) +
        '</div>';
  } else if (auto) {
    html = '<p class="watchRoll">' + esc(s.battle.name) + '의 ' + (enemy ? '명중' : '피해') + ' 굴림</p>';
  } else {
    html =
      '<p class="desc">' +
      (can ? '주사위를 잡고 흔들다가 놓으세요.' : esc(current().nick) + ' 님이 던질 차례입니다.') +
      '</p>' +
      btn('throw', '주사위 던지기', 'primary stretch', !can);
  }
  $('#rollFoot').innerHTML = html;
  if (done && !d.retry && hosting()) {
    autoTimer = setTimeout(
      () => {
        if (s?.roll === d && d.values) dispatch('accept', s.active, null, auto);
      },
      reduced ? 550 : 1330,
    );
  }
}
function throwTray() {
  if (!s?.roll || s.roll.values || !tr) return;
  let force = window.__dbg.fakeDice;
  if (typeof force === 'function') force = force([...s.roll.dice]);
  else if (Array.isArray(force)) force = force.splice(0, s.roll.dice.length);
  return tr.roll(force);
}
function mountTray() {
  const d = s.roll,
    auto = monsterRoll(d),
    canRoll = auto ? hosting() : controls();
  rollControls();
  tr = new DiceTray($('#tray'), {
    onSound: (n, v) => sound.fx(n, v),
    onResult: (values) => {
      if (s?.roll !== d || !canRoll) return;
      if (auto) dispatch('result', 0, values, true);
      else action('result', values);
    },
    reduced: () => reduced,
    onPose: (pose) => room?.pose(pose),
  });
  tr.set(d.dice, canRoll && !d.values, d.values);
  if (auto && hosting() && !d.values) {
    $('#tray').tabIndex = -1;
    autoTimer = setTimeout(
      () => {
        if (s?.roll === d && !d.values) throwTray();
      },
      reduced ? 120 : 470,
    );
  }
}
function save() {
  if (!hosting() || !s) return;
  saveError = !put(SAVE, s);
  if (saveError) toast('브라우저 저장 공간을 사용할 수 없습니다.');
  room?.publish(s);
}
function render(preserve = false) {
  if (!s) return;
  clearTimeout(autoTimer);
  if (s.phase === 'walk') routePoints();
  else resetWalker();
  if (!preserve) save();
  sound.music(music());
  const shop = s.node?.startsWith('shop') && s.node !== 'shopboard' ? shopViewState() : null;
  if (s.event && previousEvent !== s.event.n) {
    if (!s.forge && (previousEvent >= 0 || s.rev < 3)) {
      if (shop && s.event.fx === 'coin') shop.receipt = s.event.msg;
      else toast(s.event.msg);
      sound.fx(s.event.fx || 'click');
      liveFx = s.event.fx;
      hurtTime = performance.now();
      let n = s.event.msg.match(/(\d+) 피해|체력 ([−+]\d+)/);
      fly = n ? n[2] || '−' + n[1] : '';
    }
    previousEvent = s.event.n;
  } else if (previousEvent < 0) previousEvent = 0;
  if (s.phase === 'roll' && tr && s.roll.values && $('#rollFoot')) {
    rollControls();
    return;
  }
  tr?.destroy();
  tr = null;

  ui.innerHTML = hud() + { story: storyHTML, battle: battleHTML, walk: walkHTML, roll: rollHTML }[s.phase]();
  paintThumbs();
  paintItems(ui);
  if (shop) mountShop(shop);
  if (s.phase === 'walk') updatePrompt();
  if (s.phase === 'roll') mountTray();
  if (overlay === 'bag') inventory();
  if (overlay === 'journal') journal();
}

// All simulation changes pass through the host. UI-only panels remain local.
function action(id, data) {
  if (!s) return;
  stopWalk();
  if (id === 'interact') data = moveInfo().near?.[1];
  if (!hosting()) {
    if (!room.act({ id, data, rev: s.rev })) {
      moveGoal = null;
      toast('방장과 연결을 확인하고 있습니다.');
    }
  } else dispatch(id, seat(), data);
}
function dispatch(id, by, data, automatic = false) {
  const can = (i) => i === by || (by === 0 && (!room || !room.players[i]?.connected));
  let [key, a, z] = id.split('-'),
    index = Number(a),
    h = s.party[index],
    isShop = s.node?.startsWith('shop');
  if (s.forge) {
    if (id !== 'forgeDone' || !can(s.active)) return;
    delete s.forge;
  } else if (key === 'lead') {
    if (!h || !can(index) || s.battle || s.phase === 'roll' || !h.hp) return;
    s.active = index;
  } else if (key === 'equip' || key === 'off') {
    if (s.phase !== 'walk' || !h || !can(index) || !/^\d+$/.test(z)) return;
    let old, slot;
    if (key === 'off') {
      old = h.gear[z];
      if (!old) return;
      h.gear[z] = null;
    } else {
      let it = s.bag[z];
      if (!it) return;
      slot = it.slot;
      old = h.gear[slot];
      h.gear[slot] = it;
      s.bag.splice(+z, 1);
    }
    if (old) s.bag.push(old);
    h.hp = Math.min(maxHP(h), h.hp);
    note(key === 'off' ? '장비 해제' : '장비 장착', 'click');
  } else if (s.phase === 'walk') {
    const { near } = moveInfo();
    if (id === 'interact' && near && data === near[1]) {
      pointAction(near[1]);
    } else if (s.chest) return;
    else if (id === 'drink' && can(s.active)) drink();
    else if (id === 'patrol' && can(s.active) && patrols[s.area]) story('patrol');
    else if (key === 'travel' && s.open.includes(a)) travel(a);
    else return;
    resetWalker();
  } else if (isShop) {
    if (id === 'leave') {
      walk();
    } else if (key === 'forge') {
      if (!can(s.active) || !enhanceItem(id.slice(6))) return;
    } else if (!can(s.active) || !Number.isInteger(index)) return;
    else if (key === 'buy') {
      let row = stock()[index];
      if (!row || row.disabled || s.gold < row.price) return;
      s.gold -= Math.max(0, row.price);
      row.take();
      if (row.price >= 0)
        note(
          row.price === 0
            ? '파티가 체력을 회복했습니다.'
            : (row.art?.name || row.label) + ' 구매 · −' + row.price + '금',
          'coin',
        );
    } else if (key === 'sell' && s.bag[index] && s.node !== 'shopboard') {
      const it = s.bag[index],
        g = salePrice(it);
      s.gold += g;
      s.bag.splice(index, 1);
      note(itemName(it) + ' 판매 · +' + g + '금', 'coin');
    } else return;
  } else if (s.phase === 'roll' && monsterRoll(s.roll) ? !(automatic && hosting()) : !can(s.active)) return;
  else if (s.phase === 'story' && key === 'choice') {
    let choice = sceneData().choices[index];
    if (!choice || choice[3]) return;
    if (choice[2] === 'ending') {
      if (room && !room.isHost) return;
      if (room) {
        s.phase = 'ending';
        room.publish(s);
      }
      exitGame();
      return;
    }
    outcome(choice[2]);
  } else if (s.phase === 'battle') battleAction(id);
  else if (s.phase === 'roll') {
    if (id === 'result') {
      if (!recordRoll(data)) return;
    } else if (id === 'accept' && s.roll.values) resolveRoll();
    else if (id === 'retry' && s.roll.retry && s.luck > 0) {
      s.luck--;
      let d = s.roll;
      delete d.values;
      delete d.retry;
    } else return;
  } else return;
  s.rev++;
  render();
}
function dismiss() {
  if (overlay === 'lobby') {
    room?.leave();
    room = null;
    setup(true);
  } else if (overlay === 'setup') {
    title();
  } else if (overlay === 'overwrite') setup(mode === 'online');
  else closeSheet();
}
function click(id) {
  if (id === 'close') return dismiss();
  if (id === 'sound') {
    muted = !muted;
    put('ash-mute', muted);
    sound.mute(muted);
    topTools();
    if (overlay === 'settings') settings();
    return;
  }
  if (id === 'motion') {
    reduced = !reduced;
    put('ash-motion', reduced);
    settings();
    return;
  }
  if (id === 'full') {
    try {
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast('브라우저에서 전체 화면을 지원하지 않습니다.'));
    } catch {
      toast('이 브라우저에서는 전체 화면을 지원하지 않습니다.');
    }
    return;
  }
  if (id === 'settings') return settings();
  if (id === 'guide') return guide();
  if (id === 'quit')
    return confirmBox(
      'quit',
      '모험 중단',
      room
        ? hosting()
          ? '방을 닫으면 모두 연결이 끊어집니다. 저장된 파티는 혼자 이어갈 수 있습니다.'
          : '방에서 나가시겠습니까?'
        : '자동 저장한 뒤 시작 화면으로 돌아갑니다.',
      'exit',
    );
  if (id === 'exit') return exitGame();
  if (id === 'new' || id === 'online') {
    selected = ['warrior'];
    nicks = {};
    userCode = '';
    return setup(id === 'online');
  }
  if (id === 'load') {
    try {
      let g = restore(get(SAVE));
      if (g) return startGame(g);
    } catch {
      exitGame();
    }
    return toast('저장된 모험을 읽을 수 없습니다.');
  }
  if (id.startsWith('select-')) {
    let k = id.slice(7);
    selected = mode === 'online' ? [k] : selected.includes(k) ? selected.filter((u) => u !== k) : [...selected, k];
    return setup(mode === 'online');
  }
  if (id === 'start' && get(SAVE)?.party)
    return confirmBox('overwrite', '새 모험 시작', '이전 자동 저장이 새 모험으로 교체됩니다.', 'begin');
  if (id === 'start' || id === 'begin')
    return startGame(createGame(selected.map((hero) => ({ hero, nick: nicks[hero]?.trim() }))));
  if (id === 'host' && get(SAVE)?.party)
    return confirmBox(
      'overwrite',
      '온라인 협동',
      '방장으로 출발하면 이전 자동 저장이 새 모험으로 교체됩니다.',
      'makehost',
    );
  if (id === 'host' || id === 'makehost' || id === 'join') return network(id !== 'join');
  if (id === 'launch' && room?.isHost && room.players.length > 1) {
    room.lock(true);
    return startGame(createGame(room.players));
  }
  if (!s) return;
  if (id === 'prev' || id === 'next') {
    if (s.phase === 'walk' && !overlay) {
      startStride(id === 'prev' ? -1 : 1);
      stopWalk();
    }
    return;
  }
  if (id.startsWith('point-') && s.phase === 'walk') {
    const pt = moveInfo().allowed.find((p) => p[0] === +id.slice(6));
    if (pt) {
      stopWalk();
      moveGoal = pt[0];
    }
    return;
  }
  if (id === 'map') return atlas();
  if (id === 'bag') {
    bagIndex = room ? seat() : s.active;
    return inventory();
  }
  if (id.startsWith('bagtab-')) {
    bagIndex = Number(id.split('-')[1]);
    return inventory();
  }
  if (id === 'journal') return journal();
  if (id === 'throw') {
    if (!monsterRoll(s.roll) && controls()) return throwTray();
    return;
  }
  if (id.startsWith('pick-') && shopPage === 'forge' && !s.forge && s.node === 'shopgran') {
    forgeSelection = id.slice(5);
    return render(true);
  }
  if (id === 'buytab' || id === 'selltab' || (id === 'forgetab' && s.node === 'shopgran')) {
    shopPage = id.slice(0, -3);
    return render(true);
  }
  if (id.startsWith('travel-')) closeSheet();
  if (id.startsWith('lead-') && s.phase === 'battle') {
    bagIndex = +id.split('-')[1];
    return inventory();
  }
  action(id);
}
window.__dbg = { fakeDice: null };
document.addEventListener('pointerdown', () => sound.unlock(), { passive: true });
document.addEventListener('input', (e) => {
  let el = e.target;
  if (el.dataset.nick) nicks[el.dataset.nick] = el.value;
  if (el.id === 'roomCode') userCode = el.value.toUpperCase().trim();
});
document.addEventListener('click', (e) => {
  let el = e.target.closest('button[data-do]');
  if (el && !el.disabled) {
    if (el.getAttribute('aria-disabled') === 'true') return;
    if (el.classList.contains('stride') && e.detail > 0) return;
    const turn = /^(new|online|bag|map|journal|start|choice-\d+)$/.test(el.dataset.do);
    sound.fx(turn ? 'page' : 'click', turn ? 1 : 0.6);
    click(el.dataset.do);
  } else if (e.target === sheet.firstElementChild && overlay) dismiss();
});
document.addEventListener('keydown', (e) => {
  sound.unlock();
  let key = e.key;
  if (key === 'Escape') {
    if (overlay) dismiss();
    else if (s?.forge) {
      if ($('[data-do="forgeDone"]:enabled')) action('forgeDone');
    } else if (s?.node?.startsWith('shop')) action('leave');
    else settings();
    return;
  }
  if (e.target.tagName === 'INPUT' || overlay || !s || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.target.closest('.bazaar')) {
    if (e.target.matches('[role="tab"]') && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) {
      e.preventDefault();
      const tabs = [...$$('.tradeTab')];
      const dir = key === 'ArrowRight' ? 1 : -1;
      const next =
        key === 'Home'
          ? 0
          : key === 'End'
            ? tabs.length - 1
            : (tabs.indexOf(e.target) + tabs.length + dir) % tabs.length;
      click(tabs[next].dataset.do);
    }
    return;
  }
  let id;
  if (key === ' ' || (s.phase === 'walk' && e.code === 'KeyE')) {
    e.preventDefault();
    id = s.phase === 'roll' ? (s.roll.values ? 'accept' : 'throw') : s.phase === 'walk' ? 'interact' : null;
  }
  let dir = directionKey(e);
  if (dir && s.phase === 'walk') {
    e.preventDefault();
    walkKeys.set(e.code || e.key, dir);
    startStride(dir);
    return;
  }
  if (/^[1-7]$/.test(key)) id = $$('.answer')[+key - 1]?.dataset.do;
  if (id) {
    e.preventDefault();
    let el = $('[data-do="' + id + '"]');
    if (el && !el.disabled) click(id);
  }
});
sound.mute(muted);

function directionKey(e) {
  if (e.code === 'KeyA' || e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') return -1;
  if (e.code === 'KeyD' || e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') return 1;
  return 0;
}
document.addEventListener('keyup', (e) => {
  if (!walkKeys.delete(e.code || e.key)) return;
  stride = Array.from(walkKeys.values()).at(-1) || 0;
  if (!stride) flushMotion(true);
});
document.addEventListener('pointerdown', (e) => {
  let el = e.target.closest('button.stride');
  if (!el || e.button !== 0 || overlay || s?.phase !== 'walk') return;
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  walkPtr = e.pointerId;
  startStride(el.dataset.do === 'prev' ? -1 : 1);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(name, (e) => {
    if (walkPtr === e.pointerId) stopWalk();
  });
window.addEventListener('blur', stopWalk);
window.addEventListener('pagehide', stopWalk);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopWalk();
});

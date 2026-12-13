// Equipment sockets, shared pack and inspection. Art is drawn at native pixel resolution.
const rarityInk = ['#524034', '#21613c', '#1b4e83', '#6e3283', '#a7470f'];
function iconFor(it, ghost = false) {
  if (typeof it === 'string') it = { slot: it };
  return (
    '<canvas class="itemArt" aria-hidden="true" width="32" height="32" data-art="' +
    it.slot +
    '" data-rank="' +
    (it.rank || 0) +
    '" data-name="' +
    esc(it.name) +
    '" ' +
    (ghost ? 'data-ghost' : '') +
    '></canvas>'
  );
}
function paintItems(root = document) {
  for (const el of root.querySelectorAll('.itemArt')) {
    const d = el.dataset,
      c = el.getContext('2d');
    c.clearRect(0, 0, 32, 32);
    drawItem(c, { slot: d.art, rank: +d.rank, name: d.name }, 16, 16, { ghost: el.hasAttribute('data-ghost') });
  }
}
// Moonlit stone arch with a raised plinth and twin braziers
function dressingRoom(h) {
  const el = $('#doll'),
    c = el.getContext('2d'),
    p = paint(c, 863);
  const { W, H, r, box, oval, poly, glow, ln, fade, stars, pine } = p,
    x = W / 2;
  fade(0, H, ['#0e1a36', '#345787', '#64aece', '#243456']);
  stars(95, 76);
  glow(x, 41, 40, '#c0fcff', 0.45);
  oval(x, 37, 15, 15, '#9ce6f7');
  oval(x, 37, 14, 14, '#cdf6fc');
  for (let i = 0; i < 15; i++) box(52 + r(36), 27 + r(24), 5 + r(15), 1, '#ffffff35');
  for (let i = 0; i < 28; i++) pine(20 + r(W - 40), 79, 9 + r(24), '#203559');
  for (let i = 0; i < 32; i++) pine(24 + r(W - 48), 78, 6 + r(20), '#14243f');
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i) {
      c.translate(W, 0);
      c.scale(-1, 1);
    }
    for (let y = 0; y < 80; y += 6) {
      let end = y < 32 ? x - Math.round((y / 32) ** 0.53 * 27) : x - 27;
      box(0, y, end, 6, '#0a1022');
      for (let u = -r(9); u < end; u += 12) {
        box(u, y, Math.min(11, end - u), 5, ['#161f36', '#212a40', '#19233d'][r(3)]);
        box(u, y, Math.min(11, end - u), 1, '#2b3752');
      }
      if (y < 32) box(end, y, 2, 6, '#597898');
    }
    for (let j = 0; j < 3; j++) {
      for (let yy = 0; yy < 35; yy++) {
        let a = x - Math.round(Math.sqrt(yy / 34) * 28) - j * 2;
        box(a, yy, 2, 1, ['#6994ae', '#131d38', '#38475c'][j]);
      }
    }
    for (let j = 0; j < 9; j++)
      box(
        x - 35 + j,
        34,
        1,
        44,
        ['#0e1324', '#28314d', '#283850', '#1e2640', '#0f162e', '#2d3952', '#364460', '#537290', '#26354b'][j],
      );
    for (let y of [31, 34, 70, 73]) {
      box(x - 36, y, 12, 3, '#10172e');
      box(x - 36, y, 12, 1, '#596683');
      box(x - 32, y + 1, 5, 1, '#a57848');
    }
    // Tiny hanging pennants
    const u = x - 44;
    poly([u - 5, 2, u + 5, 2, u + 5, 31, u, 39, u - 5, 31], '#642337');
    ln(u - 5, 31, u, 39, '#cb9256');
    ln(u + 5, 31, u, 39, '#cb9256');
    box(u - 1, 3, 2, 20, '#8f313b');
    poly([u, 16, u + 3, 21, u, 27, u - 3, 21], '#d09355');
    box(u, 17, 1, 7, '#ffd771');
    c.restore();
  }
  box(0, 78, W, 32, '#0d1326');
  for (let y = 78; y < H; y += 4)
    for (let u = r(12) - 14; u < W; u += 15) box(u, y, 14, 3, ['#222e45', '#172139', '#24314f'][r(3)]);
  for (let d of [-1, 1]) {
    let u = x + d * 27;
    box(u - 2, 58, 5, 20, '#11182a');
    box(u - 1, 57, 2, 19, '#716059');
    for (let y of [58, 62, 73, 76]) box(u - 3, y, 7, 1, '#d79c55');
    glow(u, 55, 17, '#ff8f38', 0.5);
    fireFX(c, u, 57, d * 2, 0.67);
  }
  for (let j = 0; j < 3; j++) {
    let y = 89 - j * 3,
      a = 33 - j * 3;
    oval(x, y, a, 7, '#0b1322');
    oval(x, y - 2, a, 7, '#4a5771');
    oval(x, y - 3, a - 1, 6, j === 2 ? '#34465e' : '#1e2b48');
  }
  oval(x, 80, 21, 4, '#bf9655');
  oval(x, 80, 20, 3, '#222237');
  oval(x, 80, 15, 2, '#0b1220');
  for (let j = 0; j < 31; j++) box(24 + r(90), r(92), 1, 1, '#ffd891');
  const shade = c.createLinearGradient(0, 0, W, 0);
  ['#080d20ea', '#0e132939', '#0a102100', '#0e132939', '#080d20ea'].forEach((k, i) =>
    shade.addColorStop(i / 4, k),
  );
  box(0, 0, W, H, shade);
  sprite(c, h.hero, x, 79, { ...outfit(h, 0), scale: 2 });
}
function forgeBadge(it) {
  return forgeLevel(it) ? '<b class="forgePlus" aria-hidden="true">+' + it.plus + '</b>' : '';
}
function packItem(el) {
  if (!el) return null;
  return el.hasAttribute('data-worn') ? s.party[bagIndex].gear[+el.dataset.socket] : s.bag[+el.dataset.pack];
}
function inspectGear(el) {
  const info = $('#gearInfo');
  if (!info || !el) return;
  const it = packItem(el),
    worn = el.hasAttribute('data-worn');
  const slot = +el.dataset.socket,
    old = s.party[bagIndex].gear[slot];
  for (let socket of $$('.socket')) socket.classList.toggle('matched', +socket.dataset.socket === slot && !worn);
  for (let cell of $$('.packCell.inspected')) cell.classList.remove('inspected');
  if (!worn) el.classList.add('inspected');
  if (!it) {
    info.innerHTML =
      iconFor({ slot }, true) + '<div><b>' + slots[slot] + '</b><small>장착한 장비가 없습니다.</small></div>';
  } else {
    let diff = (itemPower(it) - itemPower(old)) * (it.slot === 3 ? 4 : 1);
    const comp = worn
      ? '장착 중'
      : !old
        ? '장착 가능'
        : diff === 0
          ? '같은 성능'
          : '<span style="color:' +
            (diff > 0 ? 'var(--cyan)' : 'var(--red)') +
            '">교체 시 ' +
            sgn(diff) +
            '</span>';
    info.innerHTML =
      iconFor(it) +
      '<div><b style="color:' +
      rarityInk[it.rank] +
      '">' +
      esc(itemName(it)) +
      '</b> <small>' +
      ranks[it.rank] +
      ' ' +
      slots[slot] +
      '</small><div>' +
      effect(it) +
      '　' +
      comp +
      '</div></div>' +
      '<span class="sellValue"><small>판매가</small>' +
      iconFor('gold') +
      salePrice(it) +
      '</span>';
  }
  paintItems(info);
}
function inventory() {
  const h = s.party[bagIndex],
    j = classes[h.hero],
    writable = s.phase === 'walk' && controls(bagIndex);
  const scroll = $('.packGrid')?.scrollTop || 0,
    top = $('.armory .leaves')?.scrollTop || 0;
  const tabs = s.party
    .map((u, i) =>
      btn(
        'bagtab-' + i,
        thumb(u.hero, u, 42, 40, 'tiny') + '<span>' + esc(u.nick) + '</span>',
        i === bagIndex ? 'selected' : '',
        false,
        'title="' + esc(u.nick) + '" aria-pressed="' + (i === bagIndex) + '"',
      ),
    )
    .join('');
  const slotHTML = (slot) => {
    let it = h.gear[slot],
      label = slots[slot],
      title = it ? itemName(it) + ' · ' + effect(it) : '미장착';
    return btn(
      'off-' + bagIndex + '-' + slot,
      '<span class="socketName">' +
        label +
        '</span><span class="slotFrame">' +
        iconFor(it || { slot }, !it) +
        forgeBadge(it) +
        '</span><span class="gearName">' +
        esc(it?.name || '') +
        '</span>',
      'socket socket' + slot + (it ? ' filled' : ' empty'),
      false,
      'style="--rarity:' +
        (it ? rarityInk[it.rank] : '#806343') +
        '" data-socket="' +
        slot +
        '" data-worn aria-label="' +
        label +
        ' ' +
        esc(title) +
        (it && writable ? ' 해제' : '') +
        '" aria-disabled="' +
        (!it || !writable) +
        '" draggable="' +
        !!(it && writable) +
        '"',
    );
  };
  const bag = s.bag
    .map((it, i) =>
      btn(
        'equip-' + bagIndex + '-' + i,
        iconFor(it) +
          forgeBadge(it) +
          (itemPower(h.gear[it.slot]) < itemPower(it) ? '<span class="better" aria-hidden="true"></span>' : ''),
        'packCell filled',
        false,
        'style="--rarity:' +
          rarityInk[it.rank] +
          '" data-pack="' +
          i +
          '" data-socket="' +
          it.slot +
          '" aria-label="' +
          esc(itemName(it)) +
          ' ' +
          effect(it) +
          (writable ? ' 장착' : '') +
          '" aria-disabled="' +
          !writable +
          '" draggable="' +
          writable +
          '"',
      ),
    )
    .join('');
  const free = Math.max(24, Math.ceil(s.bag.length / 6) * 6) - s.bag.length;
  const xp0 = xpTable[s.level - 1],
    xp1 = xpTable[s.level],
    pct = xp1 ? (100 * (s.xp - xp0)) / (xp1 - xp0) : 100;
  const stockBar = [
    ['gold', '금화', s.gold],
    ['potion', '물약', s.potions],
    ['luck', '행운', s.luck],
  ]
    .map(([id, name, v]) => '<span>' + iconFor(id) + name + ' <b>' + v + '</b></span>')
    .join('');
  const view =
    '<div class="kit leaves"><div class="gearSide">' +
    '<div class="heroTabs" role="group" aria-label="영웅 선택">' +
    tabs +
    '</div>' +
    '<div class="identity"><div><b>' +
    esc(h.nick) +
    '</b> <small>' +
    (j.name === h.nick ? '' : j.name) +
    '　Lv. ' +
    s.level +
    '</small></div><small>' +
    s.xp +
    ' / ' +
    (xp1 ?? 'MAX') +
    ' XP</small></div>' +
    '<div class="xpStrip"><div style="width:' +
    pct +
    '%"></div></div>' +
    '<div class="dressing"><canvas id="doll" aria-label="' +
    j.name +
    '" width="148" height="100"></canvas>' +
    [0, 1, 2, 3].map(slotHTML).join('') +
    '</div>' +
    '<div class="vitals"><span>체력 <b>' +
    h.hp +
    ' / ' +
    maxHP(h) +
    '</b></span><span>방어도 <b>' +
    ac(h) +
    '</b></span><span>명중 <b>' +
    sgn(atk(h)) +
    '</b></span></div>' +
    '<div class="attributes">' +
    stats.map((k, i) => '<span>' + k + '<b>' + j.stats[i] + '</b></span>').join('') +
    '</div>' +
    '<div class="skillLine">' +
    iconFor('book') +
    '<b>기술서</b><small>' +
    (h.skills.length ? h.skills.map((i) => skills[h.hero][i][0]).join(' · ') : '습득한 기술 없음') +
    '</small></div></div>' +
    '<div class="packSide"><div class="packHeader"><h2>' +
    iconFor('bag') +
    '파티 가방</h2><small>장비 ' +
    s.bag.length +
    '개</small></div>' +
    '<div class="stockBar">' +
    stockBar +
    '</div><div class="packGrid" aria-label="파티 가방">' +
    bag +
    '<span class="packCell blank"></span>'.repeat(free) +
    '</div>' +
    '<div id="gearInfo">' +
    iconFor('bag') +
    '<div><b>가방이 비었습니다</b><small>상점 또는 전리품 상자에서 장비를 얻으세요.</small></div></div>' +
    '<div class="kitNote">' +
    (writable
      ? matchMedia('(pointer: coarse)').matches
        ? '길게 눌러 비교 · 한 번 눌러 장착 및 해제'
        : '누르거나 끌어 장착 · 장착한 장비를 눌러 해제'
      : '탐험 중 자신이 맡은 영웅의 장비를 바꿀 수 있습니다.') +
    '</div></div></div>';
  stopWalk();
  overlay = 'bag';
  sheet.innerHTML =
    '<div class="veil armoryBg"><section class="panel modal armory" role="dialog" aria-modal="true" aria-label="가방과 장비">' +
    sq('close', 'close', '닫기') +
    view +
    '</section></div>';
  paintThumbs();
  paintItems(sheet);
  dressingRoom(h);
  inspectGear(sheet.querySelector('.packCell.filled') || sheet.querySelector('.socket.filled'));
  $('.packGrid').scrollTop = scroll;
  $('.armory .leaves').scrollTop = top;
}
let draggingGear = null;
for (const name of ['pointerover', 'focusin', 'pointerdown'])
  sheet.addEventListener(name, (e) => {
    const el = e.target.closest('[data-socket]');
    if (el && !draggingGear && !el.contains(e.relatedTarget)) inspectGear(el);
  });
sheet.addEventListener('dragstart', (e) => {
  const el = e.target.closest('[data-socket]');
  if (!el || el.getAttribute('aria-disabled') === 'true') return;
  draggingGear = el;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', el.dataset.do);
  inspectGear(el);
});
function gearTarget(target) {
  if (!draggingGear || !draggingGear.isConnected) return null;
  if (draggingGear.hasAttribute('data-worn')) return target.closest('.packGrid');
  return target.closest('.socket[data-socket="' + draggingGear.dataset.socket + '"]');
}
sheet.addEventListener('dragover', (e) => {
  if (gearTarget(e.target)) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }
});
sheet.addEventListener('drop', (e) => {
  if (!gearTarget(e.target)) return;
  e.preventDefault();
  const id = draggingGear.dataset.do;
  draggingGear = null;
  click(id);
});
document.addEventListener('dragend', () => (draggingGear = null));

// Hold to read a comparison on touch screens without committing an equipment change.
let inspectPointer = null;
sheet.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-socket]');
  inspectPointer = el && e.pointerType === 'touch' ? { el, down: performance.now() } : null;
});
sheet.addEventListener(
  'click',
  (e) => {
    const p = inspectPointer;
    inspectPointer = null;
    if (p && p.el.contains(e.target) && performance.now() - p.down >= 380) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true,
);
sheet.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-socket]')) e.preventDefault();
});

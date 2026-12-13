// A miniature illustration on the right page. Selected adventurers join the same landscape.
function partyVignette(el, party) {
  const c = el.getContext('2d');
  const { W, H, r, box, ln, oval, fade, poly, glow, pine, cloud, ridge } = paint(c, 409);
  const ink = '#492b33';
  fade(0, H, ['#908598', '#efad74', '#ffd88d', '#e8bc7d', '#513437']);
  oval(109, 26, 18, 18, '#ffe09c');
  oval(109, 26, 16, 16, '#fff1bd');
  glow(108, 26, 42, '#fff3b5', 0.72);
  cloud(13, 6, 46, 6, '#fec48773', '#ffeeaa66');
  cloud(25, 19, 63, 4, '#ffe8a261');
  cloud(150, 21, 32, 4, '#ffe8a261');
  for (let i = 0; i < 4; i++) {
    const x = 62 + r(30),
      y = 8 + r(12);
    ln(x - 3, y - 1, x, y + 1, ink);
    ln(x, y + 1, x + 2, y - 1, ink);
  }
  ridge(29, 8, 30, '#bc7866', '#a9685d', '#f8bf80');
  ridge(39, 5, 17, '#946166', '#805360', '#cc795c');
  // The distant citadel and its pennant.
  function turret(x, y, w, h) {
    const a = x - w,
      b = x + w;
    box(a, y, w * 2 + 1, h, '#624153');
    box(a, y, w - 1, h, '#945657');
    box(a, y, 1, h, '#fbaf73');
    box(b, y, 1, h, ink);
    for (let j = 4; j < h - 1; j += 6) {
      box(x - 2, y + j, 1, 3, '#ffcf81');
      box(x + 1, y + j, 1, 3, ink);
    }
    box(a - 1, y, 2 * w + 3, 2, ink);
    poly([a - 2, y, x, y - w * 2 - 2, b + 2, y], ink);
    ln(a - 1, y - 1, x, y - w * 2 - 2, '#f99f6d');
  }
  turret(154, 25, 3, 17);
  turret(149, 15, 4, 27);
  turret(143, 22, 3, 19);
  turret(139, 29, 2, 13);
  box(149, 1, 1, 7, ink);
  poly([149, 1, 141, 2, 149, 4], '#a33332');
  for (let j = 0; j < 60; j++) {
    const x = r(W);
    pine(x, 53, 7 + r(13) + Math.max(0, (30 - Math.abs(145 - x)) * 0.26), '#673e49', '#b76750');
  }
  for (let x of [11, 20, 27, 164, 177, 187]) pine(x, 58, 18 + r(24), ink, '#96514b');
  for (let i = 0; i < 80; i++) box(r(W), 33 + r(21), 1, 1, '#ffd58162');
  for (let x = 0; x < W; x++) {
    const y = 52 + Math.round(Math.sin(x * 0.13) + r(2));
    box(x, y, 1, H - y, ink);
    box(x, y, 1, 1, '#d17b4a');
  }
  for (let j = 0; j < 94; j++) box(r(W), 55 + r(7), r(8) + 1, 1, r(3) ? '#824342' : '#c88048');
  // Ragged wash ending at the page rather than a rectangular frame.
  c.globalCompositeOperation = 'destination-out';
  for (let x = 0; x < W; x++) {
    const depth = 7 * (Math.abs(x - W / 2) / (W / 2)) ** 5 + 1;
    box(x, 0, 1, depth + r(4), 'black');
    box(x, H, 1, -depth - r(4), 'black');
  }
  for (let y = 0; y < H; y++) {
    const depth = 18 * (Math.abs(y - H / 2) / (H / 2)) ** 4;
    box(0, y, depth + r(5), 1, 'black');
    box(W, y, -depth - r(5), 1, 'black');
  }
  c.globalCompositeOperation = 'source-over';
  party.forEach((id, i) => {
    const x = W / 2 + 32 * (i - (party.length - 1) / 2);
    oval(x, 56, 13, 2, '#150f26a6');
    sprite(c, id, x, 56, { glow: true });
  });
}

function setupFolio(online) {
  const oldScroll = $('.partyFolio .leaves')?.scrollTop || 0;
  const focus = $('.partyFolio :focus')?.dataset.do;
  const classesHTML = Object.entries(classes)
    .map(([id, j]) => {
      const active = selected.includes(id);
      const defense = j.ac + (id === 'warrior' ? 0 : Math.floor((j.stats[1] - 10) / 2));
      const hp = maxHP({ hero: id, gear: [] }, 1);
      return btn(
        'select-' + id,
        `<span class="portrait">${thumb(id)}</span>
      <span class="heroInk"><span><b>${j.name}</b><small>HP ${hp}　AC ${defense}</small></span>
      <strong>${j.special}</strong><small>${j.desc}</small></span>
      <span class="inkSeal" aria-hidden="true"></span>`,
        'classcard' + (active ? ' selected' : ''),
        false,
        'aria-pressed="' + active + '"',
      );
    })
    .join('');
  const entries = selected
    .map(
      (k) => `<label class="nick">
    <b>${classes[k].name}</b><input data-nick="${k}" value="${esc(nicks[k] ?? '')}" placeholder="영웅 이름" maxlength="8" aria-label="${classes[k].name} 이름"></label>`,
    )
    .join('');
  const form = online
    ? `<div class="enroll">${btn('host', '방 만들기', 'primary')}
      <div><input id="roomCode" value="${esc(userCode)}" maxlength="6" placeholder="방 코드 6자리" aria-label="방 코드">${btn('join', '참가하기')}</div>
    </div>`
    : btn('start', ico('sword') + '모험 시작 · ' + selected.length + '인', 'primary', !selected.length);
  const saveWarning = get(SAVE)?.party
    ? '<small class="saveInk">' +
      (online ? '방장으로 출발하면' : '새 모험을 시작하면') +
      ' 이전 자동 저장이 교체됩니다.</small>'
    : '';
  const title = online ? '온라인 협동' : '모험가 선택';
  stopWalk();
  overlay = 'setup';
  sheet.innerHTML = `<div class="veil setupBg"><section class="panel modal partyFolio" role="dialog" aria-modal="true" aria-label="${title}">
    ${sq('close', 'close', '닫기')}
    <div class="leaves">
      <div class="roster">
        <h2>${ico('sword')}${title}</h2>
        <p>${online ? '함께 모험할 영웅 한 명을 선택하세요.' : '함께 떠날 영웅을 1~4명 선택하세요.'}</p>
        <div class="cards">${classesHTML}</div>
      </div>
      <div class="signatures">
        <h2>${ico('group')}${online ? '원정대 합류' : '원정대 명부'}</h2>
        <p>${online ? '방을 만들거나 받은 코드로 참가하세요.' : '한 기기에서 차례로 조작합니다.'}</p>
        <canvas class="partyArt" width="196" height="68" aria-hidden="true"></canvas>
        <div class="names">${entries || '<small>선택한 영웅의 이름을 여기에 적습니다.</small>'}</div>
        ${form}${saveWarning}
      </div>
    </div>
  </section></div>`;
  paintThumbs();
  partyVignette($('.partyArt'), selected);
  $('.partyFolio .leaves').scrollTop = oldScroll;
  if (focus) $('.partyFolio [data-do="' + focus + '"]')?.focus({ preventScroll: true });
}

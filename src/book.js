// Frames live outside their scrolling contents, so the stitching, gilding and gutter stay still.
(() => {
  const cache = new Map(),
    narrow = matchMedia('(max-width:760px)');
  const panels = '.modal,.dock,.roller,.bazaar:not(.cinema)';
  const paired = '.armory,.partyFolio,.bazaar,.dock,.page-map,.page-journal';
  function framePage(el) {
    if (!el?.isConnected) return;
    const art = el.previousElementSibling;
    if (!art?.matches('.binding')) return;
    const kind = !narrow.matches && el.matches(paired) ? 'spread' : 'leaf';
    const w = el.offsetWidth,
      h = el.offsetHeight;
    if (!w || !h) return;
    const unit = Math.min(2, Math.max(1.35, w / 555));
    const width = Math.round(w / unit),
      height = Math.round(h / unit);
    const key = kind + '-' + width + 'x' + height;
    art.style.width = w + 'px';
    art.style.height = h + 'px';
    if (art.dataset.key === key) return;
    let source = cache.get(key);
    if (!source) {
      source = canvas(width, height);
      drawBinding(source, kind);
      if (cache.size >= 10) cache.delete(cache.keys().next().value);
      cache.set(key, source);
    }
    art.width = width;
    art.height = height;
    art.getContext('2d').drawImage(source, 0, 0);
    art.dataset.key = key;
  }
  function attach(root) {
    let lastPage, observed;
    const size = new ResizeObserver((entries) => entries.forEach((e) => framePage(e.target)));
    const refresh = () => {
      const el = root.querySelector(panels);
      if (el === observed) return;
      size.disconnect();
      observed = el;
      if (!el) {
        lastPage = null;
        return;
      }
      const page = el.matches('.storyBook')
        ? s.node
        : el.matches('.walking')
          ? 'walk'
          : el.matches('.combat')
            ? 'combat'
            : null;
      const turn = lastPage && lastPage !== page && page;
      lastPage = page;
      const art = canvas(1, 1);
      art.className = 'binding';
      art.setAttribute('aria-hidden', 'true');
      el.classList.add('tome');
      el.before(art);
      if (el.matches('.storyBook,.combat')) drawEtching(el.querySelector('.etching'));
      framePage(el);
      size.observe(el);
      if (turn && !reduced && !narrow.matches) turnPage(el, art);
    };
    new MutationObserver(refresh).observe(root, { childList: true });
    narrow.addEventListener('change', () => framePage(observed));
  }
  attach(ui);
  attach(sheet);
  function turnPage(el, art) {
    const paper = canvas(Math.round(art.width * 0.475), art.height);
    paper.className = 'pageTurn';
    paper.setAttribute('aria-hidden', 'true');
    const c = paper.getContext('2d');
    c.drawImage(art, -Math.round(art.width / 2), 0);
    el.after(paper);
    const fx = paper.animate(
      [
        { transform: 'perspective(700px) rotateY(-8deg)', opacity: 0.85 },
        { transform: 'perspective(700px) rotateY(-84deg)', opacity: 0.92, filter: 'brightness(.8)', offset: 0.47 },
        { transform: 'perspective(700px) rotateY(-178deg)', opacity: 0 },
      ],
      { duration: 340, easing: 'ease-in-out' },
    );
    fx.onfinish = () => paper.remove();
  }
})();

function bookHeading(actor, line) {
  return `<canvas class="etching" width="82" height="82" data-actor="${esc(actor || 'fire')}" aria-hidden="true"></canvas>
    <div class="chapter">${esc(line)}<i></i></div>`;
}
// Ink miniatures derived from this encounter's actual character drawing.
function drawEtching(el) {
  const c = el.getContext('2d'),
    actor = el.dataset.actor;
  const { r, ln, oval, box, poly } = paint(c, 780);
  const ink = '#74402d';
  for (let i = 0; i < 45; i++) {
    let y = 16 + r(52),
      x = 40 - Math.sqrt(Math.max(0, 820 - (y - 41) ** 2)) + r(9);
    ln(x, y, 82 - x, y - 8, '#95472322', 1 + r(2));
  }
  oval(41, 67, 23, 3, '#622d2255');
  const layer = canvas(156, 120),
    ctx = layer.getContext('2d', { willReadFrequently: true });
  sprite(ctx, actor, 78, 112, { flip: true });
  const img = ctx.getImageData(0, 0, 156, 120),
    d = img.data;
  let l = 156,
    top = 120,
    b = 0,
    right = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    let x = (i / 4) % 156,
      y = Math.floor(i / 624);
    l = Math.min(l, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    b = Math.max(b, y);
    const v = (d[i] * 0.26 + d[i + 1] * 0.64 + d[i + 2] * 0.1) / 255;
    d[i] = 73 + 177 * v;
    d[i + 1] = 37 + 173 * v;
    d[i + 2] = 27 + 131 * v;
    d[i + 3] = v > 0.87 ? 119 : 238;
  }
  ctx.putImageData(img, 0, 0);
  const w = right - l + 1,
    h = b - top + 1,
    scale = Math.min(63 / w, 56 / h);
  if (w > 0)
    c.drawImage(
      layer,
      l,
      top,
      w,
      h,
      Math.round(41 - (w * scale) / 2),
      Math.round(67 - h * scale),
      Math.round(w * scale),
      Math.round(h * scale),
    );
  for (const side of [-1, 1]) {
    const x = 41 + side * 33;
    for (let j = 0; j < 4; j++) {
      const a = x - side * j * j,
        y = 51 + j * 5;
      ln(a, y, a - side * (j * 2 + 1), y + 5, ink);
      poly([a, y, a + side * 5, y - 5, a + side * 3, y], ink);
    }
    const y = 17 + r(14);
    box(x - 2, y, 5, 1, ink);
    box(x, y - 3, 1, 7, ink);
  }
  ln(29, 74, 53, 74, ink);
  poly([38, 74, 41, 71, 44, 74, 41, 78], ink);
}

function showAtlas(path) {
  const node = (id, i) =>
    btn(
      'travel-' + id,
      `<b>${i + 1}</b><span>${areas[id][0]}</span>`,
      id === s.area ? 'here' : '',
      !s.open.includes(id) || s.phase !== 'walk' || !!s.chest || s.area === id,
    );
  const note = s.chest
    ? '전리품 상자를 먼저 여세요.'
    : s.phase === 'walk'
      ? '지나온 지역을 누르면 이동합니다.'
      : '사건을 마치면 이동할 수 있습니다.';
  modal(
    'map',
    '세계 지도',
    `<div class="spreadCols">
    <section><h3>${ico('map')} ${areas[s.area][0]}</h3>
      <canvas id="inkChart" width="240" height="220" aria-label="잿빛 탑으로 가는 길"></canvas>
    </section>
    <section><h3>여행 경로</h3><p class="desc">${note}</p>
      <div class="itinerary">${path.map(node).join('')}</div>
      <div class="legend">${relicNames.map((name, i) => `<span class="${s.relics.includes(i) ? 'found' : ''}">${thumb(relicIcons[i], null, 42, 40, 'tiny')}${name}</span>`).join('')}</div>
    </section>
  </div>`,
    true,
  );
  paintChart(
    $('#inkChart'),
    path.indexOf(s.area) + 1,
    path.flatMap((a, i) => (s.open.includes(a) ? [i + 1] : [])),
  );
}

function showChronicle() {
  const relics = relicNames
    .map((name, i) => {
      const got = s.relics.includes(i);
      return `<div class="relicEntry ${got ? 'found' : ''}">${thumb(relicIcons[i], null, 42, 40, 'tiny')}<div>
    <b>${name}</b><small>${relicFx[i]}</small></div><small>${got ? '획득' : '미발견'}</small></div>`;
    })
    .join('');
  const quests = allTasks
    .map(
      (k) =>
        `<div class="questLine ${s.flags['reward' + k] ? 'done' : ''}"><b>${taskName(k)}</b><small>${taskHint(k)}</small></div>`,
    )
    .join('');
  const lines = s.log.map((m) => `<div class="rec">${esc(m)}</div>`).join('');
  modal(
    'journal',
    '모험 일지',
    `<div class="spreadCols">
    <section><h3>전설의 유물　${s.relics.length} / 3</h3>${relics}
    <h3>마을 의뢰</h3>${quests}</section>
    <section><h3>여정의 기록</h3><div class="logRows">${lines || '<div class="rec">불씨골에 도착했다. 재가 눈처럼 내리고 있다.</div>'}</div>
    ${s.log.length < 5 ? '<canvas class="journalStamp" width="82" height="82" data-actor="dragon" aria-hidden="true"></canvas>' : ''}
    <div class="endMark">${ico('book')}</div></section>
  </div>`,
    true,
  );
  const stamp = $('.journalStamp');
  if (stamp) drawEtching(stamp);
}

// The shop tabs and their scroll position belong to the viewer. Trades still go through dispatch.
const merchants = {
  gran: ['대장장이 그란', 'smith', '“직접 벼린 물건들이지.”'],
  celin: ['마법상인 셀린', 'merchant', '“별빛을 담은 마법을 만나 보세요.”'],
  inn: ['여관 · 꺼진 화로', 'orna', '“먼 길 떠나기 전에 쉬어 가게.”'],
  moro: ['떠돌이 상인 모로', 'merchant', '“이런 물건은 두 번 못 봐요.”'],
};

// A striped market awning, the same size as the party pack on the other tab.
const stallIcon = `<svg class="stallIcon" aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges">
  <path fill="#271129" d="M5 4h22v4h2v4h2v7h-3v10H4V19H1v-7h2V8h2z"/>
  <path fill="#9b4d27" d="M6 17h20v10H6z"/>
  <path fill="#38233a" d="M9 15h14v8H9z"/>
  <path fill="#ffca5d" d="M6 18h2v5H6zm18 0h2v5h-2zM5 23h22v2H5zM7 6h18v2H7z"/>
  <path fill="#cf363e" d="M5 9h22v4h2v4H3v-4h2z"/>
  <path fill="#ff7661" d="M5 9h22v2H5zm-2 4h26v1H3z"/>
  <path fill="#fff2bc" d="M10 9h4v6h-1v2H8v-4h2zm8 0h4v4h2v4h-5v-2h-1z"/>
  <path fill="#8f2b42" d="M3 16h5v2H3zm10 0h6v2h-6zm11 0h5v2h-5z"/>
  <path fill="#ff8854" d="M11 21h3v2h-3z"/><path fill="#8aec7e" d="M16 20h4v3h-4z"/>
</svg>`;

function tradeTab(mode, label, icon) {
  const active = shopPage === mode;
  const check = `<svg aria-hidden="true" viewBox="0 0 16 16" class="tradeCheck">
    <path d="M13 2h3v4h-2v2h-2v2h-2v2H8v2H5v-2H3v-2H1V6h3v2h2v2h1V8h2V6h2V4h2z"/>
  </svg>`;
  return btn(
    mode + 'tab',
    icon + label + (active ? check : ''),
    'tradeTab',
    false,
    `id="${mode}tab" role="tab" aria-selected="${active}" aria-controls="goods" tabindex="${active ? 0 : -1}"`,
  );
}
function tradeHero(u, i) {
  const portrait = thumb(u.hero, u, 42, 40, 'tiny') + '<span>' + esc(u.nick) + '</span>';
  if (s.party.length === 1) return '<span class="tradeHero">' + portrait + '</span>';
  return btn(
    'lead-' + i,
    portrait,
    'tradeHero',
    !u.hp || !controls(i),
    `title="${esc(u.nick)}" aria-pressed="${i === s.active}"`,
  );
}

function tradeRow({ art, label, desc, price, disabled }, i) {
  const sell = shopPage === 'sell';
  const short = !sell && s.gold < price;
  const sign = sell ? '+' : '−';
  const cost = price ? sign + price + '금' : '무료';
  const amount = price ? `<span class="tradeSign">${sign}</span>${price}금` : cost;
  const name = art?.name ? itemName(art) : label;
  const action = !price ? '휴식' : sell ? '판매' : '구매';
  const title = disabled
    ? price
      ? desc
      : '모두 건강합니다.'
    : short
      ? price - s.gold + '금 부족'
      : name + ' · ' + action + ' ' + cost;
  const icon = art
    ? iconFor(art)
    : '<canvas class="thumb" aria-hidden="true" data-sprite="fire" width="40" height="40"></canvas>';
  const detail = sell ? `<small class="tradeBase">원가 ${prices[art.rank]}금</small>` : '';
  const grade = sell ? `<small class="tradeGrade">${ranks[art.rank]} · ${slots[art.slot]}</small>` : '';
  return btn(
    shopPage + '-' + i,
    `
      <span class="tradeIcon" style="--glow:${colors[art?.rank] || '#ffc05e'}">${icon}</span>
      <span class="tradeDescription">${label}<small>${desc}</small></span>
      ${grade}<span class="tradeValue"><b class="tradeAmount">${amount}</b>${detail}</span>`,
    'tradeRow' + (short && !disabled ? ' short' : ''),
    disabled || short || !controls(),
    `title="${esc(title)}" aria-label="${esc(action + ' · ' + name + ' · ' + desc + ' · ' + cost)}"`,
  );
}

function tradeGoods() {
  const sell = shopPage === 'sell';
  const list = sell
    ? s.bag.map((it) => ({
        label: itemText(it),
        desc: effect(it),
        art: it,
        price: salePrice(it),
      }))
    : stock();
  const hint = !controls()
    ? esc(current().nick) + ' 님이 거래 중입니다.'
    : sell
      ? '미착용 장비 · 원가의 40% 지급'
      : '상품을 누르면 바로 구매합니다.';
  return `<div class="tradeSource"><b>${sell ? '파티 가방' : '상점 진열대'}<span>${list.length}</span></b><small>${hint}</small><small class="receipt" role="status"></small></div>
    <div id="goods" class="tradeList" role="tabpanel" aria-labelledby="${shopPage}tab">
      ${list.map(tradeRow).join('') || `<div class="tradeEmpty">${iconFor('bag')}<div><b>판매할 장비가 없습니다</b><small>장비를 해제하면 이곳에 표시됩니다.</small></div></div>`}
    </div>`;
}

function merchantHTML(id) {
  if (s.forge) return forgeCinema();
  const [title, , quote] = merchants[id];
  return `<div class="veil store"><section class="bazaar ${shopPage}" role="dialog" aria-modal="true" aria-labelledby="vendorTitle" data-node="${s.node}">
    <div class="shopBanner">
      <canvas width="360" height="54" aria-hidden="true"></canvas>
      <div class="shopName"><h2 id="vendorTitle">${title}</h2><span>${quote}</span></div>
    </div>
    <div class="ledgerTools">
      <div class="shopWallet"><span>보유 금화</span>${iconFor('gold')}<b>${s.gold}금</b>${sq('leave', 'close', '나가기')}</div>
      <div class="tradeTabs" role="tablist" aria-label="거래 방식">
      ${tradeTab('buy', '구매', stallIcon)}${tradeTab('sell', '판매', iconFor('bag'))}
      ${id === 'gran' ? tradeTab('forge', '강화', hammerIcon) : ''}
      </div>
    </div>
    ${shopPage === 'forge' ? forgeWorkshop() : tradeGoods()}
    <div class="tradeFooter">
      <div class="tradeParty" role="group" aria-label="거래 영웅"><small>거래 영웅</small>${s.party.map(tradeHero).join('')}</div>
      ${btn('leave', ico('left') + '돌아가기', 'tradeLeave')}
    </div>
  </section></div>`;
}

function shopViewState() {
  const previous = ui.querySelector('.bazaar');
  if (previous?.dataset.node !== s.node) {
    shopPage = 'buy';
    forgeSelection = null;
  }
  if (s.forge) {
    shopPage = 'forge';
    forgeSelection = s.forge.outcome === 'break' ? null : s.forge.key;
  }
  return {
    scroll: previous?.classList.contains(shopPage) ? ($('.forgeInventory') || $('#goods'))?.scrollTop || 0 : 0,
    focus: previous?.contains(document.activeElement) ? document.activeElement.dataset.do : null,
  };
}

function mountShop({ scroll, focus, receipt }) {
  $('.hud').inert = true;
  if (s.forge) return playForge();
  const id = s.node.slice(4);
  const canvas = $('.shopBanner > canvas');
  // Original sprite palettes stay luminous. Ink versions of the same rarity colours read on vellum.

  for (const el of $$('.bazaar .tradeDescription [style], .bazaar .forgeChoice b[style]')) {
    const rank = el.closest('button').querySelector('canvas')?.dataset.rank;
    if (rank != null) el.style.color = rarityInk[rank];
  }
  paintShopBanner(canvas, id);
  sprite(canvas.getContext('2d'), merchants[id][1], 32, 51, { scale: 1.4 });
  if (shopPage === 'forge') mountWorkshop(scroll);
  else $('#goods').scrollTop = scroll;
  if (receipt) {
    const status = $('.receipt');
    status.textContent = receipt;
    setTimeout(() => (status.textContent = ''), 2300);
  }
  if (focus?.startsWith('pick-') && shopPage === 'forge') {
    $('.forgeChoice[aria-pressed="true"]')?.focus({ preventScroll: true });
  } else if (focus?.startsWith('lead-')) {
    $('.bazaar [data-do="lead-' + s.active + '"]').focus({ preventScroll: true });
  } else {
    $('.tradeTab[aria-selected="true"]').focus({ preventScroll: true });
  }
}

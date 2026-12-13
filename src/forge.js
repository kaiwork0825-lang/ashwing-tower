// Only the selected row and the animation clock are local. The host owns the result.
let forgeSelection = null;
const hammerIcon = `<svg class="stallIcon" aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges">
 <g transform="rotate(42 16 16)">
 <path fill="#100e26" d="M13 4h6v26h-6zM4 6h24v12H4zM6 5h4v14H6zm16 0h4v14h-4z"/>
 <path fill="#944124" d="M14 16h4v13h-4z"/><path fill="#e69d48" d="M14 18h2v9h-2z"/>
 <path fill="#6f7299" d="M5 7h22v10H5z"/><path fill="#d7e7fd" d="M5 7h22v3H5z"/>
 <path fill="#404163" d="M5 15h22v2H5z"/><path fill="#ffb648" d="M7 6h3v12H7zm15 0h3v12h-3zM13 10h6v5h-6zm1 17h4v2h-4z"/>
 <path fill="#fff1a8" d="M7 6h2v4H7zm15 0h2v4h-2z"/><path fill="#e84229" d="M14 11h4v3h-4z"/>
 </g></svg>`;

function forgeChoice({ it, key }) {
  const on = key === forgeSelection;
  const level = forgeLevel(it);
  return btn(
    'pick-' + key,
    `${iconFor(it)}
    <span><b style="color:${colors[it.rank]}">${esc(it.name)}</b>
    <small>${key[0] === 'e' ? '장착 중' : '가방'} · ${slots[it.slot]}</small></span>
    <b class="forgeNumber">+${level}</b>`,
    'forgeChoice',
    false,
    `aria-pressed="${on}"`,
  );
}

function forgeChances(step) {
  return `<div class="forgeOdds" aria-label="결과별 확률">
    <div class="forgeBar" aria-hidden="true">${step.odds.map((n, i) => `<i class="${forgeOutcomes[i]}" style="width:${n}%"></i>`).join('')}</div>
    ${step.odds.map((n, i) => `<span class="${forgeOutcomes[i]}">${forgeLabels[i]}<b>${n}%</b></span>`).join('')}
  </div>`;
}

function forgeStat(before, after) {
  const power = itemPower(after) * (after.slot === 3 ? 4 : 1);
  return `${effect(before)} ${ico('right')} <b>+${power}</b>`;
}
function forgeWorkshop() {
  const entries = [
    ...current().gear.map((it, i) => ({ it, key: 'e' + i })),
    ...s.bag.map((it, i) => ({ it, key: 'b' + i })),
  ].filter((row) => row.it);
  if (!forgeItem(forgeSelection)) forgeSelection = entries[0]?.key || null;
  const it = forgeItem(forgeSelection);
  const sceneHTML = '<canvas class="anvil" width="300" height="132" aria-hidden="true"></canvas>';
  if (!it)
    return `<div id="goods" class="emptyForge" role="tabpanel" aria-labelledby="forgetab">
    ${sceneHTML}<h3>강화할 장비가 없습니다</h3><small>상점에서 장비를 구매하거나 다른 영웅을 선택하세요.</small>
    ${btn('buytab', '구매하러 가기', 'primary')}
  </div>`;
  const level = forgeLevel(it),
    step = forgeSteps[level];
  const ready = step && s.gold >= step.cost && controls();
  const warning = !controls()
    ? esc(current().nick) + ' 님이 거래 중입니다.'
    : !step
      ? '최고 단계에 도달했습니다.'
      : s.gold < step.cost
        ? step.cost - s.gold + '금 부족'
        : '파괴 시 장비가 사라집니다.';
  const target = step ? `<b> ${ico('right')} +${level + 1}</b>` : '';
  return `<div class="forgeWorkshop" id="goods" role="tabpanel" aria-labelledby="forgetab">
    <div class="forgeShelf">
      <div class="forgeListTitle">강화할 장비 <span>${entries.length}</span></div>
      <div class="forgeInventory">${entries.map(forgeChoice).join('')}</div>
    </div>
    <div class="forgeDetail">
      <div class="forgeTarget"><strong>${esc(it.name)} +${level}${target}</strong>
        <span>${step ? forgeStat(it, { ...it, plus: level + 1 }) : effect(it)}</span></div>
      ${sceneHTML}
      ${step ? forgeChances(step) : '<div class="forgeMaster">최고 강화 단계 · +' + level + '</div>'}
      <div class="forgeAction"><small>${warning}</small>
        ${btn('forge-' + forgeSelection, step ? '강화하기 · ' + step.cost + '금' : '강화 완료', 'strike', !ready)}
      </div>
    </div>
  </div>`;
}

function mountWorkshop(scroll) {
  paintForge($('.anvil'), forgeItem(forgeSelection), -1, null, reduced);
  const list = $('.forgeInventory');
  if (!list) return;
  list.scrollTop = scroll;
  $('.forgeChoice[aria-pressed="true"]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function forgeCinema() {
  const { before, cost } = s.forge;
  return `<div class="veil forging"><section class="bazaar forge cinema" data-node="shopgran" role="dialog" aria-modal="true" aria-labelledby="forgeName">
    <div class="smithTitle"><div>${hammerIcon}<b id="forgeName">${esc(itemName(before))} 강화</b></div>
    <span>${iconFor('gold')} −${cost}금</span></div>
    <canvas class="anvil" width="300" height="132" aria-hidden="true"></canvas>
    <div class="forgeShow">
      <div role="status" class="forgeMessage"><h2>담금질</h2><span class="heatMarks" aria-hidden="true"><i></i><i></i><i></i></span></div>
      ${btn('forgeDone', controls() ? '확인' : '영웅의 확인을 기다리는 중', 'strike', true)}
    </div>
  </section></div>`;
}

const forgeCues = [
  [0.38, 'forge1'],
  [0.96, 'forge2'],
  [1.54, 'forge3'],
  [1.65, 'forgeRise'],
];
const forgeTitles = { success: '강화 성공', keep: '단계 보존', down: '한 단계 하락', break: '장비 파괴' };
let showingForge;
function playForge() {
  const { before, outcome, key } = s.forge;
  const box = $('.cinema'),
    canvas = box.querySelector('canvas.anvil');
  const message = box.querySelector('.forgeMessage'),
    done = box.querySelector('.strike');
  // A player reconnecting may refresh the same dialog while it is playing.
  if (showingForge?.attempt !== s.forge) showingForge = { attempt: s.forge, start: performance.now(), cue: 0 };
  box.classList.toggle('still', reduced);
  const play = showingForge;
  const after = outcome === 'break' ? null : forgeItem(key);
  let stage = -1;
  function tick(now) {
    if (!box.isConnected) return;
    const time = Math.max(0, (now - play.start) / 1000);
    const t = reduced ? (time < 0.28 ? -1 : 4.65) : Math.min(time, 4.65);
    while (!reduced && play.cue < forgeCues.length && t >= forgeCues[play.cue][0]) {
      const [at, fx] = forgeCues[play.cue++];
      if (t - at < 0.28) sound.fx(fx);
    }
    paintForge(canvas, before, t, outcome, reduced);
    const phase = t >= 3.35 ? 5 : reduced ? 0 : play.cue;
    if (stage !== phase) {
      stage = phase;
      if (phase === 5) {
        if (!play.revealed) {
          sound.fx('forge' + outcome[0].toUpperCase() + outcome.slice(1));
          play.revealed = true;
        }
        box.classList.add(outcome, 'revealed');
        const change = after
          ? '+' + forgeLevel(before) + ' → +' + forgeLevel(after)
          : '+' + forgeLevel(before) + ' 소멸';
        const detail = !after
          ? '장비가 사라졌습니다.'
          : outcome === 'keep'
            ? effect(before) + ' 유지'
            : forgeStat(before, after);
        message.innerHTML = `<h2>${forgeTitles[outcome]}</h2>
          <div class="finalGear">${esc(before.name)} <b>${change}</b><span>${detail}</span></div>`;
      } else if (phase === 4) {
        message.innerHTML = '<h2>열기 집중</h2><div class="risingHeat"></div>';
      } else {
        message.querySelectorAll('i').forEach((el, i) => el.classList.toggle('lit', i < phase));
      }
    }
    if (t < 4.65) requestAnimationFrame(tick);
    else {
      box.classList.add('settled');
      done.disabled = !controls();
      if (!done.disabled) done.focus({ preventScroll: true });
    }
  }
  tick(performance.now());
}

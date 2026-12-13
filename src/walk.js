let visX = 0,
  visArea = '',
  facing = 1,
  moveGoal = null,
  labels = [],
  lastMark = 0,
  hurtTime = 0,
  liveFx = '',
  fly = '';
function moveInfo() {
  const pts = routePoints(),
    block = pts.findIndex((p) => p[4]);
  const allowed = pts.slice(0, block < 0 ? pts.length : block + 1);
  const left = s.chest ? s.chest.pos - 110 : 0;
  const right = s.chest ? s.chest.pos : block >= 0 ? pts[block][0] : areas[s.area][3].at(-1)[0] + 25;
  // POI anchors are just ahead of the party. Pick the nearest reachable
  // feature when two interaction radii overlap.
  let near,
    best = 31;
  for (const pt of allowed) {
    const dist = Math.abs(pt[0] + (pt[0] === 10 ? 0 : 10) - s.x);
    if (dist < best) {
      best = dist;
      near = pt;
    }
  }
  return {
    pts,
    allowed,
    near,
    left,
    right,
    prev: allowed.filter((p) => p[0] < s.x - 11).at(-1),
    next: allowed.find((p) => p[0] > s.x + 11),
  };
}
function walkBy(dx) {
  const { left, right } = moveInfo();
  s.x = clamp(s.x + dx, left, right);
}
// Motion updates travel separately from menu commands: a walking packet
// never invalidates a party member's pending interaction or equipment input.
let stride = 0,
  walkPending = 0,
  lastSend = 0,
  lastSave = 0,
  motionDirty = false,
  walkPtr = null;
const walkKeys = new Map();
let walkNumber = 0,
  pendingSteps = [];
function flushMotion(force = false) {
  if (!s || s.phase !== 'walk') return;
  const now = performance.now();
  if (!hosting()) {
    if (walkPending && (force || now - lastSend >= 55)) {
      const data = { dx: walkPending, n: ++walkNumber };
      if (room.act({ id: 'stride', rev: s.rev, data })) pendingSteps.push(data);
      walkPending = 0;
      lastSend = now;
    }
    return;
  }
  if (motionDirty && (force || now - lastSend >= 55)) {
    room?.publish(s);
    lastSend = now;
    if (force || now - lastSave >= 520) {
      lastSave = now;
      save();
      motionDirty = false;
    }
  }
}
function advance(dx) {
  let before = s.x;
  walkBy(dx);
  const moved = s.x - before;
  if (hosting()) motionDirty ||= moved !== 0;
  else walkPending += moved;
  return moved;
}
function stopWalk() {
  stride = 0;
  walkPtr = null;
  walkKeys.clear();
  moveGoal = null;
  flushMotion(true);
}
function resetWalker() {
  stride = 0;
  walkKeys.clear();
  walkPtr = null;
  moveGoal = null;
  pendingSteps = [];
  walkPending = 0;
  motionDirty = false;
}
function startStride(dir) {
  if (s?.phase !== 'walk' || overlay) return;
  stride = dir;
  moveGoal = null;
  // Even a tap entirely between two frames produces a small, bounded step.
  advance(dir * 3);
  updatePrompt();
}
function remoteStride(by, data) {
  if (s?.phase !== 'walk' || !Number.isFinite(data?.dx) || !Number.isSafeInteger(data?.n)) return;
  walkBy(clamp(data.dx, -32, 32));
  (s.ack ||= {})[by] = data.n;
  motionDirty = true;
  room.publish(s);
  lastSend = performance.now();
  updatePrompt();
}
function followMotion(next) {
  if (s?.phase !== 'walk' || next.phase !== 'walk' || s.area !== next.area || next.rev !== s.rev) return false;
  s = next;
  pendingSteps = pendingSteps.filter((m) => m.n > (s.ack?.[seat()] || 0));
  walkBy(pendingSteps.reduce((v, m) => v + m.dx, walkPending));
  updatePrompt();
  return true;
}
function updatePrompt() {
  const el = $('#proximity');
  if (!el || s.phase !== 'walk') return;
  const { near } = moveInfo(),
    id = near?.[1] || '';
  if (el.dataset.id === id) return;
  el.dataset.id = id;
  if (!near) {
    el.innerHTML =
      '<span class="travelHint">' + (s.chest ? '오른쪽 상자로 다가가세요' : '주변을 둘러보세요') + '</span>';
    return;
  }
  const verb =
    near[3] === 'chest'
      ? '열기'
      : /^[<>]/.test(id)
        ? '이동'
        : near[3] === 'sign'
          ? '길 선택'
          : ['merchant', 'smith', 'boy', 'woodman', 'miner', 'witch'].includes(near[3])
            ? '대화'
            : '살펴보기';
  el.innerHTML = btn('interact', '<span>' + near[2] + '</span><b>' + verb + '</b>', 'primary approach');
}
function tickWalk(dt) {
  if (overlay) {
    if (stride || moveGoal !== null) stopWalk();
    return;
  }
  const distance = dt * 105;
  const dx = stride ? distance * stride : moveGoal === null ? 0 : clamp(moveGoal - s.x, -distance, distance);
  if (dx) {
    const delta = advance(dx);
    if (moveGoal !== null && (Math.abs(moveGoal - s.x) < 0.001 || !delta)) {
      if (Math.abs(moveGoal - s.x) < 0.001) s.x = moveGoal;
      stopWalk();
    }
    updatePrompt();
  } else if (moveGoal !== null) stopWalk();
  flushMotion();
}
function outfit(h, t, walk = false, flip = false) {
  return {
    t,
    walk,
    flip,
    weapon: colors[h.gear[0]?.rank],
    armor: colors[h.gear[1]?.rank],
    glow: h.gear.slice(2).some((i) => i?.rank >= 2),
  };
}
function locale() {
  if (s.node === 'dawn') return 'dawn';
  if (s.area === 'village' && ['intro', 'weak', 'rumor', 'shopinn'].includes(s.node)) return 'inn';
  return s.area;
}
function music() {
  let id = locale();
  return s.battle
    ? s.battle.hooks.boss
      ? 'boss'
      : 'battle'
    : {
        dawn: 'dawn',
        village: 'inn',
        inn: 'inn',
        mtn: 'mine',
        warren: 'mine',
        bog: 'bog',
        roots: 'bog',
        eyewood_n: 'night',
        trollcave: 'night',
        forest: 'night',
        tower: 'tower',
        hill: 'tower',
        nest: 'boss',
      }[id] || 'woods';
}
function drawWorld(c, t, dt) {
  let W = c.canvas.width,
    loc = locale(),
    b = s.battle,
    isWalk = s.phase === 'walk',
    Y = 174;
  const reveal = s.node === 'victory' && s.reward;
  const cameraKey = loc + (s.chest || reveal ? '/reward' : '');
  if (visArea !== cameraKey) {
    visX = s.x;
    visArea = cameraKey;
    facing = 1;
  }
  if (isWalk) tickWalk(dt);
  const delta = (reveal?.openedAt ?? s.x) - visX,
    walking = Math.abs(delta) > 0.4;
  if (walking) facing = Math.sign(delta);
  visX += !isWalk || reduced || !room || stride || moveGoal !== null ? delta : clamp(delta, -150 * dt, 150 * dt);
  if (walking && t - lastMark > 0.24) {
    lastMark = t;
    sound.fx('step', 0.32);
  }
  let fx = performance.now() - hurtTime;
  c.save();
  if (!reduced && fx < 260 && ['hit', 'slash'].includes(liveFx)) {
    c.translate(Math.round(Math.sin(fx * 0.09) * 1.9), Math.round(Math.sin(fx * 0.06)));
  }
  if (window.scenery) scenery(c, loc, visX, t);
  else {
    c.fillStyle = '#0c1423';
    c.fillRect(0, 0, W, 288);
  }
  const { oval, glow, box, poly } = paint(c);
  labels = [];
  function body(id, x, y, opts = {}, shadow = 13) {
    oval(x, y, shadow, 3, '#03081980');
    sprite(c, id, x, y, opts);
  }
  let partyX = Math.round(W * (isWalk || reveal ? 0.39 : 0.32)),
    gap = Math.min(38, W * 0.087),
    n = s.party.length;
  const at = (i) => partyX - (n - 1 - i) * gap;
  if (isWalk) {
    let { pts, allowed, near } = moveInfo();
    for (let point of pts) {
      let [pos, id, label, skin, gate] = point,
        x = Math.round(
          pos -
            visX +
            (pos === 10
              ? at(0) - 26
              : partyX + (skin === 'dragon' ? 50 : skin === 'troll' ? 34 : id === 'spoils' ? 32 : 19)),
        ),
        open = allowed.includes(point),
        active = near === point;
      if (x < -50 || x > W + 45) continue;
      const y0 = Y - (skin === 'chest' ? 7 : 4);
      if (active || id === 'spoils') glow(x, y0 - 13, 35, '#edaf58', 0.32);
      if (id === 'spoils') {
        for (let i = 0; i < 9; i++) {
          const a = (t * 11 + i * 7.7) % 36;
          c.globalAlpha = (36 - a) / 36;
          const u = x + Math.round(Math.sin(i * 2.7 + t) * 14);
          box(u, y0 - 8 - a, 1, 2, '#ffe59b');
          box(u - 1, y0 - 7 - a, 3, 1, '#ffd25c');
        }
        c.globalAlpha = 1;
      }
      c.save();
      if (!open) c.globalAlpha = 0.4;
      else if (gate && !active) c.filter = 'brightness(.4)';
      else if (!active && x > at(0) - 20 && x < partyX + 24) c.globalAlpha = 0.35;
      body(skin, x, y0, { t, flip: true, glow: active && skin === 'chest' });
      c.restore();
      let high = skin === 'dragon' ? 99 : ['troll', 'grak', 'guardian'].includes(skin) ? 62 : 38;
      if (open) {
        let y = y0 - high - 7 + Math.round(Math.sin(t * 3));
        let k = active ? '#ffda7b' : gate ? '#ff8c65' : '#f3e6c7';
        poly([x - 4, y - 1, x + 4, y - 1, x, y + 4], '#0a1227');
        poly([x - 3, y, x + 3, y, x, y + 3], k);
        labels.push({ x, y: y - 17, w: Math.max(25, label.length * 5), id, pos, active, label, gate });
      }
    }
  } else if (reveal) {
    const center = partyX + 32 + (reveal.pos != null ? reveal.pos - visX : 0),
      yy = Y - 7;
    oval(center, yy, 14, 3, '#05071977');
    showPrize(c, center, yy, reveal.i, t, fx);
  } else {
    let npc = b?.id || sceneData().actor;
    if (s.node?.startsWith('shop'))
      npc = {
        shopgran: 'smith',
        shopcelin: 'merchant',
        shopmoro: 'merchant',
        shopinn: 'orna',
        shopboard: 'board',
      }[s.node];
    let tx = Math.round(W * 0.705),
      total = b ? Math.ceil((b.count * b.hp) / b.max) : 1;
    for (let i = total - 1; i >= 0; i--) {
      let x = tx + Math.min(35, W * 0.079) * i,
        scale = b?.hooks.boss || npc === 'dragon' ? 1 : b?.count === 1 && W >= 480 ? 1.3 : 1;
      if (!reduced && liveFx === 'slash' && fx < 320) x += Math.round((1 - fx / 320) * 7);
      body(
        npc,
        x,
        Y - i * 3,
        { t, flip: true, scale, glow: relicIcons.includes(npc) || npc === 'eyeRelic' },
        npc === 'dragon' ? 50 : 20,
      );
    }
  }
  s.party.forEach((h, i) => {
    let x = at(i),
      y = Y + (isWalk || reveal ? 5 : 0) + (i % 2 ? 1 : -1);
    if (!h.hp) c.globalAlpha = 0.32;
    if (s.active === i) {
      glow(x, y, 20, '#ffdc7b', 0.35);
      oval(x, y + 1, 13, 2, '#ffd779');
      oval(x, y + 1, 11, 1, '#67462e');
    }
    if (!reduced && liveFx === 'hit' && fx < 320) x -= Math.round((1 - fx / 320) * 6);
    body(h.hero, x, y, outfit(h, t, walking && isWalk, facing < 0 && isWalk));
    c.globalAlpha = 1;
  });
  if (!reduced && fx < 800 && fly) {
    let x = liveFx === 'slash' ? W * 0.705 : partyX,
      y = Y - 40 - fx * 0.04;
    c.globalAlpha = Math.min(1, (800 - fx) / 300);
    c.textAlign = 'center';
    c.font = 'bold 12px Pixel';
    c.fillStyle = '#080d19';
    c.fillText(fly, x, y + 1);
    c.fillStyle = liveFx === 'heal' ? '#92ffb7' : '#ffcf84';
    c.fillText(fly, x, y);
  }
  c.restore();
  // Labels rendered in CSS pixels to keep small Korean glyphs crisp
  let target = $('#tags');
  if (target) {
    let signature = labels.map((p) => p.id + (p.active ? '*' : '')).join(',');
    if (target.dataset.sig !== signature) {
      target.dataset.sig = signature;
      target.innerHTML = labels
        .map((p) => btn('point-' + p.pos, p.label, 'tag' + (p.active ? ' near' : '') + (p.gate ? ' gate' : '')))
        .join('');
    }
    let sw = scene.clientWidth,
      sh = scene.clientHeight,
      top = scene.offsetTop;
    let lastX = -200,
      up = false;
    Array.from(target.children).forEach((el, i) => {
      let m = labels[i],
        x = (m.x / W) * sw;
      if (x < 4 || x > sw - 4) {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      let margin = el.offsetWidth / 2 + 4;
      x = clamp(x, margin, sw - margin);
      up = x - lastX < el.offsetWidth + 8 ? !up : false;
      lastX = x;
      el.style.left = x + 'px';
      el.style.top = top + (m.y / 288) * sh - (up ? el.offsetHeight + 4 : 0) + 'px';
    });
  }
}

function showPrize(c, x, y, it, t, elapsed) {
  const { box, glow, poly, oval } = paint(c),
    tint = colors[it.rank];
  const lift = reduced ? 1 : 1 - (1 - clamp(elapsed / 480, 0, 1)) ** 3;
  const h = 7 + Math.round(lift * 6);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  // Lift the lid, then show the actual item found by the party.
  box(-11, -10 - h, 22, h, '#171220');
  box(-10, -9 - h, 20, h - 1, '#e99239');
  box(-8, -8 - h, 16, h - 3, '#661c34');
  box(-7, -7 - h, 14, h - 5, '#32182a');
  c.save();
  c.beginPath();
  c.rect(-14, -11, 28, 13);
  c.clip();
  sprite(c, 'chest', 0, 0, { t });
  c.restore();
  oval(0, -12, 10, 2, '#ffbf38');
  oval(-2, -13, 7, 1, '#fff5c1');
  glow(0, -14, 20, '#ffad42', 0.84);
  poly([-7, -12, -18, -46, 18, -46, 7, -12], tint + '1e');
  const v = Math.round(-17 - 28 * lift + Math.sin(t * 3) * 1.4);
  glow(0, v, 24, tint, 0.6);
  for (let i = 0; i < 13; i++) {
    const z = (t * 12 + i * 7.3) % 46;
    const u = Math.round(Math.sin(i * 37 + t) * 19);
    box(u, -z - 13, 1, 2, i % 3 ? '#fff2b7' : tint);
    if (i % 3 === 2) box(u - 1, -z - 12, 3, 1, tint);
  }
  drawItem(c, it, 0, v, { scale: 0.64 + 0.36 * lift });
  c.restore();
}

// Drawing primitives on a low-resolution, integer pixel grid
const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q)),
  clamp = (x, l, h) => Math.min(h, Math.max(l, x)),
  rng = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[rng(a.length)],
  sum = (a) => a.reduce((t, v) => t + v, 0),
  canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
  seed = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
function paint(c, s = 2213) {
  const rand = seed(s),
    r = (n) => Math.floor(rand() * n),
    W = c.canvas.width,
    H = c.canvas.height;
  c.imageSmoothingEnabled = false;
  function box(x, y, w, h, k) {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function ln(x, y, u, v, k, w = 1) {
    let n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))));
    for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, k);
  }
  function poly(ps, k) {
    let ys = ps.filter((v, i) => i % 2),
      len = ps.length;
    for (let y = Math.round(Math.min(...ys)); y <= Math.max(...ys); y++) {
      let nodes = [];
      for (let i = 0; i < len; i += 2) {
        let j = (i + 2) % len,
          v = ps[i + 1],
          b = ps[j + 1];
        if ((v <= y && b > y) || (v > y && b <= y))
          nodes.push(Math.round(ps[i] + ((y - v) / (b - v)) * (ps[j] - ps[i])));
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i < nodes.length; i += 2) box(nodes[i], y, nodes[i + 1] - nodes[i] + 1, 1, k);
    }
  }
  function oval(x, y, a, b, k) {
    for (let i = -Math.floor(b); i <= b; i++) {
      let l = Math.round(a * Math.sqrt(1 - (i * i) / (b * b || 1)));
      box(x - l, y + i, 2 * l + 1, 1, k);
    }
  }
  function fade(y, b, stops, x = 0, w = W) {
    let g = c.createLinearGradient(0, y, 0, b);
    stops.forEach((k, i) => g.addColorStop(i / (stops.length - 1), k));
    box(x, y, w, b - y, g);
  }
  function glow(x, y, size, k, alpha = 1) {
    let g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, k);
    g.addColorStop(1, k + '00');
    c.save();
    c.globalAlpha *= alpha;
    box(x - size, y - size, 2 * size, 2 * size, g);
    c.restore();
  }
  function pine(x, y, h, k, lit) {
    let top = y - h,
      w = Math.max(1, (h / 45) | 0);
    box(x - w / 2, top, w, h, k);
    for (let i = 2; i < h * 0.9; i += Math.max(1, Math.floor(h / 30))) {
      let a = (i * 0.195 + 1) * (0.5 + rand() * 0.65),
        b = top + i;
      for (let d of [-1, 1]) {
        let m = a * (0.6 + 0.5 * rand()),
          e = x + m * d,
          z = b + m * 0.59;
        poly([x, b - 2, e, z, x, b + m * 0.45 + 1], k);
        ln(x, b, e, z, k);
        for (let j = 0; j < m; j += 1 + r(2)) {
          let tx = x + j * d,
            ty = b + j * 0.54;
          ln(tx, ty, tx + d * r(3), ty + 1 + r(2 + m * 0.3), k);
          if (lit && d < 0 && rand() < 0.4) ln(tx, ty - 1, tx - 1, ty + r(2), lit);
        }
      }
    }
  }
  function ridge(y, amp, step, base, shade, light, offset = 0) {
    let py = y;
    for (let x = -step; x < W + step; x += step) {
      let x0 = x + r(step * 0.4 + 1),
        a = y + r(amp * 2) - amp + Math.sin((x + offset) * 0.03) * amp * 0.45;
      let p = [x - step * 0.6, H, x - step * 0.6, py + 3, x0, a, x + step * 0.65, y + amp, x + step * 0.65, H];
      poly(p, base);
      poly([x - step * 0.6, py + 4, x0, a, x0 + step * 0.35, y + amp + 8, x - step * 0.6, H], base);
      for (let j = 0; j < 6; j++) {
        let z = x0 + r(step * 0.36) - step * 0.18,
          b = a + Math.abs(z - x0) * 0.6 + r(6);
        poly(
          [z, b, z - 3 - r(step * 0.48), b + amp * 1.6, z - 2, b + amp * 0.55, z + 3 + r(step * 0.36), b + amp],
          j % 2 ? shade : base,
        );
        if (light) ln(z, b, z - 4 - r(12), b + 8 + r(9), light);
      }
      py = y + amp;
    }
  }
  function cloud(x, y, l, h, k, edge) {
    for (let i = 0; i < 25; i++) {
      let p = rand(),
        u = x + p * l,
        v = y - Math.sin(p * 3.14) * rand() * h,
        a = 3 + r(l * 0.17),
        b = 1 + r(h * 0.42);
      if (edge && i < 12) oval(u, v - 1, a, b, edge);
      oval(u, v, a, b, k);
      box(u - a - r(9), v + 1, 2 * a + r(20), 1 + r(2), k);
    }
  }
  function stars(n, h) {
    for (let i = 0; i < n; i++) {
      let x = r(W),
        y = r(h),
        k = ['#b2efff', '#6eabcf', '#6081ac', '#ffdb95'][r(4)];
      if (i % 17 === 1) {
        glow(x, y, 6, '#8ddffa', 0.5);
        box(x - 1, y, 3, 1, k);
        box(x, y - 2, 1, 5, k);
      }
      box(x, y, 1, 1, k);
    }
  }
  return { W, H, rand, r, box, ln, poly, oval, fade, glow, pine, ridge, cloud, stars };
}
function fireFX(c, x, y, t, size = 1) {
  const { box, glow, oval } = paint(c);
  let q = Math.floor(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  glow(0, -4, 34, '#ff6b14', 0.36 + Math.sin(q * 7) * 0.055);
  glow(0, -3, 17, '#ff8920', 0.65);
  oval(0, 0, 8, 1, '#522225');
  box(-6, -1, 12, 1, '#ff6f21');
  for (let i = 0; i < 12; i++) {
    let p = (i % 6) - 3,
      b = -2 - Math.floor(Math.abs(Math.sin(q + i * 13.2)) * Math.max(0, 10 - Math.abs(p) * 2)),
      w = 1 + (i % 2);
    box(p - 1, b, w, Math.abs(b) - 1, '#ff5619');
    box(p - 1, b + 3, w, Math.abs(b) * 0.5, '#ffad23');
    box(p, b - 2, 1, 1, '#fb862b');
  }
  oval(-1, -3, 3, 2, '#fff091');
  box(-2, -6, 2, 4, '#fff6bd');
  for (let i = 0; i < 10; i++) {
    let b = (t * 15 + i * 7.2) % 29;
    box(Math.sin(i * 17 + b * 0.38) * 3 - b * 0.29, -b - 3, 1, 1, i % 3 ? '#ff9128' : '#fed88c');
  }
  c.restore();
}

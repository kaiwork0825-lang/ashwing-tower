// The pass below Ashwing Tower
function tower(p, X, Y, s = 1) {
  const { box, ln, poly, glow, r } = p;
  function spire(dx, y, w, h, roof, banner, back = 0) {
    let x = X + Math.round(dx * s),
      b = Y + Math.round(y * s),
      l = Math.round(w * s * 0.5),
      a = b - Math.round(h * s),
      top = a - Math.round(roof * s);
    let k = ['#101731', '#1c2f50', '#182846'][back],
      lit = back ? '#416083' : '#315076',
      d = '#0c1129';
    box(x - l, a, 2 * l + 1, b - a, k);
    box(x - l, a, Math.ceil(l * 0.64), b - a, lit);
    for (let i = 0; i < (h * w) / 26; i++) {
      let u = r(l * 2 + 1);
      box(x - l + u, a + r(b - a), 1 + r(2), 1, u < l * 0.65 ? '#ffffff16' : '#00031755');
    }
    for (let j = 0; j < h * s - 4; j += Math.round(14 * s + 3)) {
      box(x - l - 1, a + j, 2 * l + 3, 2, d);
      box(x - l - 1, a + j, l + 2, 1, lit);
      if (j + 8 >= h * s) break;
      for (let u = x - l + 2; u <= x + l - 1; u += 4) {
        let y = a + j + 4,
          bright = r(9) > 4,
          fire = r(3) ? '#ffad4d' : '#ffe6a1';
        box(u, y, 1, 3, d);
        if (bright) {
          glow(u, y + 1, 5, '#ff7735', 0.6);
          box(u, y, 1, 3, fire);
        }
      }
    }
    box(x - l - 2, a - 3, l * 2 + 5, 3, k);
    box(x - l - 2, a - 3, l * 2 + 5, 1, lit);
    if (roof) {
      poly(
        [
          x - l - 2,
          a - 3,
          x - Math.ceil(l * 0.52),
          a - 6,
          x,
          top,
          x + Math.ceil(l * 0.62),
          a - 6,
          x + l + 2,
          a - 3,
        ],
        d,
      );
      poly([x - l - 2, a - 3, x - Math.ceil(l * 0.52), a - 6, x, top, x - 1, a - 4], lit);
      ln(x, top - 5, x, top + 4, k);
      box(x - 1, top - 2, 3, 1, k);
      if (banner) {
        let u = top - 5;
        poly([x, u, x + 5, u - 1, x + 12, u + 1, x + 17, u - 1, x + 13, u + 3, x + 6, u + 2, x, u + 5], '#932841');
        ln(x + 1, u, x + 6, u - 1, '#f56851');
        box(x, u - 1, 1, 1, '#ffc770');
      }
    } else for (let i = -l - 1; i < l + 2; i += 3) box(x + i, a - 5, 2, 2, k);
  }
  spire(-25, -3, 8, 40, 24, 0, 1);
  spire(23, 1, 9, 54, 20, 0, 1);
  spire(33, 1, 6, 26, 19, 0, 1);
  spire(-10, -4, 13, 61, 17, 0, 1);
  spire(10, -5, 10, 62, 31, 0, 1);
  spire(0, -13, 14, 75, 32, 1);
  spire(0, -75, 19, 9, 0, 0);
  spire(-7, -58, 6, 18, 17);
  spire(7, -56, 5, 21, 14);
  spire(0, -7, 23, 42, 12);
  spire(-17, -6, 10, 45, 24, 1);
  spire(16, -4, 12, 37, 27);
  spire(-4, 0, 51, 19, 0);
  spire(-31, 1, 10, 24, 12);
  spire(30, 1, 9, 29, 17, 1);
  spire(3, 1, 16, 24, 24, 0);
  spire(-10, 2, 8, 16, 17);
  spire(14, 2, 9, 20, 13);
  let x = X + Math.round(3 * s);
  glow(x, Y - 3, 15, '#ff6a23', 0.65);
  poly([x - 3, Y + 2, x - 3, Y - 6, x, Y - 10, x + 3, Y - 6, x + 3, Y + 2], '#ff9834');
  box(x - 1, Y - 7, 3, 8, '#ffeda7');
}
function titleLandscape(c) {
  const p = paint(c, 8904),
    { W, H, rand, r, box, ln, poly, oval, fade, glow, pine, ridge, cloud, stars } = p;
  const X = Math.round(W * 0.775),
    Y = 156,
    M = X - 45,
    A = Math.round(W * 0.635);
  fade(0, H, ['#060d24', '#182d58', '#3d75a3', '#9fcee0', '#427697', '#18385a', '#080d22']);
  glow(M, 76, 173, '#56cafa', 0.53);
  stars(W * 0.52, 138);
  for (let i = 0; i < 20; i++) cloud(r(W), 44 + r(105), 35 + r(85), 4 + r(11), '#23406b22');
  // Full moon, crater shelves and a faint halo in the high clouds
  glow(M, 74, 88, '#75eaff', 0.8);
  glow(M, 74, 60, '#9feeff', 0.65);
  oval(M, 74, 44, 44, '#b6f9ff');
  oval(M, 74, 43, 43, '#effffc');
  for (let i = 0; i < 135; i++) {
    let u = r(86) - 43,
      v = r(86) - 43;
    if (u * u + v * v < 1430 && Math.sin(u * 0.19 + v * 0.045) + Math.cos(v * 0.27) > 0.22)
      oval(M + u, 74 + v, 1 + r(6), 1 + r(4), i % 3 ? '#d8f5f6' : '#caeef3');
  }
  for (let i = 0; i < 25; i++) box(M - 54 + r(97), 48 + r(63), 4 + r(32), 1, '#ffffff74');
  for (let [u, v, l, h] of [
    [-238, 83, 130, 10],
    [-219, 91, 148, 14],
    [-178, 98, 90, 7],
    [-193, 118, 225, 18],
    [18, 94, 125, 12],
    [23, 58, 144, 16],
    [72, 36, 100, 10],
  ]) {
    cloud(X + u, v, l, h, '#5286ad', '#83bfd6');
    cloud(X + u - 4, v + 3, l, h * 0.82, '#396891');
  }
  for (let i = 0; i < 45; i++) {
    let x = r(W),
      y = 79 + r(65);
    box(x, y, r(43) + 3, 1, '#aedff769');
  }
  ridge(139, 29, 36, '#5385a9', '#629aba', '#93cbe4');
  ridge(153, 26, 38, '#365c89', '#49749b', '#6799b8');
  fade(137, 187, ['#72c1e500', '#83c5deae', '#83c5de']);
  for (let i = 0; i < 7; i++) cloud(r(W), 162 + r(20), 80, 5, '#c3e2eb44');
  ridge(177, 18, 45, '#25436c', '#315781', '#5288a8');
  // Spanning stone aqueduct
  for (let j = 0; j < 10; j++) {
    let x = X - 24 - j * 22,
      y = Y + j * 4;
    poly([x - 22, y + 4, x, y, x, y + 6, x - 22, y + 10], '#1b3254');
    ln(x - 22, y + 4, x, y, '#6385a4');
    for (let i = -11; i < 11; i++) {
      let h = Math.round(16 - Math.sqrt(Math.max(0, 100 - i * i)));
      box(x - 11 + i, y + 5 - i * 0.17, 1, Math.abs(i) > 8 ? 60 : h, '#182b4b');
    }
    box(x - 21, y + 9, 1, 41, '#476280');
    box(x - 21, y + 10, 4, 1, '#577096');
    if (j % 2) {
      box(x - 22, y, 2, 6, '#15284b');
      glow(x - 21, y, 6, '#ff8633', 0.75);
      box(x - 22, y - 1, 2, 2, '#ffcb6e');
    }
  }
  // Wind-swept summit
  for (let i = 0; i < 23; i++) {
    let u = r(118) - 59;
    pine(X + u, Y + 12 + Math.abs(u) * 0.25, 5 + r(23), '#183153');
  }
  tower(p, X, Y, 1);
  const cliff = (x, y, w, base, mid, lit, fac = 1) => {
    let pts = [x - w, y + 40 * fac],
      uy = 0;
    for (let i = -w; i < w; i += 1 + r(5)) {
      uy = clamp(uy + r(5) - 2, -3, 4);
      pts.push(x + i, y + uy + Math.floor((i / w) ** 6 * 33 * fac));
    }
    poly([...pts, x + w + 25, H, x - w - 28, H], base);
    for (let i = 2; i < pts.length; i += 2) {
      let u = pts[i],
        v = pts[i + 1],
        a = 1 + r(6),
        h = r(58) * fac;
      poly([u, v, u + a, v + 1, u + a + r(3), v + h * 0.5, u - 3 - r(12), v + h], r(3) ? mid : base);
      box(u, v, a, 1 + r(3), lit);
      if (r(2)) ln(u, v, u - 1, v + r(h * 0.55), lit);
      for (let j = 0; j < 6; j++) box(u + r(a + 1) - 3, v + 2 + r(22 * fac), 1 + r(3), 1, r(2) ? base : mid);
    }
  };
  cliff(X + 3, Y + 2, 56, '#0c1932', '#182c49', '#254362');
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < W; x += 2 + r(4)) {
      let y = 198 + j * 14 - 23 * Math.cos((x + j * 74) * 0.021) - 15 * Math.sin(x * 0.038 + j * 3);
      let k = ['#1b3555', '#112941', '#0b1c36'][j];
      box(x, y, 8, H - y, k);
      pine(x, y + 3, 6 + r(12 + j * 7), k);
    }
  fade(160, 242, ['#5093b400', '#4189b451', '#4b8db89c', '#579ab889']);
  for (let i = 0; i < 16; i++) cloud(r(W), 193 + r(36), 80, 3, '#a1dffd1a');
  for (let x = 0; x < W; x += 2 + r(6)) {
    let y = 235 + Math.sin(x / 25) * 12 - 60 * (Math.abs(x - W * 0.61) / (W * 0.61)) ** 2;
    box(x, y, 10, H - y, '#09152a');
    pine(x, y + 3, 10 + r(26), '#09172e', '#173350');
  }
  for (let i = 0; i < 45; i++) {
    let x = r(W),
      y = 208 + r(32);
    if (x > A - 60 && x < X + 55 && r(5)) {
      box(x, y, 2, 1, '#f7b562');
      glow(x, y, 6, '#ef7836', 0.5);
    }
  }
  // Framing black firs climb the hillside
  for (let i = 0; i < 43; i++) {
    let x = i % 2 ? W - r(Math.min(90, W * 0.18)) : r(W * 0.425),
      y = 260 + r(36),
      h = 28 + (i % 2 ? 100 : 120) * (1 - (i % 2 ? (W - x) / 95 : x / (W * 0.425))) + r(43);
    pine(x, y, h, '#071023', '#122746');
  }
  pine(W - 13, 263, 220, '#070e20', '#132742');
  pine(W - 42, 265, 142, '#080f21', '#142b48');
  pine(18, 278, 231, '#050d20', '#0f203c');
  let sh = c.createLinearGradient(0, 0, W * 0.66, 0);
  ['#030714cc', '#060b1ccb', '#0a1227a8', '#0b14320a'].forEach((k, i) => sh.addColorStop([0, 0.4, 0.68, 1][i], k));
  box(0, 0, W, H, sh);
  // Foreground ledge and rim light
  cliff(A - 50, 247, 96, '#050a18', '#101526', '#182037', 0.64);
  poly([0, 244, A - 100, 246, A + 26, 262, A + 35, H, 0, H], '#050915');
  for (let i = 0; i < 140; i++) {
    let x = A - 90 + r(125),
      y = 244 + r(14);
    box(x, y, 1 + r(6), 1, ['#28304a', '#40293b', '#161d32', '#0e1427'][r(4)]);
  }
  for (let i = 0; i < 930; i++) {
    let x = r(W),
      y = H - r(26) - Math.max(0, 1 - x / (A - 10)) * 24;
    if (x > A + 23 || x < A - 24) {
      let h = r(9) + 1;
      ln(x, y, x + r(7) - 3, y - h, '#050815', 1 + r(2));
      box(x, y, 2, 42, '#050815');
    }
  }
  for (let i = 0; i < 120; i++) {
    let x = r(W),
      y = H - r(18) - Math.max(0, 1 - x / (A - 33)) * 19;
    if (x > A + 40 || x < A - 38) ln(x, y, x - r(5), y - r(8), '#0e1b31');
  }
  for (let i = 0; i < 12; i++) oval(A - 37 + r(17), 247 + r(4), 1 + r(3), 1 + r(2), i % 3 ? '#382334' : '#92503b');
  // Distant wyvern silhouette, on the wind
  function wing(x, y, f) {
    let k = '#0d1d3a',
      draw = (ps) =>
        poly(
          ps.map((v, i) => Math.round((i % 2 ? y : x) + v * f)),
          k,
        );
    draw([
      -17, 3, -13, 1, -10, 1, -9, -2, -5, -6, -2, -9, 7, -11, 3, -9, 2, -5, 0, -6, -1, -2, -4, -2, -5, 1, 2, -2, 8,
      -1, 11, -4, 17, -6, 14, -2, 17, 0, 12, 0, 10, 2, 7, 3, 2, 2, 7, 5, 4, 5, -1, 4, -7, 3, -10, 5, -7, 2, -12, 3,
      -16, 5,
    ]);
    draw([-8, 2, -11, -6, -16, -12, -21, -13, -16, -13, -9, -10, -4, -3, -2, 1]);
    ln(x + 5 * f, y + f, x + 13 * f, y + 5 * f, k);
    ln(x + 13 * f, y + 5 * f, x + 20 * f, y + 4 * f, k);
    ln(x + 20 * f, y + 4 * f, x + 23 * f, y + 2 * f, k);
  }
  wing(M - 39, 71, 1.07);
  for (let i = 0; i < 7; i++) {
    let x = M - 74 + r(66),
      y = 75 + r(24);
    ln(x - 3, y - 1, x, y + 1, '#152948');
    ln(x, y + 1, x + 2, y - 1, '#152948');
  }
}
function watchman(c, X, t) {
  const { box, poly, ln, glow } = paint(c);
  c.save();
  c.translate(X, 244);
  const k = '#070a18',
    arm = '#293047',
    edge = '#94aeca',
    rust = '#953138';
  // Pilgrim knight, viewed from behind
  for (let x of [-6, 3]) {
    box(x, -14, 5, 14, k);
    box(x + 1, -10, 3, 6, arm);
    box(x, -3, 7, 3, k);
    box(x, -8, 5, 1, '#48516a');
    box(x, -2, 1, 2, rust);
  }
  poly([-8, -21, -4, -27, 5, -25, 8, -22, 6, -11, -7, -11], k);
  box(3, -20, 5, 9, arm);
  box(4, -16, 4, 1, '#637491');
  poly([8, -16, 22, -4, 18, -5, 7, -13], k);
  ln(9, -14, 20, -5, edge);
  ln(8, -14, 17, -6, '#4b5a78');
  ln(7, -12, 12, -18, '#94532a', 2);
  ln(7, -12, 12, -18, '#ffc864');
  box(7, -20, 4, 6, k);
  box(8, -19, 2, 4, '#4b5270');
  box(10, -19, 1, 3, edge);
  box(2, -25, 8, 6, k);
  box(4, -25, 5, 5, arm);
  box(5, -25, 4, 1, edge);
  box(9, -24, 1, 4, '#697493');
  box(10, -22, 1, 2, edge);
  box(-4, -35, 10, 10, k);
  box(-3, -36, 7, 3, k);
  box(5, -33, 2, 6, k);
  box(-3, -34, 8, 7, arm);
  box(2, -35, 3, 9, '#4b5876');
  box(0, -36, 4, 1, edge);
  box(4, -35, 2, 2, edge);
  box(5, -33, 1, 7, edge);
  box(-4, -30, 11, 2, k);
  box(-4, -31, 9, 1, '#66718d');
  box(-4, -33, 1, 6, '#e48142');
  let b = Math.round(Math.sin(t * 3) * 1.5);
  poly(
    [-1, -35, -4, -39, -12, -40 + b, -17, -37 + b, -14, -37 + b, -18, -34 + b, -11, -36 + b, -5, -36, -3, -34],
    '#9a2230',
  );
  ln(-5, -39, -12, -40 + b, '#fa5935');
  poly(
    [4, -26, 1, -23, 2, -13, 0, -4, -6, -7, -12, -6, -20, -11 + b, -26, -11 + b, -19, -16 + b, -13, -21, -7, -26],
    k,
  );
  poly(
    [3, -26, 0, -21, 1, -13, -1, -6, -5, -9, -12, -8, -18, -12 + b, -25, -12 + b, -18, -15 + b, -14, -20, -6, -25],
    '#77172f',
  );
  poly([-2, -25, -6, -17, -13, -10, -17, -13 + b, -23, -13 + b, -16, -17 + b, -12, -22], '#c7292b');
  poly([-2, -24, -2, -14, -5, -8, -9, -10], '#a82429');
  ln(-23, -13 + b, -16, -17 + b, '#ff8441');
  ln(-16, -17 + b, -11, -23, '#ff6431');
  ln(-11, -23, -5, -26, '#f65831');
  box(-5, -27, 10, 2, '#da352b');
  box(-5, -26, 7, 1, '#ff6732');
  c.restore();
  fireFX(c, X - 30, 248, t, 1.35);
  glow(X - 23, 237, 40, '#ff560a', 0.17);
}
let splashCache, twinkles;
function splash(c, t) {
  let W = c.canvas.width,
    H = c.canvas.height;
  if (!splashCache || splashCache.width !== W) {
    splashCache = canvas(W, H);
    titleLandscape(splashCache.getContext('2d'));
    let rand = seed(179);
    twinkles = Array.from({ length: 110 }, () => [rand() * W, rand() * H, rand(), rand()]);
  }
  c.drawImage(splashCache, 0, 0);
  watchman(c, Math.round(W * 0.635), t);
  const { box, glow } = paint(c);
  for (let [x, y, a, b] of twinkles) {
    let u = (x + W - ((t * (2 + a * 5)) % W) + Math.sin(t + b * 50) * 3) % W,
      v = (y + H - ((t * (3 + 8 * b)) % H)) % H;
    if (v < 130 && a < 0.8) continue;
    c.globalAlpha = 0.62 + Math.sin(b * 124 + t * 2) * 0.35;
    box(u, v, 1, 1 + (a > 0.84), a > 0.7 ? '#ff9b36' : '#ffcd87');
    if (a > 0.68) glow(u, v, 4, '#ff6a18', 0.74);
  }
  c.globalAlpha = 1;
}
function logo() {
  const c = $('#logo').getContext('2d'),
    p = paint(c),
    { W, H, box, ln, poly, oval } = p;
  let mask = canvas(W, H),
    d = mask.getContext('2d'),
    a = paint(d),
    k = '#ffffff';
  const B = (x, y, w, h) => a.box(x, y, w, h, k),
    P = (...v) => a.poly(v, k),
    V = (x, y, h) => {
      B(x, y, 3, h);
      B(x - 1, y, 2, 1);
    },
    C = (x, y) => {
      V(x, y, 19);
      B(x + 3, y + 8, 3, 3);
    };
  d.translate(4, 3);
  // 잿
  B(0, 0, 10, 3);
  P(4, 2, 6, 2, 6, 5, 10, 9, 8, 11, 5, 8, 1, 11, 0, 9, 3, 5);
  V(11, 0, 12);
  V(16, 0, 12);
  B(14, 5, 2, 2);
  P(8, 12, 11, 12, 11, 14, 14, 16, 18, 17, 17, 20, 13, 19, 9, 17, 5, 19, 1, 20, 0, 17, 5, 16, 8, 14);
  d.translate(22, 0);
  // 날
  V(1, 0, 9);
  B(1, 7, 10, 3);
  V(13, 0, 10);
  B(16, 3, 3, 3);
  B(1, 11, 15, 2);
  B(13, 12, 3, 3);
  B(1, 14, 15, 2);
  B(1, 15, 3, 4);
  B(1, 18, 16, 2);
  d.translate(22, 0);
  // 개
  B(0, 1, 8, 3);
  P(5, 3, 7, 3, 7, 11, 5, 15, 1, 18, 0, 15, 3, 12, 5, 8);
  V(10, 0, 19);
  V(15, 0, 20);
  B(13, 8, 2, 3);
  d.translate(21, 0);
  // 의
  B(3, 0, 7, 3);
  B(1, 2, 3, 8);
  B(9, 2, 3, 8);
  B(3, 9, 7, 3);
  B(2, 1, 2, 2);
  B(9, 1, 2, 2);
  B(2, 9, 2, 2);
  B(9, 9, 2, 2);
  B(0, 14, 13, 3);
  V(15, 0, 20);
  d.translate(26, 0);
  // 탑
  B(0, 0, 11, 2);
  B(0, 4, 10, 2);
  B(0, 8, 11, 2);
  B(0, 1, 3, 8);
  V(13, 0, 11);
  B(16, 4, 3, 3);
  B(1, 12, 3, 8);
  B(13, 12, 3, 8);
  B(1, 14, 15, 2);
  B(1, 18, 15, 2);
  let data = d.getImageData(0, 0, W, H).data;
  const has = (x, y) => data[4 * (y * W + x) + 3] > 0;
  for (let z = 4; z >= 0; z--)
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) c.drawImage(mask, x, z + y);
  c.globalCompositeOperation = 'source-in';
  box(0, 0, W, H, '#100e20');
  c.globalCompositeOperation = 'source-over';
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (has(x, y)) {
        box(x, y + 3, 1, 1, '#512433');
        box(x, y + 2, 1, 1, '#9a4926');
        box(x, y + 1, 1, 1, '#c46e31');
        box(
          x,
          y,
          1,
          1,
          !has(x, y - 1)
            ? '#fffbdc'
            : !has(x, y + 1)
              ? '#e6a143'
              : y < 10
                ? '#fff1be'
                : y < 16
                  ? '#ffdf8b'
                  : '#ffcc65',
        );
      }
}
function crest() {
  const c = $('#crest').getContext('2d'),
    { box, ln, poly } = paint(c);
  c.translate(36, 1);
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i) c.scale(-1, 1);
    for (let j = 0; j < 4; j++) {
      let x = 25 - j * 4,
        y = 2 + j * 4;
      poly(
        [3, 9 + j * 2, 9, 6 + j * 3, x - 5, y + 2, x, y, x - 3, y + 4, 12, 8 + j * 3, 6, 11 + j * 2],
        '#cc8039',
      );
      ln(7, 7 + j * 3, x - 3, y + 2, '#ffcd6b');
      ln(x - 3, y + 2, x, y, '#ffe8a7');
    }
    box(4, 8, 1, 3, '#ffc964');
    box(2, 10, 5, 1, '#ffdc86');
    box(1, 11, 4, 1, '#b57032');
    box(31, 9, 3, 1, '#ffcf82');
    box(32, 8, 1, 3, '#ffe4a5');
    c.restore();
  }
  box(-1, 4, 3, 6, '#ce7734');
  box(-1, 1, 3, 3, '#ffcf72');
  box(0, 0, 1, 5, '#fff5b6');
  box(-2, 8, 5, 4, '#ffdf81');
  box(-1, 9, 3, 2, '#ad4b21');
  box(0, 9, 1, 1, '#ffffc2');
  box(-1, 12, 3, 8, '#ffd365');
  box(-1, 12, 1, 7, '#fff5c3');
  box(0, 20, 1, 2, '#fffadb');
}

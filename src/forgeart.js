// The forge is evaluated from the supplied timeline, never from frame counts.
(() => {
  const TAU = Math.PI * 2,
    { sin, cos, abs } = Math;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => {
    x = clamp01(x);
    return x * x * (3 - 2 * x);
  };
  const ink = '#0b0d1d',
    gold = '#ffc458',
    flame = '#ff631c',
    ivory = '#fff7c6';
  const hits = [0.38, 0.96, 1.54];
  const schemes = {
    success: ['#ff8d14', '#ffdb62', '#fffbd5'],
    keep: ['#1758ef', '#3acfff', '#d8ffff'],
    down: ['#8324df', '#cc67ff', '#f8ccff'],
    break: ['#d61125', '#ff5228', '#fff3ad'],
  };
  let room, anvil, hammer, shards;
  function layer(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    draw(paint(cv.getContext('2d'), 5783));
    return cv;
  }
  function workshop(p) {
    const { box, ln, poly, oval, glow, r, fade } = p;
    fade(0, 132, ['#100e21', '#352034', '#140e21']);
    for (let y = -5; y < 103; y += 9)
      for (let x = -(((y + 5) / 9) % 2) * 11; x < 300; x += 22) {
        box(x, y, 21, 8, ['#1f192b', '#21182a', '#231a2d', '#261e30'][r(4)]);
        box(x + 1, y, 19, 1, '#ffb28412');
        for (let i = 0; i < 5; i++) box(x + r(18), y + r(8), 2 + r(4), 1, '#00001222');
      }
    for (let x of [6, 84, 216, 292]) {
      for (let d of [-1, 1]) {
        ln(x - 2, 33, x + d * 34, 0, '#120d1b', 6);
        ln(x, 31, x + d * 34, 0, '#573139', 2);
      }
      box(x - 8, 0, 16, 104, '#130e1f');
      box(x - 6, 0, 11, 104, '#381d27');
      box(x - 5, 0, 1, 104, '#854335');
      for (let y of [12, 39, 83]) {
        box(x - 8, y, 16, 7, ink);
        box(x - 7, y, 14, 1, '#80514a');
        box(x - 4, y + 2, 2, 2, '#bd794a');
        box(x + 3, y + 2, 2, 2, '#8f5141');
      }
    }
    for (let x of [18, 72, 100, 114, 196, 225, 278]) {
      const len = r(22) + 11;
      for (let y = -3; y < len; y += 7) {
        box(x - 2, y, 5, 6, '#100e1d');
        box(x - 1, y + 1, 3, 4, '#543139');
        box(x, y + 4, 1, 4, ink);
      }
      ln(x, len, x, len + 5, ink, 2);
      box(x, len + 6, 6, 2, ink);
      box(x + 4, len + 3, 2, 3, ink);
    }
    // The brickwork arch is built from individual voussoirs.
    for (let j = 0; j < 13; j++) {
      const a = Math.PI * (1 + j / 13),
        b = a + Math.PI / 13 - 0.02;
      poly(
        [
          47 + 25 * cos(a),
          66 + 25 * sin(a),
          47 + 34 * cos(a),
          66 + 34 * sin(a),
          47 + 34 * cos(b),
          66 + 34 * sin(b),
          47 + 25 * cos(b),
          66 + 25 * sin(b),
        ],
        j % 2 ? '#774035' : '#643436',
      );
      ln(47 + 26 * cos(a), 66 + 26 * sin(a), 47 + 26 * cos(b), 66 + 26 * sin(b), '#e07d3f');
    }
    oval(47, 66, 24, 24, '#281222');
    box(23, 65, 49, 24, '#3b1220');
    for (let d of [-1, 1]) {
      for (let y = 66; y < 89; y += 7) box(43 + d * 30, y, 9, 6, '#754136');
      box(47 + d * 25, 65, 1, 23, '#ff9c45');
    }
    glow(47, 72, 61, '#ff3b0a', 0.48);
    fade(57, 89, ['#eb2c0800', '#c62b0b', '#ffae27'], 23, 49);
    for (let i = 0; i < 32; i++) {
      const x = 24 + r(45),
        y = 64 + r(15);
      poly([x - 2, 87, x, y, x + 2, y + 8, x + 4, 87], r(2) ? '#ff9922' : '#ff6314');
    }
    for (let i = 0; i < 45; i++)
      box(25 + r(43), 81 + r(6), 2 + r(4), 2, ['#ffca55', '#fffacd', '#9c2613'][r(3)]);
    box(10, 88, 74, 17, ink);
    box(12, 88, 70, 2, '#bc6030');
    box(16, 91, 63, 5, '#52212a');
    for (let u = 236; u < 287; u += 12) {
      const y = 34 + r(10),
        h = 28 + r(8);
      box(u, y, 3, h, '#0d0e1f');
      box(u, y, 1, h, '#957165');
      if (r(2)) {
        box(u - 4, y - 3, 11, 8, ink);
        box(u - 3, y - 2, 8, 6, '#52475a');
        box(u - 3, y - 2, 8, 1, '#f7b368');
      } else {
        ln(u, y, u - 3, y - 9, '#89706d', 2);
        ln(u + 1, y, u + 5, y - 9, '#604c5a', 2);
      }
    }
    for (let y of [48, 82]) {
      box(228, y, 65, 5, '#1b111d');
      box(229, y, 63, 1, '#703935');
      for (let u = 231; u < 290; u += 11) box(u, y + 2, 2, 1, '#b46540');
    }
    for (let x of [92, 217, 278]) {
      box(x - 3, 62, 7, 16, ink);
      poly([x - 7, 59, x + 7, 59, x + 3, 68, x - 3, 68], '#311621');
      box(x - 7, 59, 15, 2, gold);
      box(x - 5, 62, 11, 1, '#9c4d2c');
    }
    fade(0, 76, ['#060925bc', '#0a0d1c6c', '#100c1e00']);
    glow(152, 48, 79, '#050b1a', 0.95);
    glow(151, 49, 76, '#060b1a', 0.84);
    // Workshop floor, tool bench, billets and hot coals.
    fade(88, 104, ['#150b1c00', '#100d1a']);
    for (let y = 104; y < 132; y += 7) {
      box(0, y, 300, 6, y % 2 ? '#341d24' : '#472429');
      box(0, y, 300, 1, '#744035');
      for (let j = 0; j < 50; j++) box(r(300), y + r(6), 2 + r(11), 1, r(3) ? '#18091572' : '#ee6d2135');
    }
    for (let i = 0; i < 46; i++) {
      let x = 7 + r(77),
        y = 99 + r(14);
      oval(x, y, r(5) + 1, 2 + r(3), ink);
      box(x - 1, y - 2, 1 + r(3), 1, [flame, '#86232b', '#ffb948'][r(3)]);
    }
    for (let i = 0; i < 6; i++) {
      let x = 230 + (i % 3) * 16 + r(4),
        y = 105 - Math.floor(i / 3) * 7;
      poly([x, y, x + 3, y - 7, x + 14, y - 7, x + 18, y], ink);
      poly([x + 1, y - 1, x + 3, y - 6, x + 11, y - 6, x + 13, y - 1], '#47415b');
      box(x + 3, y - 6, 11, 1, '#fea958');
    }
    for (let i = 0; i < 180; i++) box(r(300), 95 + r(35), 1 + r(3), 1, r(2) ? '#b3673b' : '#191624');
    fade(110, 132, ['#0b0a1800', '#080917ea']);
    glow(0, 66, 71, '#070b1f', 0.78);
    glow(300, 66, 70, '#070b1f', 0.84);
  }
  function iron(p) {
    const { box, ln, poly, oval, r, glow } = p;
    oval(149, 121, 78, 8, '#040518ab');
    poly(
      [
        78, 84, 201, 84, 201, 98, 182, 100, 171, 106, 174, 110, 191, 113, 196, 122, 105, 122, 109, 113, 126,
        110, 127, 105, 117, 100, 101, 99, 88, 94,
      ],
      ink,
    );
    poly(
      [
        81, 86, 199, 86, 199, 95, 180, 97, 168, 103, 166, 107, 172, 112, 187, 114, 190, 119, 110, 119, 112,
        115, 126, 112, 132, 108, 129, 103, 116, 98, 101, 97, 90, 92,
      ],
      '#33334b',
    );
    poly([82, 86, 114, 86, 111, 89, 115, 97, 101, 96, 90, 92], '#70667b');
    poly([90, 89, 101, 94, 109, 95, 111, 91], '#c48268');
    box(116, 89, 81, 5, '#484660');
    box(112, 85, 87, 4, '#9491a5');
    box(116, 90, 81, 1, '#67677e');
    box(82, 85, 116, 1, '#ffc063');
    box(118, 86, 49, 1, ivory);
    for (let i = 0; i < 39; i++) box(117 + r(78), 87 + r(7), 1 + r(3), 1, r(2) ? '#fdd7bc44' : '#06112755');
    for (let d of [-1, 1]) {
      let x = 150 + d * 19;
      ln(x, 102, x + d * 10, 97, '#905545', 2);
      ln(x, 109, x + d * 7, 114, '#905545', 2);
      ln(x, 102, x + d * 10, 97, gold);
      ln(x, 109, x + d * 7, 114, gold);
      ln(150 + d * 8, 103, 150 + d * 16, 100, '#e49a4d');
      ln(150 + d * 8, 106, 150 + d * 15, 105, '#b97239');
      ln(150 + d * 7, 109, 150 + d * 12, 110, '#b97239');
    }
    for (let [w, k] of [
      [9, ink],
      [7, gold],
      [5, '#a13222'],
      [3, flame],
    ])
      poly([150, 105 - w, 150 + w, 105, 150, 105 + w, 150 - w, 105], k);
    box(149, 102, 2, 3, ivory);
    glow(150, 105, 12, flame, 0.6);
    box(111, 115, 77, 2, '#705267');
    box(115, 115, 47, 1, '#d08b65');
    box(111, 119, 78, 1, ink);
  }
  function mallet(p) {
    const { poly, box, ln, glow } = p;
    box(16, 11, 65, 9, ink);
    box(16, 12, 64, 6, '#783634');
    box(16, 12, 64, 1, '#ebb765');
    box(16, 14, 64, 1, '#a75138');
    for (let x = 42; x < 76; x += 4) ln(x, 13, x - 2, 18, '#311d2b', 2);
    for (let x of [34, 37, 76]) {
      box(x, 10, 3, 10, '#a85c31');
      box(x, 11, 2, 4, gold);
    }
    poly([1, 2, 7, 2, 10, 5, 22, 5, 25, 2, 31, 2, 31, 28, 25, 28, 22, 25, 10, 25, 7, 28, 1, 28], ink);
    box(3, 4, 26, 22, '#333853');
    box(4, 5, 25, 6, '#606683');
    box(5, 5, 23, 2, '#a9adc4');
    box(6, 22, 20, 3, '#462834');
    box(3, 25, 26, 2, '#bb6539');
    box(3, 26, 26, 1, gold);
    for (let x of [3, 25]) {
      box(x, 3, 4, 22, '#986042');
      box(x + 1, 3, 2, 19, gold);
      box(x, 4, 3, 4, ivory);
    }
    for (let [w, k] of [
      [8, ink],
      [6, gold],
      [4, '#861e29'],
      [2, '#ff8e20'],
    ])
      poly([16, 15 - w, 16 + w, 15, 16, 15 + w, 16 - w, 15], k);
    glow(16, 15, 9, flame, 0.52);
    box(15, 13, 1, 2, '#ffffbd');
  }
  function spark(p, x, y, size, col) {
    p.box(x - size, y, size * 2 + 1, 1, col);
    p.box(x, y - size * 1.5, 1, 1 + size * 3, col);
    p.glow(x, y, 3 + size * 2, col, 0.55);
  }
  function halo(p, x, y, w, h, col, angle = 0) {
    for (let i = 0; i < 84; i++) {
      const a = angle + (TAU * i) / 84,
        b = a + 0.081;
      if (i % 21 < 18) p.ln(x + w * cos(a), y + h * sin(a), x + w * cos(b), y + h * sin(b), col);
      else if (i % 21 === 19) p.oval(x + w * cos(a), y + h * sin(a), 1, 1, col);
    }
  }
  function swing(c, p, t, hit) {
    const prev = hit < 0 ? 0 : hits[hit];
    const next = hits[hit + 1] || 2.12;
    const swingStart = next - 0.17;
    const wind = smooth((t - prev) / (swingStart - prev));
    const strike = clamp01((t - swingStart) / 0.17) ** 2;
    const retire = smooth((t - 1.54) / 0.3);
    const x0 = hit < 0 ? 205 : 150,
      y0 = hit < 0 ? 25 : 32;
    const x = x0 + (177 - x0) * wind - 27 * strike + 49 * retire;
    const y = y0 + (14 - y0) * wind + 18 * strike - 63 * retire;
    const angle = (0.53 + wind * 0.18) * (1 - strike) * (hit < 0 ? 1 : wind);
    if (strike > 0 && strike < 1) {
      p.poly([x - 11, y, x + 3, y + 9, 209, 0, 178, 0], '#ff982e40');
      p.ln(x - 9, y, 180, 0, '#ffb33f9e', 2);
      p.ln(x - 12, y, 175, 1, '#fff58eac');
    }
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.rotate(angle);
    c.drawImage(hammer, -16, -15);
    c.restore();
  }
  function impact(p, age, index) {
    if (age < 0 || age > 0.65) return;
    const { glow, ln, box, rand } = p;
    const pulse = Math.exp(-age * 18);
    glow(150, 62, 110, '#ff6f14', pulse);
    glow(150, 59, 59, ivory, pulse);
    if (age < 0.18) {
      const d = age * 311;
      halo(p, 150, 83, 25 + d, 4 + d * 0.13, '#ffbd62', age * 4);
      box(150 - 94 * pulse, 80, 188 * pulse, 2, ivory);
    }
    for (let i = 0; i < 64 + index * 14; i++) {
      const vx = (rand() - 0.5) * 570,
        vy = -28 - rand() * 209;
      const t = age - rand() * 0.04,
        life = 0.15 + rand() * 0.49;
      if (t < 0 || t > life) continue;
      const x = 150 + t * vx,
        y = 76 + t * vy + 350 * t * t;
      const k = t / life > 0.57 ? flame : i % 3 ? gold : ivory;
      ln(x, y, x - vx * 0.019, y - (vy + 700 * t) * 0.018, k);
      if (i % 4 === 1) glow(x, y, 6, flame, 0.83);
    }
  }
  function charge(c, p, t, y) {
    const { glow, ln, poly, rand } = p,
      power = clamp01((t - 1.65) / 1.7);
    const col = '#ffca5c';
    glow(150, y, 65 + power * 43, '#ff6214', 0.25 + power * 0.48);
    glow(150, y, 42, ivory, 0.18 + power * 0.65);
    c.save();
    c.globalAlpha = power * 0.82;
    for (let i = 0; i < 13; i++) {
      const a = (TAU * i) / 13 + t * 0.63,
        b = a + (0.03 + 0.04 * sin(i + t * 2.5)),
        w = 95 + 43 * cos(i + t);
      poly([150, y, 150 + w * cos(a), y + w * sin(a), 150 + w * cos(b), y + w * sin(b)], '#ffe5994d');
    }
    for (let i = 0; i < 3; i++)
      halo(p, 150, y + 24 + i * 5, 50 - 9 * power - i * 4, 8, col, (i % 2 ? 1 : -1) * t * 4);
    for (let i = 0; i < 125; i++) {
      const q = (rand() + power * 2.25) % 1;
      const a = i * 73 + t * 1.6 + q * 4,
        rad = (1 - q) * (58 + rand() * 79);
      const x = 150 + cos(a) * rad,
        v = y + sin(a) * rad * 0.52 + (1 - q) * 32;
      const k = i % 2 ? col : ivory;
      ln(x, v, x + sin(a) * 6, v + 2 - cos(a) * 3, k);
      if (i % 10 === 2) glow(x, v, 9, '#ffdf71', 0.9);
    }
    c.restore();
  }
  function crest(p, outcome, age) {
    const { box, ln, poly, oval, glow, rand } = p;
    const [deep, lit, pale] = schemes[outcome],
      center = 150,
      top = 46;
    const open = 0.3 + 0.7 * (1 - (1 - clamp01(age / 0.38)) ** 3);
    glow(center, top, 120, deep, 0.78);
    glow(center, top, 63, lit, 0.53);
    if (outcome === 'success') {
      for (let i = 0; i < 22; i++) {
        const a = (i * TAU) / 22 + 0.13,
          b = a + 0.05,
          w = (68 + rand() * 63) * open;
        poly([150, 46, 150 + w * cos(a), 46 + w * sin(a), 150 + w * cos(b), 46 + w * sin(b)], '#ffda6b60');
      }
      halo(p, 150, 46, 36, 36, lit, age);
      halo(p, 150, 46, 38, 38, '#ffd76499', -age);
      for (let d of [-1, 1]) {
        const X = (x) => 150 + d * x * open;
        for (let j = 5; j >= 0; j--) {
          const u = 94 - j * 10,
            v = 7 + j * 12;
          const quill = [
            X(19),
            44 + j * 3,
            X(42),
            28 + j * 6,
            X(u - 21),
            v + 10,
            X(u),
            v,
            X(u - 9),
            v + 13,
            X(39),
            43 + j * 6,
            X(26),
            53 + j * 3,
          ];
          poly(quill, '#c55819');
          poly(
            quill.map((n, i) => (i % 2 ? n - 2 : n)),
            lit,
          );
          poly(
            [
              X(22),
              45 + j * 3,
              X(42),
              28 + j * 6,
              X(u - 21),
              v + 8,
              X(u),
              v - 2,
              X(u - 22),
              v + 14,
              X(44),
              34 + j * 6,
            ],
            pale,
          );
          ln(X(u - 18), v + 7, X(u), v - 2, '#ffffff');
        }
        glow(X(32), 45, 28, deep, 0.68);
      }
      for (let i = 0; i < 22; i++) {
        const a = rand() * TAU,
          w = 30 + rand() * 67;
        spark(p, 150 + cos(a) * w, 46 + sin(a) * w * 0.52, 1 + Math.round(1 + sin(age * 7 + i)), pale);
      }
    } else if (outcome === 'keep') {
      for (let [s, k] of [
        [1, lit],
        [0.96, pale],
        [0.91, '#1a4c96'],
        [0.83, '#2d99d5'],
        [0.79, '#16336a'],
      ]) {
        const X = (x) => 150 + x * s * open,
          Y = (y) => 46 + y * s;
        poly(
          [
            X(-42),
            Y(-29),
            X(-17),
            Y(-33),
            150,
            Y(-42),
            X(17),
            Y(-33),
            X(42),
            Y(-29),
            X(39),
            Y(2),
            X(30),
            Y(20),
            150,
            Y(45),
            X(-30),
            Y(20),
            X(-39),
            Y(2),
          ],
          k,
        );
      }
      poly([150, 14, 150, 80, 126, 62, 120, 49, 118, 25], '#399efc70');
      glow(150, 41, 39, lit, 0.65);
      for (let d of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const x = 150 + d * (51 + i * 9) * open,
            y = 37 + i * 4;
          const w = 6 - i;
          poly([x - w, y, x, y - w * 1.65, x + w, y, x, y + w * 1.65], lit);
          ln(x - w, y, x, y - w * 1.65, pale);
          glow(x, y, 10, lit, 0.75);
        }
      for (let i = 0; i < 6; i++)
        spark(
          p,
          150 + cos((i * TAU) / 6 + 0.38) * 44,
          43 + sin((i * TAU) / 6 + 0.38) * 35,
          (i % 3) + 1,
          pale,
        );
    } else {
      const shattered = outcome === 'break';
      for (let i = 0; i < (shattered ? 13 : 7); i++) {
        const a = (i * TAU) / (shattered ? 13 : 7) + 0.27;
        let x = 150 + cos(a) * 14,
          y = 46 + sin(a) * 14;
        for (let j = 0; j < 5; j++) {
          const b = a + rand() * 1.3 - 0.65,
            w = open * (6 + rand() * 11);
          const u = x + w * cos(b),
            v = y + w * sin(b);
          ln(x, y, u, v, deep, 3);
          ln(x, y, u, v, j < 2 ? pale : lit);
          if (j === 2) ln(u, v, u + cos(b + 1) * 10, v + sin(b + 1) * 10, lit);
          x = u;
          y = v;
        }
      }
      if (shattered) {
        glow(150, 46, 35, '#340512', 0.87);
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14,
            w = 19 + rand() * 17,
            x = 150 + cos(a) * w,
            y = 46 + sin(a) * w * 0.76;
          const u = cos(a) * 12,
            v = sin(a) * 12;
          poly(
            [
              x - u * 0.2,
              y - v * 0.2,
              x + u + v * 0.37,
              y + v - u * 0.37,
              x + u - v * 0.33,
              y + v + u * 0.33,
            ],
            i % 3 ? ink : deep,
          );
          ln(x - u * 0.2, y - v * 0.2, x + u + v * 0.37, y + v - u * 0.37, lit);
        }
      } else {
        for (let d of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const x = 150 + d * 43 * open,
              y = 17 + j * 17 + smooth(age / 0.9) * 9;
            poly(
              [x - 13, y, x, y + 8, x + 13, y, x + 9, y + 9, x, y + 16, x - 9, y + 9],
              j === 2 ? pale : lit,
            );
            ln(x - 12, y + 1, x, y + 9, pale);
            ln(x, y + 9, x + 12, y + 1, pale);
          }
      }
    }
  }
  function burst(c, p, it, age, style) {
    const { rand, glow, ln, box } = p;
    const [deep, lit, pale] = schemes[style],
      broken = style === 'break',
      falling = style === 'down';
    const flash = Math.exp(-5.8 * age);
    if (age < 0.6) {
      c.save();
      c.globalAlpha = 1 - age / 0.6;
      for (let j = 0; j < 2; j++) {
        let r = 12 + (182 - j * 8) * (1 - (1 - age / 0.6) ** 2);
        halo(p, 150, 46, r, r * 0.62, pale, j * 0.2);
      }
      c.restore();
    }
    for (let i = 0; i < 116; i++) {
      const a = i * 2.39,
        v = 35 + rand() * 211;
      const life = rand() * 0.8 + 0.53,
        w = 2 + rand() * 3,
        h = 1 + rand() * 4;
      if (age >= life) continue;
      const x = 150 + v * cos(a) * age,
        y = 46 + sin(a) * v * age * 0.56 + (falling || broken ? 111 : -28) * age * age;
      const k = i % 3 ? lit : pale;
      if (broken) {
        box(x, y, w, h, i % 3 ? deep : ink);
        box(x, y, w, 1, k);
      } else if (falling) ln(x, y, x - 1, y + h * 2.5, k);
      else ln(x, y, x + cos(a) * v * 0.026, y + sin(a) * v * 0.016, k);
      if (i % 7 === 1) glow(x, y, 5, lit, 0.82);
    }
    if (broken && it && age < 1) {
      const key = [it.slot, it.rank, it.name].join('/');
      if (!shards || shards.key !== key) {
        const tile = document.createElement('canvas');
        tile.width = tile.height = 48;
        drawItem(tile.getContext('2d'), it, 24, 24, { scale: 1.5 });
        shards = { key, tile };
      }
      for (let i = 0; i < 64; i++) {
        const u = (i % 8) * 6 - 24,
          v = Math.floor(i / 8) * 6 - 24;
        const x = 150 + u * (1 + age * 6) + (rand() - 0.5) * age * 45;
        const y = 46 + v * (1 + age * 5) + age * (175 * age - rand() * 80);
        c.save();
        c.translate(Math.round(x), Math.round(y));
        c.rotate((rand() - 0.5) * age * 13);
        c.drawImage(shards.tile, u + 24, v + 24, 6, 6, 0, 0, 6, 6);
        c.restore();
      }
    }
    glow(150, 46, 129, pale, flash);
    glow(150, 46, 66, pale, flash);
    box(150 - 150 * flash, 46, 300 * flash, 3, pale);
  }
  window.paintForge = function (cv, it, t = -1, outcome = 'success', reduced = false) {
    if (!room) {
      room = layer(300, 132, workshop);
      anvil = layer(300, 132, iron);
      hammer = layer(83, 31, mallet);
    }
    if (!Object.hasOwn(schemes, outcome)) outcome = 'success';
    const c = cv.getContext('2d'),
      p = paint(c, 898),
      { box, glow, rand } = p;
    const idle = t < 0;
    t = Math.min(4.65, t);
    if (reduced) t = idle ? -1 : 4.65;
    const clock = idle ? (reduced ? 0 : performance.now() / 1000) : t;
    const hit = t >= hits[2] ? 2 : t >= hits[1] ? 1 : t >= hits[0] ? 0 : -1;
    const age = hit < 0 ? 1 : t - hits[hit],
      reveal = t - 3.35;
    const shake = reduced ? 0 : reveal >= 0 ? 4 * Math.exp(-reveal * 13) : 2.75 * Math.exp(-age * 21);
    c.save();
    box(0, 0, 300, 132, ink);
    c.translate(Math.round(shake * sin(clock * 164)), Math.round(shake * cos(clock * 126)));
    c.drawImage(room, 0, 0);
    for (let x of [92, 217, 278]) fireFX(c, x, 59, clock + x, 1);
    for (let x of [34, 46, 59]) fireFX(c, x, 84, clock + x, 1.8);
    glow(47, 75, 56, flame, 0.27 + 0.09 * sin(clock * 10));
    for (let i = 0; i < 79; i++) {
      const y = 103 - ((rand() * 100 + clock * (9 + rand() * 12)) % 100);
      const x = rand() * 300 + sin(i + clock * 1.7) * 8;
      box(x, y, 1, i % 3 ? 1 : 2, i % 2 ? '#ff9226' : '#dc4818');
      if (i % 5 === 1) glow(x, y, 5, flame, 0.58);
    }
    const power = smooth((t - 1.65) / 1.7);
    c.globalAlpha = reveal >= 0 ? 0.54 : power * 0.56;
    box(-4, -4, 308, 140, ink);
    c.globalAlpha = 1;
    c.drawImage(anvil, 0, 0);
    if (it) {
      const y = idle
        ? 51 + sin(clock * 2.8) * 2
        : t < 1.65
          ? 51 + 12 * smooth(t / 0.36) - 4 * sin(age * 18) * Math.exp(-age * 9)
          : 63 - 17 * smooth((t - 1.65) / 1.12);
      if (reveal >= 0) crest(p, outcome, reveal);
      else if (t >= 1.65) charge(c, p, t, y);
      else {
        glow(150, y, 47, '#f79223', 0.49);
        glow(150, y, 25, gold, 0.45);
        halo(p, 150, 81, 26, 3, '#ffb853', clock * 1.6);
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6 + clock * 0.65;
          spark(p, 150 + 28 * cos(a), y + 21 * sin(a), 1 + Math.round(0.5 + 0.5 * sin(i + clock * 3)), gold);
        }
      }
      if (reveal < 0 || outcome !== 'break') {
        const scale = reveal >= 0 ? 1.5 + 0.35 * sin(11 * reveal) * Math.exp(-4 * reveal) : 1.5;
        drawItem(c, it, 150, y, { scale });
      }
      if (t < 1.9) swing(c, p, t, hit);
      if (hit >= 0) impact(paint(c, 132 + hit), age, hit);
      if (reveal >= 0) burst(c, p, it, reveal, outcome);
      else if (t > 3.12) glow(150, 46, 89, ivory, smooth((t - 3.12) / 0.23));
    }
    c.restore();
  };
})();

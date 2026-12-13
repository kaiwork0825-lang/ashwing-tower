// Illuminated itinerary. Numbers match the destinations in the facing travel ledger.
window.paintChart = function (cv, currentIndex, discoveredIndices = []) {
  const c = cv.getContext('2d'),
    { box, ln, oval, poly, glow, r, rand, W, H } = paint(c, 5684);
  const ink = '#523026',
    earth = '#9e6739',
    light = '#fff0bb',
    gold = '#ebb25b',
    lake = '#70a59b',
    rush = '#466755',
    red = '#a93728';
  c.save();
  c.clearRect(0, 0, W, H);
  const points = [
    [35, 192],
    [79, 160],
    [111, 125],
    [62, 115],
    [26, 74],
    [112, 77],
    [126, 27],
    [158, 150],
    [208, 140],
    [159, 94],
    [192, 67],
    [213, 25],
  ];
  function path(points, k, w = 1) {
    for (let i = 2; i < points.length; i += 2) ln(...points.slice(i - 2, i + 2), k, w);
  }
  function at(x, y, fn) {
    c.save();
    c.translate(x, y);
    fn();
    c.restore();
  }
  function summit(x, y, h) {
    const col = r(2) ? '#d89e66' : '#cf9458';
    const a = x - h * 0.88,
      b = x + h * 0.87,
      t = y - h;
    poly([a, y, x - 4, t + 6, x, t, b, y], col);
    poly([x, t, x + 2, t + 9, x - 1, t + 13, x + 4, y, b, y], '#91624b');
    path([a, y, x - 4, t + 6, x, t, x + 4, t + 6, b, y], ink);
    for (let i = 0; i < h * 0.45; i++) {
      let j = r(h * 0.48),
        v = r(Math.max(1, h - j * 1.4));
      ln(x + j, y - v, x + j + 1, Math.min(y - v + 3, y), r(3) ? '#673b28a6' : '#ddad7e');
      box(x - j, y - r(3), 2, 1, earth);
    }
    poly([x - 5, t + 9, x, t + 1, x + 5, t + 10, x + 1, t + 7, x, t + 11, x - 2, t + 7], light);
    ln(x - 3, t + 8, a + 4, y - 3, '#ffe6a8');
  }

  function cave(x, y, wood) {
    oval(x, y, 10, 2, earth);
    for (const [size, k] of [
      [8, ink],
      [7, '#bb8256'],
      [5, '#38232a'],
    ]) {
      oval(x, y - 6, size, Math.floor(size * 0.85), k);
      box(x - size, y - 6, 2 * size + 1, 6, k);
    }
    if (wood) {
      for (let dx of [-6, 5]) {
        box(x + dx, y - 12, 2, 13, ink);
        box(x + dx, y - 10, 1, 9, gold);
      }
      box(x - 9, y - 13, 19, 3, ink);
      box(x - 8, y - 12, 17, 1, gold);
      for (let d = 0; d < 4; d++) ln(x - 3 - d, y - 3 + d * 2, x + 3 + d, y - 3 + d * 2, ink);
      for (let d of [-1, 1]) ln(x + 2 * d, y - 4, x + 5 * d, y + 4, earth);
    } else {
      for (let i = -7; i <= 7; i += 3)
        box(x + i, y - 7 - Math.floor(Math.sqrt(49 - i * i) * 0.75), 2, 2, '#e7b378');
      box(x - 2, y - 5, 1, 1, '#ff6535');
      box(x + 1, y - 5, 1, 1, '#ff6535');
    }
  }
  function pine(x, y, h) {
    oval(x, y, 4, 1, '#65362242');
    box(x, y - 6, 1, 7, ink);
    for (let i = 0; i < 3; i++) {
      const t = y - h + i * 2,
        w = 2 + i;
      poly([x, t, x - w, t + 5, x + w, t + 5], ink);
      poly([x, t + 1, x - w + 1, t + 5, x + w - 1, t + 5], rush);
      ln(x - 1, t + 2, x - w + 1, t + 4, i === 2 ? '#acac5c' : '#dcc875');
    }
  }
  function forest(x, y, w, h, n) {
    glow(x, y, w + 4, '#557044', 0.5);
    let trees = [];
    for (let i = 0; i < n; i++) {
      const d = rand() * 6.283,
        rad = Math.sqrt(rand());
      trees.push([x + Math.cos(d) * rad * w, y + Math.sin(d) * rad * h, 11 + r(4)]);
    }
    trees.sort((a, b) => a[1] - b[1]).forEach((t) => pine(...t));
  }
  function tower(x, y, h, w, town) {
    box(x - w, y - h, w * 2 + 1, h, ink);
    box(x - w + 1, y - h, w * 2 - 1, h - 1, '#a77957');
    box(x - w + 1, y - h, w, h - 1, '#f4c782');
    for (let j = 2; j < h - 2; j += 4) {
      box(x - 1, y - h + j, 2, 3, ink);
      box(x + 2, y - h + j + 2, 1, 1, '#654236');
    }
    if (town) {
      poly([x - w - 2, y - h + 1, x, y - h - w - 3, x + w + 2, y - h + 1], ink);
      poly([x - w, y - h, x, y - h - w - 1, x + w, y - h], red);
      ln(x - 1, y - h - w + 1, x - w + 1, y - h, '#ec8050');
    } else {
      box(x - w - 1, y - h, w * 2 + 3, 3, ink);
      for (let i = x - w - 1; i <= x + w; i += 3) box(i, y - h - 2, 2, 3, ink);
      ln(x, y - h - 2, x, y - h - 10, ink);
      poly([x + 1, y - h - 10, x + 10, y - h - 9, x + 1, y - h - 6], red);
    }
  }
  function water(x, y, w, k) {
    for (let i = 0; i < w; i++) {
      const a = x + r(w * 2) - w,
        b = y + r(w) - w / 2;
      ln(a, b, a + 3, b, k);
    }
  }
  // Terrain hatching and the estuary.
  for (let i = 0; i < 170; i++) {
    const x = 9 + r(219),
      y = 8 + r(199);
    box(x, y, 1 + r(5), 1, '#87422053');
    box(x + 2, y + 1, 2, 1, '#fff8c894');
    if (i % 4 === 0) path([x - 3, y, x, y - 2, x + 3, y], '#8853286f');
  }
  const coast = [
    119, 212, 139, 203, 154, 202, 149, 197, 161, 191, 171, 190, 177, 182, 198, 180, 207, 175, 201, 167, 223, 161,
    231, 156,
  ];
  poly([...coast, 231, 212], '#5d999478');
  path(coast, earth);
  path(
    coast.map((v, i) => v + (i % 2 ? 3 : 1)),
    light,
  );
  path(
    coast.map((v, i) => v + (i % 2 ? 5 : 2)),
    '#57796296',
  );
  water(198, 197, 16, '#41666590');
  water(173, 202, 13, '#fff8d3cd');
  water(221, 184, 9, '#41666590');
  // River from the northern passes.
  const river = [
    77, 31, 76, 44, 87, 54, 83, 68, 90, 83, 79, 93, 94, 110, 92, 120, 99, 131, 98, 144, 118, 155, 112, 171, 126,
    183, 144, 187, 153, 197,
  ];
  for (const [scale, k] of [
    [5, '#97663bba'],
    [4, light],
    [3, lake],
    [1, '#426e68'],
  ])
    path(
      river.map((v) => v - Math.floor(scale / 2)),
      k,
      scale,
    );

  // Massifs, mines, and the tower of ash.
  for (const pt of [
    [63, 35, 18],
    [75, 27, 17],
    [89, 35, 26],
    [103, 30, 18],
    [109, 59, 24],
    [136, 62, 20],
    [148, 49, 16],
    [157, 31, 18],
    [211, 111, 22],
    [222, 102, 15],
  ])
    summit(...pt);
  cave(99, 32, true);
  cave(213, 117, false);
  for (let i = 0; i < 3; i++) oval(160, 88 + i * 3, 11 + i * 2, 2, i % 2 ? '#bb894c' : '#d7af6a');
  summit(172, 70, 17);
  tower(172, 62, 22, 5, false);
  tower(164, 66, 12, 3, true);
  tower(179, 65, 13, 3, true);
  oval(172, 62, 2, 4, ink);
  // Shallow bog, rushes, and a hollow rooted tree.
  glow(40, 98, 36, '#6f7e3c', 0.5);
  for (let i = 0; i < 8; i++) {
    const x = 20 + r(43),
      y = 86 + r(24);
    oval(x, y, 9, 3, '#546637a1');
    oval(x, y - 1, 8, 2, '#889f68');
    ln(x - 5, y - 1, x + 1, y - 1, light);
    ln(x - 4, y + 2, x + 2, y + 2, rush);
    path([x + 5, y - 5, x + 7, y, x + 8, y - 7], rush);
  }
  at(49, 75, () => {
    cave(0, 0, false);
    for (let d of [-1, 1]) {
      path([13 * d, 2, 6 * d, -4, 3 * d, -16, 11 * d, -24, 11 * d, -30], ink, 2);
      path([11 * d, 2, 6 * d, -3, 2 * d, -17, 13 * d, -21, 17 * d, -26], earth);
      path([0, -11, 0, -25, 6 * d, -32], ink, 2);
      path([1, -11, 1, -23, -4 * d, -28], earth);
      path([12 * d, -21, 17 * d, -20, 19 * d, -23], ink);
    }
  });
  forest(39, 148, 25, 12, 26);
  forest(65, 143, 11, 7, 7);
  forest(163, 129, 25, 12, 21);
  forest(179, 166, 16, 8, 10);
  forest(63, 202, 14, 5, 7);
  forest(116, 191, 14, 8, 9);
  forest(140, 81, 9, 6, 5);
  forest(48, 31, 7, 4, 4);
  tower(58, 190, 13, 4, true);
  tower(50, 193, 7, 4, true);
  tower(65, 194, 8, 4, true);
  path([46, 194, 69, 194], ink);
  // Crossroads sign.
  box(115, 95, 2, 13, ink);
  poly([108, 96, 120, 96, 124, 98, 120, 100, 108, 100], ink);
  poly([119, 102, 108, 102, 105, 104, 108, 106, 119, 106], ink);
  ln(109, 97, 120, 97, gold);
  ln(108, 103, 118, 103, gold);

  // A wyvern over the nest, and a ship under sail in the estuary.
  at(183, 18, () => {
    for (let d of [-1, 1]) {
      poly([0, 3, d * 6, -6, d * 18, -11, d * 13, -4, d * 17, 2, d * 10, 0, d * 9, 4, d * 6, 3, d * 2, 8], ink);
      poly([d * 2, 3, d * 6, -4, d * 14, -8, d * 11, -4, d * 14, 0, d * 10, -1, d * 8, 2], red);
      ln(d * 5, 2, d * 11, -4, ink);
    }
    path([-5, -4, -2, -4, 1, 0, -1, 9, 5, 15, 11, 12, 10, 8], ink, 2);
    ln(-3, -4, -6, -8, ink);
    box(-3, -4, 1, 1, gold);
    ln(1, 3, 0, 9, earth);
  });
  at(196, 198, () => {
    poly([-8, -3, 9, -3, 5, 1, -5, 1], ink);
    ln(-6, -2, 6, -2, earth);
    ln(0, -3, 0, -16, ink);
    poly([-1, -14, -7, -5, -1, -5], light);
    poly([1, -14, 6, -5, 1, -5], light);
    ln(-1, -14, -7, -5, ink);
    ln(1, -14, 6, -5, ink);
    ln(0, -16, 4, -16, red);
  });
  // Compass rose.
  at(22, 26, () => {
    for (let i = 0; i < 80; i++) {
      const a = (i * Math.PI) / 40;
      box(12 * Math.cos(a), 12 * Math.sin(a), 1, 1, i % 2 ? earth : ink);
      if (i % 4 === 0) box(14 * Math.cos(a), 14 * Math.sin(a), 1, 1, ink);
    }
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 ? 10 : 18;
      c.save();
      c.rotate((i * Math.PI) / 4);
      poly([-3, 1, 0, -rad, 3, 1], i === 0 ? red : ink);
      poly([0, 0, 0, -rad + 4, 2, 0], i === 0 ? gold : light);
      c.restore();
    }
    oval(0, 0, 3, 3, ink);
    oval(0, 0, 2, 2, gold);
  });
  // Curved red routes in the gaps between illustrations.
  for (let [a, b, bend] of [
    [1, 2, -9],
    [2, 3, -6],
    [3, 4, 6],
    [4, 5, 11],
    [3, 6, -9],
    [6, 7, 11],
    [3, 8, -8],
    [8, 9, 6],
    [3, 10, -8],
    [10, 11, 7],
    [11, 12, 8],
  ]) {
    const [x, y] = points[a - 1],
      [u, v] = points[b - 1];
    const dist = Math.hypot(u - x, v - y),
      count = Math.round(dist / 6);
    for (let j = 0; j < count; j++) {
      const point = (t) => {
        const d = (Math.sin(t * Math.PI) * bend) / dist;
        return [x + t * (u - x) + d * (y - v), y + t * (v - y) + d * (u - x)];
      };
      const p = point(j / count),
        q = point((j + 0.48) / count);
      ln(p[0] - 1, p[1] - 1, q[0] - 1, q[1] - 1, '#fff2bdcc', 3);
      ln(...p, ...q, '#9d3322', 2);
    }
  }
  points.forEach(([x, y], i) => {
    const n = i + 1,
      here = n === currentIndex,
      found = here || discoveredIndices.includes(n);
    const radius = here ? 10 : n > 9 ? 9 : 8;
    if (here) {
      glow(x, y, 17, '#ff7326', 0.73);
      for (let d of [-1, 1]) poly([x + d * 14, y, x + d * 9, y + 3, x + d * 9, y - 3], ink);
      poly([x, y - 11, x - 4, y - 17, x + 4, y - 17], ink);
      poly([x, y - 13, x - 2, y - 16, x + 2, y - 16], red);
    }
    oval(x, y + 1, radius + 1, radius + 1, '#683a286b');
    oval(x, y, radius, radius, ink);
    oval(x, y, radius - 1, radius - 1, here ? gold : light);
    oval(x, y, radius - 2, radius - 2, found ? (here ? '#b42615' : '#8e2c1e') : '#efc688');
    c.font = 'bold ' + (here ? 12 : 11) + 'px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = found ? '#fffada' : '#7c1913';
    c.fillText(String(n), x + 0.5, y + 1);
  });
  c.restore();
};

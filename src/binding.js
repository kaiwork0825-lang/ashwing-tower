// Pigmented vellum and the layered covers behind the book UI. Work in native art pixels.
(() => {
  const { min, max, abs, floor, round, sin, cos, exp, PI } = Math;
  const umber = '#4f2620',
    gilt = '#ebb159',
    shine = '#fff0aa';
  let texture;
  // A seamless blotting pattern with coarse clouds, clumps of pulp, and dry grain.
  function pulp() {
    const noise = new Float32Array(65536),
      random = seed(824153);
    for (const [size, strength] of [
      [64, 17],
      [32, 12],
      [8, 10],
      [4, 6],
      [1, 9],
    ]) {
      const n = 256 / size,
        mask = n - 1,
        field = Float32Array.from({ length: n * n }, () => random() - 0.5);
      for (let y = 0; y < 256; y++) {
        const j = floor(y / size),
          k = (j + 1) & mask,
          v = y / size - j;
        for (let x = 0; x < 256; x++) {
          const a = floor(x / size),
            b = (a + 1) & mask,
            u = x / size - a;
          noise[y * 256 + x] +=
            strength *
            ((field[j * n + a] * (1 - u) + field[j * n + b] * u) * (1 - v) +
              (field[k * n + a] * (1 - u) + field[k * n + b] * u) * v);
        }
      }
    }
    return noise;
  }

  // Flecks occasionally pull tiny wedges out of a deckled edge.
  function edge(n, base, rough, r) {
    const line = Array.from({ length: n }, (_, i) =>
      round(base(i) + sin(i / 17) * 0.41 + sin(i / 6) * 0.28 + (r(12) - 6) * rough * 0.105),
    );
    for (let i = 12 + r(47); i < n - 10; i += 29 + r(75)) {
      const size = 1 + r(rough + 2);
      for (let d = 1 - size; d < size; d++) line[i + d] += size - abs(d);
    }
    return line;
  }

  function covers(ctx, p, lift, side, band, arch) {
    const { W, H, box, ln, r, poly } = p;
    const y = lift - 2,
      cap = side + 2,
      width = max(5, round(side * 0.42)),
      shade = '#25131a';
    // Rolled oxblood hide. The board shows through between the signatures.
    for (const [a, k] of [
      [0, shade],
      [1, '#542324'],
      [2, '#b65a37'],
      [3, '#792e25'],
    ]) {
      box(a, y + a, W - 2 * a, H - y - 2 * a, k);
    }
    box(2, H - 5, W - 4, 3, '#411b20');
    for (let flip = 0; flip <= 1; flip++) {
      ctx.save();
      if (flip) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      box(width - 2, y, width + 3, H - y - 1, '#401519');
      for (let i = y + 9; i < H - 10; i += 5) box(4, i, 1, 3, '#d780474f');
      // Uneven, gilded edges of successive pages. The binding flattens them near the cover.
      const layers = [
        '#311719',
        '#b65e36',
        '#f1b45c',
        '#8a3f24',
        '#ffd383',
        '#d38a43',
        '#965128',
        '#f0b55c',
        '#ffda8f',
        '#965128',
        '#e1a252',
        '#6a2f1f',
      ];
      for (let i = 0; i < layers.length; i++) {
        const t = i / (layers.length - 1);
        const x = round(width - 1 + (side - width + 4) * t);
        const y0 = round(y + 4 - 5 * t) + r(2);
        box(x, y0, side + 7 - x, H - y0 - 6, layers[i]);
        for (let j = y0 + 2 + r(8); j < H - 12; j += 12 + r(30))
          box(x, j, 1, 3 + r(6), i % 2 ? '#642c2066' : '#fff7ad55');
      }
      // Chased brass corner protectors.
      for (let end = 0; end <= 1; end++) {
        ctx.save();
        if (end) {
          ctx.translate(0, H);
          ctx.scale(1, -1);
        }
        const sy = end ? 0 : y;
        ctx.translate(0, sy);
        const w = cap,
          h = round(1.23 * cap);
        for (const [d, color] of [
          [0, shade],
          [1, '#824020'],
          [2, gilt],
          [3, '#bc7236'],
        ]) {
          poly([d, 4 + d, 4 + d, d, w - 2 * d, d, d, h - 2 * d], color);
        }
        ln(2, h - 5, w - 5, 2, '#ecc365');
        box(2, 4, 1, h - 9, shine);
        box(4, 2, w - 8, 1, shine);
        for (const [d, k] of [
          [3, umber],
          [2, gilt],
          [1, '#804321'],
        ])
          p.oval(6, 6, d, d, k);
        box(5, 5, 1, 1, shine);
        ctx.restore();
      }
      ctx.restore();
    }
    for (let x = side + 4; x < W - side - 4; x += 6) box(x, H - 7, 3, 1, '#dd8348bf');
    box(W / 2 - 13, H - 13, 26, 12, '#3a181b');
    box(W / 2 - 11, H - 11, 22, 9, '#a94829');
    box(W / 2 - 9, H - 7, 18, 4, '#743325');
    // Stacked folios along the bottom follow the arch of the reading surface.
    const pages = [
      '#391c1e',
      '#ad572f',
      '#e39242',
      '#ffd179',
      '#9f4e33',
      '#fab35b',
      '#a25c2d',
      '#fcc073',
      '#733a29',
      '#f6bb64',
      '#9b522f',
    ];
    for (let x = width + 2; x < W - width - 2; x++) {
      const base = H - band - 1 + arch(x),
        offset = min(H - 5, base + 8);
      for (let i = 0; i < pages.length; i++) {
        const yy = round(offset + ((base - offset - 2) * i) / (pages.length - 1));
        if (min(x, W - 1 - x) + H - yy > cap - 2) box(x, yy, 1, 1, pages[i]);
      }
    }
  }

  function sheet(ctx, p, spread, top, bottom, left, right) {
    const { W, H, r } = p;
    texture ||= pulp();
    const pad = canvas(W, H),
      face = pad.getContext('2d');
    const pixels = face.createImageData(W, H),
      data = pixels.data;
    const half = W / 2,
      shade = [];
    for (let x = 0; x < W; x++) {
      const d = abs(x + 0.5 - half),
        u = d / half;
      // Reflected light over each bulge, dark occlusion inside the gutter.
      shade[x] = spread
        ? -5 * sin(PI * u) + 7 * exp(-u * 10) + 39 * exp(-d / (W * 0.024)) + 76 * exp(-d / 2.3)
        : 0;
    }
    const age = Array.from({ length: 64 }, (_, i) => 34 * exp(-i / 5) + 13 * exp(-i / 17));
    for (let y = 0; y < H; y++) {
      const begin = max(0, left[y]),
        end = min(W - 1, W - 1 - right[y]),
        row = (y & 255) << 8;
      for (let x = begin; x <= end; x++) {
        const dx = min(x - begin, end - x),
          dy = min(y - top[x], bottom[x] - y),
          d = min(dx, dy);
        if (d < 0) continue;
        const index = (y * W + x) * 4;
        const noise = texture[row + (x & 255)];
        const a = shade[x] + (age[dx] || 0) + (age[dy] || 0) + noise;
        const n = d === 0 ? 86 : d === 1 ? -12 : 0;
        data[index] = 244 - a * 0.86 - n;
        data[index + 1] = 219 - a * 1.12 - n;
        data[index + 2] = 171 - a * 1.26 - n * 0.86;
        data[index + 3] = 255;
      }
    }
    face.putImageData(pixels, 0, 0);
    face.globalCompositeOperation = 'source-atop';
    const { box, oval, ln, glow } = paint(face);
    // Weathering gathers around the exposed edges.
    for (let i = 0; i < (W + H) / 7; i++) {
      const x = r(W),
        y = r(H),
        side = i % 4;
      const d = r(15),
        a = side === 0 ? left[y] + d : side === 1 ? W - 1 - right[y] - d : x,
        b = side === 2 ? top[x] + d : side === 3 ? bottom[x] - d : y;
      glow(a, b, 2 + r(17), '#ab541c', 0.04 + r(9) / 100);
      for (let j = 0; j < 4; j++) {
        const tx = a + r(13) - 6,
          ty = b + r(13) - 6;
        if (r(5)) box(tx, ty, 1 + r(2), 1, '#933b1538');
        else oval(tx, ty, 1 + r(3), 1 + r(2), '#a3561b16');
      }
    }
    for (let i = 0; i < (W * H) / 87; i++) {
      const x = r(W),
        y = r(H);
      ln(x, y, x + r(4), y + r(2), r(2) ? '#7a381414' : '#fff5d42f');
    }
    ctx.drawImage(pad, 0, 0);
  }

  function ornaments(ctx, p, spread, lift, side, band, arch) {
    const { W, H, box, ln, oval, poly } = p,
      half = floor(W / 2);
    const ink = '#8e481ec4',
      soft = '#af6b388a',
      high = '#fff9bfba';
    const margin = side + 5;
    // Mirrored acanthus leaves and a pierced star at each corner.
    function star(x, y, s) {
      for (const [k, d] of [
        [ink, s],
        [high, s - 2],
      ]) {
        poly([x, y - d, x + 1, y - 1, x + d, y, x + 1, y + 1, x, y + d, x - 1, y + 1, x - d, y, x - 1, y - 1], k);
      }
      box(x, y, 1, 1, '#803026');
    }
    function curl() {
      ln(-1, 6, 0, 0, ink);
      ln(0, 0, 7, 0, ink);
      ln(0, 9, 8, 1, ink);
      ln(2, 9, 10, 1, high);
      star(3, 3, 4);
      const len = min(29, round(H * 0.11), round(W * 0.065));
      for (let i = 9; i < len; i++) {
        const u = (i - 9) / (len - 9);
        box(i, round(sin(u * PI * 2) * 1.8 + 1), 1, 1, ink);
      }
      if (len >= 18) {
        poly([8, 2, 12, 2, 16, 7, 12, 6], soft);
        ln(8, 2, 16, 7, ink);
        ln(9, 3, 13, 6, high);
        star(len, 1, 3);
        box(len + 5, 1, 1, 1, ink);
      }
      if (len >= 25) {
        ln(16, 4, 18, 4, ink);
        ln(18, 4, 22, 1, ink);
        ln(18, 5, 22, 2, high);
      }
    }
    for (const right of [false, true]) {
      ctx.save();
      if (right) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      const top = lift + 4,
        bottom = H - band - 5;
      ln(margin, top, margin, bottom, soft);
      ln(margin + 1, top + 9, margin + 1, bottom - 9, high);
      if (H > 110) star(margin, round(H * 0.5), 3);
      for (const end of [false, true]) {
        const start = end ? bottom : top;
        for (let i = margin; i < half - (spread ? 10 : 0); i++) {
          const y = start + arch(i);
          box(i, y, 1, 1, soft);
          box(i, y + (end ? -1 : 1), 1, 1, '#fff6b55e');
        }
        const mx = spread ? round(half * 0.54) : half;
        if (spread || !right) {
          const y = start + arch(mx);
          star(mx, y, 4);
          for (const dir of [-1, 1]) {
            ln(mx + 4 * dir, y, mx + 11 * dir, y, ink);
            box(mx + 14 * dir, y, 1, 1, ink);
          }
        }
        ctx.save();
        ctx.translate(margin, start);
        if (end) {
          ctx.translate(0, 1);
          ctx.scale(1, -1);
        }
        curl();
        ctx.transform(0, 1, 1, 0, 0, 0);
        curl();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function silk(p, tip) {
    const { W, H, box, ln, poly } = p;
    const x = floor(W / 2),
      w = max(4, min(8, round(W * 0.014))),
      length = min(58, round(H * 0.24));
    const start = tip - 2;
    box(x - 1, tip, 2, H - 2 * tip, '#52231b8c');
    box(x - 2, tip, 1, H - 2 * tip, '#fff5c345');
    function offset(i) {
      return round(x - 2 + sin((i / length) * PI) * w * 0.46);
    }
    for (const shadow of [true, false])
      for (let i = 0; i < length; i++) {
        const a = offset(i),
          bright = i < 3 || (i >= 9 && i <= 11);
        for (let dx = -w; dx <= w; dx++) {
          const d = abs(dx),
            y = start + i;
          if (i >= length - w + d) continue;
          if (shadow) box(a + dx + 2, y + 3, 1, 1, '#2e171e65');
          else {
            const k =
              d === w || i === 0 || i === length - w + d - 1
                ? '#481525'
                : d === w - 1 || i === length - w + d - 2
                  ? '#ef9c45'
                  : d === w - 2
                    ? '#95222b'
                    : bright
                      ? '#db4334'
                      : i < 7
                        ? '#6f1223'
                        : dx < 0
                          ? '#bc2a30'
                          : '#ad1e2a';
            box(a + dx, y, 1, 1, k);
          }
        }
      }
    const y = start + round(length * 0.48),
      a = offset(y - start);
    poly([a, y - w, a + 3, y, a, y + w, a - 3, y], gilt);
    ln(a - 4, y, a + 4, y, shine);
    ln(a, y - 4, a, y + 4, shine);
    box(a, y, 1, 1, '#773223');
  }

  window.drawBinding = function (cv, kind = 'spread') {
    const ctx = cv.getContext('2d'),
      p = paint(ctx, 6543);
    const { W, H, r } = p,
      spread = kind === 'spread';
    if (W < 48 || H < 40) return;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    const side = spread ? max(10, min(26, round(W * 0.036))) : 3;
    const lift = spread ? max(6, min(15, round(H * 0.047))) : 3;
    const band = spread ? max(6, min(11, round(H * 0.036))) : 4;
    const bow = spread ? lift - 2 : 1.25;
    const arch = (x) => {
      const u = max(0, min(1, (min(x, W - 1 - x) - side) / (W / 2 - side)));
      return round(-bow * Math.pow(sin(PI * u), 0.56));
    };
    const top = edge(W, (x) => lift + arch(x), spread ? 0.36 : 1, r);
    const bottom = edge(W, (x) => band + 1 - arch(x), spread ? 0.39 : 1, r).map((y) => H - y);
    const left = edge(H, () => side, spread ? 0.49 : 1, r);
    const right = edge(H, () => side, spread ? 0.49 : 1, r);
    if (spread) covers(ctx, p, lift, side, band, arch);
    sheet(ctx, p, spread, top, bottom, left, right);
    ornaments(ctx, p, spread, lift, side, band, arch);
    if (spread) silk(p, lift);
    ctx.restore();
  };
})();

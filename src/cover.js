// The first screen is the leather cover of the volume opened in play.
function paintCover() {
  const c = $('#cover').getContext('2d');
  const { W, H, r, box, ln, poly, oval, glow, fade } = paint(c, 728);
  const ink = '#21121b',
    plum = '#3e1622',
    brown = '#743024',
    gold = '#d59845',
    bright = '#ffdc84',
    warm = '#9e5831';
  function border(x, y, w, h, k) {
    box(x, y, w, 1, k);
    box(x, y + h - 1, w, 1, k);
    box(x, y, 1, h, k);
    box(x + w - 1, y, 1, h, k);
  }
  function gem(x, y, size, k) {
    poly([x - size, y, x, y - size, x + size, y, x, y + size + 1], k);
  }
  // Worn leaves projecting past the binding at the foot.
  box(4, 5, 246, 309, ink);
  box(5, 7, 244, 305, brown);
  box(12, 303, 231, 8, '#c78149');
  for (let i = 0; i < 7; i++) box(12 + r(3), 303 + i, 224 + r(5), 1, i % 2 ? '#814529' : '#f3bf72');
  box(4, 3, 242, 302, ink);
  box(3, 6, 245, 296, ink);
  fade(5, 303, ['#4e1723', '#802a2a', '#642032', '#461625', '#30131d'], 5, 241);
  glow(129, 104, 140, '#b34f32', 0.43);
  for (let i = 0; i < 13600; i++) box(6 + r(239), 6 + r(295), 1 + r(2), 1, r(2) ? '#170b221a' : '#ffb66f0d');
  for (const [n, k] of [
    [6, '#a15535'],
    [8, plum],
    [12, warm],
    [13, '#f5b04d'],
    [15, plum],
    [17, '#ae6233'],
  ])
    border(10 + n, n, 236 - 2 * n, 307 - 2 * n, k);
  // Spine, binding ribs, hand stitching.
  for (const [x, w, k] of [
    [5, 13, plum],
    [6, 5, brown],
    [7, 2, '#9f482d'],
    [13, 1, '#632330'],
    [16, 2, ink],
    [19, 1, brown],
  ])
    box(x, 6, w, 297, k);
  for (let y = 14; y < 300; y += 4) box(21, y, 1, 2, '#e48d50aa');
  for (let y of [16, 51, 92, 211, 252, 287]) {
    box(2, y - 4, 17, 11, ink);
    box(3, y - 3, 14, 8, brown);
    box(4, y - 3, 13, 2, gold);
    box(4, y + 3, 13, 1, warm);
    box(6, y - 2, 3, 5, '#d98346');
    box(6, y - 3, 3, 1, bright);
  }
  // A gold-inlaid star chart tooled into the leather.
  const cx = 133,
    cy = 131;
  for (const rad of [68, 71, 86, 93]) {
    for (let i = 0; i < 460; i++) {
      const a = (i * Math.PI) / 230;
      if (rad === 86 && i % 4) continue;
      box(cx + rad * Math.cos(a), cy + rad * Math.sin(a), 1, 1, '#e2a34d41');
    }
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      u = Math.cos(a),
      v = Math.sin(a);
    ln(cx + u * 59, cy + v * 59, cx + u * 80, cy + v * 80, '#ffc16a35');
    if (i % 2 === 0) gem(cx + u * 85, cy + v * 85, i % 4 ? 1 : 3, '#e6954b88');
  }
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      c.save();
      c.translate(dx < 0 ? 246 : 18, dy < 0 ? 302 : 4);
      c.scale(dx, dy);
      for (let a of [0, 1]) {
        c.save();
        if (a) c.transform(0, 1, 1, 0, 0, 0);
        for (let i = 0; i < 76; i++) {
          const y = 14 + Math.round((1 - i / 76) * (6 + 6 * Math.sin(i / 7)));
          box(15 + i, y, 1, 1, gold);
          if (i === 18 || i === 33 || i === 47) {
            poly([15 + i, y, 15 + i + 4, y + 4, 15 + i + 9, y + 5, 15 + i + 5, y + 1], gold);
            box(15 + i + 3, y + 2, 2, 1, bright);
          }
        }
        for (let x of [58, 65, 72]) gem(x, 21, x === 65 ? 2 : 1, gold);
        c.restore();
      }
      poly([0, 0, 36, 0, 30, 5, 17, 9, 9, 17, 5, 30, 0, 36], ink);
      poly([1, 1, 34, 1, 28, 4, 16, 8, 8, 16, 4, 28, 1, 34], gold);
      ln(1, 1, 33, 1, bright);
      ln(1, 1, 1, 33, bright);
      gem(6, 6, 4, brown);
      gem(6, 6, 2, bright);
      for (let j = 0; j < 3; j++) gem(19 + j * 6, 19 + j * 6, j === 0 ? 4 : 2, j ? gold : bright);
      c.restore();
    }
  for (const y of [28, 278]) {
    for (const d of [-1, 1]) {
      ln(cx + d * 9, y, cx + d * 54, y, gold);
      gem(cx + d * 13, y, 2, bright);
      gem(cx + d * 48, y, 2, gold);
      ln(cx + d * 22, y - 3, cx + d * 38, y - 3, warm);
      ln(cx + d * 22, y + 3, cx + d * 38, y + 3, warm);
    }
    gem(cx, y, 8, ink);
    gem(cx, y, 7, bright);
    gem(cx, y, 5, brown);
    gem(cx, y, 3, '#ed5e2d');
    gem(cx - 1, y - 1, 1, '#ffefa8');
  }
  for (let y of [76, 233]) {
    box(232, y - 7, 17, 16, ink);
    box(233, y - 6, 15, 13, brown);
    border(233, y - 6, 15, 13, gold);
    oval(239, y, 4, 4, ink);
    oval(239, y, 3, 3, gold);
    box(238, y - 2, 2, 2, bright);
  }
}

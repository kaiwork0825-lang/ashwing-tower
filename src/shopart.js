// Miniature shop interiors. The portrait, title and controls are drawn separately.
function paintShopBanner(canvas, id) {
  const c = canvas.getContext('2d');
  const { r, box, ln, poly, oval, fade, glow, pine, stars } = paint(c, 417);
  const night = id === 'moro',
    magic = id === 'celin',
    inn = id === 'inn',
    ink = '#140f20',
    gold = '#efac4b';
  const wall = magic ? '#302046' : night ? '#16253d' : inn ? '#51252a' : '#36202a';
  const light = magic ? '#ba68fa' : night ? '#36bade' : inn ? '#ffa338' : '#f96220';
  const beam = (x, y, w, h) => {
    box(x, y, w, h, ink);
    box(x + 1, y, w - 2, h - 1, magic ? '#4e315c' : '#623027');
    box(x + 1, y, w - 2, 1, magic ? '#ae6895' : '#b0653c');
    for (let i = 0; i < w / 3; i++) box(x + r(w), y + 1 + r(h - 2), r(5), 1, '#1a102138');
  };
  const lamp = (x, y) => {
    ln(x, 0, x, y, ink, 2);
    box(x - 5, y - 8, 11, 16, ink);
    box(x - 3, y - 9, 7, 19, ink);
    box(x - 4, y - 6, 9, 13, '#d05a24');
    box(x - 3, y - 5, 7, 11, '#ffba47');
    box(x - 1, y - 4, 3, 9, '#fff9c0');
    box(x - 5, y - 8, 11, 1, gold);
    box(x - 4, y + 7, 9, 1, gold);
    for (const d of [-1, 1]) box(x + 2 * d, y - 6, 1, 13, '#7c391f');
    glow(x, y, 29, '#ff7419', 0.59);
    glow(x, y, 10, '#fff46f', 0.53);
  };
  const bottle = (x, y, w, k) => {
    let h = 2 * w;
    box(x - 2, y - h - 5, 5, 6, ink);
    box(x - 1, y - h - 4, 3, 6, k);
    box(x - 2, y - h - 6, 5, 2, '#b87943');
    oval(x, y - w, w + 1, w + 1, ink);
    oval(x, y - w, w, w, k);
    box(x - w + 1, y - w - 1, 2 * w - 2, 1, '#ffffff9c');
    box(x - 1, y - h - 3, 1, 3, '#f7efff');
    box(x - w + 1, y - w - 2, 2, 3, '#ffffdf');
    box(x - 1, y - 2, 3, 1, '#ffffff66');
    glow(x, y - w, 3 * w, k, 0.45);
  };
  const counter = () => {
    beam(0, 45, 360, 11);
    box(0, 46, 360, 3, '#9e5133');
    box(180, 45, 104, 1, gold);
    for (let j = 0; j < 60; j++) box(180 + r(100), 46 + r(6), r(7), 1, r(2) ? '#ffcc5b55' : '#2a142a72');
  };
  const rack = (x) => {
    for (let y of [18, 34]) beam(x - 5, y, 31, 4);
    for (let i = 0; i < 3; i++) {
      let a = x + i * 10,
        b = 6 + i * 3;
      box(a - 1, b, 3, 28, ink);
      box(a, b, 1, 8, '#af5840');
      box(a - 1, b, 3, 2, gold);
      box(a - 4, b + 7, 9, 2, '#c47635');
      box(a - 1, b + 7, 3, 1, '#fff2b7');
      box(a - 2, b + 9, 5, 18, ink);
      box(a - 1, b + 9, 3, 17, '#647290');
      box(a - 1, b + 9, 1, 17, '#eae6ec');
      box(a + 1, b + 9, 1, 14, '#ae9c90');
      ln(a - 1, b + 26, a, b + 29, '#adcfe0');
    }
  };
  const cask = (x) => {
    oval(x, 28, 16, 16, ink);
    oval(x, 28, 14, 14, '#747180');
    oval(x, 28, 12, 12, '#783428');
    for (let i = -2; i <= 2; i++) {
      const h = 11 - Math.abs(i) * 2;
      box(x + i * 4, 28 - h, 1, h * 2, '#432023');
      box(x + i * 4 + 1, 29 - h, 1, h * 2, '#ae5632');
    }
    for (let i = 0; i < 8; i++)
      box(x + Math.cos(i * 0.785) * 13, 28 + Math.sin(i * 0.785) * 13, 1, 1, '#ffe0a5');
    oval(x, 31, 4, 4, ink);
    oval(x, 31, 3, 3, gold);
    box(x - 1, 30, 3, 8, '#8b4224');
    box(x, 31, 1, 6, '#ffd677');
  };
  box(0, 0, 360, 54, ink);
  for (let y = -1; y < 54; y += 7)
    for (let x = y % 2 ? -7 : 0; x < 360; x += 14) {
      box(x, y, 13, 6, wall);
      box(x + 1, y, 11, 1, '#ffeec51c');
      box(x + r(8), y + r(6), 3 + r(4), 1, '#04021724');
    }
  for (let x = 4; x < 360; x += 56) {
    box(x, 0, 7, 54, ink);
    box(x + 1, 0, 1, 54, '#905143');
    ln(x + 5, 18, x + 20, 0, ink, 4);
  }
  glow(34, 27, 42, light, 0.64);
  if (id === 'gran') {
    for (let x of [9, 93, 187, 287, 333]) rack(x);
    beam(209, 2, 65, 5);
    for (let j = 0; j < 3; j++) {
      const w = 25 - 3 * j,
        k = ['#19111d', '#975039', '#32131d'][j];
      oval(239, 29, w, w - 4, k);
      box(239 - w, 29, w * 2 + 1, 18, k);
    }
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.42;
      ln(
        239 + Math.sin(a) * 20,
        29 - Math.cos(a) * 16,
        239 + Math.sin(a) * 25,
        29 - Math.cos(a) * 22,
        '#321827',
        2,
      );
    }
    glow(239, 34, 42, '#f44b0b', 0.85);
    fade(23, 44, ['#c3211100', '#f6410c', '#ffab15'], 220, 38);
    for (let i = 0; i < 27; i++) {
      let x = 222 + r(33),
        y = 21 + r(14);
      poly([x - 3, 42, x - 2, y + 4, x + 2, y - 2, x + 1, y + 6, x + 4, 42], i % 2 ? '#ffad14' : '#ff6612');
    }
    for (let i = 0; i < 20; i++) oval(224 + r(29), 39 - r(4), 2, 2 + r(6), i % 2 ? '#fff59e' : '#ffdf2c');
    glow(240, 34, 22, '#ffc02d', 0.68);
    beam(210, 42, 62, 8);
    for (let i = 0; i < 45; i++) box(208 + r(58), 4 + r(38), 1, 1 + r(2), r(2) ? '#ffbd45' : '#ff6623');
    fade(44, 54, ['#24112000', ink]);
    poly(
      [
        202, 31, 233, 31, 233, 36, 227, 38, 226, 42, 232, 46, 232, 50, 210, 50, 210, 46, 215, 42, 215, 39,
        207, 36,
      ],
      ink,
    );
    box(202, 30, 31, 2, '#f78435');
    box(203, 32, 29, 2, '#74748b');
    box(209, 34, 11, 2, '#474057');
    ln(228, 37, 226, 42, '#c76844');
    box(212, 46, 18, 1, '#533340');
    ln(218, 24, 201, 29, ink, 3);
    ln(218, 24, 201, 29, '#b45d31', 2);
    ln(218, 24, 201, 29, '#efb263');
    poly([212, 20, 222, 17, 226, 27, 215, 30], ink);
    ln(214, 21, 221, 19, '#554b60', 4);
    ln(213, 20, 221, 18, '#bf9274');
    ln(222, 18, 225, 26, '#ffaf53');
  } else if (magic) {
    for (let y of [4, 24, 44]) {
      beam(0, y, 360, 4);
      for (let x = 7; x < 360; x += 10) {
        if (y === 4 || (x > 188 && x < 270)) continue;
        bottle(x, y - 2, 3 + r(2), ['#3888ae', '#885fa9', '#ba447a', '#1ba989'][r(4)]);
      }
    }
    glow(230, 23, 53, '#9824e8', 0.57);
    for (let x of [191, 203, 257, 267]) {
      let y = 10 + r(13);
      box(x, 0, 1, y, '#b68053');
      poly([x - 3, y, x, y - 5, x + 3, y, x, y + 7], '#b33de7');
      ln(x, y - 5, x - 2, y, '#fff2ff');
      glow(x, y, 9, '#e075ff', 0.87);
    }
    counter();
    for (let x of [211, 250])
      for (let j = 0; j < 4; j++) {
        let a = x - 8 + r(4),
          y = 41 - j * 4;
        box(a, y, 17, 4, ['#793658', '#454799'][j % 2]);
        box(a + 3, y + 1, 13, 2, '#d6a574');
        box(a + 1, y, 1, 4, gold);
      }
    oval(230, 41, 16, 3, ink);
    oval(230, 39, 13, 3, '#bc5d39');
    box(219, 39, 23, 1, gold);
    for (const [w, k] of [
      [15, ink],
      [14, '#90ecff'],
      [13, '#3b438a'],
      [11, '#5377de'],
      [9, '#65cdff'],
    ])
      oval(230, 23, w, w, k);
    glow(230, 23, 28, '#4acbff', 0.7);
    oval(230, 22, 7, 8, '#eaffff');
    oval(233, 20, 6, 7, '#5a98fa');
    ln(219, 19, 223, 14, '#ffffff', 2);
    box(237, 24, 5, 1, 'white');
    box(239, 22, 1, 5, 'white');
    bottle(205, 44, 7, '#e94b9d');
    bottle(253, 44, 6, '#23d9c2');
    bottle(267, 44, 5, '#8146f0');
  } else if (inn) {
    for (let x = 5; x < 365; x += 34) cask(x);
    for (let x of [12, 102, 202, 306]) lamp(x, 16);
    counter();
    for (let x of [219, 245]) {
      box(x + 9, 25, 8, 14, ink);
      box(x + 10, 27, 5, 10, gold);
      box(x + 10, 29, 3, 6, '#602325');
      box(x - 9, 21, 20, 24, ink);
      box(x - 7, 23, 16, 20, '#cd5419');
      box(x - 6, 26, 13, 15, '#f78b19');
      box(x - 5, 27, 3, 12, '#ffce35');
      box(x + 4, 27, 2, 12, '#a24317');
      box(x - 9, 40, 20, 3, '#ffcc79');
      for (let i = -6; i < 9; i += 4) oval(x + i, 22 - r(3), 4, 3 + r(3), '#fff4ce');
      box(x - 6, 24, 3, 6, '#fff6d6');
      glow(x, 26, 17, '#ff9e22', 0.35);
    }
    oval(195, 44, 15, 2, gold);
    oval(195, 40, 12, 5, '#c16027');
    oval(195, 38, 11, 4, '#eb9534');
    for (let j = 0; j < 3; j++) ln(188 + j * 5, 38, 191 + j * 5, 35, '#ffe58a', 2);
  } else {
    fade(0, 54, ['#0e163d', '#265786', '#97afd3']);
    stars(132, 42);
    glow(231, 21, 26, '#b5dcff', 0.6);
    oval(231, 21, 10, 10, '#f1ffff');
    for (let x = 0; x < 360; x += 3 + r(6)) pine(x, 48, 7 + r(20), '#172543');
    for (let x = 0; x < 360; x += 13) {
      const v = 5 + Math.round(6 * Math.sin(x * 0.052));
      box(x, 0, 13, v + 4, x % 2 ? '#8a2046' : '#d2632f');
      oval(x + 6, v + 3, 6, 3, x % 2 ? '#af3456' : '#df7733');
      box(x, v + 3, 13, 1, gold);
    }
    for (let x of [10, 80, 174, 268, 337]) {
      beam(x, 0, 6, 54);
      lamp(x + 9, 20);
    }
    counter();
    for (const x of [203, 251]) {
      for (let i = 0; i < 4; i++) {
        let u = x + r(5) - 10,
          y = 41 - i * 4;
        box(u, y, 20, 4, ['#3b7c89', '#983452', '#ad5c32', '#60398b'][i]);
        box(u + 3, y, 2, 4, gold);
        box(u + 17, y, 1, 4, gold);
      }
    }
    bottle(215, 44, 5, '#12a998');
    for (let i = 0; i < 45; i++) {
      let u = 222 + r(20),
        y = 44 - r(11) + Math.abs(232 - u) * 0.3;
      box(u, y, 4, 2, '#ac4f24');
      box(u, y, 3, 1, i % 3 ? gold : '#fff5a4');
    }
    glow(232, 40, 16, '#ffae16', 0.38);
  }
  const shade = c.createLinearGradient(0, 0, 360, 0);
  for (const [x, k] of [
    [0, 0.42],
    [0.09, 0.08],
    [0.17, 0.66],
    [0.45, 0.8],
    [0.53, 0.05],
    [0.71, 0],
    [0.81, 0.67],
    [1, 0.81],
  ])
    shade.addColorStop(x, 'rgba(6,8,26,' + k + ')');
  box(0, 0, 360, 54, shade);
}

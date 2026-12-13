/* Side-view landscapes and interiors on three parallax planes. */
(() => {
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const fixed = new Set(['inn', 'dawn', 'nest']);
  const forest = new Set(['forest', 'eyewood', 'eyewood_n', 'bog', 'roots']);
  const cave = new Set(['warren', 'roots', 'trollcave']);
  const stone = new Set(['tower', 'nest', 'village', 'hill']);
  const full = '#070b19';
  function torch(p, x, y, s = 1) {
    p.lights.push([x, y, s]);
    p.glow(x, y - 4, 39 * s, '#f45e17', 0.3);
  }
  function lamp(p, x, y, s = 1, chain = 22) {
    const { box, ln, glow } = p;
    ln(x, y - chain, x, y - 8, '#181320');
    box(x - 2, y - 8, 5, 2, '#211725');
    box(x - 4, y - 6, 9, 2, '#28182a');
    box(x - 3, y - 4, 7, 7, '#321d28');
    box(x - 2, y - 4, 5, 6, '#fa8527');
    box(x - 1, y - 4, 3, 5, '#ffec93');
    box(x - 4, y + 2, 9, 2, '#301620');
    box(x - 1, y + 4, 3, 2, '#2a1321');
    glow(x, y, 32 * s, '#ff6615', 0.52);
    glow(x, y, 12 * s, '#ffac31', 0.6);
    box(x, y - 3, 1, 3, '#fffdb8');
  }
  function blocks(p, x, y, w, h, dark, colors, bw = 14, bh = 7) {
    const { box, r } = p;
    box(x, y, w, h, dark);
    for (let i = 0; i < h; i += bh) {
      for (let j = 0; j < w;) {
        const l = Math.min(w - j, j === 0 && (i / bh) % 2 ? (bw * 0.55) | 0 : bw + r(4) - 2);
        box(x + j, y + i, l - 1, bh - 1, colors[r(colors.length)]);
        box(x + j + 1, y + i, l - 2, 1, '#ffefd914');
        if (r(2)) box(x + j + r(l), y + i + r(bh), r(4), 1, '#00002026');
        j += l;
      }
    }
  }
  function boards(p, x, y, w, h, k, shine) {
    const { box, r } = p;
    box(x, y, w, h, k);
    box(x, y, w > h ? w : 2, w > h ? 2 : h, shine);
    for (let i = 0; i < (w * h) / 16; i++) {
      const a = r(w),
        b = r(h);
      box(
        x + a,
        y + b,
        w > h ? Math.min(2 + r(9), w - a) : 1,
        w > h ? 1 : Math.min(2 + r(9), h - b),
        r(2) ? '#fff8cf11' : '#05010b29',
      );
    }
  }
  function windowPane(p, x, y, w, h, warm) {
    const { box, ln, glow } = p;
    box(x - 2, y - 2, w + 4, h + 4, '#221726');
    box(x, y, w, h, warm ? '#f28a37' : '#3e527c');
    box(x + 1, y + 1, w - 2, h * 0.7, warm ? '#ffe691' : '#6982a6');
    if (!warm) {
      for (let j = 0; j < 5; j++) ln(x + 1, y + 1 + j * 4, x + w - 1, y + 4 + j * 4, '#304263');
    }
    for (let j = 3; j < w - 1; j += Math.max(3, Math.round(w / 3))) box(x + j, y, 1, h, '#372031');
    box(x, y + h * 0.45, w, 1, '#462234');
    box(x - 3, y + h + 1, w + 6, 2, '#211827');
    box(x - 2, y + h + 1, w + 2, 1, warm ? '#ae6041' : '#7b6d71');
    if (warm) glow(x + w / 2, y + h / 2, w * 1.9, '#ff7013', 0.37);
  }
  function landscape(p, id) {
    const { W, H, box, ln, oval, r, fade, glow, cloud, ridge, stars } = p;
    const day = id === 'dawn',
      ash = id === 'hill',
      dusk = id === 'village' || id === 'fork',
      dwarf = id === 'mtn';
    const sun = day || dusk,
      X = Math.round(W * (day ? 0.37 : 0.62)),
      Y = day ? 82 : 68;
    fade(
      0,
      162,
      day
        ? ['#425485', '#fca076', '#fff2b0', '#fff0ad']
        : ash
          ? ['#171324', '#722d48', '#ff8452', '#f8c26e']
          : dusk
            ? ['#171936', '#4c406b', '#eb806b', '#ffc36f']
            : dwarf
              ? ['#141d3a', '#405779', '#9bc0ce', '#f9dcb0']
              : ['#0a1127', '#192f56', '#407c97', '#b5e1ca'],
    );
    if (!day) stars(W / 5, 92);
    glow(X, Y, 110, sun ? '#ffc34f' : ash ? '#ff542b' : '#75e5ff', 0.65);
    const rad = dwarf ? 14 : day ? 26 : ash ? 18 : 21;
    oval(X, Y, rad + 1, rad + 1, sun || ash ? '#ffd76a' : '#9ce4ee');
    oval(X, Y, rad, rad, sun || ash ? '#fff2bc' : '#ebffff');
    glow(X, Y, rad * 1.8, sun || ash ? '#ffe680' : '#affbff', 0.72);
    for (let j = 0; j < W / 11; j++) {
      const x = r(W),
        y = 21 + r(88);
      cloud(x, y, 18 + r(60), 2 + r(7), sun ? '#ffb88630' : ash ? '#7c34413b' : '#4b7caa34');
      box(x - 4, y + 1, r(27), 1, sun ? '#ffe69178' : '#b2cae756');
    }
    ridge(
      dwarf ? 97 : 110,
      dwarf ? 38 : 18,
      44,
      ...(sun
        ? ['#bc6b71', '#da7c6c', '#fba279']
        : ash
          ? ['#7e394a', '#b7564f', '#d46147']
          : dwarf
            ? ['#4a6281', '#758b9d', '#b6d0d3']
            : ['#245079', '#376282', '#688faf']),
    );
    ridge(
      dwarf ? 123 : 126,
      23,
      34,
      ...(sun
        ? ['#6c465e', '#92516a', '#bd6969']
        : ash
          ? ['#55293f', '#743741', '#a44249']
          : ['#203657', '#374d68', '#456889']),
    );
    if (id === 'hill' || id === 'dawn' || id === 'fork') {
      const scale = id === 'hill' ? 0.77 : id === 'dawn' ? 0.63 : 0.4;
      const x = Math.round(W * (day ? 0.62 : 0.54)),
        y = day ? 126 : ash ? 131 : 115;
      for (let i = -7; i < 8; i++) {
        const a = x + i * 19;
        box(a, y + 5, 19, 3, '#2f2339');
        box(a, y + 5, 19, 1, '#dfa356');
        for (let u = -9; u < 10; u++)
          box(a + u + 9, y + 8, 1, Math.abs(u) > 7 ? 45 : 10 - Math.sqrt(72 - u * u), '#342139');
      }
      p.poly([x - 53, y + 50, x - 33, y + 1, x + 26, y - 1, x + 70, y + 54], '#312341');
      tower(p, x, y, scale);
      if (sun || ash) fade(44, 160, ['#ff805500', '#ff866539', '#ffd68099']);
    }
    if (id === 'village') {
      for (let x = 0; x < W; x += 9 + r(13)) {
        const y = 80 + r(39),
          w = 8 + r(7);
        box(x - w, y, w * 2, 70, '#3f2c43');
        p.poly([x - w - 4, y, x, y - w * 1.5, x + w + 4, y], '#33243b');
        box(x + 3, y - w, 3, 13, '#33243b');
        for (let i = 0; i < 3; i++) if (r(2)) box(x - w + 3 + i * 5, y + 4, 2, 3, '#ffc46e');
      }
    }
    fade(
      107,
      173,
      sun
        ? ['#fd966100', '#f4996977', '#f8ae7a']
        : ash
          ? ['#e8512700', '#f260395c', '#ff8a36']
          : ['#5dbde800', '#5793bc69', '#7aaebe'],
    );
    for (let j = 0; j < 2; j++) {
      const k = sun ? ['#4c354c', '#282439'][j] : ash ? ['#402239', '#251a2e'][j] : ['#274464', '#152d4b'][j];
      for (let x = 0; x < W + 8; x += 3 + r(4)) {
        const y = 146 + j * 16 + sin(x * 0.035 + j * 4) * 7 + cos(x * 0.013 + j * 3) * 8;
        box(x, y, 10, H - y, k);
        p.pine(x, y + 2, 7 + j * 3 + r(17), k);
      }
    }
    fade(124, 179, sun ? ['#f1977100', '#e68b6c65'] : ['#4582a200', '#40719496']);
  }
  function inn(p) {
    const { W, H, r, box, ln, poly, oval, glow, fade } = p;
    const x = Math.round(W * 0.515);
    fade(0, H, ['#1b1020', '#5c2c24', '#261526']);
    for (let i = 0; i < W; i += 11) boards(p, i, 0, 10, 165, ['#492327', '#55262a', '#54282a'][r(3)], '#68332a');
    boards(p, 0, 113, W, 7, '#381d23', '#754334');
    boards(p, 0, 152, W, 14, '#2a1520', '#563022');
    for (let u = x - 140; u < W + 175; u += 250) {
      const a = u - 59;
      boards(p, a, 62, 105, 76, '#341d25', '#663428');
      box(a + 4, 65, 97, 66, '#211320');
      for (let j = 0; j < 3; j++) {
        const y = 81 + j * 19;
        boards(p, a + 3, y, 98, 4, '#542929', '#9c5131');
        for (let i = 0; i < 13; i++) {
          let v = a + 6 + i * 7,
            b = y - 4 - r(6),
            k = ['#663049', '#51715b', '#a85528', '#765950'][r(4)];
          if (!r(4)) continue;
          box(v, b, 5, y - b, k);
          box(v + 1, b - 4, 3, 4, k);
          box(v + 1, b - 4, 3, 1, '#ffb458');
          box(v + 1, b + 1, 1, 2, '#ffc45c');
          box(v, b + 4, 5, 2, '#e8b76c65');
        }
      }
      boards(p, a + 67, 64, 4, 72, '#3f2023', '#7f4731');
    }
    for (let u = x - 240; u < W + 170; u += 248) {
      windowPane(p, u - 21, 65, 42, 47, false);
      box(u - 20, 66, 40, 44, '#0c1d4c4a');
      glow(u, 74, 45, '#6677fc', 0.24);
      for (const s of [-1, 1]) {
        poly([u + s * 25, 60, u + s * 6, 60, u + s * 19, 92, u + s * 9, 116, u + s * 26, 117], '#721e2c');
        ln(u + s * 8, 61, u + s * 19, 91, '#c94431', 2);
        box(u + s * 21 - 3, 93, 7, 3, '#dc8834');
      }
    }
    // Rough-hewn stone hearth with an arched mouth.
    blocks(p, x - 35, 0, 70, 152, '#2b1922', ['#674039', '#603537', '#714639', '#734039']);
    blocks(p, x - 48, 95, 96, 67, '#2b1824', ['#764533', '#55302f', '#7e4934']);
    boards(p, x - 54, 91, 108, 8, '#492226', '#a85c34');
    box(x - 53, 99, 106, 3, '#200f1c');
    glow(x, 133, 85, '#ff5f18', 0.48);
    for (let j = 0; j < 2; j++) {
      let k = j ? '#210f19' : '#e8833f',
        a = j ? 31 : 34;
      oval(x, 131, a, 25 - j * 3, k);
      box(x - a, 130, 2 * a + 1, 31, k);
    }
    for (let i = -28; i < 27; i += 9)
      for (let j = 0; j < 3; j++) box(x + i + (j % 2) * 3, 121 + j * 7, 8, 6, '#4a1c24');
    for (let j = 0; j < 8; j++) ln(x - 23 + r(20), 154 + r(6), x + 23 - r(15), 152 + r(6), '#7c381d', 3);
    for (let i = 0; i < 3; i++) torch(p, x - 12 + i * 12, 155, 1.85 - (i % 2) * 0.35);
    glow(x, 146, 49, '#ff6519', 0.7);
    glow(x, 161, 77, '#ff8b1c', 0.26);
    boards(p, x - 42, 157, 84, 7, '#612d24', '#d77231');
    // Brass-edged heraldic plaque
    for (const [w, k] of [
      [13, '#241322'],
      [11, '#cc8b3f'],
      [9, '#8e2430'],
    ])
      poly([x - w, 69 - w * 0.5, x, 66 - w * 0.5, x + w, 69 - w * 0.5, x + w, 75, x, 75 + w, x - w, 75], k);
    ln(x, 65, x, 79, '#ffd26c', 2);
    ln(x - 5, 70, x + 6, 70, '#ec9e46', 2);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        let u = x + s * (31 + i * 6),
          y = 84 + i * 3;
        box(u - 1, y, 3, 91 - y, '#ffd079');
        box(u - 1, y - 4, 2, 3, '#fff4a0');
        glow(u, y - 1, 13, '#ff7d0c', 0.78);
      }
    }
    for (let a = x - 214; a < W; a += 281) {
      for (let j = 0; j < 3; j++) {
        const y = 160 - (j % 2) * 4,
          u = a + 10 + j * 25;
        oval(u, y - 14, 12, 14, '#311420');
        boards(p, u - 10, y - 26, 20, 25, '#723822', '#b96528');
        for (let k = 0; k < 5; k++) ln(u - 8 + k * 4, y - 25, u - 8 + k * 4, y, '#3e2023');
        for (let k of [22, 7]) {
          box(u - 12, y - k, 24, 4, '#29202b');
          box(u - 11, y - k, 20, 1, '#926955');
        }
      }
      boards(p, a - 5, 126, 118, 7, '#4d2524', '#b26734');
    }
    for (let a = x - 64; a > -108; a -= 131) pillar(p, a);
    for (let a = x + 65; a < W + 114; a += 131) pillar(p, a);
    boards(p, 0, 33, W, 17, '#341a23', '#673122');
    for (let a = x - 93; a > -100; a -= 130) lamp(p, a, 68, 1.6);
    for (let a = x + 92; a < W + 100; a += 130) lamp(p, a, 68, 1.6);
    fade(0, 82, ['#070716ed', '#07061500']);
    fade(144, 172, ['#120c1a00', '#130b1a98']);
  }
  function pillar(p, a) {
    const { box, ln } = p;
    for (let k of [-1, 1]) {
      ln(a, 86, a + k * 37, 49, '#241520', 7);
      ln(a, 84, a + k * 37, 47, '#653326', 4);
      ln(a, 83, a + k * 37, 46, '#8f492e');
    }
    boards(p, a - 6, 45, 13, 117, '#301720', '#82402a');
    for (let y of [54, 84, 134, 148]) {
      box(a - 7, y, 15, 5, '#1b1421');
      box(a - 6, y + 1, 13, 1, '#896249');
      box(a - 3, y + 2, 2, 2, '#b57a45');
    }
  }
  function house(p, x, y, w, h, dwarf, variant) {
    const { box, poly, ln, r, glow } = p;
    const a = x - w / 2,
      b = y - h,
      peak = b - w * 0.43;
    const wood = '#26172a',
      beam = dwarf ? '#523839' : '#73352b';
    const slate = dwarf || variant === 1;
    blocks(p, x - w * 0.25, peak + 7, 11, w * 0.6, '#40202f', ['#593340', '#673e44'], 6, 4);
    box(x - w * 0.25 - 2, peak + 5, 15, 4, wood);
    box(x - w * 0.25 - 1, peak + 5, 13, 1, '#e8793b');
    for (let i = 0; i < 12; i++)
      p.oval(x - w * 0.25 + 5 + sin(i * 0.42) * 6 - i, peak - i * 3, 3 + i * 0.63, 3, '#af7e8025');
    box(a, b, w, h, wood);
    box(a + 3, b, w - 7, h, dwarf ? '#41313a' : ['#935044', '#80566a', '#a7644a'][variant]);
    for (let j = 0; j < 5; j++) {
      let u = a + (j * (w - 6)) / 4;
      boards(p, u, b, 5, h, wood, beam);
    }
    for (let v = 1; v <= 2; v++) ln(a + 4, b + 3, a + w * 0.3, b + h * 0.47, wood, v);
    ln(a + w - 5, b + 3, a + w * 0.74, b + h * 0.47, wood, 2);
    boards(p, a, b + h * 0.49, w, 6, wood, beam);
    poly([a - 11, b + 6, x, peak, a + w + 11, b + 6], wood);
    poly([a - 8, b, x, peak, a + w + 8, b], slate ? '#3f3b50' : '#752840');
    for (let j = 3; j < b - peak; j += 4) {
      let l = Math.floor((j / (b - peak)) * (w * 0.5 + 6));
      box(x - l, peak + j, l * 2, 1, wood);
      for (let u = -l; u < l - 1; u += 4) if (r(3)) box(x + u, peak + j - 1, 3, 1, slate ? '#615568' : '#b5403b');
    }
    for (let side of [-1, 1]) {
      ln(x, peak - 4, x + side * (w / 2 + 10), b, wood, 4);
      ln(x, peak - 5, x + side * (w / 2 + 10), b - 1, side === 1 ? '#ba6841' : '#834343', 2);
    }
    box(x, peak - 8, 2, 9, '#201529');
    if (variant === 1) {
      let v = peak + (b - peak) * 0.65;
      p.oval(x, v, 8, 8, wood);
      p.oval(x, v, 6, 6, '#e79845');
      p.oval(x, v, 4, 4, '#ffe08c');
      box(x - 6, v, 13, 1, wood);
      box(x, v - 6, 1, 13, wood);
      glow(x, v, 18, '#ff7023', 0.42);
    } else windowPane(p, x - 5, peak + (b - peak) * 0.48, 10, 11, true);
    for (let side of [-1, 1]) {
      windowPane(p, x + w * 0.28 * side - 6, b + h * 0.2, 12, Math.max(8, h * 0.2), true);
      windowPane(p, x + w * 0.32 * side - 5, b + h * 0.67, 10, h * 0.22, true);
    }
    box(x - 10, y - 25, 21, 26, wood);
    box(x - 7, y - 23, 15, 23, '#60312b');
    for (let i = 0; i < 4; i++) box(x - 6 + i * 4, y - 23, 1, 23, '#382130');
    box(x - 7, y - 10, 2, 2, '#ffb55e');
    glow(x + 16, y - 23, 28, '#ff7022', 0.46);
    lamp(p, x + 15, y - 21, 0.9);
    if (variant === 2) {
      const width = Math.floor(w / 10) - 2;
      for (let j = -5; j < 5; j++) {
        let v = y - 29,
          u = x + width * j;
        box(u, v - 7, width, 9, j % 2 ? '#d88b50' : '#992c33');
        p.oval(u + width * 0.5, v + 1, Math.floor(width * 0.5), 3, j % 2 ? '#f8bb69' : '#b63230');
        box(u, v - 7, width, 1, '#fbc074');
      }
      box(x - 5 * width, y - 34, width * 10 + 1, 1, '#f7b64c');
    }
    box(a - 3, y - 3, w + 6, 7, '#211626');
    box(a - 3, y - 4, w + 6, 1, '#ad6660');
  }
  function shaft(p, x) {
    const { box, oval, ln, r, glow } = p;
    for (let u = -53; u < 56; u += 10) {
      const a = x + u;
      rock(p, a, 166, 23 + r(18), 74 + r(48) - Math.abs(u) * 0.53, ['#231f36', '#383145', '#564153'], -1);
    }
    oval(x, 138, 33, 40, '#201525');
    box(x - 34, 131, 69, 34, '#161329');
    for (let d of [-1, 1]) {
      boards(p, x + d * 32 - 6, 101, 11, 62, '#281a26', '#634139');
      ln(x + d * 31, 122, x + d * 11, 103, '#35202a', 6);
      ln(x + d * 31, 122, x + d * 11, 103, '#915440', 2);
      box(x + d * 32 - 6, 143, 13, 6, '#1a1525');
      box(x + d * 32 - 6, 143, 13, 1, '#98543b');
      lamp(p, x + d * 22, 125, 0.87);
    }
    boards(p, x - 46, 98, 92, 8, '#3e262d', '#844a39');
    for (let i = 0; i < 3; i++) boards(p, x - 24, 144 + i * 8, 48, 5, '#312027', '#694341');
    const wheel = (u, v, s) => {
      oval(u, v, s, s, '#181527');
      oval(u, v, s - 3, s - 3, '#4d3540');
      oval(u, v, s - 5, s - 5, '#191924');
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8;
        ln(u, v, u + cos(a) * (s - 3), v + sin(a) * (s - 3), '#845345', 2);
        box(u + cos(a) * s - 2, v + sin(a) * s - 2, 4, 4, '#181527');
      }
      oval(u, v, 5, 5, '#281c29');
      oval(u, v, 3, 3, '#ef873f');
      glow(u, v, 16, '#ff5a1c', 0.5);
    };
    wheel(x - 43, 128, 20);
    wheel(x - 25, 150, 12);
  }
  function village(p, dwarf) {
    const { W, box, ln, fade, r } = p;
    for (let a = -15, j = 0; a < W + 96; j++) {
      const w = dwarf ? 100 : 74 + 2 * r(21);
      if (dwarf && j % 3 === 1) shaft(p, a);
      else if (dwarf && j % 3 === 0) {
        trestle(p, a, 66, true);
        house(p, a, 163, 80, 31, true, 0);
      } else house(p, a, 163, w, 38 + r(30), dwarf, j % 3);
      a += w + 22 + r(23);
    }
    if (!dwarf) {
      let x = 0;
      while (x < W + 30) {
        let w = 97 + r(61);
        for (let i = 0; i < w; i++) {
          const y = 47 + Math.round(sin((i * Math.PI) / w) * 14);
          box(x + i, y, 1, 1, '#20172c');
          if (i % 20 === 10) lamp(p, x + i, y + 8, 0.65, 8);
          if (i % 10 === 5) p.poly([x + i - 3, y, x + i + 3, y, x + i, y + 8], r(2) ? '#ab2934' : '#d28c45');
        }
        x += w;
      }
    }
    fade(113, 172, ['#25122c00', '#130b23b3']);
  }
  function leaves(p, x, y, w, h, k, l) {
    const { r, oval, box } = p;
    for (let i = 0; i < w * 0.86; i++) {
      const u = x + r(w * 2) - w,
        v = y + r(h) - h * 0.5 + Math.abs(x - u) * 0.2;
      oval(u, v, 3 + r(7), 2 + r(6), k);
      for (let j = 0; j < 5; j++) box(u - 6 + r(14), v - 6 + r(9), 1 + r(4), 1 + r(3), r(2) ? k : l);
    }
  }
  function tree(p, x, y, h, w, k, l, bog, mark) {
    const { ln, box, poly, oval, glow, r } = p;
    const a = w * 0.6,
      b = y - h;
    poly(
      [
        x - w * 1.6,
        y,
        x - a,
        y - h * 0.13,
        x - a * 0.75,
        b + h * 0.44,
        x - w * 1.3,
        b,
        x + a,
        b,
        x + a * 0.64,
        b + h * 0.64,
        x + a,
        y - h * 0.11,
        x + w * 1.74,
        y,
      ],
      k,
    );
    for (let d of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const v = b + h * 0.13 + r(h * 0.36),
          z = x + d * (14 + r(23)),
          u = v - 7 - r(19);
        poly([x, v + w, x + d * 6, v + w * 0.68, z, u + 4, z + 10 * d, u - 19, z, u, x, v - 4], k);
        ln(x, v - 4, z, u, k, 3);
        ln(z, u, z + 18 * d, u - 6, k, 2);
        ln(z + 16 * d, u - 5, z + 22 * d, u - 12, k);
        if (bog) {
          for (let i = 0; i < 9; i++) {
            let m = z + i * d;
            ln(m, u - i * 0.25, m, u + r(26), k);
            box(m, u + r(9), 1, 1 + r(6), l);
          }
          ln(z, u, z - 3 * d, u - 18, k, 2);
          ln(z - 2 * d, u - 14, z - 12 * d, u - 18, k);
        } else leaves(p, z + 9 * d, u - 7, 19, 11, k, l);
      }
      for (let j = 0; j < 6; j++) {
        let v = y - r(17),
          u = x + (w * 0.5 + r(19)) * d;
        ln(x, v, u, y - 1, k, 1 + r(3));
        if (!r(3)) ln(x, v - 1, u, y - 3, l);
      }
    }
    for (let j = 0; j < w; j++) {
      let u = x + r(w * 0.8) - w * 0.4,
        v = y - r(h);
      ln(u, v, u + r(6) - 2, v - r(23) - 2, r(2) ? l : '#07031830');
    }
    ln(x - a * 0.83, b + h * 0.56, x - a, y - h * 0.13, l, 2);
    if (mark) {
      let v = y - 56 - r(18);
      poly([x - 8, v, x - 3, v - 4, x + 2, v - 4, x + 8, v, x + 2, v + 4, x - 3, v + 4], '#644027');
      ln(x - 7, v, x, v - 4, '#c17437');
      ln(x, v - 4, x + 7, v, '#c17437');
      ln(x - 7, v, x, v + 3, '#b56432');
      ln(x, v + 3, x + 7, v, '#b56432');
      oval(x, v, 3, 3, '#df9e4a');
      box(x, v - 2, 1, 5, '#250e22');
      glow(x, v, 10, '#ff9113', 0.42);
    }
  }
  function lake(p, id) {
    const { W, r, box, oval, glow, fade } = p;
    const k = id === 'bog' ? '#9fd079' : id === 'roots' ? '#80f4d0' : '#ff3929';
    fade(134, 171, ['#203448', '#35504c', '#142d39']);
    for (let i = 0; i < W * 0.8; i++) {
      let x = r(W),
        y = 135 + r(32);
      box(x, y, 2 + r(14), 1, r(3) ? k + '56' : '#130b2838');
      if (!r(30)) {
        oval(x, y, 5 + r(6), 1, '#15332e');
        box(x - 5, y - 1, 4, 1, k + '99');
        glow(x, y, 11, k, 0.16);
      }
    }
  }
  function woods(p, id) {
    const { r, W, box, fade, glow, stars, oval, pine } = p;
    const day = id === 'eyewood',
      bog = id === 'bog',
      fir = id === 'forest';
    if (fir) landscape(p, id);
    else {
      fade(
        0,
        172,
        day
          ? ['#154041', '#597443', '#ffed9e', '#538f64']
          : bog
            ? ['#121f33', '#225056', '#81b685', '#93b67d']
            : ['#0c0f26', '#213052', '#59679e', '#396172'],
      );
      if (!day && !bog) stars(W / 4, 122);
      const x = W * 0.44;
      glow(x, 76, 94, day ? '#fff297' : bog ? '#79d7a0' : '#9081e9', 0.79);
      if (!day && !bog) oval(x, 76, 20, 20, '#d7cfff');
    }
    for (let j = 0; j < 2; j++) {
      const k = day
        ? ['#74915c', '#376551'][j]
        : bog
          ? ['#437d6d', '#20514e'][j]
          : fir
            ? ['#326184', '#173957'][j]
            : ['#474e85', '#273764'][j];
      const l = day ? '#9bbf5769' : bog ? '#70bf745f' : '#699dda3d';
      for (let x = -27; x < W + 37; x += (fir ? 15 : 9) + r(j ? 31 : 18)) {
        let h = 55 + r(108),
          y = 146 + r(13);
        if (fir) pine(x, y, Math.min(h, 47 + Math.abs(x - W * 0.62) * 0.8), k, l);
        else tree(p, x, y, h + r(28), j ? 8 : 5, k, l, bog, false);
        if (!bog && !fir) leaves(p, x, y - 12, 18, 11, k, l);
      }
      let haze = day ? '#ffe889' : bog ? '#abd276' : fir ? '#83cef2' : '#a8a4ee';
      fade(46, 168, [haze + '00', haze + '20', haze + '70', haze + '44']);
    }
    for (let i = 0; i < W / 50; i++) {
      let x = r(W),
        y = 92 + r(50);
      glow(x, y, 48, day ? '#eafd8c' : bog ? '#d9f86e' : fir ? '#76c1f8' : '#a7b8ff', 0.2);
    }
    if (bog) lake(p, id);
    for (let x = 0; x < W; x += 21 + r(25)) {
      let i = 8 + r(28),
        w = r(2) ? 4 : 13;
      p.poly([x + i, -2, x + i + w, -2, x - 7, 159, x - 23, 161], day ? '#ffffba21' : '#acffed11');
    }
  }
  function forestEdge(p, id) {
    const { W, r, pine, fade, box, ln, glow } = p;
    const day = id === 'eyewood',
      fir = id === 'forest',
      bog = id === 'bog',
      eye = id.startsWith('eyewood');
    const k = day ? '#122d35' : bog ? '#10282f' : fir ? '#0c203d' : '#121632';
    const l = day ? '#366345' : bog ? '#254643' : fir ? '#234a62' : '#303967';
    for (let a = 0; a < W; a += 69 + r(72)) {
      if (fir) pine(a, 166, 112 + r(71), k, l);
      else tree(p, a, 163, 158 + r(49), 16 + r(15), k, l, bog, eye);
      if (!bog && !fir) {
        leaves(p, a, 27, 53, 33, k, l);
        leaves(p, a + 29, 22, 44, 26, k, l);
      }
    }
    for (let j = 0; j < W; j += 11 + r(24)) {
      const y = 154 + r(10);
      leaves(p, j, y, 15 + r(9), r(13) + 3, k, l);
      for (let i = 0; i < 12; i++) {
        let x = j + r(20);
        ln(x, y, x + r(9) - 4, y - 3 - r(12), r(4) ? k : l);
      }
    }
    for (let j = 0; j < W; j += 22 + r(40)) {
      if (!r(4)) continue;
      const x = j + r(11),
        y = 150 + r(11);
      for (let i = 0; i < 8; i++) {
        let u = x + r(12) - 6,
          v = y - r(9);
        const color = day ? '#edb556' : bog ? '#c5ed76' : fir ? '#80d9eb' : '#ce99ff';
        box(u, v, 1 + r(2), 1, color);
        if (!r(3)) glow(u, v, 5, color, 0.66);
      }
    }
    fade(135, 174, ['#0b121c00', '#060c1dc0']);
  }
  function rock(p, x, y, w, h, colors, dir = 1) {
    const { poly, ln, box, r } = p;
    let b = x + w * 0.32,
      t = y + h * dir,
      c = x + r(w * 0.8) - w * 0.4;
    poly(
      [x - w, y, x - w * 0.45, y + h * dir * 0.58, c, t, x + w * 0.52, y + h * dir * 0.64, x + w, y],
      colors[0],
    );
    poly([x - w * 0.86, y, c, t, c + w * 0.21, y + h * 0.33 * dir, b, y], colors[1]);
    poly([x - w * 0.86, y, c, t, x - w * 0.28, y + h * 0.23 * dir], colors[2]);
    for (let i = 0; i < 7; i++) {
      let v = x - w * 0.35 + r(w * 0.61),
        z = y + dir * r(h * 0.28);
      box(v, z, 1 + r(4), 1 + r(2), colors[r(3)]);
    }
    ln(x - w * 0.85, y, c, t, colors[2]);
  }
  function stalactites(p, id) {
    const { W, r, box, ln, fade, glow } = p;
    const roots = id === 'roots',
      warren = id === 'warren';
    const colors = roots
      ? ['#241c3d', '#382e52', '#414068']
      : warren
        ? ['#272136', '#393447', '#53455a']
        : ['#2a2338', '#43304a', '#715245'];
    fade(
      0,
      173,
      roots
        ? ['#16102a', '#302a54', '#32626b', '#142c41']
        : warren
          ? ['#110f25', '#342e4a', '#68505c', '#333343']
          : ['#190f1d', '#38253d', '#9e5841', '#3d2534'],
    );
    for (let x = 0; x < W + 15; x += 15 + r(29)) {
      rock(p, x, 0, 27 + r(43), 42 + r(67), colors);
      rock(p, x, 170, 20 + r(31), 21 + r(50), colors, -1);
    }
    for (let x = 32; x < W + 49; x += 123 + r(84)) {
      glow(x, 98, 58, roots ? '#44e5bf' : warren ? '#709ded' : '#d88c45', 0.57);
      if (!roots)
        for (let j = 0; j < 10; j++) {
          let a = x + r(32) - 16,
            b = 132 + r(9);
          rock(
            p,
            a,
            b,
            6 + r(6),
            8 + r(25),
            warren ? ['#5565aa', '#75b6da', '#c6f6fc'] : ['#bd6e2b', '#de9b43', '#ffdda0'],
            -1,
          );
        }
    }
    if (roots) lake(p, id);
    if (warren) {
      for (let x = 0; x < W + 30; x += 48) {
        for (let j = 0; j < 2; j++) ln(x, 113 + j * 27, x + 48, 140 - j * 27, '#282132', 3);
        box(x, 113, 5, 53, '#271d32');
      }
      box(0, 108, W, 7, '#2d2336');
      box(0, 107, W, 1, '#e1aa71');
      for (let x = 9; x < W; x += 68) lamp(p, x, 94, 0.57);
    }
    fade(145, 175, ['#23142600', '#0b0e20bf']);
  }
  function trestle(p, x, y, top) {
    const { ln, box } = p;
    const k = top ? '#392738' : '#231420',
      s = top ? '#785241' : '#754128';
    for (let d of [-1, 1]) {
      boards(p, x + d * 51 - 5, y, 11, 166 - y, k, s);
      ln(x + d * 49, y + 26, x + d * 25, y, k, 7);
      ln(x + d * 49, y + 25, x + d * 25, y, s, 2);
      box(x + d * 51 - 6, y + 19, 14, 6, '#15111e');
      box(x + d * 51 - 5, y + 19, 12, 1, '#b38b62');
    }
    boards(p, x - 63, y - 6, 126, 11, k, s);
    if (top) {
      for (let j = 0; j < 2; j++) ln(x - 49, y + j * 28, x + 49, y + 28 - j * 28, k, 4);
      box(x - 51, y + 32, 107, 5, k);
    } else lamp(p, x + 31, y + 22, 1.28);
  }
  function cavernFront(p, id) {
    const { W, r, box, ln, oval, glow, fade } = p;
    const colors = ['#0d0d1c', '#181327', '#251b32'];
    for (let x = 0; x < W + 25; x += 11 + r(22)) {
      rock(p, x, 0, 22 + r(40), 26 + r(39), colors);
      if (r(2)) rock(p, x, 0, 6 + r(14), 45 + r(45), colors);
      rock(p, x, 168, 20 + r(31), 5 + r(19), colors, -1);
    }
    if (id === 'roots') {
      for (let x = 0; x < W + 75; x += 73 + r(66)) {
        tree(p, x, 168, 185, 22, '#18132a', '#413050', true, false);
        for (let d of [-1, 1]) {
          ln(x, 65, x + d * 29, 44, '#24192e', 8);
          ln(x, 66, x + d * 29, 45, '#443149', 2);
          for (let j = 0; j < 11; j++) {
            const a = x + (20 + r(15)) * d;
            ln(a, 26 + r(21), a + r(3), 58 + r(38), '#243443', 1 + r(2));
            box(a, 60 + r(30), 1, 3, '#50968d');
          }
        }
        for (let i = 0; i < 14; i++) {
          const u = x + r(64) - 32,
            y = 147 + r(16);
          box(u, y, 2, 165 - y, '#58738a');
          oval(u, y, 2 + r(4), 2, '#57b9c3');
          glow(u, y, 14, '#34f7da', 0.52);
          box(u - 1, y - 2, 3, 1, '#cafff4');
        }
      }
    } else if (id === 'warren') {
      for (let x = 36; x < W + 60; x += 125) trestle(p, x, 49, false);
    } else {
      for (let x = 42; x < W + 38; x += 109 + r(74)) {
        const h = 62 + r(27);
        for (let i = 0; i < h; i += 7) {
          box(x - 2, i, 5, 6, '#130e1a');
          box(x - 1, i + 1, 3, 4, '#59434c');
          box(x, i + 4, 1, 4, '#271728');
        }
        lamp(p, x, h + 4, 1.35);
        for (let i = 0; i < 6; i++) {
          let u = x + r(45) - 22,
            v = 150 + r(14);
          ln(u - 5, v - 2, u + 6, v + 4, '#a28464', 2);
          oval(u - 5, v - 2, 2, 2, '#c6a06e');
          oval(u + 6, v + 4, 2, 2, '#c6a06e');
        }
      }
    }
    fade(145, 175, ['#0c0a1300', '#080b18d2']);
  }
  function cathedral(p) {
    const { W, box, ln, poly, glow, oval, fade } = p;
    blocks(p, 0, 0, W, 175, '#171322', ['#292233', '#332435', '#211d31', '#2a2336'], 20, 9);
    for (let x = 69; x < W + 56; x += 143) {
      const k = '#160f20';
      for (let d of [-1, 1]) {
        ln(x, 5, x + d * 52, 55, '#514051', 7);
        ln(x, 6, x + d * 52, 56, k, 4);
        ln(x, 1, x + d * 52, 51, '#7c5146');
      }
      for (let j = 0; j < 3; j++) {
        let w = 31 - 5 * j,
          b = 26 + 6 * j;
        poly([x - w, 123, x - w, b + 28, x, b, x + w, b + 28, x + w, 123], [k, '#614047', '#b93334'][j]);
      }
      box(x - 20, 75, 41, 46, '#e55029');
      for (let i = -3; i <= 3; i++) box(x + i * 6, 75, 2, 47, '#581c2e');
      for (let y = 85; y < 122; y += 11) box(x - 20, y, 41, 2, '#48192b');
      oval(x, 72, 22, 22, k);
      oval(x, 72, 19, 19, '#ff7f34');
      for (let j = 0; j < 8; j++) ln(x, 72, x + 19 * cos((j * tau) / 8), 72 + 19 * sin((j * tau) / 8), k, 2);
      oval(x, 72, 12, 12, '#651f2d');
      oval(x, 72, 10, 10, '#f63c1e');
      poly([x, 61, x + 6, 72, x, 83, x - 6, 72], '#ffd350');
      poly([x, 65, x + 2, 72, x, 80, x - 2, 72], '#48122a');
      glow(x, 76, 64, '#ff4619', 0.62);
      glow(x, 72, 21, '#ffb619', 0.47);
      box(x - 32, 122, 65, 3, k);
      box(x - 30, 122, 61, 1, '#885656');
      for (let d of [-1, 1]) {
        let a = x + d * 44;
        poly([a - 8, 32, a + 8, 32, a + 8, 95, a, 106, a - 8, 95], '#8b1f37');
        ln(a - 7, 37, a - 7, 95, '#c97d47');
        ln(a + 7, 37, a + 7, 95, '#c97d47');
        ln(a, 95, a - 6, 72, '#e4a348');
        ln(a, 95, a + 6, 72, '#e4a348');
        ln(a, 65, a, 91, '#e39941');
        box(a - 9, 32, 19, 4, '#392738');
      }
      for (let j = 0; j < 3; j++) {
        const a = x - 3 + j * 4;
        box(a, 126, 2, 9, '#ffb849');
        glow(a, 123, 9, '#ff940e');
        box(a, 123, 2, 4, '#fff8c0');
      }
    }
    fade(113, 170, ['#0f091900', '#0d0917cc']);
  }
  function balustrade(p, id) {
    const { W, box, r, fade } = p;
    const hall = id === 'tower';
    blocks(p, 0, 151, W, 17, '#0c101f', ['#20172b', '#231c30', '#1f1a2d'], 19, 8);
    for (let x = 0; x < W + 20; x += 23)
      if (!r(3) || !hall) {
        box(x, 142, 13, 10, '#231b2c');
        box(x, 142, 13, 1, '#a45848');
      }
    for (let x = hall ? 0 : 31; x < W + 30; x += hall ? 143 : 155) {
      if (hall) {
        blocks(p, x - 9, 0, 19, 166, '#100d1c', ['#211c31', '#1f1b2e', '#1b1827'], 19, 13);
        for (let j of [25, 37, 125, 151]) {
          box(x - 13, j, 27, 6, '#150d20');
          box(x - 13, j, 27, 1, '#594135');
        }
      }
      const y = hall ? 101 : 134;
      box(x - 6, y, 12, 155 - y, '#191522');
      box(x - 6, y, 2, 154 - y, '#6d382b');
      for (let j = 0; j < 3; j++) {
        box(x - 8 - j, y - j * 3, 16 + j * 2, 3, '#291420');
        box(x - 8 - j, y - j * 3, 16 + j * 2, 1, '#a64a22');
      }
      torch(p, x, y - 6, hall ? 1.24 : 1);
    }
    fade(145, 172, ['#0f091900', '#0d0917cc']);
  }
  function lair(p) {
    const { W, r, box, ln, poly, oval, glow, cloud, ridge, fade } = p;
    const X = Math.floor(W * 0.46);
    fade(0, 171, ['#210e26', '#842143', '#e74523', '#ffae35']);
    glow(X, 83, 93, '#ff421c', 0.94);
    oval(X, 74, 23, 23, '#ffd784');
    for (let j = 0; j < 18; j++) cloud(r(W), 22 + r(71), 100, 6 + r(14), '#4c1e367b', '#d93a2640');
    ridge(116, 34, 52, '#5b1d33', '#792338', '#cd3528');
    ridge(137, 26, 30, '#38142c', '#561831', '#79233a');
    for (let x = 0; x < W; x += 23 + r(23)) {
      glow(x, 141, 63, '#ff4611', 0.86);
      let b = x;
      for (let j = 0; j < 6; j++) {
        let a = b + r(9) - 4;
        ln(b, 138 + j * 5, a, 143 + j * 5, '#ff8f2a', 3);
        ln(b, 138 + j * 5, a, 143 + j * 5, '#ffe464');
        b = a;
      }
    }
    for (let i = 0; i < 2; i++) {
      let a = i ? W : 0,
        s = i ? -1 : 1;
      for (let x = 0; x < W * 0.23; x += 14) {
        rock(
          p,
          a + s * x,
          176,
          17 + r(18),
          145 - (105 * x) / (W * 0.23) + r(19),
          ['#160e23', '#32142d', '#6a192e'],
          -1,
        );
        rock(p, a + s * x, 0, 30, 93 - x * 0.68, ['#100a1a', '#270d22', '#621b2a']);
      }
    }
    for (let x = 0; x < W; x += 12 + r(14))
      rock(p, x, 170, 11 + r(29), 7 + r(28), ['#100921', '#331128', '#701c28'], -1);
    for (let j = 0; j < W * 1.2; j++) {
      let x = r(W),
        y = 166 - Math.floor((1 + sin(x * 0.091)) * r(7));
      if (x < W * 0.57 && x > W * 0.33) continue;
      box(x, y, 2 + r(3), 1, ['#903018', '#d9661e', '#ffb431', '#ffed9c'][r(4)]);
    }
    fade(0, 55, ['#10081ab2', '#11051800']);
  }
  function hillEdge(p, id) {
    const { W, r, ln, box, pine, fade } = p;
    const day = id === 'dawn',
      ash = id === 'hill';
    for (let i = 0; i < 2; i++) {
      const k = ash ? '#211326' : day ? '#342337' : '#19192d';
      const l = ash ? '#723239' : day ? '#885349' : '#4b3d50';
      for (let x = 0; x < W * 0.27; x += 5 + r(9)) {
        const h = 12 + (1 - x / (W * 0.27)) * r(89);
        pine(i ? W - x : x, 167, h, k, l);
      }
      for (let j = 0; j < W; j += 7 + r(15)) {
        let h = 3 + r(15);
        leaves(p, j, 167, 14, h, k, l);
      }
    }
    if (ash) balustrade(p, id);
    if (id === 'fork') {
      const a = Math.round((W - 192) * 0.39) + 66;
      for (let y = 145; y < 167; y++) {
        const w = (y - 145) * 0.71;
        for (let d of [-1, 0, 1]) {
          const x = a + (167 - y) * d * 2.8;
          box(x - w, y, w * 2, 1, r(2) ? '#794a41' : '#985d42');
        }
      }
    }
    fade(149, 172, ['#140d1d00', '#0e0e2066']);
  }
  function ground(p, id) {
    const { W, H, r, box, ln, oval, fade, glow } = p;
    const planks = id === 'inn' || id === 'bog' || id === 'warren';
    const colors = {
      forest: ['#202e49', '#334c62', '#518099', '#233449'],
      bog: ['#2f3333', '#4b4b39', '#73805b', '#25262e'],
      roots: ['#222239', '#3b3749', '#476060', '#1b1c32'],
      village: ['#37263a', '#513244', '#97614c', '#261c2e'],
      inn: ['#422428', '#6b3227', '#b56e39', '#351925'],
      eyewood: ['#3d3833', '#62533c', '#aa9751', '#24362e'],
      eyewood_n: ['#22253c', '#323351', '#59578c', '#20203b'],
      dawn: ['#5e393d', '#966447', '#dda560', '#483435'],
      nest: ['#341427', '#51202c', '#ab3e22', '#281325'],
      hill: ['#352433', '#4c2d39', '#a5412a', '#311b2d'],
      tower: ['#272135', '#40283a', '#824139', '#241627'],
    }[id] || ['#372a39', '#513848', '#875946', '#291e32'];
    const [a, b, l, d] = colors;
    box(0, 166, W, H - 166, full);
    if (planks) {
      for (let x = -6; x < W + 22;) {
        const w = 10 + r(11),
          y = id === 'inn' ? 166 : 166 + r(3);
        boards(p, x, y, w, 22, r(3) ? b : a, l);
        box(x, y, w, 1, l);
        box(x, y + 21, w, 2, d);
        for (let v of [y + 4, y + 17]) {
          box(x + w * 0.5, v, 2, 2, '#130e18');
          box(x + w * 0.5, v, 1, 1, l);
        }
        x += w + 1;
      }
      boards(p, 0, 191, W, 8, d, b);
      for (let x = 0; x < W; x += 49) boards(p, x, 199, 8, 56, d, a);
    } else if (stone.has(id)) {
      blocks(p, 0, 166, W, 23, d, [a, b, b], 17, 6);
      blocks(p, 0, 190, W, 26, full, [d, d, a], 22, 8);
      box(0, 166, W, 1, l);
      for (let i = 0; i < W / 9; i++) box(r(W), 167 + r(14), 2 + r(6), 1, l + '9b');
    } else {
      fade(166, 186, [b, a, b, a]);
      fade(186, 228, [d, full]);
      for (let x = 0; x < W; x += 3 + r(5)) {
        let y = 165 + r(3),
          w = 3 + r(9);
        box(x, y, w, 2 + r(5), r(2) ? a : b);
        box(x, y, w, 1, r(2) ? b : l);
        if (forest.has(id) || id === 'dawn' || id === 'fork') {
          for (let i = 0; i < 4; i++) ln(x + i, y, x + i + r(7) - 3, y - r(7), r(3) ? b : l);
        }
      }
      for (let j = 0; j < W * 0.75; j++) {
        let x = r(W),
          y = 169 + r(21),
          s = r(3);
        box(x, y, 2 * s + 1, 1, r(2) ? l + '88' : d);
        if (!r(4)) box(x + 1, y + 1, s + 1, 1, d);
      }
      for (let x = -14; x < W; x += 8 + r(6)) {
        let w = 4 + r(11),
          y = 189 + r(8);
        oval(x, y, w, r(6) + 4, d);
        box(x - w * 0.5, y - 4, w, 1, a);
      }
    }
    if (id === 'warren') {
      for (let y of [171, 183]) {
        box(0, y, W, 3, '#1e1928');
        box(0, y, W, 1, '#8c7970');
      }
    }
    if (id === 'inn') glow(W * 0.515, 169, 47, '#fc7226', 0.4);
    if (id === 'nest')
      for (let i = 0; i < W / 35; i++) {
        let x = r(W);
        glow(x, 192, 21, '#ff490b', 0.45);
        ln(x, 189, x + 8, 189, '#ff6417');
        ln(x + 8, 189, x + 11, 195, '#ff8924');
      }
    fade(177, 223, ['#06061900', '#050817a3', '#060916']);
    box(0, 223, W, H - 223, '#060916');
  }
  const scenes = new Map();
  function bake(W, id) {
    const fixedCam = fixed.has(id),
      layers = [],
      base = 3033 + Array.from(id).reduce((n, c) => n + c.charCodeAt(0) * 13, 0);
    function layer(parallax, fn) {
      const speed = fixedCam ? 0 : parallax;
      const buf = canvas(W + Math.ceil(speed * 800), 288),
        p = paint(buf.getContext('2d', { willReadFrequently: true }), base + layers.length * 42357);
      p.lights = [];
      fn(p, id);
      layers.push({ buf, speed, lights: p.lights });
    }
    layer(
      0.09,
      id === 'inn'
        ? inn
        : id === 'tower'
          ? cathedral
          : id === 'nest'
            ? lair
            : cave.has(id)
              ? stalactites
              : forest.has(id)
                ? woods
                : landscape,
    );
    if (id === 'village' || id === 'mtn') layer(0.42, (_, k) => village(_, k === 'mtn'));
    else if (cave.has(id)) layer(0.48, cavernFront);
    else if (forest.has(id)) layer(0.41, forestEdge);
    else if (id === 'tower') layer(0.24, balustrade);
    else if (['fork', 'hill', 'dawn'].includes(id)) layer(0.24, hillEdge);
    layer(1, ground);
    const rand = seed(base),
      particles = Array.from({ length: Math.ceil(W / 6) }, () => [rand() * W, rand() * 170, rand(), rand() * tau]);
    return { W, id, layers, particles };
  }
  window.scenery = function (c, id, scroll = 0, t = 0) {
    const W = c.canvas.width;
    const key = W + '-' + id;
    let memo = scenes.get(key);
    if (!memo) memo = bake(W, id);
    scenes.delete(key);
    scenes.set(key, memo);
    if (scenes.size > 4) scenes.delete(scenes.keys().next().value);
    c.save();
    c.imageSmoothingEnabled = false;
    const { glow, box, fade } = paint(c);
    const mist = id === 'bog' || id === 'forest' || id === 'roots' || id === 'eyewood_n';
    const red = ['hill', 'tower', 'nest', 'warren', 'trollcave', 'inn', 'village'].includes(id);
    const shade =
      id === 'bog' || id === 'roots'
        ? '#b0ff85'
        : id === 'eyewood_n'
          ? '#b8b1ff'
          : id === 'forest'
            ? '#adfffc'
            : red
              ? '#ff983c'
              : '#ffdf81';
    const pos = fixed.has(id) ? 0 : clamp(scroll, 0, 800);
    memo.layers.forEach(({ buf, speed, lights }, i) => {
      const shift = Math.round(pos * speed);
      c.drawImage(buf, -shift, 0);
      for (const [x, y, s] of lights) if (x >= shift - 50 && x < W + shift + 50) fireFX(c, x - shift, y, t, s);
      if (mist && i === 0) {
        for (let j = -1; j < W / 110 + 1; j++) {
          let x = 110 * j + sin(0.3 * t + j) * 30;
          glow(x, 129 + sin(t * 0.5 + j) * 7, 91, shade, 0.12);
          for (let u = 0; u < 3; u++)
            box(x + sin(j + u) * 40, 138 + u * 4 + sin(t * 0.55 + j * 2) * 8, 90 - u * 20, 1, shade + '15');
        }
      }
    });
    for (const [x, y, a, b] of memo.particles) {
      const u = (((x + sin(b + t * 0.5) * 9 - t * (3 + 6 * a) - pos * (0.4 + a * 0.55)) % W) + W) % W;
      const v = (((y - (red ? t * (4 + a * 8) : t * (1 + a * 3)) + cos(b + t) * 2) % 170) + 170) % 170;
      c.globalAlpha = (0.56 + 0.42 * sin(t * 1.4 + b)) * (red || mist ? 0.95 : 0.7);
      box(u, v, 1, red && a > 0.8 ? 2 : 1, a > 0.87 ? '#fffacf' : shade);
      if (a > 0.55) glow(u, v, 3 + a * 2, shade, 0.53);
    }
    c.globalAlpha = 1;
    fade(0, 65, ['#040919b3', '#08091700']);
    c.restore();
  };
})();

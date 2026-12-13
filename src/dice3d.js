/* Ashwing dice. Rigid bodies in a shallow octagonal dish. Unit lengths are die radii. */
(() => {
  'use strict';
  const tau = Math.PI * 2,
    PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
  const rnd = (a = 0, b = 1) => a + (b - a) * Math.random();
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, n) => [a[0] * n, a[1] * n, a[2] * n];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
  const norm = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => mul(a, 1 / (norm(a) || 1));
  const up = [0, 0, 1],
    nil = () => [0, 0, 0];
  const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const quat = (n, angle) => [...mul(n, Math.sin(angle / 2)), Math.cos(angle / 2)];
  const qunit = (q) => {
    const d = Math.hypot(...q) || 1;
    return q.map((x) => x / d);
  };
  const qmul = (a, b) => [...add(add(mul(a, b[3]), mul(b, a[3])), cross(a, b)), a[3] * b[3] - dot(a, b)];
  const rot = (q, v) => add(v, mul(cross(q, add(cross(q, v), mul(v, q[3]))), 2));
  const qmix = (a, b, t) => qunit(blend(a, dot(a, b) + a[3] * b[3] < 0 ? b.map((x) => -x) : b, t));
  const randomQ = () => {
    const t = rnd(),
      a = rnd(0, tau),
      b = rnd(0, tau);
    return [
      Math.sqrt(1 - t) * Math.cos(a),
      Math.sqrt(1 - t) * Math.sin(a),
      Math.sqrt(t) * Math.cos(b),
      Math.sqrt(t) * Math.sin(b),
    ];
  };

  // Enumerate the supporting planes of the convex hull. Store local references
  // for face centres, engraving axes, and the normal that indicates a result.
  function hull(vertices) {
    const faces = [],
      v = vertices;
    for (let i = 0; i < v.length - 2; i++)
      for (let j = i + 1; j < v.length - 1; j++)
        for (let k = j + 1; k < v.length; k++) {
          const a = v[i];
          let n = unit(cross(sub(v[j], a), sub(v[k], a)));
          if (dot(n, a) < 0) n = mul(n, -1);
          if (norm(n) < 0.9 || faces.some((f) => dot(n, f.n) > 0.99999)) continue;
          const d = dot(a, n);
          if (v.some((p) => dot(p, n) > d + 0.00001)) continue;
          const pp = v.filter((p) => dot(p, n) > d - 0.00001);
          const c = mul(pp.reduce(add), 1 / pp.length);
          let y = unit(sub(c, pp[0])),
            x = cross(y, n);
          pp.sort(
            (a, b) =>
              Math.atan2(dot(sub(a, c), y), dot(sub(a, c), x)) -
              Math.atan2(dot(sub(b, c), y), dot(sub(b, c), x)),
          );
          faces.push({ n, pp, c, d });
        }
    return faces;
  }
  const cache = {};
  function shape(s) {
    if (cache[s]) return cache[s];
    const phi = (1 + Math.sqrt(5)) / 2;
    let v = [];
    if (s === 4)
      v = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ];
    if (s === 6) for (let i = 0; i < 8; i++) v.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
    if (s === 8)
      v = [
        [0, 0, 1],
        [0, 0, -1],
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
      ];
    if (s === 10) {
      const h = Math.tan(PI / 10) ** 2;
      for (let i = 0; i < 10; i++)
        v.push([Math.cos((i * tau) / 10), Math.sin((i * tau) / 10), i % 2 ? h : -h]);
      v.push([0, 0, 1], [0, 0, -1]);
    }
    if (s === 12 || s === 20) {
      for (const a of [-1, 1]) for (const b of [-phi, phi]) v.push([0, a, b], [b, 0, a], [a, b, 0]);
      if (s === 12) v = hull(v).map((f) => f.n);
    }
    const r = s === 4 ? 1.12 : s === 6 || s === 8 ? 1.05 : 1;
    v = v.map((p) => mul(unit(p), r));
    // The d10 equatorial vertices sit on a ring slightly beyond the polar radius.
    if (s === 10) for (let i = 0; i < 10; i++) v[i] = mul(v[i], Math.hypot(1, Math.tan(PI / 10) ** 2));
    const faces = hull(v);
    let next = 0;
    const order = {
      6: [6, 2, 3],
      8: [8, 2, 5, 3],
      10: [10, 4, 8, 2, 6],
      12: [12, 3, 7, 2, 8, 4],
      20: [20, 8, 14, 2, 17, 12, 10, 5, 3, 15],
    }[s];
    for (const f of faces) {
      if (s === 4) {
        f.value = ++next;
        f.axis = mul(f.n, -1);
      } else {
        if (!f.value) {
          f.value = order[next++];
          const back = faces.find((t) => dot(t.n, f.n) < -0.9999);
          back.value = s + 1 - f.value;
        }
        f.axis = f.n;
      }
      let tip = f.pp[0];
      if (s === 10) tip = f.pp.find((p) => Math.abs(p[2]) > 0.95);
      f.y = unit(sub(f.c, tip));
      if (s === 6) f.y = unit(sub(f.c, mul(add(tip, f.pp[1]), 0.5)));
      f.x = unit(cross(f.y, f.n));
      f.radius = Math.min(
        ...f.pp.map((p, i) => norm(cross(sub(p, f.c), unit(sub(f.pp[(i + 1) % f.pp.length], p))))),
      );
    }
    if (s === 4)
      for (const f of faces) f.labels = f.pp.map((p) => faces.find((t) => dot(p, t.n) < -0.99).value);
    return (cache[s] = { s, v, faces, r });
  }
  function align(f) {
    const n = f.axis,
      q = n[2] < -0.999999 ? [1, 0, 0, 0] : qunit([...cross(n, up), 1 + n[2]]);
    const v = rot(q, f.y);
    return qmul(quat(up, Math.atan2(v[0], v[1])), q);
  }
  const topFace = (d) => d.m.faces.reduce((a, b) => (rot(d.q, a.axis)[2] >= rot(d.q, b.axis)[2] ? a : b));
  // Fixed substeps keep the physical throw independent of frame rate and the
  // reduced-motion fast-forward. The dish and all speeds use die radii.
  const dt = 1 / 240;
  function impulse(d, r, n, dist, bounce, friction) {
    const vel = add(d.v, cross(d.w, r)),
      speed = dot(vel, n);
    d.p = add(d.p, mul(n, dist * 0.82));
    if (speed >= 0) return 0;
    const axis = cross(r, n);
    const rebound = bounce * clamp((-speed - 0.8) / 2.6);
    const j = (-(1 + rebound) * speed) / (1 + d.invI * dot(axis, axis));
    d.v = add(d.v, mul(n, j));
    d.w = add(d.w, mul(axis, j * d.invI));
    // Solve slip after the normal impulse. Contact friction transfers forward
    // speed to spin, then approaches zero as the point rolls without slipping.
    const after = add(d.v, cross(d.w, r));
    const slip = sub(after, mul(n, dot(n, after)));
    const tangent = unit(slip),
      arm = cross(r, tangent);
    const drag = Math.min(friction * j, norm(slip) / (1 + d.invI * dot(arm, arm)));
    d.v = sub(d.v, mul(tangent, drag));
    d.w = sub(d.w, mul(arm, drag * d.invI));
    return -speed;
  }
  function simulate(t) {
    let hit = 0;
    for (const d of t.dice) {
      d.v[2] -= 43 * dt;
      d.v = mul(d.v, 0.9996);
      d.p = add(d.p, mul(d.v, dt));
      d.w = mul(d.w, 0.9994);
      const w = norm(d.w);
      if (w > 0.00001) d.q = qunit(qmul(quat(mul(d.w, 1 / w), w * dt), d.q));
      const points = d.m.v.map((p) => rot(d.q, p)).sort((a, b) => a[2] - b[2]);
      // The rounded lip deflects the centre of mass. A hard corner collision
      // at full lever length would absorb the entire throw as a sudden spin.
      let ground = false;
      for (const [nx, ny, b] of t.walls) {
        const dist = b - nx * d.p[0] - ny * d.p[1];
        if (dist > d.m.r + 1.15) continue;
        let side = points[0],
          reach = -Infinity;
        for (const p of points) {
          const r = nx * p[0] + ny * p[1];
          if (r > reach) {
            reach = r;
            side = p;
          }
          const slope = 0.33 * (r - dist + 1.15);
          if (slope > 0) {
            const h = slope - d.p[2] - p[2];
            if (h > 0) {
              hit = Math.max(hit, impulse(d, p, unit([-0.33 * nx, -0.33 * ny, 1]), h * 0.95, 0.48, 0.14));
              ground = true;
            }
          }
        }
        const depth = reach * 0.4 + d.m.r * 0.6 - dist;
        if (depth > 0) {
          const r = blend(side, [nx * d.m.r, ny * d.m.r, 0], 0.69);
          hit = Math.max(hit, impulse(d, r, [-nx, -ny, 0], depth, 0.82, 0.075));
        }
      }
      for (const p of points) {
        if (d.p[2] + p[2] < 0) {
          hit = Math.max(hit, impulse(d, p, up, -d.p[2] - p[2], 0.54, 0.19));
          ground = true;
        }
      }
      if (ground) {
        const resistance = 0.58 + 10 * clamp((t.clock - 0.85) / 0.93) ** 2;
        d.w = mul(d.w, Math.exp(-dt * (resistance + 0.45)));
        d.v = mul(d.v, Math.exp(-dt * resistance));
      }
    }
    for (let i = 0; i < t.dice.length; i++)
      for (let j = i + 1; j < t.dice.length; j++) {
        const a = t.dice[i],
          b = t.dice[j],
          diff = sub(b.p, a.p),
          l = norm(diff);
        const sep = 0.97 * (a.m.r + b.m.r);
        if (l > sep) continue;
        const n = l > 0.0001 ? mul(diff, 1 / l) : [1, 0, 0],
          v = sub(b.v, a.v),
          vn = dot(v, n);
        a.p = sub(a.p, mul(n, (sep - l) * 0.5));
        b.p = add(b.p, mul(n, (sep - l) * 0.5));
        if (vn < 0) {
          const rolling = sub(v, cross(add(mul(a.w, a.m.r), mul(b.w, b.m.r)), n));
          const tangent = mul(sub(rolling, mul(n, vn)), Math.min(0.075, (-vn * 0.12) / (norm(rolling) || 1))),
            spin = cross(n, tangent);
          const f = sub(mul(n, -vn * 0.84), tangent);
          a.v = sub(a.v, f);
          b.v = add(b.v, f);
          a.w = add(a.w, mul(spin, a.invI));
          b.w = add(b.w, mul(spin, b.invI));
          hit = Math.max(hit, -vn);
        }
      }
    return hit;
  }

  const digits = [
    ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
    ['00100', '01100', '11100', '01100', '01100', '01100', '11111'],
    ['01110', '11011', '00011', '00110', '01100', '11000', '11111'],
    ['11110', '00011', '00011', '01110', '00011', '00011', '11110'],
    ['00011', '00111', '01011', '11011', '11111', '00011', '00011'],
    ['11111', '11000', '11110', '00011', '00011', '11011', '01110'],
    ['00111', '01100', '11000', '11110', '11011', '11011', '01110'],
    ['11111', '00011', '00011', '00110', '01100', '01100', '01100'],
    ['01110', '11011', '11011', '01110', '11011', '11011', '01110'],
    ['01110', '11011', '11011', '01111', '00011', '00110', '11100'],
  ];
  const numerals = {};
  function number(n) {
    if (numerals[n]) return numerals[n];
    const lines = [],
      s = String(n);
    for (let i = 0; i < s.length; i++)
      digits[+s[i]].forEach((row, y) => {
        for (const m of row.matchAll(/1+/g))
          lines.push([m.index + i * 6 - (s.length * 6 - 1) / 2, y - 3.5, m[0].length]);
      });
    if (n === 6 || n === 9) lines.push([-2, 4.4, 4]);
    return (numerals[n] = lines);
  }
  const sine = 0.28,
    cosine = Math.sqrt(1 - sine * sine),
    eye = [0, sine, cosine],
    sun = unit([-0.37, -0.14, 1]);
  function project(t, p) {
    return [t.W / 2 + t.R * p[0], t.H / 2 + t.R * (p[1] * cosine - p[2] * sine + 0.22)];
  }
  // One batched WebGL draw for every visible facet, bevel and engraved digit.
  // Canvas 2D uses the same projected polygons when WebGL is unavailable.
  let gpu;
  function makeRenderer() {
    try {
      const c = document.createElement('canvas'),
        gl = c.getContext('webgl', { alpha: true, antialias: true, depth: false });
      if (!gl) return null;
      const prog = gl.createProgram();
      function shader(type, source) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
        gl.deleteShader(s);
      }
      shader(
        gl.VERTEX_SHADER,
        'attribute vec2 p; attribute vec3 color; uniform vec2 wh; varying vec3 rgb; void main(){gl_Position=vec4((p/wh*2.-1.)*vec2(1.,-1.),0.,1.);rgb=color/255.;}',
      );
      shader(
        gl.FRAGMENT_SHADER,
        'precision mediump float; varying vec3 rgb; void main(){gl_FragColor=vec4(rgb,1.);}',
      );
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      const wh = gl.getUniformLocation(prog, 'wh'),
        buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      for (const [name, len, offset] of [
        ['p', 2, 0],
        ['color', 3, 8],
      ]) {
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, len, gl.FLOAT, false, 20, offset);
      }
      return { c, gl, wh };
    } catch {
      return null;
    }
  }
  function renderDice(t) {
    if (gpu === undefined) gpu = makeRenderer();
    if (gpu && gpu.gl.isContextLost()) gpu = null;
    const ctx = t.ctx,
      heat = t.heat,
      buffer = [];
    function poly(pts, col) {
      if (gpu) {
        for (let i = 1; i < pts.length - 1; i++)
          buffer.push(...pts[0], ...col, ...pts[i], ...col, ...pts[i + 1], ...col);
      } else {
        ctx.fillStyle = 'rgb(' + col.map(Math.round).join(',') + ')';
        ctx.beginPath();
        for (const p of pts) ctx.lineTo(...p);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (const d of [...t.dice].sort((a, b) => dot(a.p, eye) - dot(b.p, eye))) {
      const q = d.display || d.q,
        center = project(t, d.p),
        relative = (v) => project(t, add(d.p, rot(q, v)));
      const visible = d.m.faces.map((f) => ({ f, n: rot(q, f.n) })).filter(({ n }) => dot(n, eye) > 0);
      const edge = blend([31, 19, 30], [253, 45, 14], heat);
      for (const { f } of visible)
        poly(
          f.pp.map((p) => blend(center, relative(p), 1.052)),
          edge,
        );
      for (const { f, n } of visible) {
        const bright = clamp(
          (d.m.s === 4 ? 0.29 : 0) + (dot(n, sun) * 0.77 + dot(n, eye) * 0.3) * (n[2] > 0.86 ? 1.0 : 0.79),
        );
        const color = blend(
          blend([108, 60, 53], [245, 182, 95], clamp(bright * 1.5)),
          [255, 247, 208],
          clamp((bright - 0.45) * 1.9),
        );
        const paper = blend(color, [255, 137 + 74 * bright, 53 + 95 * bright], heat);
        const ink = blend([69, 34, 30], [35, 22, 34], bright);
        const pts = f.pp.map(relative),
          C = relative(f.c);
        const inset = (k) => pts.map((p) => blend(C, p, k));
        poly(pts, blend([84, 39, 24], [163, 91, 44], bright));
        poly(inset(0.95), blend([222, 139, 61], [255, 253, 227], bright));
        poly(inset(0.87), blend([95, 50, 37], [193, 126, 55], bright));
        poly(inset(0.835), paper);
        if (dot(n, eye) < 0.11) continue;
        function glyph(value, origin, x, y, scale) {
          const point = (u, v) => relative(add(origin, add(mul(x, u * scale), mul(y, v * scale))));
          for (const [u, v, w] of number(value))
            poly([point(u, v), point(u + w, v), point(u + w, v + 1.04), point(u, v + 1.04)], ink);
        }
        if (d.m.s === 4) {
          f.pp.forEach((p, i) => {
            const y = unit(sub(f.c, p));
            glyph(f.labels[i], blend(f.c, p, 0.47), cross(y, f.n), y, 0.055);
          });
        } else {
          const center = add(
            f.c,
            mul(
              f.y,
              (f.pp.length === 3 ? 0.08 : 0) * f.radius - ([6, 9].includes(f.value) ? 0.084 * f.radius : 0),
            ),
          );
          const size =
            f.radius * (f.pp.length === 3 ? (f.value >= 10 ? 0.139 : 0.181) : f.value >= 10 ? 0.148 : 0.182);
          glyph(f.value, center, f.x, f.y, size);
        }
      }
    }
    if (gpu) {
      const { gl, c, wh } = gpu;
      if (c.width !== t.W || c.height !== t.H) {
        c.width = t.W;
        c.height = t.H;
      }
      gl.viewport(0, 0, t.W, t.H);
      gl.uniform2f(wh, t.W, t.H);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(buffer), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, buffer.length / 5);
      ctx.drawImage(c, 0, 0);
    }
  }

  function octagon(ctx, W, H, C, p, color) {
    const x = p + C * 0.96 - p * 0.53,
      y = H - p,
      z = W - p;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const pt of [
      [x, p],
      [W - x, p],
      [z, x],
      [z, H - x],
      [W - x, y],
      [x, y],
      [p, H - x],
      [p, x],
    ])
      ctx.lineTo(...pt);
    ctx.closePath();
    ctx.fill();
  }
  function star(g, x, y, s, col) {
    g.fillStyle = col;
    for (let i = -s; i <= s; i++) {
      const r = Math.floor(s * 0.62 * (1 - Math.sqrt(Math.abs(i) / s)));
      g.fillRect(x - r, y + i, 2 * r + 1, 1);
    }
  }
  function background(t) {
    const bg = document.createElement('canvas'),
      { W, H, C } = t;
    bg.width = W;
    bg.height = H;
    const g = bg.getContext('2d'),
      x = W / 2,
      y = H / 2;
    g.fillStyle = '#0d101c';
    g.fillRect(0, 0, W, H);
    const grad = g.createLinearGradient(0, 0, 0, H);
    for (const [i, c] of [
      [0, '#f7d68e'],
      [0.32, '#9c6b3e'],
      [0.65, '#684538'],
      [1, '#c79c5b'],
    ])
      grad.addColorStop(i, c);
    const field = g.createRadialGradient(x, y, 0, x, y, x);
    field.addColorStop(0, '#26395a');
    field.addColorStop(0.66, '#16243d');
    field.addColorStop(1, '#090e20');
    for (const [p, col] of [
      [1, '#4d3732'],
      [2, grad],
      [4, '#39282b'],
      [6, '#6a4740'],
      [8, '#3e2c32'],
      [10, '#211a28'],
      [12, grad],
      [14, '#0b0b18'],
      [18, field],
    ]) {
      octagon(g, W, H, C, p, col);
    }
    g.clip();
    let seed = 1452;
    for (let j = 0; j < (W * H) / 5; j++) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      g.fillStyle = seed & 1 ? '#c4b9ff09' : '#04001814';
      g.fillRect((seed >>> 8) % W, (seed >>> 17) % H, 2, 1);
    }
    const radius = y - 32;
    g.lineWidth = 1;
    g.strokeStyle = '#ac95613d';
    for (const r of [radius, radius - 4, radius * 0.7, radius * 0.45]) {
      g.beginPath();
      g.arc(x, y, r, 0, tau);
      g.stroke();
    }
    for (const step of [0, 1]) {
      g.beginPath();
      for (let j = 0; j < 4; j++) {
        const a = (PI * (j * 2 + step)) / 4;
        g.lineTo(x + Math.cos(a) * (radius - 4), y + Math.sin(a) * (radius - 4));
      }
      g.closePath();
      g.stroke();
    }
    for (let j = 0; j < 32; j++) {
      const a = (tau * j) / 32,
        m = j % 4 === 0 ? 3 : 1;
      star(
        g,
        Math.round(x + Math.cos(a) * (radius - 2)),
        Math.round(y + Math.sin(a) * (radius - 2)),
        m,
        '#b8975b6e',
      );
    }
    for (const k of [-1, 1]) {
      const u = x + k * (x - 36);
      if (x - radius > 58) {
        const size = Math.min(39, Math.round(x - radius - 53));
        g.fillStyle = '#b9996169';
        g.fillRect(u - k * (k === 1 ? size + 5 : -5), y, size, 1);
        star(g, u, y, 7, '#d9b265');
        star(g, u - k * (size + 11), y, 3, '#9f834c');
      }
    }
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const s = a ? 1 : -1,
          h = b ? 1 : -1;
        const u = x + s * (x - C * 0.5 - 14),
          v = y + h * (y - C * 0.5 - 14);
        star(g, u, v, 4, '#846d4d');
        star(g, u - s * 7, v + h * 7, 2, '#6d6048');
        star(g, u + s * 7, v - h * 7, 2, '#6d6048');
      }
    t.bg = bg;
    const fg = document.createElement('canvas');
    fg.width = W;
    fg.height = H;
    const fire = fg.getContext('2d');
    octagon(fire, W, H, C, 1, '#ff7730');
    fire.globalCompositeOperation = 'destination-out';
    octagon(fire, W, H, C, 16, 'black');
    t.hotRim = fg;
  }
  function halo(g, x, y, r, opacity, color) {
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, 'rgba(' + color + ',' + opacity + ')');
    glow.addColorStop(1, 'rgba(' + color + ',0)');
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Results stay attached to each landing point. Pick the nearest free side
  // so even a tilted d4 or an upside-down 6 can be read at a glance.
  function scores(t) {
    const { ctx: g, R, W, H } = t;
    const coords = t.dice.map((d) => project(t, d.p)),
      labels = [];
    for (const [i, [x, y]] of coords.entries()) {
      const value = topFace(t.dice[i]).value;
      const size = t.small ? 3 : 2,
        w = (value > 9 ? 11 : 5) * size,
        h = size * 7;
      const reach = R + size * 6;
      const trials = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
        [0.72, -0.72],
        [-0.72, -0.72],
        [0.72, 0.72],
        [-0.72, 0.72],
      ];
      let best = null,
        space = -Infinity;
      for (const [u, v] of trials) {
        const a = Math.round(x + u * reach),
          b = Math.round(y + v * reach);
        const clearance = Math.min(
          a - w * 0.5 - 23,
          W - a - w * 0.5 - 23,
          b - h * 0.5 - 23,
          H - b - h * 0.5 - 23,
          ...coords.map(([cx, cy]) => Math.hypot(cx - a, cy - b) - R - Math.max(w, h) * 0.53),
          ...labels.map(([cx, cy]) => Math.hypot(cx - a, cy - b) - w - 7),
        );
        if (clearance > space) {
          best = [a, b];
          space = clearance;
        }
        if (clearance > 0) break;
      }
      if (space < -3) continue;
      const [a, b] = best;
      labels.push(best);
      halo(g, a, b, size * 11, 0.9, '7,9,22');
      for (const p of [2, 0]) {
        g.fillStyle = p ? '#100f21' : '#ffdd86';
        for (const [u, v, k] of number(value)) {
          if (v > 3.9) continue;
          g.fillRect(
            Math.round(a + u * size) - p,
            Math.round(b + v * size) - p,
            size * k + p * 2,
            size + p * 2,
          );
        }
      }
    }
  }

  function render(t) {
    const { ctx: g, R } = t;
    g.drawImage(t.bg, 0, 0);
    if (t.heat > 0) {
      g.globalAlpha = t.heat * 0.64;
      g.drawImage(t.hotRim, 0, 0);
      g.globalAlpha = 1;
    }
    for (const d of t.dice) {
      const [x, y] = project(t, d.p);
      const h = d.p[2];
      g.save();
      g.translate(x + R * 0.14 * h, y + R * (0.2 + 0.21 * h));
      g.scale(1, 0.76);
      halo(g, 0, 0, R * 1.4, clamp(1.15 - 0.16 * h), '0,0,10');
      g.restore();
      if (t.heat > 0.001) halo(g, x, y, R * 1.9, t.heat, '255,72,13');
      else if (t.mode === 'ready') halo(g, x, y, R * 1.7, 0.2, '255,199,100');
    }
    renderDice(t);
    if (t.mode === 'done') scores(t);
    if (t.mode === 'grip') {
      const [x, y] = project(t, t.dice[Math.floor(t.dice.length / 2)].p);
      g.strokeStyle = 'rgb(' + blend([255, 234, 163], [255, 71, 16], t.heat).map(Math.round).join(',') + ')';
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (PI * i) / 2 + t.time * 1.5;
        g.beginPath();
        g.arc(x, y, R * 1.16, a, a + 0.85);
        g.stroke();
      }
    }
    for (const p of t.fx) {
      g.fillStyle = p.life > 0.19 ? '#fff0a0' : p.life > 0.09 ? '#ff982c' : '#fb3c19';
      g.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
  }
  function sparks(t, n) {
    for (const d of t.dice) {
      const [x, y] = project(t, d.p);
      for (let i = 0; i < n; i++) {
        const a = rnd(0, tau),
          k = rnd(1.6, 6) * t.R;
        t.fx.push({
          x: x + Math.cos(a) * t.R * 0.8,
          y: y + Math.sin(a) * t.R * 0.8,
          vx: k * Math.cos(a),
          vy: k * Math.sin(a) - 40,
          life: rnd(0.14, 0.43),
          size: Math.floor(rnd(1, 4)),
        });
      }
    }
  }
  function layout(t) {
    const count = t.dice.length,
      rows = count > 4 && t.W / t.H < 2.7 ? 2 : 1;
    const cols = Math.ceil(count / rows);
    // Leave room for multiple revolutions between impacts. At phone sizes
    // keep an extra few pixels for the engraved two-digit faces.
    t.R = Math.min(t.H * (t.small ? 0.154 : 0.135), (t.W - 50) / (cols * 2.25 + 0.85));
    const A = (t.W / 2 - 20) / t.R,
      B = (t.H / 2 - 20) / (t.R * cosine),
      C = t.C / t.R;
    const walls = (t.walls = []);
    const corner = Math.SQRT2;
    for (const i of [-1, 1]) {
      walls.push([i, 0, A], [0, i, B]);
      for (const j of [-1, 1]) walls.push([i / corner, j / corner, (A + B - C) / corner]);
    }
    t.dice.forEach((d, i) => {
      const y = Math.floor(i / cols),
        n = Math.min(cols, count - y * cols);
      d.base = [((i % cols) - (n - 1) * 0.5) * 2.25, (y - (rows - 1) * 0.5) * 2.25, 0];
    });
    t.extent = [A, B];
    t.margin = [Math.max(0, A - 1.19 - (cols - 1) * 1.125), Math.max(0, B - 1.2 - (rows - 1) * 1.125)];
  }

  class DiceTray {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks;
      this.mode = 'empty';
      this.dice = [];
      this.fx = [];
      this.time = this.heat = this.speed = 0;
      this.active = false;
      this.loop = (now) => this.animate(now);
      this.on = {
        pointerdown: (e) => this.down(e),
        pointermove: (e) => this.move(e),
        pointerup: (e) => {
          if (e.pointerId === this.pid) this.roll();
        },
        pointercancel: (e) => {
          if (e.pointerId === this.pid) this.resetGrip();
        },
        lostpointercapture: (e) => {
          if (e.pointerId === this.pid) this.resetGrip();
        },
        keydown: (e) => {
          if (this.active && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
            this.roll();
          }
        },
      };
      for (const [k, fn] of Object.entries(this.on)) canvas.addEventListener(k, fn);
      canvas.style.touchAction = 'none';
      canvas.style.imageRendering = 'pixelated';
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
      this.resize();
    }
    resize() {
      if (this.mode === 'dead') return;
      const rect = this.canvas.getBoundingClientRect();
      const ratio = rect.width && rect.height ? rect.width / rect.height : 1.96;
      const W = Math.round(clamp(288 * ratio, 324, 840) / 4) * 4;
      const small = rect.height > 0 && rect.height < 215;
      if (W === this.W && this.small === small) return;
      this.small = small;
      const extent = this.extent;
      this.W = this.canvas.width = W;
      this.H = this.canvas.height = 288;
      this.C = 63;
      background(this);
      layout(this);
      if (this.mode === 'ready') this.idle();
      else if (extent) {
        for (const d of this.dice) {
          for (const v of new Set([d.p, d.end, d.origin])) {
            if (v) for (let i = 0; i < 2; i++) v[i] *= (this.extent[i] - 1) / (extent[i] - 1);
          }
        }
      }
      render(this);
    }
    set(sides, interactive = true, values = null) {
      if (this.mode === 'dead') return;
      cancelAnimationFrame(this.raf);
      this.release();
      this.dice = (sides || [])
        .map(Number)
        .filter((s) => [4, 6, 8, 10, 12, 20].includes(s))
        .map((s) => {
          const m = shape(s),
            f = m.faces.find((f) => f.value === s),
            q = align(f);
          return { m, invI: 3.5 / (m.r * m.r), p: nil(), v: nil(), w: nil(), q, q0: q };
        });
      this.fx = [];
      this.time = this.heat = this.speed = 0;
      this.flung = null;
      const complete =
        this.dice.length &&
        Array.isArray(values) &&
        values.length === this.dice.length &&
        values.every((v, i) => Number.isInteger(v) && v >= 1 && v <= this.dice[i].m.s);
      this.mode = this.dice.length ? 'ready' : 'empty';
      this.active = !!interactive && !complete && !!this.dice.length;
      this.canvas.tabIndex = this.active ? 0 : -1;
      this.canvas.style.cursor = this.active ? 'grab' : 'default';
      this.canvas.setAttribute(
        'aria-label',
        this.dice.map((d) => 'd' + d.m.s).join(' + ') + (this.active ? ' 주사위 던지기' : ' 주사위'),
      );
      layout(this);
      this.idle();
      if (complete) {
        this.force = values;
        this.settle();
        for (const d of this.dice) {
          d.p = d.end;
          d.q = d.target;
        }
        this.mode = 'done';
      }
      render(this);
    }
    reduced() {
      return !!this.cb.reduced?.();
    }
    sound(name, strength = 1) {
      this.cb.onSound?.(name, strength);
    }
    idle() {
      this.dice.forEach((d, i) => {
        const tilt = quat([1, 0, 0], d.m.s === 4 ? 0.22 : d.m.s === 20 ? 0.14 : 0.34);
        d.q = qmul(
          quat([0, 1, 0], d.m.s === 4 ? 0.38 : 0),
          qmul(quat(up, i % 2 ? 0.19 : -0.14), qmul(tilt, d.q0)),
        );
        d.p = add(d.base, [0, 0, 0.9]);
      });
    }
    release() {
      const id = this.pid;
      this.pid = null;
      if (id != null && this.canvas.hasPointerCapture(id)) this.canvas.releasePointerCapture(id);
    }
    resetGrip() {
      this.release();
      this.mode = 'ready';
      this.heat = 0;
      this.fx = [];
      this.flung = null;
      this.canvas.style.cursor = 'grab';
      this.idle();
      this.send();
      render(this);
    }
    down(e) {
      if (!this.active || e.button !== 0 || this.mode !== 'ready') return;
      e.preventDefault();
      this.mode = 'grip';
      this.pid = e.pointerId;
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.style.cursor = 'grabbing';
      this.time = this.speed = this.heat = 0;
      this.held = [e.clientX, e.clientY];
      this.offset = nil();
      this.flung = nil();
      this.start();
    }
    move(e) {
      if (this.mode !== 'grip' || this.pid !== e.pointerId) return;
      const rect = this.canvas.getBoundingClientRect();
      const dx = ((e.clientX - this.held[0]) * this.W) / rect.width / this.R;
      const dy = ((e.clientY - this.held[1]) * this.H) / rect.height / this.R;
      this.held = [e.clientX, e.clientY];
      this.heat = clamp(this.heat + Math.hypot(dx, dy) * 0.118);
      this.speed = clamp(this.speed + Math.hypot(dx, dy) * 4, 0, 18);
      this.offset = [dx, dy].map((v, i) => clamp(this.offset[i] + v, -this.margin[i], this.margin[i]));
      this.flung = blend(this.flung, [dx, dy, 0], 0.56);
      this.lastMove = performance.now();
    }
    start() {
      cancelAnimationFrame(this.raf);
      this.prev = performance.now();
      this.sentAt = -100;
      this.hitAt = -100;
      this.raf = requestAnimationFrame(this.loop);
    }
    roll(forced) {
      if (!this.active || !['ready', 'grip'].includes(this.mode)) return false;
      this.release();
      this.mode = 'flight';
      this.time = this.clock = 0;
      this.force = Array.isArray(forced) && forced.length ? forced : null;
      this.fast = this.reduced();
      this.canvas.style.cursor = 'default';
      const hot = this.heat > 0.66;
      this.sound(hot ? 'heat' : 'throw');
      if (hot && !this.fast) sparks(this, 34);
      const flick = this.flung && norm(this.flung) > 0.03 && performance.now() - this.lastMove < 130;
      const direction = flick
        ? Math.atan2(this.flung[1], this.flung[0])
        : (Math.random() < 0.5 ? 0 : PI) + rnd(-0.64, 0.64);
      for (const d of this.dice) {
        d.p[2] = Math.max(1.05, d.p[2]);
        const initial = d.q;
        d.q = randomQ();
        d.offsetQ = qmul(initial, [-d.q[0], -d.q[1], -d.q[2], d.q[3]]);
        const spread = this.dice.length > 1 ? 0.55 : 0.18;
        const a = direction + rnd(-spread, spread);
        const speed = rnd(15.5, 20.5) + (flick ? clamp(norm(this.flung), 0, 3) : 0);
        d.v = [Math.cos(a) * speed, Math.sin(a) * speed, rnd(6.3, 8)];
        // Launch with forward roll plus off-axis tumble so a flat landing
        // continues into the next facet. Heat only drives light and sound.
        d.w = add(mul(cross(up, d.v), rnd(0.94, 1.38)), [rnd(-6, 6), rnd(-6, 6), rnd(-11, 11)]);
      }
      this.flung = null;
      this.start();
      return true;
    }
    settle() {
      this.mode = 'settling';
      this.time = 0;
      this.result = this.dice.map((d, i) => {
        const face = d.m.faces.find((f) => f.value === this.force?.[i]) || topFace(d);
        d.from = d.q;
        if (this.force) {
          d.target = qmul(quat([1, 0, 0], d.m.s === 4 ? 0.25 : d.m.s === 6 ? 0.13 : 0), align(face));
          d.target = qmul(quat([0, 1, 0], d.m.s === 4 ? -0.21 : d.m.s === 6 ? 0.24 : 0), d.target);
        } else {
          // Rock onto the nearest stable facet without rotating the number
          // toward the camera or sliding back to the starting positions.
          const n = rot(d.q, face.axis);
          d.target = qmul(qunit([...cross(n, up), 1 + n[2]]), d.q);
        }
        d.origin = d.p;
        d.end = [d.p[0], d.p[1], face.d];
        return face.value;
      });
    }
    animate(now) {
      if (!['grip', 'flight', 'settling'].includes(this.mode)) return;
      const elapsed = Math.max(0.001, (now - this.prev) / 1000),
        step = Math.min(elapsed, 0.08);
      this.prev = now;
      this.time += elapsed;
      if (this.mode === 'grip') {
        this.heat = clamp(this.heat - step * 0.65);
        this.speed *= Math.exp(-step * 5);
        this.dice.forEach((d, i) => {
          d.p = add(d.base, [this.offset[0], this.offset[1], 1.43]);
          if (!this.reduced())
            d.q = qmul(quat(unit([1, 0.7, i % 2 ? -0.4 : 0.4]), step * (2.1 + this.speed)), d.q);
        });
        if (this.heat > 0.25 && !this.reduced()) sparks(this, Math.ceil(this.heat * 2));
      } else if (this.mode === 'flight') {
        let hit = 0;
        this.heat = clamp(this.heat - step * 1.7);
        const end = Math.min(2.1, this.time * (this.fast ? 13 : 1.1));
        while (this.clock < end && !this.force) {
          hit = Math.max(hit, simulate(this));
          this.clock += dt;
        }
        if (hit > 2 && now - this.hitAt > 64) {
          this.sound('dice', clamp(hit / 14));
          this.hitAt = now;
        }
        for (const d of this.dice) {
          d.display = this.clock < 0.15 ? qmul(qmix(d.offsetQ, [0, 0, 0, 1], this.clock / 0.15), d.q) : null;
        }
        if (
          this.force ||
          this.clock >= 2.1 ||
          (this.clock > 0.85 && this.dice.every((d) => norm(d.w) + norm(d.v) < 0.64))
        ) {
          for (const d of this.dice) d.display = null;
          this.settle();
        }
      }
      if (this.mode === 'settling') {
        const progress = this.force ? 1 : clamp(this.time / (this.fast ? 0.035 : 0.13));
        const k = progress * progress * (3 - 2 * progress);
        this.heat = clamp(this.heat - step * 4);
        for (const d of this.dice) {
          d.p = blend(d.origin, d.end, k);
          d.q = qmix(d.from, d.target, k);
        }
        if (progress === 1) {
          this.mode = 'done';
          this.heat = 0;
          this.fx = [];
          this.sound('settle');
          this.send();
          render(this);
          this.cb.onResult?.(this.result.slice());
          return;
        }
      }
      this.animateSparks(step);
      render(this);
      if (now - this.sentAt > 48) {
        this.send();
        this.sentAt = now;
      }
      this.raf = requestAnimationFrame(this.loop);
    }
    animateSparks(step) {
      for (const p of this.fx) {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vy += 340 * step;
        p.life -= step;
      }
      this.fx = this.fx.filter((p) => p.life > 0);
    }
    send() {
      if (!this.cb.onPose || !this.active) return;
      // Position relative to the reachable play area so phone and desktop
      // spectators see the bounce at the same rim despite different die sizes.
      this.cb.onPose([
        this.mode,
        Math.round(this.heat * 100),
        ...this.dice.map((d) =>
          [d.p[0] / (this.extent[0] - 1), d.p[1] / (this.extent[1] - 1), d.p[2], ...(d.display || d.q)].map(
            (x) => Math.round(x * 1000),
          ),
        ),
      ]);
    }
    pose(data) {
      if (this.active || this.mode === 'dead' || !Array.isArray(data) || data.length !== this.dice.length + 2)
        return;
      const [mode, heat, ...all] = data;
      if (!['grip', 'flight', 'done', 'settling', 'ready'].includes(mode) || !Number.isFinite(heat)) return;
      if (
        !all.every(
          (v) =>
            Array.isArray(v) && v.length === 7 && v.every((x) => Number.isFinite(x) && Math.abs(x) < 20000),
        )
      )
        return;
      this.mode = mode;
      this.heat = clamp(heat / 100);
      this.time += 0.05;
      all.forEach((d, i) => {
        this.dice[i].p = [
          (d[0] * (this.extent[0] - 1)) / 1000,
          (d[1] * (this.extent[1] - 1)) / 1000,
          d[2] / 1000,
        ];
        this.dice[i].q = qunit(d.slice(3));
      });
      if (!this.reduced() && this.heat > 0.3) sparks(this, 3);
      this.animateSparks(0.05);
      render(this);
    }
    destroy() {
      this.mode = 'dead';
      this.active = false;
      cancelAnimationFrame(this.raf);
      this.release();
      this.ro.disconnect();
      for (const [k, fn] of Object.entries(this.on)) this.canvas.removeEventListener(k, fn);
    }
  }
  window.DiceTray = DiceTray;
})();

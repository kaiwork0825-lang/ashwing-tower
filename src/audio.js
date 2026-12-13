// Original chip score. Each character is an eighth note: a scale degree,
// '-' to sustain it or '.' for silence. The accompaniment follows the chords.
(() => {
  'use strict';
  const minor = [0, 2, 3, 5, 7, 8, 10],
    major = [0, 2, 4, 5, 7, 9, 11];
  const dorian = [0, 2, 3, 5, 7, 9, 10],
    phrygian = [0, 1, 3, 5, 7, 8, 10];
  const scores = {
    // Tempo, tonic (MIDI), mode, melody voice, broken chord, roots, melody.
    title: [
      77,
      50,
      minor,
      'horn',
      '0.2312 0.213.',
      '1647154616473465',
      '...... ...... 4-5-67 5---32 1--.35 2---.3 4-6-5- 3---.. 8--75- 6--.53 4-5-67 9--.87 5--.32 4--53- 3--.21 2---..',
    ],
    inn: [
      96,
      48,
      major,
      'reed',
      '0.12.1 0.12.3',
      '1451562514516451',
      '3-5.65 4-6.54 2--.32 1--.23 5--.78 6--.53 4-3-2- 2---.. 3-5.65 4-6.89 7--.65 8---.7 6-5-3- 4--.32 2-3-2- 1---..',
    ],
    woods: [
      81,
      50,
      dorian,
      'flute',
      '0..2.1.3 0.2..1..',
      '1471435714741561',
      '5---3-2- 4---.56- 7---5-2- 1-----.. ........ ..3-5-7- 9---8-7- 5-----.. 3---2-1- 4--.5-6- 7---9-7- 6---4--- 5-3-2-1- 2----.35 6---5-2- 1-----..',
    ],
    night: [
      60,
      52,
      minor,
      'glass',
      '0..2..1. ..32..1.',
      '1617342516146571',
      '........ 3---5--- 8-----.. 7---..5- 3---.... ..4-6--- 4---3-2- 2-----.. ........ 8---6--- 5-----.. 4---..2- 3---.21- 2-----.. 7---5-2- 1-----..',
    ],
    bog: [
      62,
      48,
      phrygian,
      'flute',
      '0...2. ..1...',
      '1216421112642711',
      '...... 2---.. 1--.05 6---.. ...... 4--.32 1----- ...... 5--.6- 4---2- ...... 6---5- 4--.2- 0---.. 1----- ......',
    ],
    mine: [
      83,
      47,
      minor,
      'glass',
      '0.2...1. 0...2.3.',
      '1716451116473155',
      '1---..5- 7---2--- ........ 6--.5--- 4---..1- 2-----.. ........ ..3-5-7- 8------- 6---..3- 4---1--- 2-----.. 3---5--- 1-----.. ..5-2--- ........',
    ],
    tower: [
      71,
      49,
      minor,
      'organ',
      '0..2.. 0..1..',
      '1645162516743651',
      '1--.23 6---5- 4--.32 2---.. 3--.58 6--.53 4-3-2- 2----- ...... 3---5- 7--.65 4---.. 3-5-7- 6--.53 2---0- 1-----',
    ],
    battle: [
      136,
      50,
      dorian,
      'reed',
      '0.21.321 023.21.2',
      '1741354717413565',
      '5-5.3-21 2---.357 6-5.4-32 3---1-.. 3-3.5-78 9---.875 6-5-4-5- 7----... 8-8.7-53 7---.532 4-4.6-54 5---3-.. 3-5-7-8- 9---7-5- 6-5-4-3- 2---.235',
    ],
    boss: [
      126,
      48,
      minor,
      'horn',
      '020.2312 020.2.12',
      '1164174511673451',
      '1--.1-5- 8---.753 6--.5-3- 4---2--- 1-1-3-5- 7---5-2- 4--.6-5- 2----... 8--.8-75 3---.235 6---8--- 9---7--- a-9-8-7- 6---4-3- 2--.5-2- 1-----..',
    ],
    dawn: [
      74,
      53,
      major,
      'flute',
      '0.2312 0.2.31',
      '1451634514516451',
      '3--.23 4-6-5- 2--.35 8---.. 6--.53 5----. 4-3-2- 2---.. 3--.25 6--.89 7---5- 8---.7 6-5-3- 4---2- 2--.32 1-----',
    ],
  };
  for (const [id, [tempo, root, scale, voice, arp, chords, melody]] of Object.entries(scores)) {
    const patterns = arp.split(' ');
    scores[id] = {
      id,
      root,
      scale,
      voice,
      chords,
      patterns,
      lines: melody.split(' '),
      dt: 30 / tempo,
      count: patterns[0].length,
      combat: id === 'battle' || id === 'boss',
    };
  }

  let ac, output, sfx, mix, verb, noiseBuffer, waves, musicBus;
  let muted = false,
    track = 'title',
    timer = null,
    next = 0,
    step = 0;
  const last = Object.create(null);
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const rand = (a, b) => a + Math.random() * (b - a);
  function gain(dest, level) {
    const g = ac.createGain();
    g.gain.value = level;
    g.connect(dest);
    return g;
  }
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ac = new Audio();
    output = gain(ac.destination, 0);
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.17;
    limiter.connect(output);
    mix = gain(limiter, 1);
    sfx = gain(mix, 0.75);
    // Short stereo impulse for the stone rooms and the tails of the bells.
    const rate = ac.sampleRate;
    const ir = ac.createBuffer(2, Math.floor(rate * 1.25), rate);
    for (let c = 0; c < 2; c++) {
      const data = ir.getChannelData(c);
      for (let i = Math.floor(rate * 0.016); i < data.length; i++)
        data[i] = rand(-1, 1) * (1 - i / data.length) ** 4;
    }
    verb = ac.createConvolver();
    verb.buffer = ir;
    verb.connect(gain(mix, 0.24));
    sfx.connect(gain(verb, 0.36));
    noiseBuffer = ac.createBuffer(1, rate * 2, rate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = rand(-1, 1);
    // Band-limited wave tables keep the pulse timbre soft on high notes.
    waves = {};
    for (const [name, partials] of Object.entries({
      horn: [1, 0.4, 0.25, 0.09, 0.075, 0.02, 0.03],
      flute: [1, 0.12, 0.06, 0.015],
      reed: [1, 0.14, 0.29, 0.04, 0.115, 0, 0.048, 0, 0.012],
      pluck: [1, 0.48, 0.19, 0.22, 0.13, 0.04, 0.035],
      glass: [1, 0.04, 0.16, 0, 0.072, 0, 0, 0.03],
      organ: [1, 0.52, 0.2, 0.34, 0, 0.1, 0, 0.045],
    })) {
      waves[name] = ac.createPeriodicWave(
        new Float32Array(partials.length + 1),
        new Float32Array([0, ...partials]),
      );
    }
    ac.onstatechange = update;
    document.addEventListener('visibilitychange', update);
    update();
  }
  function envelope(node, bus, t, volume, attack, hold, release, pan = 0) {
    const g = ac.createGain(),
      a = g.gain,
      stop = t + attack + hold + release;
    const peak = Math.max(0.00002, volume);
    a.setValueAtTime(0, t);
    a.linearRampToValueAtTime(peak, t + attack);
    a.setValueAtTime(peak, t + attack + hold);
    a.exponentialRampToValueAtTime(0.00001, stop);
    node.connect(g);
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(bus);
    } else g.connect(bus);
    return stop + 0.01;
  }
  function tone(bus, t, frequency, shape, volume, attack, hold, release, pan = 0, end = 0) {
    const osc = ac.createOscillator();
    if (waves[shape]) osc.setPeriodicWave(waves[shape]);
    else osc.type = shape;
    osc.frequency.value = frequency;
    if (end) {
      osc.frequency.setValueAtTime(frequency, t);
      osc.frequency.exponentialRampToValueAtTime(end, t + attack + hold + release * 0.4);
    }
    const stop = envelope(osc, bus, t, volume, attack, hold, release, pan);
    osc.start(t);
    osc.stop(stop);
  }
  function noise(bus, t, freq, volume, attack, hold, release, pan = 0, end = 0, q = 1) {
    const source = ac.createBufferSource(),
      filter = ac.createBiquadFilter();
    source.buffer = noiseBuffer;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    if (end) {
      filter.frequency.setValueAtTime(freq, t);
      filter.frequency.exponentialRampToValueAtTime(end, t + attack + hold + release * 0.48);
    }
    source.connect(filter);
    const stop = envelope(filter, bus, t, volume, attack, hold, release, pan);
    source.start(t, Math.random());
    source.stop(stop);
  }
  function playTick(song, bus, index, t) {
    const { id, root, scale, dt, count, chords, patterns, lines, combat, voice } = song;
    const bar = Math.floor(index / count),
      i = index % count,
      b = bar % chords.length;
    const cycle = Math.floor(bar / chords.length),
      alternate = cycle % 2;
    const degree = (n) => root + 12 * Math.floor((n - 1) / 7) + scale[(n + 6) % 7];
    const d = +chords[b],
      bass = degree(d) - 12,
      shift = degree(d) > 55 ? -12 : 0;
    const notes = [0, 2, 4, 7, 8, 9].map((interval) => degree(d + interval) + shift);
    const span = dt * count,
      quiet = ['night', 'bog', 'mine'].includes(id);
    const accent = i === 0 ? 1 : 0.8;
    const pan = i % 2 ? -0.37 : 0.37;
    if (!i) {
      // Bowed fifths. The two sides of the chord drift a few cents apart.
      const pad = id === 'tower' ? 'organ' : id === 'boss' ? 'horn' : 'flute';
      const amp = combat ? 0.024 : quiet ? 0.014 : 0.018;
      tone(bus, t, hz(notes[1]) * 0.998, pad, amp, span * 0.19, span * 0.54, span * 0.85, -0.52);
      tone(bus, t, hz(notes[2]) * 1.002, pad, amp * 0.9, span * 0.25, span * 0.5, span * 0.8, 0.52);
      if (b % 4 === 0 && !combat && id !== 'inn') {
        const f = id === 'bog' ? 340 : id === 'mine' ? 220 : 600;
        noise(bus, t, f, 0.02, span, span * 0.33, span * 2.5, -0.3, f * 0.6, 0.7);
      }
    }
    if (combat ? i % 2 === 0 || i === 7 : i === 0 || i === count / 2) {
      const fifth = !combat && i && ['inn', 'woods', 'dawn'].includes(id);
      const n = bass + (fifth ? 7 : 0);
      tone(
        bus,
        t,
        hz(n),
        'triangle',
        0.066 * accent,
        0.009,
        dt * (combat ? 0.72 : 1.6),
        dt * (combat ? 1.8 : 3.5),
      );
      if (id === 'boss' || id === 'tower')
        tone(bus, t, hz(n + 12), 'reed', 0.025 * accent, 0.018, dt * 0.74, dt * 2);
    }
    const ar = patterns[(bar + alternate) % patterns.length][i];
    if (ar !== '.' && !(alternate && b % 8 === 7 && i > 1)) {
      const shape = combat ? 'reed' : id === 'night' ? 'glass' : 'pluck';
      const bright = id === 'dawn' || id === 'night' || (alternate && b > 7 && !combat);
      tone(
        bus,
        t,
        hz(notes[+ar] + (bright ? 12 : 0)),
        shape,
        (combat ? 0.046 : quiet ? 0.027 : 0.035) * accent,
        0.007,
        0.009,
        dt * (combat ? 1.7 : 2.38),
        pan,
      );
    }
    const line = lines[b],
      key = '0123456789abc'.indexOf(line[i]);
    if (key >= 0 && !(alternate && b % 8 === 3)) {
      let length = 1;
      while (line[i + length] === '-') length++;
      const note = degree(key) + 12;
      const attack = voice === 'glass' ? 0.004 : combat ? 0.014 : 0.04;
      const level = (combat ? 0.069 : quiet ? 0.043 : 0.052) * rand(0.92, 1.02);
      const hold = voice === 'glass' ? 0.04 : Math.max(0.02, dt * (length - 0.27) - attack);
      const tail = voice === 'glass' ? 1.35 : combat ? 0.26 : 0.46;
      tone(bus, t, hz(note), voice, level, attack, hold, tail, 0.07);
      if ((alternate || b >= 8) && length > 1 && !quiet)
        tone(bus, t + 0.025, hz(note - 12) * 0.997, 'triangle', level * 0.48, 0.06, hold * 0.86, tail, -0.14);
    }
    if (combat) {
      if (i === 0 || i === 4 || (i === 3 && b % 2) || (i === 6 && id === 'boss')) {
        tone(bus, t, 145, 'sine', 0.14, 0.003, 0, 0.4, 0, 46);
        noise(bus, t, 640, 0.1, 0.002, 0, 0.08);
      }
      if (i === 2 || i === 6 || (b % 4 === 3 && i === 7)) {
        noise(bus, t, 2200, 0.09, 0.003, 0.006, 0.24, -0.1, 850);
        tone(bus, t, 202, 'triangle', 0.082, 0.002, 0, 0.17, 0, 121);
      }
      if (i % 2) noise(bus, t, 6600, 0.031, 0.002, 0, i === 7 ? 0.18 : 0.08, 0.36);
    } else if (id === 'inn' && (i === 2 || i === 5)) {
      noise(bus, t, 3300, 0.032, 0.003, 0, 0.12, 0.34);
    } else if (id === 'mine' && (i === 0 || (b % 4 === 3 && i === 5))) {
      tone(bus, t, 99, 'triangle', 0.085, 0.002, 0, 0.42, -0.3, 56);
      tone(bus, t, 787, 'glass', 0.022, 0.001, 0, 0.73, 0.32);
    } else if (id === 'bog' && i === 4 && b % 3 === 0) {
      tone(bus, t, 215, 'sine', 0.047, 0.005, 0, 0.15, 0.45, 433);
    }
  }
  function schedule() {
    const now = ac.currentTime,
      song = scores[track];
    if (next < now) next = now + 0.022;
    while (next < now + 0.16) {
      playTick(song, musicBus, step++, next);
      next += song.dt;
    }
  }
  function update() {
    if (!ac) return;
    const audible = !muted && !document.hidden && ac.state === 'running';
    output.gain.setTargetAtTime(audible ? 0.84 : 0, ac.currentTime, 0.026);
    if (audible && !timer) {
      if (!musicBus) switchBus();
      schedule();
      timer = setInterval(schedule, 50);
    } else if (!audible && timer) {
      clearInterval(timer);
      timer = null;
    }
  }
  function switchBus() {
    if (musicBus) {
      const old = musicBus;
      old.gain.setTargetAtTime(0, ac.currentTime, 0.1);
      setTimeout(() => old.disconnect(), 1100);
    }
    musicBus = gain(mix, 0);
    musicBus.connect(gain(verb, scores[track].combat ? 0.32 : 0.89));
    musicBus.gain.setTargetAtTime(0.8, ac.currentTime, 0.16);
    step = next = 0;
  }
  function fx(name, strength = 1) {
    if (!ac || muted || document.hidden || ac.state !== 'running') return;
    const t = ac.currentTime + 0.003;
    const cooldown = name === 'step' ? 0.145 : name === 'dice' ? 0.026 : 0.036;
    if (t - last[name] < cooldown) return;
    last[name] = t;
    const power = Number.isFinite(strength) ? Math.max(0, Math.min(1, strength)) : 1;
    const hit = (freq, vol, tail, shape = 'triangle', after = 0, to = 0, pan = 0) =>
      tone(sfx, t + after, freq, shape, vol * power, 0.002, 0.002, tail, pan, to);
    const air = (f, to, vol, a, tail, after = 0) => noise(sfx, t + after, f, vol * power, a, 0, tail, 0, to);
    function tune(notes, interval, shape = 'glass', vol = 0.105, tail = 0.7) {
      notes.forEach((n, i) => {
        if (n) tone(sfx, t + i * interval, hz(n), shape, vol * power, 0.008, 0.032, tail, i % 2 ? 0.16 : -0.16);
      });
    }
    switch (name) {
      case 'page':
        noise(sfx, t, 1440, 0.106 * power, 0.032, 0.01, 0.112, -0.28, 4600, 0.46);
        noise(sfx, t + 0.068, 3260, 0.125 * power, 0.056, 0.012, 0.18, 0.26, 540, 0.68);
        hit(165, 0.061 * power, 0.12, 'triangle', 0.156, 92);
        break;
      case 'click':
        hit(702, 0.094, 0.103, 'pluck', 0, 575);
        hit(1110, 0.034, 0.088, 'sine', 0.016);
        break;
      case 'coin':
        tune([86, 93], 0.073, 'glass', 0.095, 0.51);
        hit(2940, 0.016, 0.23, 'sine', 0.075);
        break;
      case 'door':
        hit(145, 0.15, 0.37, 'triangle', 0, 67);
        air(650, 180, 0.22, 0.003, 0.2);
        tone(sfx, t + 0.075, 290, 'reed', 0.04 * power, 0.09, 0.03, 0.51, 0, 132);
        air(260, 130, 0.115, 0.055, 0.54, 0.05);
        break;
      case 'step':
        air(rand(800, 1440), 330, 0.067, 0.009, 0.116);
        hit(rand(90, 117), 0.063, 0.14, 'triangle', 0, 61);
        break;
      case 'dice': {
        const pitch = rand(620, 1130),
          pan = rand(-0.33, 0.33);
        noise(sfx, t, pitch * 2.3, 0.165 * power, 0.001, 0.001, 0.057, pan);
        hit(pitch, 0.145, 0.075, 'pluck', 0, pitch * 0.86, pan);
        hit(pitch * 0.31, 0.13, 0.102, 'triangle', 0.003, 0, pan);
        hit(pitch * 1.56, 0.048, 0.06, 'sine', 0.006, 0, pan);
        break;
      }
      case 'throw':
        air(510, 1860, 0.109, 0.048, 0.214);
        hit(145, 0.072, 0.28, 'triangle', 0.042, 85);
        break;
      case 'heat':
        air(3100, 170, 0.31, 0.014, 0.89);
        hit(231, 0.24, 0.83, 'triangle', 0, 39);
        for (let i = 0; i < 8; i++)
          hit(rand(600, 1550), 0.042, 0.091, 'pluck', rand(0, 0.31), rand(2200, 3200), rand(-0.6, 0.6));
        break;
      case 'settle':
        tune([62, 69], 0.068, 'pluck', 0.079, 0.35);
        break;
      case 'slash':
        air(970, 5200, 0.261, 0.033, 0.24);
        hit(1510, 0.081, 0.31, 'glass', 0.041, 710);
        break;
      case 'hit':
        air(1700, 340, 0.247, 0.002, 0.25);
        hit(194, 0.255, 0.47, 'triangle', 0, 38);
        hit(112, 0.088, 0.22, 'horn', 0.012, 53);
        break;
      case 'miss':
        air(2100, 245, 0.18, 0.07, 0.27);
        break;
      case 'heal':
        tune([64, 67, 71, 76, 79], 0.071, 'glass', 0.087, 0.84);
        tone(sfx, t, 330, 'sine', 0.059 * power, 0.16, 0.08, 0.61);
        break;
      case 'win':
        tune([62, 66, 69, 74, 0, 69, 76, 78], 0.117, 'horn', 0.126, 0.61);
        tune([50, 0, 57, 62, 0, 57, 61, 62], 0.117, 'triangle', 0.118, 0.79);
        break;
      case 'lose':
        tune([57, 53, 52, 0, 50], 0.21, 'organ', 0.117, 1.06);
        hit(118, 0.105, 1.5, 'triangle', 0.78, 70);
        break;
      case 'relic':
        air(590, 4200, 0.071, 0.33, 1.17);
        tune([50, 57, 62, 65, 69, 72, 77, 81, 86], 0.096, 'glass', 0.098, 1.21);
        tone(sfx, t + 0.23, 146.83, 'horn', 0.085 * power, 0.19, 0.18, 1.1);
        break;
      case 'success':
        tune([67, 71, 74], 0.081, 'pluck', 0.113, 0.49);
        break;
      case 'fail':
        tune([58, 54, 50], 0.091, 'reed', 0.082, 0.46);
        break;
      case 'forge1':
      case 'forge2':
      case 'forge3': {
        // A blunt hammer and a bright, inharmonic anvil. Each stroke rings a little longer.
        const stroke = Number(name.at(-1)) - 1,
          force = [0.69, 0.84, 1][stroke],
          pitch = [0.92, 0.965, 1][stroke],
          pan = [-0.21, 0.18, 0][stroke];
        hit(188, 0.28 * force, 0.45, 'triangle', 0, 47, pan);
        hit(470, 0.145 * force, 0.118, 'horn', 0.002, 175, pan);
        air(5800, 1180, 0.32 * force, 0.001, 0.156);
        air(1240, 350, 0.26 * force, 0.003, 0.26);
        for (const [freq, amp, decay, side] of [
          [587, 0.11, 1.25, 0],
          [1304, 0.098, 1.48, -0.24],
          [1311, 0.043, 1.1, 0.36],
          [2137, 0.061, 0.92, 0.17],
          [3441, 0.044, 0.69, -0.36],
          [5173, 0.026, 0.29, 0.29],
        ])
          hit(freq * pitch, amp * force, decay * force, 'sine', 0.002, 0, side + pan);
        // Hammer rebounds against the blade, then small sparks scatter sideways.
        hit(875 * pitch, 0.063 * force, 0.19, 'pluck', 0.05, 590, -pan);
        for (let i = 0; i <= stroke; i++)
          hit(rand(1850, 2960), 0.029, 0.27, 'sine', 0.086 + i * 0.042, 0, rand(-0.73, 0.73));
        break;
      }
      case 'forgeRise': {
        // Opposing stereo sweeps converge at the reveal, leaving a short breath before the chord.
        noise(sfx, t, 210, 0.31 * power, 1.54, 0.028, 0.12, -0.36, 3650, 0.68);
        noise(sfx, t, 660, 0.17 * power, 1.56, 0.02, 0.11, 0.36, 6900, 0.82);
        noise(sfx, t, 110, 0.32 * power, 1.26, 0.16, 0.26, 0, 670, 0.56);
        for (const [from, to, amp, pan] of [
          [55, 146.83, 0.124, 0],
          [110, 440, 0.055, -0.39],
          [111, 442, 0.055, 0.39],
          [146.83, 1174.66, 0.033, 0],
        ])
          tone(sfx, t, from, 'flute', amp * power, 1.55, 0.022, 0.12, pan, to);
        [0.22, 0.57, 0.86, 1.1, 1.29, 1.43, 1.53].forEach((delay, i) => {
          const f = hz([62, 69, 74, 76, 81, 86, 88][i]);
          hit(f, 0.041, 0.4 - i * 0.043, 'glass', delay, 0, i % 2 ? -0.5 : 0.5);
        });
        break;
      }
      case 'forgeSuccess':
        hit(210, 0.21, 0.66, 'triangle', 0, 73.42);
        air(4700, 900, 0.18, 0.013, 1.15);
        tune([62, 66, 69, 74, 78, 81, 86], 0.069, 'glass', 0.126, 1.36);
        tune([50, 0, 57, 62, 0, 66, 69], 0.069, 'horn', 0.09, 1.12);
        for (const n of [62, 69, 78, 86])
          tone(sfx, t + 0.39, hz(n), 'flute', 0.046 * power, 0.072, 0.22, 1.24, (n - 74) / 27);
        [93, 90, 86, 93, 98].forEach((n, i) =>
          hit(hz(n), 0.035, 0.94, 'sine', 0.54 + i * 0.082, 0, i % 2 ? -0.58 : 0.58),
        );
        break;
      case 'forgeKeep':
        air(420, 2450, 0.11, 0.115, 0.54);
        tone(sfx, t, 166, 'sine', 0.14 * power, 0.035, 0.028, 0.47, 0, 440);
        tone(sfx, t + 0.115, 330, 'sine', 0.091 * power, 0.021, 0.016, 0.35, 0.26, 880);
        tune([74, 81, 86], 0.108, 'glass', 0.059, 1.04);
        break;
      case 'forgeDown':
        air(1450, 150, 0.165, 0.025, 0.74);
        tone(sfx, t, 293.66, 'reed', 0.126 * power, 0.021, 0.084, 0.96, -0.14, 110);
        tone(sfx, t + 0.07, 440, 'horn', 0.078 * power, 0.02, 0.08, 1.04, 0.14, 164.81);
        tune([69, 65, 62, 57], 0.14, 'pluck', 0.074, 0.62);
        hit(110, 0.13, 0.89, 'triangle', 0.42, 55);
        break;
      case 'forgeBreak':
        hit(254, 0.3, 0.82, 'triangle', 0, 38);
        hit(630, 0.139, 0.55, 'horn', 0.006, 91);
        hit(1490, 0.076, 0.45, 'sine', 0.001, 520);
        air(6200, 1600, 0.34, 0.002, 0.54);
        air(1950, 135, 0.35, 0.012, 1.19);
        // A quick shower of glass, followed by a few slower pieces striking the floor.
        for (let i = 0; i < 19; i++) {
          const delay = 0.018 + 0.71 * (i / 18) ** 2,
            f = rand(1650, 5150),
            pan = rand(-0.8, 0.8),
            level = 0.052 - i * 0.0019;
          hit(f, level, rand(0.09, 0.39), 'sine', delay, f * rand(0.85, 0.98), pan);
          hit(f * 0.41, level * 0.76, 0.15, 'pluck', delay + 0.017, 0, pan);
        }
        break;
    }
  }
  window.sound = {
    unlock() {
      if (muted) return;
      try {
        if (!ac) init();
        if (ac && ac.state !== 'running') ac.resume().catch(() => {});
      } catch (_) {
        /* Gameplay also works without a sound device. */
      }
    },
    mute(value) {
      muted = !!value;
      if (!muted) this.unlock();
      update();
    },
    music(name) {
      if (name === track || !Object.hasOwn(scores, name)) return;
      track = name;
      if (ac) switchBus();
    },
    fx,
  };
})();

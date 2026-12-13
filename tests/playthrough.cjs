// Play a complete adventure through the buttons and dice on the built page.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      offline: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../public/index.html')).href);
    const result = await p.evaluate(async () => {
      const delay = (ms) => new Promise((r) => setTimeout(r, ms));
      const button = (id) => document.querySelector('button[data-do="' + id + '"]');
      const wait = async (ready, label) => {
        const deadline = performance.now() + 8000;
        while (!ready()) {
          if (performance.now() > deadline)
            throw Error('Timed out at ' + label + ' / ' + s.area + ' / ' + s.phase + ' / ' + s.x);
          await delay(15);
        }
      };
      const press = (id) => {
        const el = button(id);
        if (!el || el.disabled)
          throw Error('Unavailable button ' + id + ' / ' + s?.area + ' / ' + s?.node + ' / ' + s?.phase);
        el.click();
      };
      const choose = (i = 0) => press('choice-' + i);
      const visit = async (id) => {
        const pt = moveInfo().allowed.find((p) => p[1] === id);
        if (!pt) throw Error('Cannot approach ' + id + ' from ' + s.area);
        const x = pt[0],
          tag = 'point-' + x;
        // Walk far enough for an off-screen label to enter the viewport.
        if (Math.abs(x - s.x) > 145) {
          const dir = Math.sign(x - s.x);
          const key = dir > 0 ? 'ArrowRight' : 'ArrowLeft';
          const send = (type) =>
            document.body.dispatchEvent(
              new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true }),
            );
          send('keydown');
          try {
            await wait(() => dir * (x - s.x) < 100, 'walking toward ' + id);
          } finally {
            send('keyup');
          }
        }
        if (s.x !== x) {
          await wait(() => button(tag), 'label ' + id);
          press(tag);
          await wait(() => s.x === x && moveInfo().near?.[1] === id, 'arrival at ' + id);
        }
        if (s.phase !== 'walk' || moveInfo().near?.[1] !== id) throw Error('Unexpected interaction at ' + id);
        await wait(() => button('interact')?.disabled === false, 'interaction ' + id);
        press('interact');
      };
      let rolls = 0,
        automatic = 0,
        chests = 0;
      const foes = [];
      const isEnemy = (d) => ['foe', 'hurt', 'area'].includes(d?.job);
      __dbg.fakeDice = (dice) => dice.map((n) => (isEnemy(s.roll) ? 1 : n));
      async function throwDice() {
        const d = s.roll;
        if (isEnemy(d)) {
          await wait(() => {
            if (s.roll !== d) return true;
            if (['throw', 'retry', 'accept'].some((id) => button(id)?.disabled === false))
              throw Error('Manual control during automatic ' + d.job);
            return false;
          }, 'automatic ' + d.job);
          if (!d.values) throw Error('Enemy acted without rolling ' + d.job);
          automatic++;
        } else {
          press('throw');
          await wait(() => d.values, 'manual ' + d.job);
          if (s.roll === d) press('accept');
        }
        rolls++;
      }
      async function win() {
        if (!s.battle) throw Error('Battle expected at ' + s.node);
        const gold = s.gold,
          bagSize = s.bag.length,
          dragon = s.battle.id === 'dragon';
        foes.push(s.battle.id);
        for (let i = 0; s.battle; i++) {
          if (i > 100) throw Error('Battle stalled');
          if (s.phase === 'roll') await throwDice();
          else press(current().sp ? 'special' : 'attack');
        }
        if (s.node === 'defeat') throw Error('Lost a scripted battle');
        const chest = s.chest;
        if (s.phase !== 'walk' || !chest || s.x === chest.pos || moveInfo().near)
          throw Error('Victory must leave a chest at a distance');
        if (s.bag.length !== bagSize || s.gold !== gold || s.flags.won)
          throw Error('Reward granted before reaching the chest');
        await visit('spoils');
        if (s.chest || s.node !== (dragon ? 'dawn' : 'victory') || s.x !== chest.origin)
          throw Error('Chest did not restore the correct encounter');
        if (s.bag.length !== bagSize + 1 || s.gold !== gold + chest.gold + (dragon ? 100 : 0))
          throw Error('Incorrect chest payout');
        chests++;
        if (!dragon) choose();
      }
      press('new');
      press('select-mage');
      press('start');
      choose();
      await throwDice();
      choose();
      await visit('>forest');
      await visit('trap');
      choose();
      await throwDice();
      await visit('wolves');
      choose(1);
      await win();
      await visit('>fork');
      await visit('routes');
      choose(0);
      await visit('boards');
      choose(1);
      await win();
      await visit('ghost');
      choose(1);
      await win();
      await visit('>roots');
      await visit('witch');
      choose(1);
      choose();
      await throwDice();
      choose();
      await win();
      choose();
      choose();
      await visit('routes');
      choose(1);
      await visit('miner');
      choose();
      await visit('bats');
      choose(1);
      await win();
      await visit('torin');
      choose();
      await throwDice();
      await visit('>warren');
      await visit('bron');
      choose();
      await visit('tunnels');
      do {
        choose();
        await win();
        if (s.node === 'clue') choose();
      } while (s.node === 'tunnels');
      choose();
      await win();
      await visit('forge');
      choose();
      choose();
      await visit('routes');
      choose(2);
      await visit('logger');
      choose();
      await visit('watch');
      choose(1);
      await visit('ambush');
      choose(1);
      await visit('snare');
      choose();
      await throwDice();
      await visit('pitch');
      choose();
      await visit('helpers');
      choose();
      await throwDice();
      await visit('hungry');
      choose();
      await win();
      choose();
      choose();
      await visit('routes');
      choose(3);
      await visit('gate');
      choose();
      await visit('>tower');
      await visit('hall');
      choose();
      await win();
      await visit('altar');
      choose();
      await visit('>nest');
      await visit('dragon');
      choose();
      await win();
      await delay(250);
      return { rolls, automatic, chests, foes, ending: s.node, relics: s.relics, won: s.flags.won };
    });
    assert.deepEqual(errors, []);
    assert.equal(result.ending, 'dawn');
    assert.ok(result.automatic > 0);
    assert.equal(result.chests, result.foes.length);
    assert.equal(result.won, true);
    assert.deepEqual(result.relics, [0, 1, 2]);
    console.log('Full browser playthrough passed', result);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

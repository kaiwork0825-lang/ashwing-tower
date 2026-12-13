// Run with playwright-core and a local Chrome installation. The context is isolated.
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const url = pathToFileURL(path.resolve(__dirname, '../public/index.html')).href;
const errors = [];
const selector = (id) => '[data-do="' + id + '"]';

async function hold(page, control, until) {
  const pointer = control === 'next' || control === 'prev';
  if (pointer) {
    await page.locator(selector(control)).hover();
    await page.mouse.down();
  } else await page.keyboard.down(control);
  try {
    await page.until(until);
  } finally {
    if (pointer) await page.mouse.up();
    else await page.keyboard.up(control);
  }
  const stopped = (await page.state()).x;
  await page.waitForTimeout(200);
  assert.equal((await page.state()).x, stopped, control + ' kept moving after release');
  return stopped;
}
async function walkTo(page, x, testMotion = false) {
  const before = (await page.state()).x;
  await page.act('point-' + x);
  if (testMotion) {
    await page.until(([a, b]) => s.x > a && s.x < b, [before, x]);
  }
  await page.until((x) => s.x === x && moveInfo().near?.[0] === x, x);
  assert.equal((await page.state()).phase, 'walk', 'a tag opened its encounter automatically');
  await page.until(() => document.querySelector('[data-do="interact"]:enabled'));
}

// Record both the animation and the settled result, including states short
// enough to be missed by a cross-tab polling loop. The targeted guest tries
// to submit minimum damage. Only the host's forced roll should be applied.
async function watchMonster(page, challenge = false) {
  await page.evaluate((challenge) => {
    window.monsterTrace = [];
    const seen = new Set();
    __dbg.fakeDice = (dice) => dice.map((n) => (room.isHost || s.roll?.job === 'resist' ? n : 1));
    new MutationObserver(() => {
      const d = s?.roll;
      if (!['foe', 'hurt', 'area'].includes(d?.job)) return;
      const enabled = ['throw', 'accept', 'retry'].filter((k) =>
        document.querySelector('[data-do="' + k + '"]:enabled'),
      );
      const key = d.job + ':' + s.rev;
      if (seen.has(key)) return;
      seen.add(key);
      monsterTrace.push({ job: d.job, values: d.values || [], enabled, seat: s.active });
      if (challenge && !d.values) room.act({ id: 'result', data: d.dice.map(() => 1), rev: s.rev });
    }).observe(document.querySelector('#ui'), { childList: true, subtree: true });
  }, challenge);
}

async function monsterTurn(host, guest, observers) {
  const tabs = [host, guest, ...observers];
  await Promise.all(tabs.map((tab) => watchMonster(tab, tab === guest)));
  for (const id of ['wolf', 'guardian']) {
    const initial = await host.evaluate((id) => {
      // One living guest makes the target deterministic. The guardian's
      // third round tests the manual save followed by automatic area damage.
      s.party.forEach((h, i) => {
        h.hp = i === 1 ? maxHP(h) : 0;
      });
      fight(id);
      if (id === 'guardian') s.battle.round = 3;
      enemyTurn();
      s.rev++;
      render();
      return s.party[1].hp;
    }, id);
    if (id === 'guardian') {
      await guest.until(() => s.roll?.job === 'resist');
      assert.equal(await host.locator(selector('throw')).isEnabled(), false);
      await guest.act('throw');
      // A successful saving throw advances on its own; only the guest rolls it.
    }
    const results = await Promise.all(
      tabs.map(async (tab) => {
        await tab.until(
          (id) => s.battle?.id === id && s.phase === 'battle' && s.battle.round === (id === 'wolf' ? 2 : 4),
          id,
        );
        const state = await tab.state();
        assert.equal(state.active, 1);
        assert.equal(state.party[1].hp, initial - 6);
        return state.rev;
      }),
    );
    assert.equal(new Set(results).size, 1, 'rounds diverged');
  }
  for (const tab of tabs) {
    const trace = await tab.evaluate(() => monsterTrace);
    assert.ok(
      trace.every((step) => !step.enabled.length && step.seat === 1),
      JSON.stringify(trace),
    );
    assert.deepEqual(
      trace.filter((step) => step.values.length).map(({ job, values }) => [job, values]),
      [
        ['foe', [20]],
        ['hurt', [6]],
        ['area', [6, 6]],
      ],
    );
  }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      offline: true,
      reducedMotion: 'reduce',
    });
    const tab = async () => {
      const p = await ctx.newPage();
      p.setDefaultTimeout(8000);
      p.on('pageerror', (err) => errors.push(err.stack));
      await p.goto(url);
      p.act = (id) => p.locator(selector(id)).filter({ visible: true }).last().click();
      p.state = () => p.evaluate(() => s);
      p.until = (cond, arg) => p.waitForFunction(cond, arg);
      return p;
    };
    const p = await tab();
    const act = p.act;
    await act('new');
    await act('select-mage');
    await act('start');
    await act('lead-1');
    await act('choice-0');
    await p.evaluate(() => (__dbg.fakeDice = [1, 18]));
    await act('throw');
    await act('retry');
    await act('throw');
    await act('accept');
    assert.equal((await p.state()).flags.weak, true);
    await act('choice-0');
    // The board at 121 is optional. Holding a direction must traverse it,
    // and releasing over open ground must not snap to the nearest stop.
    await hold(p, 'ArrowRight', () => s.x >= 143);
    const open = await hold(p, 'ArrowLeft', () => s.x <= 92);
    assert.equal(await p.evaluate(() => !!moveInfo().near), false);
    assert.equal(await p.locator(selector('interact') + ':enabled').count(), 0);
    await p.keyboard.press('Space');
    assert.equal((await p.state()).x, open);
    await hold(p, 'next', () => s.x >= 143);
    await hold(p, 'prev', () => s.x <= 92);
    await walkTo(p, 210, true);
    await act('interact');
    await act('lead-0');
    await act('buy-0');
    await act('leave');
    await act('bag');
    await act('equip-0-0');
    assert.equal((await p.state()).bag.length, 0);
    assert.ok((await p.state()).party[0].gear[0]);
    await act('off-0-0');
    assert.equal((await p.state()).party[0].gear[0], null);
    assert.equal((await p.state()).bag.length, 1);
    // Dragging to an incompatible socket must leave both inventories intact.
    await p.locator('[data-pack="0"]').dragTo(p.locator('.socket1'));
    assert.equal((await p.state()).bag.length, 1);
    await p.locator('[data-pack="0"]').dragTo(p.locator('.socket0'));
    assert.ok((await p.state()).party[0].gear[0]);
    await p.locator('.socket0').dragTo(p.locator('.packGrid'));
    assert.equal((await p.state()).bag.length, 1);
    assert.equal((await p.state()).party[0].gear[0], null);
    await act('close');
    await act('interact');
    await act('selltab');
    await act('sell-0');
    assert.equal((await p.state()).gold, 34);
    await act('leave');
    await act('map');
    await act('close');
    await act('journal');
    await act('close');
    await p.reload();
    await act('load');
    assert.equal((await p.state()).x, 210);
    await p.evaluate(() => {
      s.requests = [...allTasks];
      render();
    });
    await walkTo(p, 121);
    await act('interact');
    for (let i = 0; i < 7; i++) await act('buy-' + i);
    assert.equal((await p.state()).bag.length, 7);
    assert.equal((await p.state()).gold, 304);
    await act('leave');
    await walkTo(p, 210);
    const beforeLoot = await p.state();
    await walkTo(p, beforeLoot.loot.village);
    assert.equal((await p.state()).bag.length, beforeLoot.bag.length);
    await act('interact');
    const looted = await p.state();
    assert.equal(looted.gold, beforeLoot.gold + 12);
    assert.equal(looted.potions, beforeLoot.potions + 1);
    assert.equal(looted.bag.length, beforeLoot.bag.length + 1);
    assert.equal(await p.evaluate(() => routePoints().some((p) => p[1] === 'lootvillage')), false);
    await walkTo(p, 300);
    await walkTo(p, 400);
    await act('interact');
    assert.equal((await p.state()).area, 'forest');
    await p.evaluate(() => {
      fight('wolf');
      victory();
      s.rev++;
      render();
    });
    const unopened = await p.state();
    await p.reload();
    await act('load');
    assert.deepEqual((await p.state()).chest, unopened.chest);
    await p.keyboard.press('Space');
    assert.equal((await p.state()).gold, unopened.gold);
    await walkTo(p, unopened.chest.pos);
    await act('interact');
    await act('choice-0');
    assert.equal((await p.state()).bag.length, unopened.bag.length + 1);
    assert.equal((await p.state()).gold, unopened.gold + 18);
    await p.keyboard.down('ArrowRight');
    try {
      await p.until(() => moveInfo().near?.[1] === 'trap');
      await p.waitForTimeout(400);
      const stopped = await p.state();
      assert.equal(stopped.phase, 'walk');
      assert.ok(stopped.x <= 126, 'passed the unresolved trap');
      assert.equal(await p.evaluate(() => moveInfo().near?.[1]), 'trap');
      assert.equal(await p.locator(selector('point-225') + ':enabled').count(), 0);
    } finally {
      await p.keyboard.up('ArrowRight');
    }
    await act('interact');
    await act('choice-0');
    await act('throw');
    await p.until(() => s.roll?.values || s.phase === 'walk');
    console.log(
      'PASS checks, shops, gear, autosave, quests, held keys/buttons, tag walking, loot, blockers, real dice',
    );
    await p.reload();
    await act('online');
    await act('host');
    await act('makehost');
    let code = await p.evaluate(() => room.code);
    const others = [];
    for (const job of ['mage', 'rogue', 'cleric']) {
      const q = await tab();
      await q.act('online');
      await q.act('select-' + job);
      await q.fill('#roomCode', code);
      await q.act('join');
      await q.until(() => room?.connected);
      others.push(q);
    }
    await p.until(() => room.players.length === 4);
    await act('launch');
    await Promise.all(others.map((o) => o.until(() => s?.party.length === 4)));
    const q = others[0];
    await q.act('lead-1');
    await p.until(() => s.active === 1);
    await q.act('choice-0');
    await p.until(() => s.phase === 'roll');
    assert.equal(await p.locator(selector('throw')).isDisabled(), true);
    await q.evaluate(() => (__dbg.fakeDice = [19]));
    await q.act('throw');
    await p.until(() => s.node === 'weak');
    await q.act('choice-0');
    await p.until(() => s.phase === 'walk');
    await walkTo(q, 121);
    await p.until(() => s.x === 121);
    await q.reload();
    await p.until(() => !room.players[1].connected);
    await q.act('online');
    await q.act('select-mage');
    await q.fill('#roomCode', code);
    await q.act('join');
    await q.until(() => s?.x === 121);
    assert.equal(await q.evaluate(() => room.seat), 1);
    // A guest requests a forge attempt. Only the host rolls and every seat sees the same result.
    await p.evaluate(() => {
      s.active = 1;
      s.bag = [item(0, 2)];
      s.x = 210;
      pointAction('gran');
      render();
    });
    await q.until(() => s.node === 'shopgran');
    await q.act('forgetab');
    const startingGold = (await q.state()).gold;
    await q.act('forge-b0');
    await p.until(() => s.forge && document.querySelector('.cinema.settled'));
    const result = (await p.state()).forge;
    assert.equal(await p.locator(selector('forgeDone')).isDisabled(), true);
    for (const client of others) {
      await client.until(() => s.forge && document.querySelector('.cinema.settled'));
      assert.deepEqual((await client.state()).forge, result);
      assert.equal((await client.state()).gold, startingGold - 4);
    }
    await q.act('forgeDone');
    await p.until(() => !s.forge);
    await q.act('leave');
    await p.until(() => s.phase === 'walk');
    await p.evaluate(() => {
      fight('wolf');
      render();
    });
    await q.until(() => s.phase === 'battle');
    await act('attack');
    await p.evaluate(() => (__dbg.fakeDice = [16, 5]));
    await act('throw');
    await p.until(() => s.roll?.job === 'damage');
    await act('throw');
    await q.until(() => s.active === 1 && s.phase === 'battle');
    await q.act('special');
    await q.evaluate(() => (__dbg.fakeDice = [4, 3, 3]));
    await q.act('throw');
    await p.until(() => s.phase === 'battle' && s.active === 2);
    await monsterTurn(p, q, others.slice(1));
    console.log(
      'PASS local 4-player lobby, guest movement, rejoin, shared enhancement, combat, automatic enemy rolls, manual saves',
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    if (errors.length) console.log(errors);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

// Run against the built, standalone page with playwright-core and Chrome.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: 'reduce',
      viewport: { width: 1280, height: 800 },
    });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(path.resolve(__dirname, '../public/index.html')).href);
    const button = (id) => '[data-do="' + id + '"]';
    const shop = page.locator('.bazaar');
    const list = shop.locator('.tradeList');
    const row = (id) => list.locator(button(id));
    const click = (id) => shop.locator(button(id)).filter({ visible: true }).last().click();
    const balance = () => page.evaluate(() => [s.gold, s.bag.length, s.active]);
    const price = async (id) => (await row(id).innerText()).replace(/\s/g, '');
    async function selected(mode) {
      for (const tab of ['buy', 'sell']) {
        const el = shop.locator(button(tab + 'tab'));
        assert.equal(await el.getAttribute('role'), 'tab');
        assert.equal(await el.getAttribute('aria-selected'), String(tab === mode));
      }
      const other = mode === 'buy' ? 'sell' : 'buy';
      assert.equal(await list.locator('[data-do^="' + other + '-"]:visible').count(), 0);
    }
    async function enter(id) {
      await page.evaluate((id) => {
        s.area = id === 'moro' ? 'hill' : 'village';
        s.x = areas[s.area][3].find((pt) => pt[1] === id)[0];
        pointAction(id);
        render();
      }, id);
      assert.equal(await page.evaluate(() => s.node), 'shop' + id);
      await selected('buy');
    }
    async function fitsPhone(label) {
      for (const el of [shop, list]) {
        const fits = await el.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return (
            rect.width > 0 &&
            rect.left >= -1 &&
            rect.right <= innerWidth + 1 &&
            node.scrollWidth <= node.clientWidth + 1
          );
        });
        assert.ok(fits, 'Horizontal overflow in ' + label + ' ' + el);
      }
    }

    for (const id of ['new', 'start', 'choice-1', 'choice-0']) await page.locator(button(id)).click();
    await page.evaluate(() => {
      s.party = createGame(['warrior', 'mage', 'rogue', 'cleric'].map((hero) => ({ hero }))).party;
      s.gold = 12;
      s.bag = [item(1, 0)];
    });
    await enter('gran');
    assert.match(await price('buy-0'), /−12금/);
    await row('buy-0').click();
    assert.deepEqual(await balance(), [0, 2, 0]);
    assert.equal(await row('buy-0').isDisabled(), true);
    await click('selltab');
    await selected('sell');
    await click('lead-1');
    await selected('sell');
    assert.deepEqual(await balance(), [0, 2, 1]);
    assert.match(await price('sell-0'), /\+4금/);
    for (const [gold, count] of [
      [4, 1],
      [8, 0],
    ]) {
      await row('sell-0').click();
      assert.deepEqual(await balance(), [gold, count, 1]);
      assert.equal(await list.locator('[data-do^="sell-"]').count(), count);
      await selected('sell');
    }
    await click('buytab');
    await click('lead-0');
    await selected('buy');
    assert.deepEqual(await balance(), [8, 0, 0]);
    await click('selltab');
    await click('leave');
    await page.locator(button('interact')).click();
    await selected('buy');
    await shop.locator(button('buytab')).press('ArrowRight');
    await selected('sell');
    await shop.locator(button('selltab')).press('Home');
    await selected('buy');
    await click('leave');

    await page.setViewportSize({ width: 360, height: 760 });
    await page.evaluate(() => {
      s.gold = 120;
      s.bag.push(item(3, 4));
    });
    for (const id of ['gran', 'celin', 'inn', 'moro']) {
      await enter(id);
      await fitsPhone(id + ' buy');
      const before = await balance();
      await row(id === 'inn' ? 'buy-1' : 'buy-0').click();
      assert.equal((await balance())[0], before[0] - 12);
      await click('selltab');
      await selected('sell');
      await fitsPhone(id + ' sell');
      await click('leave');
    }
    // Long names and narrow screens must not push the prices out of the dialog.
    await page.evaluate(() => {
      s.party.forEach((hero) => (hero.nick = '하늘나무별빛'));
      s.bag = Array.from({ length: 22 }, (_, i) => item(i % 4, i % 5));
      s.gold = 1200;
    });
    await page.setViewportSize({ width: 320, height: 568 });
    await enter('moro');
    await fitsPhone('compact buy');
    await click('selltab');
    await fitsPhone('compact sell');
    const top = () => list.evaluate((node) => node.scrollTop);
    await row('sell-15').scrollIntoViewIfNeeded();
    const before = await top();
    assert.ok(before > 0);
    await row('sell-15').click();
    assert.equal(await top(), before);
    assert.match(await shop.locator('.receipt').innerText(), /판매 · \+4금/);
    await click('buytab');
    assert.equal(await top(), 0);
    await page.setViewportSize({ width: 696, height: 1024 });
    await fitsPhone('tablet');
    await click('leave');
    assert.deepEqual(errors, []);
    console.log('PASS shop tabs, prices, balances, empty bag, hero selection, re-entry and four mobile shops');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

// Chrome + playwright-core. Use an isolated profile and deterministic draws only inside the test.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: 'no-preference',
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.stack));
    page.setDefaultTimeout(8000);
    await page.goto(pathToFileURL(path.resolve(__dirname, '../public/index.html')).href);
    const button = (id) =>
      page
        .locator('[data-do="' + id + '"]')
        .filter({ visible: true })
        .last();
    const act = (id) => button(id).click();
    const until = (selector) => page.locator(selector).first().waitFor();
    const state = () => page.evaluate(() => s);
    const roll = async (key, ticket) => {
      await page.evaluate(
        ([key, ticket]) => {
          const random = Math.random;
          try {
            Math.random = () => ticket / 100;
            click('forge-' + key);
          } finally {
            Math.random = random;
          }
        },
        [key, ticket],
      );
    };
    for (const id of ['new', 'start', 'choice-1', 'choice-0']) await act(id);
    await page.evaluate(() => {
      s.x = 210;
      pointAction('gran');
      render();
    });
    await button('buytab').press('End');
    await until('.emptyForge');
    await act('buytab');
    await act('buy-0');
    await act('forgetab');
    assert.deepEqual(await page.locator('.forgeOdds b').allTextContents(), ['90%', '9%', '0%', '1%']);
    assert.ok(await button('forge-b0').isEnabled());
    await page.evaluate(() => {
      window.cues = [];
      const fx = sound.fx;
      sound.fx = (name, ...args) => {
        if (name.startsWith('forge')) cues.push(name);
        return fx(name, ...args);
      };
    });
    // Use a guaranteed draw at the point where the real button invokes the dispatcher.
    await page.evaluate(() => {
      const random = Math.random;
      document.querySelector('[data-do="forge-b0"]').addEventListener(
        'click',
        () => {
          Math.random = () => 0;
          setTimeout(() => (Math.random = random), 0);
        },
        { once: true },
      );
    });
    await act('forge-b0');
    await until('.cinema');
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      dispatch('forge-b0', 0);
      dispatch('leave', 0);
    });
    assert.equal((await state()).gold, 26);
    assert.equal(await page.locator('.finalGear').count(), 0);
    await until('.cinema.success.settled');
    assert.deepEqual(await page.evaluate(() => cues), ['forge1', 'forge2', 'forge3', 'forgeRise', 'forgeSuccess']);
    await act('forgeDone');
    assert.equal((await state()).bag[0].plus, 1);
    await act('leave');
    await act('bag');
    assert.equal(await page.locator('.packCell .forgePlus').innerText(), '+1');
    await act('equip-0-0');
    await until('.socket0 .forgePlus');
    await act('close');
    await act('interact');
    await act('forgetab');
    await page.evaluate(() => {
      reduced = true;
      s.gold = 100;
      s.bag = [item(3, 2)];
      render();
    });
    await act('pick-b0');
    await until('[data-do="forge-b0"]');
    await act('pick-e0');
    await roll('e0', 81);
    await until('.cinema.keep.settled');
    assert.equal((await state()).party[0].gear[0].plus, 1);
    await act('forgeDone');
    await roll('e0', 93);
    await until('.cinema.down.settled');
    assert.equal((await state()).party[0].gear[0].plus, 0);
    await act('forgeDone');
    await roll('e0', 99);
    const before = await state();
    assert.equal(before.party[0].gear[0], null);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await act('load');
    await until('.cinema.break.settled');
    assert.deepEqual(await state(), before);
    await act('forgeDone');
    await page.evaluate(() => {
      s.gold = 0;
      render();
    });
    assert.ok(await button('forge-b0').isDisabled());
    await page.evaluate(() => {
      s.gold = 100;
      s.bag[0].plus = 6;
      render();
    });
    assert.ok(await button('forge-b0').isDisabled());
    await until('.forgeMaster');
    await page.evaluate(() => {
      s.bag[0].plus = 5;
      render();
    });
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [700, 960],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      assert.ok(
        await page.evaluate(() => {
          const shop = $('.bazaar'),
            r = $('.forgeAction .strike').getBoundingClientRect();
          return (
            shop.scrollWidth <= shop.clientWidth + 1 &&
            r.right <= innerWidth &&
            r.bottom <= innerHeight &&
            $('.forgeOdds').clientHeight > 0
          );
        }),
        'forge overflow ' + width + ' x ' + height,
      );
    }
    await act('leave');
    await page.evaluate(() => {
      s.x = 300;
      pointAction('celin');
      render();
    });
    assert.equal(await page.locator('#forgetab').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS forge UI, hammer rhythm, four outcomes, save/resume, badges, cap and small screens');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

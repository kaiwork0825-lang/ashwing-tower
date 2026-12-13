// Verify both layouts, the illustrated pages and the migration boundary without touching real saves.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(4500);
    const origin = 'https://kaiwork0825-lang.github.io/ashwing-tower/';
    const oldKey = 'ashwing-tower-save-v3';
    const oldSave = JSON.stringify({ screen: 'game', party: [{ legacy: true }] });
    await page.route('**/*', (route) =>
      route.request().url() === origin
        ? route.fulfill({ path: path.join(__dirname, '../public/index.html'), contentType: 'text/html' })
        : route.abort(),
    );
    await page.addInitScript(
      ({ oldKey, oldSave }) => {
        if (!localStorage.getItem(oldKey)) localStorage.setItem(oldKey, oldSave);
      },
      { oldKey, oldSave },
    );
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.oldSave').evaluate((a) => a.href), origin + 'classic.html');
    const button = (id) => page.locator('[data-do="' + id + '"]').first();
    const act = (id) => button(id).click();
    assert.equal(await button('load').isDisabled(), true);
    async function bound(selector, type) {
      const el = page.locator(selector + '.tome');
      await el.waitFor({ state: 'visible' });
      await page.waitForFunction(
        ({ selector, type }) =>
          document.querySelector(selector)?.previousElementSibling?.dataset.key?.startsWith(type),
        { selector, type },
      );
      const fits = await el.evaluate((el) => {
        const leaf = el.previousElementSibling;
        const box = el.getBoundingClientRect(),
          frame = leaf.getBoundingClientRect();
        return (
          leaf.classList.contains('binding') &&
          Math.abs(box.width - frame.width) < 1 &&
          Math.abs(box.height - frame.height) < 1 &&
          box.left >= -1 &&
          box.right <= innerWidth + 1 &&
          box.top >= -1 &&
          box.bottom <= innerHeight + 1 &&
          el.scrollWidth <= el.clientWidth + 1
        );
      });
      assert.ok(fits, selector + ' off screen or misaligned with its illustrated frame');
    }
    await act('new');
    await bound('.partyFolio', 'spread');
    await act('select-mage');
    await act('start');
    await bound('.storyBook', 'spread');
    assert.ok(await page.locator('.etching').isVisible());
    await page.setViewportSize({ width: 375, height: 812 });
    await bound('.storyBook', 'leaf');
    await act('choice-1');
    await act('choice-0');
    await bound('.walking', 'leaf');
    await act('bag');
    await bound('.armory', 'leaf');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 768, height: 1024 });
    await bound('.walking', 'spread');
    assert.ok(
      await page
        .locator('.place b')
        .evaluate((e) => e.clientHeight < parseFloat(getComputedStyle(e).fontSize) * 2),
    );
    await act('map');
    await bound('.page-map', 'spread');
    assert.ok(await page.locator('#inkChart').isVisible());
    await page.keyboard.press('Escape');
    await act('journal');
    await bound('.page-journal', 'spread');
    await page.reload();
    await act('load');
    await bound('.walking', 'spread');
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), oldKey), oldSave);
    assert.deepEqual(errors, []);
    console.log('PASS gamebook: bindings at three viewport sizes, map, journal, equipment and separate saves');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

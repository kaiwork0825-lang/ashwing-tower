const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { PeerServer } = require('peer');
const { pathToFileURL } = require('node:url');
const index = pathToFileURL(path.resolve(__dirname, '../public/index.html')).href;
const port = 47853;
const srv = PeerServer({ host: '127.0.0.1', port, path: '/games' });
const browserErrors = [];
const launch = async () =>
  chromium.launch({ headless: true, channel: 'chrome', args: ['--disable-background-timer-throttling'] });
async function run(browser, remote) {
  let shared = await browser.newContext();
  const label = remote ? 'WEBRTC' : 'LOCAL';
  const mode = remote ? 'online' : 'local';
  const join = async (id, code, page) => {
    if (!page) {
      const ctx = remote ? await browser.newContext() : shared;
      page = await ctx.newPage();
      page.on('pageerror', (e) => {
        console.error(e);
        browserErrors.push(e.toString());
      });
      page.on('console', (m) => {
        if (m.type() === 'error') console.log('Console error', m.text());
        if (m.type() === 'log') console.log(label, id, m.text());
      });
      page.setDefaultTimeout(12000);
    }
    await page.goto(index);
    await page.evaluate(
      ({ id, code, remote, port }) => {
        const Native = window.Peer;
        window.Peer = remote
          ? class extends Native {
              constructor(id, opts) {
                super(id, {
                  host: '127.0.0.1',
                  port,
                  path: '/games',
                  secure: false,
                  debug: 0,
                  config: { iceServers: [] },
                });
              }
            }
          : null;
        window.trace = { actions: [], poses: [], states: [], rosters: [], status: [] };
        window.r = new Room({
          onAction: (s, v) => trace.actions.push([s, v]),
          onPose: (s, v) => trace.poses.push([s, v]),
          onState: (v) => trace.states.push(v),
          onRoster: (v) => trace.rosters.push(v),
          onStatus: (s, m) => {
            trace.status.push([s, m]);
            console.log(s, m);
          },
        });
        if (id > 0) r.join(code.toLowerCase(), '손님' + id + '<>', 'rogue');
        else r.host('방장123456789', 'mage');
      },
      { id, code, remote, port },
    );
    await page.waitForFunction((mode) => r.status === mode || r.status === 'error', mode);
    return page;
  };
  const host = await join(0);
  assert.equal(await host.evaluate(() => r.status), mode);
  const code = await host.evaluate(() => r.code);
  const a = await join(1, code);
  const b = await join(2, code);
  const c = await join(3, code);
  const d = await join(4, code);
  assert.equal(await d.evaluate(() => r.status), 'error');
  await host.waitForFunction(() => r.players.length === 4);
  assert.deepEqual(await host.evaluate(() => r.players.map((p) => [p.nick, p.hero, p.seat, p.connected])), [
    ['방장123456', 'mage', 0, true],
    ['손님1', 'rogue', 1, true],
    ['손님2', 'rogue', 2, true],
    ['손님3', 'rogue', 3, true],
  ]);
  await b.evaluate(() => r.leave());
  await c.waitForFunction(() => r.seat === 2);
  assert.equal(await c.evaluate(() => r.players.length), 3);
  await host.evaluate(() => {
    r.lock(true);
    r.publish({ long: '마녀의 오두막'.repeat(4096), x: { a: 1, b: 0 }, del: 1, list: [1, 2, 3] });
  });
  await c.waitForFunction(() => trace.states.length === 1);
  assert.equal(await c.evaluate(() => trace.states[0].long), '마녀의 오두막'.repeat(4096));
  await host.evaluate(() => r.publish({ long: '마녀의 오두막'.repeat(4096), x: { a: 1, b: 2 }, list: [1, 2, 3] }));
  await c.waitForFunction(() => trace.states.length === 2);
  assert.equal(await c.evaluate(() => trace.states.at(-1).del), undefined);
  assert.equal(await c.evaluate(() => trace.states.at(-1).x.b), 2);
  await c.evaluate(() => {
    r._rev = 0;
    trace.states.at(-1).list.push(4);
  });
  await host.evaluate(() => r.publish({ long: '마녀의 오두막'.repeat(4096), x: { a: 1, b: 3 }, list: [1, 2, 3] }));
  await c.waitForFunction(() => trace.states.length === 3);
  assert.equal(await c.evaluate(() => trace.states.at(-1).x.b), 3);
  assert.deepEqual(await c.evaluate(() => trace.states.at(-1).list), [1, 2, 3]);
  await c.evaluate(() => {
    r.act({ n: 'roll', value: 6 });
    r._seq = 0;
    r.act({ n: 'duplicate', value: 5 });
    r.act({ n: 'purchase', value: 1 });
    r.pose({ heat: 0.4 });
  });
  await a.waitForFunction(() => trace.poses.length > 0);
  assert.deepEqual(await a.evaluate(() => trace.poses), [[2, { heat: 0.4 }]]);
  assert.deepEqual(await host.evaluate(() => trace.poses), [[2, { heat: 0.4 }]]);
  assert.deepEqual(await host.evaluate(() => trace.actions), [
    [2, { n: 'roll', value: 6 }],
    [2, { n: 'purchase', value: 1 }],
  ]);
  await host.evaluate(() => r.pose([1, 2, 3, 4]));
  await c.waitForFunction(() => trace.poses.length > 0);
  assert.deepEqual(await c.evaluate(() => trace.poses), [[0, [1, 2, 3, 4]]]);
  await c.evaluate(() => r.leave());
  await host.waitForFunction(() => !r.players[2].connected);
  const rejected = await join(5, code);
  assert.equal(await rejected.evaluate(() => r.status), 'error');
  await join(3, code, c);
  await c.waitForFunction(() => trace.states.length === 1);
  assert.equal(await c.evaluate(() => r.seat), 2);
  assert.deepEqual(await c.evaluate(() => trace.states[0].x), { a: 1, b: 3 });
  await c.evaluate(() => r.act('test'));
  await host.waitForFunction(() => trace.actions.length === 3);
  await host.evaluate(() => r._lost(r._members[2].link));
  if (!remote)
    await c.evaluate(() => {
      r._server.last = 0;
      r._pulse();
    });
  await c.waitForFunction(() => trace.status.some((s) => s[0] === 'reconnecting') && r.connected);
  await host.waitForFunction(() => r.players[2].connected);
  await c.waitForFunction(() => trace.states.length === 2);
  await host.evaluate(() => r.leave());
  await a.waitForFunction(() => r.status === 'error');
  console.log(label, 'passed');
}
(async () => {
  let browser = await launch();
  try {
    await run(browser, false);
    await run(browser, true);
    assert.deepEqual(browserErrors, []);
  } finally {
    await browser.close();
  }
})().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);

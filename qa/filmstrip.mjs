/** For looking at movement: node qa/filmstrip.mjs "S4.3>S5.1" [frames]. Writes a contact sheet to qa-output/. */
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, output, pool } from './lib.mjs';

const args = process.argv.slice(2);
const count = Number(args.find((a) => /^\d+$/.test(a)) ?? 12);
const cues = args.filter((a) => a.includes('>'));
fs.mkdirSync(output, { recursive: true });
const browser = await launch();
await pool(cues, 4, async () => {
  const { page } = await open(browser, { viewport: { width: 960, height: 540 } });
  const sheet = await (await browser.newContext({ viewport: { width: 1440, height: 100 } })).newPage();
  return async (key) => {
    const [a, b] = key.split('>');
    const total = await page.evaluate(([x, y]) => {
      window.sweetu.stage.settle(x);
      window.__tl = window.sweetu.controller.build(x, y);
      return window.__tl.duration();
    }, [a, b]);
    const shots = [];
    for (let i = 0; i < count; i++) {
      const t = (total * (i + 0.5)) / count;
      await page.evaluate((time) => { window.__tl.time(time); }, t);
      shots.push([t, (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')]);
    }
    await page.evaluate(() => { window.__tl.kill(); });
    await sheet.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font:12px sans-serif;color:#fff">${shots
      .map(([t, d]) => `<div><img style="width:100%;display:block" src="data:image/jpeg;base64,${d}">${key} ${t.toFixed(2)}s</div>`).join('')}`);
    await sheet.screenshot({ path: path.join(output, `film-${key.replace('>', '-to-')}.jpg`), type: 'jpeg', quality: 82, fullPage: true });
  };
});
await browser.close();

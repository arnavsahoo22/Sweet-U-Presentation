/**
 * Every animation must end exactly on the next approved state, return exactly to the
 * previous one in reverse, and pass through the approved transition frames.
 */
import { difference, launch, open, pool, report, shard, shoot, stops } from './lib.mjs';

const cues = shard(stops.slice(1).map((b, i) => [stops[i], b]));
const passing = { 'S4.3>S5.1': ['T4.1', 'T4.2'], 'S5.2>S6.1': ['T5.1'] };
/** Images in motion round their edges differently from resting ones; that is a hairline, never a solid area. */
const TOLERANCE = { share: 0.002, solid: 40 };
/** Waypoints are passed at speed with images half a pixel off the grid. */
const PASSING = { share: 0.004, solid: 500 };

const browser = await launch();
const failures = [];
const problems = [];
await pool(cues, 1, async () => {
  const { page, problems: found } = await open(browser);
  problems.push(found);
  const seen = new Map(); // the end of one cue is the start of the next
  const settled = async (id) => {
    if (!seen.has(id)) {
      await page.evaluate((s) => window.sweetu.stage.settle(s), id);
      seen.set(id, await shoot(page));
    }
    return seen.get(id);
  };
  const check = (name, actual, wanted, limit = TOLERANCE) => {
    const { share, solid } = difference(actual, wanted, name.replace('>', '-to-'));
    if (share > limit.share || solid > limit.solid) failures.push(`${name}: ${(share * 100).toFixed(3)}% of pixels differ, ${solid} solid`);
  };
  return async ([a, b]) => {
    const key = `${a}>${b}`;
    const start = await settled(a);
    const end = await settled(b);
    const frames = {};
    for (const w of passing[key] ?? []) frames[w] = await settled(w);

    await page.evaluate(([from, to]) => {
      window.sweetu.stage.settle(from);
      window.__tl = window.sweetu.controller.build(from, to);
      window.__tl.time(0.0001);
    }, [a, b]);
    check(`${key} start`, await shoot(page), start);
    for (const w of passing[key] ?? []) {
      await page.evaluate((label) => { window.__tl.time(window.__tl.labels[label]); }, w);
      check(`${key} through ${w}`, await shoot(page), frames[w], PASSING);
    }
    await page.evaluate(() => { window.__tl.progress(1); });
    check(`${key} end`, await shoot(page), end);
    await page.evaluate(() => { window.__tl.progress(0.5).progress(0); });
    check(`${key} rewound`, await shoot(page), start);
    await page.evaluate(() => { window.__tl.kill(); });
  };
});
await browser.close();
const ok = report('animations start, end and rewind on approved states', failures.sort(), cues.length);
const clean = report('no animation errors', problems.flat(), 1);
process.exit(ok && clean ? 0 : 1);

/** Every settled state must look exactly like its approved handoff frame, in the same browser. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { difference, handoff, launch, manifest, open, pool, report, shard, shoot } from './lib.mjs';

/** Image edges can be resampled a hair differently between two paints. The smallest dot on any slide is 100 solid pixels. */
const TOLERANCE = { share: 0.0005, solid: 8 };

const browser = await launch();
const failures = [];
const problems = [];
const frames = shard(manifest.frames);
await pool(frames, 2, async () => {
  const app = await open(browser);
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const frame = await context.newPage();
  problems.push(app.problems);
  return async (f) => {
    await frame.goto(pathToFileURL(path.join(handoff, f.html)).href);
    await frame.evaluate(() => document.fonts.ready);
    await app.page.evaluate((id) => window.sweetu.stage.settle(id), f.id);
    const [approved, actual] = await Promise.all([shoot(frame), shoot(app.page)]);
    const { share, solid } = difference(actual, approved, `fidelity-${f.id}`);
    if (share > TOLERANCE.share || solid > TOLERANCE.solid) failures.push(`${f.id} ${f.name}: ${(share * 100).toFixed(4)}% of pixels differ, ${solid} solid`);
  };
});
await browser.close();
const ok = report('settled states match the approved frames', failures, frames.length);
const clean = report('no errors or network requests', problems.flat(), 1);
process.exit(ok && clean ? 0 : 1);

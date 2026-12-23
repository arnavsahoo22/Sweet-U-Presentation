/** Shared helpers for the visual and control tests. They run the portable build straight from disk, offline. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export const root = path.resolve(import.meta.dirname, '..');
export const handoff = path.join(root, 'design-reference/SweetU_Handoff');
export const output = path.join(root, 'qa-output');
export const manifest = JSON.parse(fs.readFileSync(path.join(handoff, 'manifest.json'), 'utf8'));
export const waypoints = ['T4.1', 'T4.2', 'T5.1'];
export const stops = manifest.frames.map((f) => f.id).filter((id) => !waypoints.includes(id));

export async function launch(options = {}) {
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel, ...options }); } catch { /* try the next browser */ }
  }
  throw new Error('These tests need Chrome or Edge.');
}

/** Opens the build from disk with the network cut off. */
export async function open(browser, { viewport = { width: 1920, height: 1080 }, dir = path.join(root, 'dist'), hash = '' } = {}) {
  const context = await browser.newContext({ viewport, offline: true });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) problems.push(`network request: ${r.url()}`); });
  page.on('console', (m) => {
    // The placeholder is the expected result of a recording that has not been supplied.
    if (['error', 'warning'].includes(m.type()) && !/ERR_FILE_NOT_FOUND/.test(m.text())) problems.push(m.text());
  });
  page.on('requestfailed', (r) => { if (!/\.mp4$/.test(r.url())) problems.push(`missing file: ${r.url()}`); });
  await page.goto(pathToFileURL(path.join(dir, 'index.html')).href + hash);
  await page.waitForFunction(() => window.sweetu?.ready);
  return { page, problems, context };
}

/** Lossless screenshot, encoded for speed. */
export async function shoot(page) {
  const session = (page.__session ??= await page.context().newCDPSession(page));
  // Two frames, so that the last change has certainly been painted.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const { data } = await session.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  return Buffer.from(data, 'base64');
}

/** The part of a list this process is responsible for ("--shard 2/3"). Neighbors stay together. */
export function shard(items) {
  const [i, n] = (process.argv[process.argv.indexOf('--shard') + 1] ?? '').split('/').map(Number);
  if (!n) return items;
  return items.slice(Math.floor(((i - 1) * items.length) / n), Math.floor((i * items.length) / n));
}

/**
 * Compares two screenshots. `share` is the part of all pixels that differ visibly. `solid`
 * counts differing pixels surrounded by differing pixels: a hairline rounding difference
 * along an edge has none, while even the smallest missing or misplaced dot has many.
 */
export function difference(a, b, name, threshold = 0.1) {
  if (a.equals(b)) return { share: 0, solid: 0 };
  const [x, y] = [a, b].map((buffer) => PNG.sync.read(buffer));
  const { width, height } = x;
  if (width !== y.width || height !== y.height) return { share: 1, solid: width * height };
  if (x.data.equals(y.data)) return { share: 0, solid: 0 };
  const diff = new PNG({ width, height });
  const count = pixelmatch(x.data, y.data, diff.data, width, height, { threshold, diffMask: true });
  const differs = (i) => diff.data[i * 4 + 3] !== 0;
  let solid = 0;
  for (let row = 1; row < height - 1; row++) {
    for (let i = row * width + 1; i < (row + 1) * width - 1; i++) {
      if (differs(i) && differs(i - 1) && differs(i + 1) && differs(i - width) && differs(i + width)
        && differs(i - width - 1) && differs(i - width + 1) && differs(i + width - 1) && differs(i + width + 1)) solid++;
    }
  }
  if (count && name) {
    fs.mkdirSync(output, { recursive: true });
    fs.writeFileSync(path.join(output, `${name}.diff.png`), PNG.sync.write(diff));
    fs.writeFileSync(path.join(output, `${name}.actual.png`), a);
  }
  return { share: count / (width * height), solid };
}

/** Runs jobs on several pages at once. */
export async function pool(items, size, makeWorker) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    const work = await makeWorker();
    while (queue.length) await work(queue.shift());
  }));
}

export function report(title, failures, checked) {
  console.log(failures.length ? `FAIL ${title}: ${failures.length} of ${checked}\n${failures.map((f) => `  ${f}`).join('\n')}` : `PASS ${title}: ${checked} checked`);
  return failures.length === 0;
}

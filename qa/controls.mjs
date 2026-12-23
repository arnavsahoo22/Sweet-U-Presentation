/** Navigation, recordings, presenter tools, screen sizes and recovery, using real key events on the portable build. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, output, report, root, stops } from './lib.mjs';

const browser = await launch();
const failures = [];
let checked = 0;
const expect = (name, ok, detail = '') => { checked++; if (!ok) failures.push(`${name}${detail === '' ? '' : `: ${detail}`}`); };

const state = (page) => page.evaluate(() => window.sweetu.controller.state.id);
const idle = (page) => page.waitForFunction(() => !window.sweetu.controller.animating, null, { polling: 20 });
/**
 * The complete stage markup. Chrome writes style="" instead of nothing when a style is
 * removed before anything read it; both mean "no inline style", so they count as equal.
 */
const markup = (page) => page.evaluate(() => document.getElementById('stage').innerHTML.replaceAll(' style=""', ''));
const settledMarkup = (page, id) => page.evaluate((s) => {
  window.sweetu.stage.settle(s);
  return document.getElementById('stage').innerHTML.replaceAll(' style=""', '');
}, id);

/** Where two pieces of markup first differ, for a readable failure. */
function difference(actual, wanted) {
  let at = 0;
  while (at < actual.length && actual[at] === wanted[at]) at++;
  const from = Math.max(0, at - 160);
  return `not restored exactly\n    is     …${actual.slice(from, at + 120)}\n    wanted …${wanted.slice(from, at + 120)}`;
}

/** A copy of the build with other settings and, when asked, short synthetic recordings. */
function variant(name, settings, { videos = false } = {}) {
  const dir = path.join(output, `build-${name}`);
  for (const sub of ['', 'assets/images', 'assets/videos']) {
    fs.mkdirSync(path.join(dir, sub), { recursive: true });
    for (const entry of fs.readdirSync(path.join(root, 'dist', sub), { withFileTypes: true })) {
      if (!entry.isFile() || /\.mp4$/.test(entry.name)) continue;
      const target = path.join(dir, sub, entry.name);
      if (fs.existsSync(target)) fs.chmodSync(target, 0o666);
      fs.copyFileSync(path.join(root, 'dist', sub, entry.name), target);
    }
  }
  fs.writeFileSync(path.join(dir, 'presentation.config.js'), `window.SWEETU_CONFIG = ${JSON.stringify(settings)};`);
  if (videos) {
    for (const [file, seconds] of [['customer', 2], ['business', 5]]) {
      const target = path.join(dir, 'assets/videos', `${file}.mp4`);
      if (!fs.existsSync(target)) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc=size=1280x720:rate=30:duration=${seconds}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', target]);
      }
    }
  }
  return dir;
}

const suites = {
  async 'every state, forward and back'() {
    const dir = variant('fast', { motion: { scale: 0.12 }, media: { businessOpeningPlaceholderSeconds: 0.1 } });
    const { page, problems } = await open(browser, { dir });
    const route = stops.filter((s) => s !== 'S6.1');
    for (const id of route) {
      await page.waitForFunction((s) => window.sweetu.controller.state.id === s && !window.sweetu.controller.animating, id, { polling: 20, timeout: 5000 });
      const actual = await markup(page);
      const wanted = await settledMarkup(page, id);
      expect(`forward ${id}`, actual === wanted, difference(actual, wanted));
      await page.waitForTimeout(210);
      await page.keyboard.press('ArrowRight');
    }
    expect('stays on the last state', await state(page) === 'S12.2');
    for (const id of [...route].reverse()) {
      await page.waitForFunction((s) => window.sweetu.controller.state.id === s && !window.sweetu.controller.animating, id, { polling: 20, timeout: 5000 });
      const actual = await markup(page);
      const wanted = await settledMarkup(page, id);
      expect(`back ${id}`, actual === wanted, difference(actual, wanted));
      await page.waitForTimeout(210);
      await page.keyboard.press('ArrowLeft');
    }
    expect('stays on the first state', await state(page) === 'S1.1');
    expect('no errors while navigating', problems.length === 0, problems.join('; '));
  },

  async 'rapid and accidental input'() {
    const { page, problems } = await open(browser);
    const at = async (id) => { await page.evaluate((s) => window.sweetu.controller.goTo(s), id); await page.waitForTimeout(220); };
    const press = async (key, wait) => { await page.keyboard.press(key); await page.waitForTimeout(wait); };

    await at('S8.1');
    for (let i = 0; i < 4; i++) await press('PageDown', 230);
    await idle(page);
    expect('four quick presses move four states', await state(page) === 'S8.5', await state(page));

    await at('S8.1');
    await press('ArrowRight', 40);
    await press('ArrowRight', 0);
    await idle(page);
    expect('a bouncing button counts once', await state(page) === 'S8.2', await state(page));

    await at('S8.1');
    await page.keyboard.down('ArrowRight');
    for (let i = 0; i < 25; i++) await page.keyboard.down('ArrowRight');
    await page.keyboard.up('ArrowRight');
    await idle(page);
    expect('holding a key counts once', await state(page) === 'S8.2', await state(page));

    await at('S7.4');
    await press('ArrowRight', 500);
    await press('ArrowRight', 0);
    await idle(page);
    expect('a signature movement is completed, not skipped', await state(page) === 'S8.1', await state(page));

    await at('S5.2');
    await press('ArrowRight', 900);
    await press('ArrowLeft', 0);
    await idle(page);
    expect('Back during a movement returns to its start', await state(page) === 'S5.2', await state(page));

    // Hammer it, then compare with a clean render of wherever it ended up.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    await at('S3.1');
    for (let i = 0; i < 70; i++) await press(random() < 0.68 ? 'ArrowRight' : 'ArrowLeft', 15 + random() * 260);
    await page.waitForTimeout(300);
    await idle(page);
    const id = await page.evaluate(() => { // let slide 6 finish passing by
      const c = window.sweetu.controller; if (c.state.id === 'S6.1') c.goTo('S6.2'); return c.state.id;
    });
    const actual = await markup(page);
    expect('hammering leaves a clean state', actual === await settledMarkup(page, id), id);
    expect('exactly one slide is visible', await page.evaluate(() => document.querySelectorAll('.layer:not([hidden])').length) === 1);
    expect('no errors under rapid input', problems.length === 0, problems.join('; '));
  },

  async 'keys, tools and recovery'() {
    const { page, problems } = await open(browser);
    const press = async (key) => { await page.waitForTimeout(210); await page.keyboard.press(key); await idle(page); };
    await press('Space');
    expect('Space advances', await state(page) === 'S1.2');
    await press('PageUp');
    expect('Page Up goes back', await state(page) === 'S1.1');
    await press('End');
    expect('End goes to the ending', await state(page) === 'S12.2');
    await press('Home');
    expect('Home returns to the opening', await state(page) === 'S1.1');
    for (const [from, mid] of [['S9.2', false], ['S4.3', true]]) {
      await page.evaluate((s) => window.sweetu.controller.goTo(s), from);
      await page.waitForTimeout(220);
      if (mid) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(300);
        expect('a transition is running when R is pressed', await page.evaluate(() => window.sweetu.controller.animating));
      }
      await page.keyboard.press('r');
      expect(`R restarts from ${from}${mid ? ' mid-animation' : ''}`,
        await state(page) === 'S1.1' && !(await page.evaluate(() => window.sweetu.controller.animating)));
    }

    const visible = (selector) => page.evaluate((s) => !document.querySelector(s).hidden, selector);
    expect('tools are hidden at first', !(await visible('#navigator')) && !(await visible('#rehearsal')));
    await press('g');
    expect('G opens the overview', await visible('#navigator'));
    const listed = await page.evaluate(() => [...document.querySelectorAll('#navigator button')].map((b) => b.dataset.state));
    expect('the overview lists every state', JSON.stringify(listed) === JSON.stringify(stops));
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await idle(page);
    expect('the overview jumps to the chosen state', await state(page) === 'S3.2' && !(await visible('#navigator')), await state(page));
    await press('g');
    await page.keyboard.press('Escape');
    expect('Escape closes the overview without moving', !(await visible('#navigator')) && await state(page) === 'S3.2');

    await press('t');
    const bar = await page.evaluate(() => {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const panel = document.getElementById('rehearsal').getBoundingClientRect();
      return { clear: stage.bottom <= panel.top + 1, ratio: stage.width / stage.height, text: document.getElementById('rehearsal').innerText };
    });
    expect('rehearsal sits below the slide', bar.clear && Math.abs(bar.ratio - 16 / 9) < 0.001);
    expect('rehearsal shows state, cue and target', /S3\.2/.test(bar.text) && /S3\.3/.test(bar.text) && /6:45/.test(bar.text), bar.text);
    await press('t');
    expect('T hides rehearsal again', !(await visible('#rehearsal')));

    await press('f');
    await page.waitForTimeout(150);
    expect('F enters fullscreen', await page.evaluate(() => !!document.fullscreenElement));
    await press('f');
    await page.waitForTimeout(150);
    expect('F leaves fullscreen', await page.evaluate(() => !document.fullscreenElement));

    await page.mouse.move(300, 300);
    expect('the pointer shows while moving', !(await page.evaluate(() => document.body.classList.contains('cursor-hidden'))));
    await page.waitForTimeout(1700);
    expect('the pointer hides when idle', await page.evaluate(() => document.body.classList.contains('cursor-hidden')));

    await page.reload();
    await page.waitForFunction(() => window.sweetu?.ready);
    expect('a reload resumes the same state', await state(page) === 'S3.2', await state(page));
    expect('no errors in the tools', problems.length === 0, problems.join('; '));
  },

  async 'without recordings'() {
    const { page, problems } = await open(browser, { hash: '#S5.1' });
    expect('the placeholder is shown', await page.evaluate(() => {
      const label = document.querySelector('[data-slide="5"] [data-id="customer-video-label"]');
      return getComputedStyle(label).visibility === 'visible' && !document.querySelector('.recording');
    }));
    for (const key of ['p', 'v']) await page.keyboard.press(key);
    await idle(page);
    expect('P and R are harmless', await state(page) === 'S5.1');
    await page.evaluate(() => window.sweetu.controller.goTo('S6.1'));
    await page.waitForFunction(() => window.sweetu.controller.state.id === 'S6.2', null, { timeout: 6000 });
    expect('S6.1 flows into S6.2 by itself', true);
    expect('no errors without recordings', problems.length === 0, problems.join('; '));
  },

  async 'with recordings'() {
    const dir = variant('video', { media: { businessOpeningSeconds: 1 }, motion: { cues: { 'S5.2>S6.1': 1.2 } } }, { videos: true });
    const { page, problems } = await open(browser, { dir, hash: '#S4.3' });
    const video = (slide) => page.evaluate((s) => {
      const v = document.querySelector(`[data-slide="${s}"] video`);
      if (!v) return null;
      const box = v.getBoundingClientRect();
      return { time: v.currentTime, length: v.duration, paused: v.paused, ended: v.ended, muted: v.muted, controls: v.controls, box: [box.x, box.y, box.width, box.height].map((n) => Math.round(n * 2) / 2) };
    }, slide);
    const atEnd = (v) => v.ended || (v.paused && v.length - v.time < 0.1);
    const until = (id, timeout = 6000) => page.waitForFunction((s) => window.sweetu.controller.state.id === s && !window.sweetu.controller.animating, id, { timeout, polling: 20 });
    const press = async (key) => { await page.waitForTimeout(210); await page.keyboard.press(key); };

    await press('ArrowRight');
    await until('S5.1');
    await page.waitForTimeout(400);
    let v = await video(5);
    expect('the recording plays on arrival, muted and without controls', !v.paused && v.time > 0 && v.muted && !v.controls);
    expect('it fills the approved region', JSON.stringify(v.box) === JSON.stringify([178.5, 148, 1563, 879.5]), v.box.join(','));
    expect('the placeholder is gone', await page.evaluate(() => getComputedStyle(document.querySelector('[data-slide="5"] [data-id="customer-video-label"]')).visibility === 'hidden'));
    await press('p');
    await page.waitForTimeout(80);
    const paused = await video(5);
    await page.waitForTimeout(250);
    expect('P pauses', paused.paused && (await video(5)).time === paused.time);
    await press('p');
    await until('S5.2');
    await page.waitForTimeout(900);
    v = await video(5);
    expect('it holds its last frame and waits for the presenter', atEnd(v) && await state(page) === 'S5.2');
    await press('v');
    await until('S5.1');
    await page.waitForTimeout(300);
    v = await video(5);
    expect('V replays from the start', !v.paused && v.time < 1.2, v.time);
    await press('ArrowRight');
    await page.waitForTimeout(200);
    expect('Next while playing goes to the last frame only', await state(page) === 'S5.2' && atEnd(await video(5)), await state(page));

    await press('ArrowRight');
    await until('S6.1');
    await until('S6.2');
    v = await video(6);
    expect('the business recording plays on through S6.2', !v.paused && v.time > 0.8, v.time);
    expect('the customer recording has stopped', (await video(5)).paused);
    await page.waitForFunction(() => document.querySelector('[data-slide="6"] video').ended, null, { timeout: 8000 });
    await page.waitForTimeout(300);
    expect('the business recording holds its last frame', await state(page) === 'S6.2');
    await press('ArrowLeft');
    await until('S5.2');
    expect('Back returns to the finished order', atEnd(await video(5)));
    await page.evaluate(() => window.sweetu.controller.goTo('S6.2'));
    await press('ArrowRight');
    await until('S7.1');
    expect('nothing keeps playing behind the slides', (await video(6))?.paused !== false && (await video(5))?.paused !== false);
    await press('Home');
    await page.evaluate(() => window.sweetu.controller.goTo('S5.1'));
    await page.waitForTimeout(250);
    expect('after a restart the recording starts over', (await video(5)).time < 0.8);
    expect('no errors with recordings', problems.length === 0, problems.join('; '));
  },

  async 'screen sizes'() {
    for (const [width, height] of [[1280, 720], [1366, 768], [1280, 800], [1024, 768], [2560, 1080], [2560, 1440]]) {
      const { page, context } = await open(browser, { viewport: { width, height } });
      const fit = await page.evaluate(() => {
        const r = document.getElementById('stage').getBoundingClientRect();
        const e = document.documentElement;
        return { ...r.toJSON(), scroll: e.scrollWidth > innerWidth || e.scrollHeight > innerHeight };
      });
      const centered = Math.abs(fit.left - (width - fit.right)) <= 1.5 && Math.abs(fit.top - (height - fit.bottom)) <= 1.5;
      const fills = Math.abs(fit.width - width) < 1 || Math.abs(fit.height - height) < 1;
      expect(`${width}x${height} fits, centered, without scrollbars`,
        fit.left >= -0.5 && fit.top >= -0.5 && centered && fills && !fit.scroll && Math.abs(fit.width / fit.height - 16 / 9) < 0.001, JSON.stringify(fit));
      await context.close();
    }
  },
};

const started = Date.now();
await Promise.all(Object.entries(suites).map(async ([name, run]) => {
  try { await run(); } catch (error) { checked++; failures.push(`${name}: ${String(error).split('\n')[0]}`); }
}));
await browser.close();
const ok = report(`controls, recordings, tools and screens (${Math.round((Date.now() - started) / 1000)}s)`, failures, checked);
process.exit(ok ? 0 : 1);

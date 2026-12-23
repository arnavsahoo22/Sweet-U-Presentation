/**
 * Lists everything that still stands between the current files and competing.
 * Run with `npm run preflight`. It only reads; it never changes anything.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

/** Loads a settings file without needing a build. */
async function load(file) {
  const { outputFiles } = await esbuild.build({ entryPoints: [path.join(root, file)], bundle: true, format: 'esm', write: false });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
}

const { config } = await load('src/config/index.ts');
const todo = [];
const done = [];
const check = (ok, good, bad) => (ok ? done.push(good) : todo.push(bad));

// 1. Facts only the team can confirm.
const { validation, checks } = config.evidence;
const results = [validation.case1, validation.case2, validation.case3];
check(validation.confirmed, 'Validation results confirmed',
  `Validation results: check that the real tests gave ${results.map((r) => `"${r.actual}" (${r.name})`).join(', ')}`);
for (const { confirmed, text } of checks) check(confirmed, text, text);

// 2. Recordings, in the finished build.
function describe(file) {
  const head = Buffer.alloc(12);
  const handle = fs.openSync(file, 'r');
  fs.readSync(handle, head, 0, 12, 0);
  fs.closeSync(handle);
  if (/\.(mp4|m4v)$/i.test(file) && head.toString('latin1', 4, 8) !== 'ftyp') return { error: 'is not a valid MP4 file' };
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
      'stream=codec_name,width,height:format=duration', '-of', 'json', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const { streams: [video], format } = JSON.parse(out);
    if (!video) return { error: 'has no picture' };
    if (/\.(mp4|m4v)$/i.test(file) && video.codec_name !== 'h264') return { error: `uses ${video.codec_name}; save it as H.264 so every laptop can play it` };
    return { text: `${video.width} x ${video.height}, ${Math.round(format.duration)} s` };
  } catch (error) {
    if (error.code === 'ENOENT') return { text: 'play it once to be sure' }; // ffprobe is optional
    return { error: 'cannot be read as a video' };
  }
}
for (const name of ['customer', 'business']) {
  const { src } = config.media[name];
  const source = path.join(root, src);
  const built = path.join(dist, src);
  if (!fs.existsSync(built)) {
    todo.push(fs.existsSync(source)
      ? `The ${name} recording is in assets/videos but not in dist: run "npm run build"`
      : `The ${name} recording is missing: add ${src}, then run "npm run build"`);
    continue;
  }
  const { error, text } = describe(built);
  check(!error, `The ${name} recording is in place (${text})`, `The ${name} recording ${error}`);
}

// 3. The finished build itself.
const newest = (dir) => Math.max(...fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => fs.statSync(path.join(e.parentPath, e.name)).mtimeMs));
if (!fs.existsSync(path.join(dist, 'app.js'))) todo.push('There is no finished build: run "npm run build"');
else {
  // A fresh clone gives every file about the same time, hence the minute of slack.
  const current = newest(path.join(root, 'src')) <= fs.statSync(path.join(dist, 'app.js')).mtimeMs + 60_000;
  check(current, 'The finished build is up to date', 'The source changed after the last build: run "npm run build"');
}

console.log(`\nReady (${done.length})`);
for (const line of done) console.log(`  [x] ${line}`);
console.log(`\nStill to do before competing (${todo.length})`);
for (const line of todo) console.log(`  [ ] ${line}`);
console.log(todo.length ? '\nConfirmations are recorded in src/config/evidence.ts.\n' : '\nEverything is confirmed.\n');
process.exit(todo.length ? 1 : 0);

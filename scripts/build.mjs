/**
 * Builds the presentation with esbuild.
 *   node scripts/build.mjs         portable build in dist/
 *   node scripts/build.mjs --dev   local server that rebuilds and reloads on save
 */
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const dev = process.argv.includes('--dev');
const out = path.join(root, dev ? '.dev' : 'dist');
const videos = path.join(root, 'assets/videos');

fs.mkdirSync(out, { recursive: true });

const options = {
  absWorkingDir: root,
  entryPoints: { app: 'src/main.ts' },
  outdir: out,
  bundle: true,
  // A classic script, because browsers block module scripts on pages opened from disk.
  format: 'iife',
  target: ['chrome110', 'edge110', 'firefox115', 'safari16'],
  minify: !dev,
  sourcemap: dev ? 'inline' : false,
  legalComments: 'eof',
  // Fonts are embedded in the stylesheet, because browsers may block font files on pages opened from disk.
  loader: { '.html': 'text', '.woff2': 'dataurl' },
  banner: dev ? { js: "new EventSource('/esbuild').addEventListener('change', () => location.reload());" } : {},
  logLevel: 'info',
};

/** Copies one folder, file by file, leaving files that are already up to date alone. */
function copyFolder(from, to, keep = () => true) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (!entry.isFile() || !keep(entry.name)) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    const now = fs.statSync(source);
    const before = fs.statSync(target, { throwIfNoEntry: false });
    if (before?.size === now.size && before.mtimeMs >= now.mtimeMs) continue;
    // A read-only file (some ZIP tools set that) would otherwise block the next build.
    if (before) fs.chmodSync(target, 0o666);
    fs.copyFileSync(source, target);
    fs.chmodSync(target, 0o666);
  }
}

function copyStatic() {
  copyFolder(path.join(root, 'public'), out);
  copyFolder(path.join(root, 'assets/images'), path.join(out, 'assets/images'));
  copyFolder(videos, path.join(out, 'assets/videos'), (name) => /\.(mp4|m4v|webm|txt)$/i.test(name));
  copyFolder(path.join(root, 'assets/fonts'), path.join(out, 'licenses'), (name) => name.endsWith('.txt'));
}

copyStatic();
if (dev) {
  const context = await esbuild.context(options);
  await context.watch();
  const { port } = await context.serve({ servedir: out, port: 5173, host: '127.0.0.1' });
  console.log(`\nPresentation running at http://localhost:${port}\nPress Ctrl+C to stop.\n`);
} else {
  await esbuild.build(options);
  console.log('\nPortable presentation ready in dist/. Copy that whole folder to the competition laptop.\n');
}

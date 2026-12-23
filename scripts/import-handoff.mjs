/**
 * One-time importer: turns the 44 handoff frames into the 12 editable slide files.
 *
 * Already run. Kept so the origin of src/slides is reproducible. It refuses to
 * overwrite existing slide files unless called with --force, because those files
 * are now the place where content is edited.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const handoff = path.join(root, 'design-reference/SweetU_Handoff');
const manifest = JSON.parse(fs.readFileSync(path.join(handoff, 'manifest.json'), 'utf8'));
const force = process.argv.includes('--force');

/** Handoff colors that carry a design meaning become theme variables (src/styles/theme.css). */
const TOKENS = {
  '#FAF7F2': 'ivory', '#5A2541': 'plum', '#78506F': 'customer', '#BD8FAF': 'customer-line',
  '#EADDE8': 'customer-tint', '#C79A63': 'business', '#85592A': 'business-text',
  '#2B2230': 'charcoal', '#231B28': 'charcoal-header', '#6B5670': 'charcoal-border',
  '#4B3E52': 'charcoal-line', '#A8443F': 'rejected', '#EFA39A': 'rejected-on-dark',
  '#3E7653': 'accepted', '#FFFEFC': 'surface', '#6B5A66': 'text-muted',
};

function tokenise(html) {
  return html
    // SVG presentation attributes cannot read CSS variables; inline styles can.
    .replace(/ fill="(#[0-9A-Fa-f]{6})"/g, ' style="fill: $1"')
    .replace(/#[0-9A-Fa-f]{6}(?![0-9A-Fa-f])/g, (hex) => {
      const token = TOKENS[hex.toUpperCase()];
      return token ? `var(--${token})` : hex;
    })
    .replace(/'Playfair Display', Georgia, serif/g, 'var(--font-display)')
    .replace(/'JetBrains Mono', 'Tree Glyphs', Menlo, Consolas, monospace/g, 'var(--font-tree)')
    .replace(/'JetBrains Mono', Menlo, Consolas, monospace/g, 'var(--font-code)')
    .replace(/Montserrat, 'Helvetica Neue', Arial, sans-serif/g, 'var(--font-body)');
}

/** The three "actual" results await team confirmation, so they come from src/config/evidence.ts. */
function bindEvidence(id, frame, html) {
  const row = /^report-(\d)-actual$/.exec(id);
  if (row) return html.replace(/<\/svg>(Rejected|Accepted)/, `</svg>{{validation.case${row[1]}.actual}}`);
  if (id === 'output-card') {
    const n = { 'S9.2': 1, 'S9.3': 2, 'S9.4': 3 }[frame];
    return html.replace(/>(Rejected|Accepted)</, `>{{validation.case${n}.actual}}<`);
  }
  return html;
}

function readFrame(frame) {
  const html = fs.readFileSync(path.join(handoff, frame.html), 'utf8');
  const start = html.indexOf('>\n', html.indexOf('<main')) + 2;
  const body = html.slice(start, html.lastIndexOf('</main>'));
  const parts = body.split(/\n(?=<\w+ id="[^"]+")/).map((p) => p.trim());
  if (parts.length !== frame.elements.length) throw new Error(`${frame.id}: element count mismatch`);
  return parts.map((raw, i) => {
    const id = /id="([^"]+)"/.exec(raw)[1];
    if (id !== frame.elements[i].id) throw new Error(`${frame.id}: expected ${frame.elements[i].id}, got ${id}`);
    let html = raw
      .replace(` id="${id}"`, '')
      .replace(/ id="/g, ' data-part="')
      .replace(/\.\.\/assets\//g, 'assets/images/')
      .replace(/<img /g, '<img decoding="sync" ')
      .replace(/<button /g, '<button tabindex="-1" ');
    html = bindEvidence(id, frame.id, tokenise(html));
    return { id, html };
  });
}

/** One paint order per slide that agrees with every frame of that slide. */
function mergeOrder(frames) {
  const next = new Map();
  const ids = [];
  for (const { elements } of frames) {
    elements.forEach(({ id }, i) => {
      if (!next.has(id)) { next.set(id, new Set()); ids.push(id); }
      if (i) next.get(elements[i - 1].id).add(id);
    });
  }
  const waiting = new Map(ids.map((id) => [id, 0]));
  for (const targets of next.values()) for (const t of targets) waiting.set(t, waiting.get(t) + 1);
  const order = [];
  while (waiting.size) {
    // When frames disagree (only for elements that never overlap) the first seen wins.
    const free = ids.find((id) => waiting.get(id) === 0) ?? ids.find((id) => waiting.has(id));
    waiting.delete(free);
    order.push(free);
    for (const t of next.get(free)) if (waiting.has(t)) waiting.set(t, waiting.get(t) - 1);
  }
  return order;
}

const slides = Map.groupBy(manifest.frames, (f) => f.slide);
for (const [number, frames] of slides) {
  const read = frames.map((f) => ({ id: f.id, elements: readFrame(f) }));
  const variants = new Map();
  for (const f of read) {
    for (const { id, html } of f.elements) {
      const list = variants.get(id) ?? variants.set(id, []).get(id);
      const same = list.find((v) => v.html === html);
      if (same) same.states.push(f.id);
      else list.push({ html, states: [f.id] });
    }
  }
  const lines = [
    `<!-- Slide ${number}: ${frames.map((f) => `${f.id} ${f.name}`).join(', ')}.`,
    '     Each element lists the states it appears in (data-in). Edit text here; order is paint order. -->',
  ];
  for (const id of mergeOrder(read)) {
    for (const v of variants.get(id)) {
      lines.push(v.html.replace(/^<(\w+)/, `<$1 data-id="${id}" data-in="${v.states.join(' ')}"`));
    }
  }
  const dir = path.join(root, 'src/slides', `slide-${String(number).padStart(2, '0')}`);
  const file = path.join(dir, 'elements.html');
  if (fs.existsSync(file) && !force) { console.log(`kept    ${path.relative(root, file)}`); continue; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, lines.join('\n') + '\n');
  console.log(`written ${path.relative(root, file)}`);
}

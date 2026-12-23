/** Slide 9: the code becomes the validation engine and runs three tests. */
import { rectOf } from '../style-tween';
import { ease, type Cue } from '../timeline';
import { part, type Choreography } from './shared';

const codeBecomesEngine: Choreography = (cue) => {
  const { tl, from } = cue;
  const editor = cue.old('editor');
  const engine = cue.new('node-application-logic');
  const contract = { at: 0.4, dur: 0.9 };

  // Code, tab and categories leave the dark surface first.
  const ids = from.ids(cue.a);
  cue.exit(ids.filter((id) => id.startsWith('code-line-')), 0, { dur: 0.3, stagger: 0.005 });
  cue.exit(ids.filter((id) => id.startsWith('category-')), 0.05, { dur: 0.3 });
  cue.conceal([part(editor, 'file-tab'), part(editor, 'category-bar')], 0.1, { dur: 0.28 });

  cue.claimOld('editor').claimNew('node-application-logic');
  cue.handOver(editor, engine, contract.at);
  cue.growFrom(engine, rectOf(editor), contract.at, contract.dur, { borderRadius: '28px' });
  tl.fromTo(part(engine, 'logic-header'), { height: 54 }, { height: 84, duration: contract.dur, ease: ease.move }, contract.at);
  cue.title(0.2, 0.55);

  cue.enter('label-application-logic', 1.15, { dur: 0.4 });
  cue.grow('rule-divider', 1.2, 0.4, '50% 50%');
  cue.enter(['rule-email', 'rule-inventory'], 1.2, { dur: 0.4, stagger: 0.08 });
  cue.enter(['label-input', 'input-slot'], 1.05, { x: -24, dur: 0.5 });
  cue.enter(['label-output', 'output-slot'], 1.05, { x: 24, dur: 0.5 });
  cue.drawIn(['trace-input', 'trace-output', 'trace-record'], 1.35, 0.35, { stagger: 0.06 });
  cue.enter(['trace-input-head', 'trace-output-head', 'trace-record-head'], 1.62, { dur: 0.2, stagger: 0.06 });
  cue.enter('test-report', 1.0, { y: 50, dur: 0.6 });
  cue.enter(['test-report-title', 'report-head-case', 'report-head-expected', 'report-head-actual'], 1.35, { dur: 0.4, stagger: 0.05 });
  cue.grow('test-report-rule', 1.35, 0.45, '0 50%');
};

/** Draws an arrow afresh in its new color while the previous one steps back. */
function redraw(cue: Cue, id: string, at: number, dur: number): void {
  const old = cue.old(id);
  const head = cue.old(`${id}-head`);
  cue.claim(id, `${id}-head`);
  const line = cue.to.overlay(id, cue.b);
  const tip = cue.to.overlay(`${id}-head`, cue.b);
  cue.tl.to([old, head], { opacity: 0.3, duration: 0.25 }, 0);
  cue.draw(line, at, dur);
  cue.reveal([tip], at + dur * 0.8, { dur: 0.15 });
  cue.tl.set([old, head], { opacity: 0 }, at + dur + 0.15);
}

/** Empties a card, then shows it again with new content. */
function refill(cue: Cue, id: string, at: number, dur: number, leave: 'contents' | 'card'): void {
  const old = cue.old(id);
  cue.claim(id);
  const next = cue.to.overlay(id, cue.b);
  cue.conceal(leave === 'card' ? [old] : Array.from(old.children), 0, { dur: 0.22 });
  cue.reveal([next], at, { dur });
  if (leave === 'contents') cue.tl.set(old, { opacity: 0 }, at + dur);
}

/** Input, arrow, rule, output, record, new row, check: about two seconds after one press. */
const runTest = (n: 1 | 2 | 3): Choreography => (cue) => {
  const rules = { 1: ['email'], 2: ['inventory'], 3: ['email', 'inventory'] }[n];
  const diff = cue.to.diff(cue.a, cue.b);
  const isNew = (id: string) => diff.added.includes(id);

  // 1. The input appears and its arrow draws.
  if (isNew('input-card')) {
    cue.enter('input-card', 0, { dur: 0.4, x: -20 });
    cue.exit('input-slot', 0.05, { dur: 0.3 });
  } else {
    refill(cue, 'input-card', 0.2, 0.3, 'contents');
  }
  redraw(cue, 'trace-input', 0.35, 0.28);

  // 2. The matching check lights up; the previous one lets go.
  const lit = 0.68;
  const step = 0.22;
  for (const rule of ['email', 'inventory']) {
    const used = rules.indexOf(rule);
    const parts = [`rule-${rule}-highlight`, `rule-${rule}`].filter((id) => diff.changed.includes(id));
    const check = `rule-${rule}-check`;
    const at = used < 0 ? 0 : lit + used * step;
    // A rule that stays in use lets go of the previous result before it reports the next one.
    if (used >= 0 && diff.changed.includes(check)) refill(cue, `rule-${rule}-highlight`, at, 0.3, 'card');
    cue.morph(parts.filter((id) => !cue.isClaimed(id)), at, { dur: 0.3 });
    if (diff.removed.includes(check)) cue.exit(check, 0, { dur: 0.2 });
    if (isNew(check)) cue.enter(check, at + 0.1, { dur: 0.3, x: -10 });
    if (diff.changed.includes(check)) refill(cue, check, at + 0.1, 0.3, 'card');
  }
  const decided = lit + (rules.length - 1) * step + 0.35;

  // 3. The result appears.
  redraw(cue, 'trace-output', decided, 0.25);
  if (isNew('output-card')) {
    cue.exit('output-slot', decided + 0.2, { dur: 0.25 });
    cue.enter('output-card', decided + 0.2, { dur: 0.35, x: -16 });
  } else {
    refill(cue, 'output-card', decided + 0.2, 0.35, 'card');
  }

  // 4. It is recorded in the table, and the green check comes last.
  redraw(cue, 'trace-record', decided + 0.45, 0.25);
  const row = decided + 0.7;
  if (isNew('report-active')) cue.enter('report-active', row, { dur: 0.3 });
  else cue.morph('report-active', row - 0.15, { dur: 0.4, ease: ease.move });
  if (n > 1) cue.morph(`report-${n - 1}-case`, row - 0.15, { dur: 0.3 });
  cue.enter([`report-${n}-case`, `report-${n}-expected`, `report-${n}-actual`], row + 0.05, { dur: 0.3, stagger: 0.09 });
  cue.draw(cue.new(`report-${n}-actual`).querySelector('svg')!, row + 0.38, 0.25);
};

export const validation = {
  'S8.6>S9.1': codeBecomesEngine,
  'S9.1>S9.2': runTest(1),
  'S9.2>S9.3': runTest(2),
  'S9.3>S9.4': runTest(3),
};

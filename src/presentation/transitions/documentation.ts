/** Slide 10: the test results grow into the repository that documents them. */
import { rectOf } from '../style-tween';
import { ease } from '../timeline';
import { part, type Choreography } from './shared';

const resultsBecomeDocs: Choreography = (cue) => {
  const { tl, from } = cue;
  const report = cue.old('test-report');
  const repository = cue.new('repository');
  const grow = { at: 0.15, dur: 0.95 };
  const rows = from.ids(cue.a).filter((id) => /^report-(head|\d)/.test(id));

  cue.outgoingOnTop();
  cue.claimOld('test-report', ...rows).claimNew('repository', ...rows);

  // Input, engine and output have done their work.
  cue.exit(from.ids(cue.a).filter((id) => /^(label-|input-|output-|trace-|rule-|node-)/.test(id)), 0, { dur: 0.35 });
  cue.exit(['test-report-title', 'test-report-rule', 'report-active'], 0, { dur: 0.3 });
  cue.title(0.05, 0.45);

  // The panel keeps its left edge, width and sidebar, and simply grows upward.
  cue.handOver(report, repository, 0);
  cue.growFrom(repository, rectOf(report), grow.at, grow.dur, { boxShadow: getComputedStyle(report).boxShadow });
  tl.fromTo(part(repository, 'repository-sidebar'), { top: 0 }, { top: 66, duration: grow.dur, ease: ease.move }, grow.at);
  cue.reveal([part(repository, 'repository-bar')], grow.at + 0.45, { dur: 0.4 });

  // Every row travels to its place in the documentation.
  for (const id of rows) cue.dissolve(cue.old(id), cue.new(id), grow.at, { dur: grow.dur, mode: 'brief' });

  cue.enter(['repository-name', 'file-tab'], 0.95, { dur: 0.4 });
  cue.enter('nav-selection', 1.0, { dur: 0.4 });
  cue.enter(['nav-testing', 'nav-readme', 'nav-workflows', 'nav-architecture', 'nav-credits'], 0.95, { dur: 0.4, stagger: 0.05 });
  cue.enter(['test-report-table', 'doc-validation-title'], 1.05, { dur: 0.4 });
  cue.enter('doc-title', 1.05, { dur: 0.4 });
  cue.grow('doc-title-rule', 1.05, 0.45, '0 50%');
  cue.enter(['doc-results-title', 'suite-table', 'suite-head-name', 'suite-head-result', 'suite-1-name', 'suite-1-result', 'suite-2-name', 'suite-2-result'],
    1.2, { dur: 0.45, y: 10 });
};

/** The window stays still; the selection moves one row and the page changes. */
const turnPage: Choreography = (cue) => {
  const { added, removed, changed } = cue.to.diff(cue.a, cue.b);
  cue.exit(removed, 0, { dur: 0.18 });
  cue.morph('nav-selection', 0, { dur: 0.5, ease: ease.move });
  cue.morph(changed.filter((id) => id.startsWith('nav-') && id !== 'nav-selection'), 0.1, { dur: 0.35 });
  cue.morph('file-tab', 0.05, { dur: 0.35, mode: 'over' });
  cue.morph('doc-title', 0, { dur: 0.45, mode: 'through' });
  cue.enter(added, 0.22, { dur: 0.38, y: 8 });
};

export const documentation = {
  'S9.4>S10.1': resultsBecomeDocs,
  'S10.1>S10.2': turnPage,
  'S10.2>S10.3': turnPage,
  'S10.3>S10.4': turnPage,
  'S10.4>S10.5': turnPage,
};

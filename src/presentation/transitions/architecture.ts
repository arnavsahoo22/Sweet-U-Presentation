/** Slide 7: the architecture, and the signal that follows the customer's data through it. */
import { ease } from '../timeline';
import type { Choreography } from './shared';

const CUSTOMER = ['scent-dna', 'scent-lab', 'digital-ordering'];
const BUSINESS = ['smart-crm', 'demand-forecasting', 'cost-analysis'];
const each = (prefix: string, slugs: string[]) => slugs.map((s) => `${prefix}-${s}`);

const applicationLogic: Choreography = (cue) => {
  // From the customer platform...
  cue.pop(each('port', CUSTOMER), 0, { stagger: 0.05 });
  cue.drawIn(each('trace', CUSTOMER), 0.12, 0.4, { stagger: 0.05 });
  // ...into the logic between the two platforms...
  cue.enter('node-application-logic', 0.2, { scale: 0.92, dur: 0.6 });
  cue.enter(['tech-application-logic', 'label-application-logic'], 0.5, { dur: 0.45 });
  cue.pop(each('port-in', CUSTOMER), 0.5, { stagger: 0.05 });
  cue.grow(each('lane', CUSTOMER), 0.65, 0.3, '0 50%', { stagger: 0.05 });
  cue.pop(each('lane-end', CUSTOMER), 0.9, { stagger: 0.05 });
  cue.grow(['module-divider-1', 'module-divider-2'], 0.75, 0.45, '50% 50%');
  cue.enter(['module-profiles', 'module-ordering', 'module-analytics'], 0.85, { dur: 0.45, stagger: 0.08 });
  // ...and out to the business platform.
  cue.pop(each('lane-end', BUSINESS), 1.05, { stagger: 0.05 });
  cue.grow(each('lane', BUSINESS), 1.1, 0.3, '0 50%', { stagger: 0.05 });
  cue.pop(each('port-in', BUSINESS), 1.3, { stagger: 0.05 });
  cue.drawIn(each('trace', BUSINESS), 1.35, 0.4, { stagger: 0.05 });
  cue.pop(each('port', BUSINESS), 1.65, { stagger: 0.05 });
};

const sharedData: Choreography = (cue) => {
  cue.drawIn('trace-write', 0, 0.45);
  cue.enter('trace-write-head', 0.38, { dur: 0.2 });
  cue.enter('label-write', 0.2, { dur: 0.45 });
  cue.enter('node-shared-data-layer', 0.35, { y: 24, dur: 0.5 });
  // The lower layers slide out from underneath the first.
  cue.enter('data-tier-2', 0.65, { y: -14, x: 0, dur: 0.4 });
  cue.enter('data-tier-3', 0.75, { y: -28, x: 0, dur: 0.45 });
  cue.enter(['data-store-glyph', 'label-shared-data-layer', 'tech-shared-data-layer'], 0.6, { dur: 0.45, stagger: 0.07 });
  cue.drawIn('trace-read', 1.0, 0.45);
  cue.enter('trace-read-head', 1.38, { dur: 0.2 });
  cue.enter('label-read', 1.2, { dur: 0.45 });
};

/** ScentDNA > application logic > shared data layer > application logic > Smart CRM. */
const customerData: Choreography = (cue) => {
  const { tl } = cue;

  // Everything outside the journey steps back first.
  const quiet = [
    ...['trace', 'feature', 'port', 'port-in', 'lane', 'lane-end'].flatMap((p) =>
      each(p, ['scent-lab', 'digital-ordering', 'demand-forecasting', 'cost-analysis'])),
    'module-ordering', 'module-analytics',
  ];
  cue.morph(quiet, 0, { dur: 0.45 });

  const legs = [
    { at: 0.5, dur: 0.55, x: 724, y: 374, ease: 'power1.in' },
    { at: 1.05, dur: 0.7, x: 724, y: 768, ease: 'none' },
    { at: 1.75, dur: 0.6, x: 1196, y: 768, ease: 'none' },
    { at: 2.35, dur: 0.7, x: 1196, y: 395, ease: 'none' },
    { at: 3.05, dur: 0.55, x: 1392, y: 395, ease: 'power1.out' },
  ] as const;
  const [enter, write, across, read, leave] = legs;

  // The signal: plum while it is the customer's, amber once the business reads it.
  const plum = cue.to.overlay('journey-pulse', 'S7.4');
  const amber = cue.to.overlay('journey-pulse-read', 'S7.4');
  for (const [node, cx, cy] of [[plum, 724, 621.5], [amber, 1196, 704]] as const) {
    tl.fromTo(node, { x: 528 - cx, y: 374 - cy }, { x: enter.x - cx, y: enter.y - cy, duration: enter.dur, ease: enter.ease }, enter.at);
    for (const leg of legs.slice(1)) tl.to(node, { x: leg.x - cx, y: leg.y - cy, duration: leg.dur, ease: leg.ease }, leg.at);
  }
  tl.fromTo(plum, { opacity: 0 }, { opacity: 1, duration: 0.2 }, enter.at - 0.12);
  tl.fromTo(amber, { opacity: 0 }, { opacity: 1, duration: 0.25 }, across.at + 0.2);
  tl.to(plum, { opacity: 0, duration: 0.25 }, across.at + 0.35);
  tl.to(amber, { opacity: 0, duration: 0.25 }, leave.at + leave.dur);

  // Each stretch lights up as the signal passes through it.
  cue.morph(['feature-scent-dna'], enter.at - 0.2, { dur: 0.3 });
  cue.morph(['trace-scent-dna', 'lane-scent-dna', 'lane-end-scent-dna'], enter.at, { dur: 0.3, stagger: 0.12 });
  cue.drawIn('journey-glow-scent-dna', enter.at, 0.4, { ease: 'power1.in' });
  cue.enter('journey-arrow-scent-dna', enter.at + 0.28, { dur: 0.2 });
  cue.morph('module-profiles', enter.at + 0.35, { dur: 0.35 });
  cue.enter('journey-module', enter.at + 0.35, { dur: 0.35 });

  cue.drawIn('journey-inner-write', write.at, 0.36, { ease: 'none' });
  cue.drawIn('journey-glow-write', write.at + 0.36, 0.3, { ease: 'none' });
  cue.morph(['trace-write', 'trace-write-head'], write.at + 0.34, { dur: 0.3, stagger: 0.08 });

  cue.morph('node-shared-data-layer', across.at - 0.05, { dur: 0.35 });

  cue.drawIn('journey-glow-read', read.at + 0.04, 0.3, { ease: 'none' });
  cue.morph(['trace-read', 'trace-read-head'], read.at + 0.02, { dur: 0.3, stagger: 0.1 });
  cue.drawIn('journey-inner-read', read.at + 0.34, 0.36, { ease: 'none' });

  cue.morph(['lane-end-smart-crm', 'lane-smart-crm', 'trace-smart-crm'], leave.at, { dur: 0.3, stagger: 0.06 });
  cue.drawIn('journey-glow-smart-crm', leave.at + 0.15, 0.35, { ease: 'power1.out', reverse: false });
  cue.enter('journey-arrow-smart-crm', leave.at + 0.22, { dur: 0.2 });
  cue.morph('feature-smart-crm', leave.at + 0.35, { dur: 0.3 });

  cue.enter(['journey-source', 'journey-result'], leave.at + 0.5, { dur: 0.45, ease: ease.glide });
  cue.enter(['journey-pulse', 'journey-pulse-read'], leave.at + 0.5, { dur: 0.45, ease: ease.glide });
};

export const architecture = {
  'S7.1>S7.2': applicationLogic,
  'S7.2>S7.3': sharedData,
  'S7.3>S7.4': customerData,
};

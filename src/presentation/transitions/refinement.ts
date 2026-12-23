/** Slides 11 and 12: feedback becomes improvements, and the improvements become the candle again. */
import { rectOf } from '../style-tween';
import { ease, type Cue } from '../timeline';
import type { Choreography } from './shared';

const docsBecomeFeedback: Choreography = (cue) => {
  const { from } = cue;
  const repository = cue.old('repository');
  const card = cue.new('feedback-customer-1');
  const contract = { at: 0.35, dur: 0.85 };

  // The document empties, then the page itself becomes the first feedback card.
  cue.exit(from.ids(cue.a).filter((id) => id !== 'repository' && id !== 'title'), 0, { dur: 0.3 });
  cue.conceal(Array.from(repository.children), 0.05, { dur: 0.3 });
  cue.claimOld('repository').claimNew('feedback-customer-1');
  cue.handOver(repository, card, contract.at);
  const look = getComputedStyle(repository);
  cue.growFrom(card, rectOf(repository), contract.at, contract.dur, {
    borderRadius: look.borderTopLeftRadius, borderColor: look.borderTopColor, borderWidth: look.borderTopWidth, boxShadow: look.boxShadow,
  });
  cue.reveal(Array.from(card.children), contract.at + contract.dur - 0.1, { dur: 0.4, stagger: 0.06 });
  cue.title(0.15, 0.55);
  cue.backdrop(0.1, 0.9);

  cue.enter(['label-feedback', 'label-refinement', 'label-improvements'], 1.05, { dur: 0.45, stagger: 0.06 });
  cue.enter(['group-customers', 'group-owner'], 1.1, { dur: 0.4 });
  cue.enter(['feedback-customer-2', 'feedback-owner'], 1.0, { x: -30, dur: 0.55, stagger: 0.1 });
  cue.enter(cue.to.ids(cue.b).filter((id) => id.startsWith('trace-')), 1.3, { dur: 0.4 });
  cue.enter('refinement-panel', 1.15, { dur: 0.45, scale: 0.95 });
  cue.enter(['chevron-customer-1', 'chevron-customer-2', 'chevron-owner'], 1.3, { dur: 0.35, stagger: 0.05 });
  cue.enter(['improvement-customer-1-slot', 'improvement-customer-2-slot', 'improvement-owner-slot'], 1.25, { dur: 0.45, stagger: 0.05 });
};

/** A short signal runs along one connection. */
function signal(cue: Cue, traceId: string, color: string, at: number, dur: number): void {
  const trace = cue.old(traceId);
  const { x, y, h } = rectOf(trace);
  const size = 20;
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;left:${x + 12 - size / 2}px;top:${y + h / 2 - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:${color}`;
  cue.to.addExtra(dot);
  cue.tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.08 }, at);
  cue.tl.fromTo(dot, { x: 0 }, { x: 84, duration: dur, ease: 'power1.inOut' }, at);
  cue.tl.to(dot, { opacity: 0, duration: 0.1 }, at + dur - 0.04);

  cue.claim(traceId);
  const active = cue.to.overlay(traceId, cue.b);
  cue.draw(active, at, dur);
  cue.tl.set(trace, { opacity: 0 }, at + dur);
}

const respondTo = (who: string, previous: string | null, color: string): Choreography => (cue) => {
  const { changed } = cue.to.diff(cue.a, cue.b);
  // The finished row keeps its full strength and only loses its emphasis.
  if (previous) cue.morph(changed.filter((id) => id.includes(previous)), 0, { dur: 0.4 });
  cue.morph(`feedback-${who}`, 0, { dur: 0.4 });
  signal(cue, `trace-${who}-in`, color, 0.35, 0.4);
  cue.morph(`chevron-${who}`, 0.7, { dur: 0.35 });
  signal(cue, `trace-${who}-out`, color, 0.95, 0.4);
  cue.exit(`improvement-${who}-slot`, 1.3, { dur: 0.3 });
  cue.enter(`improvement-${who}`, 1.25, { x: -26, dur: 0.5 });
};

const complete: Choreography = (cue) => {
  cue.grow('future-divider', 0.05, 0.6, '50% 50%');
  cue.enter('future-development', 0.35, { y: 10, dur: 0.55 });
};

/** The paper label on the candle photograph, in canvas units. */
const CANDLE_LABEL = { x: 1277, y: 256, w: 370, h: 486, color: 'rgb(228, 210, 198)' };

const returnToCandle: Choreography = (cue) => {
  const { tl, from } = cue;
  const improvements = ['improvement-customer-1', 'improvement-customer-2', 'improvement-owner'];

  cue.exit(['title', 'future-divider', 'future-development', 'label-feedback', 'label-refinement', 'label-improvements', 'group-customers', 'group-owner'], 0, { dur: 0.35 });
  cue.exit(from.ids(cue.a).filter((id) => id.startsWith('feedback-')), 0.05, { dur: 0.45, x: -40, stagger: 0.04 });
  cue.exit(from.ids(cue.a).filter((id) => /^(trace|chevron)-|^refinement-/.test(id)), 0.1, { dur: 0.4 });

  // The three improvements join edge to edge and become the paper label of the candle.
  cue.outgoingOnTop();
  const strip = CANDLE_LABEL.h / improvements.length;
  improvements.forEach((id, i) => {
    cue.claimOld(id);
    const card = cue.old(id);
    const r = rectOf(card);
    const look = getComputedStyle(card);
    const at = 0.25;
    cue.conceal(Array.from(card.children), 0.3, { dur: 0.35, ease: 'power1.inOut' });
    tl.to(card, {
      x: CANDLE_LABEL.x + CANDLE_LABEL.w / 2 - (r.x + r.w / 2),
      y: CANDLE_LABEL.y + strip * (i + 0.5) - (r.y + r.h / 2),
      scaleX: CANDLE_LABEL.w / r.w, scaleY: (strip + 1) / r.h,
      transformOrigin: '50% 50%', duration: 0.95, ease: ease.move,
    }, at);
    tl.fromTo(card,
      { backgroundColor: look.backgroundColor, borderColor: look.borderTopColor, boxShadow: look.boxShadow, borderRadius: look.borderTopLeftRadius },
      { backgroundColor: CANDLE_LABEL.color, borderColor: CANDLE_LABEL.color, boxShadow: 'rgba(60, 34, 48, 0) 0px 14px 34px 0px', borderRadius: '0px', duration: 0.6, ease: 'power1.inOut', immediateRender: false }, at + 0.25);
    tl.to(card, { opacity: 0, duration: 0.55, ease: 'power1.inOut' }, at + 0.75);
  });
  cue.backdrop(0.2, 0.95);
  cue.enter('candle-contact-shadow', 0.65, { dur: 0.8, ease: ease.glide });
  cue.enter('hero-candle', 0.6, { dur: 0.75, ease: ease.glide });
};

const thankYou: Choreography = (cue) => {
  cue.enter('closing-title', 0, { y: 18, dur: 0.8 });
  cue.enter('closing-line', 0.45, { y: 12, dur: 0.6 });
  cue.enter('closing-brand', 0.75, { dur: 0.6 });
};

const CUSTOMER = 'var(--customer)';
const BUSINESS = 'var(--business)';

export const refinement = {
  'S10.5>S11.1': docsBecomeFeedback,
  'S11.1>S11.2': respondTo('customer-1', null, CUSTOMER),
  'S11.2>S11.3': respondTo('customer-2', 'customer-1', CUSTOMER),
  'S11.3>S11.4': respondTo('owner', 'customer-2', BUSINESS),
  'S11.4>S11.5': complete,
  'S11.5>S12.1': returnToCandle,
  'S12.1>S12.2': thankYou,
};

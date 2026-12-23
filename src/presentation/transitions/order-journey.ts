/** Slides 5 and 6: the recordings, and the order that travels between them as a candle. */
import { gsap } from 'gsap';
import type { LiveElement } from '../scene';
import { rectOf, styleChanges, type Rect } from '../style-tween';
import { ease, mapInto, type Cue } from '../timeline';
import type { Choreography } from './shared';

const placeholder = (name: string) => [`${name}-video-glyph`, `${name}-video-label`, `${name}-video-note`];

/** The area inside a window's border and title bar. */
const inside = (w: Rect, bar: number, border: number): Rect =>
  ({ x: w.x + border, y: w.y + border + bar, w: w.w - 2 * border, h: w.h - 2 * border - bar });

const swapPlaceholder = (name: string): Choreography => (cue) => {
  cue.morph(placeholder(name).filter((id) => cue.from.diff(cue.a, cue.b).changed.includes(id)), 0, { dur: 0.6, mode: 'through' });
};

/** Shrinks what is inside a window along with the window, and lets it fade. */
function contractContents(cue: Cue, name: string, windowTo: Rect, bar: number, border: number, at: number, dur: number): void {
  const { tl } = cue;
  const windowFrom = rectOf(cue.old(`${name}-viewport`));
  const region = cue.old(`${name}-video-region`);
  const inner = inside(windowTo, bar, border);
  cue.claimOld(`${name}-video-region`, ...placeholder(name));
  tl.to(region, { left: inner.x, top: inner.y, width: inner.w, height: inner.h, borderRadius: '0px 0px 11px 11px', duration: dur, ease: ease.move }, at);
  tl.to(region, { opacity: 0, duration: dur * 0.5, ease: 'power1.inOut' }, at + dur * 0.45);
  for (const id of placeholder(name)) {
    const node = cue.old(id);
    const r = rectOf(node);
    const t = mapInto(r, windowFrom, windowTo);
    tl.to(node, { x: t.x - r.x, y: t.y - r.y, scale: t.w / r.w, transformOrigin: '0 0', duration: dur, ease: ease.move }, at);
    tl.to(node, { opacity: 0, duration: dur * 0.4, ease: 'power1.inOut' }, at + dur * 0.1);
  }
}

/** Makes a line drawable by a 0 to 1 progress value. */
function drawable(svg: Element) {
  const path = svg.querySelector('path')!;
  const length = path.getTotalLength();
  const spare = 12; // hides the round cap before the line has started
  gsap.set(path, { strokeDasharray: `${length + spare} ${length + spare}` });
  return {
    path,
    length,
    show: (drawn: number) => gsap.set(path, { strokeDashoffset: drawn <= 0 ? length + spare : Math.max(0, length - drawn) }),
  };
}

/** The signature movement of the presentation. */
const orderTravels: Choreography = (cue) => {
  const { tl, from } = cue;
  const travel = { at: 1.5, dur: 2.3 };
  const arrive = travel.at + travel.dur; // 3.8

  // 1. The finished checkout holds for a moment, then the customer window becomes a platform on the left.
  const window = cue.old('customer-viewport');
  const small = from.overlay('customer-viewport', 'T5.1');
  small.classList.add('measuring');
  const left = rectOf(small);
  cue.claimOld('customer-viewport');
  contractContents(cue, 'customer', left, 23.5, 2.5, 0.25, 1.05);
  cue.restyle(styleChanges(window, small), 0.25, 1.05, ease.move);
  small.remove();
  cue.exit('title', 0.25, { dur: 0.3, y: -10 });

  // 2. The business platform appears on the right. Paint order follows the approved frame.
  const show = (id: string): LiveElement => from.overlay(id, 'T5.1');
  const business = show('business-viewport');
  const target = cue.new('business-viewport');
  const opening = styleChanges(business, target); // measured before the entrance hides the window
  const customerLabel = show('label-customer-platform');
  const businessLabel = show('label-business-platform');
  const sent = show('order-trail-sent');
  const ahead = show('order-trail-ahead');
  const arriving = show('order-trail-ahead'); // the second half of the line, drawn solid behind the candle
  arriving.style.strokeDasharray = 'none';
  arriving.style.opacity = '1';
  const origin = show('order-origin');
  const arrival = show('order-arrival');
  const candle = show('order-candle');
  cue.reveal([business], 0.85, { x: 70, dur: 0.7 });
  cue.reveal([customerLabel], 1.05, { dur: 0.45 });
  cue.reveal([businessLabel], 1.15, { dur: 0.45 });
  cue.reveal([origin], 1.3, { dur: 0.3, scale: 0.3 });
  cue.reveal([ahead], 1.45, { dur: 0.5 });
  cue.reveal([arrival], 1.5, { dur: 0.3, scale: 0.3 });

  // 3. The order leaves as a candle and draws its line behind it.
  const first = drawable(sent);
  const second = drawable(arriving);
  const total = first.length + second.length;
  const middle = first.path.getPointAtLength(first.length);
  const travelTo = (p: number) => {
    const distance = p * total;
    const point = distance <= first.length
      ? first.path.getPointAtLength(distance)
      : second.path.getPointAtLength(distance - first.length);
    first.show(distance);
    second.show(distance - first.length);
    gsap.set(candle, { x: point.x - middle.x, y: point.y - middle.y, scale: 0.42 + 0.58 * Math.sin(Math.PI * p), transformOrigin: '50% 50%' });
  };
  travelTo(0);
  tl.fromTo(candle, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' }, travel.at);
  const progress = { p: 0 };
  tl.to(progress, { p: 1, duration: travel.dur, ease: ease.glide, onUpdate: () => travelTo(progress.p) }, travel.at);
  cue.waypoint('T5.1', travel.at + travel.dur / 2);

  // 4. It arrives and is absorbed; the business window opens from exactly there.
  cue.conceal([candle], arrive - 0.12, { dur: 0.26, ease: 'power1.inOut' });
  cue.conceal([sent, ahead, arriving, origin, arrival], arrive - 0.1, { dur: 0.35 });
  tl.to([window, customerLabel], { opacity: 0, x: -50, duration: 0.45, ease: ease.in }, arrive - 0.1);
  cue.conceal([businessLabel], arrive - 0.05, { dur: 0.25 });

  const region = cue.new('business-video-region');
  cue.claimNew('business-viewport', 'business-video-region');
  const open = 1.0;
  cue.restyle(opening, arrive, open, ease.move);
  cue.handOver(business, target, arrive + open);
  cue.growFrom(region, inside(rectOf(business), 23.5, 2.5), arrive, open);
  cue.reveal([region], arrive + 0.22, { dur: 0.45, ease: 'power1.inOut' });
  cue.title(arrive + 0.6, 0);
  cue.enter(placeholder('business'), arrive + 0.8, { dur: 0.35, stagger: 0.04 });
};

/** The business window becomes a node of the architecture. */
const intoArchitecture: Choreography = (cue) => {
  const window = cue.old('business-viewport');
  const node = cue.new('node-business-platform');
  const settle = { at: 0.05, dur: 1.0 };
  cue.claimOld('business-viewport').claimNew('node-business-platform');
  contractContents(cue, 'business', rectOf(node), 27, 3, settle.at, settle.dur);
  cue.restyle(styleChanges(window, node), settle.at, settle.dur, ease.move);
  cue.handOver(window, node, settle.at + settle.dur);
  cue.backdrop(0.1, 0.9);
  cue.title(0.05, 0.75);

  const inOrder = (side: string, slugs: string[]) => [`label-${side}-platform`, ...slugs.map((s) => `feature-${s}`)];
  cue.enter('tech-business-platform', 1.0, { dur: 0.45 });
  cue.enter(inOrder('business', ['smart-crm', 'demand-forecasting', 'cost-analysis']), 1.0, { dur: 0.45, stagger: 0.06 });
  cue.enter('node-customer-platform', 0.75, { x: -60, dur: 0.7 });
  cue.enter('tech-customer-platform', 1.15, { dur: 0.45 });
  cue.enter(inOrder('customer', ['scent-dna', 'scent-lab', 'digital-ordering']), 1.15, { dur: 0.45, stagger: 0.06 });
};

export const orderJourney = {
  'S5.1>S5.2': swapPlaceholder('customer'),
  'S5.2>S6.1': orderTravels,
  'S6.1>S6.2': swapPlaceholder('business'),
  'S6.2>S7.1': intoArchitecture,
};

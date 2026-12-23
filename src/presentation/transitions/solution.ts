/** Slide 4, and the signature movement in which its customer features become slide 5's window. */
import { rectOf, type Rect } from '../style-tween';
import { ease, type Cue } from '../timeline';
import { part, type Choreography } from './shared';

const CUSTOMER = ['scent-dna', 'scent-lab', 'digital-ordering'];
const BUSINESS = ['smart-crm', 'demand-forecasting', 'cost-analysis'];

const candle: Choreography = (cue) => {
  cue.title(0, 0.45);
  cue.exit([1, 2, 3].flatMap((n) => [`problem-${n}-title`, `problem-${n}-text`]), 0, { dur: 0.3, stagger: 0.02 });
  cue.exit(['problem-1-link', 'problem-1-dot', 'problem-2-link', 'problem-2-dot', 'problem-3-dot', 'problem-3-source'], 0, { dur: 0.25 });
  // The storefront recedes toward the point the candle emerges from.
  for (const id of ['site-browser', 'site-screenshot', 'site-caption']) {
    const { x, y } = rectOf(cue.old(id));
    cue.exit(id, 0.15, { dur: 0.75, scale: 0.42, origin: `${960 - x}px ${606 - y}px`, ease: 'power2.inOut' });
  }
  cue.enter('candle-floor-shadow', 0.75, { dur: 0.7 });
  cue.enter('central-candle', 0.6, { dur: 0.9, scale: 0.86, origin: '50% 85%' });
};

const features = (slugs: string[], header: string, side: 1 | -1): Choreography => (cue) => {
  cue.enter(header, 0, { dur: 0.5 });
  slugs.forEach((slug, i) => {
    const at = 0.12 + i * 0.2;
    cue.drawIn(`link-${slug}`, at, 0.6, { reverse: true }); // outward, from the candle to the feature
    cue.pop(`link-dot-${slug}`, at + 0.5);
    cue.claimNew(`feature-${slug}`);
    const group = cue.new(`feature-${slug}`);
    cue.reveal([part(group, `${slug}-image`)], at + 0.5, { scale: 0.88, dur: 0.6 });
    cue.reveal([part(group, `${slug}-label`)], at + 0.6, { x: 16 * side, dur: 0.55 });
  });
};

const add = (a: Rect, b: Rect): Rect => ({ x: a.x + b.x, y: a.y + b.y, w: b.w, h: b.h });
/** An image's place on the canvas (it sits inside its feature group). */
const imageRect = (group: Element, slug: string) => add(rectOf(group), rectOf(part(group, `${slug}-image`)));
/** Shadow written in the image's own scale, so it looks right once the image is enlarged. */
const shadow = (scale: number) => `drop-shadow(rgba(84, 52, 40, 0.2) ${12 / scale}px ${20 / scale}px ${18 / scale}px)`;

const intoCustomerWindow: Choreography = (cue) => {
  cue.outgoingOnTop();
  const { tl, from } = cue;

  // Business side and candle step back.
  cue.exit('title', 0, { dur: 0.35, y: -10 });
  cue.exit([...CUSTOMER, ...BUSINESS].flatMap((s) => [`link-${s}`, `link-dot-${s}`]), 0, { dur: 0.3 });
  cue.exit([...BUSINESS.map((s) => `feature-${s}`), 'header-business'], 0, { dur: 0.45, x: 50 });
  cue.exit(['central-candle', 'candle-floor-shadow'], 0.05, { dur: 0.5, scale: 0.9 });

  // T4.1: the three customer features form a row.
  cue.exit('header-customers', 0, { dur: 0.3 });
  const rowHeader = from.overlay('header-customers', 'T4.1');
  cue.reveal([rowHeader], 0.7, { dur: 0.35 });

  const cluster = { x: 960, y: 521 };
  CUSTOMER.forEach((slug, i) => {
    const id = `feature-${slug}`;
    cue.claimOld(id);
    const group = cue.old(id);
    const image = part(group, `${slug}-image`);
    const row = from.overlay(id, 'T4.1');
    const gathered = from.overlay(id, 'T4.2');
    const start = imageRect(group, slug);
    const inRow = imageRect(row, slug);
    const inCluster = imageRect(gathered, slug);
    gathered.remove();
    part(row, `${slug}-image`).remove();

    const place = (r: Rect) => ({ x: r.x - start.x, y: r.y - start.y, scale: r.w / start.w });
    const label = part(row, `${slug}-label`);
    cue.conceal([part(group, `${slug}-label`)], 0, { dur: 0.3 });
    tl.to(image, { ...place(inRow), filter: shadow(inRow.w / start.w), transformOrigin: '0 0', duration: 0.95, ease: ease.move }, 0.12 + i * 0.03);
    cue.reveal([label], 0.75, { dur: 0.35, y: 10 });

    // T4.2: they gather into one cluster.
    cue.conceal([label], 1.32, { dur: 0.22 });
    tl.to(image, { ...place(inCluster), filter: shadow(inCluster.w / start.w), duration: 0.7, ease: ease.move }, 1.34);

    // The cluster grows with the window and dissolves into it.
    const k = 1.35;
    const passed = { x: cluster.x + (inCluster.x - cluster.x) * k, y: cluster.y + (inCluster.y - cluster.y) * k, w: inCluster.w * k, h: inCluster.h * k };
    tl.to(image, { ...place(passed), duration: 0.7, ease: ease.move }, 2.04);
    tl.to(image, { opacity: 0, duration: 0.38, ease: 'power1.inOut' }, 2.18);
  });
  cue.conceal([rowHeader], 1.32, { dur: 0.22 });
  cue.waypoint('T4.1', 1.31).waypoint('T4.2', 2.04);

  // The window opens from around the cluster.
  openWindow(cue, 'customer', { x: 690, y: 232, w: 540, h: 578 }, 2.04, 0.85);
  cue.title(2.45, 0);
  cue.enter(['customer-video-glyph', 'customer-video-label', 'customer-video-note'], 2.6, { dur: 0.35, stagger: 0.04 });
};

function openWindow(cue: Cue, name: 'customer' | 'business', start: Rect, at: number, dur: number): void {
  const frame = cue.new(`${name}-viewport`);
  const region = cue.new(`${name}-video-region`);
  cue.claimNew(`${name}-viewport`, `${name}-video-region`);
  cue.reveal([frame], at, { dur: 0.22, ease: 'none' });
  cue.growFrom(frame, start, at, dur, { borderRadius: '36px' });
  cue.growFrom(region, { x: start.x + 2.5, y: start.y + 40, w: start.w - 5, h: start.h - 42.5 }, at, dur);
  cue.reveal([region], at + 0.2, { dur: 0.45, ease: 'power1.inOut' });
}

export const solution = {
  'S3.4>S4.1': candle,
  'S4.1>S4.2': features(CUSTOMER, 'header-customers', 1),
  'S4.2>S4.3': features(BUSINESS, 'header-business', -1),
  'S4.3>S5.1': intoCustomerWindow,
};

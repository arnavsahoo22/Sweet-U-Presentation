/** Slides 1 and 2: the opening and the business. */
import { ease } from '../timeline';
import { part, type Choreography } from './shared';

const introduction: Choreography = (cue) => {
  // The candle stays perfectly still during the opening hook.
  cue.enter('tagline', 0, { y: 14, dur: 0.6 });
  cue.claim('info-block');
  const info = cue.new('info-block');
  cue.tl.fromTo(part(info, 'info-divider'),
    { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 0.25);
  cue.reveal(['competition', 'team', 'school'].map((p) => part(info, p)), 0.5, { y: 12, dur: 0.55, stagger: 0.12 });
};

const business: Choreography = (cue) => {
  cue.exit(['tagline', 'info-block'], 0, { dur: 0.35 });
  cue.exit('brand-name', 0.05, { dur: 0.45, x: -24 });
  cue.exit(['hero-candle', 'candle-contact-shadow'], 0.25, { dur: 0.55 });
  cue.backdrop(0.15, 0.8);
  // The photograph opens from the left edge and then never moves again.
  cue.claimNew('business-photo');
  cue.tl.fromTo(cue.new('business-photo'),
    { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: ease.move }, 0.3);
  cue.enter('title', 0.95, { y: 14 });
  cue.grow('business-divider', 1.0, 0.5, '0 50%');
  cue.enter(['business-name', 'business-craft', 'business-location'], 1.15, { y: 10, stagger: 0.08 });
};

const mission: Choreography = (cue) => {
  cue.enter(['mission-heal', 'mission-empower', 'mission-inspire'], 0, { y: 26, dur: 0.7, stagger: 0.36 });
  cue.enter('mission-line', 1.35, { y: 10, dur: 0.65 });
};

export const opening = { 'S1.1>S1.2': introduction, 'S1.2>S2.1': business, 'S2.1>S2.2': mission };

/** Slide 3: the existing storefront and its three problems. */
import { ease } from '../timeline';
import type { Choreography } from './shared';

const storefront: Choreography = (cue) => {
  cue.exit(['mission-line', 'mission-inspire', 'mission-empower', 'mission-heal'], 0, { dur: 0.3, stagger: 0.03 });
  cue.exit(['business-divider', 'business-name', 'business-craft', 'business-location'], 0, { dur: 0.3 });
  cue.title(0, 0.6);
  // The photograph crops itself to the shape of the browser window that replaces it.
  cue.claimOld('business-photo');
  const photo = cue.old('business-photo');
  cue.tl.fromTo(photo,
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', x: 0 },
    { clipPath: 'inset(276px 0px 194px 50px round 14px)', x: 46, duration: 0.8, ease: ease.move }, 0.1);
  cue.enter(['site-browser', 'site-screenshot'], 0.7, { dur: 0.45, ease: ease.glide });
  cue.tl.set(photo, { opacity: 0 }, 1.15);
  cue.enter('site-caption', 1.05, { dur: 0.4 });
};

const linkedProblem = (n: number): Choreography => (cue) => {
  cue.drawIn(`problem-${n}-link`, 0, 0.45);
  cue.pop(`problem-${n}-dot`, 0.35);
  cue.enter(`problem-${n}-title`, 0.42, { x: -16, dur: 0.5 });
  cue.enter(`problem-${n}-text`, 0.55, { x: -16, dur: 0.5 });
};

/** Not drawn from the website: this one came from the owner, so it has no connection line. */
const ownerProblem: Choreography = (cue) => {
  cue.pop('problem-3-dot', 0);
  cue.enter('problem-3-title', 0.1, { x: -16 });
  cue.enter('problem-3-text', 0.25, { x: -16 });
  cue.enter('problem-3-source', 0.6, { dur: 0.45 });
};

export const problem = {
  'S2.2>S3.1': storefront,
  'S3.1>S3.2': linkedProblem(1),
  'S3.2>S3.3': linkedProblem(2),
  'S3.3>S3.4': ownerProblem,
};

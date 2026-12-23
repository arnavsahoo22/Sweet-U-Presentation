import { architecture } from './architecture';
import { code } from './code';
import { documentation } from './documentation';
import { opening } from './opening';
import { orderJourney } from './order-journey';
import { problem } from './problem';
import { refinement } from './refinement';
import type { Choreography } from './shared';
import { solution } from './solution';
import { validation } from './validation';

/** Every cue by "from>to". A cue without an entry falls back to a quiet default. */
export const choreographies: Record<string, Choreography> = {
  ...opening, ...problem, ...solution, ...orderJourney, ...architecture,
  ...code, ...validation, ...documentation, ...refinement,
};

/** The big moments, in which one thing becomes another. An early press completes them without moving on. */
export const signatureCues = new Set([
  'S4.3>S5.1', 'S5.2>S6.1', 'S6.2>S7.1', 'S7.4>S8.1', 'S8.6>S9.1', 'S9.4>S10.1', 'S10.5>S11.1', 'S11.5>S12.1',
]);

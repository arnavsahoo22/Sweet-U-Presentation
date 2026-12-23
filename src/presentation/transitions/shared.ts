import type { Cue } from '../timeline';

export type Choreography = (cue: Cue) => void;

/** A named piece inside an element, for example the label of a feature group. */
export function part(node: Element, name: string): Element {
  const found = node.querySelector(`[data-part="${name}"]`);
  if (!found) throw new Error(`No part "${name}"`);
  return found;
}


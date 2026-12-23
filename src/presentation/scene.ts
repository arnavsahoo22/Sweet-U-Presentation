/**
 * A Scene is one slide's live DOM. Every element exists once per id and keeps its
 * identity across the slide's states; ids are scoped to the slide, so "title" on
 * slide 3 and "title" on slide 4 never become the same element by accident.
 */

/** Full-canvas backgrounds are lifted out of the slides into one shared backdrop (see stage.ts). */
export const BACKDROP_IDS = ['ground', 'background-plate'];

interface Variant {
  id: string;
  order: number;
  states: string[];
  template: HTMLElement;
}

export type LiveElement = HTMLElement | SVGSVGElement;

/** Same tags, same text, same nesting: one can be restyled into the other. */
export function sameStructure(a: Element, b: Element): boolean {
  if (a.tagName !== b.tagName || a.childNodes.length !== b.childNodes.length) return false;
  if (a.tagName === 'path' && a.getAttribute('d') !== b.getAttribute('d')) return false;
  if (a.tagName === 'IMG' && a.getAttribute('src') !== b.getAttribute('src')) return false;
  return Array.from(a.childNodes).every((child, i) => {
    const other = b.childNodes[i]!;
    if (child instanceof Element && other instanceof Element) return sameStructure(child, other);
    return child.nodeType === other.nodeType && child.nodeValue === other.nodeValue;
  });
}

function copyAttributes(live: Element, template: Element): void {
  for (const { name } of Array.from(live.attributes)) {
    if (!template.hasAttribute(name)) live.removeAttribute(name);
  }
  for (const { name, value } of Array.from(template.attributes)) {
    if (live.getAttribute(name) !== value) live.setAttribute(name, value);
  }
}

/** Forces an element back to exactly what its template says, whatever an animation left behind. */
function restore(live: Element, template: Element): void {
  // GSAP remembers transforms per element; that memory must not outlive the animation.
  delete (live as unknown as { _gsap?: unknown })._gsap;
  copyAttributes(live, template);
  const kept = live.querySelector(':scope > .recording');
  if (kept) return; // a recording lives inside its (otherwise empty) region
  if (sameStructure(live, template)) {
    Array.from(live.children).forEach((child, i) => restore(child, template.children[i]!));
  } else {
    live.replaceChildren(...Array.from(template.cloneNode(true).childNodes));
  }
}

export class Scene {
  readonly root: HTMLElement;
  readonly backdropByState = new Map<string, string | null>();
  private readonly variants: Variant[] = [];
  private readonly live = new Map<string, LiveElement>();
  private extras: Element[] = [];

  constructor(readonly slide: number, markup: string) {
    this.root = document.createElement('section');
    this.root.className = 'layer';
    this.root.dataset.slide = String(slide);
    this.root.hidden = true;

    const source = document.createElement('template');
    source.innerHTML = markup;
    Array.from(source.content.children).forEach((node, order) => {
      const template = node as HTMLElement;
      const id = template.dataset.id;
      const states = template.dataset.in?.split(' ');
      if (!id || !states) throw new Error(`Slide ${slide}: every element needs data-id and data-in`);
      template.removeAttribute('data-in');
      template.dataset.order = String(order);
      if (BACKDROP_IDS.includes(id)) for (const s of states) this.backdropByState.set(s, id);
      else this.variants.push({ id, order, states, template });
    });
  }

  private variantsFor(state: string): Map<string, Variant> {
    return new Map(this.variants.filter((v) => v.states.includes(state)).map((v) => [v.id, v]));
  }

  /** Makes the scene show exactly one approved state. */
  settle(state: string): void {
    for (const extra of this.extras) extra.remove();
    this.extras = [];
    this.root.removeAttribute('style');
    delete (this.root as unknown as { _gsap?: unknown })._gsap;

    const wanted = this.variantsFor(state);
    for (const [id, node] of this.live) {
      if (!wanted.has(id)) { node.remove(); this.live.delete(id); }
    }
    for (const [id, variant] of wanted) {
      const node = this.live.get(id);
      if (node) restore(node, variant.template);
      else this.insert(variant);
    }
  }

  private insert(variant: Variant): LiveElement {
    const node = variant.template.cloneNode(true) as LiveElement;
    const after = Array.from(this.root.children).find(
      (child) => Number((child as HTMLElement).dataset.order ?? Infinity) > variant.order,
    );
    this.root.insertBefore(node, after ?? null);
    this.live.set(variant.id, node);
    return node;
  }

  /** The live element; throws so that a misspelled id fails loudly in testing. */
  get(id: string): LiveElement {
    const node = this.live.get(id);
    if (!node) throw new Error(`Slide ${this.slide} has no live element "${id}"`);
    return node;
  }

  /** What changes between two states of this slide. */
  diff(from: string, to: string): { added: string[]; removed: string[]; changed: string[] } {
    const a = this.variantsFor(from);
    const b = this.variantsFor(to);
    return {
      added: [...b.keys()].filter((id) => !a.has(id)),
      removed: [...a.keys()].filter((id) => !b.has(id)),
      changed: [...b.keys()].filter((id) => a.has(id) && a.get(id) !== b.get(id)),
    };
  }

  ids(state: string): string[] {
    return [...this.variantsFor(state).keys()];
  }

  /** Brings an element of another state into the live scene. */
  introduce(id: string, state: string): LiveElement {
    return this.live.get(id) ?? this.insert(this.variant(id, state));
  }

  /** A second copy in the look of another state, placed directly above the live element. */
  overlay(id: string, state: string): LiveElement {
    const node = this.variant(id, state).template.cloneNode(true) as LiveElement;
    const live = this.live.get(id);
    if (live) live.after(node);
    else this.root.append(node);
    this.extras.push(node);
    return node;
  }

  /** Temporary decoration owned by an animation; removed as soon as the state settles. */
  addExtra<T extends LiveElement>(node: T, before?: LiveElement): T {
    if (before) node.dataset.order = before.dataset.order;
    this.root.insertBefore(node, before ?? null);
    this.extras.push(node);
    return node;
  }

  private variant(id: string, state: string): Variant {
    const found = this.variants.find((v) => v.id === id && v.states.includes(state));
    if (!found) throw new Error(`Slide ${this.slide}: "${id}" is not part of ${state}`);
    return found;
  }
}

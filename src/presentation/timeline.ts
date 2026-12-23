/**
 * A Cue is one presenter cue: the movement from one approved state to the next.
 *
 * Choreographies in ./transitions describe the movement with the small vocabulary
 * below. finish() animates whatever a choreography did not mention, so a cue can
 * never forget an element, and the controller settles on the exact approved state
 * afterwards.
 */
import { gsap } from 'gsap';
import type { LiveElement, Scene } from './scene';
import type { Stage } from './stage';
import { canRestyle, rectOf, styleChanges, type Rect } from './style-tween';

export const ease = {
  /** Arrivals. */
  out: 'power3.out',
  /** Departures. */
  in: 'power2.in',
  /** Things that travel from one place to another. */
  move: 'power3.inOut',
  /** Long, calm travel. */
  glide: 'sine.inOut',
} as const;

type Target = string | string[];
interface Entrance { dur?: number; x?: number; y?: number; scale?: number; stagger?: number; ease?: string; origin?: string }
interface Morph { dur?: number; ease?: string; stagger?: number; mode?: 'cross' | 'through' | 'over' | 'brief' }

const list = (target: Target) => (Array.isArray(target) ? target : [target]);

export class Cue {
  readonly tl = gsap.timeline({ paused: true });
  readonly from: Scene;
  readonly to: Scene;
  readonly crossesSlides: boolean;
  private readonly added: Set<string>;
  private readonly removed: Set<string>;
  private readonly changed: Set<string>;

  /** Expects the stage to be settled on state `a`. */
  constructor(readonly stage: Stage, readonly a: string, readonly b: string) {
    this.from = stage.sceneOf(a);
    this.to = stage.sceneOf(b);
    this.crossesSlides = this.from !== this.to;
    if (this.crossesSlides) {
      this.to.settle(b);
      this.to.root.hidden = false;
      this.to.root.style.zIndex = '1';
      this.added = new Set(this.to.ids(b));
      this.removed = new Set(this.from.ids(a));
      this.changed = new Set();
    } else {
      const diff = this.to.diff(a, b);
      this.added = new Set(diff.added);
      this.removed = new Set(diff.removed);
      this.changed = new Set(diff.changed);
      for (const id of diff.added) this.to.introduce(id, b);
    }
    stage.onMount();
  }

  /** The element as it was before the cue. */
  old(id: string): LiveElement { return this.from.get(id); }
  /** The element as it will be after the cue. */
  new(id: string): LiveElement { return this.to.get(id); }

  /** Tells finish() that a choreography animates these elements itself. */
  claim(...ids: string[]): this {
    for (const id of ids) { this.added.delete(id); this.removed.delete(id); this.changed.delete(id); }
    return this;
  }
  isClaimed(id: string): boolean { return !this.added.has(id) && !this.removed.has(id) && !this.changed.has(id); }
  claimOld(...ids: string[]): this { for (const id of ids) this.removed.delete(id); return this; }
  claimNew(...ids: string[]): this { for (const id of ids) this.added.delete(id); return this; }

  /** Keeps the outgoing slide in front of the incoming one. */
  outgoingOnTop(): this { this.to.root.style.zIndex = '0'; this.from.root.style.zIndex = '1'; return this; }

  /** Marks a waypoint frame (T4.1, T4.2, T5.1); used by the visual tests. */
  waypoint(state: string, at: number): this { this.tl.addLabel(state, at); return this; }

  // ---------------------------------------------------------------- entrances and exits

  /** Fades elements in, optionally from a small offset. They end at their approved opacity. */
  enter(target: Target, at: number, o: Entrance = {}): this {
    const ids = list(target);
    this.claimNew(...ids);
    this.reveal(ids.map((id) => this.new(id)), at, o);
    return this;
  }

  reveal(nodes: Element[], at: number, o: Entrance = {}): this {
    nodes.forEach((node, i) => {
      const opacity = Number(getComputedStyle(node).opacity);
      const start: gsap.TweenVars = { opacity: 0 };
      const end: gsap.TweenVars = { opacity, duration: o.dur ?? 0.5, ease: o.ease ?? ease.out };
      if (o.x) { start.x = o.x; end.x = 0; }
      if (o.y) { start.y = o.y; end.y = 0; }
      if (o.scale !== undefined) { start.scale = o.scale; end.scale = 1; start.transformOrigin = o.origin ?? '50% 50%'; }
      this.tl.fromTo(node, start, end, at + i * (o.stagger ?? 0));
    });
    return this;
  }

  exit(target: Target, at: number, o: Entrance = {}): this {
    const ids = list(target);
    this.claimOld(...ids);
    this.conceal(ids.map((id) => this.old(id)), at, o);
    return this;
  }

  conceal(nodes: Element[], at: number, o: Entrance = {}): this {
    nodes.forEach((node, i) => {
      const end: gsap.TweenVars = { opacity: 0, duration: o.dur ?? 0.35, ease: o.ease ?? ease.in };
      if (o.x) end.x = o.x;
      if (o.y) end.y = o.y;
      if (o.scale !== undefined) { end.scale = o.scale; end.transformOrigin = o.origin ?? '50% 50%'; }
      this.tl.to(node, end, at + i * (o.stagger ?? 0));
    });
    return this;
  }

  // ---------------------------------------------------------------- lines and shapes

  /** Draws a connection along its own path. `reverse` draws from the path's end to its start. */
  draw(node: Element, at: number, dur: number, o: { reverse?: boolean; ease?: string } = {}): this {
    const opacity = Number(getComputedStyle(node).opacity);
    this.tl.fromTo(node, { opacity: 0 }, { opacity, duration: 0.01, ease: 'none' }, at);
    node.querySelectorAll('path').forEach((path) => {
      const length = path.getTotalLength() + 12; // a little spare hides the round line cap
      this.tl.fromTo(path,
        { strokeDasharray: `${length} ${length}`, strokeDashoffset: o.reverse ? -length : length },
        { strokeDashoffset: 0, duration: dur, ease: o.ease ?? 'power1.inOut' }, at);
    });
    return this;
  }

  drawIn(target: Target, at: number, dur: number, o: { reverse?: boolean; ease?: string; stagger?: number } = {}): this {
    list(target).forEach((id, i) => {
      this.claimNew(id);
      this.draw(this.new(id), at + i * (o.stagger ?? 0), dur, o);
    });
    return this;
  }

  /** Grows a bar from one side. */
  grow(target: Target, at: number, dur: number, origin: string, o: { axis?: 'x' | 'y'; stagger?: number } = {}): this {
    const scale = o.axis === 'y' ? 'scaleY' : 'scaleX';
    list(target).forEach((id, i) => {
      this.claimNew(id);
      this.tl.fromTo(this.new(id), { [scale]: 0, transformOrigin: origin }, { [scale]: 1, duration: dur, ease: 'power2.inOut' }, at + i * (o.stagger ?? 0));
    });
    return this;
  }

  /** Small markers (dots, ports, arrowheads) appear by growing from their center. */
  pop(target: Target, at: number, o: { dur?: number; stagger?: number } = {}): this {
    return this.enter(target, at, { dur: o.dur ?? 0.3, scale: 0.4, stagger: o.stagger });
  }

  /** Moves a window from another window's geometry to its own. */
  growFrom(node: Element, start: Rect, at: number, dur: number, from: gsap.TweenVars = {}, easing: string = ease.move): this {
    const s = getComputedStyle(node);
    const end: gsap.TweenVars = {};
    for (const key of Object.keys(from)) end[key] = s.getPropertyValue(key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
    this.tl.fromTo(node,
      { left: start.x, top: start.y, width: start.w, height: start.h, ...from },
      { left: s.left, top: s.top, width: s.width, height: s.height, ...end, duration: dur, ease: easing }, at);
    return this;
  }

  // ---------------------------------------------------------------- elements that persist

  /** Animates persistent elements to their look and place in state `b`. */
  morph(target: Target, at: number, o: Morph = {}): this {
    const ids = list(target);
    const targets = ids.map((id) => this.to.overlay(id, this.b));
    targets.forEach((t) => t.classList.add('measuring'));
    const plans = ids.map((id, i) => {
      const live = this.old(id);
      return canRestyle(live, targets[i]!) ? styleChanges(live, targets[i]!) : null;
    });
    ids.forEach((id, i) => {
      this.claim(id);
      const start = at + i * (o.stagger ?? 0);
      const overlay = targets[i]!;
      const plan = plans[i];
      overlay.classList.remove('measuring');
      if (plan) {
        overlay.remove();
        this.restyle(plan, start, o.dur ?? 0.5, o.ease);
      } else {
        this.dissolve(this.old(id), overlay, start, o);
      }
    });
    return this;
  }

  /** Plays a list of style changes on live elements. */
  restyle(changes: ReturnType<typeof styleChanges>, at: number, dur: number, easing: string = 'power2.inOut'): this {
    for (const { element, from, to } of changes) {
      this.tl.fromTo(element, from, { ...to, duration: dur, ease: easing, immediateRender: false }, at);
    }
    return this;
  }

  /** Two copies of one element travel together while one replaces the other. */
  dissolve(old: Element, next: Element, at: number, o: Morph = {}): this {
    const dur = o.dur ?? 0.5;
    const a = rectOf(old);
    const b = rectOf(next);
    const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
    const ratio = size(next) / size(old);
    const opacity = Number(getComputedStyle(next).opacity);
    const move = { duration: dur, ease: o.ease ?? ease.move };
    if (a.x !== b.x || a.y !== b.y || ratio !== 1) {
      const origin = '0 0';
      this.tl.to(old, { x: b.x - a.x, y: b.y - a.y, scale: ratio, transformOrigin: origin, ...move }, at);
      this.tl.fromTo(next, { x: a.x - b.x, y: a.y - b.y, scale: 1 / ratio, transformOrigin: origin }, { x: 0, y: 0, scale: 1, ...move }, at);
    }
    const mode = o.mode ?? 'cross';
    if (mode === 'through') {
      this.tl.to(old, { opacity: 0, duration: dur * 0.4, ease: 'power1.in' }, at);
      this.tl.fromTo(next, { opacity: 0 }, { opacity, duration: dur * 0.55, ease: 'power1.out' }, at + dur * 0.45);
    } else if (mode === 'brief') {
      // For text that travels: a quick exchange at full speed, where it is not noticed.
      this.tl.fromTo(next, { opacity: 0 }, { opacity, duration: dur * 0.14, ease: 'none' }, at + dur * 0.43);
      this.tl.to(old, { opacity: 0, duration: dur * 0.14, ease: 'none' }, at + dur * 0.5);
    } else {
      // The new copy arrives first and the old one leaves after, so text never dims halfway.
      this.tl.fromTo(next, { opacity: 0 }, { opacity, duration: dur * (mode === 'over' ? 0.95 : 0.6), ease: 'power1.inOut' }, at);
      if (mode === 'over') this.tl.set(old, { opacity: 0 }, at + dur);
      else this.tl.to(old, { opacity: 0, duration: dur * 0.6, ease: 'power1.inOut' }, at + dur * 0.4);
    }
    return this;
  }

  /** The same object seen in two slides: hides one copy at the moment the other takes over. */
  handOver(old: Element, next: Element, at: number): this {
    if (at <= 0) {
      this.tl.set(old, { visibility: 'hidden' }, 0);
    } else {
      this.tl.fromTo(next, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001 }, at);
      this.tl.set(old, { visibility: 'hidden' }, at + 0.001);
    }
    return this;
  }

  // ---------------------------------------------------------------- slide furniture

  /** Swaps the slide title. */
  title(at: number, gap = 0.35): this {
    if (this.removed.has('title')) this.exit('title', at, { dur: 0.3, y: -10 });
    if (this.added.has('title')) this.enter('title', at + gap, { dur: 0.55, y: 12 });
    return this;
  }

  /** Crossfades the shared background, only when it actually changes. */
  backdrop(at: number, dur: number): this {
    const a = this.stage.backdropOf(this.a);
    const b = this.stage.backdropOf(this.b);
    if (a === b) return this;
    const set = (id: string | null, opacity: number) => {
      if (id) this.tl.to(this.stage.backdrops.get(id)!, { opacity, duration: dur, ease: ease.glide }, at);
    };
    // The photographic plate lies above the ground, so fading it alone never flashes the canvas color.
    if (a === 'ground' && b === 'background-plate') { set(b, 1); return this; }
    if (a === 'background-plate' && b === 'ground') {
      this.tl.set(this.stage.backdrops.get('ground')!, { opacity: 1 }, 0);
      set(a, 0);
      return this;
    }
    set(a, 0);
    set(b, 1);
    return this;
  }

  /** Gives every element the choreography did not mention a quiet default. */
  finish(at = 0, dur = 0.5): gsap.core.Timeline {
    this.exit([...this.removed], at, { dur: dur * 0.75 });
    this.morph([...this.changed], at, { dur });
    this.enter([...this.added], at + (this.crossesSlides ? dur * 0.6 : 0), { dur });
    if (this.crossesSlides) this.backdrop(0, Math.max(0.6, this.tl.duration() * 0.6));
    return this.tl;
  }
}

/** Where a point or box inside window `from` lands when that window becomes window `to`. */
export function mapInto(rect: Rect, from: Rect, to: Rect): Rect {
  const sx = to.w / from.w;
  const sy = to.h / from.h;
  return { x: to.x + (rect.x - from.x) * sx, y: to.y + (rect.y - from.y) * sy, w: rect.w * sx, h: rect.h * sy };
}

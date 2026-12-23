/**
 * Decides which state is showing and how to get to the next one.
 *
 * Only one animation can ever run. Every animation ends by settling on an approved
 * state, so nothing an animation does (or an interruption leaves behind) can survive.
 */
import { config } from '../config';
import type { Recording } from '../components/recording';
import type { Stage } from './stage';
import { stops, type PresentationState } from './state-registry';
import { Cue } from './timeline';
import { choreographies, signatureCues } from './transitions';

/** Two presses closer together than this are one press of a worn clicker button. */
const BOUNCE_MS = 200;

interface Running {
  tl: gsap.core.Timeline;
  from: number;
  to: number;
  key: string;
  backwards: boolean;
}

export class Controller extends EventTarget {
  private index = 0;
  private running: Running | null = null;
  private queued: 'next' | 'previous' | null = null;
  private autoTimer = 0;
  private lastPress = -Infinity;

  constructor(
    private readonly stage: Stage,
    private readonly recordings: { customer: Recording; business: Recording },
  ) {
    super();
    recordings.customer.onEnded = () => { if (this.state.id === 'S5.1' && !this.running) this.settle(this.index + 1, 'end'); };
  }

  get state(): PresentationState { return stops[this.index]!; }
  get nextState(): PresentationState | undefined {
    return stops.slice(this.index + 1).find((s) => s.kind === 'stop' || s.kind === 'auto');
  }
  get animating(): boolean { return this.running !== null; }

  // ---------------------------------------------------------------- presenter input

  next(): void {
    if (this.bounced()) return;
    if (this.running) {
      if (this.running.backwards) this.turnAround();
      else this.hurry('next');
      return;
    }
    if (this.endRecording()) return;
    this.advance();
  }

  previous(): void {
    if (this.bounced()) return;
    if (this.running) {
      if (this.running.backwards) this.hurry('previous');
      else this.turnAround();
      return;
    }
    this.goBack();
  }

  /** Jumps straight to a state. */
  goTo(id: string): void {
    const index = stops.findIndex((s) => s.id === id);
    if (index < 0) return;
    this.cancel();
    this.settle(index, 'jump');
  }

  goToSlide(slide: number): void {
    const first = stops.find((s) => s.slide === slide);
    if (first) this.goTo(first.id);
  }

  /** Back to the opening, as if freshly opened. */
  reset(): void {
    this.goTo(stops[0]!.id);
    this.dispatchEvent(new Event('reset'));
  }

  end(): void { this.goTo(stops[stops.length - 1]!.id); }

  togglePlayback(): void { this.activeRecording()?.toggle(); }

  replay(): void {
    if (this.running || !this.activeRecording()) return;
    this.goTo(this.state.slide === 5 ? 'S5.1' : 'S6.1');
  }

  activeRecording(): Recording | null {
    if (this.state.slide === 5) return this.recordings.customer;
    if (this.state.slide === 6) return this.recordings.business;
    return null;
  }

  // ---------------------------------------------------------------- movement

  private advance(): void {
    if (this.index < stops.length - 1) this.play(this.index, this.index + 1, false);
  }

  private goBack(): void {
    let from = this.index - 1;
    // S6.1 only passes by; going back from slide 6 returns to the finished order.
    while (from > 0 && stops[from]!.kind === 'auto') from--;
    if (from >= 0) this.play(from, from + 1, true);
  }

  private play(from: number, to: number, backwards: boolean): void {
    clearTimeout(this.autoTimer);
    const a = stops[from]!.id;
    const b = stops[to]!.id;
    const key = `${a}>${b}`;
    this.pauseAll();

    if (config.motion.reducedMotion === 'respect' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.settle(backwards ? from : to, backwards ? 'back' : 'forward');
      return;
    }
    let tl: gsap.core.Timeline;
    try {
      this.stage.settle(a);
      tl = this.build(a, b);
    } catch (error) {
      // A broken animation must never stop the presentation.
      console.error(`Animation ${key} failed`, error);
      this.settle(backwards ? from : to, backwards ? 'back' : 'forward');
      return;
    }
    const run: Running = { tl, from, to, key, backwards };
    this.running = run;
    // Settling waits for GSAP to finish its own frame (still before anything is painted),
    // because it may write a last value after calling back.
    const finish = (index: number, how: 'forward' | 'back') =>
      queueMicrotask(() => { if (this.running === run) this.finish(index, how); });
    tl.eventCallback('onComplete', () => finish(to, 'forward'));
    tl.eventCallback('onReverseComplete', () => finish(from, 'back'));
    if (backwards) {
      tl.progress(1, true).timeScale(this.speed(tl, key) * config.motion.reverseSpeed).reverse();
    } else {
      tl.timeScale(this.speed(tl, key)).play();
    }
    this.dispatchEvent(new Event('change'));
  }

  /** Builds the animation for one cue. The stage must already show state `a`. */
  build(a: string, b: string): gsap.core.Timeline {
    const cue = new Cue(this.stage, a, b);
    choreographies[`${a}>${b}`]?.(cue);
    return cue.finish();
  }

  private speed(tl: gsap.core.Timeline, key: string): number {
    const wanted = (config.motion.cues[key] ?? tl.duration()) * config.motion.scale;
    return wanted > 0 ? tl.duration() / wanted : 1;
  }

  /** Pressing the opposite direction reverses what is on screen instead of starting something new. */
  private turnAround(): void {
    const run = this.running!;
    this.queued = null;
    run.backwards = !run.backwards;
    const speed = this.speed(run.tl, run.key);
    if (run.backwards) run.tl.timeScale(speed * config.motion.reverseSpeed).reverse();
    else run.tl.timeScale(speed).play();
  }

  /**
   * An early press completes the current movement quickly and is then carried out, so
   * fast clicking never loses or skips a state. A signature movement is only completed:
   * one accidental press should not cost two of the big moments.
   */
  private hurry(press: 'next' | 'previous'): void {
    const run = this.running!;
    run.tl.timeScale(this.speed(run.tl, run.key) * config.motion.hurrySpeed * (run.backwards ? -1 : 1));
    if (run.backwards || !signatureCues.has(run.key)) this.queued = press;
  }

  private finish(index: number, how: 'forward' | 'back'): void {
    this.running?.tl.kill();
    this.running = null;
    this.settle(index, how);
    const press = this.queued;
    this.queued = null;
    if (press === 'next') this.advance();
    else if (press === 'previous') this.goBack();
  }

  private cancel(): void {
    clearTimeout(this.autoTimer);
    this.queued = null;
    this.running?.tl.kill();
    this.running = null;
  }

  private settle(index: number, how: 'forward' | 'back' | 'jump' | 'end'): void {
    clearTimeout(this.autoTimer);
    this.index = index;
    this.stage.settle(this.state.id);
    this.updateRecordings(how);
    this.dispatchEvent(new Event('change'));
  }

  // ---------------------------------------------------------------- recordings

  private updateRecordings(how: 'forward' | 'back' | 'jump' | 'end'): void {
    const { customer, business } = this.recordings;
    const { id, slide } = this.state;
    if (slide !== 5) customer.pause();
    if (slide !== 6) business.pause();
    if (slide === 5) business.cue();
    if (slide < 5) customer.cue();

    if (id === 'S5.1') customer.playFromStart();
    if (id === 'S5.2' && how !== 'end') customer.holdEnd();
    if (id === 'S6.1') {
      business.playFromStart();
      const { businessOpeningSeconds, businessOpeningPlaceholderSeconds } = config.media;
      const seconds = business.available ? businessOpeningSeconds : businessOpeningPlaceholderSeconds;
      this.autoTimer = window.setTimeout(() => {
        if (business.available) this.settle(this.index + 1, 'end'); // same picture, still playing
        else this.advance();
      }, seconds * 1000);
    }
    if (id === 'S6.2' && how !== 'end') business.holdEnd();
  }

  /** While a recording plays, Next goes to its final frame first, so a stray press cannot skip the demo. */
  private endRecording(): boolean {
    const recording = this.activeRecording();
    if (!recording?.playing) return false;
    if (this.state.id === 'S5.1' || this.state.id === 'S6.1') this.settle(this.index + 1, 'forward');
    else recording.holdEnd();
    return true;
  }

  private pauseAll(): void {
    this.recordings.customer.pause();
    this.recordings.business.pause();
  }

  private bounced(): boolean {
    const now = performance.now();
    const bounced = now - this.lastPress < BOUNCE_MS;
    if (!bounced) this.lastPress = now;
    return bounced;
  }
}

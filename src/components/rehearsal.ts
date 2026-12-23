/** Rehearsal bar (key T): state, next cue and timing, below the slide and never on top of it. */
import { config } from '../config';
import type { Controller } from '../presentation/controller';
import type { Stage } from '../presentation/stage';
import { slideTitles } from '../presentation/state-registry';

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export class Rehearsal {
  private readonly root = document.createElement('aside');
  private readonly fields = new Map<string, HTMLElement>();
  private started = 0;
  private elapsedBefore = 0;
  private slideStart = 0;
  private slide = 1;
  private ticking = false;
  private interval = 0;

  constructor(private readonly controller: Controller, stage: Stage) {
    this.root.id = 'rehearsal';
    this.root.hidden = true;
    this.root.setAttribute('aria-label', 'Rehearsal');
    for (const [key, label] of [
      ['slide', 'Slide'], ['state', 'Now'], ['next', 'Next cue'],
      ['slideTime', 'This slide'], ['total', 'Elapsed'], ['pace', 'Plan at this point'],
    ] as const) {
      const cell = document.createElement('div');
      const name = document.createElement('small');
      const value = document.createElement('strong');
      name.textContent = label;
      cell.append(name, value);
      this.root.append(cell);
      this.fields.set(key, value);
    }
    const note = document.createElement('p');
    this.fields.set('note', note);
    this.root.append(note);
    document.body.append(this.root);

    // The slide always gets exactly the space the bar leaves, whatever the bar's height.
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--panel-height', `${this.root.offsetHeight}px`);
      stage.fit();
    }).observe(this.root);

    controller.addEventListener('change', () => {
      if (controller.state.slide !== this.slide) { this.slide = controller.state.slide; this.slideStart = this.elapsed; }
      this.render();
    });
    controller.addEventListener('reset', () => this.restartClock());
  }

  private get elapsed(): number {
    return this.elapsedBefore + (this.ticking ? (performance.now() - this.started) / 1000 : 0);
  }

  toggle(): void {
    this.root.hidden = !this.root.hidden;
    clearInterval(this.interval);
    if (this.root.hidden) return;
    this.interval = window.setInterval(() => this.render(), 250);
    if (!this.ticking && this.elapsedBefore === 0) this.toggleClock();
    this.render();
  }

  toggleClock(): void {
    if (this.ticking) this.elapsedBefore = this.elapsed;
    this.started = performance.now();
    this.ticking = !this.ticking;
    this.render();
  }

  private restartClock(): void {
    this.elapsedBefore = 0;
    this.started = performance.now();
    this.slideStart = 0;
    this.slide = 1;
    this.render();
  }

  private render(): void {
    if (this.root.hidden) return;
    const { state, nextState } = this.controller;
    const targets = config.timing.slides;
    const total = targets.reduce((a, b) => a + b, 0);
    const planEnd = targets.slice(0, state.slide).reduce((a, b) => a + b, 0);
    const onSlide = this.elapsed - this.slideStart;
    const target = targets[state.slide - 1] ?? 0;
    const set = (key: string, text: string) => { this.fields.get(key)!.textContent = text; };

    set('slide', `${state.slide} of ${targets.length}  ${slideTitles[state.slide - 1]}`);
    set('state', `${state.id}  ${state.name}`);
    set('next', nextState ? `${nextState.id}  ${nextState.name}` : 'End of presentation');
    set('slideTime', `${clock(onSlide)} of ${clock(target)}`);
    set('total', `${clock(this.elapsed)} of ${clock(total)}${this.ticking ? '' : ' (paused)'}`);
    set('pace', `Leave this slide by ${clock(planEnd)}`);
    this.fields.get('slideTime')!.classList.toggle('over', onSlide > target);
    this.fields.get('total')!.classList.toggle('over', this.elapsed > planEnd);

    const open = [
      ...(config.evidence.validation.confirmed ? [] : ['validation results']),
      ...config.evidence.checks.filter((c) => !c.confirmed).map((c) => c.id.replace(/-/g, ' ')),
    ];
    set('note', open.length ? `Still to confirm: ${open.join(', ')}` : '');
  }
}

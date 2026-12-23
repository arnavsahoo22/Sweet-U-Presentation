/** The fixed 1920 x 1080 canvas: one shared backdrop plus one layer per slide. */
import { gsap } from 'gsap';
import { slideMarkup } from '../slides';
import { evidence } from '../config/evidence';
import { BACKDROP_IDS, Scene } from './scene';
import { stateById } from './state-registry';

const WIDTH = 1920;
const HEIGHT = 1080;

/** Fills {{validation.case1.actual}} and similar from the evidence settings. */
function fillEvidence(markup: string): string {
  return markup.replace(/\{\{([\w.]+)\}\}/g, (_, path: string) => {
    const value = path.split('.').reduce<unknown>((o, key) => (o as Record<string, unknown>)?.[key], evidence);
    if (typeof value !== 'string') throw new Error(`No evidence value for "${path}"`);
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  });
}

export class Stage {
  readonly scenes: Scene[];
  readonly backdrops = new Map<string, HTMLElement>();
  /** Called whenever slide elements were (re)created, so recordings can take their place. */
  onMount: () => void = () => {};

  constructor(readonly root: HTMLElement, private readonly viewport: HTMLElement) {
    this.scenes = slideMarkup.map((markup, i) => new Scene(i + 1, fillEvidence(markup)));
    this.createBackdrops();
    root.append(...this.scenes.map((s) => s.root));
    this.fit();
    window.addEventListener('resize', () => this.fit());
  }

  private createBackdrops(): void {
    for (const id of BACKDROP_IDS) {
      const image = document.createElement('img');
      image.src = id === 'ground' ? 'assets/images/ground.jpg' : 'assets/images/hero-plate.jpg';
      image.alt = '';
      image.decoding = 'sync';
      image.dataset.backdrop = id;
      image.style.cssText = `position:absolute;left:0;top:0;width:${WIDTH}px;height:${HEIGHT}px;opacity:0`;
      this.root.append(image);
      this.backdrops.set(id, image);
    }
  }

  /** Scales the whole canvas to the window, centered, never cropped or stretched. */
  fit(): void {
    const { clientWidth, clientHeight } = this.viewport;
    const scale = Math.min(clientWidth / WIDTH, clientHeight / HEIGHT);
    const x = Math.round((clientWidth - WIDTH * scale) / 2);
    const y = Math.round((clientHeight - HEIGHT * scale) / 2);
    this.root.style.transform = scale === 1 && !x && !y ? 'none' : `translate(${x}px, ${y}px) scale(${scale})`;
  }

  sceneOf(state: string): Scene {
    return this.scenes[stateById(state).slide - 1]!;
  }

  backdropOf(state: string): string | null {
    return this.sceneOf(state).backdropByState.get(state) ?? null;
  }

  /** Shows exactly one approved state and nothing else. */
  settle(state: string): void {
    const active = this.sceneOf(state);
    active.settle(state);
    for (const scene of this.scenes) scene.root.hidden = scene !== active;
    for (const [id, image] of this.backdrops) {
      gsap.killTweensOf(image);
      image.style.opacity = this.backdropOf(state) === id ? '1' : '0';
    }
    this.onMount();
  }

  /** Decodes every image up front so that nothing pops in during a transition. */
  async preload(): Promise<void> {
    await document.fonts.ready;
    const sources = new Set(slideMarkup.flatMap((m) => [...m.matchAll(/src="([^"]+)"/g)].map((x) => x[1]!)));
    await Promise.all([...sources].map(async (src) => {
      const image = new Image();
      image.src = src;
      try { await image.decode(); } catch { console.error(`Image missing: ${src}`); }
      this.decoded.push(image);
    }));
  }

  /** Keeps decoded images referenced for the length of the presentation. */
  private readonly decoded: HTMLImageElement[] = [];
}

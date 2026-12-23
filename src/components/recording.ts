/** One replaceable screen recording. Without a file, the approved placeholder stays in place. */
import type { Scene } from '../presentation/scene';

/** Seeking to the very end shows black in some browsers; this lands on the last frame. */
const LAST_FRAME = 0.05;

export class Recording {
  readonly video = document.createElement('video');
  available = false;
  onEnded: () => void = () => {};
  /** Resolves once it is known whether the file exists. */
  readonly checked: Promise<void>;

  constructor(readonly name: 'customer' | 'business', src: string, muted: boolean, private readonly scene: Scene) {
    const { video } = this;
    video.className = 'recording';
    video.muted = muted;
    video.playsInline = true;
    video.preload = 'auto';
    video.controls = false;
    video.disablePictureInPicture = true;
    this.checked = new Promise((resolve) => {
      video.addEventListener('loadeddata', () => { this.setAvailable(true); resolve(); });
      video.addEventListener('error', () => { this.setAvailable(false); resolve(); });
    });
    video.addEventListener('ended', () => this.onEnded());
    video.src = src;
  }

  private setAvailable(available: boolean): void {
    this.available = available;
    this.scene.root.classList.toggle('has-recording', available);
    if (available) this.mount();
    else this.video.remove();
  }

  /** Puts the video into its region whenever the slide is on stage. */
  mount(): void {
    if (!this.available) return;
    const region = this.scene.root.querySelector(`[data-id="${this.name}-video-region"]`);
    if (region && this.video.parentElement !== region) region.append(this.video);
  }

  get playing(): boolean { return this.available && !this.video.paused && !this.video.ended; }

  /** Shows the first frame, ready to play. */
  cue(): void {
    if (!this.available) return;
    this.video.pause();
    this.video.currentTime = 0;
  }

  play(): void {
    if (!this.available) return;
    this.video.play().catch((error: unknown) => {
      // Being paused again right away (fast navigation) is normal; anything else is worth knowing.
      if (!(error instanceof DOMException && error.name === 'AbortError')) console.warn(`${this.name} recording did not start`, error);
    });
  }

  playFromStart(): void { this.cue(); this.play(); }

  /** Holds the final frame. */
  holdEnd(): void {
    if (!this.available) return;
    this.video.pause();
    if (!this.video.ended) this.video.currentTime = Math.max(0, this.video.duration - LAST_FRAME);
  }

  pause(): void { this.video.pause(); }

  toggle(): void {
    if (!this.available || this.video.ended) return;
    if (this.video.paused) this.play();
    else this.video.pause();
  }
}

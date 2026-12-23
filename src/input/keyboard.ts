/** Keyboard and clicker input. Clickers send Page Down / Page Up, and F5 / Escape for their start button. */
import type { Controller } from '../presentation/controller';
import type { Navigator } from '../components/navigator';
import type { Rehearsal } from '../components/rehearsal';

export function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}

export function listenForKeys(controller: Controller, navigator: Navigator, rehearsal: Rehearsal): void {
  const actions: Record<string, () => void> = {
    ArrowRight: () => controller.next(),
    PageDown: () => controller.next(),
    ' ': () => controller.next(),
    ArrowLeft: () => controller.previous(),
    PageUp: () => controller.previous(),
    Home: () => controller.reset(),
    End: () => controller.end(),
    f: toggleFullscreen,
    F5: () => { if (!document.fullscreenElement) toggleFullscreen(); },
    p: () => controller.togglePlayback(),
    r: () => controller.reset(),
    v: () => controller.replay(),
    g: () => navigator.open(),
    t: () => rehearsal.toggle(),
    c: () => rehearsal.toggleClock(),
  };

  window.addEventListener('keydown', (event) => {
    // Leave browser shortcuts such as Ctrl+R alone.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (navigator.isOpen) { navigator.handleKey(event); return; }
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) action(); // holding a key must not run through the slides
  });
}

/** Hides the pointer when it is not being used. */
export function hideIdleCursor(navigator: Navigator, idleMs = 1500): void {
  let timer = 0;
  const wake = () => {
    document.body.classList.remove('cursor-hidden');
    clearTimeout(timer);
    timer = window.setTimeout(() => { if (!navigator.isOpen) document.body.classList.add('cursor-hidden'); }, idleMs);
  };
  window.addEventListener('mousemove', wake);
  window.addEventListener('mousedown', wake);
  wake();
}

import './styles/theme.css';
import './styles/stage.css';
import './styles/panels.css';
import { Navigator } from './components/navigator';
import { Recording } from './components/recording';
import { Rehearsal } from './components/rehearsal';
import { applyOverrides, config } from './config';
import { hideIdleCursor, listenForKeys } from './input/keyboard';
import { Controller } from './presentation/controller';
import { Stage } from './presentation/stage';
import { stops } from './presentation/state-registry';

declare global {
  interface Window {
    SWEETU_CONFIG?: unknown;
    /** For the automated tests in qa/. */
    sweetu?: { stage: Stage; controller: Controller; ready: boolean };
  }
}

async function start(): Promise<void> {
  applyOverrides(config, window.SWEETU_CONFIG);

  const stage = new Stage(document.getElementById('stage')!, document.getElementById('viewport')!);
  const { media } = config;
  const recordings = {
    customer: new Recording('customer', media.customer.src, media.muted, stage.scenes[4]!),
    business: new Recording('business', media.business.src, media.muted, stage.scenes[5]!),
  };
  stage.onMount = () => { recordings.customer.mount(); recordings.business.mount(); };

  const controller = new Controller(stage, recordings);
  const navigator = new Navigator(controller);
  const rehearsal = new Rehearsal(controller, stage);
  await stage.preload();

  // The address remembers the current state, so an accidental reload resumes where it was.
  controller.addEventListener('change', () => {
    if (!controller.animating) history.replaceState(null, '', `#${controller.state.id}`);
  });
  const resume = location.hash.slice(1);
  controller.goTo(stops.some((s) => s.id === resume) ? resume : stops[0]!.id);

  listenForKeys(controller, navigator, rehearsal);
  hideIdleCursor(navigator);
  window.sweetu = { stage, controller, ready: true };
}

start().catch((error: unknown) => {
  console.error(error);
  const message = document.createElement('p');
  message.className = 'boot-error';
  message.textContent = 'The presentation could not start. Please close this window and open it again in Chrome or Edge.';
  document.getElementById('stage')?.append(message);
});

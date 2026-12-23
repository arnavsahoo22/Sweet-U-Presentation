/** Slide 8: the application logic opens into its source code. */
import { rectOf } from '../style-tween';
import { ease } from '../timeline';
import { part, type Choreography } from './shared';

const zoomIntoCode: Choreography = (cue) => {
  const { tl, from } = cue;
  const block = cue.old('node-application-logic');
  const editor = cue.new('editor');
  const start = rectOf(block);
  const end = rectOf(editor);
  const zoom = { at: 0.1, dur: 1.1 };

  // The whole diagram zooms with the block, so the camera moves into the logic.
  cue.outgoingOnTop();
  cue.claimOld(...from.ids(cue.a)).claimNew('editor');
  const scale = end.w / start.w;
  tl.to(from.root, { x: end.x - start.x * scale, y: end.y - start.y * scale, scale, transformOrigin: '0 0', duration: zoom.dur, ease: ease.move }, zoom.at);
  tl.to(from.root, { opacity: 0, duration: 0.5, ease: 'power1.inOut' }, zoom.at + 0.1);

  // The editor is the block: same shape, same place, from the first frame.
  cue.handOver(block, editor, 0);
  cue.growFrom(editor, start, zoom.at, zoom.dur, { borderRadius: '10.5px', borderWidth: '1px' });
  tl.fromTo(part(editor, 'tab-bar'), { height: 96 }, { height: 54, duration: zoom.dur, ease: ease.move }, zoom.at);
  cue.reveal([part(editor, 'file-tab')], 1.0, { dur: 0.35, y: 8 });
  cue.reveal([part(editor, 'category-bar')], 0.95, { dur: 0.4 });

  cue.title(0.85, 0);
  const lines = cue.to.ids(cue.b).filter((id) => id.startsWith('code-line-'));
  cue.enter(lines, 1.0, { dur: 0.35, stagger: 0.022, ease: 'power1.out' });
  const categories = ['naming-conventions', 'comments', 'modular-functions', 'programming-logic', 'data-structures'];
  cue.grow(categories.map((c) => `category-marker-${c}`), 1.25, 0.4, '0 50%', { stagger: 0.05 });
  cue.enter(categories.map((c) => `category-${c}`), 1.3, { dur: 0.4, stagger: 0.05 });
};

/** Lines never move or reflow; only color, tint, underline and opacity change. */
const highlight: Choreography = (cue) => {
  cue.morph(cue.to.diff(cue.a, cue.b).changed, 0, { dur: 0.55 });
};

export const code = {
  'S7.4>S8.1': zoomIntoCode,
  'S8.1>S8.2': highlight,
  'S8.2>S8.3': highlight,
  'S8.3>S8.4': highlight,
  'S8.4>S8.5': highlight,
  'S8.5>S8.6': highlight,
};

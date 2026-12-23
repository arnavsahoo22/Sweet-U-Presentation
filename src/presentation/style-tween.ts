/** Works out how one element in two approved looks can be animated between them. */
import { sameStructure } from './scene';

const PROPERTIES = [
  'left', 'top', 'width', 'height', 'opacity', 'color', 'background-color', 'box-shadow', 'filter',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius',
  'outline-color', 'outline-width', 'outline-offset',
  'stroke', 'stroke-width', 'fill',
] as const;

export interface StyleChange {
  element: Element;
  from: Record<string, string>;
  to: Record<string, string>;
}

const camel = (property: string) => property.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

const CLEAR = 'rgba(0, 0, 0, 0)';
const withoutAlpha = (value: string) =>
  value.replace(/rgba?\(([^)]+)\)/g, (_, parts: string) => `rgba(${parts.split(',').slice(0, 3).join(',')}, 0)`);

/** "none" and "transparent" become the invisible version of the other end, so colors never pass through gray. */
function compatible(a: string, b: string): [string, string] {
  if (a === 'none' || a === CLEAR) return [withoutAlpha(b), b];
  if (b === 'none' || b === CLEAR) return [a, withoutAlpha(a)];
  return [a, b];
}

/** Lists every style difference between a live element and its (attached) target, children included. */
export function styleChanges(live: Element, target: Element): StyleChange[] {
  const changes: StyleChange[] = [];
  if (live.getAttribute('style') !== target.getAttribute('style')) {
    const now = getComputedStyle(live);
    const then = getComputedStyle(target);
    const from: Record<string, string> = {};
    const to: Record<string, string> = {};
    for (const property of PROPERTIES) {
      let a = now.getPropertyValue(property);
      let b = then.getPropertyValue(property);
      if (property === 'outline-width') {
        if (now.outlineStyle === 'none') a = '0px';
        if (then.outlineStyle === 'none') b = '0px';
      } else if (property === 'outline-color' && (now.outlineStyle === 'none' || then.outlineStyle === 'none')) {
        a = b = then.outlineStyle === 'none' ? a : b;
      }
      if (property === 'outline-width' && a !== b) from.outlineStyle = to.outlineStyle = 'solid';
      if (a === b) continue;
      if (/auto/.test(a) || /auto/.test(b)) continue;
      [from[camel(property)], to[camel(property)]] = compatible(a, b);
    }
    if (from.outlineStyle) {
      const visible = now.outlineStyle === 'none' ? then : now;
      from.outlineColor = to.outlineColor = visible.outlineColor;
      from.outlineOffset = to.outlineOffset = visible.outlineOffset;
    }
    if (Object.keys(to).length) changes.push({ element: live, from, to });
  }
  Array.from(live.children).forEach((child, i) => {
    const other = target.children[i];
    if (other) changes.push(...styleChanges(child, other));
  });
  return changes;
}

/** Type cannot be interpolated smoothly, so changes of weight, size or face need two copies. */
export function canRestyle(live: Element, target: Element): boolean {
  if (!sameStructure(live, target)) return false;
  const pairs: [Element, Element][] = [[live, target]];
  live.querySelectorAll('*').forEach((el, i) => pairs.push([el, target.querySelectorAll('*')[i]!]));
  return pairs.every(([a, b]) => {
    const hasText = Array.from(a.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim());
    if (!hasText) return true;
    const x = getComputedStyle(a);
    const y = getComputedStyle(b);
    return x.fontWeight === y.fontWeight && x.fontSize === y.fontSize && x.fontFamily === y.fontFamily
      && x.lineHeight === y.lineHeight && x.textAlign === y.textAlign;
  });
}

export interface Rect { x: number; y: number; w: number; h: number }

/** Position and size in canvas units, independent of how the canvas is scaled to the screen. */
export function rectOf(element: Element): Rect {
  const s = getComputedStyle(element);
  return { x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width), h: parseFloat(s.height) };
}

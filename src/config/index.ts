import { evidence } from './evidence';
import { media } from './media';
import { motion } from './motion';
import { timing } from './timing';

export const config = { motion, media, timing, evidence };

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Applies presentation.config.js, so a finished build can be adjusted without rebuilding. */
export function applyOverrides(target: Loose, overrides: unknown, path = ''): void {
  if (!isObject(overrides)) return;
  for (const [key, value] of Object.entries(overrides)) {
    if (!(key in target)) {
      console.warn(`presentation.config.js: "${path}${key}" is not a known setting and was ignored.`);
    } else if (isObject(target[key])) {
      applyOverrides(target[key], value, `${path}${key}.`);
    } else if (typeof value === typeof target[key]) {
      target[key] = value;
    } else {
      console.warn(`presentation.config.js: "${path}${key}" has the wrong kind of value and was ignored.`);
    }
  }
}

// Builds the whole colour set from one shop colour, always readable (WCAG AA), in light and dark mode.
import { bandImage, weaveImage } from './pattern.js?v=0a4bc90818';

// Pure functions are also used by tools/qr-lib.mjs for the print cards.

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');

/** p = share of colour a (0–1) mixed into b. */
export const mix = (a, b, p) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * p + y[i] * (1 - p))); };

const lum = h => {
  const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const inkOn = bg => (contrast('#ffffff', bg) >= 4.5 ? '#ffffff' : '#000000');

export const GOLD = '#ebcf95';

/** The shop's colour, deepened until gold reads richly on it. Any colour becomes a jewel tone. */
export function ground(brand) {
  if (!/^#[0-9a-f]{6}$/i.test(brand || '')) brand = '#0F5A35';
  for (let p = 1; p > 0; p -= 0.04) { const c = mix(brand, '#04070b', p); if (contrast(c, GOLD) >= 8) return c; }
  return '#04070b';
}

export function palette(brand, dark = false) {
  const g = ground(brand);
  const bg = dark ? mix(g, '#08090c', 0.3) : mix(g, '#ffffff', 0.055);
  const card = dark ? mix(g, '#16181d', 0.45) : '#ffffff';
  const ink = dark ? '#f1ece1' : mix(g, '#12151a', 0.3);
  return {
    sign: g, 'sign-ink': GOLD, 'sign-text': '#fbf4e4',
    brand: dark ? GOLD : g, 'brand-ink': dark ? '#1b1508' : '#f8ebcc',
    bg, card, ink,
    muted: mix(ink, bg, 0.72),
    line: mix(ink, bg, 0.15),
    edge: mix(ink, bg, 0.5),
    chip: dark ? mix(GOLD, card, 0.1) : mix(g, '#ffffff', 0.08),
    gold: dark ? GOLD : '#80591a',
    star: dark ? GOLD : '#a9771f',
  };
}

/** Applies colours and weave to the page and follows the phone's light / dark setting. */
let current = null;
export function applyTheme(brand) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  if (current) mq.removeEventListener?.('change', current);
  const root = document.documentElement.style;
  const set = () => { for (const [k, v] of Object.entries(palette(brand, mq.matches))) root.setProperty('--' + k, v); };
  set();
  root.setProperty('--patola', bandImage());
  root.setProperty('--weave', weaveImage(GOLD));
  mq.addEventListener?.('change', current = set);
}

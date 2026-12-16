// Builds the whole colour set from one shop colour, always readable (WCAG AA), in light and dark mode.
import { bandImage, weaveImage } from './pattern.js?v=645b943c7e';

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

/** The same 12 themes as SN Due Date Manager: main colour + accent. Two colours are enough, the rest is worked out. */
export const THEMES = [
  { id: 'forest', name: 'Forest green', color: '#1B7A43', accent: '#F39200' },
  { id: 'ocean', name: 'Ocean blue', color: '#0B6BB5', accent: '#F2A71B' },
  { id: 'royal', name: 'Royal navy and gold', color: '#27408B', accent: '#D9A520' },
  { id: 'teal', name: 'Teal and coral', color: '#0B7A75', accent: '#F2785C' },
  { id: 'indigo', name: 'Indigo', color: '#4B4ACF', accent: '#F5A524' },
  { id: 'plum', name: 'Plum', color: '#7B2D82', accent: '#E9A23B' },
  { id: 'maroon', name: 'Maroon and cream', color: '#8E1F3A', accent: '#D8A23A' },
  { id: 'rose', name: 'Rose', color: '#B83263', accent: '#F0A04B' },
  { id: 'saffron', name: 'Saffron', color: '#B45309', accent: '#1F8A70' },
  { id: 'coffee', name: 'Coffee', color: '#7A4E2D', accent: '#C98B2B' },
  { id: 'slate', name: 'Slate grey', color: '#3F5B77', accent: '#E08E2B' },
  { id: 'graphite', name: 'Graphite and mint', color: '#2F3B45', accent: '#2FA37C' },
];
export const MODES = ['auto', 'light', 'dark'];
const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');

/** The accent as metallic foil: lightened until it reads on a deep ground. No accent = the classic gold. */
export function foil(accent) {
  if (!isHex(accent)) return GOLD;
  for (let p = 1; p > 0; p -= 0.04) { const c = mix(accent, '#ffffff', p); if (contrast(c, '#04070b') >= 11.5) return c; }
  return '#ffffff';
}
/** Accent for text and stars on light paper: darkened until readable there. */
const onPaper = (accent, backs, need) => {
  for (let p = 1; p > 0; p -= 0.04) { const c = mix(accent, '#000000', p); if (backs.every(b => contrast(c, b) >= need)) return c; }
  return '#000000';
};

/** The shop's colour, deepened until the foil reads richly on it. Any colour becomes a jewel tone. */
export function ground(brand, ink = GOLD) {
  if (!isHex(brand)) brand = '#0F5A35';
  for (let p = 1; p > 0; p -= 0.04) { const c = mix(brand, '#04070b', p); if (contrast(c, ink) >= 8) return c; }
  return '#04070b';
}

export function palette(brand, dark = false, accent = '') {
  const own = isHex(accent), f = foil(accent), g = ground(brand, f);
  const bg = dark ? mix(g, '#08090c', 0.3) : mix(g, '#ffffff', 0.055);
  const card = dark ? mix(g, '#16181d', 0.45) : '#ffffff';
  const ink = dark ? '#f1ece1' : mix(g, '#12151a', 0.3);
  return {
    sign: g, 'sign-ink': f,
    'foil-1': own ? mix(f, '#000000', 0.72) : '#b98d42', 'foil-2': own ? mix(f, '#ffffff', 0.5) : '#f5e3b5', 'foil-3': own ? mix(f, '#000000', 0.86) : '#cda256', 'foil-4': own ? mix(f, '#ffffff', 0.4) : '#f7e9c6',
    'sign-text': '#fbf4e4',
    brand: dark ? f : g, 'brand-ink': dark ? '#1b1508' : '#f8ebcc',
    bg, card, ink,
    muted: mix(ink, bg, 0.72),
    line: mix(ink, bg, 0.15),
    edge: mix(ink, bg, 0.5),
    chip: dark ? mix(f, card, 0.1) : mix(g, '#ffffff', 0.08),
    bad: dark ? '#ffa79d' : '#a3231a',
    gold: dark ? f : own ? onPaper(accent, [bg, card], 4.8) : '#80591a',
    star: dark ? f : own ? onPaper(accent, [bg, card], 3.2) : '#a9771f',
  };
}

/** Applies a look ({ color, accent, mode }) to the page, or to one element (the small preview on the setup page). mode 'auto' follows the phone's light / dark setting. */
const following = new Map();
export function applyTheme({ color, accent, mode } = {}, target = document.documentElement) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  if (following.has(target)) mq.removeEventListener?.('change', following.get(target));
  const root = target.style;
  const set = () => {
    const dark = mode === 'dark' || (mode !== 'light' && mq.matches);
    for (const [k, v] of Object.entries(palette(color, dark, accent))) root.setProperty('--' + k, v);
    root.colorScheme = dark ? 'dark' : 'light';
  };
  set();
  root.setProperty('--foil', 'linear-gradient(100deg, var(--foil-1), var(--foil-2) 26%, var(--foil-3) 50%, var(--foil-4) 74%, var(--foil-1))');
  root.setProperty('--patola', bandImage());
  root.setProperty('--weave', weaveImage(foil(accent)));
  following.set(target, set);
  mq.addEventListener?.('change', set);
}

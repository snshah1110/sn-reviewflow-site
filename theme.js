// Builds the whole colour set from one shop colour, always readable (WCAG AA), in light and dark mode.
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

/** Moves a colour towards `to` until it reads on `bg`. */
function readable(color, bg, to, min = 4.5) {
  for (let p = 1; p >= 0; p -= 0.05) { const c = mix(color, to, p); if (contrast(c, bg) >= min) return c; }
  return to;
}

export function palette(brand, dark = false) {
  if (!/^#[0-9a-f]{6}$/i.test(brand || '')) brand = '#0F5A35';
  const bg = dark ? mix(brand, '#0e1012', 0.1) : mix(brand, '#ffffff', 0.06);
  const card = dark ? mix(brand, '#1a1d20', 0.1) : '#ffffff';
  const ink = dark ? '#eef1f3' : mix(brand, '#15181b', 0.12);
  const act = readable(brand, bg, dark ? '#ffffff' : '#000000');
  return {
    brand: act, 'brand-ink': inkOn(act),
    sign: brand, 'sign-ink': inkOn(brand),
    bg, card, ink,
    muted: mix(ink, bg, 0.7),
    line: mix(ink, bg, 0.16),
    edge: mix(ink, bg, 0.5),
    chip: mix(act, card, 0.1),
  };
}

/** Applies the palette to the page and follows the phone's light / dark setting. */
export function applyTheme(brand) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const set = () => { for (const [k, v] of Object.entries(palette(brand, mq.matches))) document.documentElement.style.setProperty('--' + k, v); };
  set();
  mq.addEventListener?.('change', set);
}

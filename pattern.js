// Patola border: the stepped diamonds of Patan's double-ikat weaving, drawn on a thread grid.
// Pure functions (strings only) – used by the pages and by the print cards (tools/qr-lib.mjs).

/** Stepped diamond outline: centre, half size in threads, thread size. */
export function diamond(cx, cy, n, u) {
  const q = [];
  for (let i = 0; i < n; i++) q.push([i, n - i], [i + 1, n - i]);   // one quarter, stair by stair
  const p = [...q.map(([x, y]) => [x, -y]), ...q.map(([x, y]) => [x, y]).reverse(), ...q.map(([x, y]) => [-x, y]), ...q.map(([x, y]) => [-x, -y]).reverse()];
  return 'M' + p.map(([x, y]) => `${+(cx + x * u).toFixed(3)} ${+(cy + y * u).toFixed(3)}`).join('L') + 'Z';
}

/** One repeat of the border, 24 x 18 threads. Use with fill-rule="evenodd". */
export const BAND = { w: 24, h: 18 };
export function bandPath(x = 0, y = 0, u = 1) {
  const X = v => x + v * u, Y = v => y + v * u, r = (a, b, w, h) => `M${X(a)} ${Y(b)}h${w * u}v${h * u}h${-w * u}z`;
  return [
    r(0, 0, 24, 1), r(0, 17, 24, 1),
    diamond(X(12), Y(9), 6, u), diamond(X(12), Y(9), 4, u), diamond(X(12), Y(9), 2, u),
    diamond(X(0), Y(9), 3, u), diamond(X(0), Y(9), 1, u), diamond(X(24), Y(9), 3, u), diamond(X(24), Y(9), 1, u),
    r(4, 3, 2, 1), r(18, 3, 2, 1), r(4, 14, 2, 1), r(18, 14, 2, 1),
  ].join('');
}

const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
export const bandImage = () => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="24" height="18" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${bandPath()}"/></svg>`);
/** All-over weave, tone on tone, for the coloured ground. */
export const weaveImage = color => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 28 28" shape-rendering="crispEdges"><path fill="${color}" fill-opacity=".055" fill-rule="evenodd" d="${diamond(14, 14, 7, 1)}${diamond(14, 14, 5, 1)}${diamond(14, 14, 2, 1)}${[[0, 0], [28, 0], [0, 28], [28, 28]].map(([x, y]) => diamond(x, y, 6, 1) + diamond(x, y, 4, 1)).join('')}"/></svg>`);

/** Ring of diamonds for the closing seal (viewBox 0 0 200 200). */
export function sealSvg() {
  const ring = Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 100 100)" fill-rule="evenodd" d="${diamond(100, 15, 4, 2)}${diamond(100, 15, 2, 2)}"/>`).join('');
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:var(--foil-1)"/><stop offset=".3" style="stop-color:var(--foil-2)"/><stop offset=".55" style="stop-color:var(--foil-3)"/><stop offset=".78" style="stop-color:var(--foil-4)"/><stop offset="1" style="stop-color:var(--foil-1)"/></linearGradient></defs><g fill="url(#foil)">${ring}</g><circle cx="100" cy="100" r="72" fill="none" stroke="url(#foil)" stroke-width="1.5"/><circle cx="100" cy="100" r="68" fill="none" stroke="url(#foil)" stroke-width=".6"/></svg>`;
}

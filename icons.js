// Small inline icons (one stroke style). Decorative: the button text or aria-label carries the meaning.
const P = {
  back: '<path d="M14 5l-7 7 7 7"/>',
  go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  out: '<path d="M8 16L18 6M9 6h9v9"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pen: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z M14 6.5l3.5 3.5"/>',
  draft: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6M9 12h6"/>',
  copy: '<path d="M9 9h11v11H9z M15 9V4H4v11h5"/>',
  redo: '<path d="M19 12a7 7 0 1 1-2-5M19 4v4h-4"/>',
  less: '<path d="M5 9h14M5 15h7"/>',
  more: '<path d="M5 7h14M5 12h14M5 17h10"/>',
  print: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>',
  save: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  share: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/>',
  pos: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.7 2.4 2.5 4 2.5s3-.8 4-2.5M9 9.5v.5M15 9.5v.5"/>',
  neu: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.2h7M9 9.5v.5M15 9.5v.5"/>',
  neg: '<circle cx="12" cy="12" r="9"/><path d="M8 16.5c1-1.7 2.4-2.5 4-2.5s3 .8 4 2.5M9 9.5v.5M15 9.5v.5"/>',
};

export function icon(name, cls = '') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', `i i-${name} ${cls}`.trim());
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = P[name] || '';
  return s;
}

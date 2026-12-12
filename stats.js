import { CONFIG } from './config.js?v=1cacf86ec9';
import { licenseState } from './license.js?v=1cacf86ec9';
import { applyTheme } from './theme.js?v=1cacf86ec9';
import { icon } from './icons.js?v=1cacf86ec9';

const app = document.getElementById('app');
const code = (new URLSearchParams(location.search).get('b') || '').toLowerCase();
const VERSION = new URL(import.meta.url).search;   // "?v=…" added on publish
let shop = null, licNote = null;
document.body.classList.add('stats');

async function loadShop() {
  try {
    shop = await (await fetch(new URL(`./b/${code}.json`, import.meta.url), { cache: 'no-cache' })).json();
    applyTheme(shop.color);
    if (shop.ownFirm) return;
    const st = await licenseState(code, shop.license);
    const txt = st.state === 'active' ? (st.daysLeft <= 7 ? `Your SN ReviewFlow plan ends on ${st.expiry} (${st.daysLeft} day(s) left). Please renew to keep your review page running.` : null)
      : st.state === 'grace' ? `Your SN ReviewFlow plan ended on ${st.expiry}. The review page will stop in a few days – please renew now.`
      : 'Your SN ReviewFlow plan is not active, so the review page is switched off. Please contact S N Enterprise to renew.';
    if (txt) licNote = txt;
  } catch { /* stats still work without this */ }
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) n.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return n;
}

async function ask(pin) {
  const r = await fetch(CONFIG.STATS_URL, { method: 'POST', body: JSON.stringify({ token: CONFIG.STATS_TOKEN, kind: 'stats', b: code, pin }) });
  return r.json();
}

function login(error) {
  const pin = el('input', { id: 'pin', type: 'password', inputmode: 'numeric', autocomplete: 'off', 'aria-describedby': error ? 'pin-err' : null });
  const go = el('button', { type: 'submit', class: 'btn primary' }, 'Show my stats');
  const form = el('form', { onsubmit: async e => {
    e.preventDefault(); if (!pin.value.trim()) return pin.focus();
    go.disabled = true; go.textContent = 'Opening…';
    try { const d = await ask(pin.value.trim()); if (!d.ok) return login(d.error === 'pin' ? 'That PIN is not right. Please check it and try again.' : 'Could not load your stats. Please try again.'); show(d); window.scrollTo(0, 0); }
    catch { login('No connection. Please check your internet and try again.'); }
  } }, el('label', { for: 'pin' }, 'Your stats PIN'), pin, error ? el('p', { id: 'pin-err', class: 'err', role: 'alert' }, error) : null, go);
  app.replaceChildren(el('div', { class: 'pin' },
    el('div', { class: 'board' }, el('h1', {}, (shop && shop.name) || 'Review stats')),
    el('div', { class: 'slip' }, form),
    el('p', { class: 'note' }, 'S N Enterprise gave you this PIN. Lost it? Ask them for it.')));
  pin.focus();
}

const sum = (days, k) => days.reduce((a, d) => a + (d[k] || 0), 0);
const num = n => n.toLocaleString('en-IN');
const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
const ist = t => new Date(t + 330 * 6e4).toISOString().slice(0, 10);   // the sheet counts in India time
const dayText = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const rows = (list, max) => el('div', { class: 'rows' }, list.map(([name, n]) => el('div', { class: 'r' },
  el('span', {}, name), el('span', { class: 'n' }, num(n)),
  el('div', { class: 'track', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.min(100, Math.round(n / Math.max(1, max) * 100))}%` })))));

function show(data, range = 30) {
  const now = Date.now();
  const dates = Array.from({ length: range }, (_, i) => ist(now - (range - 1 - i) * 864e5));
  const days = data.days.filter(d => d.date >= dates[0]);
  const visits = sum(days, 'visit'), opened = sum(days, 'google_click');
  const rated = [1, 2, 3, 4, 5].map(r => sum(days, 'r' + r));
  const gave = rated.reduce((a, b) => a + b, 0);
  const perDay = dates.map(d => sum(days.filter(x => x.date === d), 'visit'));
  const top = Math.max(1, ...perDay);

  const period = el('div', { class: 'seg period', role: 'group', 'aria-label': 'Period' }, [7, 30, 90].map(n =>
    el('button', { type: 'button', 'aria-pressed': String(n === range), onclick: () => show(data, n) }, `${n} days`)));

  app.replaceChildren(...[
    el('header', { class: 'board' }, el('h1', {}, data.name || code), el('p', {}, 'Review page stats')),
    data.active === false ? el('p', { class: 'err', role: 'alert', style: 'margin-top:18px' }, 'This account is not active. Please contact S N Enterprise.') : null,
    licNote ? el('p', { class: 'err', role: 'alert', style: 'margin-top:18px' }, licNote) : null,
    period,
    visits
      ? el('p', { class: 'lead' }, el('b', {}, plural(visits, 'visit', 'visits')), '. ', el('b', {}, num(opened)), ' went on to your Google review page.')
      : el('p', { class: 'lead' }, `No visits in the last ${range} days. Put your card on the counter to start.`),
    el('p', { class: 'note' }, 'Google does not tell us who finally posted. See posted reviews in your Google Business Profile.'),

    visits ? el('section', { class: 'part' }, el('h2', {}, 'Visits each day'),
      el('div', { class: 'days', role: 'img', 'aria-label': `Visits per day, highest ${top}` }, perDay.map((n, i) =>
        el('i', { class: n ? null : 'zero', style: `height:${Math.round(n / top * 100)}%`, title: `${dayText(dates[i])}: ${plural(n, 'visit', 'visits')}` }))),
      el('div', { class: 'ends' }, el('span', {}, dayText(dates[0])), el('span', {}, `Busiest day: ${num(top)}`), el('span', {}, 'Today'))) : null,

    visits ? el('div', { class: 'cols' },
      el('section', { class: 'part' }, el('h2', {}, 'How far people got'),
        rows([['Opened your page', visits], ['Chose a language', sum(days, 'language')], ['Gave stars', gave],
          ['Chose how to review', sum(days, 'ai') + sum(days, 'own') + sum(days, 'rating_only')], ['Opened Google', opened]], visits)),
      el('section', { class: 'part' }, el('h2', {}, 'Stars on your page'),
        el('div', { class: 'rows stars-rows' }, [5, 4, 3, 2, 1].map(r => el('div', { class: 'r' },
          el('span', { class: 'mini', role: 'img', 'aria-label': plural(r, 'star', 'stars') }, [1, 2, 3, 4, 5].map(i => icon('star', i <= r ? 'on' : ''))),
          el('div', { class: 'track', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.round(rated[r - 1] / Math.max(1, ...rated) * 100)}%` })),
          el('span', { class: 'n' }, num(rated[r - 1]))))),
        el('p', { class: 'note', style: 'margin-top:10px' }, `${plural(sum(days, 'rating_skipped'), 'visitor', 'visitors')} skipped the stars.`)),
      el('section', { class: 'part' }, el('h2', {}, 'How they reviewed'),
        rows([['Took help writing', sum(days, 'ai')], ['Wrote it themselves', sum(days, 'own')], ['Stars only', sum(days, 'rating_only')], ['Approved their text', sum(days, 'approved')]],
          Math.max(sum(days, 'ai'), sum(days, 'own'), sum(days, 'rating_only'), sum(days, 'approved'))))) : null,
    qrSection(data.name || code),
  ].filter(Boolean));
}

/** A print card as a 300 dpi picture: opens on every phone, goes on WhatsApp, and any printer shop can use it. */
async function cardPicture(src) {
  const svg = await (await fetch(src)).text();
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = el('canvas', { width: 1240, height: 1748 });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('picture'))), 'image/png'));
}

function saveAs(href, name) { const a = el('a', { href, download: name }); document.body.append(a); a.click(); a.remove(); }

function qrSection(name) {
  const PLACES = [['counter', 'Counter'], ['table', 'Table'], ['packaging', 'Packaging']];
  const file = f => `qr/${code}/${f}${VERSION}`;
  const page = new URL(`r/${code}/?src=whatsapp`, document.baseURI).href;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(`Thank you for choosing ${name}! We would love to hear about your experience: ${page}`);
  let place = 'counter';
  const img = el('img', { alt: '' });
  const btn = (ic, text, onclick, cls = '') => el('button', { type: 'button', class: 'btn ' + cls, onclick }, icon(ic), text);
  const tabs = el('div', { class: 'seg', role: 'group', 'aria-label': 'Where will you put the card?' }, PLACES.map(([id, label]) =>
    el('button', { type: 'button', onclick: () => pick(id) }, label)));
  function pick(id) {
    place = id; img.src = file(`card-${id}-A6.svg`); img.alt = `Print card for ${name}: ${id}`;
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(PLACES[i][0] === id)));
  }
  pick(place);

  const saveCard = btn('save', 'Save card as picture', async () => {
    try { const u = URL.createObjectURL(await cardPicture(file(`card-${place}-A6.svg`))); saveAs(u, `${code}-card-${place}.png`); setTimeout(() => URL.revokeObjectURL(u), 1e4); }
    catch { saveAs(file(`card-${place}-A6.svg`), `${code}-card-${place}.svg`); }
  }, 'primary');
  const print = btn('print', 'Print card', () => {
    const w = window.open('', '_blank');
    if (!w) return saveCard.click();
    w.document.title = `${name} – ${place} card`;
    const s = w.document.createElement('style'); s.textContent = '@page{size:105mm 148mm;margin:0}body{margin:0}img{display:block;width:105mm;height:148mm}';
    const i = w.document.createElement('img'); i.onload = () => { w.focus(); w.print(); }; i.src = new URL(file(`card-${place}-A6.svg`), document.baseURI).href;
    w.document.head.append(s); w.document.body.append(i);
  });

  return el('section', { class: 'part', id: 'qr' }, el('h2', {}, 'Your QR codes'),
    el('p', { class: 'muted' }, 'Put the card where your old Google review QR was.'),
    el('div', { class: 'qr' }, el('figure', {}, img),
      el('div', { class: 'do' }, tabs,
        el('p', { class: 'muted' }, 'Postcard size (A6). Print it yourself, or send the picture to a printer shop.'),
        saveCard, print, btn('save', 'Save only the QR', () => saveAs(file(`qr-${place}.png`), `${code}-qr-${place}.png`)),
        el('a', { class: 'btn', href: wa, target: '_blank', rel: 'noopener' }, icon('share'), 'Send review link on WhatsApp'))));
}

if (!code || !CONFIG.STATS_URL) app.replaceChildren(el('h2', { style: 'margin:auto 0' }, !code ? 'This stats link is incomplete.' : 'Stats are not switched on yet.'));
else { await loadShop(); login(); }

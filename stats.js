import { CONFIG } from './config.js?v=f089aee224';
import { licenseState } from './license.js?v=f089aee224';
import { applyTheme } from './theme.js?v=f089aee224';
import { icon } from './icons.js?v=f089aee224';

const TEXT = {
  en: {
    title: 'Review page stats', pin: 'Your stats PIN', show: 'Show my stats', opening: 'Opening…',
    badPin: 'That PIN is not right. Please check it and try again.', noLoad: 'Could not load your stats. Please try again.', offline: 'No connection. Please check your internet and try again.',
    lost: 'S N Enterprise gave you this PIN. Lost it? Ask them for it.', inactive: 'This account is not active. Please contact S N Enterprise.',
    days: n => `${n} days`, period: 'Period', visits: n => (n === 1 ? 'visit' : 'visits'), toGoogle: n => `${n} opened your Google review page`,
    none: n => `No visits in the last ${n} days. Put your card on the counter to start.`,
    google: 'Google does not tell us who finally posted. See posted reviews in your Google Business Profile.',
    perDay: 'Visits each day', busiest: 'Busiest day', today: 'Today', far: 'How far people got',
    steps: ['Opened your page', 'Chose a language', 'Gave stars', 'Chose how to review', 'Opened Google'],
    stars: 'Stars on your page', skipped: n => `${n} skipped the stars`, how: 'How they reviewed', ways: ['Took help writing', 'Wrote it themselves', 'Stars only', 'Approved their text'],
    qr: 'Your QR codes', qrHint: 'Put the card where your old Google review QR was.', where: 'Where will you put the card?', places: ['Counter', 'Table', 'Packaging'],
    size: 'Postcard size (A6). Print it yourself, or send the picture to a printer shop.', saveCard: 'Save card as picture', print: 'Print card', saveQr: 'Save only the QR', wa: 'Send review link on WhatsApp',
    badLink: 'This stats link is incomplete.', off: 'Stats are not switched on yet.',
  },
  gu: {
    title: 'રિવ્યૂ પેજના આંકડા', pin: 'તમારો PIN', show: 'આંકડા બતાવો', opening: 'ખૂલે છે…',
    badPin: 'PIN ખોટો છે. તપાસીને ફરી પ્રયત્ન કરો.', noLoad: 'આંકડા ખૂલ્યા નહીં. ફરી પ્રયત્ન કરો.', offline: 'ઇન્ટરનેટ કનેક્શન નથી. તપાસીને ફરી પ્રયત્ન કરો.',
    lost: 'આ PIN તમને S N Enterprise એ આપ્યો છે. ખોવાઈ ગયો હોય તો તેમની પાસેથી મેળવો.', inactive: 'આ એકાઉન્ટ ચાલુ નથી. S N Enterprise નો સંપર્ક કરો.',
    days: n => `${n} દિવસ`, period: 'સમયગાળો', visits: () => 'મુલાકાત', toGoogle: n => `${n} વખત Google રિવ્યૂ પેજ ખૂલ્યું`,
    none: n => `છેલ્લા ${n} દિવસમાં કોઈ મુલાકાત નથી. શરૂ કરવા કાર્ડ કાઉન્ટર પર મૂકો.`,
    google: 'છેલ્લે કોણે પોસ્ટ કર્યું તે Google જણાવતું નથી. પોસ્ટ થયેલા રિવ્યૂ તમારી Google Business Profile માં જુઓ.',
    perDay: 'રોજની મુલાકાત', busiest: 'સૌથી વધુ', today: 'આજે', far: 'લોકો ક્યાં સુધી પહોંચ્યા',
    steps: ['પેજ ખોલ્યું', 'ભાષા પસંદ કરી', 'સ્ટાર આપ્યા', 'રિવ્યૂની રીત પસંદ કરી', 'Google ખોલ્યું'],
    stars: 'તમારા પેજ પર મળેલા સ્ટાર', skipped: n => `${n} વખત સ્ટાર આપ્યા વગર આગળ વધ્યા`, how: 'રિવ્યૂ કેવી રીતે આપ્યો', ways: ['લખવામાં મદદ લીધી', 'જાતે લખ્યો', 'ફક્ત સ્ટાર', 'લખાણ મંજૂર કર્યું'],
    qr: 'તમારા QR કોડ', qrHint: 'જ્યાં જૂનો Google રિવ્યૂ QR હતો ત્યાં આ કાર્ડ મૂકો.', where: 'કાર્ડ ક્યાં મૂકશો?', places: ['કાઉન્ટર', 'ટેબલ', 'પેકિંગ'],
    size: 'પોસ્ટકાર્ડ સાઇઝ (A6). જાતે પ્રિન્ટ કરો અથવા ફોટો પ્રિન્ટરની દુકાને મોકલો.', saveCard: 'કાર્ડનો ફોટો સેવ કરો', print: 'કાર્ડ પ્રિન્ટ કરો', saveQr: 'ફક્ત QR સેવ કરો', wa: 'WhatsApp પર રિવ્યૂ લિંક મોકલો',
    badLink: 'આ લિંક અધૂરી છે.', off: 'આંકડા હજી ચાલુ નથી.',
  },
};
let lang = 'en';
try { if (localStorage.getItem('rf-lang') === 'gu') lang = 'gu'; } catch { /* private window */ }
document.documentElement.lang = lang;
const t = () => TEXT[lang];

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

const band = () => el('div', { class: 'band', 'aria-hidden': 'true' });
const shopTitle = name => (lang === 'gu' && shop && shop.nameGu) || name || (shop && shop.name) || t().title;

/** Cover strip with the shop's name and the English / Gujarati switch. */
function cover(name, again) {
  return el('header', { class: 'cover' }, band(),
    el('div', { class: 'in' }, el('div', {}, el('h1', {}, shopTitle(name)), el('p', {}, t().title)),
      el('div', { class: 'tongue', role: 'group', 'aria-label': 'Language / ભાષા' }, [['en', 'English'], ['gu', 'ગુજરાતી']].map(([c, l]) =>
        el('button', { type: 'button', lang: c, 'aria-pressed': String(c === lang), onclick: () => {
          lang = c; document.documentElement.lang = c; try { localStorage.setItem('rf-lang', c); } catch { /* private window */ } again();
        } }, l)))), band());
}

function login(error) {
  const pin = el('input', { id: 'pin', type: 'password', inputmode: 'numeric', autocomplete: 'off', 'aria-describedby': error ? 'pin-err' : null });
  const go = el('button', { type: 'submit', class: 'btn primary' }, t().show);
  const form = el('form', { onsubmit: async e => {
    e.preventDefault(); if (!pin.value.trim()) return pin.focus();
    go.disabled = true; go.textContent = t().opening;
    try { const d = await ask(pin.value.trim()); if (!d.ok) return login(d.error === 'pin' ? 'badPin' : 'noLoad'); show(d); window.scrollTo(0, 0); }
    catch { login('offline'); }
  } }, el('label', { for: 'pin' }, t().pin), pin, error ? el('p', { id: 'pin-err', class: 'err', role: 'alert' }, t()[error]) : null, go);
  app.replaceChildren(cover(null, () => login(error)), el('div', { class: 'pin' }, el('div', { class: 'slip' }, form), el('p', { class: 'note' }, t().lost)));
  pin.focus();
}

const sum = (days, k) => days.reduce((a, d) => a + (d[k] || 0), 0);
const num = n => n.toLocaleString('en-IN');
const ist = ms => new Date(ms + 330 * 6e4).toISOString().slice(0, 10);   // the sheet counts in India time
const dayText = d => new Date(d + 'T00:00:00').toLocaleDateString(lang === 'gu' ? 'gu-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'short' });

const rows = (names, values, max) => el('div', { class: 'rows' }, names.map((name, i) => el('div', { class: 'r' },
  el('span', {}, name), el('span', { class: 'n' }, num(values[i])),
  el('div', { class: 'track', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.min(100, Math.round(values[i] / Math.max(1, max) * 100))}%` })))));

function show(data, range = 30) {
  const now = Date.now();
  const dates = Array.from({ length: range }, (_, i) => ist(now - (range - 1 - i) * 864e5));
  const days = data.days.filter(d => d.date >= dates[0]);
  const visits = sum(days, 'visit'), opened = sum(days, 'google_click');
  const rated = [1, 2, 3, 4, 5].map(r => sum(days, 'r' + r));
  const ways = ['ai', 'own', 'rating_only', 'approved'].map(k => sum(days, k));
  const perDay = dates.map(d => sum(days.filter(x => x.date === d), 'visit'));
  const top = Math.max(1, ...perDay);
  const alert = text => el('p', { class: 'err', role: 'alert', style: 'margin-top:20px' }, text);

  app.replaceChildren(...[
    cover(data.name, () => show(data, range)),
    data.active === false ? alert(t().inactive) : null,
    licNote ? alert(licNote) : null,
    el('div', { class: 'seg period', role: 'group', 'aria-label': t().period }, [7, 30, 90].map(n =>
      el('button', { type: 'button', 'aria-pressed': String(n === range), onclick: () => show(data, n) }, t().days(n)))),
    visits ? el('div', { class: 'lead' }, el('p', { class: 'big' }, el('b', {}, num(visits)), ' ', t().visits(visits)), el('p', { class: 'next' }, t().toGoogle(num(opened))))
      : el('div', { class: 'lead' }, el('p', { class: 'next' }, t().none(range))),
    el('p', { class: 'note' }, t().google),

    visits ? el('section', { class: 'part' }, el('h2', {}, t().perDay),
      el('div', { class: 'days', role: 'img', 'aria-label': `${t().perDay}. ${t().busiest}: ${top}` }, perDay.map((n, i) =>
        el('i', { class: n ? null : 'zero', style: `height:${Math.round(n / top * 100)}%`, title: `${dayText(dates[i])}: ${num(n)}` }))),
      el('div', { class: 'ends' }, el('span', {}, dayText(dates[0])), el('span', {}, `${t().busiest}: ${num(top)}`), el('span', {}, t().today))) : null,

    visits ? el('div', { class: 'cols' },
      el('section', { class: 'part' }, el('h2', {}, t().far),
        rows(t().steps, [visits, sum(days, 'language'), rated.reduce((a, b) => a + b, 0), ways[0] + ways[1] + ways[2], opened], visits)),
      el('section', { class: 'part' }, el('h2', {}, t().stars),
        el('div', { class: 'rows stars-rows' }, [5, 4, 3, 2, 1].map(r => el('div', { class: 'r' },
          el('span', { class: 'mini', role: 'img', 'aria-label': `${r} / 5` }, [1, 2, 3, 4, 5].map(i => icon('star', i <= r ? 'on' : ''))),
          el('div', { class: 'track', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.round(rated[r - 1] / Math.max(1, ...rated) * 100)}%` })),
          el('span', { class: 'n' }, num(rated[r - 1]))))),
        el('p', { class: 'note', style: 'margin-top:10px' }, t().skipped(num(sum(days, 'rating_skipped'))))),
      el('section', { class: 'part' }, el('h2', {}, t().how), rows(t().ways, ways, Math.max(...ways)))) : null,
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
  const PLACES = ['counter', 'table', 'packaging'].map((id, i) => [id, t().places[i]]);
  const file = f => `qr/${code}/${f}${VERSION}`;
  const page = new URL(`r/${code}/?src=whatsapp`, document.baseURI).href;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(`Thank you for choosing ${name}. Please tell us about your experience.\nતમારો અનુભવ જણાવશો.\n${page}`);
  let place = 'counter';
  const img = el('img', { alt: '' });
  const btn = (ic, text, onclick, cls = '') => el('button', { type: 'button', class: 'btn ' + cls, onclick }, icon(ic), text);
  const tabs = el('div', { class: 'seg', role: 'group', 'aria-label': t().where }, PLACES.map(([id, label]) =>
    el('button', { type: 'button', onclick: () => pick(id) }, label)));
  function pick(id) {
    place = id; img.src = file(`card-${id}-A6.svg`); img.alt = `Print card for ${name}: ${id}`;
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(PLACES[i][0] === id)));
  }
  pick(place);

  const saveCard = btn('save', t().saveCard, async () => {
    try { const u = URL.createObjectURL(await cardPicture(file(`card-${place}-A6.svg`))); saveAs(u, `${code}-card-${place}.png`); setTimeout(() => URL.revokeObjectURL(u), 1e4); }
    catch { saveAs(file(`card-${place}-A6.svg`), `${code}-card-${place}.svg`); }
  }, 'primary');
  const print = btn('print', t().print, () => {
    const w = window.open('', '_blank');
    if (!w) return saveCard.click();
    w.document.title = `${name} – ${place} card`;
    const s = w.document.createElement('style'); s.textContent = '@page{size:105mm 148mm;margin:0}body{margin:0}img{display:block;width:105mm;height:148mm}';
    const i = w.document.createElement('img'); i.onload = () => { w.focus(); w.print(); }; i.src = new URL(file(`card-${place}-A6.svg`), document.baseURI).href;
    w.document.head.append(s); w.document.body.append(i);
  });

  return el('section', { class: 'part', id: 'qr' }, el('h2', {}, t().qr),
    el('p', { class: 'muted' }, t().qrHint),
    el('div', { class: 'qr' }, el('figure', {}, img),
      el('div', { class: 'do' }, tabs,
        el('p', { class: 'muted' }, t().size),
        saveCard, print, btn('save', t().saveQr, () => saveAs(file(`qr-${place}.png`), `${code}-qr-${place}.png`)),
        el('a', { class: 'btn', href: wa, target: '_blank', rel: 'noopener' }, icon('share'), t().wa))));
}

if (!code || !CONFIG.STATS_URL) app.replaceChildren(el('h2', { style: 'margin:auto 0' }, !code ? t().badLink : t().off));
else { await loadShop(); login(); }

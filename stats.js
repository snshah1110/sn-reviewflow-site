import { CONFIG } from './config.js?v=645b943c7e';
import { shopState } from './license.js?v=645b943c7e';
import { applyTheme } from './theme.js?v=645b943c7e';
import { icon } from './icons.js?v=645b943c7e';
import { saveAs, saveCard as saveCardAs, printCard } from './cards.js?v=645b943c7e';

const TEXT = {
  en: {
    title: 'Review page stats', pin: 'Your stats PIN', show: 'Show my stats', opening: 'Opening…',
    badPin: 'That PIN is not right. Please check it and try again.', noLoad: 'Could not load your stats. Please try again.', offline: 'No connection. Please check your internet and try again.',
    lost: 'S N Enterprise gave you this PIN. Lost it? Ask them for it.', inactive: 'This account is not active. Please contact S N Enterprise.',
    days: n => `${n} days`, period: 'Period', visits: n => (n === 1 ? 'visit' : 'visits'),
    none: n => `No visits in the last ${n} days. Put your card on the counter to start.`,
    google: 'Google does not tell us who finally posted. See posted reviews in your Google Business Profile.',
    result: 'Your results', gave: 'gave stars', avg: 'average stars', went: 'went to Google', ofVisitors: p => `${p}% of visits`, best: 'best day', fromN: n => `from ${n} ratings`,
    more: (n, d) => `${n} more visits than the ${d} days before`, less: (n, d) => `${n} fewer visits than the ${d} days before`, same: d => `Same number of visits as the ${d} days before`,
    total: (v, g, d) => `Since ${d}: page opened ${v} times, Google opened ${g} times.`,
    story: (v, r, g, d) => `In the last ${d} days your page was opened ${v} times. Stars were given ${r} times, and ${g} times the customer went on to Google to post.`,
    from: 'Where they came from', sources: ['Counter card', 'Table card', 'Packaging card', 'Website', 'WhatsApp'],
    ending: (d, n) => `Your SN ReviewFlow plan ends on ${d} (${n === 1 ? 'last day' : n + ' days left'}). Please renew to keep your review page running.`,
    ended: d => `Your SN ReviewFlow plan ended on ${d}. The review page will stop in a few days. Please renew now.`,
    off: 'Your SN ReviewFlow plan is not active, so the review page is switched off. Please contact S N Enterprise to renew.',
    perDay: 'Visits each day', busiest: 'Busiest day', today: 'Today', far: 'How far people got',
    steps: ['Opened your page', 'Gave stars', 'Opened Google'],
    stars: 'Stars on your page', skipped: n => `${n} skipped the stars`, how: 'How they reviewed', ways: ['Took help writing', 'Wrote it themselves', 'Stars only', 'Approved their text'],
    qr: 'Your QR codes', qrHint: 'Put the card where your old Google review QR was.', where: 'Where will you put the card?', places: ['Counter', 'Table', 'Packaging'],
    size: 'Postcard size (A6). Print it yourself, or send the picture to a printer shop.', saveCard: 'Save card as picture', print: 'Print card', saveQr: 'Save only the QR', wa: 'Send review link on WhatsApp',
    badLink: 'This stats link is incomplete.', off: 'Stats are not switched on yet.',
  },
  gu: {
    title: 'રિવ્યૂ પેજના આંકડા', pin: 'તમારો PIN', show: 'આંકડા બતાવો', opening: 'ખૂલે છે…',
    badPin: 'PIN ખોટો છે. તપાસીને ફરી પ્રયત્ન કરો.', noLoad: 'આંકડા ખૂલ્યા નહીં. ફરી પ્રયત્ન કરો.', offline: 'ઇન્ટરનેટ કનેક્શન નથી. તપાસીને ફરી પ્રયત્ન કરો.',
    lost: 'આ PIN તમને S N Enterprise એ આપ્યો છે. ખોવાઈ ગયો હોય તો તેમની પાસેથી મેળવો.', inactive: 'આ એકાઉન્ટ ચાલુ નથી. S N Enterprise નો સંપર્ક કરો.',
    days: n => `${n} દિવસ`, period: 'સમયગાળો', visits: () => 'મુલાકાત',
    none: n => `છેલ્લા ${n} દિવસમાં કોઈ મુલાકાત નથી. શરૂ કરવા કાર્ડ કાઉન્ટર પર મૂકો.`,
    google: 'છેલ્લે કોણે પોસ્ટ કર્યું તે Google જણાવતું નથી. પોસ્ટ થયેલા રિવ્યૂ તમારી Google Business Profile માં જુઓ.',
    result: 'તમારું પરિણામ', gave: 'સ્ટાર આપ્યા', avg: 'સરેરાશ સ્ટાર', went: 'Google પર ગયા', ofVisitors: p => `મુલાકાતના ${p}%`, best: 'સૌથી સારો દિવસ', fromN: n => `${n} રેટિંગ પરથી`,
    more: (n, d) => `અગાઉના ${d} દિવસ કરતાં ${n} મુલાકાત વધુ`, less: (n, d) => `અગાઉના ${d} દિવસ કરતાં ${n} મુલાકાત ઓછી`, same: d => `અગાઉના ${d} દિવસ જેટલી જ મુલાકાત`,
    total: (v, g, d) => `${d} થી અત્યાર સુધી: પેજ ${v} વખત ખૂલ્યું, Google ${g} વખત ખૂલ્યું.`,
    story: (v, r, g, d) => `છેલ્લા ${d} દિવસમાં તમારું પેજ ${v} વખત ખૂલ્યું. ${r} વખત સ્ટાર મળ્યા અને ${g} વખત ગ્રાહક પોસ્ટ કરવા Google પર ગયા.`,
    from: 'ક્યાંથી આવ્યા', sources: ['કાઉન્ટર કાર્ડ', 'ટેબલ કાર્ડ', 'પેકિંગ કાર્ડ', 'વેબસાઇટ', 'WhatsApp'],
    ending: (d, n) => `તમારો SN ReviewFlow પ્લાન ${d} ના રોજ પૂરો થાય છે (${n === 1 ? 'છેલ્લો દિવસ' : n + ' દિવસ બાકી'}). રિવ્યૂ પેજ ચાલુ રાખવા રિન્યૂ કરાવો.`,
    ended: d => `તમારો SN ReviewFlow પ્લાન ${d} ના રોજ પૂરો થયો. રિવ્યૂ પેજ થોડા દિવસમાં બંધ થશે. હમણાં જ રિન્યૂ કરાવો.`,
    off: 'તમારો SN ReviewFlow પ્લાન ચાલુ નથી, એટલે રિવ્યૂ પેજ બંધ છે. રિન્યૂ કરાવવા S N Enterprise નો સંપર્ક કરો.',
    perDay: 'રોજની મુલાકાત', busiest: 'સૌથી વધુ', today: 'આજે', far: 'લોકો ક્યાં સુધી પહોંચ્યા',
    steps: ['પેજ ખોલ્યું', 'સ્ટાર આપ્યા', 'Google ખોલ્યું'],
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
    applyTheme(shop);
    if (shop.ownFirm) return;
    const st = await shopState(shop);
    const end = (st.expiry || '').split('-').reverse().join('-');
    licNote = st.state === 'active' ? (st.daysLeft <= 7 ? () => t().ending(end, st.daysLeft) : null) : st.state === 'grace' ? () => t().ended(end) : () => t().off;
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
  const given = rated.reduce((a, b) => a + b, 0), stars = rated.reduce((a, n, i) => a + n * (i + 1), 0);
  const pct = n => Math.min(100, Math.round(n / Math.max(1, visits) * 100));
  const before = sum(data.days.filter(d => d.date < dates[0] && d.date >= ist(now - (2 * range - 1) * 864e5)), 'visit');
  const change = !before ? null : visits > before ? t().more(num(visits - before), range) : visits < before ? t().less(num(before - visits), range) : t().same(range);
  const sources = ['counter', 'table', 'packaging', 'website', 'whatsapp'].map(k => sum(days, 'src_' + k));
  const tile = (n, name, sub) => el('div', {}, el('b', {}, n), el('span', {}, name), el('small', {}, sub));
  const longDay = d => new Date(d + 'T00:00:00').toLocaleDateString(lang === 'gu' ? 'gu-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const alert = text => el('p', { class: 'err', role: 'alert', style: 'margin-top:20px' }, text);

  app.replaceChildren(...[
    cover(data.name, () => show(data, range)),
    data.active === false ? alert(t().inactive) : null,
    licNote ? alert(licNote()) : null,
    el('div', { class: 'seg period', role: 'group', 'aria-label': t().period }, [7, 30, 90].map(n =>
      el('button', { type: 'button', 'aria-pressed': String(n === range), onclick: () => show(data, n) }, t().days(n)))),
    visits ? el('div', { class: 'lead' }, el('p', { class: 'big' }, el('b', {}, num(visits)), ' ', t().visits(visits)), change ? el('p', { class: 'next' }, change) : null)
      : el('div', { class: 'lead' }, el('p', { class: 'next' }, t().none(range))),
    visits ? el('section', { class: 'result', 'aria-label': t().result },
      el('div', { class: 'tiles' },
        tile(num(given), t().gave, t().ofVisitors(pct(given))),
        tile(given ? (stars / given).toFixed(1) : '–', t().avg, t().fromN(num(given))),
        tile(num(opened), t().went, t().ofVisitors(pct(opened))),
        tile(dayText(dates[perDay.indexOf(top)]), t().best, `${num(top)} ${t().visits(top)}`)),
      el('p', { class: 'story' }, t().story(num(visits), num(given), num(opened), range))) : null,
    data.total && data.total.visit ? el('p', { class: 'since' }, t().total(num(data.total.visit), num(data.total.google_click || 0), longDay(data.since))) : null,
    el('p', { class: 'note' }, t().google),

    visits ? el('section', { class: 'part' }, el('h2', {}, t().perDay),
      el('div', { class: 'days', role: 'img', 'aria-label': `${t().perDay}. ${t().busiest}: ${top}` }, perDay.map((n, i) =>
        el('i', { class: n ? null : 'zero', style: `height:${Math.round(n / top * 100)}%`, title: `${dayText(dates[i])}: ${num(n)}` }))),
      el('div', { class: 'ends' }, el('span', {}, dayText(dates[0])), el('span', {}, `${t().busiest}: ${num(top)}`), el('span', {}, t().today))) : null,

    visits ? el('div', { class: 'cols' },
      el('section', { class: 'part' }, el('h2', {}, t().far),
        rows(t().steps, [visits, rated.reduce((a, b) => a + b, 0), opened], visits)),
      el('section', { class: 'part' }, el('h2', {}, t().stars),
        el('div', { class: 'rows stars-rows' }, [5, 4, 3, 2, 1].map(r => el('div', { class: 'r' },
          el('span', { class: 'mini', role: 'img', 'aria-label': `${r} / 5` }, [1, 2, 3, 4, 5].map(i => icon('star', i <= r ? 'on' : ''))),
          el('div', { class: 'track', 'aria-hidden': 'true' }, el('i', { style: `width:${Math.round(rated[r - 1] / Math.max(1, ...rated) * 100)}%` })),
          el('span', { class: 'n' }, num(rated[r - 1]))))),
        el('p', { class: 'note', style: 'margin-top:10px' }, t().skipped(num(sum(days, 'rating_skipped'))))),
      el('section', { class: 'part' }, el('h2', {}, t().how), rows(t().ways, ways, Math.max(...ways))),
      sources.some(Boolean) ? el('section', { class: 'part' }, el('h2', {}, t().from), rows(t().sources, sources, Math.max(...sources))) : null) : null,
    qrSection(data.name || code),
  ].filter(Boolean));
}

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

  const saveCard = btn('save', t().saveCard, () => saveCardAs(file(`card-${place}-A6.svg`), `${code}-card-${place}`), 'primary');
  const print = btn('print', t().print, () => { if (!printCard(file(`card-${place}-A6.svg`), `${name} – ${place} card`)) saveCard.click(); });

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

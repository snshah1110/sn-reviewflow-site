// Form a new client fills in from the private link. The details go to the owner's private sheet; nothing is published from here.
import { CONFIG } from './config.js?v=3c54dc32ea';
import { mobileFrom, typeFromCategory } from './place.js?v=3c54dc32ea';
import { THEMES, applyTheme, foil, ground } from './theme.js?v=3c54dc32ea';

const T = {
  en: {
    title: 'Your business details', sub: 'SN ReviewFlow by S N Enterprise',
    intro: 'Fill this once. We make your own Google review page and QR card, free for 3 days.',
    biz: 'Your business', name: 'Business name in English', nameH: 'As written on your board', nameGu: 'Business name in Gujarati', nameGuH: 'Leave empty and we will write it', type: 'Type of business',
    google: 'Google link of your business', googleH: 'Paste it first. We fill in the rest from Google.', looking: 'Looking at Google…', found: 'Found on Google:', check: 'Is this your business? Please check the details below.',
    how: 'How do I find this link?', steps: ['Open Google Maps and search for your business name.', 'Tap your business, then tap Share.', 'Tap Copy link, come back here and paste it.'],
    items: s => (s ? 'What do you sell?' : 'What services do you give?'), itemsH: 'Customers tick what they took. Untick what you do not have.', more: 'Anything else', moreH: 'Separate with commas',
    look: 'Colour of your page', classic: 'Green and gold',
    you: 'Your details', person: 'Your name', mobile: 'WhatsApp number', mobileH: 'We send your page and QR card here',
    agree: 'I own or manage this business. S N Enterprise may make its review page and keep these details for that.',
    send: 'Send my details', sending: 'Sending…',
    eName: 'Please write the business name.', eGoogle: 'Please paste the Google link of your business.', eGoogleBad: 'This is not a Google link. Please copy it again from Google Maps.', ePerson: 'Please write your name.', eMobile: 'Please write your 10-digit mobile number.', eAgree: 'Please tick this box to send.',
    noLink: 'This link is not complete or is no longer valid. Please ask S N Enterprise for a new link.', full: 'We have many requests right now. Please try again tomorrow.', offline: 'Could not send. Please check your internet and press Send again. Nothing you wrote is lost.',
    doneH: 'Thank you', done: n => `We have received the details of ${n}.`, next: 'Your review page is made now. We send it with your QR card on WhatsApp. Your 3 free days start when the page goes online.',
  },
  gu: {
    title: 'તમારા વ્યવસાયની વિગત', sub: 'S N Enterprise નું SN ReviewFlow',
    intro: 'એક જ વાર ભરો. અમે તમારું પોતાનું Google રિવ્યૂ પેજ અને QR કાર્ડ બનાવીશું, 3 દિવસ ફ્રી.',
    biz: 'તમારો વ્યવસાય', name: 'વ્યવસાયનું નામ (અંગ્રેજીમાં)', nameH: 'તમારા બોર્ડ પર લખેલું છે તેમ', nameGu: 'વ્યવસાયનું નામ (ગુજરાતીમાં)', nameGuH: 'ખાલી રાખશો તો અમે લખી દઈશું', type: 'વ્યવસાયનો પ્રકાર',
    google: 'તમારા વ્યવસાયની Google લિંક', googleH: 'પહેલા આ પેસ્ટ કરો. બાકીની વિગત અમે Google પરથી ભરીશું.', looking: 'Google પર જોઈએ છીએ…', found: 'Google પર મળ્યું:', check: 'શું આ તમારો વ્યવસાય છે? નીચેની વિગત તપાસી લો.',
    how: 'આ લિંક કેવી રીતે મળશે?', steps: ['Google Maps ખોલો અને તમારા વ્યવસાયનું નામ શોધો.', 'તમારા વ્યવસાય પર ટેપ કરો, પછી Share દબાવો.', 'Copy link દબાવો, અહીં પાછા આવો અને પેસ્ટ કરો.'],
    items: s => (s ? 'તમે શું વેચો છો?' : 'તમે કઈ સેવાઓ આપો છો?'), itemsH: 'ગ્રાહક પોતે લીધેલું પસંદ કરશે. જે નથી તેની ટિક કાઢી નાખો.', more: 'બીજું કંઈ', moreH: 'અલ્પવિરામથી અલગ કરો',
    look: 'તમારા પેજનો રંગ', classic: 'લીલો અને સોનેરી',
    you: 'તમારી વિગત', person: 'તમારું નામ', mobile: 'WhatsApp નંબર', mobileH: 'તમારું પેજ અને QR કાર્ડ અહીં મોકલીશું',
    agree: 'હું આ વ્યવસાયનો માલિક અથવા સંચાલક છું. S N Enterprise તેનું રિવ્યૂ પેજ બનાવી શકે અને તે માટે આ વિગત રાખી શકે.',
    send: 'મારી વિગત મોકલો', sending: 'મોકલાય છે…',
    eName: 'વ્યવસાયનું નામ લખો.', eGoogle: 'તમારા વ્યવસાયની Google લિંક પેસ્ટ કરો.', eGoogleBad: 'આ Google ની લિંક નથી. Google Maps માંથી ફરી કૉપિ કરો.', ePerson: 'તમારું નામ લખો.', eMobile: 'તમારો 10 આંકડાનો મોબાઇલ નંબર લખો.', eAgree: 'મોકલવા માટે આ બોક્સમાં ટિક કરો.',
    noLink: 'આ લિંક અધૂરી છે અથવા હવે ચાલુ નથી. S N Enterprise પાસેથી નવી લિંક માંગો.', full: 'હમણાં ઘણી વિનંતીઓ આવી છે. કાલે ફરી પ્રયત્ન કરો.', offline: 'મોકલી શકાયું નહીં. ઇન્ટરનેટ તપાસી ફરી મોકલો દબાવો. તમે લખેલું કંઈ ગયું નથી.',
    doneH: 'આભાર', done: n => `${n} ની વિગત અમને મળી ગઈ છે.`, next: 'હવે તમારું રિવ્યૂ પેજ બને છે. અમે તે QR કાર્ડ સાથે WhatsApp પર મોકલીશું. પેજ ઓનલાઇન થાય ત્યારથી 3 ફ્રી દિવસ શરૂ થશે.',
  },
};
const TYPE_GU = { ca: 'CA / ટેક્સ કન્સલ્ટન્ટ', sweets: 'મીઠાઈ / બેકરી', restaurant: 'રેસ્ટોરન્ટ / કાફે', salon: 'સલૂન / બ્યુટી પાર્લર', clinic: 'ક્લિનિક / ડૉક્ટર', retail: 'દુકાન', repair: 'રિપેર / સર્વિસ સેન્ટર', coaching: 'કોચિંગ / ક્લાસીસ', bearings: 'બેરિંગ / ઔદ્યોગિક સપ્લાયર', other: 'અન્ય વ્યવસાય' };
const GOOGLE = /^(https?:\/\/)?((www\.|maps\.|search\.|business\.)?google\.(com|co\.in)|g\.page|g\.co|goo\.gl|maps\.app\.goo\.gl|share\.google)\//i;

const app = document.getElementById('app');
const key = new URLSearchParams(location.hash.slice(1)).get('k') || '';
let lang = 'en', types = [];
try { if (localStorage.getItem('rf-lang') === 'gu') lang = 'gu'; } catch { /* private window */ }
const t = () => T[lang];
// everything typed, so the language can be changed at any time
const v = { name: '', nameGu: '', type: 'other', google: '', off: {}, more: '', color: '#0F5A35', accent: '', person: '', mobile: '', agree: false, trap: '' };

// Google link: the form fills itself in; what someone typed is never replaced
let looked = '', place = null, looking = false, typed = false;
const auto = {};
async function lookUp() {
  const link = v.google.trim();
  if (link === looked || !GOOGLE.test(link)) return;
  looked = link; place = null; looking = true; showPlace();
  let r = {};
  try { r = await (await fetch(CONFIG.STATS_URL, { method: 'POST', body: JSON.stringify({ token: CONFIG.STATS_TOKEN, kind: 'place', b: 'join', key, link }), signal: AbortSignal.timeout(20000) })).json(); } catch { /* the form is filled in by hand */ }
  if (v.google.trim() !== link) return;
  looking = false; place = r.ok ? r.place : null;
  if (!document.getElementById('google')) return;
  if (!place) return showPlace();
  const put = (id, x) => { if (x && (!v[id].trim() || v[id] === auto[id])) v[id] = auto[id] = x; };
  put('name', place.name); put('nameGu', place.nameGu); put('mobile', mobileFrom(place.phone));
  const type = typeFromCategory(place.category); if (type && !typed && types.some(x => x.id === type)) v.type = type;
  const at = document.activeElement?.id, y = scrollY; form(); scrollTo(0, y); if (at) document.getElementById(at)?.focus({ preventScroll: true });
}
function showPlace() {
  const box = document.getElementById('found'); if (!box) return;
  box.hidden = !looking && !place;
  box.replaceChildren(...(looking ? [el('span', {}, t().looking)] : place ? [el('small', {}, t().found), el('b', {}, place.name), el('span', {}, place.address), el('span', {}, t().check)] : []));
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, x] of Object.entries(attrs)) { if (x === null || x === undefined || x === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), x); else n.setAttribute(k, x === true ? '' : x); }
  n.append(...kids.flat().filter(k => k !== null && k !== undefined)); return n;
}
const band = () => el('div', { class: 'band', 'aria-hidden': 'true' });
const cover = again => el('header', { class: 'cover' }, band(), el('div', { class: 'in' }, el('div', {}, el('h1', {}, t().title), el('p', {}, t().sub)),
  el('div', { class: 'tongue', role: 'group', 'aria-label': 'Language / ભાષા' }, [['en', 'English'], ['gu', 'ગુજરાતી']].map(([c, l]) =>
    el('button', { type: 'button', lang: c, 'aria-pressed': String(c === lang), onclick: () => { lang = c; try { localStorage.setItem('rf-lang', c); } catch { /* private window */ } again(); } }, l)))), band());

/** One labelled text box; its error text appears right below it. */
function field(id, label, hint, attrs = {}) {
  const box = el('input', { id, type: 'text', maxlength: 80, value: v[id], 'aria-describedby': id + '-e', oninput: e => { v[id] = e.target.value; }, ...attrs });
  return el('label', {}, el('span', {}, label), hint ? el('small', {}, hint) : null, box, el('span', { id: id + '-e', class: 'err' }));
}
function fail(id, text) {
  const box = document.getElementById(id); box.setAttribute('aria-invalid', 'true'); document.getElementById(id + '-e').textContent = text;
  return box;
}

function form() {
  document.documentElement.lang = lang; document.title = t().title;
  const type = types.find(x => x.id === v.type) || types[0];
  const services = el('section', {});
  const drawServices = () => {
    const ty = types.find(x => x.id === v.type) || types[0], off = v.off[ty.id] ||= [];
    services.replaceChildren(el('h2', {}, t().items(ty.kind === 'product')), el('p', { class: 'hint' }, t().itemsH),
      el('div', { class: 'checks' }, ty.services.map(s => el('label', { class: 'tick' },
        el('input', { type: 'checkbox', checked: !off.includes(s.id), onchange: e => { v.off[ty.id] = e.target.checked ? v.off[ty.id].filter(x => x !== s.id) : [...v.off[ty.id], s.id]; } }), lang === 'gu' ? s.gu || s.en : s.en))),
      field('more', t().more, t().moreH, { maxlength: 300 }));
  };
  drawServices();
  const looks = el('div', { class: 'looks', role: 'group', 'aria-label': t().look }, [{ name: t().classic, color: '#0F5A35', accent: '' }, ...THEMES].map(x =>
    el('button', { type: 'button', 'aria-pressed': String(x.color === v.color && x.accent === v.accent), onclick: e => {
      v.color = x.color; v.accent = x.accent; applyTheme(v); for (const b of looks.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
    } }, el('span', {}, el('i', { style: `background:${ground(x.color, foil(x.accent))}` }), el('i', { style: `background:${foil(x.accent)}` })), x.name)));
  const msg = el('p', { class: 'err', role: 'alert' });
  const go = el('button', { type: 'submit', class: 'btn primary' }, t().send);
  const f = el('form', { novalidate: true, onsubmit: async e => {
    e.preventDefault();
    for (const x of f.querySelectorAll('[aria-invalid]')) x.removeAttribute('aria-invalid');
    for (const x of f.querySelectorAll('[id$="-e"]')) x.textContent = '';
    msg.textContent = '';
    const bad = [];
    if (!v.google.trim()) bad.push(fail('google', t().eGoogle)); else if (!GOOGLE.test(v.google.trim())) bad.push(fail('google', t().eGoogleBad));
    if (v.name.trim().length < 2) bad.push(fail('name', t().eName));
    if (v.person.trim().length < 2) bad.push(fail('person', t().ePerson));
    if (!/^[6-9]\d{9}$/.test(v.mobile.replace(/\D/g, '').slice(-10))) bad.push(fail('mobile', t().eMobile));
    if (!v.agree) bad.push(fail('agree', t().eAgree));
    if (bad.length) return bad[0].focus();
    const ty = types.find(x => x.id === v.type) || types[0], off = v.off[ty.id] || [];
    const data = { name: v.name.trim(), nameGu: v.nameGu.trim(), type: ty.id, google: v.google.trim(), services: ty.services.filter(s => !off.includes(s.id)).map(s => s.id),
      more: v.more.split(/[,\n]/).map(s => s.trim()).filter(Boolean).slice(0, 12), color: v.color, accent: v.accent, person: v.person.trim(), mobile: v.mobile.replace(/\D/g, '').slice(-10) };
    go.disabled = true; go.textContent = t().sending;
    try {
      const r = v.trap ? { ok: true } : await (await fetch(CONFIG.STATS_URL, { method: 'POST', body: JSON.stringify({ token: CONFIG.STATS_TOKEN, kind: 'join', b: 'join', key, data }) })).json();
      if (r.ok) return done();
      msg.textContent = ['key', 'kind'].includes(r.error) ? t().noLink : r.error === 'full' ? t().full : t().offline;
    } catch { msg.textContent = t().offline; }
    go.disabled = false; go.textContent = t().send;
  } },
  el('section', {}, el('h2', {}, t().biz),
    field('google', t().google, t().googleH, { type: 'url', maxlength: 1500, autocomplete: 'off', placeholder: 'https://maps.app.goo.gl/…', onchange: lookUp, onpaste: () => setTimeout(lookUp) }),
    el('details', {}, el('summary', {}, t().how), el('ol', {}, t().steps.map(s => el('li', {}, s)))),
    el('div', { class: 'found', id: 'found', role: 'status', hidden: true }), field('name', t().name, t().nameH, { autocomplete: 'organization' }), field('nameGu', t().nameGu, t().nameGuH, { lang: 'gu' }),
    el('label', {}, el('span', {}, t().type), el('select', { id: 'type', onchange: e => { v.type = e.target.value; typed = true; drawServices(); } }, types.map(x => el('option', { value: x.id, selected: x.id === type.id }, (lang === 'gu' && TYPE_GU[x.id]) || x.name))))),
  services,
  el('section', {}, el('h2', {}, t().look), looks),
  el('section', {}, el('h2', {}, t().you), field('person', t().person, null, { autocomplete: 'name' }), field('mobile', t().mobile, t().mobileH, { type: 'tel', inputmode: 'tel', autocomplete: 'tel-national', maxlength: 16 }),
    el('div', {}, el('label', { class: 'tick agree' }, el('input', { type: 'checkbox', id: 'agree', checked: v.agree, 'aria-describedby': 'agree-e', onchange: e => { v.agree = e.target.checked; } }), el('span', {}, t().agree)), el('p', { id: 'agree-e', class: 'err' })),
    el('input', { class: 'trap', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', name: 'website', oninput: e => { v.trap = e.target.value; } })),
  el('div', { class: 'end' }, msg, go));
  app.replaceChildren(cover(form), el('p', { class: 'intro' }, t().intro), f); showPlace();
}

function done() {
  document.documentElement.lang = lang;
  app.replaceChildren(cover(done), el('div', { class: 'done', role: 'status' }, el('h2', {}, t().doneH), el('p', {}, t().done((lang === 'gu' && v.nameGu.trim()) || v.name.trim())), el('p', {}, t().next)));
  window.scrollTo(0, 0);
}

applyTheme(v);
if (!key) app.replaceChildren(cover(() => location.reload()), el('p', { class: 'intro err' }, t().noLink));
else {
  try { types = await (await fetch(new URL('./join-types.json', import.meta.url), { cache: 'no-cache' })).json(); v.type = types[0].id; form(); }
  catch { app.replaceChildren(cover(() => location.reload()), el('p', { class: 'intro err' }, t().offline)); }
}

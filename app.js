import * as E from './engine.js?v=0452a7be28';
import { FRONT, LANGS, DRAFT_FOR, UI } from './i18n.js?v=0452a7be28';
import { CONFIG } from './config.js?v=0452a7be28';
import { licenseState } from './license.js?v=0452a7be28';
import { applyTheme, ground } from './theme.js?v=0452a7be28';
import { icon } from './icons.js?v=0452a7be28';
import { sealSvg } from './pattern.js?v=0452a7be28';

const app = document.getElementById('app');
const { SCREENS } = E;

const S = {
  biz: null, lang: 'en', out: 'en', screen: 'welcome', history: [],
  rating: null, cats: {}, svc: [], counted: {},
  text: '', picks: null, typed: false, cleared: false, copied: false,
  session: Math.random().toString(36).slice(2, 10),
};
const libs = {};
const t = () => UI[S.lang] || UI.en;

// ---------- helpers ----------
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return n;
}
const btn = (label, onclick, cls = '', extra = {}) => el('button', { type: 'button', class: 'btn ' + cls, onclick, ...extra }, label);

function bizCode() {
  const q = new URLSearchParams(location.search).get('b');
  const m = location.pathname.match(/\/r\/([A-Za-z0-9_-]{2,40})\/?$/);
  const code = (q || (m && m[1]) || '').toLowerCase();
  return /^[a-z0-9_-]{2,40}$/.test(code) ? code : null;
}

async function loadLib(lang) {
  if (!libs[lang]) libs[lang] = await (await fetch(new URL(`./phrases/${lang}.json${new URL(import.meta.url).search}`, import.meta.url))).json();
  return libs[lang];
}

/** Only real visits on the live site are counted – not local testing, not links opened with ?src=test. */
const counting = location.hostname === new URL(CONFIG.SITE_URL).hostname && new URLSearchParams(location.search).get('src') !== 'test';

/** Anonymous counters only: no name, phone, email or IP is sent. */
function track(type, extra = {}) {
  if (!counting || !CONFIG.STATS_URL || !S.biz) return;
  const body = JSON.stringify({ token: CONFIG.STATS_TOKEN, kind: 'event', b: S.biz.code, type, lang: S.lang, out: S.out, s: S.session, ...extra });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon(CONFIG.STATS_URL, new Blob([body], { type: 'text/plain' }));
    else fetch(CONFIG.STATS_URL, { method: 'POST', body, mode: 'no-cors', keepalive: true });
  } catch { /* counting must never break the page */ }
}

/** Counted once per visit, however often the customer goes back and forth. */
const once = (type, extra) => { if (!S.counted[type]) { S.counted[type] = true; track(type, extra); } };
/** Stars are counted when the customer leaves, so a corrected tap is not counted twice. */
const countRating = () => { if (S.rating != null) once('rating', { rating: S.rating }); };
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') countRating(); });

const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const svcName = (o, lang) => (o && (o[lang] || o.en)) || '';

/** Everything the customer told us, with service names in the given language. */
function inputFor(lang) {
  const list = S.biz.services || [];
  return { rating: S.rating, cats: S.cats, kind: S.biz.kind || 'service',
    services: S.svc.map(id => svcName(list.find(x => x.id === id), lang)).filter(Boolean) };
}

function go(screen) { S.history.push(S.screen); S.screen = screen; render(); window.scrollTo(0, 0); focusTitle(); }
function back() { if (S.history.length) { S.screen = S.history.pop(); render(); window.scrollTo(0, 0); focusTitle(); } }
/** Screen readers start at the new question after every step. */
function focusTitle() { const h = app.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }

/** Front language of the page. The review itself has its own language (S.out). */
const setLang = code => { S.lang = code; if (!S.outPicked) S.out = outLangs().some(l => l.code === DRAFT_FOR[code]) ? DRAFT_FOR[code] : outLangs()[0].code; document.documentElement.lang = code; };
const outLangs = () => { const l = LANGS.filter(x => (S.biz.languages || ['en']).includes(x.code)); return l.length ? l : [LANGS[0]]; };
const htmlLang = code => (code === 'hinglish' ? 'hi-Latn' : code);
const band = () => el('div', { class: 'band', 'aria-hidden': 'true' });
const rule = () => el('div', { class: 'rule', 'aria-hidden': 'true' }, el('i'));
const shopName = () => (S.lang === 'gu' && S.biz.nameGu) || S.biz.name;
const label = (name, text) => [icon(name), text];

/** Full board in the shop's colour (first and last screen). */
function board(...content) { document.body.classList.add('flood'); app.replaceChildren(...content.filter(Boolean)); }

/** The card opens like a gatefold: both halves swing away from the middle. Nothing waits for it. */
function openCard(next) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return next();
  const gate = el('div', { class: 'gate', 'aria-hidden': 'true', inert: '' });
  const copy = el('div', { class: 'leaf' }); copy.append(...[...app.children].map(n => n.cloneNode(true)));
  const right = copy.cloneNode(true); copy.classList.add('left'); right.classList.add('right');
  gate.append(copy, right);
  next(); document.body.append(gate);
  setTimeout(() => gate.remove(), 900);
}

/** One tap to the other page language, always in the same corner. */
function langSwitch() {
  const other = FRONT.find(l => l.code !== S.lang);
  return el('button', { type: 'button', class: 'switch', lang: other.code, onclick: () => { setLang(other.code); once('language'); render(); } }, other.label);
}

function shell(content, dock) {
  document.body.classList.remove('flood');
  const idx = SCREENS.indexOf(S.screen);
  app.replaceChildren(
    el('div', { class: 'top' },
      el('button', { type: 'button', class: 'back', onclick: back }, icon('back'), t().back),
      el('span', { class: 'shop' }, shopName()),
      langSwitch(),
      el('div', { class: 'bar', 'aria-hidden': 'true' }, el('i', { style: `transform:scaleX(${(idx / (SCREENS.length - 1)).toFixed(2)})` }))),
    el('section', { class: 'screen' }, ...content),
    ...(dock ? [el('div', { class: 'dock' }, ...dock)] : []));
}

const catLabel = k => (S.biz.labels && S.biz.labels[k] && S.biz.labels[k][S.lang]) || t().cat[k];
const FACES = [['pos', 'good'], ['neu', 'okay'], ['neg', 'poor']];

function miniStars() {
  return S.rating == null ? el('span', { class: 'muted' }, t().noRating)
    : el('span', { class: 'mini', role: 'img', 'aria-label': t().outOf(S.rating) }, [1, 2, 3, 4, 5].map(i => icon('star', i <= S.rating ? 'on' : '')));
}
/** The paper slip. Same look for every rating. */
const slip = (...body) => el('div', { class: 'slip' }, el('header', {}, el('span', {}, shopName()), miniStars()), ...body);

/** Copies inside the tap itself, before the Google tab takes over the screen. */
function copyText(text) {
  const x = el('textarea', { readonly: true, style: 'position:fixed;top:0;opacity:0' });
  x.value = text; document.body.append(x); x.select(); x.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* try the newer way */ }
  x.remove();
  if (ok || !navigator.clipboard) return Promise.resolve(ok);
  return navigator.clipboard.writeText(text).then(() => true, () => false);
}

// ---------- screens ----------
const views = {
  /** The sign with the stars on it: one tap starts the review. */
  welcome() {
    const b = S.biz;
    const custom = l => b.welcome && b.welcome[l];
    const stars = el('div', { class: 'stars', role: 'group', 'aria-label': `${UI.en.ratingTitle} ${UI.gu.ratingTitle}` });
    const paint = n => [...stars.children].forEach((s, i) => s.classList.toggle('on', i < n));
    const start = n => { S.rating = n; paint(n || 0); if (n == null) once('rating_skipped'); openCard(() => go('review')); };
    for (let i = 1; i <= 5; i++) stars.append(el('button', { type: 'button', class: 'star', 'aria-label': t().outOf(i), onclick: () => start(i) }, icon('star')));
    paint(S.rating || 0);
    const pick = el('div', { class: 'pick', role: 'group', 'aria-label': 'Language / ભાષા' }, FRONT.map(l =>
      el('button', { type: 'button', lang: l.code, 'aria-pressed': String(l.code === S.lang), onclick: () => { setLang(l.code); once('language'); render(); } }, l.label)));
    board(band(),
      el('section', { class: 'sign' },
        b.logo ? el('img', { src: b.logo, alt: '' }) : null,
        el('h1', { class: b.name.length > 24 ? 'long' : null }, b.name),
        b.nameGu ? el('p', { class: 'gu-name', lang: 'gu' }, b.nameGu) : null,
        rule(),
        custom(S.lang) ? el('p', {}, custom(S.lang)) : null),
      el('section', { class: 'ask' },
        el('h2', { lang: 'en' }, UI.en.ratingTitle), el('p', { lang: 'gu' }, UI.gu.ratingTitle),
        stars, pick,
        el('button', { type: 'button', class: 'plain', onclick: () => start(null) }, t().skipRating)),
      band());
  },

  /** Everything on one screen: the review, what to add to it, and the Google button. Same for every rating. */
  review() {
    const url = S.biz.googleReviewUrl, valid = E.isGoogleReviewUrl(url);
    const ta = el('textarea', { id: 'rv', 'aria-label': t().reviewTitle, maxlength: '4000', placeholder: t().emptyPh, lang: htmlLang(S.out),
      oninput: () => { S.text = ta.value; S.typed = true; show(); } });
    const typed = el('p', { class: 'note', role: 'status' });
    const own = el('p', { class: 'own' });
    const send = el('a', { class: 'btn primary', href: valid ? url : '#', target: '_blank', rel: 'noopener noreferrer', onclick: e => {
      if (!valid) return e.preventDefault();
      const text = S.text.trim();
      countRating();
      once('choice', { mode: !text ? 'rating_only' : S.typed && S.cleared ? 'own' : 'ai' });
      if (text) { once('approved'); copyText(text).then(ok => { S.copied = ok; if (ok) once('copied'); if (S.screen === 'google') render(); }); }
      once('google_click');
      setTimeout(() => go('google'), 400);   // this page waits behind Google with the next steps
    } });
    const show = () => {
      const text = S.text.trim();
      ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px';
      typed.textContent = S.typed && text ? t().typed : '';
      own.textContent = text ? t().own : t().ownNoText;
      send.replaceChildren(text ? t().copyOpen : t().openGoogle, icon('out'));
    };
    // `from` = the button just tapped: it stays under the finger while the text above grows
    const draft = async (fresh, from) => {
      const lib = await loadLib(S.out), input = inputFor(S.out), y = from?.getBoundingClientRect().top;
      S.picks = fresh ? E.makePicks(lib, input, Math.random, S.picks) : E.updatePicks(lib, input, S.picks);
      S.text = ta.value = E.canDraft(input) ? E.render(lib, input, S.picks) : '';
      S.typed = S.cleared = false;
      show();
      if (from) window.scrollBy(0, from.getBoundingClientRect().top - y);
    };
    const tapped = from => { if (!S.typed || !S.text.trim()) draft(false, from); };
    const press = (b, on) => b.setAttribute('aria-pressed', String(on));

    const langs = outLangs();
    const seg = langs.length < 2 ? null : el('div', { class: 'seg', role: 'group', 'aria-label': t().language }, langs.map(l => {
      const b = el('button', { type: 'button', lang: htmlLang(l.code), 'aria-pressed': String(l.code === S.out), onclick: () => {
        if (S.out === l.code) return;
        S.out = l.code; S.outPicked = true; ta.lang = htmlLang(l.code); once('translate');
        [...seg.children].forEach(x => press(x, x === b));
        if (!S.typed) draft(false);
      } }, l.label);
      return b;
    }));

    const services = S.biz.services || [];
    const svc = !services.length ? [] : [
      el('h3', {}, t().svcTitle[S.biz.kind === 'product' ? 'product' : 'service']),
      el('div', { class: 'svcs' }, services.map(o => {
        const b = el('button', { type: 'button', class: 'chip', onclick: () => {
          S.svc = S.svc.includes(o.id) ? S.svc.filter(x => x !== o.id) : [...S.svc, o.id];
          press(b, S.svc.includes(o.id)); tapped(b);
        } }, cap(svcName(o, S.lang)));
        press(b, S.svc.includes(o.id));
        return b;
      }))];
    const rows = (S.biz.categories || E.CATEGORIES).filter(k => E.CATEGORIES.includes(k)).map(k => {
      const faces = el('div', { class: 'faces', role: 'group', 'aria-label': catLabel(k) });
      const paint = () => [...faces.children].forEach((b, i) => press(b, S.cats[k] === FACES[i][0]));
      FACES.forEach(([v, word]) => { const b = el('button', { type: 'button', class: 'face', onclick: () => {
        if (S.cats[k] === v) delete S.cats[k]; else S.cats[k] = v;
        paint(); tapped(b);
      } }, icon(v), t()[word]); faces.append(b); });
      paint();
      return el('div', { class: 'topic' }, el('div', { class: 'name' }, catLabel(k)), faces);
    });

    shell([el('h2', {}, t().reviewTitle), el('p', { class: 'muted' }, t().reviewHint), seg, slip(ta),
      el('div', { class: 'tools' },
        btn(label('redo', t().regen), () => { once('regenerate'); draft(true); }),
        btn(label('pen', t().clear), () => { S.text = ta.value = ''; S.typed = S.cleared = true; show(); ta.focus(); })), typed,
      ...svc, rows.length ? el('h3', {}, t().topicsTitle) : null, el('p', { class: 'muted' }, t().tapHint),
      rows.length ? el('div', { class: 'topics' }, rows) : null,
      valid ? null : el('p', { class: 'err', role: 'alert' }, 'Google review link is not set up yet for this business.')].filter(Boolean),
    [own, send]);
    if (S.typed) { ta.value = S.text; show(); } else { show(); draft(false).catch(() => {}); }
  },

  /** Waits behind the Google tab: what to do there, and a second chance to copy or open. */
  google() {
    const text = S.text.trim();
    const copyBtn = text ? btn(label('copy', t().copy), async () => {
      if (await copyText(text)) { S.copied = true; once('copied'); copyBtn.replaceChildren(...label('check', t().copied)); }
    }) : null;
    shell([el('h2', {}, text && S.copied ? t().googleTitleCopied : t().googleTitle),
      el('ol', { class: 'steps' }, (text ? t().steps : t().stepsNoText).map(s => el('li', {}, el('span', {}, s)))),
      text ? slip(el('div', { class: 'body', lang: htmlLang(S.out) }, text)) : null,
      el('p', { class: 'note' }, t().googleNote)].filter(Boolean),
    [copyBtn, el('a', { class: 'btn', href: S.biz.googleReviewUrl, target: '_blank', rel: 'noopener noreferrer' }, t().openAgain, icon('out')),
      btn(t().done, () => { once('done'); go('thanks'); }, 'primary')].filter(Boolean));
  },

  thanks() {
    const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const seal = el('div', { class: 'seal' }); seal.innerHTML = sealSvg();
    seal.append(el('b', {}, t().stamp), el('span', {}, date));
    board(band(), el('section', { class: 'sign' }, seal,
      el('h1', {}, shopName()),
      rule(),
      el('p', {}, (S.biz.thanks && S.biz.thanks[S.lang]) || t().thanksDefault)),
    el('p', { class: 'foot' }, CONFIG.BRAND), band());
  },
};

function render() { const v = views[S.screen]; if (v) v(); }

function message(en, gu) {
  document.body.classList.add('flood');
  app.replaceChildren(band(), el('section', { class: 'sign' }, el('h1', { class: 'long' }, en), rule(), el('p', { lang: 'gu' }, gu)), band());
}

async function start() {
  applyTheme();
  const code = bizCode();
  if (!code) return message(UI.en.notFound, UI.gu.notFound);
  try {
    const r = await fetch(new URL(`./b/${code}.json`, import.meta.url), { cache: 'no-cache' });
    if (!r.ok) throw new Error('not found');
    S.biz = await r.json();
  } catch { return message(UI.en.notFound, UI.gu.notFound); }
  applyTheme(S.biz.color);
  document.querySelector('meta[name=theme-color]').setAttribute('content', ground(S.biz.color));
  document.title = S.biz.name;
  if (S.biz.active === false) return message(UI.en.paused, UI.gu.paused);
  // Paid businesses need a valid SN ReviewFlow key (S N Enterprise's own firms are marked ownFirm).
  if (!S.biz.ownFirm) {
    const lic = await licenseState(S.biz.code, S.biz.license);
    if (!['active', 'grace'].includes(lic.state)) return message(UI.en.paused, UI.gu.paused);
  }
  if (/^gu\b/i.test(navigator.language || '')) setLang('gu'); else setLang('en');
  loadLib(S.out).catch(() => {});
  track('visit', { src: new URLSearchParams(location.search).get('src') || '' });
  render();
}
start();

import * as E from './engine.js?v=0a4bc90818';
import { FRONT, LANGS, DRAFT_FOR, UI } from './i18n.js?v=0a4bc90818';
import { CONFIG } from './config.js?v=0a4bc90818';
import { licenseState } from './license.js?v=0a4bc90818';
import { applyTheme, ground } from './theme.js?v=0a4bc90818';
import { icon } from './icons.js?v=0a4bc90818';
import { sealSvg } from './pattern.js?v=0a4bc90818';

const app = document.getElementById('app');
const SCREENS = ['welcome', 'rating', 'topics', 'choose', 'write', 'confirm', 'google', 'thanks'];

const S = {
  biz: null, lang: 'en', out: 'en', screen: 'welcome', history: [],
  rating: null, cats: {}, comment: '', svc: [], mode: null,
  text: '', approved: false, picks: null, length: 'medium',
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

const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const svcName = (o, lang) => (o && (o[lang] || o.en)) || '';

/** Everything the customer told us, with service names in the given language. */
function inputFor(lang) {
  const list = S.biz.services || [];
  return { rating: S.rating, cats: S.cats, comment: S.comment, kind: S.biz.kind || 'service',
    services: S.svc.map(id => svcName(list.find(x => x.id === id), lang)).filter(Boolean) };
}

function go(screen) { S.history.push(S.screen); S.screen = screen; render(); window.scrollTo(0, 0); focusTitle(); }
function back() { if (S.history.length) { S.screen = S.history.pop(); render(); window.scrollTo(0, 0); focusTitle(); } }
/** Screen readers start at the new question after every step. */
function focusTitle() { const h = app.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }

/** Front language of the page. The review itself has its own language (S.out). */
const setLang = code => { S.lang = code; S.out = outLangs().some(l => l.code === DRAFT_FOR[code]) ? DRAFT_FOR[code] : outLangs()[0].code; document.documentElement.lang = code; };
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

function shell(content, dock) {
  document.body.classList.remove('flood');
  const idx = SCREENS.indexOf(S.screen);
  app.replaceChildren(
    el('div', { class: 'top' },
      el('button', { type: 'button', class: 'back', onclick: back }, icon('back'), t().back),
      el('span', { class: 'shop' }, shopName()),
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

// ---------- screens ----------
const views = {
  welcome() {
    const b = S.biz;
    const say = l => (b.welcome && b.welcome[l]) || UI[l].welcomeDefault;
    board(band(),
      el('section', { class: 'sign' },
        b.logo ? el('img', { src: b.logo, alt: '' }) : null,
        el('h1', { class: b.name.length > 24 ? 'long' : null }, b.name),
        b.nameGu ? el('p', { class: 'gu-name', lang: 'gu' }, b.nameGu) : null,
        rule(),
        el('p', {}, say('en')), el('p', { lang: 'gu' }, say('gu'))),
      el('section', { class: 'langs', 'aria-label': 'Choose your language / ભાષા પસંદ કરો' }, FRONT.map(l =>
        el('button', { type: 'button', class: 'lang', lang: l.code, onclick: () => { setLang(l.code); loadLib(S.out).catch(() => {}); track('language'); openCard(() => go('rating')); } }, l.label))),
      band());
  },

  rating() {
    const said = el('p', { class: 'said', 'aria-live': 'polite' });
    const stars = el('div', { class: 'stars', role: 'radiogroup', 'aria-label': t().ratingTitle });
    const next = btn(t().next, () => { track('rating', { rating: S.rating }); go('topics'); }, 'primary');
    const paint = () => {
      [...stars.children].forEach((s, i) => {
        s.classList.toggle('on', S.rating != null && i < S.rating);
        s.setAttribute('aria-checked', String(S.rating === i + 1));
        s.tabIndex = S.rating === i + 1 || (S.rating == null && i === 0) ? 0 : -1;
      });
      said.textContent = S.rating == null ? '' : t().outOf(S.rating);
      next.disabled = S.rating == null;
    };
    const set = n => {
      S.rating = n; paint();
      const s = stars.children[n - 1]; s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit');
    };
    for (let i = 1; i <= 5; i++) stars.append(el('button', { type: 'button', class: 'star', role: 'radio', 'aria-label': t().outOf(i), onclick: () => set(i) }, icon('star')));
    stars.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); set(Math.min(5, Math.max(1, (S.rating || 0) + d))); stars.children[S.rating - 1].focus();
    });
    paint();
    shell([el('h2', {}, t().ratingTitle), stars, said],
      [next, btn(t().skipRating, () => { S.rating = null; track('rating_skipped'); go('topics'); }, 'link')]);
  },

  topics() {
    const toggle = (on, b) => b.setAttribute('aria-pressed', String(on));
    const rows = (S.biz.categories || E.CATEGORIES).filter(k => E.CATEGORIES.includes(k)).map(k => {
      const faces = el('div', { class: 'faces', role: 'group', 'aria-label': catLabel(k) });
      const paint = () => [...faces.children].forEach((b, i) => toggle(S.cats[k] === FACES[i][0], b));
      FACES.forEach(([v, word]) => faces.append(el('button', { type: 'button', class: 'face', onclick: () => {
        if (S.cats[k] === v) delete S.cats[k]; else S.cats[k] = v; paint();
      } }, icon(v), t()[word])));
      paint();
      return el('div', { class: 'topic' }, el('div', { class: 'name' }, catLabel(k)), faces);
    });
    const ta = el('textarea', { id: 'cm', maxlength: '500', placeholder: t().commentPh, oninput: e => { S.comment = e.target.value; } });
    ta.value = S.comment;
    const services = S.biz.services || [];
    const svc = !services.length ? [] : [
      el('h2', {}, t().svcTitle[S.biz.kind === 'product' ? 'product' : 'service']), el('p', { class: 'muted' }, t().svcHint),
      el('div', { class: 'svcs' }, services.map(o => {
        const b = el('button', { type: 'button', class: 'chip', onclick: () => {
          S.svc = S.svc.includes(o.id) ? S.svc.filter(x => x !== o.id) : [...S.svc, o.id];
          toggle(S.svc.includes(o.id), b);
        } }, cap(svcName(o, S.lang)));
        toggle(S.svc.includes(o.id), b);
        return b;
      }))];
    shell([...svc, el('h2', {}, t().topicsTitle), el('p', { class: 'muted' }, t().topicsHint),
      el('div', { class: 'topics' }, rows), el('label', { for: 'cm' }, t().commentLabel), ta],
    [btn(t().next, () => { track('topics', { n: Object.keys(S.cats).length, svc: S.svc.join(',') }); go('choose'); }, 'primary')]);
  },

  choose() {
    // Same three options, same order and same look for every rating.
    const pick = mode => { S.mode = mode; track('choice', { mode }); S.approved = false;
      if (mode === 'ai') { S.picks = null; S.length = 'medium'; }
      if (mode === 'own') S.text = S.text || S.comment;
      if (mode === 'rating_only') S.text = '';
      go(E.nextScreen('choose', mode)); };
    const option = (mode, ic, title, sub) => el('button', { type: 'button', class: 'option', onclick: () => pick(mode) },
      icon(ic), el('div', {}, el('b', {}, title), el('span', {}, sub)), icon('go'));
    const names = inputFor(S.lang).services.map(cap);
    const said = [...names.map(n => el('li', {}, el('span', {}, n))),
      ...Object.entries(S.cats).map(([k, v]) => el('li', {}, el('span', {}, catLabel(k)), el('span', {}, t()[FACES.find(f => f[0] === v)[1]])))];
    const comment = S.comment.trim();
    shell([el('h2', {}, t().chooseTitle),
      el('div', { class: 'stack' },
        option('own', 'pen', t().optOwn, t().subOwn),
        option('ai', 'draft', t().optAi, t().subAi),
        option('rating_only', 'star', t().optRating, t().subRating)),
      slip(said.length ? el('ul', { class: 'said-list' }, said) : null, comment ? el('div', { class: 'body' }, comment) : null)]);
  },

  async write() {
    if (S.mode === 'ai' && !E.canDraft(inputFor(S.out))) {
      return shell([el('h2', {}, t().writeTitleAi), el('p', {}, t().needInput)], [btn(t().back, back, 'primary')]);
    }
    const title = S.mode === 'ai' ? t().writeTitleAi : t().writeTitleOwn;
    const ta = el('textarea', { id: 'rv', 'aria-label': title, maxlength: '4000', placeholder: t().ownPh, oninput: e => { S.text = e.target.value; ok.disabled = !S.text.trim(); } });
    const ok = btn(t().next, () => { track(S.mode === 'ai' ? 'draft_ready' : 'own_ready'); go('confirm'); }, 'primary');
    const put = () => { ta.value = S.text; ok.disabled = !S.text.trim(); };
    if (S.mode !== 'ai') { put(); return shell([el('h2', {}, title), slip(ta)], [ok]); }

    const less = btn(label('less', t().shorter), () => size(E.shorter)), more = btn(label('more', t().longer), () => size(E.longer));
    const ends = () => { less.disabled = E.shorter(S.length) === S.length; more.disabled = E.longer(S.length) === S.length; };
    const draft = async fresh => {
      const lib = await loadLib(S.out), input = inputFor(S.out);
      if (fresh || !S.picks) S.picks = E.makePicks(lib, input, Math.random, S.picks);
      S.text = E.render(lib, input, S.picks, S.length);
      put(); ends();
    };
    const size = async step => { S.length = step(S.length); await draft(false); };
    const langs = outLangs();
    const seg = langs.length < 2 ? null : el('div', { class: 'field' }, el('p', { class: 'cap', id: 'rl' }, t().language),
      el('div', { class: 'seg', role: 'group', 'aria-labelledby': 'rl' }, langs.map(l =>
        el('button', { type: 'button', lang: htmlLang(l.code), 'aria-pressed': String(l.code === S.out), onclick: async () => {
          S.out = l.code; await draft(false); track('translate'); render();
        } }, l.label))));
    ta.lang = htmlLang(S.out);
    shell([el('h2', {}, title), el('p', { class: 'muted' }, t().aiHint), seg, slip(ta),
      el('div', { class: 'tools' }, btn(label('redo', t().regen), async () => { await draft(true); track('regenerate'); }), less, more)].filter(Boolean), [ok]);
    ends();
    if (S.text && S.picks) put(); else await draft(true);
  },

  confirm() {
    shell([el('h2', {}, t().confirmQ), slip(el('div', { class: 'body', lang: S.mode === 'ai' ? htmlLang(S.out) : null }, S.text))], [
      btn(t().yes, () => { S.approved = true; track('approved'); go('google'); }, 'primary'),
      btn(t().edit, back),
      btn(t().withoutText, () => { S.approved = false; S.text = ''; track('without_text'); go('google'); }, 'link')]);
  },

  google() {
    const hasText = S.approved && S.text.trim().length > 0;
    const url = S.biz.googleReviewUrl;
    const valid = E.isGoogleReviewUrl(url);
    const copyBtn = hasText ? btn(label('copy', t().copy), async () => {
      try { await navigator.clipboard.writeText(S.text); }
      catch { const x = el('textarea'); x.value = S.text; document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); }
      copyBtn.replaceChildren(...label('check', t().copied)); track('copied');
    }) : null;
    const open = el('a', { class: 'btn primary', href: valid ? url : '#', target: '_blank', rel: 'noopener noreferrer', onclick: e => {
      if (!valid) { e.preventDefault(); return; }
      if (hasText && navigator.clipboard) navigator.clipboard.writeText(S.text).catch(() => {});
      track('google_click');
    } }, t().openGoogle, icon('out'));
    shell([el('h2', {}, t().googleTitle),
      hasText ? slip(el('div', { class: 'body', lang: S.mode === 'ai' ? htmlLang(S.out) : null }, S.text)) : null,
      el('ol', { class: 'steps' }, (hasText ? t().steps : t().stepsNoText).map(s => el('li', {}, el('span', {}, s)))),
      el('p', { class: 'note' }, t().googleNote),
      valid ? null : el('p', { class: 'err', role: 'alert' }, 'Google review link is not set up yet for this business.')],
    [copyBtn, open, btn(t().done, () => { track('done'); go('thanks'); }, 'link')].filter(Boolean));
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
  track('visit', { src: new URLSearchParams(location.search).get('src') || '' });
  render();
}
start();

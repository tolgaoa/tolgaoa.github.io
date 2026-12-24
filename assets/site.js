// Shared by all pages: motion on and off, page changes, the email address, the list of papers.
// map.js and figures.js add their parts with Site.add(selector, start). start(element) may return a function that ends it.
const Site = window.Site = (() => {
  'use strict';
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const main = $('#main'), strip = $('.strip'), root = document.documentElement;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } } };

  // ---------- motion ----------
  const parts = [], loops = new Set();
  let paused = store.get('motion') === 'off', ends = [];
  const still = () => paused || calm.matches;
  // Calls draw(seconds since the last frame) while el is on the screen and motion is on. If draw returns false it rests until want() is called.
  // Browsers sometimes give two frames the same time. Nothing has moved then, so that is no reason to rest.
  const loop = (el, draw) => {
    let raf = 0, last = 0, seen = false;
    const go = () => seen && !still() && !document.hidden;
    const frame = t => { raf = 0; const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; if ((draw(dt) !== false || !dt) && go() && !raf) raf = requestAnimationFrame(frame); };
    const want = () => { if (go() && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const eye = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; want(); });
    eye.observe(el); loops.add(want);
    return { want, stop() { eye.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false; loops.delete(want); } };
  };
  const wake = () => loops.forEach(w => w());
  document.addEventListener('visibilitychange', wake);
  const add = (sel, start) => parts.push([sel, start]);
  const mount = () => {
    ends.forEach(end => end()); ends = [];
    for (const [sel, start] of parts) $$(sel, main).forEach(el => { try { const end = start(el); if (end) ends.push(end); } catch (e) { console.error(e); } });
  };
  const motion = $('.motion');
  const tell = () => { motion.hidden = calm.matches; motion.setAttribute('aria-pressed', String(paused)); motion.textContent = paused ? 'Start the agents' : 'Stop the agents'; };
  motion.addEventListener('click', () => { paused = !paused; store.set('motion', paused ? 'off' : 'on'); tell(); wake(); });
  calm.addEventListener('change', () => { tell(); wake(); }); tell();

  // ---------- tabs ----------
  const shade = () => strip.classList.toggle('down', scrollY > 12);
  addEventListener('scroll', shade, { passive: true }); shade();
  // The page of a paper belongs to the tab Papers.
  const tab = path => $$('a', strip).find(a => { const p = address.of(a).pathname; return p === path || (p !== '/' && path.startsWith(p)); });
  const choose = path => $$('a', strip).forEach(a => { if (a === tab(path)) a.setAttribute('aria-current', address.of(a).pathname === path ? 'page' : 'true'); else a.removeAttribute('aria-current'); });

  // ---------- email ----------
  // Put together in the browser, so the address is not in the page source.
  const mail = a => {
    const m = [...a.dataset.m].reverse().join('');
    a.href = 'mailto:' + m;
    if (a.dataset.keep === undefined) a.textContent = m;
  };
  $$('footer .mail').forEach(mail); add('.mail', mail);

  // ---------- copy ----------
  add('[data-copy]', b => {
    const from = document.getElementById(b.dataset.copy), says = $('[role=status]', b.parentNode); if (!navigator.clipboard) { b.hidden = true; return; }
    b.addEventListener('click', () => navigator.clipboard.writeText(from.textContent.trim() + '\n').then(() => 'Copied', () => 'Your browser does not allow this. Please select the text.').then(t => { says.textContent = t; setTimeout(() => { if (says.textContent === t) says.textContent = ''; }, 4000); }));
  });

  // ---------- papers: filter by topic and by words ----------
  // The map above the list shows the same papers as the list.
  let filter = null;
  add('#list', list => {
    const box = $('#q', list), topics = $$('.topics button', main), pubs = $$('.pub', list), years = $$('.year', list), count = $('.count', list), none = $('.none', list);
    const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const texts = pubs.map(p => plain(p.textContent + ' ' + $('h2', p.closest('.year')).textContent));
    let topic = '';
    const apply = () => {
      const words = plain(box.value).split(/\s+/).filter(Boolean);
      let n = 0;
      pubs.forEach((p, i) => { p.hidden = !((!topic || p.dataset.t.split(' ').includes(topic)) && words.every(w => texts[i].includes(w))); if (!p.hidden) n++; });
      years.forEach(y => { y.hidden = !$('.pub:not([hidden])', y); });
      topics.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.t === topic)));
      none.hidden = n > 0;
      count.textContent = topic || words.length ? `${n} of ${pubs.length} entries` : `${pubs.length} entries`;
      if (api.map) api.map.update();
    };
    const clear = () => { topic = ''; box.value = ''; apply(); };
    filter = hash => {
      const p = hash && document.getElementById(hash);
      if (topics.some(c => c.dataset.t === hash)) { topic = hash; apply(); } else if (!hash || (p && p.hidden)) clear();
      if (p && pubs.includes(p)) p.scrollIntoView({ behavior: 'instant', block: 'center' });
    };
    topics.forEach(c => c.addEventListener('click', () => { topic = topic === c.dataset.t ? '' : c.dataset.t; address.mark(topic); apply(); }));
    box.addEventListener('input', apply);
    $('#clear', list).addEventListener('click', () => { address.mark(''); clear(); box.focus(); });
    if (address.now().hash) filter(address.now().hash.slice(1));
    return () => { filter = null; };
  });

  // ---------- going from page to page ----------
  // The dots of the large cloud move to their places on the new page, and three agents carry the small cloud to the tab that was chosen (see map.js).
  const address = {
    now: () => new URL(location.href),
    of: link => new URL(link.href),
    push: url => history.pushState({}, '', url.href),
    mark: hash => history.replaceState(history.state, '', hash ? '#' + hash : location.pathname),
    get: path => fetch(path).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  };
  let here = address.now(), trip = 0;
  const pages = new Map(), pause = ms => new Promise(ok => setTimeout(ok, ms));
  const grab = path => {
    if (!pages.has(path)) {
      const p = address.get(path).then(t => new DOMParser().parseFromString(t, 'text/html'));
      p.catch(() => pages.delete(path));
      pages.set(path, p);
    }
    return pages.get(path);
  };
  const swap = doc => {
    document.title = doc.title;
    ['link[rel=canonical]', 'meta[name=description]'].forEach(sel => { const a = $(sel), b = $(sel, doc); if (a && b) a.replaceWith(document.importNode(b, true)); });
    main.replaceChildren(...[...$('#main', doc).childNodes].map(n => document.importNode(n, true)));
    mount();
  };
  const go = async (url, back) => {
    const mine = ++trip, ready = grab(url.pathname), plain = still() || !!(back && back.done), crew = api.map && api.map.crew, old = $('[aria-current]', strip);
    here = url; if (!back) address.push(url);
    if (!plain) { root.classList.add('leaving'); if (crew) { const cloud = t => t && $('.puff', t); crew.carry(cloud(old), cloud(tab(url.pathname))); } }
    choose(url.pathname);
    let doc;
    try { [doc] = await Promise.all([ready, plain ? null : pause(150)]); } catch (e) { location.href = url.href; return; }
    if (mine !== trip) return;
    const spot = () => !back && url.hash && document.getElementById(url.hash.slice(1));
    if (!spot()) scrollTo({ top: back && back.y || 0, behavior: 'instant' });      // before the new map is measured
    swap(doc);
    if (spot()) spot().scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: back && back.y || 0, behavior: 'instant' });
    if (filter && url.hash) filter(url.hash.slice(1));
    const h1 = $('h1', main); if (h1) h1.focus({ preventScroll: true });
    if (crew) crew.spread(); if (mine === trip) root.classList.remove('leaving');
  };
  const travel = (url, back) => go(url, back).catch(() => { location.href = url.href; });

  // Links to other pages of this site go through travel(). Everything else is left to the browser.
  const inside = a => {
    if (!a || a.target || a.hasAttribute('download')) return null;
    const url = address.of(a);
    return url.origin === address.now().origin && /\/$/.test(url.pathname) ? url : null;
  };
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]'), url = inside(link);
    if (!url) return;
    if (url.pathname === here.pathname) {
      if (url.hash) return;
      e.preventDefault(); address.mark(''); here = url; if (filter) filter('');
      scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
      return;
    }
    e.preventDefault();
    history.replaceState({ y: scrollY }, '');
    travel(url);
  });
  ['pointerover', 'touchstart', 'focusin'].forEach(t => addEventListener(t, e => {
    const url = e.target.closest && inside(e.target.closest('a[href]'));
    if (url && url.pathname !== here.pathname) grab(url.pathname).catch(() => {});
  }, { passive: true }));
  addEventListener('popstate', e => {
    const url = address.now();
    if (url.pathname === here.pathname) { here = url; if (filter) filter(url.hash.slice(1)); return; }
    travel(url, { y: e.state && e.state.y, done: e.hasUAVisualTransition });
  });
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
    if (history.state && history.state.y) scrollTo({ top: history.state.y, behavior: 'instant' });
    addEventListener('pagehide', () => history.replaceState({ y: scrollY }, ''));
  }

  addEventListener('DOMContentLoaded', () => {
    mount();
    if (history.state && history.state.y) scrollTo({ top: history.state.y, behavior: 'instant' });
  });
  // Once everything is up, fetch the text of the other pages.
  addEventListener('load', () => setTimeout(() => {
    if (navigator.connection && navigator.connection.saveData) return;
    $$('a', strip).forEach(a => { const p = address.of(a).pathname; if (p !== here.pathname) grab(p).catch(() => {}); });
  }, 600));
  const api = { still, loop, add, map: null };
  return api;
})();

// Séance: asks the Wayback Machine whether a missing URL ever lived, and logs the answer.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const TIMEOUT = 3000;
  const SVG = 'http://www.w3.org/2000/svg';

  // Wayback timestamps are YYYYMMDDhhmmss in UTC; parse by hand.
  function stamp(ts) {
    const s = String(ts || '');
    if (!/^\d{8}/.test(s)) return null;
    const y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6, 8);
    const hh = s.slice(8, 10) || '00', mm = s.slice(10, 12) || '00';
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return { date: `${d} ${MONTHS[m - 1]} ${y}`, time: `${hh}:${mm} UTC`, ms: Date.UTC(y, m - 1, d, +hh, +mm) };
  }
  function today() {
    const n = new Date();
    return { date: `${n.getUTCDate()} ${MONTHS[n.getUTCMonth()]} ${n.getUTCFullYear()}`,
      time: `${String(n.getUTCHours()).padStart(2, '0')}:${String(n.getUTCMinutes()).padStart(2, '0')} UTC`, ms: n.getTime() };
  }

  async function fetchJSON(url) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  }

  // Availability and first capture run side by side, so the wait is one timeout, not two.
  async function seance(target) {
    const q = encodeURIComponent(target);
    const [avail, first] = await Promise.allSettled([
      fetchJSON('https://archive.org/wayback/available?url=' + q),
      fetchJSON('https://web.archive.org/cdx/search/cdx?url=' + q + '&limit=1&output=json&fl=timestamp'),
    ]);
    if (avail.status !== 'fulfilled') return { state: 'out' };
    const c = avail.value && avail.value.archived_snapshots && avail.value.archived_snapshots.closest;
    if (!(c && c.available && c.url)) return { state: 'never' };
    const last = stamp(c.timestamp);
    let born = null;
    if (first.status === 'fulfilled' && Array.isArray(first.value) && first.value[1]) born = stamp(first.value[1][0]);
    if (born && last && born.ms >= last.ms) born = null;
    return { state: 'archived', last, born, url: c.url.replace(/^http:/, 'https:') };
  }

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    for (const c of kids) if (c != null && c !== false) n.append(c);
    return n;
  }
  function svg(tag, attrs) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  const manualSearch = (target) => 'https://web.archive.org/web/*/' + encodeURI(target);

  // ---------- copy per outcome ----------
  const COPY = {
    archived: ['We made contact.', 'This page is gone, but the Internet Archive caught its last transmission. Open the archived copy to read it.'],
    never: ['This station never broadcast.', 'The Internet Archive has no capture of this address. It may have been a typo; the pages below are real.'],
    out: ['The archive is out of range.', 'The Wayback Machine did not answer within 3 seconds, so we cannot say whether this page ever lived.'],
  };

  // ---------- the signal line: state carried by line form ----------
  // archived: solid from first to last capture, doubled amber mark, dashed silence to now.
  // never: dashed silence end to end. out: a broken line. searching: a sweeping trace.
  const W = 1000, H = 96, Y = 48, X0 = 16, X1 = 984;
  function signalLine(r, now) {
    const s = svg('svg', { class: 'signal', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    const ns = { 'vector-effect': 'non-scaling-stroke' };
    const line = (cls, a, b, extra) => s.append(svg('line', { class: cls, x1: a, y1: Y, x2: b, y2: Y, ...ns, ...(extra || {}) }));
    const tick = (cls, x, h) => s.append(svg('line', { class: cls, x1: x, y1: Y - h, x2: x, y2: Y + h, ...ns }));
    if (r.state === 'searching') {
      line('silent', X0, X1);
      s.append(svg('line', { class: 'sweep', x1: X0, y1: Y, x2: X0 + 120, y2: Y, ...ns }));
      return s;
    }
    if (r.state === 'never') { line('silent', X0, X1); tick('now', X1, 10); return s; }
    if (r.state === 'out') {
      for (let a = X0; a < X1; a += 140) line('broken', a, Math.min(a + 70, X1));
      tick('now', X1, 10);
      return s;
    }
    const t0 = (r.born || r.last).ms, span = Math.max(now.ms - t0, 1);
    const x = (t) => X0 + ((t - t0) / span) * (X1 - X0);
    const xb = x(t0), xl = x(r.last.ms);
    if (xl - xb > 1) line('alive', xb, xl, { pathLength: 100 });
    line('silent', xl, X1);
    if (r.born) tick('tick', xb, 14);
    tick('last', xl - 4, 30); tick('last', xl + 4, 30);
    tick('now', X1, 10);
    return s;
  }

  const pad = (n) => String(n).padStart(2, '0');
  function logStamp(when) {
    const d = new Date(when.ms);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  }
  function row(cls, when, what) {
    return el('tr', cls ? { class: cls } : null,
      el('td', { class: 'stamp' }, el('time', { datetime: new Date(when.ms).toISOString() }, logStamp(when))),
      el('td', { class: 'event' }, what));
  }

  function renderLog(r, target, onRetry) {
    const now = today();
    const log = $('log');
    log.dataset.state = r.state;
    const kids = [el('h2', { id: 'log-h', class: 'log-head' }, 'Transmission log', el('span', null, 'Times in UTC'))];
    kids.push(el('div', { class: 'screen' },
      r.state === 'archived' && r.last ? el('p', { class: 'entry' },
        el('span', { class: 'entry-what' }, 'Last transmission'),
        el('time', { class: 'entry-date', datetime: new Date(r.last.ms).toISOString() }, r.last.date),
        el('span', { class: 'entry-time' }, r.last.time)) : null,
      signalLine(r, now)));
    if (r.state === 'searching') {
      kids.push(el('p', { class: 'log-note' }, 'Searching the archive for this address…'));
    } else {
      const rows = el('tbody');
      if (r.state === 'archived') {
        if (r.born) rows.append(row(null, r.born, 'First capture'));
        rows.append(row('hot', r.last || now, 'Last transmission'));
        rows.append(row('quiet', now, 'You tuned in'));
      } else {
        rows.append(row('quiet', now, r.state === 'never' ? 'No capture on record' : 'Archive unreachable'));
      }
      kids.push(el('table', { class: 'rows' },
        el('thead', { class: 'sr' }, el('tr', null, el('th', { scope: 'col' }, 'Time'), el('th', { scope: 'col' }, 'Event'))),
        rows));
    }
    if (r.state === 'out') {
      const retry = el('button', { class: 'btn quiet', type: 'button' }, 'Try the archive again');
      retry.addEventListener('click', onRetry);
      kids.push(el('p', { class: 'log-note' }, 'You can ', el('a', { href: manualSearch(target), rel: 'noopener' }, 'search the Wayback Machine yourself'), ' or ', retry));
    }
    if (r.state === 'archived' && !r.born) kids.push(el('p', { class: 'log-note' }, 'The first capture date did not arrive in time.'));
    log.replaceChildren(...kids.filter(Boolean));
    log.hidden = false;
    if (r.state !== 'searching') { log.classList.remove('drawn'); void log.offsetWidth; log.classList.add('drawn'); }
  }

  // ---------- fuzzy suggestions ----------
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m || !n) return m || n;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const words = (s) => s.toLowerCase().replace(/\.html?$/, '').split(/[^a-z0-9]+/).filter(Boolean);
  function score(missing, route) {
    const mw = words(missing);
    if (!mw.length) return 0;
    const rw = words(route.path).concat((route.keywords || []).map((k) => k.toLowerCase()), words(route.title));
    let s = 0;
    for (const w of mw) {
      let best = 0;
      for (const r of rw) {
        if (r === w) { best = 1; break; }
        const sim = 1 - lev(w, r) / Math.max(w.length, r.length);
        if (sim > best) best = sim;
      }
      if (best >= 0.6) s += best;
    }
    return s / mw.length;
  }
  function renderSuggestions(routes, missing) {
    const ranked = routes.filter((r) => r.path !== '/')
      .map((r, i) => ({ r, s: score(missing, r), i }))
      .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3);
    $('near-h').textContent = ranked.some((x) => x.s > 0) ? 'Closest real pages' : 'Pages that exist';
    $('suggestions').replaceChildren(...ranked.map(({ r }) =>
      el('li', null, el('a', { href: r.path }, r.title + ' ', el('code', null, r.path)))));
  }

  // ---------- static hiss, off until asked for ----------
  let soundOn = false, actx = null;
  function hiss() {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = Math.floor(actx.sampleRate * 0.9);
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = actx.createBufferSource(); src.buffer = buf;
      const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
      const g = actx.createGain(); g.gain.value = 0.12;
      src.connect(f).connect(g).connect(actx.destination); src.start();
    } catch (e) { /* no audio available: stay silent */ }
  }
  function setupSound() {
    const b = $('sound');
    b.hidden = false;
    b.addEventListener('click', () => {
      soundOn = !soundOn;
      b.setAttribute('aria-pressed', String(soundOn));
      b.textContent = soundOn ? 'Sound: on' : 'Sound: off';
      if (soundOn) hiss();
    });
  }

  // ---------- this page ----------
  async function run() {
    const target = location.host + location.pathname;
    renderLog({ state: 'searching' }, target, run);
    const r = await seance(target);
    const [h, l] = COPY[r.state];
    $('headline').textContent = h;
    $('lede').textContent = l;
    document.title = h.replace(/\.$/, '') + ' · Lost signal (404) · Séance';
    const old = $('ghost'); if (old) old.remove();
    if (r.state === 'archived') {
      $('actions').append(el('a', { class: 'btn primary', id: 'ghost', href: r.url, rel: 'noopener' }, 'Open the archived copy'));
    }
    renderLog(r, target, run);
    $('announce').textContent = h + (r.state === 'archived' && r.last ? ` Last transmission ${r.last.date}.` : '');
    hiss();
  }

  function setupOther() {
    $('other').hidden = false;
    const form = $('other-form'), input = $('other-url'), err = $('other-err'), out = $('other-out');
    const btn = form.querySelector('button');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      err.textContent = '';
      let raw = input.value.trim();
      const bad = (m) => { err.textContent = m; input.setAttribute('aria-invalid', 'true'); input.focus(); };
      if (!raw) return bad('Paste a link first.');
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      let u;
      try { u = new URL(raw); } catch (_) { return bad('That is not a web address. Try something like example.com/old-page.'); }
      if (!u.hostname.includes('.')) return bad('That is not a web address. Try something like example.com/old-page.');
      input.removeAttribute('aria-invalid');
      const target = u.host + u.pathname + u.search;
      btn.disabled = true; btn.textContent = 'Asking…';
      out.replaceChildren(el('p', { class: 'lede' }, 'Searching the archive…'));
      const r = await seance(target);
      btn.disabled = false; btn.textContent = 'Ask the archive';
      const kids = [el('p', null, el('strong', null, COPY[r.state][0]), ' ', el('code', null, target))];
      if (r.state === 'archived' && r.last) {
        kids.push(el('p', null, 'Last transmission ', el('strong', null, r.last.date), r.born ? `, first captured ${r.born.date}.` : '.'));
        kids.push(el('p', null, el('a', { href: r.url, rel: 'noopener' }, 'Open the archived copy')));
      } else if (r.state === 'out') {
        kids.push(el('p', null, el('a', { href: manualSearch(target), rel: 'noopener' }, 'Search the Wayback Machine yourself')));
      } else {
        kids.push(el('p', null, 'The archive has no capture of this address.'));
      }
      out.replaceChildren(...kids);
      hiss();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('path').textContent = location.pathname + location.search; // text only, never HTML
    setupSound();
    setupOther();
    fetch('/routes.json').then((r) => r.json())
      .then((routes) => renderSuggestions(routes, location.pathname))
      .catch(() => { /* keep the static list */ });
    run();
  });
})();

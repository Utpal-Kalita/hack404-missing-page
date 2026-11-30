// Séance: asks the Wayback Machine whether a missing URL ever lived.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const TIMEOUT = 3000;

  // ---------- helpers ----------
  // Wayback timestamps are YYYYMMDDhhmmss in UTC; parse by hand.
  function formatStamp(ts) {
    const s = String(ts || '');
    if (!/^\d{8}/.test(s)) return null;
    const y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6, 8);
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }

  async function fetchJSON(url, ms) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  }

  // 'archived' with {date, url} | 'never' | 'out' (error / timeout)
  async function lookup(target) {
    try {
      const data = await fetchJSON('https://archive.org/wayback/available?url=' + encodeURIComponent(target), TIMEOUT);
      const c = data && data.archived_snapshots && data.archived_snapshots.closest;
      if (c && c.available && c.url) {
        return { state: 'archived', date: formatStamp(c.timestamp), url: c.url.replace(/^http:/, 'https:') };
      }
      return { state: 'never' };
    } catch (e) { return { state: 'out' }; }
  }

  async function firstSeen(target) {
    try {
      const rows = await fetchJSON('https://web.archive.org/cdx/search/cdx?url=' + encodeURIComponent(target) + '&limit=1&output=json&fl=timestamp', TIMEOUT);
      return rows && rows[1] ? formatStamp(rows[1][0]) : null;
    } catch (e) { return null; }
  }

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    for (const c of kids) if (c != null) n.append(c);
    return n;
  }
  const manualSearch = (target) => 'https://web.archive.org/web/*/' + encodeURI(target);

  // ---------- fuzzy suggestions ----------
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m || !n) return m || n;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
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
      if (best >= 0.6) s += best; // ignore weak matches
    }
    return s / mw.length;
  }

  function renderSuggestions(routes, missing) {
    const ranked = routes
      .map((r, i) => ({ r, s: score(missing, r), i }))
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .slice(0, 3);
    const ul = $('suggestions');
    ul.replaceChildren(...ranked.map(({ r }) =>
      el('li', null, el('a', { href: r.path }, r.title + ' ', el('code', null, r.path)))));
  }

  // ---------- static hiss (off by default) ----------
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
    } catch (e) { /* no audio: stay silent */ }
  }

  // ---------- result rendering ----------
  function resultNodes(res, target, life) {
    if (res.state === 'archived') {
      return [
        el('p', { class: 'label' }, 'Last seen alive'),
        el('span', { class: 'date' }, res.date || 'a date the archive could not read'),
        life ? el('p', { class: 'lifespan' }, life) : null,
        el('p', null, el('a', { href: res.url, rel: 'noopener' }, 'Visit its ghost in the Wayback Machine')),
      ];
    }
    if (res.state === 'never') {
      return [el('p', null, 'The archive holds no copy of this address. It may have been a typo. The pages below are the closest real ones.')];
    }
    return [el('p', null, 'The Wayback Machine did not answer in time. ',
      el('a', { href: manualSearch(target), rel: 'noopener' }, 'Search the archive yourself'), '.')];
  }

  const HEAD = {
    archived: 'We made contact.',
    never: 'This station never broadcast.',
    out: 'The archive is out of range tonight.',
  };

  const LEDE = {
    archived: 'This page is gone, but the Internet Archive caught its last transmission.',
    never: 'The Internet Archive has no record of this address.',
    out: 'We could not reach the Internet Archive. The pages below are still here.',
  };

  async function seanceForHere() {
    const path = location.pathname + location.search;
    $('path').textContent = path; // text only, never HTML
    const target = location.host + location.pathname;
    const reading = $('reading');
    reading.dataset.state = 'searching';
    $('status').hidden = false;

    const res = await lookup(target);
    let life = null;
    if (res.state === 'archived') {
      const born = await firstSeen(target);
      if (born && born !== res.date) life = `First seen ${born}. Last seen ${res.date}.`;
    }
    $('headline').textContent = HEAD[res.state];
    $('lede').textContent = LEDE[res.state];
    const out = $('result');
    out.replaceChildren(...resultNodes(res, target, life).filter(Boolean));
    out.hidden = false;
    reading.dataset.state = res.state;
    document.title = HEAD[res.state].replace(/\.$/, '') + ' · Lost signal (404) - Séance';
    hiss();
  }

  function setupOther() {
    $('other').hidden = false;
    const form = $('other-form'), input = $('other-url'), err = $('other-err'), out = $('other-result');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      let raw = input.value.trim();
      if (!raw) { err.textContent = 'Paste a link first.'; input.focus(); return; }
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      let u;
      try { u = new URL(raw); } catch (_) { err.textContent = 'That does not look like a web address.'; input.focus(); return; }
      if (!u.hostname.includes('.')) { err.textContent = 'That does not look like a web address.'; input.focus(); return; }
      const target = u.host + u.pathname + u.search;
      out.replaceChildren(el('p', { class: 'status' }, 'Searching the archive…'));
      const res = await lookup(target);
      out.replaceChildren(el('div', { class: 'result' },
        el('p', null, el('strong', null, HEAD[res.state])),
        ...resultNodes(res, target, null).filter(Boolean)));
      hiss();
    });
  }

  function setupSound() {
    const b = $('sound');
    b.hidden = false;
    b.addEventListener('click', () => {
      soundOn = !soundOn;
      b.setAttribute('aria-pressed', String(soundOn));
      b.textContent = soundOn ? 'Sound on' : 'Sound off';
      if (soundOn) hiss();
    });
  }

  // ---------- boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    setupSound();
    setupOther();
    fetch('/routes.json').then((r) => r.json())
      .then((routes) => renderSuggestions(routes, location.pathname))
      .catch(() => { /* keep the static list */ });
    seanceForHere();
  });
})();

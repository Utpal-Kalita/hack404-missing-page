// Séance: asks the Wayback Machine whether a missing URL ever lived, and posts the answer on a departure board.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const TIMEOUT = 6000;

  // ---------- time ----------
  // Wayback timestamps are YYYYMMDDhhmmss in UTC; parse by hand.
  function stamp(ts) {
    const s = String(ts || '');
    if (!/^\d{8}/.test(s)) return null;
    const y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6, 8);
    const hh = +(s.slice(8, 10) || 0), mm = +(s.slice(10, 12) || 0);
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return { date: `${d} ${MONTHS[m - 1]} ${y}`, ms: Date.UTC(y, m - 1, d, hh, mm) };
  }
  const pad = (n) => String(n).padStart(2, '0');
  const boardTime = (ms) => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  function age(ms) {
    const d = new Date(ms), n = new Date();
    let m = (n.getUTCFullYear() - d.getUTCFullYear()) * 12 + n.getUTCMonth() - d.getUTCMonth();
    if (n.getUTCDate() < d.getUTCDate()) m--;
    if (m < 1) return 'under a month';
    const y = Math.floor(m / 12), mo = m % 12;
    return [y ? `${y} yr` : '', mo ? `${mo} mo` : ''].filter(Boolean).join(' ');
  }

  // ---------- archive ----------
  async function fetchJSON(url) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  }
  // Availability and first capture run side by side: one timeout, not two.
  async function seance(target) {
    const q = encodeURIComponent(target).replace(/%2F/g, '/');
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
  const manualSearch = (target) => 'https://web.archive.org/web/*/' + encodeURI(target);

  // ---------- dom ----------
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    for (const c of kids) if (c != null && c !== false) n.append(c);
    return n;
  }
  const ICON = {
    left: 'M20 12H5M11 5l-7 7 7 7',
    right: 'M4 12h15M13 5l7 7-7 7',
    out: 'M7 17L18 6M9 6h9v9',
  };
  function sign(href, icon, title, sub, cls) {
    const a = el('a', { class: 'sign' + (cls ? ' ' + cls : ''), href });
    a.innerHTML = `<span class="pict"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[icon]}"/></svg></span>`;
    a.append(el('span', null, el('strong', null, title), el('small', null, sub)));
    return a;
  }
  // Each character is its own flap, so the row settles like a split-flap board.
  function flaps(text, start) {
    const f = document.createDocumentFragment();
    f.append(el('span', { class: 'sr' }, text));
    const vis = el('span', { 'aria-hidden': 'true' });
    let i = start;
    text.split(' ').forEach((w, wi) => {
      if (wi) vis.append(' ');
      const word = el('span', { class: 'word' });
      for (const ch of w) word.append(el('span', { class: 'flip', style: `--i:${i++}` }, ch));
      vis.append(word);
    });
    f.append(vis);
    return f;
  }

  // ---------- copy ----------
  const COPY = {
    archived: ['We made contact.', 'The page is gone, but the Internet Archive caught its last departure. Its archived copy is still there.'],
    never: ['This page never existed.', 'The Internet Archive has no capture of this address. It may have been a typo; the signs below lead to real pages.'],
    out: ['The archive is out of range.', 'The Wayback Machine did not answer within 3 seconds, so we cannot say whether this page ever lived.'],
  };

  // ---------- the board ----------
  function renderBoard(r, target, onRetry) {
    const b = $('board');
    b.hidden = false;
    b.classList.remove('drawn');
    const head = el('h2', { id: 'board-h' }, 'Departures for this address', el('span', null, 'UTC'));
    if (r.state === 'searching') {
      b.replaceChildren(head, el('p', { class: 'wait' }, 'Checking the archive…'));
      return;
    }
    const rows = [];
    const now = Date.now();
    if (r.state === 'archived') {
      if (r.born) rows.push(['', boardTime(r.born.ms), 'First capture', 'Arrived']);
      rows.push(['hot', boardTime(r.last.ms), 'Last capture', 'Departed']);
      rows.push(['dim', boardTime(now), 'You', 'Too late']);
    } else if (r.state === 'never') {
      rows.push(['dim', boardTime(now), 'No capture', 'Never ran']);
    } else {
      rows.push(['dim', boardTime(now), 'Archive', 'No signal']);
    }
    let i = 0;
    const tbody = el('tbody');
    for (const [cls, t, what, status] of rows) {
      const tr = el('tr', cls ? { class: cls } : null,
        el('td', { class: 't' }, flaps(t, i)), el('td', null, flaps(what, i + 4)), el('td', { class: 's' }, flaps(status, i + 8)));
      tbody.append(tr);
      i += 6;
    }
    const kids = [head, el('table', null,
      el('thead', { class: 'sr' }, el('tr', null, el('th', { scope: 'col' }, 'Time'), el('th', { scope: 'col' }, 'Event'), el('th', { scope: 'col' }, 'Status'))),
      tbody)];
    if (r.state === 'out') {
      const retry = el('button', { class: 'linkbtn', type: 'button' }, 'try again');
      retry.addEventListener('click', onRetry);
      kids.push(el('p', { class: 'note' }, el('a', { href: manualSearch(target), rel: 'noopener' }, 'Search the archive yourself'), ' or ', retry, '.'));
    }
    b.replaceChildren(...kids);
    void b.offsetWidth; b.classList.add('drawn');
  }

  // ---------- suggestions ----------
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
    $('suggestions').replaceChildren(...ranked.map(({ r }) => el('li', null, sign(r.path, 'right', r.title, r.path))));
  }

  // ---------- sound (off until asked for) ----------
  let soundOn = false, actx = null;
  function blip(freq, dur, vol) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { /* no audio: stay silent */ }
  }
  // The two-note airport chime, played when the board settles.
  const chime = () => { blip(784, 0.6, 0.08); setTimeout(() => blip(523, 0.9, 0.08), 260); };
  function setupSound() {
    const b = $('sound');
    b.hidden = false;
    b.addEventListener('click', () => {
      soundOn = !soundOn;
      b.setAttribute('aria-pressed', String(soundOn));
      b.textContent = soundOn ? 'Sound: on' : 'Sound: off';
      if (soundOn) chime();
    });
  }

  // ---------- the walker: jump the suitcases toward the dead page's gate ----------
  // Distance is counted in real days since the archive last saw the page.
  let walker = { goal() {} };
  function setupWalker() {
    const sec = $('walk'), btn = $('walk-btn'), cv = $('walk-canvas'), ctx = cv.getContext('2d');
    sec.hidden = false;
    const H = 132, GROUND = 108, X = 64, ink = '#0b0b0b', yellow = '#ffcc00';
    let W = 832;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(280, Math.round(cv.getBoundingClientRect().width));
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    let running = false, paused = false, over = false, won = false, t = 0, y = 0, vy = 0, speed = 4, dist = 0, bags = [], last = 0, gap = 0;
    let goalDays = 0, gatePath = '';
    const days = () => Math.floor(dist / 12);
    function reset() { y = 0; vy = 0; speed = 4; dist = 0; bags = []; gap = 90; over = false; won = false; t = 0; }
    function start() { running = true; paused = false; last = performance.now(); requestAnimationFrame(loop); }
    function press() {
      if (!running || over || won) { reset(); start(); return; }
      if (paused) { start(); return; }
      if (y === 0) { vy = 7.8; blip(660, 0.08, 0.05); }
    }
    // Filled walking pictogram, always mid-stride.
    function person(x, yy, phase) {
      const top = GROUND - 46 - yy, s = Math.sin(phase) * 0.5 + 0.5;
      ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.arc(x + 2, top, 6, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(x + 1, top + 9); ctx.lineTo(x - 1, top + 27); ctx.stroke();
      ctx.lineWidth = 5;
      const a = 6 + s * 6, l = 7 + s * 7;
      ctx.beginPath();
      ctx.moveTo(x, top + 12); ctx.lineTo(x + a, top + 24);
      ctx.moveTo(x, top + 12); ctx.lineTo(x - a, top + 23);
      ctx.moveTo(x - 1, top + 26); ctx.lineTo(x + l, top + 36); ctx.lineTo(x + l + 2, top + 46);
      ctx.moveTo(x - 1, top + 26); ctx.lineTo(x - l, top + 46);
      ctx.stroke();
    }
    function bag(x, h) {
      ctx.fillStyle = ink;
      ctx.fillRect(x, GROUND - h, 22, h);
      ctx.fillRect(x + 7, GROUND - h - 5, 8, 3);
      ctx.fillStyle = yellow; ctx.fillRect(x + 3, GROUND - h + 5, 16, 2);
    }
    function gate(x) {
      ctx.fillStyle = ink; ctx.fillRect(x, 30, 4, GROUND - 30);
      ctx.fillRect(x - 96, 30, 100, 24);
      ctx.fillStyle = yellow; ctx.font = '600 12px "Red Hat Mono", monospace'; ctx.textAlign = 'left';
      const seg = gatePath.split('/').filter(Boolean).pop() || '/';
      ctx.fillText(seg.length > 12 ? seg.slice(0, 11) + '…' : seg, x - 90, 46);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink; ctx.fillRect(0, GROUND, W, 2);
      if (goalDays && days() > goalDays - 60) gate(X + (goalDays - days()) * 12 + 40);
      for (const b of bags) bag(b.x, b.h);
      person(X, y, running && !over ? t / 4 : 1);
      ctx.fillStyle = ink; ctx.font = '600 15px Hind, system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(goalDays ? `Day ${days()} of ${goalDays}` : `Day ${days()}`, W - 4, 18);
      ctx.textAlign = 'left';
      const msg = won ? 'You reached the gate. The page had already left.' : over ? 'Tripped on a suitcase. Tap to walk again.' : paused ? 'Paused. Tap to carry on.' : !running ? (goalDays ? 'Tap to walk to its gate.' : 'Tap to walk.') : '';
      if (msg) ctx.fillText(msg, X + 28, 18);
    }
    function loop(now) {
      if (!running || paused || over || won) return;
      const dt = Math.min((now - last) / 16.67, 3); last = now; t += dt;
      dist += speed * dt; speed = Math.min(4 + dist / 1200, 8);
      vy -= 0.6 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
      gap -= speed * dt;
      const nearGate = goalDays && days() > goalDays - 70;
      if (gap <= 0 && !nearGate) { bags.push({ x: W + 10, h: 18 + Math.round(Math.random() * 12) }); gap = 240 + Math.random() * 260; }
      for (const b of bags) b.x -= speed * dt;
      bags = bags.filter((b) => b.x > -30);
      for (const b of bags) if (b.x < X + 8 && b.x + 22 > X - 8 && y < b.h - 2) { over = true; blip(220, 0.25, 0.06); }
      if (goalDays && days() >= goalDays) { won = true; chime(); }
      draw();
      if (!over && !won) requestAnimationFrame(loop);
    }
    btn.addEventListener('click', press);
    window.addEventListener('resize', () => { size(); draw(); });
    // Pause, never discard, when the tab hides or the strip leaves the screen.
    const pause = () => { if (running && !over && !won && !paused) { paused = true; draw(); } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { if (!es[0].isIntersecting) pause(); }).observe(cv);
    size(); reset(); draw();
    walker = { goal(d, path) { goalDays = d; gatePath = path; if (!running) draw(); } };
  }

  // ---------- this page ----------
  async function run() {
    const target = location.host + location.pathname;
    renderBoard({ state: 'searching' }, target, run);
    const r = await seance(target);
    const [h, l] = COPY[r.state];
    $('headline').textContent = h;
    $('lede').textContent = l;
    document.title = h.replace(/\.$/, '') + ' · Page not found (404) · Séance';
    const old = $('ghost'); if (old) old.remove();
    if (r.state === 'archived') {
      const g = sign(r.url, 'out', 'Open the archived copy', r.last ? `Wayback Machine · captured ${r.last.date}` : 'Wayback Machine', 'overhead');
      if (r.last) g.append(el('span', { class: 'code' }, age(r.last.ms) + ' ago'));
      g.id = 'ghost'; g.rel = 'noopener';
      $('signs').append(g);
    }
    renderBoard(r, target, run);
    // Short answers put the signs to real pages first; a found page keeps its board up top.
    const near = document.querySelector('.near');
    if (r.state === 'archived') $('board').after(near); else $('board').before(near);
    walker.goal(r.state === 'archived' && r.last ? Math.floor((Date.now() - r.last.ms) / 864e5) : 0, location.pathname);
    $('announce').textContent = h + (r.state === 'archived' && r.last ? ` Last captured ${r.last.date}.` : '');
    chime();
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
      out.replaceChildren(el('p', null, 'Checking the archive…'));
      const r = await seance(target);
      btn.disabled = false; btn.textContent = 'Ask the archive';
      const kids = [el('p', null, el('strong', null, COPY[r.state][0]), ' ', el('code', null, target))];
      if (r.state === 'archived' && r.last) {
        kids.push(el('p', null, 'Last captured ', el('strong', null, r.last.date), r.born ? `, first captured ${r.born.date}.` : '.'));
        kids.push(sign(r.url, 'out', 'Open the archived copy', 'Wayback Machine'));
      } else if (r.state === 'out') {
        kids.push(el('p', null, el('a', { href: manualSearch(target), rel: 'noopener' }, 'Search the archive yourself')));
      }
      out.replaceChildren(...kids);
      chime();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('path').textContent = location.pathname + location.search; // text only, never HTML
    setupSound();
    setupOther();
    setupWalker();
    fetch('/routes.json').then((r) => r.json())
      .then((routes) => renderSuggestions(routes, location.pathname))
      .catch(() => { /* keep the static signs */ });
    run();
  });
})();

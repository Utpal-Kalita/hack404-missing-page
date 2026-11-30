// Séance: asks the Wayback Machine whether a missing URL ever lived, and posts the answer on a departure board.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const TIMEOUT = 3000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    [...text].forEach((ch, i) => vis.append(el('span', { class: 'flip', style: `--i:${start + i}` }, ch === ' ' ? ' ' : ch)));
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
      rows.push(['dim', boardTime(now), 'No capture on record', 'Never ran']);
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

  // ---------- the walker: jump the suitcases ----------
  function setupWalker() {
    const sec = $('walk'), btn = $('walk-btn'), cv = $('walk-canvas'), ctx = cv.getContext('2d');
    sec.hidden = false;
    const H = 132, GROUND = 108;
    let W = 832, dpr = 1;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(280, Math.round(cv.getBoundingClientRect().width));
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    let running = false, over = false, t = 0, y = 0, vy = 0, speed = 4, dist = 0, best = 0, bags = [], last = 0, gap = 0;
    const ink = '#0b0b0b';
    function reset() { y = 0; vy = 0; speed = 4; dist = 0; bags = []; gap = 60; over = false; }
    function jump() {
      if (!running || over) { reset(); running = true; last = performance.now(); requestAnimationFrame(loop); return; }
      if (y === 0) { vy = 7.8; blip(660, 0.08, 0.05); }
    }
    function person(x, yy, phase) {
      // Pictogram walker: head, torso, swinging limbs. Square caps, one stroke weight.
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 5; ctx.lineCap = 'square';
      const top = GROUND - 44 - yy;
      ctx.beginPath(); ctx.arc(x, top, 5.5, 0, Math.PI * 2); ctx.fill();
      const s = Math.sin(phase) * 9, s2 = Math.sin(phase + Math.PI) * 9;
      ctx.beginPath();
      ctx.moveTo(x, top + 10); ctx.lineTo(x - 1, top + 26);          // torso
      ctx.moveTo(x, top + 13); ctx.lineTo(x + s * .8, top + 24);      // arm
      ctx.moveTo(x, top + 13); ctx.lineTo(x + s2 * .8, top + 24);     // arm
      ctx.moveTo(x - 1, top + 26); ctx.lineTo(x - 1 + s, top + 42);   // leg
      ctx.moveTo(x - 1, top + 26); ctx.lineTo(x - 1 + s2, top + 42);  // leg
      ctx.stroke();
    }
    function bag(x, h) {
      ctx.fillStyle = ink;
      ctx.fillRect(x, GROUND - h, 22, h);
      ctx.fillRect(x + 7, GROUND - h - 5, 8, 3);
      ctx.fillStyle = '#ffcc00'; ctx.fillRect(x + 3, GROUND - h + 5, 16, 2);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink; ctx.fillRect(0, GROUND, W, 2);
      for (let x = -((dist * 1) % 40); x < W; x += 40) ctx.fillRect(x, GROUND + 8, 14, 2);
      for (const b of bags) bag(b.x, b.h);
      person(64, y, running && !over ? t / 4.5 : 0);
      ctx.fillStyle = ink; ctx.font = '600 14px Hind, system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`${Math.floor(dist / 10)} m` + (best ? `   best ${best} m` : ''), W - 12, 22);
      ctx.textAlign = 'left';
      if (!running) ctx.fillText('Press Space or tap to walk', 104, 52);
      if (over) ctx.fillText('Tripped. Space or tap to walk again', 104, 52);
    }
    function loop(now) {
      if (!running || over) return;
      const dt = Math.min((now - last) / 16.67, 3); last = now; t += dt;
      dist += speed * dt; speed = Math.min(4 + dist / 900, 9);
      vy -= 0.6 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
      gap -= speed * dt;
      if (gap <= 0) { bags.push({ x: W + 10, h: 18 + Math.round(Math.random() * 14) }); gap = 220 + Math.random() * 260; }
      for (const b of bags) b.x -= speed * dt;
      bags = bags.filter((b) => b.x > -30);
      for (const b of bags) if (b.x < 70 && b.x + 22 > 56 && y < b.h - 2) {
        over = true; best = Math.max(best, Math.floor(dist / 10)); blip(220, 0.25, 0.06);
      }
      draw();
      if (!over) requestAnimationFrame(loop);
    }
    btn.addEventListener('click', jump);
    btn.addEventListener('keydown', (e) => { if (e.key === ' ' && running && !over) { e.preventDefault(); jump(); } });
    window.addEventListener('resize', () => { size(); draw(); });
    // Pause when the strip scrolls away or the tab hides, so it never runs unseen.
    document.addEventListener('visibilitychange', () => { if (document.hidden && running && !over) { running = false; draw(); } });
    size(); draw();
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
      const g = sign(r.url, 'out', 'Open the archived copy', 'Wayback Machine · ' + (r.last ? r.last.date : 'latest capture'));
      g.id = 'ghost'; g.rel = 'noopener';
      $('signs').append(g);
    }
    renderBoard(r, target, run);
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

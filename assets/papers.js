// The small animations of the papers. Each one shows in a few seconds what a paper is about, and then starts again.
// They are sketches. Where the numbers are real, the text under the animation says so.
// The signs are those of the other figures: a disc is a service, a ring is a place, a small dot is a message.
// Blue is traffic, green is allowed or faster, red is refused or slower.
(() => {
  'use strict';
  if (!window.Site || !Site.cloud) return;
  const WIDE = 360, HIGH = 180, WHITE = '#eef3f9', SOFT = '#b4c0d0', DIM = '#8091a8', LINE = '#3b475a', BODY = '#0a0f18', BLUE = '#57a8ff', GREEN = '#c8f25c', RED = '#ff7f6b';
  const clip = t => t < 0 ? 0 : t > 1 ? 1 : t, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clip(t)) < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
  const go = (t, a, b) => ease((t - a) / (b - a)), run = (t, a, b) => clip((t - a) / (b - a));                    // from 0 at a to 1 at b, softly or evenly
  const on = (t, a, b = 1e9, d = .3) => Math.min(run(t, a, a + d), 1 - run(t, b - d, b));                          // to be seen from a to b
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // ---------- drawing ----------
  let c = null, big = 1, dim = 1;                                              // the sheet, how much larger the letters are on small ones, and how solid everything is
  const slab = (x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };      // older browsers have no round corners
  const disc = (x, y, r, ink = WHITE, a = 1) => { if (a < .01 || r < .05) return; c.globalAlpha = a * dim; c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const pen = (ink, a, w, dash) => { c.globalAlpha = a * dim; c.strokeStyle = ink; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash || []); };
  const ring = (x, y, r, ink = WHITE, a = 1, w = 1.5, dash, p = 1) => { if (a < .01 || r < .05 || p <= 0) return; pen(ink, a, w, dash); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * p); c.stroke(); };
  const long = q => { let s = 0; for (let i = 1; i < q.length; i++) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return s; };
  const at = (q, p) => { let s = long(q) * clip(p); for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (s <= d || i === q.length - 1) { const f = d ? Math.min(1, s / d) : 0; return [mix(q[i - 1][0], q[i][0], f), mix(q[i - 1][1], q[i][1], f)]; } s -= d; } return q[0]; };
  const line = (q, ink = LINE, a = 1, w = 1.2, dash, p = 1) => {               // the first part p of a line
    if (a < .01 || p <= 0) return; pen(ink, a, w, dash); c.beginPath(); c.moveTo(...q[0]); let s = long(q) * clip(p); for (let i = 1; i < q.length && s > 0; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), f = d ? Math.min(1, s / d) : 1; c.lineTo(mix(q[i - 1][0], q[i][0], f), mix(q[i - 1][1], q[i][1], f)); s -= d; } c.stroke();
  };
  const bow = (p, q, lift) => many(21, i => { const t = i / 20; return [mix(p[0], q[0], t), mix(p[1], q[1], t) - lift * 4 * t * (1 - t)]; });
  const words = (text, x, y, a = 1, ink = SOFT, align = 'center', size = 12, weight = 500) => { if (a < .01) return; c.globalAlpha = a * dim; c.fillStyle = ink; c.font = `${weight} ${size * big}px "Site Sans", system-ui, sans-serif`; c.textAlign = align; c.fillText(text, x, y); };
  const box = (x, y, w, h, r, ink = SOFT, a = 1, lw = 1.4, fill, dash) => { if (a < .01) return; slab(x, y, w, h, r); if (fill) { c.globalAlpha = a * dim; c.fillStyle = fill; c.fill(); } pen(ink, a, lw, dash); c.stroke(); };
  const bar = (x, y, w, h, ink, a = 1) => { if (a < .01 || w <= 0) return; c.globalAlpha = a * dim; c.fillStyle = ink; slab(x, y, Math.max(w, .1), h, Math.min(2, w / 2)); c.fill(); };
  const cloud = (x, y, w, a = 1, ink = WHITE, lw = 1.8) => { if (a < .01) return; Site.cloud.icon(c, x, y, w); c.globalAlpha = a * dim; c.fillStyle = '#0d1420'; c.fill(); pen(ink, a, lw); c.stroke(); };
  const phone = (x, y, a = 1) => { box(x - 5.5, y - 9.5, 11, 19, 2.6, WHITE, a, 1.5, BODY); line([[x - 1.6, y + 6.6], [x + 1.6, y + 6.6]], WHITE, a, 1.2); };
  const tick = (x, y, a = 1, s = 1) => line([[x - 4 * s, y + .2 * s], [x - 1.2 * s, y + 3 * s], [x + 4.4 * s, y - 3.4 * s]], GREEN, a, 1.9);
  const cross = (x, y, a = 1, s = 1) => { line([[x - 3.6 * s, y - 3.6 * s], [x + 3.6 * s, y + 3.6 * s]], RED, a, 1.9); line([[x + 3.6 * s, y - 3.6 * s], [x - 3.6 * s, y + 3.6 * s]], RED, a, 1.9); };
  // A message on its way along a line, from a to b. It leaves a short tail.
  const send = (q, t, a, b, ink = BLUE, r = 3.2) => { if (t < a || t > b + .16) return false; for (let i = 4; i > 0; i--) { const p = (t - i * .035 - a) / (b - a); if (p > 0 && p < 1) disc(...at(q, ease(p)), r * (1 - i * .13), ink, .42 - i * .08); } if (t <= b) disc(...at(q, go(t, a, b)), r, ink); return t <= b; };
  const pulse = (x, y, t, a, ink = WHITE, r = 8) => { const p = run(t, a, a + .6); if (p > 0 && p < 1) ring(x, y, r + 8 * p, ink, .8 * (1 - p), 1.4); };

  // ---------- the papers ----------
  const FILMS = {

    // A request passes through four services. If they are spread over two places it goes back and forth, and every trip counts.
    '5g-map': [9.6, 8.4, t => {
      const a = 1 - run(t, 9.2, 9.6), you = [21, 80], y = 82, moved = go(t, 3.6, 4.5), s = [[103, y], [264, y], [mix(127, 288, moved), y - 26 * Math.sin(Math.PI * moved)], [312, y]];
      cloud(115, 74, 78, a); cloud(288, 66, 116, a); words('edge zone', 115, 119, a); words('cloud region', 288, 119, a);
      const trips = [bow([103, y], [264, y], 30), bow([264, y], [127, y], -13), bow([127, y], [312, y], 46)], T = [1.05, 1.8, 2.55, 3.3], seen = 1 - run(t, 3.5, 3.9);
      trips.forEach((q, i) => line(q, RED, a * seen * .75, 1.3, null, go(t, T[i], T[i + 1])));
      const first = bow([103, y], [264, y], 30), next = [[264, y], [288, y], [312, y]]; line(first, GREEN, a * .75, 1.3, null, go(t, 5.15, 5.9)); line(next, GREEN, a * .75, 1.3, null, run(t, 5.9, 6.3)); line([you, [103, y]], LINE, a, 1.2);
      phone(...you, a); s.forEach(q => disc(...q, 6.4, WHITE, a));
      send([you, [103, y]], t, .6, 1.05); trips.forEach((q, i) => send(q, t, T[i], T[i + 1])); send([you, [103, y]], t, 4.7, 5.15); send(first, t, 5.15, 5.9); send(next, t, 5.9, 6.3);
      const w1 = 62 * run(t, .6, 3.3) * 2.7, w2 = 62 * run(t, 4.7, 6.3) * 1.6; bar(15, 141, w1, 6, RED, a); bar(15, 160, w2, 6, GREEN, a); words('3 trips', 23 + w1, 148, a * on(t, 3.1), SOFT, 'left'); words('not to scale', 346, 148, a * on(t, 3.4), DIM, 'right', 11.2); words('1 trip', 23 + w2, 167, a * on(t, 6.1, 6.8, .15), SOFT, 'left'); words('1 trip, 20 to 200 ms less', 23 + w2, 167, a * on(t, 6.65, 1e9, .15), WHITE, 'left', 12, 600);
    }],

    // Before a call a service asks the registry twice. The mesh brings the answers in advance, and knows a backup.
    '5g-stream': [10.4, 9.2, t => {
      const a = 1 - run(t, 10, 10.4), A = [64, 98], B = [262, 74], C = [262, 132], R = [180, 26], old = on(t, 0, 4.1), mesh = on(t, 4.2), down = go(t, 7.7, 7.9), ask = [A, R], back = [R, A], call = [A, B], other = [A, C];
      line(ask, LINE, a, 1.2); line(call, LINE, a, 1.2); line(other, LINE, a * .55, 1.2, [2, 4]); words('without the mesh', 15, 24, a * old, SOFT, 'left'); words('with the mesh', 15, 24, a * mesh, GREEN, 'left', 12, 600);
      words('registry', 196, 30, a, SOFT, 'left'); words('backup', 279, 136, a, SOFT, 'left');
      disc(...R, 7, WHITE, a); disc(...A, 8, WHITE, a); disc(...B, 8, WHITE, a * (1 - .75 * down)); disc(...C, 8, WHITE, a * mix(.55, 1, down)); [A, B, C].forEach(q => ring(...q, 13, GREEN, a * mesh, 1.5));
      send(ask, t, .5, 1, BLUE); send(back, t, 1, 1.5, BLUE); send(ask, t, 1.6, 2.1, BLUE); send(back, t, 2.1, 2.6, BLUE); send(call, t, 2.7, 3.3); pulse(...B, t, 3.3);
      const near = i => [A[0] + 13 * Math.cos(-2.1 - i * .75), A[1] + 13 * Math.sin(-2.1 - i * .75)]; [0, 1].forEach(i => { const p = go(t, 4.5 + i * .25, 5.2 + i * .25); if (p > 0) disc(mix(R[0], near(i)[0], p), mix(R[1], near(i)[1], p), 3.4, GREEN, a); });
      send(call, t, 5.9, 6.5); pulse(...B, t, 6.5); send(call, t, 6.8, 7.4); cross(...B, a * down); send(other, t, 8.2, 8.8); pulse(...C, t, 8.8);
      const n = t < 1 ? 0 : t < 2.1 ? 1 : 2; words(n === 1 ? '1 trip to the registry' : n + ' trips to the registry', 15, 164, a * old, SOFT, 'left', 12.5); words('0 trips to the registry', 15, 164, a * mesh * on(t, 5.9), WHITE, 'left', 12.5, 600);
    }],

    // A message is wrapped by a proxy, travels and is unwrapped. Below it is the trace of the same call.
    'mesh-encapsulation': [8.6, 7.7, t => {
      const a = 1 - run(t, 8.2, 8.6), y = 56, X = [30, 88, 272, 330], T = [.5, .9, 1.5, 2.5, 3.1, 3.5, 4.2, 4.6, 5.2, 6.2, 6.8, 7.2], P = [0, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 0]; let k = 0; while (k < 11 && t > T[k + 1]) k++;
      line([[30, y], [330, y]], LINE, a); disc(X[0], y, 8, WHITE, a); disc(X[3], y, 8, WHITE, a); [1, 2].forEach(i => box(X[i] - 15, y - 15, 30, 30, 8, BLUE, a, 1.5, BODY)); words('service', X[0], y + 30, a); words('proxy', X[1], y + 30, a); words('proxy', X[2], y + 30, a); words('service', X[3], y + 30, a);
      if (t > T[0] && t < T[11]) { const x = mix(X[P[k]], X[P[Math.min(11, k + 1)]], go(t, T[k], T[Math.min(11, k + 1)])), wrap = t < 5 ? Math.min(go(t, T[1], T[2]), 1 - go(t, T[3], T[4])) : Math.min(go(t, T[7], T[8]), 1 - go(t, T[9], T[10])), r = 5 + 5.5 * wrap; box(x - r, y - r, 2 * r, 2 * r, 2 + 2 * wrap, BLUE, a * wrap, 1.7, '#16314f'); box(x - 4, y - 4, 8, 8, 1.6, WHITE, a, 1, WHITE); }
      const rows = [['proxies', 118, BLUE, [[1, 2], [3, 4], [7, 8], [9, 10]]], ['network', 137, DIM, [[2, 3], [8, 9]]], ['service', 156, WHITE, [[5, 6]]]], x = s => 86 + (s - .9) / 5.9 * 254;
      rows.forEach(([name, top, ink, parts]) => { words(name, 15, top + 7, a, name === 'proxies' && t > 7 ? WHITE : SOFT, 'left'); line([[86, top + 4], [340, top + 4]], LINE, a * .6, 1); parts.forEach(([p, q]) => bar(x(T[p]), top, (x(T[q]) - x(T[p])) * run(t, T[p], T[q]), 8, ink, a)); });
      words('not to scale', 340, 174, a, DIM, 'right', 11.2); const e = on(t, 7.1, 8.4); rows[0][3].forEach(([p, q]) => box(x(T[p]) - 2.5, 115.5, x(T[q]) - x(T[p]) + 5, 13, 3.5, WHITE, a * e * .9, 1.2));
    }],

    // Third-party apps at the door of the controller: who is it, and what may it do?
    'xrf': [11.6, 4.7, t => {
      const a = 1 - run(t, 11.2, 11.6), door = [147, 86], S = [[301, 41], [301, 85], [301, 129]], names = ['signal data', 'settings', 'other apps'];
      line([[158, 68], [158, 30], [168, 20], [339, 20], [349, 30], [349, 148], [339, 158], [168, 158], [158, 148], [158, 104]], SOFT, a, 1.6); words('controller', 254, 13, a); S.forEach((q, i) => { ring(...q, 7, SOFT, a, 1.5); words(names[i], q[0], q[1] + 21, a); });
      const app = (x, y, ink, v, key) => { if (v < .01) return; box(x - 7, y - 7, 14, 14, 3.5, ink, a * v, 1.7, BODY); if (key > 0) disc(x + 7, y - 7, 3.6 * key, GREEN, a * v); };
      const way = (from, t0, t1, t2, t3, to) => { const p = go(t, t0, t1), q = go(t, t2, t3), x = mix(from[0], door[0] - 10, p), y = mix(from[1], door[1], p); return [mix(x, to[0], q), mix(y, to[1], q)]; };
      const check = (t0, good) => { const p = run(t, t0, t0 + .8); if (p > 0 && t < t0 + (good ? 1.3 : 1)) { ring(door[0] - 10, door[1], 15, good || p < 1 ? WHITE : RED, a, 1.6, null, p); if (p === 1) good ? tick(door[0] - 10, door[1] - 25, a) : cross(door[0] - 10, door[1] - 25, a); } };
      const one = way([24, 50], .3, 1.1, 2.3, 3, [213, 58]), bad = way([24, 86], 5.1, 5.8, 6.7, 7.4, [10, 128]), two = way([24, 124], 7.5, 8.2, 9.3, 9.9, [213, 118]);
      line([[220, 56], S[0]], GREEN, a * on(t, 3.1), 1.3, null, go(t, 3.1, 3.6)); line([[220, 62], S[1]], RED, a * on(t, 3.9, 5), 1.3, null, .82 * go(t, 3.9, 4.3)); cross(285, 81, a * on(t, 4.3, 5.4)); send([[220, 56], S[0]], t, 3.1, 3.6, GREEN); disc(...S[0], 4, GREEN, a * on(t, 3.6));
      app(...one, WHITE, on(t, .1), on(t, 1.9)); app(...bad, RED, on(t, 4.95, 7.45)); app(...two, WHITE, on(t, 7.3), on(t, 9)); check(1.1, true); check(5.8, false); check(8.2, true);
      line([[213, 110], [213, 66]], BLUE, a * on(t, 10.3), 1.4, [1, 4], go(t, 10.3, 10.8)); words('Who is it?', 15, 24, a * Math.max(on(t, 1, 2.4), on(t, 5.7, 7.1), on(t, 8.1, 9.3)), WHITE, 'left', 12.5, 600); words('What may it do?', 15, 24, a * on(t, 2.7, 5), WHITE, 'left', 12.5, 600); words('Who else is here?', 15, 24, a * on(t, 9.8), WHITE, 'left', 12.5, 600);
    }],

    // The same framework in one machine with an intruder: containers do not keep it out, enclaves do, for more work.
    'xrf-journal': [10, 8.6, t => {
      const a = 1 - run(t, 9.6, 10), S = [[92, 62], [180, 62], [268, 62]], names = ['login', 'tokens', 'discovery'], old = on(t, 0, 4.4), shut = on(t, 4.5), leak = on(t, 2.3, 4.4);
      box(24, 14, 312, 92, 9, SOFT, a, 1.6); words('one machine', 36, 31, a, DIM, 'left'); S.forEach((q, i) => { ring(...q, 17, SOFT, a * old, 1.4, [3, 4]); ring(...q, 17, GREEN, a * shut, 2.6, null, go(t, 4.5 + i * .15, 5.1 + i * .15)); disc(...q, 7.5, WHITE, a); disc(...q, 7.5, RED, a * (i === 1 ? leak : 0)); words(names[i], q[0], 96, a); });
      const stops = [[.6, 319, 28], [1.5, 319, 28], [2.1, 224, 44], [2.5, 188, 58], [3.3, 188, 58], [3.9, 224, 34], [5.3, 224, 34], [5.7, 200, 50], [6.1, 224, 36], [6.8, 224, 36], [7.2, 248, 50], [7.6, 224, 34], [8.5, 319, 28], [10, 319, 28]]; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const [t0, x0, y0] = stops[k], [t1, x1, y1] = stops[k + 1], p = go(t, t0, t1), x = mix(x0, x1, p), y = mix(y0, y1, p);
      disc(x, y, 4.6, RED, a * on(t, .3)); words('intruder', 309, 32, a * on(t, .3, 1.7), RED, 'right'); pulse(200, 50, t, 5.65, GREEN, 3); pulse(248, 50, t, 7.15, GREEN, 3);
      words('extra work', 24, 128, a, DIM, 'left'); bar(110, 137, 68 * run(t, .8, 3), 7, SOFT, a); words('containers', 24, 144, a, SOFT, 'left'); bar(110, 154, 170 * run(t, 5.2, 7.6), 7, GREEN, a * shut); words('enclaves', 24, 161, a * shut, SOFT, 'left');
    }],

    // The phone asks for a piece of data by its name. Any copy will do, because every piece is signed.
    'ndn': [10.5, 6.7, t => {
      const a = Math.min(run(t, 0, .4), 1 - run(t, 10.1, 11.2)), S = [[66, 40], [180, 34], [294, 40]], x = mix(48, 312, run(t, 0, 11.2)), y = 146, piece = (px, py, v = 1, s = 1) => { box(px - 9 * s, py - 6.5 * s, 18 * s, 13 * s, 2.5, WHITE, a * v, 1.4, BODY); tick(px, py, a * v, .72 * s); };
      line([[20, 164], [340, 164]], LINE, a); S.forEach(q => { cloud(q[0], q[1], 78, a); piece(q[0] - 2, q[1] + 8); });
      [[.9, 0], [4.2, 1], [7.5, 2]].forEach(([t0, i]) => {
        const from = [mix(48, 312, (t0 + .25) / 10.5), y - 16], top = [S[i][0], S[i][1] + 30], p = go(t, t0, t0 + .8), v = on(t, t0, t0 + 1, .15); line([from, top], BLUE, a * on(t, t0, t0 + 1.2) * .5, 1.2, [1, 4], p); disc(...at([from, top], p), 3.2, BLUE, a * v); words('news/today', mix(from[0], top[0], p) + 9, mix(from[1], top[1], p) + 4, a * v, BLUE, 'left', 12, 600);
        const q = go(t, t0 + 1.1, t0 + 2); if (q > 0 && t < t0 + 3) piece(mix(S[i][0] - 2, x, q), mix(S[i][1] + 8, y - 24, q), on(t, t0 + 1.1, t0 + 3)); pulse(x, y - 24, t, t0 + 2, GREEN, 9); words('news/today', x + (i < 2 ? 15 : -15), y - 20, a * on(t, t0 + 1.9, t0 + 3, .2), WHITE, i < 2 ? 'left' : 'right', 12, 600);
      });
      phone(x, y, a);
    }],

    // Everyone is vouched for by the one above. A service that nobody vouches for is refused.
    'futureg': [10, 8.8, t => {
      const a = 1 - run(t, 9.6, 10), root = [180, 24], M = [[92, 74], [268, 74]], L = [44, 92, 140, 220, 268, 316].map(x => [x, 126]), up = i => M[i < 3 ? 0 : 1];
      M.forEach((q, i) => line([root, q], GREEN, a * .7, 1.4, null, go(t, .3 + i * .12, .9 + i * .12))); L.forEach((q, i) => line([up(i), q], GREEN, a * .7, 1.4, null, go(t, 1 + i * .08, 1.6 + i * .08)));
      disc(...root, 8, WHITE, a); M.forEach((q, i) => disc(...q, 7, WHITE, a * on(t, .8 + i * .12))); L.forEach((q, i) => disc(...q, 6.4, WHITE, a * on(t, 1.4 + i * .08))); words('operator', root[0] + 15, root[1] + 4, a, SOFT, 'left'); words('slice', 79, 72, a * on(t, .8), SOFT, 'right'); words('slice', 281, 72, a * on(t, .9), SOFT, 'left');
      const floor = (i, j) => [L[i], [L[i][0], 146], [L[j][0], 146], L[j]]; line(floor(1, 4), BLUE, a * on(t, 2.5, 5.6) * .6, 1.2, null, go(t, 2.5, 3.2)); send(floor(1, 4), t, 2.5, 3.2);
      const chain = [L[1], M[0], root]; line(chain, WHITE, a * on(t, 3.3, 5.6), 2.2, null, go(t, 3.3, 4.2)); tick(268, 108, a * on(t, 4.2, 5.6)); words('who vouches for it?', 180, 170, a * on(t, 3.3, 5.6), SOFT);
      const bad = [180, 126]; disc(...bad, 6.4, RED, a * on(t, 5.8)); send([bad, [180, 146], [220, 146], L[3]], t, 6.4, 7.1, RED); line([bad, [180, 146], [220, 146], L[3]], RED, a * on(t, 6.4) * .6, 1.2, null, go(t, 6.4, 7.1)); line([bad, [180, 100]], RED, a * on(t, 7.3), 1.6, [2, 4], go(t, 7.3, 7.7)); words('?', 180, 94, a * on(t, 7.6), RED, 'center', 14, 600); cross(220, 108, a * on(t, 7.9)); words('nobody does', 180, 170, a * on(t, 7.9), RED);
    }],

    // The references of the survey, one dot for each, sort themselves by four questions.
    '6g-survey': [10, 7.2, t => {
      const a = 1 - run(t, 9.6, 10), X = [49, 137, 224, 311], names = [['Where', 'it runs'], ['Who', 'runs it'], ['Who', 'shares it'], ['Who', 'pays']];
      REFS.forEach(([x, y, k, i]) => { const p = go(t, 1.6 + (i % 23) * .035, 2.9 + (i % 23) * .035), u = X[k] + (Math.min(i, 99) % 10 - 4.5) * 5.6, v = 98 - Math.floor(Math.min(i, 99) / 10) * 5.6, q = ease(run(t, .1 + (x - 90) / 400, .7 + (x - 90) / 400)); disc(mix(x, u, p), mix(y, v, p) + (1 - q) * 6, 1.75, WHITE, a * q * (.62 + .38 * p)); });
      Site.cloud.icon(c, 180, 84, 196); pen(WHITE, a * (1 - run(t, 1.5, 2.1)), 1.8); if (c.globalAlpha > .01) c.stroke(); words('403 references', 180, 172, a * on(t, .3, 2.2), WHITE, 'center', 12.5, 600);
      names.forEach((s, i) => s.forEach((q, j) => words(q, X[i], 118 + j * 14.5, a * on(t, 2.9 + i * .12), WHITE, 'center', 12, 600))); X.forEach((x, k) => [-16, 0, 16].forEach((d, i) => { const p = go(t, 5 + k * .1 + i * .06, 5.7 + k * .1 + i * .06); ring(x + d, mix(48, 24, p), 4, BLUE, a * p, 1.6); })); words('what is still open', 180, 162, a * on(t, 5.4), BLUE);
    }],

    // A hill blocks the signal. Drones carry the messages over it, and one of them runs a service on board.
    'raider': [10.4, 8, t => {
      const a = 1 - run(t, 10, 10.4), you = [27, 144], land = many(61, i => { const x = 6 * i; return [x, 156 - 78 * Math.exp(-(((x - 180) / 54) ** 2))]; }), up = go(t, 2.2, 3.4), D = [[96, 82], [180, 36], [264, 82]].map(([x, y], i) => { const p = go(t, 2.2 + i * .22, 3.5 + i * .22); return [mix(you[0], x, p), mix(you[1] - 7, y, p) - 26 * Math.sin(Math.PI * p) + 1.6 * Math.sin(t * 2.2 + i * 2) * p, clip(p * 9)]; });
      line(land, SOFT, a, 1.6); disc(...you, 5.5, WHITE, a); cloud(326, 128, 56, a); words('cloud', 326, 172, a, SOFT);
      line([you, [122, 140]], RED, a * on(t, .5, 2.4), 1.4, [2, 4], go(t, .5, 1.1)); cross(127, 139, a * on(t, 1.1, 2.4));
      const way = [you, D[0], D[1], D[2], [312, 128]]; way.slice(1).forEach((q, i) => line([way[i], q], BLUE, a * .6 * on(t, 3.9 + i * .16), 1.2, [1, 4]));
      const drone = ([x, y, v], i) => { v *= a; line([[x - 10, y - 1], [x + 10, y - 1]], WHITE, v, 1.7); [-10, 10].forEach(d => { const w = 6 * (.55 + .45 * Math.abs(Math.sin(t * 31 + i + d))); line([[x + d - w, y - 5], [x + d + w, y - 5]], SOFT, v, 1.3); line([[x + d, y - 5], [x + d, y - 1]], WHITE, v, 1.3); }); box(x - 5, y - 3, 10, 6, 2, WHITE, v, 1.2, WHITE); }; D.forEach(drone);
      const s = [D[1][0], D[1][1] + 14]; line([D[1], s], WHITE, a * on(t, 3.8), 1.2); disc(...s, 5.4, WHITE, a * on(t, 3.8)); words('a service on board', 196, 24, a * on(t, 4.2), SOFT, 'left');
      [4.8, 7.2].forEach(t0 => { send([way[0], way[1]], t, t0, t0 + .5); send([way[1], way[2]], t, t0 + .5, t0 + 1); pulse(...s, t, t0 + 1, WHITE, 5); send([way[2], way[3]], t, t0 + 1.4, t0 + 1.9); send([way[3], way[4]], t, t0 + 1.9, t0 + 2.3); });
    }],

    // Three recordings from the lab, 28 seconds each.
    'ran-campaign': [14, 3.6, t => {
      TRACES.forEach(([name, down, up], i) => {
        const y = 33 + i * 53, x0 = 85, x1 = 346, n = down.length, w = (x1 - x0) / 84, now = t / 14 * n; words(name, 15, y + 4, 1, WHITE, 'left', 12, 600); line([[x0, y], [x1, y]], LINE, 1, 1);
        c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, HIGH); c.clip(); c.fillStyle = BLUE; for (let k = Math.ceil(now) - 86; k <= now + 1; k++) { const j = (k % n + n) % n, x = x1 - (now - k) * w; c.globalAlpha = clip((x - x0) / 22) * dim; c.fillRect(x - w, y - down[j] * 26, w * .74, (down[j] + up[j]) * 26); } c.restore();
      }); line([[85, 171], [85 + 261 * 50 / 84, 171]], DIM, 1, 1); words('10 s', 85 + 261 * 22 / 84, 166, 1, DIM, 'center', 11.2); words('above the line: received', 346, 163, 1, DIM, 'right', 11.2); words('below: sent', 346, 175, 1, DIM, 'right', 11.2);
    }],

    // More and more connections between an edge zone and a region: with light traffic they hold up, with heavy traffic they do not.
    'first-look': [10.4, 9.4, t => {
      const a = 1 - run(t, 10, 10.4), rows = 7; cloud(48, 62, 70, a); cloud(312, 58, 82, a); words('edge zone', 48, 109, a); words('region', 312, 109, a); disc(48, 70, 6.4, WHITE, a); disc(312, 68, 6.4, WHITE, a);
      [[.4, 4.8, false], [5, 9.9, true]].forEach(([t0, t1, heavy]) => {
        const v = on(t, t0, t1); if (v < .01) return; words(heavy ? 'heavy traffic' : 'light traffic', 180, 14, a * v, WHITE, 'center', 12.5, 600);
        many(rows, i => { const s = t0 + .2 + i * .42, open = go(t, s, s + .4), y = 68 + ((i + 1) >> 1) * (i % 2 ? -10 : 10), q = [[88, y], [268, y]]; if (open <= 0) return; line([[54, 70], [88, y], [268, y], [306, 68]], LINE, a * v * open, 1.1); const load = heavy ? clip((t - t0 - 1.5) / 2.2) : 0; many(heavy ? 5 : 3, j => { const u = ((t * (heavy ? mix(.62, .3, load) : .62) + j / (heavy ? 5 : 3) + i * .37) % 1 + 1) % 1, lost = heavy && (i * 5 + j * 3) % 7 / 7 < load * .62 && u > .52, p = at(q, u); disc(p[0], p[1] + (lost ? (u - .52) ** 2 * 190 : 0), heavy ? 3.3 : 2.1, lost ? RED : BLUE, a * v * open * (lost ? clip(1.7 - (u - .52) * 4) : Math.min(1, u * 8, (1 - u) * 8))); }); });
      });
      const X = 128, W = 118, Y = 125, H = 33, light = many(21, i => [X + W * i / 20, Y + 1]), hard = many(21, i => { const q = i / 20; return [X + W * q, Y + H * (q < .3 ? .03 : .03 + .92 * (1 - Math.exp(-(q - .3) * 4)))]; });
      line([[X, Y - 4], [X, Y + H + 3], [X + W, Y + H + 3]], LINE, a, 1.2); line(light, BLUE, a, 1.9, null, run(t, .6, 3.6)); line(hard, RED, a, 1.9, null, run(t, 5.2, 8.4)); words('quality', X - 8, Y + 6, a, SOFT, 'right'); words('connections', X + W / 2, Y + H + 16, a, SOFT); words('not to scale', 15, Y + H + 16, a, DIM, 'left', 11.2); words('light', X + W + 8, Y + 5, a * on(t, 3.4), BLUE, 'left', 12, 600); words('heavy', X + W + 8, Y + H - 8, a * on(t, 8), RED, 'left', 12, 600);
    }],

    // Closer to the users the network carries more, and costs more.
    'slice-cost': [9, 5.2, t => {
      const p = Math.min(go(t, 2.4, 3.4), 1 - go(t, 7.6, 8.7)), G = [40, 128, 216], hub = [128, 40]; words('not to scale', 306, 22, 1, DIM, 'center', 11.2); cloud(128, 34, 92, 1); G.forEach(x => { cloud(x, 98, 50, p); line([[124, 24], [mix(128, x, .22), mix(24, 98, .3)], [x, 98]], SOFT, p * .7, 1.1, [1, 4]); }); disc(124, 24, 6.4, WHITE);
      G.forEach((x, i) => {
        const S = [mix(hub[0] + (i - 1) * 20, x, p), mix(hub[1] + 6, 101, p) - 14 * Math.sin(Math.PI * p)], foot = [x, 141], q = [S, foot]; line(q, BLUE, .85, mix(1, 5.5, p)); many(3, j => { const u = (t * mix(.34, .9, p) + j / 3 + i * .21) % 1; disc(...at(q, 1 - u), mix(2.1, 3, p), WHITE, .95 * Math.min(1, u * 6, (1 - u) * 6)); });
        disc(...S, 6.4, WHITE); many(5, k => disc(x - 18 + k * 9, 152 + (k % 2) * 7, 2.8, SOFT));
      });
      line([[262, 164], [348, 164]], LINE, 1, 1.2); [['speed', 281, BLUE, .2, .86], ['cost', 331, RED, .26, .78]].forEach(([s, x, ink, lo, hi]) => { const h = 118 * mix(lo, hi, p); bar(x - 10, 163 - h, 20, h, ink, 1); words(s, x, 176, 1, SOFT); });
    }],

    // How many copies of the services 80 users need, from one set for everybody to one for every two. The values are measured.
    'slice-scaling': [11.2, 8.8, t => {
      const a = 1 - run(t, 10.8, 11.2), T = [0, 2.5, 5, 7.5], N = [4, 31, 105, 160], who = ['all 80 users share one set', '8 users share most services', '2 users share the busy ones', 'every 2 users have their own'], mem = [.2, .7, 2.6, 3.5], rate = [6, 188, 611, 615]; let k = 0; while (k < 3 && t > T[k + 1]) k++; const p = k ? go(t, T[k], T[k] + .9) : 1, v = l => mix(l[Math.max(0, k - 1)], l[k], p), was = k ? N[k - 1] : 0;
      const cell = i => [22 + (i / 6 | 0) * 12.15, 42 + i % 6 * 13]; for (let i = N[k] - 1; i >= 0; i--) { const q = cell(i), r = i < 40 ? 0 : i, from = i < was ? q : cell(was ? i % was : 0), s = i < was || !k ? 1 : p; disc(mix(from[0], q[0], s), mix(from[1], q[1], s), 4.1, WHITE, a * (i < was || !k ? 1 : .35 + .65 * p)); }
      words(who[k], 17, 21, a, WHITE, 'left', 12.5, 600); words(N[k] + ' services', 345, 21, a, SOFT, 'right', 12.5);
      [['memory', 137, mem, 3.5, RED, x => x.toFixed(1) + ' GB'], ['throughput', 157, rate, 615, BLUE, x => Math.round(x) + ' Mbit/s']].forEach(([s, y, l, top, ink, say]) => { words(s, 17, y + 7, a, SOFT, 'left'); bar(104, y, 150 * v(l) / top, 8, ink, a); words(say(v(l)), 345, y + 7, a, WHITE, 'right', 12, 600); });
    }],

    // Every chapter adds a piece to the same network.
    'dissertation': [12.6, 11.2, t => {
      const a = 1 - run(t, 12.2, 12.6), S = [128, 166, 204, 242].map((x, i) => [x, 88]), T = [.8, 2.9, 4.9, 7, 9.2], names = ['how much work it is', 'what it costs in the cloud', 'with real phones and radios', 'who may use it', 'how the services find each other'];
      cloud(185, 74, 196, a, WHITE, 2);
      line([S[0], S[3]], LINE, a, 1.2); line([S[0], S[3]], GREEN, a * on(t, T[4]), 1.6, null, go(t, T[4], T[4] + .8)); S.forEach((q, i) => { ring(...q, 13, GREEN, a, 1.6, null, go(t, T[4] + i * .12, T[4] + .6 + i * .12)); disc(...q, 7.6, WHITE, a); });
      S.forEach((q, i) => { const h = 16 * (.55 + .4 * Math.sin(t * (1.6 + i * .5) + i * 2)) * go(t, T[0], T[0] + .6); bar(q[0] - 3.5, 66 - h, 7, h, BLUE, a); words('$', q[0], 117, a * on(t, T[1] + i * .12), SOFT, 'center', 12, 600); });
      const you = [30, 100], gate = [98, 91], v = on(t, T[2]); phone(...you, a * v); [0, 1, 2].forEach(i => { const u = (t * .7 + i / 3) % 1; pen(BLUE, a * v * (1 - u) * .9, 1.4); c.beginPath(); c.arc(you[0] + 4, you[1], 9 + u * 24, -.6, .6); c.stroke(); });
      ring(...gate, 9, WHITE, a, 2.2, null, go(t, T[3], T[3] + .5)); tick(gate[0], gate[1], a * on(t, T[3] + .5)); [5.6, 7.8, 10, 11.1].forEach(t0 => { send([[42, 98], gate], t, t0, t0 + .5); send([gate, S[0], S[3]], t, t0 + .5, t0 + 1.2); });
      names.forEach((s, i) => { words(s, 180, 161, a * on(t, T[i], T[i + 1] || 1e9, .2), WHITE, 'center', 12.5, 600); disc(156 + i * 12, 174, 2.4, t > T[i] ? WHITE : LINE, a); });
    }]
  };
  // The recordings are from Figure 10 of the GLOBECOM 2023 paper, 28 seconds each: square roots of the bytes in 0.2 seconds, down and up.
  const digit = q => { const v = q.charCodeAt(0); return (v < 58 ? v - 48 : v < 91 ? v - 55 : v - 61) / 61; };
  const TRACES = [
    ['TikTok', 'T3720000000A5CYXZaZNFB302B027B800000D12000000000000000000000000000000797ru0000000000000000123320002A8700000000000000000000000000000000000000', 'CCA000000ADC26HC79876636BA027DC00063M2000000000000000000000000000000DEBC610000000000000000223530008C3600000000000000000000000000000000000000'],
    ['Zoom', 'QURRLPNOOPUPRL00000000FROMOMNLNPOVVRMTNPNT7400000006876778A779A7777867789777789798888779787A777897967677778777777776767777776767667777777777', '7JJEJABFGAHGBA000000008BCHEDHCCGDGIC9GBGFGEA00000008CEDEEEFBEEEEECDABEADICBBECDBBBBFFAEFBDCEBCBDHEBDCCCCAA8NDBBBDAADCCDBCCDDCAIBBCGECCBBGDBF'],
    ['Fortnite', '22233333333333333363333333333333333333433333332337262222222222522222222223222222222222222222222222222222222222222222222222222322222232222222', '7766667777666776678667776676776666566667666666453C353333322222232257657768322222222222322224545533535333333545536345653844346453334367544574563']
  ].map(([name, down, up]) => [name, [...down].map(digit), [...up].map(digit)]);
  // Places in a cloud for the 403 references of the survey, and the group each of them goes to.
  const REFS = (() => { const l = []; let s = 7; const dice = () => (s = s * 16807 % 2147483647) / 2147483647; while (l.length < 403) { const x = dice() * 94, y = dice() * 62; if (Site.cloud.inside(x, y, 3) && l.every(q => l.length > 330 || Math.hypot(q[4] - x, q[5] - y) > 2.1)) l.push([82 + x * 196 / 94, 84 + (y - 31) * 196 / 94, l.length % 4, l.length >> 2, x, y]); } return l; })();

  // ---------- showing them ----------
  // Plays the animation of a paper on a canvas. The canvas is as wide as its frame and half as high.
  const film = (canvas, id) => {
    const [time, best, scene] = FILMS[id]; let t = 0, w = 0, d = 1; const sheet = canvas.getContext('2d');
    const paint = () => { if (!w) return; c = sheet; dim = 1; big = Math.max(1, Math.min(1.3, 11.4 * WIDE / 12 / w)); c.setTransform(d * w / WIDE, 0, 0, d * w / WIDE, 0, 0); c.clearRect(0, 0, WIDE, HIGH); c.textBaseline = 'alphabetic'; scene(Site.still() ? best : t); c.globalAlpha = 1; c.setLineDash([]); };
    const size = () => { const v = canvas.clientWidth; if (!v) return; w = v; d = Math.min(3, window.devicePixelRatio || 1); canvas.width = Math.round(w * d); canvas.height = Math.round(w * d * HIGH / WIDE); paint(); };
    const loop = Site.loop(canvas, dt => { t = (t + dt) % time; paint(); return true; }), eye = new ResizeObserver(size); eye.observe(canvas); size(); loop.want();
    return { stop() { loop.stop(); eye.disconnect(); }, at(v) { t = v; paint(); }, get time() { return time; }, get now() { return t; } };
  };
  // The same animation in the large cloud, on the page of the paper. The servers behind it leave it the room.
  // ctx: the canvas, agents: the three agents of the map
  const sheet = (ctx, agents, id) => {
    const h = Site.cloud.hull(ctx, agents), [time, best, scene] = FILMS[id], IDLE = 'rgba(140,160,198,.5)'; let t = 0, k = 1, x0 = 0, y0 = 0, g = 10, came = 0, rounds = 0, X = [], Y = [], near = [];
    const size = (room, small) => {
      const old = X.length && { u: h.u, left: h.left, top: h.top }; h.size({ ...room, y1: room.y1 - (small ? 10 : 15) }, small ? 15 : 25, small); const w = 68 * h.u; k = w / WIDE; [x0, y0] = h.at(17.5, 25); g = Math.max(9, Math.min(17, h.u * 2.1));
      X = []; Y = []; near = []; h.grid(g, (x, y) => { const a = Math.max(x0 - x, x - x0 - w, 0), b = Math.max(y0 - y, y - y0 - w / 2, 0); X.push(x); Y.push(y); near.push(Math.min(1, Math.hypot(a, b) / (g * 1.6))); }); if (old) h.moved(old.u, old.left, old.top);
    };
    const servers = a => { c.fillStyle = IDLE; for (let j = 0; j < X.length; j++) { const v = near[j] + (1 - near[j]) * (1 - ease(came * 1.6)); if (v < .03) continue; c.globalAlpha = a * v * (.36 + .64 * (1 - came)); c.beginPath(); c.arc(X[j], Y[j], g * .105, 0, 7); c.fill(); } c.globalAlpha = 1; };
    return {
      size, seat: h.seat, rest() { t = best; came = 1; },
      tick(dt, busy) { if (!busy) { came = Math.min(1, came + dt / .55); if (came > .3) { t += dt; if (t >= time) { t -= time; rounds++; } } agents.forEach((a, i) => h.circle(a, i, dt)); h.trail(dt); } },
      draw(a = 1) {
        c = ctx; h.body(a); servers(a); const show = clip((came - .3) / .7); if (show) { dim = a * show * (rounds ? clip(t / .3) : 1); big = Math.max(.8, Math.min(1.3, 11.4 * WIDE / 12 / (k * WIDE))); c.save(); c.translate(x0, y0); c.scale(k, k); c.textBaseline = 'alphabetic'; scene(t); c.restore(); c.globalAlpha = 1; c.setLineDash([]); c.textAlign = 'left'; dim = 1; }
        h.edge(a); h.tails(a);
      },
      get box() { return h.box; }, get dots() { return { X, Y, m: X.length, look: () => [IDLE, g * .105] }; },
      state: () => ({ id, t, time, came, frame: { x: x0, y: y0, w: k * WIDE, h: k * HIGH }, servers: X.length })
    };
  };
  Site.papers = { film, sheet, has: id => id in FILMS, ids: Object.keys(FILMS), best: id => FILMS[id][1], time: id => FILMS[id][0] };
})();

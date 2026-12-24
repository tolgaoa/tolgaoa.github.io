// The two pictures of the Projects page, in one large cloud. They are sketches, and the numbers in them are made up.
// Weavian: the traffic of a site goes over three links at once and comes together again at an anchor, which is a server in the cloud.
// COSMIC: the services of a mobile network run in three clouds, and there are more of them when more users are there.
(() => {
  'use strict';
  if (!window.Site || !Site.cloud) return;
  const TAU = 2 * Math.PI, INK = ['rgb(87,168,255)', 'rgb(200,242,92)', 'rgb(255,127,107)'], WHITE = '#eef3f9', SOFT = '#b4c0d0', BACK = '#070a10', BODY = '#0a0f18', IDLE = 'rgba(140,160,198,.5)';
  const face = (weight, size) => `${weight} ${size}px "Site Sans", system-ui, sans-serif`, clip = t => t < 0 ? 0 : t > 1 ? 1 : t, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clip(t)) < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
  const LINKS = [['fiber', .5], ['cellular', .3], ['satellite', .2]], ANCHORS = [[43, 21], [75, 40], [18.5, 43]];              // the share of the traffic each link has, and where the anchors are in the cloud
  const CLOUDS = [['AWS', 19.4, 41.6], ['Azure', 43, 18], ['Google Cloud', 70.6, 38.6]], WIDE = 27.5;                          // the middle of each small cloud, and their width
  const GROUPS = ['phones', 'cars', 'sensors'], LOAD = [.115, .062, .08], TASTE = [[.38, .34, .28], [.46, .16, .38], [.24, .4, .36]];      // the share of all servers each group of users needs, and how it is spread over the clouds
  const PROGRAM = { weavian: [[3.2, 'cut', 0], [8.6, 'mend'], [11.4, 'lose'], [17, 'mend']], cosmic: [[3.4, 'crowd'], [9.6, 'calm'], [11.4, 'dear', 0], [18, 'cheap']] };

  // c: the canvas, agents: the three agents of the map
  Site.projects = (c, agents) => {
    const h = Site.cloud.hull(c, agents); let thin = false, g = 0, floor = 0, right = 0, key = 'weavian', part = 0, since = 0, plan = [], quiet = 0, seed = 5;      // g: from server to server, floor: the ground below the cloud, part: 0 is Weavian and 1 is COSMIC
    const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = l => l[Math.floor(dice() * l.length)], wide = (text, f) => { c.font = f; return c.measureText(text).width; };
    let X = [], Y = [], X1 = [], Y1 = [], hid = [], aside = [], hot = [];       // the servers: where they are in the first and in the second picture, how far they have made room, and a flash when they are asked

    // ---------- Weavian ----------
    const links = LINKS.map(([name, share], k) => ({ name, k, share, w: share, up: true, v: 1, path: [], long: 1, x: 0, y: 0 })), anchors = ANCHORS.map(([p, q]) => ({ p, q, x: 0, y: 0, up: true, v: 1 }));
    let use = 0, focus = [0, 0], box = null, mast = null, dish = null, bits = [], sparks = [], due = 0, pulse = 0;
    // A smooth way through some points, as many short pieces of the same length.
    const curve = q => {
      const l = []; for (let i = 0; i + 1 < q.length; i++) { const a = q[i - 1] || q[i], b = q[i], d = q[i + 1], e = q[i + 2] || d; for (let j = 0; j < 16; j++) { const t = j / 16, s = t * t, r = s * t; l.push([0, 1].map(n => .5 * (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * s + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * r))); } } l.push(q[q.length - 1]);
      const at = [0]; for (let i = 1; i < l.length; i++) at.push(at[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const long = at[at.length - 1], n = Math.max(8, Math.round(long / 6)), out = []; for (let i = 0, j = 0; i <= n; i++) { const s = long * i / n; while (j < at.length - 2 && at[j + 1] < s) j++; const f = (s - at[j]) / (at[j + 1] - at[j] || 1); out.push([mix(l[j][0], l[j + 1][0], f), mix(l[j][1], l[j + 1][1], f)]); } return { path: out, long };
    };
    const along = (l, t) => { const i = clip(t) * (l.path.length - 1), j = Math.min(l.path.length - 2, Math.floor(i)), [a, b] = [l.path[j], l.path[j + 1]]; return [mix(a[0], b[0], i - j), mix(a[1], b[1], i - j)]; };
    // Fiber comes up from the ground, cellular goes by a mast, and satellite the long way around the cloud.
    const lead = () => {
      const { u } = h, [x, y] = focus, top = box.y - box.h / 2, rain = floor - h.base, p = q => h.left + q * u, turn = x < p(34) ? .4 : 1, s = thin ? 9 : 15;
      const ways = [
        [[box.x - box.w * .3, top], [mix(box.x, p(27), .62), h.base + rain * .5], [p(27), h.base - 1.5 * u], [mix(p(27), x, .34), mix(h.base, y, .5)], [x, y]],
        [[box.x + box.w * .1, top], [mast.x, mast.y], [mix(mast.x, p(52), .5), h.base - 1.5 * u], [mix(p(52), x, .4), mix(h.base, y, .5)], [x, y]],
        [[box.x + box.w * .5, box.y - 3], [p(80), h.base + rain * .62], [p(94) + s, h.top + 45 * u], [p(94) + s * .9, h.top + 24 * u], [dish.x, dish.y], [mix(dish.x, x, .5), mix(dish.y, y, .26 * turn)], [x, y]]
      ]; links.forEach((l, k) => Object.assign(l, curve(ways[k])));
    };
    // The servers make room for the ways, the anchors and the words.
    const clear = () => {
      name();       const near = links.flatMap(l => l.path.filter(([x, y]) => h.holds(x, y, 0))), m = g * .62, l = labels(); aside = X.map((x, j) => near.some(q => Math.abs(q[0] - x) < m && Math.hypot(q[0] - x, q[1] - Y[j]) < m) || anchors.some(a => Math.hypot(a.x - x, a.y - Y[j]) < (thin ? 11 : 17)) || l.some(q => x > q.x0 - g * .7 && x < q.x0 + q.w + g * .7 && Y[j] > q.y - 17 && Y[j] < q.y + 8) ? 1 : 0);
    };
    // The word next to an anchor is where none of the ways is, as they will be when the traffic has moved.
    let tags = []; const labels = () => tags, name = () => {
      const old = focus, a1 = anchors[use]; focus = [a1.x, a1.y]; lead(); const ways = links.flatMap(l => l.path), s = thin ? 11.5 : 13, m = thin ? 13 : 18, taken = [];
      tags = anchors.map((a, i) => ({ a, i, text: !a.up ? 'down' : i === use ? 'anchor in use' : 'anchor' })).sort((p, q) => (q.i === use) - (p.i === use)).map(q => {
        const { a } = q, w = wide(q.text, face(q.i === use ? 560 : 500, s)); let best = null, low = 1e9;
        for (const [x0, y, more] of [[a.x - w / 2, a.y + m + s * .86, 0], [a.x - w / 2, a.y - m, 1], [a.x - m - w, a.y + s * .36, 2], [a.x + m, a.y + s * .36, 3], [a.x - w * .8, a.y - m, 4], [a.x - w * .2, a.y - m, 4], [a.x - w * .8, a.y + m + s * .86, 4], [a.x - w * .2, a.y + m + s * .86, 4]]) {
          const cost = more + ways.filter(([p, r]) => p > x0 - 5 && p < x0 + w + 5 && r > y - s - 2 && r < y + 6).length * 12 + [[x0 - 4, y - s], [x0 + w + 4, y - s], [x0 - 4, y + 5], [x0 + w + 4, y + 5]].filter(([p, r]) => !h.holds(p, r, 3)).length * 200 + taken.filter(o => x0 < o.x0 + o.w + 8 && x0 + w > o.x0 - 8 && Math.abs(o.y - y) < s * 1.4).length * 300; if (cost < low) { low = cost; best = { ...q, x0, y, w }; }
        } taken.push(best); return best;
      }); focus = old; lead();
    };
    const share = () => { const all = links.reduce((s, l) => s + (l.up ? l.share : 0), 0) || 1; return links.map(l => l.up ? l.share / all : 0); };
    const count = () => { const l = share().map(v => Math.round(v * 100)); return l; };
    const cut = k => { const l = links[k]; if (!l.up || links.filter(q => q.up).length < 2) return false; l.up = false; bits.forEach(b => { if (b.k === k) b.lost = 1; }); return true; };
    const lose = i => { const a = anchors[i]; if (!a.up || anchors.filter(q => q.up).length < 2) return false; a.up = false; if (i === use) { const d = anchors.map((q, j) => q.up ? Math.hypot(q.x - a.x, q.y - a.y) : 1e9); use = d.indexOf(Math.min(...d)); } return true; };
    const mend = () => { links.forEach(l => { l.up = true; }); anchors.forEach(a => { a.up = true; }); };

    // ---------- COSMIC ----------
    const clouds = CLOUDS.map(([name, p, q]) => ({ name, p, q, x: 0, y: 0, w: 1, dear: false, v: 0 })), users = [], marks = [];
    let slots = [], order = [], need = [], todo = [[], [], []], rush = 1, crowd = false, wave = 0, next = 0, drops = [], fall = 0;
    // The servers a group needs in every cloud. If a cloud gets expensive, most of its work goes to the others.
    const want = () => { need = GROUPS.map((_, k) => { const all = LOAD[k] * (thin ? 1.25 : 1) * slots.length * rush * (1 + .12 * Math.sin(wave * .55 + k * 2.1)), w = TASTE[k].map((v, i) => v * (clouds[i].dear ? .1 : 1)), sum = w.reduce((a, b) => a + b); return w.map(v => Math.round(all * v / sum)); }); };
    const list = () => { todo = [[], [], []]; order.forEach((l, k) => l.forEach((own, i) => own.forEach((s, n) => { const on = n < need[k][i] ? 1 : 0; if (s.on !== on) todo[k].push(s); }))); };
    const adjust = () => { want(); list(); };
    const lit = i => slots.reduce((n, s) => n + (s.i === i && s.on), 0);

    // ---------- the size of everything ----------
    const size = (room, small) => {
      const old = g && { u: h.u, left: h.left, top: h.top }, rain = Math.max(small ? 70 : 104, Math.min(170, (room.y1 - room.y0) * .225)); thin = small;
      h.size({ ...room, y1: room.y1 - rain + (small ? 5 : 7) }, small ? 15 : 25, small); const { u, left, top, base } = h; floor = base + rain; g = Math.max(9, Math.min(17, u * 2.1)); right = room.x1 + (small ? 4 : 18);
      anchors.forEach(a => { [a.x, a.y] = h.at(a.p, a.q); }); focus = [anchors[use].x, anchors[use].y];
      box = { x: left + 41 * u, y: floor - (small ? 2 : 3), w: small ? 37 : 50, h: small ? 21 : 28 }; mast = { x: left + 57 * u, y: base + rain * (small ? .42 : .4), foot: floor + (small ? 5 : 6) }; dish = { x: left + 87.5 * u, y: top + (small ? 6.5 : 7.5) * u };
      X = []; Y = []; h.grid(g, (x, y) => { X.push(x); Y.push(y); }); hot = X.map(() => 0); clear(); hid = aside.slice(); bits = []; sparks = []; due = 0;

      // The small clouds, the servers in them and the users below.
      const w = WIDE * u, v = w / 94, d = Math.max(small ? 5.9 : 8, Math.min(13, u * 1.36)), seats = [[23, 41], [46, 30], [71, 41]]; slots = [];
      clouds.forEach((q, i) => {
        [q.x, q.y] = h.at(q.p, q.q - (small ? i === 1 ? 1 : 2.4 : 0)); q.w = w; const x0 = q.x - w / 2, y0 = q.y - 31 * v, x1 = x0 + 44.5 * v;
        for (let y = y0 + 62 * v - d * .92; y > y0; y -= d) for (let n = -20; n < 20; n++) { const x = x1 + (n + .5) * d; if (!Site.cloud.inside((x - x0) / v, (y - y0) / v, (d * .5 + 3) / v)) continue; const far = seats.map(([p, r]) => Math.hypot(x - x0 - p * v, y - y0 - r * v)), k = far.indexOf(Math.min(...far)); slots.push({ x, y, i, k, far: far[k], on: 0, v: 0, hot: 0, r: d }); }
      });
      order = GROUPS.map((_, k) => clouds.map((_, i) => slots.filter(s => s.i === i && s.k === k).sort((a, b) => a.far - b.far)));
      // Every server of the first picture has a place in the second one. Left stays left and up stays up.
      const all = X.map((x, j) => ({ j, x, y: Y[j] })).sort((a, b) => a.x - b.x || a.y - b.y), to = [...slots].sort((a, b) => a.x - b.x || a.y - b.y), rows = 26; X1 = new Array(X.length); Y1 = new Array(X.length);
      for (let r = 0; r < rows; r++) { const cutup = l => l.slice(Math.round(r * l.length / rows), Math.round((r + 1) * l.length / rows)).sort((a, b) => a.y - b.y), a = cutup(all), b = cutup(to); a.forEach((q, n) => { const s = b[Math.min(b.length - 1, Math.floor(n * b.length / a.length))]; X1[q.j] = s.x; Y1[q.j] = s.y; }); }
      const f = face(500, small ? 12 : 13), names = GROUPS.map(t => wide(t, f)), end = [left + 7 * u, left + 87 * u], gap = small ? 13 : 30, pre = small ? 6 : 10, step = Math.max(5.4, Math.min(13, u * 1.36)), spare = end[1] - end[0] - names.reduce((a, b) => a + b) - 3 * pre - 2 * gap, many = [.42, .24, .34].map(s => Math.max(4, Math.floor(spare * s / step))); users.length = marks.length = 0;
      let x = end[0]; GROUPS.forEach((text, k) => { marks.push({ text, x, k }); x += names[k] + pre; for (let i = 0; i < many[k]; i++) users.push({ x: x + (i + .5) * step, k, i, on: 0, v: 0, turn: (i * 7 + 3) % many[k] / many[k] }); x += many[k] * step + gap; }); drops = [];
      adjust(); if (!old) { obey(); } else { slots.forEach(s => { s.on = 0; }); list(); obey(); h.moved(old.u, old.left, old.top); }
    };
    const obey = () => { todo.forEach(l => l.forEach(s => { s.on = 1 - s.on; })); todo = [[], [], []]; slots.forEach(s => { s.v = s.on; }); people(true); };      // everything at once, without an agent
    const people = now => users.forEach(q => { q.on = q.turn < .46 * rush * (1 + .12 * Math.sin(wave * .55 + q.k * 2.1)) ? 1 : 0; if (now) q.v = q.on; });

    // ---------- what happens ----------
    const act = (what, k) => {
      if (what === 'cut') cut(k); else if (what === 'lose') lose(use); else if (what === 'mend') mend(); else if (what === 'crowd') crowd = true; else if (what === 'calm') crowd = false; else if (what === 'dear') clouds[k].dear = true; else if (what === 'cheap') clouds.forEach(q => { q.dear = false; });
      if (what === 'dear' || what === 'cheap') adjust(); if (what === 'lose' || what === 'mend' || what === 'cut') clear();
    };
    const reset = () => { mend(); crowd = false; clouds.forEach(q => { q.dear = false; }); if (g) { adjust(); clear(); } };
    // What a visitor does stays for a while, and the program waits for that long.
    const own = (what, k, back) => { reset(); act(what, k); since = 0; plan = [[7, back]]; quiet = 9; };
    const set = to => { key = to; since = 0; quiet = 0; plan = PROGRAM[to].slice(); reset(); };
    const nearest = (x, y) => {                                   // the link, the anchor or the small cloud at a point
      if (key === 'cosmic') { const q = clouds.find(q => { const v = q.w / 94; return Site.cloud.inside((x - q.x) / v + 47, (y - q.y) / v + 31, -7 / v); }); return q ? { what: 'dear', k: clouds.indexOf(q) } : null; }
      const a = anchors.find(q => Math.hypot(q.x - x, q.y - y) < (thin ? 19 : 22)); if (a) return { what: 'lose', k: anchors.indexOf(a) };
      let best = null, low = thin ? 15 : 14; links.forEach(l => { for (const [p, q] of l.path) { const d = Math.hypot(p - x, q - y); if (d < low) { low = d; best = l; } } if (l.tag && x > l.tag.x0 - 6 && x < l.tag.x0 + l.tag.w + 6 && y > l.tag.y - 20 && y < l.tag.y + 26) { low = 0; best = l; } }); return best && { what: 'cut', k: best.k };
    };
    const hit = (x, y) => {
      const q = nearest(x, y); if (!q) return false; if (q.what === 'dear') own('dear', q.k, 'cheap'); else { mend(); if (q.what === 'cut') { cut(q.k); } else lose(q.k); clear(); since = 0; plan = [[7, 'mend']]; quiet = 9; } return true;
    };
    // The same by the buttons in the text.
    const press = what => { if (what === 'cut') own('cut', 0, 'mend'); if (what === 'lose') { mend(); lose(use); clear(); since = 0; plan = [[7, 'mend']]; quiet = 9; } if (what === 'crowd') own('crowd', 0, 'calm'); if (what === 'dear') own('dear', dearest(), 'cheap'); };
    const dearest = () => { const n = clouds.map((_, i) => lit(i)); return n.indexOf(Math.max(...n)); };

    // ---------- frame by frame ----------
    const work = (a, k, dt) => {
      const fast = h.u * 88; if (key === 'weavian') {             // every agent keeps an eye on one link, and stays with it while it is down
        const l = links[k]; if (l.up) return h.circle(a, k, dt); a.path = null; const [x, y] = along(l, l.gap); h.steer(a, x + (thin ? 15 : 22), y - (thin ? 11 : 15), fast, dt); return;
      }
      if (!todo[k].length) return h.circle(a, k, dt);
      let best = null, d = 1e9; a.path = null; for (const s of todo[k]) { const e = Math.hypot(s.x - a.x, s.y - a.y); if (e < d) { d = e; best = s; } } h.steer(a, best.x, best.y, fast, dt); const n = todo[k].length, reach = best.r * 1.7; todo[k] = todo[k].filter(s => { if (Math.hypot(s.x - a.x, s.y - a.y) > reach) return true; s.on = 1 - s.on; s.hot = s.on; return false; }); if (todo[k].length < n) a.ping = 1;
    };
    const tick = (dt, busy) => {
      since += dt; if (quiet > 0) quiet -= dt; while (plan.length && plan[0][0] <= since) { const [, what, k] = plan.shift(); act(what, k); }
      const to = key === 'cosmic' ? 1 : 0; if (part !== to) part = to ? Math.min(1, part + dt / 1.15) : Math.max(0, part - dt / 1.15); if (!busy) { agents.forEach((a, k) => work(a, k, dt)); h.trail(dt); }
      const soon = v => 1 - Math.exp(-dt * v), f = soon(11), w = Math.exp(-dt * 5); for (let j = 0; j < X.length; j++) { hid[j] += (aside[j] - hid[j]) * f; hot[j] *= w; }
      if (part < 1) {
        const now = share(); links.forEach((l, k) => { l.w += (now[k] - l.w) * soon(6); l.v += ((l.up ? 1 : 0) - l.v) * soon(9); }); anchors.forEach(a => { a.v += ((a.up ? 1 : 0) - a.v) * soon(9); }); pulse *= Math.exp(-dt * 6);
        const a = anchors[use], d = Math.hypot(a.x - focus[0], a.y - focus[1]); if (d > .4) { const m = soon(5.5); focus = [mix(focus[0], a.x, m), mix(focus[1], a.y, m)]; lead(); if (d < 2) { focus = [a.x, a.y]; lead(); } }
        due += dt * (thin ? 13 : 17); const speed = thin ? 118 : 190; while (due >= 1) { due--; const r = dice(), k = r < now[0] ? 0 : r < now[0] + now[1] ? 1 : 2; if (links[k].up && key === 'weavian') bits.push({ k, t: 0, lost: 0, off: (dice() - .5) * 2 }); }
        for (const b of bits) { b.t += dt * speed / links[b.k].long; if (b.lost) b.lost += dt * 5; if (b.t >= 1 && !b.lost) { pulse = 1; if (X.length) sparks.push({ j: Math.floor(dice() * X.length), t: 0, x: focus[0], y: focus[1] }); } } bits = bits.filter(b => b.t < 1 && b.lost < 2);
        for (const s of sparks) { const far = Math.hypot(X[s.j] - s.x, Y[s.j] - s.y); s.t += dt * (h.u * 62) / Math.max(20, far); if (s.t >= 1) hot[s.j] = 1; } sparks = sparks.filter(s => s.t < 1 && s.j < X.length);
      }
      if (part > 0) {
        wave += dt; const aim = crowd ? 1.95 : 1; rush += (aim - rush) * soon(1.6); if ((next -= dt) < 0) { next = .7; if (!busy) adjust(); people(); } clouds.forEach(q => { q.v += ((q.dear ? 1 : 0) - q.v) * soon(8); });
        slots.forEach(s => { s.v += (s.on - s.v) * f; s.hot *= w; }); users.forEach(q => { q.v += (q.on - q.v) * soon(5); }); const here = users.filter(q => q.v > .5); fall += here.length * (thin ? .95 : .85) * dt; if (fall > 5) fall = 5;
        while (fall >= 1) { fall--; const q = any(here); if (q && key === 'cosmic') drops.push({ q, t: 0, leg: 0 }); }
        for (const d of drops) { d.t += dt / (d.leg ? .42 : .55); if (d.t >= 1) { d.leg++; d.t = 0; const l = slots.filter(s => s.k === d.q.k && s.on); d.s = any(l); if (d.leg === 1 && !d.s) d.leg = 2; if (d.leg === 2 && d.s) d.s.hot = 1; } } drops = drops.filter(d => d.leg < 2);
      }
    };

    // ---------- picture ----------
    const dot = (x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }, disc = (x, y, r, ink, a) => { if (a < .02 || r < .1) return; c.globalAlpha = a; c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const text = (t, x, y, weight, s, ink, a, align = 'left') => { if (a < .02) return 0; c.globalAlpha = a; c.font = face(weight, s); c.fillStyle = ink; c.textAlign = align; c.fillText(t, x, y); return c.measureText(t).width; };
    const cross = (x, y, r, a) => { if (a < .02) return; c.globalAlpha = a; c.strokeStyle = WHITE; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.lineCap = 'butt'; };
    const slab = (x, y, w, q, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, q, r); else c.rect(x, y, w, q); };
    // The servers, on their way from the one large cloud to the three small ones.
    const servers = a => {
      const t = part, m = thin ? .1 : .105; c.fillStyle = IDLE; c.globalAlpha = a; c.beginPath();
      for (let j = 0; j < X.length; j++) { const e = ease(t * 1.35 - .35 * Math.min(1, Math.hypot(X[j] - h.left - 45 * h.u, Y[j] - h.top - 34 * h.u) / h.u / 50)), r = g * m * (1 - hid[j] * (1 - e)); if (r > .1) dot(mix(X[j], X1[j], e), mix(Y[j], Y1[j], e), Math.min(r, mix(r, slots[0] ? slots[0].r * .15 : r, e))); } c.fill();
      if (t < .5) { c.fillStyle = WHITE; for (let j = 0; j < X.length; j++) if (hot[j] > .05) { c.globalAlpha = a * hot[j] * (1 - 2 * t); c.beginPath(); dot(X[j], Y[j], g * (.12 + .13 * hot[j])); c.fill(); } }
    };
    const weavian = a => {
      if (a < .02) return; const r = thin ? 2.6 : 3.5, s1 = thin ? 13 : 15, s2 = thin ? 12 : 13, room = h.base + (floor - h.base) * .5, side = box.x - box.w / 2 - (thin ? 9 : 14), title = side - wide('Weavian', face(640, s1));
      c.globalAlpha = a; c.fillStyle = IDLE; c.beginPath(); for (let x = h.left + 9 * h.u; x < h.left + 85.5 * h.u; x += thin ? 6 : 10) if ((x > box.x + box.w / 2 + 5 || x < title - 8) && Math.abs(x - mast.x) > 7) dot(x, floor + (thin ? 5 : 8), thin ? 1 : 1.3); c.fill();
      // the ways: dots in the color of the link, which stand still, and the traffic on them
      for (const l of links) {
        c.fillStyle = INK[l.k]; c.globalAlpha = a * mix(.24, .62, l.v); c.beginPath(); l.path.forEach(([x, y], i) => { if ((!thin && i % 2) || i < 1 || i > l.path.length - 3) return; dot(x, y, thin ? .95 : 1.25); }); c.fill();
      }
      for (const b of bits) { const l = links[b.k], [x, y] = along(l, b.t), [x1, y1] = along(l, b.t + .01), d = Math.hypot(x1 - x, y1 - y) || 1, o = b.off * (thin ? 1.6 : 2.6) * Math.min(1, b.t * 9, (1 - b.t) * 9); disc(x - (y1 - y) / d * o, y + (x1 - x) / d * o, r, INK[b.k], a * (b.lost ? clip(2 - b.lost) : 1)); }
      for (const s of sparks) disc(mix(s.x, X[s.j], s.t), mix(s.y, Y[s.j], s.t), r * .62, WHITE, a * .85);
      // the mast and the satellite
      c.globalAlpha = a; c.strokeStyle = WHITE; c.lineWidth = thin ? 1.4 : 1.7; c.lineCap = c.lineJoin = 'round'; const m = thin ? 3.6 : 5; c.beginPath(); c.moveTo(mast.x - m, mast.foot); c.lineTo(mast.x, mast.y + 5); c.lineTo(mast.x + m, mast.foot); c.stroke(); disc(mast.x, mast.y, thin ? 5 : 6.4, BACK, a); disc(mast.x, mast.y, thin ? 2.6 : 3.4, WHITE, a);
      c.globalAlpha = a; for (const q of [-1, 1]) for (const [w, f] of [[thin ? 7.5 : 10, .62], [thin ? 12 : 16, .62]]) { c.beginPath(); c.arc(mast.x, mast.y, w, q > 0 ? -f : Math.PI - f, q > 0 ? f : Math.PI + f); c.stroke(); }
      c.save(); c.translate(dish.x, dish.y); disc(0, 0, thin ? 15 : 22, BACK, a); c.globalAlpha = a; c.rotate(-.62); const z = thin ? .72 : 1; c.fillStyle = BODY; for (const q of [-1, 1]) { slab(q * 14 * z - 6.5 * z, -5 * z, 13 * z, 10 * z, 1.5); c.fill(); c.stroke(); c.beginPath(); c.moveTo(q * 14 * z, -5 * z); c.lineTo(q * 14 * z, 5 * z); c.stroke(); } slab(-4.4 * z, -6.4 * z, 8.8 * z, 12.8 * z, 2.2); c.fillStyle = WHITE; c.fill(); c.restore(); c.lineCap = c.lineJoin = 'miter'; c.lineCap = 'butt';
      // the device
      slab(box.x - box.w / 2, box.y - box.h / 2, box.w, box.h, thin ? 5 : 7); c.globalAlpha = a; c.fillStyle = BODY; c.fill(); c.strokeStyle = WHITE; c.lineWidth = h.line; c.stroke(); links.forEach((l, k) => disc(box.x + (k - 1) * box.w * .24, box.y, thin ? 2.7 : 3.7, INK[k], a * mix(.25, 1, l.v)));
      // the anchors
      anchors.forEach((q, i) => { const on = i === use, r1 = thin ? 7 : 10; disc(q.x, q.y, r1 + 3, BODY, a); c.globalAlpha = a * mix(.35, 1, q.v); c.strokeStyle = on ? WHITE : SOFT; c.lineWidth = thin ? 1.6 : 2; c.beginPath(); c.arc(q.x, q.y, r1 + (on ? 2.4 * pulse : 0), 0, 7); c.stroke(); if (on) disc(q.x, q.y, thin ? 3.6 : 5.2, WHITE, a * q.v); if (q.v < .97) cross(q.x, q.y, thin ? 2.6 : 3.7, a * (1 - q.v)); });
      for (const q of labels()) { const on = q.a === anchors[use]; text(q.text, q.x0, q.y, on ? 560 : 500, thin ? 11.5 : 13, on || !q.a.up ? WHITE : SOFT, a); }
      // the names of the links with their share of the traffic
      const pct = count(); links.forEach((l, k) => {
        const lines = [l.name, l.up ? pct[k] + '%' : 'down'], w = Math.max(wide(l.name, face(640, s1)), wide(lines[1], face(500, s2))); let x, y, align = 'left';
        if (k === 0) { const p = l.path.find(q => q[1] < room) || l.path[0]; x = p[0] - (thin ? 10 : 18); y = room - 2; align = 'right'; } else if (k === 1) { x = mast.x + (thin ? 17 : 24); y = room - (thin ? 1 : 2); } else { const one = wide(l.name, face(640, s1)), all = one + 6 + wide(lines[1], face(500, s2)); x = Math.min(dish.x - all / 2, right - all); y = dish.y - (thin ? 17 : 26); l.tag = { x0: x, y, w: all }; text(l.name, x, y, 640, s1, INK[k], a * mix(.55, 1, l.v)); text(lines[1], x + one + 6, y, 500, s2, l.up ? SOFT : WHITE, a); }
        if (k < 2) { l.tag = { x0: align === 'left' ? x : x - w, y, w }; text(l.name, x, y, 640, s1, INK[k], a * mix(.55, 1, l.v), align); text(lines[1], x, y + (thin ? 14.5 : 17), 500, s2, l.up ? SOFT : WHITE, a, align); }
        if (l.v < .97) { const [p, q] = along(l, l.gap); disc(p, q, thin ? 8 : 11, h.holds(p, q) ? BODY : BACK, a * (1 - l.v)); cross(p, q, thin ? 4 : 5.4, a * (1 - l.v)); }
      });
      text('Weavian', side, box.y + 5, 640, s1, WHITE, a, 'right');
    };
    const cosmic = a => {
      if (a < .02) return; const s1 = thin ? 13 : 15, s2 = thin ? 11.5 : 13, grown = mix(.72, 1, ease(a));
      for (const q of clouds) { Site.cloud.icon(c, q.x, q.y, q.w * grown); c.globalAlpha = a * mix(.85, .42, q.v); c.strokeStyle = WHITE; c.lineWidth = thin ? 1.5 : 1.9; c.lineJoin = 'round'; c.stroke(); }
      if (part > .7) { const b = clip((part - .7) / .3); for (const s of slots) { if (s.v < .04) continue; disc(s.x, s.y, s.r * (.12 + .23 * s.v + .07 * s.hot), INK[s.k], a * b * Math.min(1, s.v * 1.3)); if (s.hot > .08 && s.on) disc(s.x, s.y, s.r * .33, WHITE, a * b * s.hot * .75); } }
      clouds.forEach((q, i) => { const y = q.y + 31 * q.w / 94 + (thin ? 14 : 20); text(q.name, q.x, y, 640, s1, WHITE, a, 'center'); text(lit(i) + ' services', q.x, y + (thin ? 13 : 16.5), 500, s2, SOFT, a * (1 - q.v), 'center'); text('price goes up', q.x, y + (thin ? 13 : 16.5), 500, s2, WHITE, a * q.v, 'center'); });
      const [x, y] = h.at(45.2, thin ? 56.4 : 56.8), w = wide('COSMIC', face(640, s1)) / 2 + 6; if (clouds.every((q, i) => i === 1 || Math.abs(q.x - x) > w + wide('00 services', face(500, s2)) / 2)) text('COSMIC', x, y, 640, s1, WHITE, a, 'center');
      for (const d of drops) if (!d.leg) disc(d.q.x, floor - 5 - (floor - h.base - 9) * d.t, thin ? 1.7 : 2.3, INK[d.q.k], a * .95);
      for (const q of users) { disc(q.x, floor, thin ? 1.1 : 1.5, IDLE, a); disc(q.x, floor, thin ? 2.2 : 3.2, INK[q.k], a * q.v); }
      for (const m of marks) text(m.text, m.x, floor + 4.5, 500, thin ? 12 : 13, SOFT, a);
    };
    const draw = (a = 1) => { c.textBaseline = 'alphabetic'; h.body(a); servers(a); const e = 1 - clip(part * 2.6), f = clip((part - .45) / .5); if (e) { h.edge(a); weavian(a * e); } cosmic(a * f); if (!e) h.edge(a); h.tails(a); c.globalAlpha = 1; c.textAlign = 'left'; };
    links.forEach((l, k) => { l.gap = [.24, .5, .3][k]; });

    return {
      size, set, hit, press, tick, draw, seat: h.seat, over: (x, y) => !!nearest(x, y), get quiet() { return quiet > 0; },
      // A picture that stands still: a few seconds go by without being shown.
      rest() { part = key === 'cosmic' ? 1 : 0; focus = [anchors[use].x, anchors[use].y]; clear(); hid = aside.slice(); rush = crowd ? 1.95 : 1; adjust(); obey(); clouds.forEach(q => { q.v = q.dear ? 1 : 0; }); links.forEach((l, k) => { l.v = l.up ? 1 : 0; l.w = share()[k]; }); anchors.forEach(a => { a.v = a.up ? 1 : 0; }); const keep = [since, plan]; plan = []; for (let i = 0; i < 130; i++) tick(.03, true); [since, plan] = keep; hot.fill(0); slots.forEach(s => { s.hot = 0; }); pulse = 0; agents.forEach(a => { a.ping = 0; }); },
      report: () => key === 'weavian' ? links.map((l, k) => l.name + (l.up ? ` ${count()[k]}%` : ' is down')).join(', ') + '.' + (use ? ' Another anchor is in use.' : '') : clouds.map((q, i) => `${q.name} ${lit(i)} services${q.dear ? ', the price goes up' : ''}`).join(', ') + '.',
      get box() { return h.box; },
      get dots() { if (part < .5) { const l = X.map((_, j) => j).filter(j => !aside[j]); return { X: [...l.map(j => X[j]), ...anchors.map(q => q.x)], Y: [...l.map(j => Y[j]), ...anchors.map(q => q.y)], m: l.length + 3, look: j => j < l.length ? [IDLE, g * .105] : [WHITE, thin ? 7 : 10, true] }; } return { X: slots.map(s => s.x), Y: slots.map(s => s.y), m: slots.length, look: j => { const s = slots[j]; return s.on ? [INK[s.k], s.r * .35] : [IDLE, s.r * .15]; } }; },
      state: () => ({ key, part, use, links: links.map((l, k) => ({ name: l.name, up: l.up, share: count()[k], long: l.long, tag: l.tag })), anchors: anchors.map(a => ({ x: a.x, y: a.y, up: a.up })), labels: labels().map(q => ({ text: q.text, x: q.x0, y: q.y, w: q.w })), bits: bits.length, sparks: sparks.length, clouds: clouds.map((q, i) => ({ name: q.name, x: q.x, y: q.y, w: q.w, lit: lit(i), dear: q.dear })), slots: slots.length, need, todo: todo.map(l => l.length), users: users.filter(q => q.on).length, drops: drops.length, rush, quiet, floor, dish, mast, device: box, plan: plan.map(q => q[1]) })
    };
  };
})();

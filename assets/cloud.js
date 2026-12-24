// The cloud icon and the large clouds.
// Home: every dot in the cloud is a server. Requests go up into it and the answers come down. Three agents put servers to work.
// Papers and Service: every dot is a paper, or a conference or journal. The agents show the title of a paper after the other, or light up a year after the other.
(() => {
  'use strict';
  if (!window.Site) return;
  const TAU = 2 * Math.PI, INK = [[87, 168, 255], [200, 242, 92], [255, 127, 107]].map(q => `rgb(${q})`), WHITE = '#eef3f9', SOFT = '#b4c0d0', PALE = '#7888a0', BACK = '#070a10', BODY = '#0a0f18', IDLE = 'rgba(140,160,198,.5)';
  const FONT = '"Site Sans", system-ui, sans-serif', face = (weight, size) => `${weight} ${size}px ${FONT}`, ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

  // ---------- the icon ----------
  // Three circles on a flat base, 94 by 62 units: [x, y, radius].
  const PUFFS = [[17, 45, 17], [42, 27, 27], [72, 40, 22]], WIDE = 94, HIGH = 62;
  // Its outline as arcs, [x, y, radius, from, to]. d moves the outline outwards on all sides.
  const outline = d => {
    const [l, m, r] = PUFFS.map(([x, y, q]) => [x, y, q + d]), turn = ([x, y], [u, v]) => (Math.atan2(v - y, u - x) + TAU) % TAU;
    const meet = ([x, y, p], [u, v, q]) => { const dx = u - x, dy = v - y, w = Math.hypot(dx, dy), a = (p * p - q * q + w * w) / 2 / w, h = Math.sqrt(p * p - a * a); return [x + (a * dx + h * dy) / w, y + (a * dy - h * dx) / w]; };
    const p = meet(l, m), q = meet(m, r); return [[...l, TAU / 4, turn(l, p)], [...m, turn(m, p), turn(m, q)], [...r, turn(r, q), TAU * 1.25]];
  };
  const ICON = outline(0);
  // Puts the icon on a path. x and y are its middle, w is its width.
  const icon = (g, x, y, w) => { const u = w / WIDE; x -= w / 2; y -= HIGH * u / 2; g.beginPath(); for (const [p, q, r, a, b] of ICON) g.arc(x + p * u, y + q * u, r * u, a, b); g.closePath(); };
  // Is a point in the cloud, at least m units from its outline? With m below zero: is it in the cloud or that close to it?
  const inside = (p, q, m) => q < HIGH - m && (PUFFS.some(([x, y, r]) => Math.hypot(p - x, q - y) < r - m) || (p > 17 && p < 72 && q > 45));
  // The way around the cloud at a distance of d, by its length.
  const around = d => {
    const parts = outline(d).map(([x, y, r, a, b]) => [r * (b - a), t => [x + r * Math.cos(a + t / r), y + r * Math.sin(a + t / r)]]); parts.push([55, t => [72 - t, HIGH + d]]);
    const long = parts.reduce((s, q) => s + q[0], 0); return { long, at: t => { t = (t % long + long) % long; for (const [l, f] of parts) { if (t <= l) return f(t); t -= l; } return parts[0][1](0); } };
  };

  // ---------- what the large clouds have in common ----------
  // The largest cloud between x0 and x1, y0 and y1 that stays away from the texts. gap: the room around it, wish: where its middle should be.
  // The texts are at the upper left, where the outline leaves a corner free, so the cloud can reach under them.
  const fit = ({ x0, x1, y0, y1, texts = [], wish = (x0 + x1) / 2 }, gap) => {
    const free = (t, left, top, u) => { const m = -(gap + 12) / u; for (let i = 0; i <= 12; i++) if (inside((t.x + t.w - left) / u, (t.y + t.h * i / 12 - top) / u, m) || inside((t.x + t.w * i / 12 - left) / u, (t.y + t.h - top) / u, m)) return false; return true; };
    for (let u = Math.max(1, Math.min((x1 - x0 - 2 * gap) / WIDE, (y1 - y0 - 2 * gap) / HIGH)); ; u *= .985) {
      const w = WIDE * u, spare = y1 - y0 - 2 * gap - HIGH * u, last = x1 - gap - w;
      for (const share of [.5, .75, 1]) {
        const top = y0 + gap + spare * share; let first = null; for (let left = last; left >= x0 + gap - .5; left -= 5) { if (!texts.every(t => free(t, left, top, u))) break; first = left; }
        if (first !== null || u < 2) return { u, top, left: first === null ? last : Math.max(first, Math.min(last, wish - w / 2)) };
      }
    }
  };
  // The outline with the agents around it.
  const hull = (c, agents) => {
    const h = { u: 1, left: 0, top: 0, base: 0, line: 3 }; let ring = null;
    h.size = (room, gap, small) => { Object.assign(h, fit(room, gap)); h.base = h.top + HIGH * h.u; h.line = small ? 2.4 : 3; ring = around(gap / h.u); };
    h.holds = (x, y, m = 0) => inside((x - h.left) / h.u, (y - h.top) / h.u, m / h.u);
    // The point itself if it is in the cloud, or else the last one on the way out to it from the middle.
    h.keep = (x, y, m) => { if (h.holds(x, y, m)) return [x, y]; const [p, q] = h.at(45, 42); let a = 0, b = 1; for (let i = 0; i < 12; i++) { const t = (a + b) / 2; if (h.holds(p + (x - p) * t, q + (y - q) * t, m)) a = t; else b = t; } return [p + (x - p) * a, q + (y - q) * a]; };
    h.at = (p, q) => [h.left + p * h.u, h.top + q * h.u];
    // The dots of a grid in the cloud: calls put(x, y) for each.
    h.grid = (g, put) => { const mid = h.left + 44.5 * h.u; for (let j = 0; ; j++) { const y = h.base - (j + 1) * g + (g * .5 - 4.5); if (y < h.top) break; for (let i = -60; i <= 60; i++) { const x = mid + (i + .5) * g; if (h.holds(x, y, g * .5 + 4.5)) put(x, y); } } };
    // Flies towards a point and returns how far it was.
    h.steer = (a, x, y, most, dt) => { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || 1, v = Math.min(most, d * 9), f = 1 - Math.exp(-dt * 10); a.vx = (a.vx || 0) + (dx / d * v - (a.vx || 0)) * f; a.vy = (a.vy || 0) + (dy / d * v - (a.vy || 0)) * f; a.x += a.vx * dt; a.y += a.vy * dt; return d; };
    const spot = t => h.at(...ring.at(t)), closest = a => { let best = 0, d = 1e9; for (let i = 0; i < 160; i++) { const t = i * ring.long / 160, [x, y] = spot(t), e = Math.hypot(x - a.x, y - a.y); if (e < d) { d = e; best = t; } } return best; };
    // Around the cloud, at the same distance from each other.
    h.circle = (a, k, dt) => { if (a.path == null) a.path = closest(a); const ahead = agents[(k + 1) % 3], gap = ahead.path == null ? ring.long / 3 : (ahead.path - a.path + 2 * ring.long) % ring.long; a.path = (a.path + dt * 15 * Math.max(.35, Math.min(2.4, gap * 3 / ring.long))) % ring.long; h.steer(a, ...spot(a.path), h.u * 88, dt); };
    h.seat = () => agents.forEach((a, k) => { a.path = (k + .35) * ring.long / 3; [a.x, a.y] = spot(a.path); a.vx = a.vy = a.ox = a.oy = 0; a.trip = null; a.place = null; a.tail = []; });
    h.moved = (u, left, top) => agents.forEach(a => { a.x = h.left + (a.x - left) / u * h.u; a.y = h.top + (a.y - top) / u * h.u; a.tail = []; });
    // Every agent leaves a few dots behind that fade.
    h.trail = dt => agents.forEach(a => { const t = a.tail || (a.tail = []), far = t.length ? Math.hypot(a.x - t[0][0], a.y - t[0][1]) : 1e9; if (far > 90) t.length = 0; if (far > 5) t.unshift([a.x, a.y, 1]); for (const q of t) q[2] -= dt * 1.35; while (t.length && t[t.length - 1][2] <= 0) t.pop(); });
    h.tails = (v = 1) => { agents.forEach((a, k) => { c.fillStyle = INK[k]; for (const [x, y, w] of a.tail || []) { c.globalAlpha = v * .5 * w * w; c.beginPath(); c.arc(x, y, 1.6 + 4.6 * w, 0, 7); c.fill(); } }); c.globalAlpha = 1; };
    const shape = () => icon(c, h.left + WIDE * h.u / 2, h.top + HIGH * h.u / 2, WIDE * h.u);
    h.body = (a = 1) => { c.globalAlpha = a; shape(); c.fillStyle = BODY; c.fill(); c.globalAlpha = 1; };
    h.edge = (a = 1) => { c.globalAlpha = a; shape(); c.strokeStyle = WHITE; c.lineWidth = h.line; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1; };
    h.clip = () => { shape(); c.clip(); };
    Object.defineProperty(h, 'box', { get: () => ({ x: h.left, y: h.top, w: WIDE * h.u, h: HIGH * h.u, line: h.line }) });
    return h;
  };

  // ---------- Home ----------
  const NAMES = ['Game', 'API', 'Backup'], HOME = [[18.4, 47.6], [42.4, 27.4], [72, 43.4]], ASKS = [.36, .5, .14];        // the middle of each service in the cloud, and its share of the requests
  const DAY = [.05, .075, .036], RUSH = [.12, .195, .09], USERS = 48;                                                    // the share of all servers each service needs. A dot below the cloud stands for a thousand users

  const TITLE = ['self-healing', 'network'];                                                                             // what the whole cloud is: servers that fail are replaced by others

  // c: the canvas, agents: the three agents of the map
  const large = (c, agents) => {
    const h = hull(c, agents); let floor = 0, g = 10, m = 0, spots = [], thin = false;                                      // g: from server to server, floor: the row of users
    let X, Y, K, on, lev, bad, hot, far, order = [[], [], []], need = [0, 0, 0], todo = [[], [], []], lit = [[], [], []];   // of every server: place, service, on or off, how bright it is, 1 for down and 2 for cut off, a flash when it is asked
    let key = 'day', clock = 0, since = 0, due = 0, drops = [], fence = null, sign = null, thief = null, tag = null, title = null, next = [0, 0, 0], later = [];
    const people = Array.from({ length: USERS }, (_, i) => ({ i, x: 0, a: 0, to: 0, k: 0, v: 0 }));
    let seed = 11; const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = l => l[Math.floor(dice() * l.length)];

    const size = (room, small) => {
      const old = m && { u: h.u, left: h.left, top: h.top }, rain = Math.max(small ? 58 : 84, Math.min(150, (room.y1 - room.y0) * .2)); thin = small;
      h.size({ ...room, y1: room.y1 - rain + (small ? 5 : 7) }, small ? 15 : 25, small); const { u, left } = h; floor = h.base + rain;
      people.forEach((q, i) => { q.x = left + (9 + i * 76 / (USERS - 1)) * u; });
      c.font = face(640, 15); const bold = NAMES.map(t => c.measureText(t).width); c.font = face(500, 13); const wide = c.measureText('200 servers').width;
      spots = HOME.map(([p, q], k) => { const [x, y] = h.at(p, small ? q + 2 : q), w = Math.max(bold[k], wide) + 12; let top = h.top; while (top < y && !(h.holds(x - w / 2, top, 7) && h.holds(x + w / 2, top, 7))) top += 2; return { x, y, r: 0, w, top }; });
      g = Math.max(9, Math.min(17, u * 2.1)); const px = [], py = [], k = [], r = [];
      // The name of the cloud is below the three services, and there are no servers under it. Small clouds have it in two lines, and the smallest ones a little further to the right, away from the first service.
      const font = face(640, small ? 14 : 15), lines = small ? TITLE : [TITLE.join(' ')]; c.font = font; const w0 = Math.max(...lines.map(t => c.measureText(t).width)) + 12, ty = h.at(0, small ? 53 : 54.5)[1], tx = Math.max(h.at(45.5, 0)[0], spots[0].x + (spots[0].w + w0) / 2 - 2); title = { x: tx, y: ty, w: w0, h: 18 * lines.length + 4, lines, font };
      h.grid(g, (x, y) => { if (Math.abs(x - tx) < title.w / 2 && Math.abs(y - ty) < title.h / 2) return; const d = spots.map(q => Math.hypot(x - q.x, y - q.y)), near = d.indexOf(Math.min(...d)); px.push(x); py.push(y); k.push(near); r.push(d[near]); });
      m = px.length; X = Float32Array.from(px); Y = Float32Array.from(py); K = Uint8Array.from(k); on = new Uint8Array(m); lev = new Float32Array(m); bad = new Uint8Array(m); hot = new Float32Array(m); far = r;
      order = [0, 1, 2].map(q => [...X.keys()].filter(j => K[j] === q).sort((a, b) => r[a] - r[b])); tag = point(room, small ? 15 : 25); drops = []; fence = sign = thief = null; later = []; count(true); plan(); obey(); if (old) h.moved(old.u, old.left, old.top);
      if (!old) { set(key); obey(); people.forEach(q => { q.a = q.to; }); } else if (key === 'fail' || key === 'breach') { set(key); while (later.length) later.shift()[1](); thief = null; if (fence) fence.turn = 1; plan(); obey(); }
    };

    // One server has a name, so that it is clear what a dot is. It is at the edge next to the corner that the outline leaves free, where no service gets to. The name is in that corner, further away than the agents.
    const point = (room, gap) => {
      const [p, q] = h.at(42, 27), text = 'one server'; let j = 0, low = 1e9; X.forEach((x, i) => { const d = Math.hypot(x - p, Y[i] - q), cost = Math.abs(Math.atan2(Y[i] - q, x - p) + .7) * d * 2 - d; if (cost < low) { low = cost; j = i; } });
      const x = X[j], y = Y[j], d = Math.hypot(x - p, y - q), s = (x - p) / d, v = (y - q) / d, r = Math.max(4.6, g * .45); c.font = face(500, 13); const w = c.measureText(text).width, close = -(gap + 16);
      for (let l = r + 10; l < 170; l += 2) {
        const x1 = x + s * l, y1 = y + v * l, left = x1 + 6; if ([0, .25, .5, .75, 1].some(i => h.holds(left + w * i, y1 + 8, close)) || h.holds(left, y1 - 8, close)) continue;
        const free = left + w <= room.x1 && y1 > 10 && !(room.texts || []).some(b => left < b.x + b.w + 14 && left + w > b.x - 14 && y1 - 8 < b.y + b.h + 10 && y1 + 8 > b.y - 10); return free ? { j, x, y, r, w, text, x0: x + s * r, y0: y + v * r, x1, y1, left } : null;
      }
      return null;
    };

    // ---------- how many servers each service needs, and which ones ----------
    const count = now => need.forEach((_, k) => { if (now || clock > next[k]) { need[k] = Math.round((key === 'rush' ? RUSH : DAY)[k] * (thin ? 1.3 : 1) * m * (1 + .13 * Math.sin(clock * .5 + k * 2.1))); next[k] = clock + 1.4 + dice() * 1.6; } });
    const plan = () => order.forEach((list, k) => { let n = 0; todo[k] = []; for (const j of list) { const want = !bad[j] && n < need[k] ? 1 : 0; n += want; if (want !== on[j]) todo[k].push(j); } });
    const list = () => { lit = order.map(l => l.filter(j => on[j])); };
    const obey = () => { todo.forEach((l, k) => { l.forEach(j => { on[j] = bad[j] ? 0 : 1 - on[j]; }); todo[k] = []; }); lev.forEach((_, j) => { lev[j] = on[j]; }); list(); grow(1); };         // everything at once, without an agent
    const spoil = (group, how) => { group.forEach(j => { bad[j] = how; on[j] = 0; hot[j] = 0; }); list(); plan(); };
    const mend = () => { bad.fill(0); fence = sign = thief = null; plan(); };
    // The servers of a service lie around its middle. Its name is above them and moves up when there are more.
    const grow = f => spots.forEach((q, k) => { const l = lit[k], r = Math.max(g * 1.5, l.length ? far[l[l.length - 1]] : 0); q.r += (r - q.r) * f; });
    const plate = q => ({ x: q.x, y: Math.max(q.top + 19, q.y - q.r - g * .4 - 23), w: q.w, h: 38 });
    // A word next to a group of servers. It has to be in the cloud, not on a name and rather not on servers that work. off: there is no room for it.
    const label = (text, x, y, r) => {
      c.font = face(500, 13); const w = c.measureText(text).width + 8, high = 20, plates = [...spots.map(plate), title]; if (tag) plates.push({ x: tag.x, y: tag.y, w: 2 * tag.r + 6, h: 2 * tag.r + 6 }); let best = null, low = 1e9;
      for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = { x: x + Math.cos(a) * (r + w / 2 + 2), y: y + Math.sin(a) * (r + high / 2 + 3), w, h: high }; const out = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([p, s]) => !h.holds(q.x + p * w / 2, q.y + s * high / 2, 8)).length, over = plates.filter(t => Math.abs(t.x - q.x) < (t.w + w) / 2 && Math.abs(t.y - q.y) < (t.h + high) / 2 + g).length, busy = X.reduce((n, x, j) => n + (on[j] && Math.abs(x - q.x) < w / 2 && Math.abs(Y[j] - q.y) < high / 2), 0), cost = out * 50 + over * 90 + busy * 4 + Math.abs(Math.sin(a)) * 8 + (Math.cos(a) < 0 ? 4 : 0); if (cost < low) { low = cost; best = q; } }
      return { ...best, text, a: 0, off: low > 60 };
    };
    const group = (x, y, r) => [...X.keys()].filter(j => Math.hypot(X[j] - x, Y[j] - y) < r), after = (s, f) => later.push([since + s, f]);

    // ---------- the four situations ----------
    const set = to => {
      key = to; if (!m) return; since = 0; later = []; mend(); count(true); plan(); people.forEach((q, i) => { q.to = to === 'rush' || i % 3 === (i / 3 | 0) % 2 ? 1 : 0; });
      if (to === 'fail') after(.5, () => { const q = spots[1], r = g * 2.6, x = q.x + q.r * .7, y = q.y + g * .3; spoil(group(x, y, r), 1); sign = label('down', x, y, r); });
      if (to === 'breach') {                                      // the fence goes between the servers, around the one in the middle
        const j = order[2][0], x = X[j], y = Y[j], r = g * 2.54; thief = { x0: people[40].x, x, y, t: 0 };
        after(1.35, () => { spoil(group(x, y, r), 2); fence = { k: 2, x, y, r, turn: 0 }; sign = label('cut off', x, y, r + g * 1.8); });
      }
    };
    // A click switches off the servers around the pointer. They come back after a while.
    const hit = (x, y) => { if (!h.holds(x, y, -2)) return false; const l = group(x, y, g * 2.4).filter(j => !bad[j]); if (l.length) { spoil(l, 1); after(6, () => { l.forEach(j => { bad[j] = 0; }); plan(); }); } return true; };

    // ---------- frame by frame ----------
    const work = (a, k, dt) => {
      const fast = h.u * 88, reach = g * 1.45;
      if (fence && fence.k === k && fence.turn < 1) {            // draws the fence around the servers that are cut off
        const at = q => [fence.x + fence.r * Math.cos(q * TAU - TAU / 4), fence.y + fence.r * Math.sin(q * TAU - TAU / 4)]; a.path = null;
        if (h.steer(a, ...at(fence.turn), fast, dt) < g * .9 || fence.turn > 0) fence.turn = Math.min(1, fence.turn + dt / .8); return;
      }
      if (todo[k].length) {
        let best = -1, d = 1e9; a.path = null; for (const j of todo[k]) { const e = Math.hypot(X[j] - a.x, Y[j] - a.y); if (e < d) { d = e; best = j; } }
        h.steer(a, X[best], Y[best], fast, dt); let done = false; todo[k] = todo[k].filter(j => { if (Math.hypot(X[j] - a.x, Y[j] - a.y) > reach) return true; on[j] = 1 - on[j]; hot[j] = on[j]; done = true; return false; }); if (done) { a.ping = 1; list(); } return;
      }
      h.circle(a, k, dt);
    };
    const tick = (dt, busy) => {
      clock += dt; since += dt; const before = need.join(); count(); if (need.join() !== before) plan(); const due1 = later.filter(q => q[0] <= since); later = later.filter(q => q[0] > since); due1.forEach(q => q[1]());
      if (!busy) { agents.forEach((a, k) => work(a, k, dt)); h.trail(dt); } grow(1 - Math.exp(-dt * 5));
      const f = 1 - Math.exp(-dt * 12), w = Math.exp(-dt * 6); for (let j = 0; j < m; j++) { lev[j] += (on[j] - lev[j]) * f; hot[j] *= w; } for (const q of people) { q.a += (q.to - q.a) * (1 - Math.exp(-dt * 3 * (1 + q.i % 5 * .3))); q.v *= Math.exp(-dt * 5); }
      if (sign) sign.a = Math.min(1, sign.a + dt * 5);
      if (thief) { thief.t += dt / 1.25; if (thief.t >= 1) thief = null; }
      // Requests: up, a short moment in the cloud, and down again.
      const here = people.filter(q => q.a > .5); due += here.length * (key === 'rush' ? 2.1 : 1.8) * dt; if (due > 6) due = 6;
      while (due >= 1) { due--; const q = any(here), r = dice(), k = r < ASKS[0] ? 0 : r < ASKS[0] + ASKS[1] ? 1 : 2; if (q && lit[k].length) drops.push({ q, k, j: any(lit[k]), t: 0, leg: 0, up: .5 + dice() * .12, stay: .1 + dice() * .2 }); }
      for (const d of drops) { d.t += dt / (d.leg === 1 ? d.stay : d.leg ? .5 : d.up); if (d.t < 1) continue; d.t = 0; d.leg++; if (d.leg === 1) { if (!on[d.j] && lit[d.k].length) d.j = any(lit[d.k]); hot[d.j] = Math.max(hot[d.j], .85); } if (d.leg === 3) { d.q.k = d.k; d.q.v = 1; } } drops = drops.filter(d => d.leg < 3);
    };

    // ---------- picture ----------
    const dot = (x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); };
    let hidden = []; const covered = (x, y) => hidden.some(q => Math.abs(x - q.x) < q.w / 2 && Math.abs(y - q.y) < q.h / 2);         // the dots under a name are left out
    const servers = (a = 1) => {
      hidden = spots.map(plate); if (sign && !sign.off && sign.a > .5) hidden.push(sign);
      c.globalAlpha = a; c.fillStyle = IDLE; c.beginPath(); for (let j = 0; j < m; j++) if (lev[j] < .5 && !bad[j] && !covered(X[j], Y[j])) dot(X[j], Y[j], g * .105); c.fill();
      for (let k = 0; k < 3; k++) { c.fillStyle = INK[k]; for (const j of order[k]) if (lev[j] > .04 && !covered(X[j], Y[j])) { c.globalAlpha = a * Math.min(1, lev[j] * 1.4); c.beginPath(); dot(X[j], Y[j], g * (.1 + .17 * lev[j] + .06 * hot[j])); c.fill(); } }
      c.fillStyle = WHITE; for (let j = 0; j < m; j++) if (hot[j] > .06 && on[j] && !covered(X[j], Y[j])) { c.globalAlpha = a * hot[j] * .8; c.beginPath(); dot(X[j], Y[j], g * .27); c.fill(); }
      c.globalAlpha = a; c.strokeStyle = SOFT; c.lineWidth = 1.4; c.beginPath(); const s = g * .16; for (let j = 0; j < m; j++) if (bad[j] === 1 && !covered(X[j], Y[j])) { c.moveTo(X[j] - s, Y[j] - s); c.lineTo(X[j] + s, Y[j] + s); c.moveTo(X[j] + s, Y[j] - s); c.lineTo(X[j] - s, Y[j] + s); } c.stroke();
      c.lineWidth = 1.3; c.beginPath(); for (let j = 0; j < m; j++) if (bad[j] === 2) { c.moveTo(X[j] + g * .2, Y[j]); c.arc(X[j], Y[j], g * .2, 0, TAU); } c.stroke();
      if (tag) { c.lineWidth = 1.2; c.beginPath(); c.moveTo(tag.x + tag.r, tag.y); c.arc(tag.x, tag.y, tag.r, 0, TAU); c.moveTo(tag.x0, tag.y0); c.lineTo(tag.x1, tag.y1); c.stroke(); if (!bad[tag.j]) { c.fillStyle = WHITE; c.beginPath(); dot(tag.x, tag.y, g * .15); c.fill(); } } c.globalAlpha = 1;
    };
    const words = a => {
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.globalAlpha = a;
      spots.forEach((q, k) => { const y = plate(q).y; c.font = face(640, 15); c.fillStyle = INK[k]; c.fillText(NAMES[k], q.x, y - 3); c.font = face(500, 13); c.fillStyle = SOFT; c.fillText(lit[k].length + ' servers', q.x, y + 14); });
      c.font = title.font; c.fillStyle = WHITE; title.lines.forEach((t, i) => c.fillText(t, title.x, title.y + (i - (title.lines.length - 1) / 2) * 18 + 5)); c.font = face(500, 13);
      if (sign && !sign.off) { c.globalAlpha = a * sign.a; c.fillStyle = WHITE; c.fillText(sign.text, sign.x, sign.y + 4.5); c.globalAlpha = a; }
      if (tag) { c.textAlign = 'left'; c.fillStyle = WHITE; c.fillText(tag.text, tag.left, tag.y1 + 4.5); }
      if (!thin) {                                                // what the dots below the cloud are
        const n = people.filter(q => q.a > .5).length, x = people[USERS - 1].x + 20, y = h.base + (floor - h.base) * .42; c.textAlign = 'right'; c.fillStyle = SOFT; c.fillText(n + ',000 users', people[0].x - 14, floor + 4.5);
        c.textAlign = 'left'; c.fillText('requests', x + 11, y); c.fillText('answers', x + 11, y + 21); c.fillStyle = WHITE; c.beginPath(); dot(x, y - 4.5, 2.2); c.fill(); c.lineWidth = 2; c.lineCap = 'round'; INK.forEach((q, k) => { c.strokeStyle = q; c.beginPath(); c.moveTo(x - 4 + k * 4, y + 12.5); c.lineTo(x - 4 + k * 4, y + 20); c.stroke(); }); c.lineCap = 'butt';
      }
      c.globalAlpha = 1; c.textAlign = 'left';
    };
    const weather = a => {                                       // requests, answers and users
      const { base } = h, fall = d => base + 5 + (floor - base - 9) * (d.t * .45 + d.t * d.t * .55); c.globalAlpha = a * .9; c.fillStyle = WHITE; c.beginPath(); for (const d of drops) if (!d.leg) dot(d.q.x, floor - 4 - (floor - base - 8) * d.t, thin ? 1.5 : 2); c.fill();
      c.lineCap = 'round'; c.lineWidth = thin ? 2.2 : 3; const tail = thin ? 6 : 10; for (let k = 0; k < 3; k++) { c.strokeStyle = INK[k]; c.beginPath(); for (const d of drops) if (d.leg === 2 && d.k === k) { const y = fall(d); c.moveTo(d.q.x, Math.max(base + 4, y - tail)); c.lineTo(d.q.x, y); } c.stroke(); } c.lineCap = 'butt';
      c.globalAlpha = a; c.fillStyle = IDLE; c.beginPath(); for (const q of people) dot(q.x, floor, thin ? 1.2 : 1.6); c.fill();
      for (const q of people) if (q.a > .03) { c.globalAlpha = a * q.a; c.fillStyle = WHITE; c.beginPath(); dot(q.x, floor, thin ? 2.3 : 3.1); c.fill(); if (q.v > .05) { c.globalAlpha = a * q.a * q.v; c.fillStyle = INK[q.k]; c.beginPath(); dot(q.x, floor, (thin ? 2.4 : 3.2) + 1.1 * q.v); c.fill(); } }
      if (thief) { const t = Math.min(1, thief.t), w = .55, e = ease(Math.max(0, (t - w) / (1 - w))), x = thief.x0 + (thief.x - thief.x0) * e, y = t < w ? floor - (floor - base) * t / w : base + (thief.y - base) * e; c.globalAlpha = a; c.fillStyle = BACK; c.strokeStyle = WHITE; c.lineWidth = 1.7; c.beginPath(); dot(x, y, 4.4); c.fill(); c.stroke(); } c.globalAlpha = 1;
    };
    const guard = a => { if (!fence || !fence.turn) return; c.globalAlpha = a; c.strokeStyle = WHITE; c.lineWidth = 2; c.lineCap = 'round'; c.setLineDash([.1, TAU * fence.r / Math.round(TAU * fence.r / 6.2)]); c.beginPath(); c.arc(fence.x, fence.y, fence.r, -TAU / 4, fence.turn * TAU - TAU / 4); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; c.globalAlpha = 1; };
    const draw = (a = 1) => { h.body(a); servers(a); guard(a); weather(a); h.edge(a); words(a); h.tails(a); };

    return {
      size, set, hit, tick, draw, words, weather, servers, guard, seat: h.seat, holds: (x, y) => h.holds(x, y, -2),
      // A picture that stands still: a few seconds go by without being shown.
      rest() { plan(); obey(); if (fence) fence.turn = 1; later.sort((a, b) => a[0] - b[0]); while (later.length && later[0][0] < 3) { later.shift()[1](); plan(); obey(); if (fence) fence.turn = 1; } thief = null; people.forEach(q => { q.a = q.to; }); for (let i = 0; i < 50; i++) tick(.03, true); hot.fill(0); agents.forEach(a => { a.ping = 0; }); plan(); obey(); if (sign) sign.a = 1; },
      report: () => NAMES.map((t, k) => `${t}: ${lit[k].length} servers`).join('. ') + '.' + (sign ? ` Some servers are ${sign.text}.` : ''),
      get box() { return { ...h.box, floor }; }, get dots() { return { X, Y, m, look: j => on[j] ? [INK[K[j]], g * .27] : [IDLE, g * .105] }; },
      state: () => ({ key, servers: m, need: need.slice(), lit: lit.map(l => l.length), down: bad.reduce((n, v) => n + (v === 1), 0), shut: bad.reduce((n, v) => n + (v === 2), 0), todo: todo.map(l => l.length), users: people.filter(q => q.a > .5).length, drops: drops.length, fence: fence && fence.turn, sign: sign && sign.text, word: sign && !sign.off && { text: sign.text, x: sign.x, y: sign.y, w: sign.w, h: sign.h, on: X.reduce((n, x, j) => n + (on[j] && Math.abs(x - sign.x) < sign.w / 2 && Math.abs(Y[j] - sign.y) < sign.h / 2), 0) }, names: spots.map(plate), title: title && { x: title.x, y: title.y, w: title.w, h: title.h }, tag: tag && { x: tag.x, y: tag.y, r: tag.r, busy: on[tag.j], box: [tag.left, tag.y1 - 8, tag.w, 16], end: [tag.x1, tag.y1] } })
    };
  };

  // ---------- Papers and Service ----------
  // items: { text, group, ring }, groups: { text, short }
  // With fetch: the groups are years and stand on the base of the cloud side by side. The agents take turns to go to an item, and its title comes up in the cloud.
  // Small clouds have no room for a title. There the agents bring the item to the place below the cloud, and tell(item) is called when it is there.
  // Without fetch: the names are in the cloud too if there is room.
  const MIDDLES = [[18.6, 48], [43.6, 46.4], [71.4, 45.4], [42, 17.6]], LISTS = [[9.4, 0], [32.6, 0], [57, 0], [32.6, 1]];
  const shelf = (c, agents, items, groups, { fetch = false, title = '', under = '', tell = () => {} } = {}) => {
    const h = hull(c, agents); let g = 10, p = 20, r = 6, foot = 0, thin = false, named = false, known = false, X = [], Y = [], heads = [], todo = [], job = null, wait = 1.1, turn = 0, order = [], over = null, card = null, size1 = 13, low = 1e9;
    let hid = new Float32Array(0), aside = new Uint8Array(0), told = null, plain = 1, dim = 0, open = null, line = null, lane = 0;      // how far every small dot has made room for a text, what is to be read, the item with the note and the line to it
    items.forEach(q => { q.on = q.lev = 1; q.hot = 0; q.by = null; });
    const of = i => items.filter(q => q.group === i), wide = (t, f) => { c.font = f; return c.measureText(t).width; };

    // below: the titles are below the cloud
    const size = (room, small, below) => {
      const old = known && { u: h.u, left: h.left, top: h.top }, orbit = small ? 15 : 25; thin = small; foot = small ? 20 : 27;
      h.size({ ...room, y1: room.y1 - (fetch ? below ? 92 : 14 : 16) }, orbit, small); const { u, left, base } = h; heads = []; low = fetch ? 1e9 : base + orbit; g = Math.max(9, Math.min(17, u * 2.1));
      const head = (text, x, y, weight, size, ink, align = 'center') => { const w = wide(text, face(weight, size)); heads.push({ text, x, y, font: face(weight, size), ink, align, w, x0: align === 'center' ? x - w / 2 : x }); };
      if (fetch) {
        const n = groups.length, step = n > 1 ? 61 / (n - 1) : 0, rows = Math.max(1, ...groups.map((_, i) => Math.ceil(of(i).length / 2))); p = Math.min(42, 4.15 * u, step * u / 2.5 || 99, (HIGH * u * .86 - foot) / rows); r = p * .335; lane = step * u / 2;
        groups.forEach((t, i) => {
          const x = left + (n > 1 ? 14.5 + step * i : 44.5) * u, own = of(i).sort((a, b) => a.ring - b.ring); own.forEach((q, j) => { q.x = x + (j % 2 - .5) * p; q.y = base - foot - (Math.floor(j / 2) + .5) * p; q.way = j % 2 ? 1 : -1; q.mid = x; });
          head(t.text, x, base - (small ? 8 : 11), 500, small ? 12 : 13, SOFT);
        });
        const [x, y] = h.at(42, 14.5); head(title, x, y, 640, small ? 16 : 20, WHITE); head(under, x, y + (small ? 17 : 21), 500, small ? 12 : 13.5, SOFT);
        card = below ? { x: small ? 20 : left + 11 * u, y: base + orbit + (small ? 25 : 30) } : null;
      } else {
        // As lists with names if every name fits, or else as groups of dots.
        const row = Math.min(31, Math.max(23, 3.2 * u)), long = Math.max(0, ...groups.map((_, i) => LISTS[i] && !LISTS[i][1] ? of(i).length : 0)); size1 = u > 9.6 ? 14.5 : u > 7.6 ? 13.5 : 13; r = 4.3; const title1 = u > 7.6 ? 15 : 14;
        const x = groups.map((_, i) => left + (LISTS[i] || [0])[0] * u), end = [31.4, 55.8, 83, 60], top = groups.map((_, i) => LISTS[i] && LISTS[i][1] ? h.top + 9.4 * u + row * .5 : base - 2.1 * u - (long + .15) * row);
        named = groups.length > 0 && groups.every((t, i) => LISTS[i] && x[i] + 15 + Math.max(wide(t.text, face(640, title1)) - 19, ...of(i).map(q => wide(q.text, face(560, size1)))) < left + end[i] * u) && top.every((y, i) => LISTS[i][1] ? y + (of(i).length + 1) * row < top[0] : y > h.top + 31.5 * u);
        if (named) { p = row; groups.forEach((t, i) => { head(t.text, x[i] - 4, top[i] - row * .12, 640, title1, WHITE, 'left'); of(i).forEach((q, j) => { q.x = x[i]; q.y = top[i] + (j + .75) * row; q.w = wide(q.text, face(560, size1)); }); }); }
        else { p = Math.min(34, 4.4 * u); r = p * .33; groups.forEach((t, i) => { const [mx, my] = h.at(...MIDDLES[i]), own = of(i), rows = Math.ceil(own.length / 3), y0 = my - rows * p / 2 + (small ? 11 : 14); own.forEach((q, j) => { q.x = mx + (j % 3 - (Math.min(3, own.length) - 1) / 2) * p; q.y = y0 + (Math.floor(j / 3) + .5) * p; }); head(small ? t.short : t.text, mx, y0 - (small ? 19 : 25), 640, small ? 13.5 : 15, WHITE); head(String(own.length), mx, y0 - (small ? 4 : 7), 500, 13, SOFT); }); }
      }
      sow(); if (old) h.moved(old.u, old.left, old.top); known = true; if (job && (job.leg === 1 || !card !== !job.card)) job.leg = 0; if (told) { told = lay(told.q); told.t = 9; clear(); } if (line) trace(9);
    };
    // The other dots of the cloud, with room for what is in it. They make room for the text in the upper part of the cloud when it comes.
    const near = (q, x, y) => x > q.x0 - g * .7 && x < q.x0 + q.w + g * .7 && y > q.y - (q.high || 18) && y < q.y + 8;
    const sow = () => {
      const own = fetch ? heads.slice(0, -2) : heads; X = []; Y = []; const m = r + g * .62; h.grid(g, (x, y) => { if (items.some(q => x > q.x - m && x < q.x + m + (named ? q.w + 8 : 0) && Math.abs(y - q.y) < m) || own.some(q => near(q, x, y))) return; X.push(x); Y.push(y); });
      hid = new Float32Array(X.length); aside = new Uint8Array(X.length); clear(); hid.set(aside);
    };
    const clear = () => { if (!fetch) return; const l = told ? told.lines : heads.slice(-2); X.forEach((x, j) => { aside[j] = l.some(q => near(q, x, Y[j])) || (line && line.path.some((b, i) => i && beside(line.path[i - 1], b, x, Y[j]) < g * .5)) ? 1 : 0; }); };
    const beside = ([x0, y0], [x1, y1], x, y) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy); };

    // ---------- the title in the cloud ----------
    // In the upper part of the cloud, above the highest dot: as large as possible, in as few lines as possible, and every line as long as the outline allows.
    const lay = q => {
      const [mx, my] = h.at(42, 27), away = 27 * h.u - (thin ? 11 : 19), y0 = h.top + (thin ? 13 : 22), y1 = Math.min(...items.map(i => i.y)) - r - (thin ? 7 : 13), text = q.title.split(' '), sub1 = thin ? 12 : 13.5, most = Math.max(15, Math.min(22, 2.42 * h.u));
      for (let s = most; ; s -= .5) {
        const f = face(640, s), w = text.map(t => wide(t, f)), gap = wide(' ', f), high = s * 1.27, last = s < 11.5;
        for (let n = 1; n <= (s > most - 3 ? 4 : 5); n++) {
          const full = n * high + sub1 * 1.75, top = (y0 + y1 - full) / 2; if (full > y1 - y0 && !last) break;
          const room = i => { const a = top + i * high, d = Math.max(Math.abs(a - my), Math.abs(a + high - my)); return Math.min(s * 19.5, 2 * Math.sqrt(Math.max(0, away * away - (a + high < my || a < my ? d * d : 0)))); };
          // Lines of about the same share of their room.
          const fill = k => { const l = [[]]; let x = 0; for (let i = 0; i < text.length; i++) { const row = l.length - 1, x1 = x + (x ? gap : 0) + w[i]; if (x1 <= room(row) * k) { l[row].push(i); x = x1; } else { if (row === n - 1 || !l[row].length) return null; l.push([i]); x = w[i]; if (x > room(row + 1) * k) return null; } } return l; };
          if (!fill(1)) { if (!last || n < 5) continue; } let a = .3, b = 1; for (let i = 0; i < 9; i++) { const k = (a + b) / 2; if (fill(k)) b = k; else a = k; }
          const rows = fill(b) || [text.map((_, i) => i)], words = [], lines = rows.map((l, i) => { const long = l.reduce((v, j) => v + w[j], (l.length - 1) * gap), x0 = mx - long / 2, y = top + (i + .5 * (n - rows.length)) * high + s * .98; let x = x0; for (const j of l) { words.push({ text: text[j], x, y, i: j }); x += w[j] + gap; } return { x0, w: long, y, high: s * 1.05 }; });
          const sub = q.sub + (q.won ? ', ' + q.won + ' award' : ''), long = wide(sub, face(500, sub1)), y = lines[lines.length - 1].y + sub1 * 1.72; lines.push({ x0: mx - long / 2, w: long, y, high: 18 }); return { q, words, lines, sub, x: mx, y, s, sub1, t: 0, a: 1 };
        }
      }
    };
    const wanted = () => card || !fetch ? null : over || (job && job.leg === 2 ? job.q : open), clip = t => Math.max(0, Math.min(1, t));
    // The old title is gone at once, and the words of the new one come up one after the other.
    const read = dt => {
      const q = wanted(), was = told; if (told && told.q !== q && (told.a -= dt / .08) <= 0) told = null; else if (told && told.q === q) { told.a = Math.min(1, told.a + dt / .1); told.t += dt; } if (!told && q && plain < .4) told = lay(q); if (told !== was) clear();
      plain += ((told || q ? 0 : 1) - plain) * (1 - Math.exp(-dt * (told || q ? 34 : 9))); const f = 1 - Math.exp(-dt * 13); for (let j = 0; j < hid.length; j++) hid[j] += (aside[j] - hid[j]) * f; dim += ((over || open ? 1 : 0) - dim) * (1 - Math.exp(-dt * 9));
    };
    const title1 = a => {
      const { words, sub, x, y, s, sub1, t } = told, step = Math.min(.024, .26 / words.length); c.textAlign = 'left'; c.font = face(640, s); c.fillStyle = WHITE;
      for (const w of words) { const v = clip((t - w.i * step) / .24); if (!v) continue; c.globalAlpha = a * told.a * v; c.fillText(w.text, w.x, w.y + (1 - v) ** 3 * s * .6); }
      c.globalAlpha = a * told.a * clip((t - words.length * step - .05) / .22); c.textAlign = 'center'; c.font = face(500, sub1); c.fillStyle = SOFT; c.fillText(sub, x, y);
    };

    // ---------- the line to the note ----------
    // From the dot into the lane between two rows of dots, and on to the note on the left. On narrow screens it goes down between two years to the note below the cloud.
    // to: { x, y0, y1 }, the right edge of the note, or { y }, its upper edge. Returns the end of the line.
    const trace = p1 => {
      const { q, to } = line, k = Math.SQRT1_2, s = r + (thin ? 3 : 4.5); if (to.y === undefined) { const y = q.y - p / 2, y1 = Math.max(to.y0, Math.min(to.y1, y)); line.path = [[q.x - s * k, q.y - s * k], [q.x - Math.max(p / 2, s * k), y], [to.x + Math.abs(y - y1), y], [to.x, y1]]; }
      else { const x = q.mid + q.way * lane, d = Math.abs(x - q.x); line.path = [[q.x + q.way * s * k, q.y + s * k], [x, q.y + d], [x, to.y]]; }
      line.s = s; line.long = line.path.reduce((v, b, i) => i ? v + Math.hypot(b[0] - line.path[i - 1][0], b[1] - line.path[i - 1][1]) : 0, 0); line.p = Math.min(1, Math.max(line.p, p1 || 0)); clear(); return line.path[line.path.length - 1];
    };
    const link = (q, to) => { const same = line && line.q === q; open = q; if (!same) line = { q, p: 0, path: [] }; line.to = to; line.end = 1; return trace(); };
    const loose = now => { open = null; if (line) line.end = 0; if (now) { line = null; clear(); } if (job && job.stay) { job.stay = false; job.t = 4.5; } };
    const pull = dt => { if (!line) return; const f = dt / (.16 + line.long / 4000); if (line.end) line.p = Math.min(1, line.p + f); else if ((line.p -= f * 1.6) <= 0) { line = null; clear(); } };
    // Everything at once, for a picture that stands still.
    const now = () => { if (!fetch) return; const q = wanted(); told = q && lay(q); if (told) told.t = 9; plain = told ? 0 : 1; dim = over || open ? 1 : 0; if (line) { if (line.end) line.p = 1; else line = null; } clear(); hid.set(aside); };
    const tie = a => {
      c.globalAlpha = a; c.strokeStyle = SOFT; c.lineWidth = thin ? 1.2 : 1.4; c.lineJoin = 'round'; c.beginPath(); c.arc(line.q.x, line.q.y, line.s, 0, 7); c.stroke(); let left = ease(line.p) * line.long; c.beginPath(); line.path.forEach(([x, y], i) => { if (!i) return c.moveTo(x, y); const [x0, y0] = line.path[i - 1], d = Math.hypot(x - x0, y - y0), t = d ? Math.min(1, left / d) : 0; if (left > 0) c.lineTo(x0 + (x - x0) * t, y0 + (y - y0) * t); left -= d; }); c.stroke();
    };
    const rename = (a, b) => { if (title !== a || under !== b) { [title, under] = [a, b]; if (known) { [a, b].forEach((t, i) => { const q = heads[heads.length - 2 + i]; q.text = t; q.w = wide(t, q.font); q.x0 = q.x - q.w / 2; }); clear(); } } };

    // ---------- the work of the agents ----------
    // Lights up the items for which want(item) is true and dims the others. now: at once, without an agent.
    const light = (want, now) => { todo = []; items.forEach(q => { const v = want(q) ? 1 : 0; if (now) { q.on = q.lev = v; } else if (q.on !== v) todo.push(q); }); if (job && !want(job.q) && job.leg < 3) { if (job.leg) { job.leg = 3; tell(null); } else job = null; } order = []; };
    const pick = () => { if (!order.length) order = items.filter(q => q.on); return order.shift(); };
    const take = (q, stay, quick) => {                            // stay: until the note is closed. quick: the agent that is closest goes
      if (job) { job.q.by = null; tell(null); } let k = turn++ % 3; if (stay || quick) agents.forEach((a, i) => { if (Math.hypot(a.x - q.x, a.y - q.y) < Math.hypot(agents[k].x - q.x, agents[k].y - q.y)) k = i; }); job = { q, k, leg: 0, t: 0, stay, card: !!card && !stay };
    };
    const errand = (a, dt) => {
      const { q } = job, fast = h.u * 88; a.path = null;
      if (!job.card) {                                            // to the item, and its title is in the cloud as long as the agent is there
        const d = h.steer(a, q.x, q.y, fast, dt); if (!job.leg && d < 4) { job.leg = 2; job.t = 0; q.by = job.k; a.ping = 1; } else if (job.leg === 3 || (job.leg === 2 && !job.stay && !over && (job.t += dt) > 6.2)) { q.by = null; job = null; wait = 1.7; } return;
      }
      // to the item, with it to the place below the cloud, and back again
      const d = job.leg === 0 || job.leg === 3 ? h.steer(a, q.x - (job.leg ? r + 16 : 0), q.y, fast, dt) : h.steer(a, card.x, card.y, fast, dt);
      if (job.leg === 0 && d < 7) { job.leg = 1; q.by = job.k; a.ping = 1; }
      else if (job.leg === 1 && d < 3) { job.leg = 2; job.t = 0; a.ping = 1; tell(q); }
      else if (job.leg === 2 && !over && (job.t += dt) > 6.5) { job.leg = 3; tell(null); }
      else if (job.leg === 3 && d < 5) { q.by = null; q.hot = 1; job = null; wait = 1.3; }
    };
    const tick = (dt, busy) => {
      if (!busy) {
        const taken = new Set(); agents.forEach((a, k) => {
          if (job && job.k === k) return errand(a, dt);
          let best = null, d = 1e9; for (const q of todo) { const e = Math.hypot(q.x - a.x, q.y - a.y); if (e < d && !taken.has(q)) { d = e; best = q; } }
          if (!best) return h.circle(a, k, dt); taken.add(best); a.path = null; h.steer(a, best.x, best.y, h.u * 88, dt); const n = todo.length; todo = todo.filter(q => { if (Math.hypot(q.x - a.x, q.y - a.y) > p * .75) return true; q.on = 1 - q.on; q.hot = q.on; return false; }); if (todo.length < n) a.ping = 1;
        });
        agents.forEach(a => { if (a.y > low) { a.y = low; a.vy = Math.min(0, a.vy); } });              // there is no more room below that
        h.trail(dt); if (fetch && !job && !open && !todo.length && !over && (wait -= dt) < 0) { const q = pick(); if (q) take(q); }
      }
      const f = 1 - Math.exp(-dt * 10), w = Math.exp(-dt * 3); for (const q of items) { q.lev += (q.on - q.lev) * f; q.hot *= w; } if (fetch) { read(dt); pull(dt); }
    };

    // ---------- picture ----------
    const mark = (q, x, y, r1, v, ink) => {                       // a full dot or a ring
      c.globalAlpha = v; c.beginPath(); if (q.ring) { const w = Math.max(1.5, r1 * .22); c.arc(x, y, r1 - w / 2, 0, 7); c.strokeStyle = ink; c.lineWidth = w; c.stroke(); } else { c.arc(x, y, r1, 0, 7); c.fillStyle = ink; c.fill(); }
    };
    const draw = (a = 1) => {
      h.body(a); c.globalAlpha = a; c.fillStyle = IDLE; c.beginPath(); for (let j = 0; j < X.length; j++) { const v = g * .105 * (1 - hid[j]); if (v < .08) continue; c.moveTo(X[j] + v, Y[j]); c.arc(X[j], Y[j], v, 0, 7); } c.fill();
      if (line) tie(a);
      for (const q of items) {
        const v = (.34 + .66 * q.lev) * (q === over || q === open ? 1 : 1 - .42 * dim), mine = q.by !== null && job && job.card; if (mine) { c.globalAlpha = a * .75; c.strokeStyle = INK[q.by]; c.lineWidth = 1.6; c.setLineDash([.1, 5]); c.lineCap = 'round'; c.beginPath(); c.arc(q.x, q.y, r - 1, 0, 7); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; } else mark(q, q.x, q.y, r * (1 + .16 * q.hot + (q === over && q !== open ? .16 : 0)), a * v, named && q.lev < .5 ? PALE : WHITE);
        if (named) { c.globalAlpha = a; c.font = face(560, size1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = PALE; if (q.lev < .98) c.fillText(q.text, q.x + 14, q.y + size1 * .35); if (q.lev > .02) { c.globalAlpha = a * q.lev; c.fillStyle = WHITE; c.fillText(q.text, q.x + 14, q.y + size1 * .35); } }
      }
      c.globalAlpha = a; c.textBaseline = 'alphabetic'; heads.forEach((q, i) => { c.globalAlpha = a * (fetch && i > heads.length - 3 ? plain : 1); if (c.globalAlpha < .01) return; c.font = q.font; c.textAlign = q.align; c.fillStyle = q.ink; c.fillText(q.text, q.x, q.y); }); if (told) title1(a); c.textAlign = 'left';
      h.edge(a); h.tails(a); const hold = (q, x, y) => { c.globalAlpha = 1; c.beginPath(); c.arc(x + r + 16, y, r + 2.5, 0, 7); c.fillStyle = h.holds(x, y) ? BODY : BACK; c.fill(); mark(q, x + r + 16, y, r, a, WHITE); }, there = job && job.leg === 2;
      if (job && job.card && job.q.by !== null && !(over && there)) hold(job.q, agents[job.k].x, agents[job.k].y); if (over && card) hold(over, card.x, card.y); c.globalAlpha = 1;
    };

    return {
      size, tick, draw, light, seat: h.seat,
      find: (x, y) => {
        let best = null, d = named ? 0 : Math.max(Math.min(r + 5, p * .7), 12); for (const q of items) { if (named) { if (x > q.x - 8 && x < q.x + q.w + 18 && Math.abs(y - q.y) < p / 2) best = q; } else { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; best = q; } } }
        if (!best && told && told.a === 1 && told.lines.some(q => x > q.x0 - 8 && x < q.x0 + q.w + 8 && y > q.y - q.high - 4 && y < q.y + 8)) best = told.q; return best;                  // a title stands for its paper
      },
      // The item under the pointer.
      point(q) { over = q; if (q && job && !card && !job.stay && job.q !== q) { job.q.by = null; job = null; } if (q && !job) wait = Math.max(wait, 1.4); }, take, rename, link, loose, now, told: () => job && job.leg === 2 ? job.q : null, get lead() { return line ? .16 + line.long / 4000 : 0; }, get card() { return card && { x: card.x + 2 * r + 25, y: card.y, r }; },
      rest() { todo = []; h.seat(); if (fetch && items.some(q => q.on)) { if (!job) job = { q: pick(), k: 0, leg: 2, t: 0 }; job.leg = 2; job.card = !!card && !job.stay; job.q.by = job.k; const a = agents[job.k], to = job.card ? card : job.q; a.x = to.x; a.y = to.y; a.tail = []; if (job.card) tell(job.q); } items.forEach(q => { q.lev = q.on; q.hot = 0; }); now(); },
      end() { items.forEach(q => { q.by = null; }); },
      get box() { return h.box; }, get dots() { const l = [...X.keys()].filter(j => !aside[j]), m = l.length; return { X: [...l.map(j => X[j]), ...items.map(q => q.x)], Y: [...l.map(j => Y[j]), ...items.map(q => q.y)], m: m + items.length, look: j => { const q = items[j - m]; return q ? [q.on ? WHITE : named ? 'rgba(120,136,160,.34)' : 'rgba(238,243,249,.34)', r, q.ring] : [IDLE, g * .105]; } }; },
      state: () => ({ named, lit: items.filter(q => q.on).length, todo: todo.length, job: job && { text: job.q.text, k: job.k, leg: job.leg }, items: items.map(q => ({ text: q.text, x: q.x, y: q.y, on: q.on, w: q.w || 0 })), heads: heads.map(q => ({ text: q.text, x: q.x0, y: q.y, w: q.w })), r, p, plain, over: over && over.text, open: open && open.text, line: line && { p: line.p, path: line.path },
        told: told && { text: told.q.text, title: told.q.title, a: told.a, t: told.t, s: told.s, lines: told.lines.map(l => ({ x: l.x0, y: l.y, w: l.w, high: l.high })), read: told.words.map(w => w.text).join(' ') } })
    };
  };

  // The same outline for svg.
  const path = 'M17 62A17 17 0 0 1 15.02 28.12A27 27 0 0 1 67.61 18.44A22 22 0 1 1 72 62Z';

  Site.cloud = { icon, path, large, shelf, hull, inside };
})();

// The interactive figures. Each one is a small model that runs in the browser, not data from a paper, and its caption says so.
// They use the signs of the map: a ring is a place, a disc is something that runs there, a dot on the way is a message.
(() => {
  'use strict';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const svg = (tag, set = {}, into) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in set) e.setAttribute(k, set[k]); if (into) into.append(e); return e; };
  const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
  const watchSize = (e, fn) => { const o = new ResizeObserver(fn); o.observe(e); return () => o.disconnect(); };
  const phrase = (cls, ...parts) => { const p = el('p', cls); p.append(...parts); return p; };

  // ---------------------------------------------------------------- agents learn to place services

  const SITES = [                                       // far: delay in ms, slots: how many services fit, price: per service
    { name: 'Edge 1', far: 2, slots: 2, price: 3.2 },
    { name: 'Edge 2', far: 5, slots: 2, price: 2.6 },
    { name: 'Edge 3', far: 9, slots: 3, price: 2 },
    { name: 'Region 1', far: 20, slots: 5, price: 1 },
    { name: 'Region 2', far: 34, slots: 6, price: .7 }
  ];
  const APPS = [                                        // what a ms costs: on the way to the user, and between two of the app's services
    { name: 'Game', wants: 'needs short delays', user: .6, chat: .2 },
    { name: 'API', wants: 'answers many requests', user: .24, chat: .08 },
    { name: 'Backup', wants: 'should be cheap', user: .02, chat: .03 }
  ];
  const PARTS = ['web', 'logic', 'db'], K = SITES.length, STATES = K ** 3, STAY = PARTS.length * K, MOVES = STAY + 1;
  const where = s => [s % K, (s / K | 0) % K, s / K / K | 0];        // a state is the sites of an app's three services
  const moved = (s, m) => { if (m === STAY) return s; const p = where(s); p[m / K | 0] = m % K; return p[0] + p[1] * K + p[2] * K * K; };
  const gap = (i, j) => i === j ? 0 : Math.abs(SITES[i].far - SITES[j].far) + 1;
  const own = APPS.map(z => Float64Array.from({ length: STATES }, (_, s) => { const [web, logic, db] = where(s); return SITES[web].price + SITES[logic].price + SITES[db].price + z.user * SITES[web].far + z.chat * (gap(web, logic) + gap(logic, db)); }));
  const load = Array.from({ length: STATES }, (_, s) => { const l = new Uint8Array(K); where(s).forEach(i => l[i]++); return l; });
  const cost = (p, on) => {                             // prices, delays, and a penalty for full sites and for sites that are off
    let c = own[0][p[0]] + own[1][p[1]] + own[2][p[2]];
    for (let i = 0; i < K; i++) { const n = load[p[0]][i] + load[p[1]][i] + load[p[2]][i]; if (!on[i]) c += n * 9; else if (n > SITES[i].slots) c += (n - SITES[i].slots) * 5; }
    return c;
  };
  const best = on => {                                  // checks every placement, skipping only those that are already too expensive
    let b = 1e9; for (let x = 0; x < STATES; x++) for (let y = 0; y < STATES; y++) { const c = own[0][x] + own[1][y]; if (c < b) for (let z = 0; z < STATES; z++) if (c + own[2][z] < b) b = Math.min(b, cost([x, y, z], on)); }
    return b;
  };
  class Team {
    constructor() { this.q = APPS.map(() => new Float32Array(STATES * MOVES)); this.on = SITES.map(() => true); this.t = 0; this.since = 0; this.shuffle(); }
    shuffle() { this.place = APPS.map(() => Math.random() * STATES | 0); }
    get random() { return Math.max(.05, Math.exp((this.since - this.t) / 3500)); }        // how often an agent tries a move at random
    top(a, s) { const q = this.q[a]; let b = -1e9; for (let m = 0; m < MOVES; m++) b = Math.max(b, q[s * MOVES + m]); return b; }
    pick(a, s) { const q = this.q[a]; let b = -1e9, n = 0, w = 0; for (let m = 0; m < MOVES; m++) { const v = q[s * MOVES + m]; if (v > b + 1e-9) { b = v; n = 1; w = m; } else if (v > b - 1e-9 && Math.random() * ++n < 1) w = m; } return w; }
    step() {                                            // Q-learning: one agent moves one service, the reward is the drop in the cost of all three apps
      if (this.t % 24 === 0) this.shuffle();
      const a = this.t % 3, s = this.place[a], m = Math.random() < this.random ? Math.random() * MOVES | 0 : this.pick(a, s), next = this.place.slice(); next[a] = moved(s, m);
      const reward = cost(this.place, this.on) - cost(next, this.on), i = s * MOVES + m, rate = Math.max(.1, .35 * Math.exp((this.since - this.t) / 4000));
      this.q[a][i] += rate * (reward + .6 * this.top(a, next[a]) - this.q[a][i]); this.place = next; this.t++;
    }
    improve(p) { p = p.slice(); for (let k = 0; k < 18; k++) p[k % 3] = moved(p[k % 3], this.pick(k % 3, p[k % 3])); return p; }     // what they would do with what they know
    better(p) { const n = this.improve(p); return cost(n, this.on) < cost(p, this.on) ? n : p; }                    // it replaces the old placement only if it costs less
    toggle(i) { this.on[i] = !this.on[i]; this.since = this.t + 3500 * Math.log(.6); }
  }

  // The cloud icon as a frame. at: where the discs sit in it, in percent of its width and height.
  const cloud = (box, at) => {
    const s = svg('svg', { viewBox: '0 0 94 62', class: 'shape', 'aria-hidden': 'true' }); svg('path', { d: Site.cloud.path, 'vector-effect': 'non-scaling-stroke' }, s); box.append(s);
    return at.map(([x, y]) => { const i = el('i'); i.style.left = x + '%'; i.style.top = y + '%'; box.append(i); return i; });
  };
  const PILE = { 5: [[25.5, 74.5], [47.3, 74.5], [69.1, 74.5], [34, 41.6], [55.9, 41.6]], 6: [[18.6, 77.4], [37.7, 77.4], [56.9, 77.4], [76, 77.4], [35.3, 48.4], [54.5, 48.4]] };

  // The sites stand on a scale of milliseconds with a ring for every free slot. Regions are clouds. The services are discs in the color of their agent.
  Site.add('[data-fig=learn]', fig => {
    const body = fig.querySelector('.body'), who = el('ul', 'crew'), yard = el('div', 'yard'), side = el('div', 'curve'), graph = el('div', 'graph');
    APPS.forEach((z, k) => { const l = el('li'); l.dataset.agent = k; l.append(el('i'), el('b', '', z.name), ' ' + z.wants); who.append(l); });
    const you = el('span', 'you'); you.append(el('i'), el('span', '', 'you')); yard.append(you);
    const sites = SITES.map((s, i) => {
      const r = button('site'), box = el('span', 'slots'); r.style.setProperty('--x', s.far / 40.5); if (PILE[s.slots]) { box.classList.add('in'); box.style.setProperty('--n', s.slots); cloud(box, PILE[s.slots]); } else for (let k = 0; k < s.slots; k++) box.append(el('i'));
      const t = el('span', 'about'); t.append(el('b', '', s.name), el('span', '', s.far + ' ms'), el('span', '', 'price ' + s.price.toFixed(1))); r.append(box, t); r.addEventListener('click', () => flip(i)); yard.append(r); return r;
    });
    const discs = APPS.flatMap((z, a) => PARTS.map(j => { const c = el('span', 'fn', j); c.dataset.agent = a; c.setAttribute('aria-hidden', 'true'); yard.append(c); return c; }));
    const num = () => el('b'), tried = num(), dice = num(), over = num(), pause = button('do'), again = button('do', 'start over'), last = el('span', 'keep'); last.append(again, '.');
    const says = phrase('says', tried, ' moves so far, ', dice, ' of them at random. The placement costs ', over, ' more than the best one.');
    const does = phrase('does', el('span', 'fine', 'Click'), el('span', 'coarse', 'Tap'), ' a site to switch it off, ', pause, ' or ', last), note = el('span', 'sr'); note.setAttribute('role', 'status'); does.append(note);
    const s = svg('svg', { 'aria-hidden': 'true' }), read = el('p', 'tip'); read.hidden = true; graph.append(s, read); side.append(graph, says, does); body.replaceChildren(who, yard, side);

    let team, low, at, points, marks, slot, due, running = true, end, x, y, aim = null;
    const reset = () => { team = new Team(); low = best(team.on); at = team.place.slice(); points = []; marks = []; slot = discs.map(() => -1); due = 0; end = 8000; sites.forEach(r => r.classList.remove('off')); look(); };
    const look = () => { points.push([team.t, (cost(at, team.on) / low - 1) * 100]); put(); plot(); };
    const flip = i => {
      if (team.on[i] && team.on.filter(Boolean).length < 3) return;      // two sites always stay on, so there is something to learn
      team.toggle(i); low = best(team.on); sites[i].classList.toggle('off', !team.on[i]); marks.push([team.t, SITES[i].name + (team.on[i] ? ' back on' : ' off')]); end = team.t + 6000; look(); label();
      if (Site.still()) finish(); else loop.want();
    };
    const finish = () => { while (team.t < end) { for (let k = 0; k < 130; k++) team.step(); at = team.better(at); points.push([team.t, (cost(at, team.on) / low - 1) * 100]); } look(); label(); };
    const label = () => {
      const done = team.t >= end, few = team.on.filter(Boolean).length < 3; pause.textContent = running ? 'pause' : 'go on'; pause.disabled = done || Site.still(); note.textContent = few ? 'Two sites have to stay on.' : '';
      sites.forEach((r, i) => { r.setAttribute('aria-pressed', String(team.on[i])); r.disabled = few && team.on[i]; r.title = r.disabled ? 'Two sites have to stay on' : team.on[i] ? 'Switch off' : 'Switch on'; });
    };

    // Discs stay in their ring while they stay at a site. New ones take the first free ring.
    const put = () => {
      const now = at.flatMap(where), used = SITES.map(() => new Set());
      discs.forEach((c, k) => { if (+c.dataset.at === now[k] && slot[k] >= 0) used[now[k]].add(slot[k]); });
      discs.forEach((c, k) => { if (+c.dataset.at === now[k] && slot[k] >= 0) return; let n = 0; while (used[now[k]].has(n)) n++; used[now[k]].add(n); slot[k] = n; });
      SITES.forEach((_, i) => { const here = discs.map((c, k) => k).filter(k => now[k] === i).sort((p, q) => slot[p] - slot[q]); here.forEach((k, n) => slot[k] = n); });
      const base = yard.getBoundingClientRect();
      discs.forEach((c, k) => {
        const i = now[k], rings = [...sites[i].querySelectorAll('i')].map(e => e.getBoundingClientRect()), first = rings[0], full = slot[k] >= rings.length, changed = c.dataset.at !== undefined && +c.dataset.at !== i; c.dataset.at = i;
        // A disc that finds no free ring hovers above the full ones, or behind them where the rings lie in a row. A large pile moves closer together.
        const wide = rings.filter(r => Math.abs(r.top - first.top) < 2).length, lying = wide === rings.length, per = lying ? 99 : wide, most = now.filter(v => v === i).length, end = rings[rings.length - 1];
        const dx = wide > 1 ? rings[1].left - first.left : 0, dy = lying ? 0 : rings[wide].top - first.top, last = lying ? rings.length - 1 : Math.ceil(rings.length / per) - 1, more = Math.max(1, (lying ? most : Math.ceil(most / per)) - 1 - last);
        const n = lying ? slot[k] : slot[k] / per | 0, beyond = Math.max(0, n - last), tight = lying ? Math.min(dx, Math.max(7, (base.right + 14 - end.right) / more)) : Math.max(dy, (base.top - end.top) / more);
        let X = lying ? (n - beyond) * dx + beyond * tight : slot[k] % per * dx, Y = lying ? 0 : (n - beyond) * dy + beyond * tight;
        if (!full) { X = rings[slot[k]].left - first.left; Y = rings[slot[k]].top - first.top; } else if (!lying && PILE[rings.length]) { X = dx * (.25 + (slot[k] - rings.length) % 3 * .9); Y = end.top - first.top - first.height * (1.25 + .5 * ((slot[k] - rings.length) / 3 | 0)); }
        c.style.transform = `translate(${first.left - base.left + X}px,${first.top - base.top + Y}px)`; c.classList.toggle('over', full || !team.on[i]);
        if (changed) { c.classList.add('go'); clearTimeout(c.rest); c.rest = setTimeout(() => c.classList.remove('go'), 520); }
      });
    };

    const plot = () => {
      const w = graph.clientWidth, h = graph.clientHeight; if (!w) return; s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.replaceChildren();
      const L = 46, R = 8, T = 14, B = 26, most = 160, last = Math.max(8000, end || 0); x = t => L + t / last * (w - L - R); y = v => T + (1 - Math.min(most, v) / most) * (h - T - B);
      for (const v of [50, 100, 150]) { svg('path', { d: `M${L} ${y(v)}H${w - R}`, class: 'grid' }, s); svg('text', { x: L - 9, y: y(v) + 4.5, class: 'end' }, s).textContent = '+' + v + '%'; }
      svg('path', { d: `M${L} ${y(0)}H${w - R}`, class: 'best' }, s); svg('text', { x: L - 9, y: y(0) + 4.5, class: 'end' }, s).textContent = 'best';
      svg('text', { x: L, y: h - 3 }, s).textContent = 'cost'; svg('text', { x: w - R, y: h - 3, class: 'end' }, s).textContent = 'moves tried';
      const lines = [];                                  // names that would touch go one line lower
      for (const [t, name] of marks) {
        const e = svg('text', { y: 0 }, s), left = x(t) > w * .72; e.textContent = name; const long = e.getComputedTextLength(), from = left ? x(t) - 6 - long : x(t) + 6;
        let n = lines.findIndex(to => from > to + 8); if (n < 0) n = lines.push(0) - 1; lines[n] = from + long; e.setAttribute('x', from); e.setAttribute('y', T + 9 + n * 17); svg('path', { d: `M${x(t)} ${T + n * 17}V${y(0)}`, class: 'mark' }, s);
      }
      const d = points.map(([t, v], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join(''), [t, v] = points[points.length - 1];
      svg('path', { d, class: 'line' }, s); svg('circle', { cx: x(t), cy: y(v), r: 5, class: 'dot' }, s);
      tried.textContent = team.t.toLocaleString('en-US'); dice.textContent = Math.round(team.random * 100) + '%'; over.textContent = Math.round(v) + '%'; tell();
    };
    const tell = () => {                                 // the value under the pointer
      if (aim === null || !points.length) { read.hidden = true; return; }
      const p = points.reduce((b, q) => Math.abs(x(q[0]) - aim) < Math.abs(x(b[0]) - aim) ? q : b); read.hidden = false; read.textContent = `+${Math.round(p[1])}% after ${p[0].toLocaleString('en-US')} moves`;
      const w = read.offsetWidth; read.style.left = Math.max(0, Math.min(graph.clientWidth - w, x(p[0]) - w / 2)) + 'px'; read.style.top = Math.max(-34, y(p[1]) - 50) + 'px'; svg('circle', { cx: x(p[0]), cy: y(p[1]), r: 5, class: 'at' }, s);
    };
    graph.addEventListener('pointermove', e => { aim = e.clientX - graph.getBoundingClientRect().left; s.querySelectorAll('.at').forEach(q => q.remove()); tell(); }); graph.addEventListener('pointerleave', () => { aim = null; s.querySelectorAll('.at').forEach(q => q.remove()); tell(); });

    const loop = Site.loop(fig, dt => {
      if (!running || team.t >= end) return false;
      due += dt * 270; let n = Math.min(due | 0, 40); due -= n; const before = team.t / 130 | 0; while (n-- > 0) team.step();
      if ((team.t / 130 | 0) !== before) { at = team.better(at); look(); if (team.t >= end) label(); }
    });
    pause.addEventListener('click', () => { running = !running; label(); loop.want(); });
    again.addEventListener('click', () => { running = true; reset(); label(); if (Site.still()) finish(); else loop.want(); });
    reset(); label(); if (Site.still()) finish();
    const un = watchSize(body, () => { put(); plot(); });
    return () => { loop.stop(); un(); };
  });

  // ---------------------------------------------------------------- one system, two sites

  // Who talks to whom when a device logs in to a 5G core and opens a connection. Simplified from the 3GPP call flow, one entry per message.
  // The services have everyday names here. In 3GPP they are UPF, SMF, AMF, AUSF, UDM and UDR, in the order of ROLE.
  const TALK = ('user Login, Login Auth, Auth Users, Users Database, Database Users, Users Auth, Auth Login, Login user, ' +
    'user Login, Login Auth, Auth Login, Login Users, Users Database, Database Users, Users Login, Login user, ' +
    'user Login, Login Sessions, Sessions Users, Users Database, Database Users, Users Sessions, Sessions Gateway, Gateway Sessions, Sessions Login, Login user').split(', ').map(t => t.split(' '));
  const ROLE = { Gateway: 'carries the data', Sessions: 'opens connections', Login: 'lets users in', Auth: 'checks the keys', Users: 'knows the accounts', Database: 'keeps the records' }, SERVICES = Object.keys(ROLE);
  const ACROSS = 20, WITHIN = .5, DOTS = 400;

  // Every service has two seats, one in the edge zone (a large ring) and one in the cloud region, and its disc moves between them.
  // Below, the time is a field of dots: one for every millisecond of the set-up.
  Site.add('[data-fig=place]', fig => {
    const body = fig.querySelector('.body'), scene = el('div', 'scene'), plans = [...fig.querySelectorAll('[data-plan]')], rings = { edge: {}, region: {} }, chip = {};
    const zone = (kind, title, note) => { const z = el('div', 'zone ' + kind), box = el('div', 'frame'); z.append(phrase('at', el('b', '', title), ' ' + note), box); scene.append(z); return box; };
    const near = zone('near', 'Edge zone', 'next to the user'), far = zone('far', 'Cloud region', `${ACROSS} ms away`), user = el('i', 'person'); near.parentNode.append(user);
    const round = SERVICES.map((_, i) => { const a = (i - 1.5) * Math.PI / 3, e = el('i'); e.style.left = 50 + 32.5 * Math.cos(a) + '%'; e.style.top = 50 + 32.5 * Math.sin(a) + '%'; near.append(e); return e; }), seats = cloud(far, [[37.8, 36], [17.8, 71], [38.2, 72.5], [59.8, 72.5], [80.4, 70], [58.6, 37]]);
    const roles = el('div', 'roles');
    SERVICES.forEach((f, i) => {
      const line = button('line'), role = el('span', 'role'), flip = () => { edge.has(f) ? edge.delete(f) : edge.add(f); change(); }; role.append(el('b', '', f), ' ' + ROLE[f]); line.append(role); line.addEventListener('click', flip); roles.append(line);
      for (const e of [rings.edge[f] = round[i], rings.region[f] = seats[i]]) e.addEventListener('click', flip);
      const c = chip[f] = el('span', 'fn', f); if (i < 3) c.dataset.agent = i; c.setAttribute('aria-hidden', 'true'); scene.append(c); c.line = line;
    });
    const mote = el('span', 'mote'); mote.setAttribute('aria-hidden', 'true'); scene.append(mote);
    const field = el('div', 'field'), paper = el('canvas'), c = paper.getContext('2d'), sum = el('b'), then = el('b'); field.setAttribute('aria-hidden', 'true'); field.append(paper);
    const says = el('div', 'sums'); says.setAttribute('role', 'status'); says.append(phrase('', sum, ' for the set-up'), phrase('', then, ' for every packet after that'));
    const hint = phrase('hint', el('span', 'fine', 'Click'), el('span', 'coarse', 'Tap'), ' a service to move it'); scene.append(hint); body.replaceChildren(scene, roles, says, field, phrase('note', 'One dot is a millisecond.'));

    let edge = new Set(['Gateway', 'Sessions', 'Login']), clock = 0, k = 0, hold = 0, ms = [], total = 0, done = 0, shown = 0;
    const side = f => f === 'user' || edge.has(f), takes = ([a, b]) => side(a) === side(b) ? WITHIN : ACROSS;
    const spot = f => { const s = scene.getBoundingClientRect(), r = (f === 'user' ? user : rings[edge.has(f) ? 'edge' : 'region'][f]).getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; };
    const lay = () => { for (const f of SERVICES) { const [x, y] = spot(f); chip[f].style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; } };
    const plot = () => {                                 // lit: already passed. White: needed for the whole set-up. Dim: up to the slowest case
      const w = field.clientWidth, d = Math.min(2, devicePixelRatio || 1), cols = w > 900 ? 100 : 50, step = w / cols, rows = DOTS / cols, h = Math.round(rows * step); if (!w) return;
      if (paper.width !== Math.round(w * d) || paper.height !== Math.round(h * d)) { paper.width = Math.round(w * d); paper.height = Math.round(h * d); paper.style.height = h + 'px'; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      const put = (from, to, ink, r) => { c.fillStyle = ink; c.beginPath(); for (let i = Math.round(from); i < Math.round(to); i++) { const x = (i % cols + .5) * step, y = ((i / cols | 0) + .5) * step; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); };
      put(total, DOTS, 'rgba(140,160,190,.24)', step * .17); put(0, total, '#aebaca', step * .27); put(0, shown, '#eef3f9', step * .34);
    };
    const change = () => {
      const now = SERVICES.filter(f => edge.has(f)).join(' '); ms = TALK.map(takes); total = ms.reduce((a, b) => a + b, 0);
      plans.forEach(b => b.setAttribute('aria-pressed', String(SERVICES.filter(f => b.dataset.plan.split(' ').includes(f)).join(' ') === now)));
      for (const f of SERVICES) chip[f].line.setAttribute('aria-label', `${f} ${ROLE[f]}, ${edge.has(f) ? 'at the edge. Move to the region' : 'in the region. Move to the edge'}`);
      sum.textContent = Math.round(total) + ' ms'; then.textContent = edge.has('Gateway') ? '1 ms' : ACROSS * 2 + ' ms';
      lay(); clock = 0; k = 0; hold = .5; done = 0; shown = Site.still() ? total : 0; mote.style.opacity = 0; hand(''); plot();
    };
    const hand = f => { for (const g of SERVICES) chip[g].classList.toggle('on', g === f); };
    const loop = Site.loop(fig, dt => {                 // a message between the sites takes longer than one inside a site, here too
      if (hold > 0) { hold -= dt; if (hold <= 0 && k === 0) { shown = done = 0; plot(); } return; }
      const long = ms[k] === ACROSS, t = long ? .5 : .13; clock += dt; const [a, b] = TALK[k], p = spot(a), q = spot(b), f = Math.min(1, clock / t), e = f * f * (3 - 2 * f);
      mote.style.opacity = 1; mote.style.transform = `translate(${p[0] + (q[0] - p[0]) * e}px,${p[1] + (q[1] - p[1]) * e}px)`; hand(f < .5 ? a : b); shown = done + ms[k] * f; plot();
      if (f >= 1) { clock = 0; done += ms[k]; k++; if (k === TALK.length) { k = 0; hold = 2.6; shown = total; mote.style.opacity = 0; hand(''); plot(); } }
    });
    plans.forEach(b => b.addEventListener('click', () => { edge = new Set(b.dataset.plan.split(' ').filter(Boolean)); change(); }));
    change(); const un = watchSize(body, () => { lay(); plot(); }); return () => { loop.stop(); un(); };
  });

  // ---------------------------------------------------------------- two trips before a request

  // Time runs to the right, distance goes up. The message leaves a dot for every millisecond (or every second one on a small screen).
  Site.add('[data-fig=mesh]', fig => {
    const body = fig.querySelector('.body'), set = el('p', 'slide'), lab = el('label', '', 'The registry is '), range = el('input'), out = el('output'), paper = el('canvas'), c = paper.getContext('2d'), NEAR = 10;
    const small = body.clientWidth < 700, MOST = small ? 50 : 80, SPAN = MOST * 2 + NEAR; paper.setAttribute('aria-hidden', 'true');
    range.type = 'range'; range.min = 2; range.max = MOST; range.step = 2; range.value = small ? 40 : 60; range.id = 'far-registry'; lab.htmlFor = range.id; set.append(lab, out, range); const says = el('p', 'sr'); says.setAttribute('role', 'status'); body.replaceChildren(set, paper, says);
    let far = +range.value, t = 0, wait = 0, w = 0, h = 0, k = 1; const INK = '#eef3f9', DIM = '#8d9bb0', SOFT = '#b0bccc', GREEN = '#c8f25c', CORAL = '#ff7f6b', BACK = '#070a10';
    const total = () => far * 2 + NEAR, height = v => { for (const [from, long] of [[0, far], [far, far], [far * 2, NEAR]]) if (v <= from + long) { const q = v - from; return Math.min(q, long - q); } return 0; }, only = v => Math.min(v, NEAR - v);
    const font = (size, bold) => { c.font = `${bold ? 640 : 500} ${size}px "Site Sans", system-ui, sans-serif`; };
    const text = (s, x, y, ink, size = 15, bold = false, align = 'left') => { font(size, bold); c.textAlign = align; c.fillStyle = ink; c.fillText(s, x, y); };
    const node = (name, x, y, ink) => { const r = small ? 19 : 21; c.fillStyle = BACK; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); text(name, x, y + 4.5, '#0a0e15', small ? 12 : 13, true, 'center'); };
    const draw = () => {
      const d = Math.min(2, devicePixelRatio || 1); w = body.clientWidth; if (!w) return; const L = small ? 19 : 21, R = small ? 78 : 140; k = (w - L - R) / SPAN; const peak = MOST / 2 * k, gap = small ? 96 : 146, y1 = peak + (small ? 48 : 54), y2 = y1 + gap; h = y2 + (small ? 50 : 58);
      if (paper.width !== Math.round(w * d) || paper.height !== Math.round(h * d)) { paper.width = Math.round(w * d); paper.height = Math.round(h * d); paper.style.height = h + 'px'; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      const every = small ? 2 : 1, x = v => L + v * k, yN = y1 - far / 2 * k;
      const trail = (y, f, all, until, r) => { for (const lit of [false, true]) { c.fillStyle = lit ? INK : 'rgba(140,160,190,.42)'; c.beginPath(); for (let v = every / 2; v < all; v += every) { if ((v <= until) !== lit) continue; const q = lit ? r : r * .72, X = x(v), Y = y - f(v) * k; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, 7); } c.fill(); } };
      const until = Site.still() ? 1e9 : t, r = Math.max(1.5, Math.min(2.8, k * .42 * every)); trail(y1, height, total(), until, r); trail(y2, only, NEAR, until, r);
      for (const i of [0, 1]) node('', x(far * (i + .5)), yN, INK);
      for (const at of far * k > 70 ? [.5, 1.5] : [1]) text('Registry', x(far * at), yN - (small ? 27 : 31), INK, small ? 13.5 : 15, true, 'center');
      if (!small) for (const [X, Y] of [[x(far * 2 + NEAR / 2), y1], [x(NEAR / 2), y2]]) node('pay', X, Y - NEAR / 2 * k, GREEN); for (const i of far * k > 60 ? [0, 1, 2] : [0]) node('cart', x(far * i), y1, CORAL); node('cart', L, y2, CORAL);
      const mid = far * k; if (mid > 190) { text('Where is pay?', x(far / 2), y1 + 5, SOFT, 15, false, 'center'); text('A token, please', x(far * 1.5), y1 + 5, SOFT, 15, false, 'center'); }
      const end = (y, all) => text(`${all} ms`, Math.max(x(all), L + (small ? 24 : 30)) + (small ? 9 : 20), y + (small ? 6 : 9), INK, small ? 21 : 32, true), low = small ? 40 : 48;
      end(y1, total()); end(y2, NEAR); if (!small) text('The request', x(far * 2) - L, y1 + low, SOFT);
      text(small ? 'Without the mesh: registry twice, then pay' : 'Without the mesh', 0, y1 + low, SOFT); text(small ? 'With the mesh: straight to pay' : 'With the mesh the address and the token are already there', 0, y2 + low, SOFT);
      if (!Site.still()) for (const [y, f, all] of [[y1, height, total()], [y2, only, NEAR]]) if (t > 0 && t < all) { const X = x(t), Y = y - f(t) * k; c.fillStyle = BACK; c.beginPath(); c.arc(X, Y, 8, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(X, Y, 5.5, 0, 7); c.fill(); }
    };
    const loop = Site.loop(fig, dt => { if (t < total()) t = Math.min(total(), t + dt * 44); else if ((wait += dt) > 2.2) { t = 0; wait = 0; } else return; draw(); });
    const change = () => { far = +range.value; out.textContent = `${far} ms away, there and back`; says.textContent = `${total()} ms without the mesh, ${NEAR} ms with it.`; };
    range.addEventListener('input', () => { change(); t = Math.min(t, total()); wait = 0; draw(); }); change(); draw(); if (small) fig.querySelector('.unit').textContent = 'second millisecond'; if (document.fonts) document.fonts.ready.then(draw);
    const un = watchSize(body, draw); return () => { loop.stop(); un(); };
  });

  // ---------------------------------------------------------------- one server for all tokens, or a check at every door

  Site.add('[data-fig=guard]', fig => {
    const body = fig.querySelector('.body'), names = ['cart', 'pay', 'stock', 'mail', 'users', 'shop'], act = button('switch'); let down = false;
    const sides = [['One server gives out all tokens', 'auth'], ['A proxy checks at every service', '']].map(([title, mid]) => {
      const box = el('div', 'half'), s = svg('svg', { viewBox: '0 0 400 330', 'aria-hidden': 'true' }), num = el('b', '', '100%'), rate = phrase('rate', num, ' of the requests answered'), flies = svg('g', {}, s);      // dots pass behind the discs
      const at = names.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [200 + 152 * Math.cos(a), 165 + 132 * Math.sin(a)]; }), middle = [200, 165];
      const node = ([x, y], t, c) => { const g = svg('g', { class: c }, s); svg('circle', { cx: x, cy: y, r: 26 }, g); svg('text', { x, y: y + 4.6 }, g).textContent = t; return g; };
      const nodes = at.map((p, i) => node(p, names[i], 'node')), center = mid ? node(middle, mid, 'node hub') : null, guards = [];
      if (!mid) at.forEach(([x, y]) => { const d = Math.hypot(x - 200, y - 165), X = x - (x - 200) / d * 29, Y = y - (y - 165) / d * 29; guards.push(svg('circle', { cx: X, cy: Y, r: 7.5, class: 'proxy' }, s)); });
      box.append(el('h3', '', title), s, rate); return { box, num, at, middle, flies, guards, nodes, center, list: [], log: [], mid };
    });
    const pairs = el('div', 'halves'); pairs.append(...sides.map(s => s.box)); act.append(el('i', 'ring'), 'Switch one node off'); body.replaceChildren(pairs, act);
    const say = () => { act.setAttribute('aria-pressed', String(down)); sides[0].center.classList.toggle('dead', down); sides[1].guards[1].classList.toggle('dead', down); sides.forEach(s => s.box.classList.toggle('hurt', down)); };
    const works = (s, b) => !down || (!s.mid && b !== 1), share = s => names.reduce((n, _, i) => n + names.reduce((m, _, j) => m + (i !== j && works(s, j) ? 1 : 0), 0), 0) / 30;
    const rate = s => { const l = s.log.slice(-24); s.num.textContent = Math.round((l.length < 6 ? share(s) : l.reduce((a, v) => a + v, 0) / l.length) * 100) + '%'; };
    let due = 0;
    const loop = Site.loop(fig, dt => {
      if ((due -= dt) <= 0) {
        due = .21; const a = Math.random() * 6 | 0; let b = Math.random() * 5 | 0; if (b >= a) b++;
        for (const s of sides) s.list.push({ way: s.mid ? [s.at[a], s.middle, s.at[a], s.at[b]] : [s.at[a], s.at[b]], b, leg: 0, t: 0, dot: svg('circle', { r: 4.6, class: 'fly' }, s.flies) });
      }
      for (const s of sides) {
        s.list = s.list.filter(f => {
          if (f.dead) { f.dead -= dt; f.dot.style.opacity = Math.max(0, f.dead / .7); if (f.dead <= 0) { f.dot.remove(); return false; } return true; }
          const [p, q] = [f.way[f.leg], f.way[f.leg + 1]], dx = q[0] - p[0], dy = q[1] - p[1], long = Math.hypot(dx, dy), fail = !works(s, f.b) && (s.mid ? f.leg === 0 : true);
          const door = (long - (fail ? 39 : 26)) / long, from = 26 / long;                          // from the edge of one disc to the edge of the other
          f.t += dt / (long / 330 + .12); const e = Math.min(door, from + (1 - from) * f.t); f.dot.setAttribute('cx', p[0] + dx * e); f.dot.setAttribute('cy', p[1] + dy * e);
          if (e < door) return true;
          if (fail) { f.dead = .7; f.dot.classList.add('bad'); f.dot.setAttribute('r', 7); s.log.push(0); rate(s); return true; }
          f.t = 0; if (++f.leg < f.way.length - 1) return true; f.dead = .01; s.log.push(1); rate(s); return true;
        });
      }
    });
    act.addEventListener('click', () => { down = !down; say(); if (Site.still()) sides.forEach(s => { s.log = []; rate(s); }); }); say(); return () => loop.stop();
  });

  // ---------------------------------------------------------------- data that carries its signature

  // The signature is a real one. The browser makes a pair of keys, signs the name and the text with one and checks every copy with the other.
  // Below the text, the signature is a field of dots: one for each of its 512 bits.
  Site.add('[data-fig=signed]', fig => {
    const api = window.crypto && crypto.subtle; if (!api) { fig.hidden = true; return; }
    const NAME = '/office/door/3', TEXT = 'Keep the door locked.', KIND = { name: 'ECDSA', hash: 'SHA-256' }, bytes = t => new TextEncoder().encode(NAME + '\n' + t), body = fig.querySelector('.body');
    const COPIES = [['London', TEXT], ['Tokyo', 'Keep the door unlocked.'], ['A server nobody knows', TEXT]], copies = el('div', 'copies'), paper = el('canvas'), c = paper.getContext('2d'), field = el('div', 'field'), again = button('do', 'start over');
    let keys = null, sign = null, gone = false; field.setAttribute('aria-hidden', 'true'); field.append(paper);
    const list = COPIES.map(([place, first], i) => {
      const box = el('div', 'copy'), head = phrase('from', el('i', 'ring'), el('b', '', place)), input = el('input'), result = el('p', 'fits'); input.type = 'text'; input.maxLength = 48; input.spellcheck = false; input.autocomplete = 'off'; input.autocapitalize = 'off'; input.id = 'copy-' + i; input.setAttribute('aria-label', 'Copy from ' + place); result.setAttribute('role', 'status');
      box.append(head, input, result); copies.append(box); const q = { box, input, result, first, turn: 0 }; input.addEventListener('input', () => check(q)); return q;
    });
    const says = phrase('hint', 'Change a copy, even by one letter, or ', again), left = el('div', 'owner'); left.append(phrase('', el('b', '', 'The owner signs it once')), phrase('deed', TEXT), phrase('name', NAME));
    const right = el('div', 'bits'); right.append(field, phrase('note', 'The signature. One dot is a bit.')); body.replaceChildren(left, right, copies, says);
    const check = async q => { if (!sign) return; const turn = ++q.turn, fits = await api.verify(KIND, keys.publicKey, sign, bytes(q.input.value)); if (gone || turn !== q.turn) return; q.box.classList.toggle('no', !fits); q.box.classList.toggle('yes', fits); q.result.textContent = fits ? 'The signature fits' : 'The signature does not fit, so nobody uses this copy'; };
    const reset = () => list.forEach(q => { q.input.value = q.first; check(q); });
    const plot = () => {
      const w = field.clientWidth, d = Math.min(2, devicePixelRatio || 1), cols = w > 400 ? 64 : 32, step = w / cols, h = Math.round(512 / cols * step); if (!w) return; const bits = sign && new Uint8Array(sign);
      paper.width = Math.round(w * d); paper.height = Math.round(h * d); paper.style.height = h + 'px'; c.setTransform(d, 0, 0, d, 0, 0);
      for (const lit of [0, 1]) { c.fillStyle = lit ? '#eef3f9' : 'rgba(140,160,190,.3)'; c.beginPath(); for (let i = 0; i < 512; i++) { if ((bits ? bits[i >> 3] >> 7 - i % 8 & 1 : 0) !== lit) continue; const x = (i % cols + .5) * step, y = ((i / cols | 0) + .5) * step, r = step * (lit ? .33 : .17); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
    };
    again.addEventListener('click', reset); reset(); plot(); const un = watchSize(body, plot);
    (async () => { keys = await api.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']); sign = await api.sign(KIND, keys.privateKey, bytes(TEXT)); if (gone) return; plot(); list.forEach(check); })().catch(() => { fig.hidden = true; });
    return () => { gone = true; un(); };
  });
})();

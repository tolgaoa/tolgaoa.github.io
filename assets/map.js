// The picture next to the text: a large cloud (see cloud.js), and what is in it on each page.
// Home: servers, or the map with the sites they are at. Research: the map with the sites of the placement study. Papers and Service: the entries of the lists.
// About: the map with the places of study and work. The map is a world made of dots, and the cloud shows a part of it at a time.
// Small clouds are cloud regions, rings are edge zones, the large white dot is a person and the three colored dots are agents.
(() => {
  'use strict';
  const stage = document.querySelector('.stage'), canvas = stage && stage.querySelector('canvas'), c = canvas && canvas.getContext('2d');
  if (!c || !window.Site || !Site.cloud) return; const icon = Site.cloud.icon;
  const main = document.getElementById('main'), $$ = (sel, el = main) => [...el.querySelectorAll(sel)];
  const INK = [[87, 168, 255], [200, 242, 92], [255, 127, 107]], WHITE = '#eef3f9', SOFT = '#b4c0d0', BACK = '#070a10', BODY = '#0a0f18';

  // ---------- the world ----------
  // Land on a grid of cells in Mercator projection. Each character is the length of a run, sea first.
  const COLS = 300, ROWS = 198, TOP = 2.93214;
  const RUNS = '{#{#{#{#{#{#{#{#5&{#{#{#@,{#{#{#<$$-{#{#{#80{#{#w%$\'55{#{#q035{#{#o227{#{#m3/9{#{#j$$5+%%7{#{#j8\'&%%%4{#{#j$$7&)$&$0)${#{#f:$0$7{#{#d9&E&&^${#{7\'D$$%\'{#{#^8&D$*\\%{#x$%7\'L[%>$&${#X&%5%N[%$$$$%%:&{#W&%+$,%MV$$%%,/$-\'{#V(&%$%$,%MV(&$%&<\'{#V))-%NW&)&<({#V*$%$-&M@&$%5%&$$&>({#R%$9\'IC+6$)$=$$({#Q$%8(J;$$$$-X*{#T6*I<)%([({#T4+J<*$\'\\(%${#I%+*$+*J<+a\'$%{#I\'))$+)L=*b&$&{#C$(\'$%%3&M=,e\'{#A&&($&%&$-&N=&$&$%c({#I&$&%&$-%N@$$&$%c&{#A$$&*%$%++&M@(%%b${#D&*$\'%(+)N?&&&{#{#,%\'$*%%$%+*L@&&%d&{#;&,$1**O>&i&{#;&3&\',)O?$M$>){#8\')$)$%3*KB$L&=($&{#4($$&%&$$\'$-%%+K%$h&=.{#3&%\'%$&)\'%5%\'Fe)9%$17$v$$$$\'%&%(\'&\'%5Ed(:56)u-\')$.4Dc\':76*t-$$%&$%$.4Ea\'996*$&s\'$$,%$.5Cb\'898\'\'%s&4+7Ba\'98{#2\'$$VBa&:7$${#1*1%%\'?Aa&;8;$q+*%&&$($&$(5Aa&6:%*\'%/%p,(&&&$\'%-5>b&.%*9$,\'\'.%o.$$$%%$$&$\'$&$+4?a&.%%$\'L{0$%&*&+%%3@a%.\'$$$$%L,\'m($/&\'$$&03>a&.\'$$$&$K+,j\'$/\'%$%&03?`&.&$R%$(,<%P%&.\'$%%&30?`\',\'$%$O%3:&4%A/)\'&22:$%J$9&+Y$4%&4$4)@/)&&4/;$%H)8%+($jC/3$-.\'(&4-=I+:$)($jB5+(&$&1%$$&)($,->E/9%(p*$$(47&0&/&*\'&%$$+.$$:E1/$,\'%w%*1J$$$)$&$\'$(&&%$$+09E5,%,($\'%q$-,R%&(%%($\'(*/8F7($(%$2${#&,N(&(%$.\',.6G9\'%&6${#\',c$\'&&$++5J9&$%8${#(,g\'$%,*4K9&$%7${#++f*-)4J:&:${#,&&$b$$+-*3-$\'%:4%&%{#F%i+)$&+1-+96\'{#@&\'\'h(,%$,.1+8+&+\'{#@\'%(e$&\'-.-1+8,%,${#C3`$\'&$&*.,2*8,%-${#A4^%&$%*).,3\'8-%{#M,$\'a2).,K-%{#N0a)%,&1*K-%{#P/`-$$(\'$0*@$,.&{#A$,3_0(6)J.&{#<%%$,4_0*5(J.&{#;&$%+43$N1*7%K.&\'%{#4)\'%$6$&-*J1*&%\\/+{#4(%@*/H1*&%U$).\'{#/*&\'&C\'0I/+$\'S%*&$(\'{#/2%D&$$0H0/Q&0\'){#,1(C%$%1G$$.0P(,$$\'$$%{#-2(B%5J-0Q&,%$\'&{#-2)@&7K($%1P&,(({#-2(@&9M\'3M%$&+\'){#+3)?$>L%5L&$%+&\'{#/3(=$>$$L%6I\'%&*{#90&=$@$%K%7I&$(&{#?-&\\$%J%7I&$)%{#>.%7$KK$7H%&(%{#@-%`]$%M{#D$%-$a\\%$S{#?$%mU&$&\'N{#B$%oV\'(K{#D$$pU((K{#C%$pU*$$$M{#A%$qV$$TB%vuWU=%z\'$pS$%W.%/\'$&u\'%oQ&$R&%+%&%.,s(&nPV.\'$$&%,.p)&oQU.\'$%&&+&&(m*$rOX+)$&\'${#\',$qMY+*$($%\'$r$),%rLY+*$($&&%p%$%&,%rLY+/%&\'$p(&,%sJ[)/%($$u&&)\'sJ]$\',1%%$%j\'&(\'uI]1.%($%i(&%*vG]28i($&({C^46k*\'{#%B^8\'&,k*%{#(@_9&)%%$m)${#)%$=_{#9{#14&%(%]T%_{#2$$0.%\\V%]{#3%$./%[J%/%[{#5$%-0$ZL$0(W{#5%%,0$YM%/&$\'$&O%${#5$%+gN%3+M%${#:*.\'WO%5*K&${#:**$)&UP$5+4$5{#A*(\'*&SP%3/.(/%$q$L+\'&/&OP&1/.*-&${#E0+$%($$LQ%01,+.%$+%{#=.^R%.2+--.%{#?/[R%,4*.$$,-%{#D+ZS%)7(1-,%{#F)ZT$\'9(2,,\'{#F\'ZV<(2$$*-&{#G%+(OT\'&7\'2$&(.&{#F&)/JZ7\'2$\'%0&{#H($1JX9\'1$\'$1$$${#J$%3IX;%1%5\'{#L4JU=$2%/$(%{#M8G+\'HI%%&-&{#S9S$$DK%%%,\'{#S:UBM%$&)({#S;UAO(\'+*${#I=T?Q(\'*%\'%${#@$+?Q?S\'\'*\'$&$%%{#DBP>T(%)%&+%%%{#@EL=U)%(%&&\'$,{#<GL;W&0%,,)${#3JJ:Y$.$%$/*%&{#5IJ:Z&$$9+)${#3HK9\\)0$(+{#:HK9b(%&.&%%,${#0FL:e$%$6&{#8EM:n%*${#@CN:n(\'%{#?CM;)%e)\'%{#@BM;(&a,(&{#@AM;&(`/&&5${#/?M9((_1$(=%{#&=N8)\'`7=${#\'=O6*\'_9{#A<P5+\'[>{#@<P6)\'[@0${#1;R5)\'ZB{#>8U5)\'YC{#>6W4+%[D{#<6W2fE{#<6X1gD{#<6X1gD{#;6Z/iC{#;5[/iC{#;4]-jC{#;4],k-(3{#<3^+l++1{#=2_&q\'00{#=/{#m/5${#)1{#n,7${#(1{#n,7%{#\'0{#p):&{#%-{#{#7&{#%-{#{#9%{#%-{#w\'6\'{#&+{#z&6%{#(,{#y%6&{#)*{#{$5&{#)+{#{#5&{#*){#{#6\'{#)*{#{#6&{#+*{#{#{#?+{#{#{#?*{#{#{#@*{#<%{#{#%){#{#{#A){#{#{#A))&{#{#{#9({#{#{#B({#{#{#C({#{#{#C(;${#{#{#+%{#{#{#{#{#{#{#{#{#1';
  const land = new Uint8Array(COLS * ROWS);
  for (let i = 0, k = 0, on = 0; k < RUNS.length; k++, on ^= 1) { const n = RUNS.charCodeAt(k) - 35; if (on) land.fill(1, i, i + n); i += n; }

  const RAD = Math.PI / 180, EARTH = 6371, NORTH = 83.5, SOUTH = -56;
  const miller = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * RAD)) / RAD, SPAN = miller(NORTH) - miller(SOUTH);
  const unmiller = y => (Math.atan(Math.exp(y * RAD / 1.25)) - Math.PI / 4) / .4 / RAD;
  const isLand = (lon, lat) => {
    const i = Math.floor((lon + 180) / 360 * COLS), j = Math.floor((TOP - Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2))) / (2 * Math.PI / COLS));
    return i >= 0 && i < COLS && j >= 0 && j < ROWS && land[j * COLS + i] === 1;
  };
  const globe = (lon, lat) => { const r = Math.cos(lat * RAD); return [r * Math.cos(lon * RAD), r * Math.sin(lon * RAD), Math.sin(lat * RAD)]; };
  const lonOf = p => Math.atan2(p[1], p[0]) / RAD, latOf = p => Math.asin(Math.max(-1, Math.min(1, p[2]))) / RAD;
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const km = (a, b) => EARTH * angle(a, b);
  const between = (a, b, t) => {                       // along the shortest way over the globe
    const w = angle(a, b); if (w < 1e-6) return b;
    const p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w);
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, soft = t => t * t * (3 - 2 * t);
  const spotOf = text => globe(...text.split(',').map(Number));

  // ---------- where things are on the screen ----------
  // cam is what the cloud shows of the world: the longitude and the Miller latitude at the point (mid, fy). goal is where it is going.
  const ATLANTIC = [-55, 55], MAPS = ['home', 'sites', 'life'], turned = v => (v % 360 + 540) % 360 - 180;
  let W = 0, H = 0, D = 1, Z = 1, s = 1, step = 6, mid = 0, fy = 0, cam = ATLANTIC, goal = ATLANTIC, sort = '', free = false, rim = null;      // s: pixels per degree, free: a narrow screen, where the map can be moved by hand, rim: the cloud around the map, Z: everything is a bit larger on large screens
  let cols = 0, rows = 0, n = 0, col, row, vec, now = new Float32Array(0), aim = now, seen;                                      // the dots on land. now: how bright they are, aim: how bright they should be, seen: the shade they were last painted in
  const base = document.createElement('canvas'), b = base.getContext('2d');
  const X = lon => mid + ((lon - cam[0] + 900) % 360 - 180) * s, Y = lat => fy + (cam[1] - miller(lat)) * s, west = () => mid - (cam[0] + 180) * s, north = () => fy + (cam[1] - miller(NORTH)) * s;
  const locate = o => { o.x = X(lonOf(o.on)); o.y = Y(latOf(o.on)); return o; };
  const placeAt = (x, y, most = 78) => globe(turned((x - mid) / s + cam[0]), Math.max(-56, Math.min(most, unmiller(cam[1] - (y - fy) / s))));
  // Where to look so that these places are in the cloud, as close to home as possible. The first ones matter most if there is no room for all. room: how far from the edge, for the first one and for the others.
  const sight = (spots, home, [most, room]) => {
    const list = spots.map(p => [lonOf(p), miller(latOf(p))]); let best = home, low = 1e9;
    for (let i = -45; i < 45; i++) for (let j = -18; j <= 12; j++) {
      const lon = home[0] + i * 4, up = home[1] + j * 5; let v = Math.hypot(i * 4, j * 5) * .1; if (up < -45 || up > 75) continue;
      list.forEach(([p, q], k) => { if (!rim.holds(mid + turned(p - lon) * s, fy + (up - q) * s, k ? room : most)) v += k ? 200 / (k + 1) : 700; }); if (v < low) { low = v; best = [turned(lon), up]; }
    }
    return best;
  };

  // The part of the stage the large cloud can use. The texts on the left are over it on wide screens.
  const place = () => { const wide = W >= 700, side = wide ? Math.max(20, W * .05) : 12, texts = words, end = texts.length ? Math.max(...texts.map(q => q.x + q.w)) + 24 : side; return { x0: side, x1: W - side, y0: 16, y1: H, texts, wish: (end + W - side) / 2 }; };
  const measure = (v, again) => {
    Z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1; const w = stage.clientWidth / Z, h = stage.clientHeight / Z; if (w < 160 || h < 120) return false;      // a hidden or minimized window can be next to nothing
    const d = Math.min(2, devicePixelRatio || 1) * Z, kind = v.dataset.layer; if (!again && w === W && h === H && d === D && kind === sort) return true;
    W = w; H = h; D = d; sort = kind; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); free = W < 700; rim = null; n = 0; wake.clear(); readWords(v); if (MAPS.includes(kind)) chart(); return true;
  };
  // The cloud around the map, and the dots on land.
  const chart = () => {
    if (!rim) rim = Site.cloud.hull(c, agents); rim.size({ ...place(), y1: H - (free ? 6 : 14) }, free ? 4 : 14, free); [mid, fy] = rim.at(46, 37); const s1 = rim.u / (!free ? 1.8 : sort === 'life' ? 1.55 : 1.15); if (n && s1 === s) return; s = s1;      // closer on narrow screens, except on About, where two continents have to fit
    base.width = Math.ceil(360 * s * D); base.height = Math.ceil(SPAN * s * D); wake.clear();
    cols = Math.round(360 * s / Math.max(4, Math.min(9.4, s * 1.6))); step = 360 * s / cols; rows = Math.ceil(SPAN * s / step);
    const c0 = [], r0 = [], v0 = [];
    for (let j = 0; j < rows; j++) { const lat = unmiller(miller(NORTH) - (j + .5) * step / s); for (let i = 0; i < cols; i++) { const lon = (i + .5) / cols * 360 - 180; if (isLand(lon, lat)) { c0.push(i); r0.push(j); v0.push(...globe(lon, lat)); } } }
    n = c0.length; col = Uint16Array.from(c0); row = Uint16Array.from(r0); vec = Float32Array.from(v0); now = new Float32Array(n); aim = new Float32Array(n); seen = new Uint8Array(n).fill(NEW); lit = '';
  };
  // The dots on land that are in the cloud now: calls put(i, x, y) for each.
  const land1 = put => { const left = west(), up = north(), full = 360 * s; for (let i = 0; i < n; i++) { const x = mid + ((col[i] + .5) * step + left - mid + full * 1.5) % full - full / 2, y = (row[i] + .5) * step + up; if (rim.holds(x, y, 3)) put(i, x, y); } };

  // ---------- light ----------
  // Land is brighter the closer it is to the white dot or a place that matters on this page.
  let lamps = [], lit = '';
  const shine = () => {
    const id = [n, s, ...lamps.flatMap(l => [l.power, l.reach, ...l.on])].join(); if (id === lit) return; lit = id; aim.fill(0);
    for (const l of lamps) {
      if (!l.power) continue; const [p, q, r] = l.on;
      for (let i = 0, k = 0; i < n; i++, k += 3) { const v = l.power * Math.exp(-EARTH * Math.sqrt(Math.max(0, 2 - 2 * (vec[k] * p + vec[k + 1] * q + vec[k + 2] * r))) / l.reach); aim[i] += (1 - aim[i]) * v; }
    }
  };
  const LEVELS = 16, NEW = 255, SHADES = Array.from({ length: LEVELS }, (_, q) => { const v = q / (LEVELS - 1); return [`rgba(${Math.round(120 + 128 * v)},${Math.round(142 + 103 * v)},${Math.round(182 + 71 * v)},${.41 + .55 * v})`, .175 + .19 * v]; });
  // The whole world lies on a canvas of its own, and only the dots with a new shade are painted again.
  const paint = () => {
    const lists = SHADES.map(() => []), px = (v, f) => f(v * D) / D; b.setTransform(D, 0, 0, D, 0, 0);
    for (let i = 0; i < n; i++) {
      const q = Math.min(LEVELS - 1, now[i] * LEVELS | 0), old = seen[i]; if (q === old) continue;
      const x = (col[i] + .5) * step, y = (row[i] + .5) * step; seen[i] = q;
      if (old !== NEW) { const r = step * SHADES[old][1], x0 = px(x - r, Math.floor), y0 = px(y - r, Math.floor); b.clearRect(x0, y0, px(x + r, Math.ceil) - x0, px(y + r, Math.ceil) - y0); }
      lists[q].push(x, y);
    }
    lists.forEach((l, q) => {
      if (!l.length) return; const r = step * SHADES[q][1]; b.fillStyle = SHADES[q][0]; b.beginPath();
      for (let i = 0; i < l.length; i += 2) { b.moveTo(l[i] + r, l[i + 1]); b.arc(l[i], l[i + 1], r, 0, 7); }
      b.fill();
    });
  };
  // What leaves the map on one side comes back on the other.
  const lay = () => { const wide = 360 * s * D, left = west() * D, y = Math.round(north() * D); for (const k of [-1, 0, 1]) { const x = Math.round(left + k * wide); if (x < canvas.width && x + base.width > 0) c.drawImage(base, x, y); } };

  // The wake of an agent: dots light up in its color where it passes, on land and at sea.
  const wake = new Map();
  const stir = (k, x, y, r = 15) => {
    const left = west(); y -= north();
    for (let j = Math.max(0, Math.floor((y - r) / step)); j <= (y + r) / step && j < rows; j++) for (let i = Math.floor((x - r - left) / step); i <= (x + r - left) / step; i++) {
      const v = 1 - Math.hypot((i + .5) * step + left - x, (j + .5) * step - y) / r; if (v <= 0) continue;
      const id = ((i % cols + cols) % cols) + j * cols, old = wake.get(id); if (!old || old.v < v) wake.set(id, { v, k });
    }
  };

  const trace = (a, x, y) => {                          // from where the agent was a moment ago to where it is now
    const far = a.wx === undefined ? 0 : Math.hypot(x - a.wx, y - a.wy), parts = far > 260 ? 1 : Math.max(1, Math.ceil(far / 7));
    for (let i = 1; i <= parts; i++) stir(a.k, far > 260 ? x : (a.wx ?? x) + (x - (a.wx ?? x)) * i / parts, far > 260 ? y : (a.wy ?? y) + (y - (a.wy ?? y)) * i / parts);
    a.wx = x; a.wy = y;
  };

  // ---------- marks and names ----------
  // A mark is a dot or a ring on the map, a name is a few lines of text next to it.
  const font = l => `${l.bold ? 640 : 500} ${l.size || 13}px "Site Sans", system-ui, sans-serif`, widths = new Map();
  const span = (l, text) => { const k = font(l) + text; if (!widths.has(k)) { c.font = font(l); widths.set(k, c.measureText(text).width); } return widths.get(k); }, wide = l => span(l, l.parts ? l.parts.map(q => q[0]).join('  ') : l.text);   // parts: words of one line in different colors
  const SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 1], [-1, -1], [-1, 1]], LINE = 17, STAY = [0, 1, 2, 3, 4, 5, 6, 7, 24, 25, 26, 27], ROAM = [...Array(28).keys()], SHIFT = [0, 14, -14, 28, -28, 42, -42];
  const name = (lines, rank = 1) => ({ lines, rank, side: -1, a: 0, dx: 0, dy: 0, w: Math.max(...lines.map(wide)), h: lines.length * LINE });
  const boxAt = (t, x0, x1, y, side) => {              // sides from 8 on are the same as before, but further away, and from 16 on once more. From 24 on: right and left, a little higher or lower
    if (side > 23) { const q = boxAt(t, x0, x1, y, side % 2); q.y += side < 26 ? 7 : -7; return q; } const [p, q] = SIDES[side % 8], away = side >> 3, g = (t.gap || 13) * (1 + away), slant = p && q, x = p > 0 ? x1 + (slant ? g * .5 : g) : p < 0 ? x0 - (slant ? g * .5 : g) - t.w : (x0 + x1 - t.w) / 2;
    const v = (slant ? 5 : 10) + (t.pad || 0) + away * (away > 1 ? 18 : 13); return { x, y: q < 0 ? y - v - t.h : q > 0 ? y + v : y - t.h / 2, w: t.w, h: t.h };
  };
  const over = (p, q, m = 3, less = 0) => Math.max(0, Math.min(p.x + p.w + m, q.x + q.w) - Math.max(p.x - m, q.x)) * Math.max(0, Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) - less);
  const own = (o, x0, x1, y) => { const m = o.seat ? 16 : 4; return Math.abs(o.y + o.h / 2 - y) < 10 && o.x + o.w / 2 > x0 - m && o.x + o.w / 2 < x1 + m; };      // a name should not end next to the mark of another one
  const distance = (q, x, y) => Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w), Math.max(q.y - y, 0, y - q.y - LINE)), held = (lines, m = 0) => lines.every(q => [[0, 1], [1, 1], [0, LINE - 1], [1, LINE - 1]].every(([e, f]) => rim.holds(q.x + e * q.w, q.y + f, (free ? 5 : 9) + m)));
  // All places for a name with their cost. It has to stay in the cloud, off the marks, and closer to its own mark than to any other.
  const options = ([t, x0, x1, y, home = (x0 + x1) / 2], taken) => ({ t, home, y, list: (t.roam ? ROAM : STAY).flatMap(side => (t.slide && (side === 2 || side === 3) ? SHIFT : [0]).map(shift => {      // right above or below its mark it can also be a little further to the left or right
    const q = boxAt(t, x0, x1, y, side); q.x += shift; const at = d => linesOf(t, q.x + d, q.y, side, t.full); let lines = at(0), v = Math.abs(shift) * .5, beside = 0;
    if (side < 24 && !SIDES[side % 8][0] && !held(lines, 2)) for (let d = 6; d < q.w / 2; d += 6) { const m = [d, -d].find(d => held(at(d), 2)); if (m) { lines = at(m); q.x += m; break; } }
    const far = (x, y) => Math.min(...lines.map(l => distance(l, x, y))), near = far(Math.max(x0, Math.min(x1, q.x + q.w / 2)), y); if (!held(lines, 2)) v += 6000;
    for (const o of taken) { const mine = own(o, x0, x1, y); for (const l of lines) v += over(l, o, t.stay ? 5 : 3) * (mine && o.heavy ? .2 : o.weight || (!t.rank && o.heavy) || 1); if (!mine) { const d = far(o.x + o.w / 2, o.y + o.h / 2) - near; if (d < 7) beside += (7 - Math.max(d, t.rank ? -5 : -20)) * (t.stay ? 8 : t.rank ? 5 : 12); } }
    return { side, lines, v, x: q.x, y: q.y, cost: v + beside + [0, 60, 130, 5][side >> 3] + near + side % 8 * 4 - (t.side === side ? 26 : 0) + (t.like !== undefined && t.like !== side ? 30 : 0) };
  })) });
  // Gives every name the best place that is left, from the most to the least important. A name that fits nowhere is left out unless it has rank 0.
  const arrange = (list, most = 1e13) => {
    let bill = 0; const boxes = [], less = layer.names ? 0 : 3;
    for (const { t, home, y, list: places } of list) {
      if (bill > most) return bill;                     // already worse than the best one
      let best = null, cost = 1e9, clash = 0; for (const q of places) { if (q.cost >= cost) continue; let v = 0; for (const o of boxes) for (const l of q.lines) v += over(l, o, 9, less) * 1.5; if (q.cost + v < cost) { cost = q.cost + v; best = q; clash = q.v + v; } }
      if (clash > 46 && t.rank) { bill += 3000; t.next = null; continue; }
      bill += cost; boxes.push(...best.lines); t.next = { side: best.side, dx: best.x - home, dy: best.y - y };
    }
    return bill;
  };
  const orders = list => list.length < 2 ? [list] : list.flatMap((q, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map(rest => [q, ...rest]));
  const arrangeAll = (list, taken) => { const all = list.map(q => options(q, taken)); let low = 1e12, best = null; for (const o of orders(all.slice(0, 4))) { const bill = arrange([...o, ...all.slice(4)], low); if (bill < low) { low = bill; best = all.map(q => q.t.next); } } all.forEach((q, i) => { q.t.next = best[i]; }); return low; };
  const cut = (t, lines) => { if (t.lines === lines) return; t.lines = lines; t.w = Math.max(...lines.map(wide)); t.h = lines.length * LINE; };
  const settleNames = list => list.forEach(([t]) => { const q = t.next; t.fits = !!q; if (q) { if (t.side !== q.side && t.side >= 0) t.a = 0; t.side = q.side; t.dx = q.dx; t.dy = q.dy; } });
  // If there is not enough room, the name of the visitor's city goes first, and then those of the sites. That is often so on phones. brief: the lines without them.
  let level = 0; const fitAll = (list, taken, calm) => {
    const bill = k => { list.forEach(([t]) => { if (t.brief) cut(t, k > (t.stay ? 0 : 1) ? t.brief : t.all); }); return arrangeAll(list, taken) + [0, 24, 60][k] * (free ? 1 : 8) + (k === level ? 0 : 16); };
    if (!list.some(([t]) => t.brief)) level = 0; else if (calm) { const bills = [0, 1, 2].map(bill); level = bills.indexOf(Math.min(...bills)); if (level === 2) return; } bill(level);
  };
  const small = t => !t ? [] : (W < 700 ? t.split(/, (?!D\.C)/) : [t]).map(text => ({ text }));                         // the lines under a name, shorter ones on narrow screens
  let words = [];                                      // boxes of the text next to the cloud
  const readWords = view => { const f = canvas.getBoundingClientRect(); words = [...$$('h1,.lead,.who,.key,.say,.now,.reach,.of,.by,img', view), ...$$('.notes>*')].filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return { x: (r.left - f.left) / Z, y: (r.top - f.top) / Z, w: r.width / Z, h: r.height / Z + (e.localName === 'h1' ? 6 : 0) }; }).filter(r => r.w && r.y < H && r.y + r.h > 10); };

  // A cloud region on the map is a small cloud. It is wider when agents are in it: its width for none, one, two and three, and where they sit.
  const CLOUD = 24, ROOM = [CLOUD, 33, 43, 49], SEATS = [[], [[-1, .6]], [[-9.8, 3.6], [9.4, 3.1]], [[-2.7, -4.2], [-14.2, 6.9], [12.5, 5.8]]];
  const disc = (x, y, r, ink) => { c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const drawMark = m => {
    if (m.a < .02) return; c.globalAlpha = m.a; const x = m.x + (m.ox || 0), y = m.y + (m.oy || 0), r = m.r || 3.7; 
    if (m.cloud) { const w = m.w || CLOUD; icon(c, x, y, w + 6); c.fillStyle = BODY; c.fill(); icon(c, x, y, w); c.strokeStyle = WHITE; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); if (m.zone && w < CLOUD + 3) { c.lineWidth = 1.2; c.beginPath(); c.arc(x - .1, y + 1.5, 2.4, 0, 7); c.stroke(); } }
    else { disc(x, y, r + 2.2, BODY); if (m.ring) { c.strokeStyle = WHITE; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } else disc(x, y, r, WHITE); }
    c.globalAlpha = 1;
  };
  // Where the lines of a name begin: towards its mark, also when a line is empty at the moment.
  const linesOf = (t, x, y, side = t.side, all = t.lines) => {
    const [p, q] = SIDES[side > 23 ? side % 2 : Math.max(0, side) % 8], lines = all.filter(l => !l.parts || l.parts.length); y += (t.lines.length - lines.length) * LINE * (1 - q) / 2;
    return lines.map((l, i) => { const w = wide(l); return { l, w, x: x + (p < 0 ? t.w - w : p ? 0 : (t.w - w) / 2), y: y + i * LINE, h: LINE }; });
  };
  // The dots under a name are left out, so it can be read.
  const blank = (x, y, w, h, a = 1) => {
    const left = west(), up = north(), i0 = Math.ceil((x - 3 - left) / step - .5), i1 = Math.floor((x + w + 3 - left) / step - .5), j0 = Math.ceil((y - 1 - up) / step - .5), j1 = Math.floor((y + h + 1 - up) / step - .5);
    c.globalAlpha = a; c.fillStyle = BODY; c.fillRect(left + i0 * step, up + j0 * step, (i1 - i0 + 1) * step, (j1 - j0 + 1) * step); c.globalAlpha = 1;
  };
  const clear = (t, x, y, a) => { for (const q of linesOf(t, x, y)) blank(q.x, q.y, q.w, LINE, a); };
  const write = (t, x, y, a) => {
    if (a < .02) return; c.globalAlpha = a; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (const q of linesOf(t, x, y)) { let u = q.x; c.font = font(q.l); for (const [text, ink] of q.l.parts || [[q.l.text, q.l.ink || SOFT]]) { c.fillStyle = ink; c.fillText(text, u, q.y + 12.8); u += span(q.l, text + '  '); } }
    c.globalAlpha = 1;
  };

  // ---------- the three agents and the white dot ----------
  const agents = INK.map((ink, k) => ({ k, ink: `rgb(${ink})`, on: globe(0, 40), place: null, trip: null, wait: 0, x: 0, y: 0, ox: 0, oy: 0, ping: 0, name: null }));
  const user = { on: globe(0, 40), x: 0, y: 0, a: 0, to: 0, name: null };
  const BIG = 1.45, TRIO = [[0, -12], [-11, 7], [11, 7]], AROUND = [[0, -17], [-15, 10], [15, 10]];             // the agents around the white dot, on the tabs and on the map
  let away = true, layer = null, marks = [], gone = [], big = 0, halo = 0;                                       // big: how much larger the agents are at a large cloud, halo: the ring around them there
  const send = (a, place, wait = 0, flat = false) => { a.place = place; a.wx = a.wy = undefined; a.trip = { from: a.on, to: place.on, t: 0, time: Math.min(1.5, .4 + km(a.on, place.on) / 6000), wait, flat }; };      // flat: straight over the map, and not along the shortest way over the globe, which can lead past the north pole
  const along = (t, v) => { if (!t.flat) return between(t.from, t.to, v); const [a, b, p, q] = [lonOf(t.from), lonOf(t.to), latOf(t.from), latOf(t.to)], d = (b - a + 540) % 360 - 180; return globe(a + d * v, p + (q - p) * v); };
  const seat = (a, place) => { a.place = place; a.on = place.on; a.trip = null; a.ox = place.ox || 0; a.oy = place.oy || 0; };
  const at = a => { const f = canvas.getBoundingClientRect(); return { x: f.left + (a.x + a.ox) * Z, y: f.top + (a.y + a.oy) * Z, r: Z * (1 + (BIG - 1) * big) }; };   // on the screen, for the way from tab to tab

  // ---------- layers ----------
  const layers = {};

  // Home. The large cloud, and as the fifth situation what is behind it: the cloud regions and edge zones of the placement study.
  // There the visitor uses three apps, and each app has an agent. An agent takes the cheapest site that is close enough for its app, or the closest one if none is.
  const APPS = [['Game', 3], ['API', 25], ['Backup', 100]], PRICE = { Oregon: 10, 'N. Virginia': 10.5, Montreal: 11, London: 11.5, Frankfurt: 12, Seoul: 12.3, Sydney: 12.5, Tokyo: 13 };   // how long each can wait in ms. Made-up prices, edge zones cost 20
  const inMs = d => d < 1 ? 'under 1\u00a0ms' : (d < 9.95 ? d.toFixed(1) : Math.round(d)) + '\u00a0ms';
  layers.home = view => {
    const air = Site.cloud.large(c, agents), self = {}, cases = $$('.stops button'), HOLD = { day: 8, rush: 9, fail: 8, breach: 9, map: 13 }; let key = 'day', rest = 0, hold = HOLD.day, held = false, ready = false;
    const room = () => air.size(place(), W < 700);
    const ground = sites(view), above = {
      air, over: air.holds, put: (x, y) => { if (!air.hit(x, y)) return; rest = 0; hold = 10; if (Site.still()) { air.rest(); refresh(); } else stirUp(); }, names: () => [], settle: () => { ready = true; const had = agents.every(a => a.path !== undefined); room(); if (!had || Site.still()) air.seat(); if (Site.still()) air.rest(); }, tick: dt => { air.tick(dt, away); return true; }
    };
    const { put } = ground; ground.put = (x, y) => { rest = 0; put(x, y); };
    const status = $$('.stops [role=status]')[0], report = () => { if (status) status.textContent = key === 'map' ? ground.report() : air.report(); };
    const enter = (to, long) => {
      const old = key; key = to; rest = 0; hold = HOLD[to] + (long ? 5 : 0); cases.forEach(e => { if (e.dataset.case === key) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); }); view.classList.toggle('mapped', key === 'map'); cases[0].closest('.row').classList.toggle('mapped', key === 'map');
      const now1 = key === 'map' ? ground : above; if (self.is !== now1) { for (const k in self) delete self[k]; Object.assign(self, now1, common, { is: now1 }); readWords(view); if (ready) turn(now1 === ground); } if (now1 === above) air.set(key);
      if (!ready) return; if (Site.still()) { if (now1 === above) air.rest(); refresh(); } else stirUp();
    };
    // From the servers to the map and back. The dots that were servers become the land.
    const turn = map => {
      gone = []; user.to = map ? 1 : 0; user.name = null; show1(null); wake.clear();
      if (map) { chart(); marks = ground.sites; ground.begin(Site.still()); shine(); now.set(aim); } else { goal = cam; marks = []; agents.forEach(a => { a.x += a.ox; a.y += a.oy; a.ox = a.oy = a.vx = a.vy = 0; a.trip = null; a.path = null; }); room(); if (Site.still()) air.seat(); }
      if (Site.still()) { open = map ? 1 : 0; opening = null; } else opening = { to: map ? 1 : 0, dots: scatter(air.dots), box: air.box, air };
    };
    const common = {
      end: () => { listen.forEach(f => f()); open = 1; opening = null; agents.forEach(a => { a.x += a.ox; a.y += a.oy; a.ox = a.oy = 0; if (!a.place) a.on = placeAt(a.x, a.y); a.path = undefined; }); }, state: () => ({ key, open, cloud: air.state(), box: air.box, ...ground.state() }),
      each: dt => { if (drag || manual > 0) rest = 0; else if (!held && !away && !opening && (rest += dt) > hold) { const all = cases.map(e => e.dataset.case); enter(all[(all.indexOf(key) + 1) % all.length]); } }
    };
    const listen = [], hear = (el, type, f) => { el.addEventListener(type, f); listen.push(() => el.removeEventListener(type, f)); };
    cases.forEach(e => hear(e, 'click', () => { enter(e.dataset.case, true); if (Site.still()) report(); else { const k = key; setTimeout(() => { if (k === key) report(); }, 3600); } }));
    const box = main.querySelector('.stops'); hear(box, 'pointerenter', e => { held = e.pointerType !== 'touch'; }); hear(box, 'pointerleave', () => { held = false; });
    open = 0; opening = null; marks = []; agents.forEach(a => { a.trip = null; a.place = null; a.path = undefined; }); enter('day'); return self;
  };

  // The map part of the home page.
  const sites = view => {
    const all = JSON.parse(view.querySelector('script').textContent), has = (text, region) => all.some(q => q[0] === text && !!q[3] === region);
    const list = all.filter(q => q[3] || !has(q[0], true)).map(([text, lon, lat, region]) => ({ text, cloud: !!region, zone: has(text, false), on: globe(lon, lat), ring: !region, r: 3.7, a: 0, to: 1, ox: 0, oy: 0, price: region ? PRICE[text] : 20 }));
    const you = visitor(), city = you ? you.city : 'Arlington', home = globe(...(you ? you.at : [-77.09, 38.88])), wait = (q, p = user.on) => km(q.on, p) / 100;           // light in fiber covers 200 km in a millisecond, so there and back takes km / 100
    const pick = (k, p) => { const near = list.map(q => [q, wait(q, p)]).sort((a, b) => a[1] - b[1]), fit = near.filter(q => q[1] <= APPS[k][1]); return fit.length ? fit.reduce((a, b) => b[0].price < a[0].price ? b : a)[0] : near[0][0]; };
    const light = { on: home, power: 1, reach: 1500 }; let set = null, clock = -.6, asks = [], fresh = true;
    const plan = settle => APPS.forEach(([, most], k) => {
      const a = agents[k], old = a.place, q = pick(k, user.on); if (settle) return seat(a, q); if (old === q) return;
      if (old) { const d = wait(old), e = wait(q); if (d <= most * 1.08 ? old.price <= q.price : e > most && d < e * 1.08 + .4) return; }          // no jumping back and forth between two sites that are about as good
      send(a, q, .05 + k * .1, !old);
    });
    const names = () => {                               // one name for the visitor and one for every site an agent is at. The first time they wait for each other, to find the best places together
      if (fresh && (opening || agents.some(a => a.trip || !a.place))) return []; fresh = false;
      const out = [], put = (o, lines, brief, x0, x1, y, pad = 0) => { let t = o.name; const id = lines.map(l => l.parts ? l.parts.map(q => q[0]).join(' ') : l.text).join('|'); if (!t || t.id !== id) { t = o.name = Object.assign(name(lines, 0), { id, all: lines, brief, roam: true, slide: free, stay: o === user, a: t ? t.a * .4 : 0, side: t ? t.side : -1 }); } t.pad = pad; out.push([t, x0, x1, y]); };
      const [size, less] = free ? [13, 12.5] : [14, 13]; const me = { text: you ? 'You' : 'User', ink: WHITE, bold: true, size }; put(user, [me, ...(set ? [] : [{ text: 'near ' + city, size: less }])], [me], user.x, user.x, user.y);
      for (const a of agents) {
        const group = agents.filter(q => !q.trip && q.place === a.place); if (a.trip || !a.place || group[0] !== a) continue; const xx = group.map(g => g.x + g.ox), yy = group.map(g => g.y + g.oy);
        const q = a.place, half = q.cloud && rim.holds(q.x + q.ox, q.y + q.oy, 14) ? ROOM[group.length] / 2 - 5 : 0, x0 = half ? q.x + q.ox - half : Math.min(...xx), x1 = half ? q.x + q.ox + half : Math.max(...xx), y0 = half ? q.y + q.oy : (Math.min(...yy) + Math.max(...yy)) / 2;
        const line = { parts: group.map(g => [APPS[g.k][0], g.ink]), bold: true, size }, ms = inMs(wait(q)); put(a, [line, { text: `${q.text}, ${ms}`, size: less }], [line, { text: ms, size: less }], x0, x1, y0, half ? half * .62 : (Math.max(...yy) - Math.min(...yy)) / 2);
      }
      return out;
    };
    // Sites make room for the white dot, and what is at one site for what is at the next. Agents at the same site stand together.
    const spread = f => {
      const calm = agents.filter(a => !a.trip); list.forEach(q => { locate(q); q.tx = q.ty = 0; q.crowd = calm.filter(a => a.place === q); q.size = q.cloud ? ROOM[q.crowd.length] / 2 - 1 : [4, 6.5, 13, 13][q.crowd.length]; });
      const near = list, apart = (p, q, min, share) => { const x = q.x + q.tx - p.x - (p.tx || 0), y = q.y + q.ty - p.y - (p.ty || 0), d = Math.hypot(x, y), m = min - d; if (m <= 0) return; const u = d > .6 ? x / d : -1, v = d > .6 ? y / d : 0; q.tx += u * m * share; q.ty += v * m * share; if (share < 1) { p.tx -= u * m * (1 - share); p.ty -= v * m * (1 - share); } };
      for (let t = 0; t < 14; t++) { for (let i = 0; i < near.length; i++) for (let j = 0; j < i; j++) apart(near[j], near[i], near[i].size + near[j].size + 3, near[i].crowd.length > near[j].crowd.length ? .15 : near[i].crowd.length < near[j].crowd.length ? .85 : .5); near.forEach(q => { apart(user, q, q.size + 9, 1); if (rim.holds(q.x, q.y, 3)) { const [x, y] = rim.keep(q.x + q.tx, q.y + q.ty, q.size + 3); q.tx = x - q.x; q.ty = y - q.y; } }); }
      list.forEach(q => { q.ox += (q.tx - q.ox) * f; q.oy += (q.ty - q.oy) * f; });
      for (const a of agents) {
        if (!a.place) continue; const same = a.trip ? [a] : a.place.crowd, i = same.indexOf(a), [u, v] = a.place.cloud ? SEATS[same.length][i] : same.length === 3 ? TRIO[i].map(v => v * .64) : [same.length === 2 ? i * 13 - 6.5 : 0, 0];
        a.ox += ((a.place.ox || 0) + u - a.ox) * f; a.oy += ((a.place.oy || 0) + v - a.oy) * f;
      }
    };
    // The cloud shows the white dot and the three sites, if there is room for all of them.
    let last1 = ''; const aim1 = () => { const p = set || home; return sight([p, ...agents.map((a, k) => (a.place || pick(k, p)).on)], free ? [lonOf(p), miller(latOf(p)) + 8] : ATLANTIC, free ? [38, 15] : [44, 32]); }, look = () => { const id = [set, ...agents.map(a => a.place.on)].join(); if (id !== last1) { last1 = id; goal = aim1(); } };
    return {
      names, user: true, sites: list, aim: aim1, settle: () => { agents.forEach(locate); locate(user); spread(1); }, state: () => ({ set: !!set }),
      begin: settle => { set = null; asks = []; fresh = true; clock = -.6; user.on = home; light.on = home; lamps = [light]; last1 = ''; agents.forEach(a => { a.place = null; }); goal = cam = aim1(); agents.forEach(a => { a.on = placeAt(a.x, a.y, 89); a.ox = a.oy = 0; a.trip = null; a.path = undefined; }); plan(settle); list.forEach(q => { q.ox = q.oy = 0; }); },
      report: () => agents.map((a, k) => `${APPS[k][0]}: ${a.place.text}, ${inMs(wait(a.place))}`).join('. ') + '.',
      tick: dt => {
        if (set) { const f = 1 - Math.exp(-dt * 7), p = user.on.map((v, i) => v + (set[i] - v) * f), l = Math.hypot(...p); user.on = p.map(v => v / l); }
        light.on = user.on; shine(); plan(); locate(user); agents.forEach(locate); spread(1 - Math.exp(-dt * 10));
        // A request runs to each agent and back as fast as light in fiber, slowed down about 60 times. Whoever is closer answers sooner.
        if (!away && !opening) clock += dt; if (clock > 0 && !asks.length && agents.every(a => !a.trip)) { asks = agents.map(a => ({ a, from: user.on, to: a.place.on, d: km(user.on, a.place.on), t: 0 })); clock = -1.1; }
        for (const q of asks) { const old = q.t; q.t += dt * 3400; if (old < q.d && q.t >= q.d) q.a.ping = 1; } asks = asks.filter(q => q.t < q.d * 2); look(); return true;
      },
      under: () => { for (const q of asks) { if (q.d < 60) continue; const back = q.t > q.d, p = locate({ on: between(q.from, q.to, Math.min(1, back ? 2 - q.t / q.d : q.t / q.d)) }); disc(p.x, p.y, 4.2, BODY); disc(p.x, p.y, 2.5, back ? q.a.ink : WHITE); } },
      over: (x, y) => rim.holds(x, y, 4), put: (x, y) => { if (!rim.holds(x, y, 4)) return; set = placeAt(x, y); if (Site.still()) { user.on = set; light.on = set; plan(true); refresh(); } else stirUp(); },
      hit: (x, y) => { let best = null, d = 12; for (const q of list) { const e = Math.hypot(q.x + q.ox - x, q.y + q.oy - y); if (e < d && q.to > .5 && !agents.some(a => a.place === q)) { d = e; best = q; } } return best; }, about: q => `${q.text}, ${q.cloud ? 'cloud region' : 'edge zone'}, ${inMs(wait(q))}`
    };
  };

  // ---------- from the servers to the map ----------
  // open: 0 is the cloud with the servers, 1 the map. On the way every dot of the land flies between its place on the map and a server. Left stays left and north stays up.
  let open = 1, opening = null;
  const scatter = ({ X: px, Y: py, m }) => {
    const all = []; land1((i, x, y) => all.push({ i, x, y })); all.sort((p, q) => p.x - q.x || p.y - q.y); const servers = [...Array(m).keys()].sort((i, j) => px[i] - px[j] || py[i] - py[j]), k = all.length; let a = 0;
    while (a < m) { let z = a; while (z < m && px[servers[z]] === px[servers[a]]) z++; const part = all.slice(Math.round(a * k / m), Math.round(z * k / m)).sort((p, q) => p.y - q.y); part.forEach((p, q) => { const j = servers[a + Math.min(z - a - 1, Math.floor(q * (z - a) / part.length))]; p.x0 = px[j]; p.y0 = py[j]; }); a = z; }
    return all;
  };
  const unfold = air => {
    const t = open, { dots, box } = opening, to = rim.box, e = ease(Math.min(1, t * 1.2)), mix = (p, q) => p + (q - p) * e, w = mix(box.w, to.w), x0 = mix(box.x + box.w / 2, to.x + to.w / 2), y0 = mix(box.y + box.h / 2, to.y + to.h / 2), early = Math.max(0, 1 - t * 4), lists = SHADES.map(() => []);
    icon(c, x0, y0, w); c.fillStyle = BODY; c.fill(); if (early) { air.servers(early); air.guard(early); air.weather(early); }
    c.save(); icon(c, x0, y0, w); c.clip(); for (const q of dots) { const v = ease(Math.max(0, Math.min(1, t * 1.35 - .35 * Math.min(1, Math.hypot(q.x - x0, q.y - y0) / w * 1.6)))); lists[Math.min(LEVELS - 1, now[q.i] * LEVELS | 0)].push(q.x0 + (q.x - q.x0) * v, q.y0 + (q.y - q.y0) * v); }
    lists.forEach((l, q) => { if (!l.length) return; const r = step * SHADES[q][1] * 1.77; c.fillStyle = SHADES[q][0]; for (let i = 0; i < l.length; i += 2) c.fillRect(l[i] - r / 2, l[i + 1] - r / 2, r, r); }); c.restore();
    icon(c, x0, y0, w); c.strokeStyle = WHITE; c.lineWidth = to.line; c.lineJoin = 'round'; c.stroke(); if (early) air.words(early);
  };

  // Research. All sites of the placement study. The agents replay placements: three services start in a cloud region and move to one of its edge zones, one after the other.
  layers.sites = view => {
    const all = JSON.parse(view.querySelector('script').textContent), spots = new Map();
    for (const [text, lon, lat, region, parent] of all) { if (!spots.has(text)) spots.set(text, { text, on: globe(lon, lat), a: 0, to: 1, r: 3.7 }); const q = spots.get(text); if (region) q.region = true; else { q.zone = true; q.parent = parent; } }
    marks = [...spots.values()]; const plain = q => { q.name = name([{ text: q.text, ink: WHITE }], 1); q.name.gap = q.cloud ? 18 : 13; q.name.pad = q.cloud ? 2 : 0; if (LIKE[q.text] !== undefined) q.name.like = LIKE[q.text]; };
    marks.forEach(q => { q.cloud = !!q.region; q.ring = !q.cloud; plain(q); });
    const dist = ([p, q]) => Math.hypot(X(lonOf(p.on)) - X(lonOf(q.on)), Y(latOf(p.on)) - Y(latOf(q.on)));
    const pairs = ['Los Angeles', 'Atlanta', 'Berlin', 'Perth'].map(t => spots.get(t)).map(q => [spots.get(q.parent), q]).filter(p => dist(p) > 20), WORK = ['Gateway', 'Sessions', 'Login'];
    lamps = marks.map(q => ({ on: q.on, power: 0, reach: 430 })); let turn = 0, moved = 0, clock = 0, pair = null;
    const label = () => pair.forEach((q, i) => { q.name.lines[0].parts = agents.filter((a, k) => (k < moved) === !!i).map(a => [WORK[a.k], a.ink]); });
    const pose = settle => agents.forEach((a, k) => {
      const q = pair[+(k < moved)], same = agents.filter((_, j) => j < moved === k < moved), i = same.indexOf(a), [x, y] = q.cloud ? SEATS[same.length][i] : same.length === 3 ? TRIO[i].map(v => v * .64) : [same.length === 2 ? i * 13 - 6.5 : 0, 0];
      const place = { ...q, of: q, sx: x, sy: y, ox: (q.ox || 0) + x, oy: (q.oy || 0) + y }; if (settle) { seat(a, place); return; } if (!a.place || a.place.of !== q) send(a, place, a.k * .05); else { a.place = place; }
    });
    const begin = settle => {
      const old = pair && pair[1]; if (pair) pair.forEach(plain); pair = pairs[turn % pairs.length]; swing = old && !settle ? Math.sign(turned(lonOf(pair[0].on) - lonOf(old.on))) : 0; moved = 0; clock = 0; const [p, q] = pair;
      const tight = W < 385, line = text => name([{ parts: WORK.map(w => [w, WHITE]), bold: true, size: tight ? 13 : 14 }, { text, size: tight ? 12.5 : 13 }], 0); p.name = line(p.text); q.name = line(`${q.text}, ${inMs(km(p.on, q.on) / 100)}${tight ? '' : ' away'}`);
      for (const t of [p, q]) { t.name.gap = t.cloud ? 30 : 17; t.name.pad = t.cloud ? 9 : 5; t.name.full = t.name.lines.map(l => ({ ...l })); t.name.roam = t.name.slide = true; if (LIKE[t.text] !== undefined) t.name.like = LIKE[t.text]; }
      lamps.forEach((l, i) => { l.power = pair.includes(marks[i]) ? 1 : .5; }); shine(); label(); pose(settle); goal = aim1();
    };
    const aim1 = () => { const [p, q] = pair.map(q => q.on), half = [lonOf(between(p, q, .5)), (miller(latOf(p)) + miller(latOf(q))) / 2 + 8]; return sight([p, q], free || Math.abs(turned(half[0] - ATLANTIC[0])) > 90 ? half : ATLANTIC, free ? [26, 26] : [34, 34]); };      // the two sites in the middle on narrow screens, and when they are on the other side of the world
    begin(true);
    // The two sites that are in use are larger than the others. They make room for each other, and the marks next to them for both.
    const loosen = () => {
      const [p, q] = pair, big = t => t.cloud ? [26.5, 18.5] : [14.5, 14.5], push = (o, t, room, share) => {      // o: stays or moves back by the rest of the share
        const x = t.x + t.ox - o.x - o.ox || .1, y = t.y + t.oy - o.y - o.oy, d = Math.hypot(x / room[0], y / room[1]); if (d >= 1) return; const m = 1 / d - 1; t.ox += x * m * share; t.oy += y * m * share; o.ox -= x * m * (1 - share); o.oy -= y * m * (1 - share);
      };
      marks.forEach(t => { t.ox = t.oy = 0; }); const [a, b] = [big(p), big(q)]; push(p, q, [a[0] + b[0], a[1] + b[1]], .5);
      for (const c1 of marks) if (c1.cloud) for (const t of marks) if (!t.cloud) push(c1, t, [22, 18], .8);
      for (let i = 0; i < 6; i++) for (const t of marks) if (t !== p && t !== q) { const w = t.cloud ? 13 : 6; push(p, t, [a[0] + w, a[1] + w], 1); push(q, t, [b[0] + w, b[1] + w], 1); }
      marks.forEach(t => { t.tx = t.ox; t.ty = t.oy; }); agents.forEach(a => { if (a.place && a.place.of) { a.place.ox = a.place.of.ox + a.place.sx; a.place.oy = a.place.of.oy + a.place.sy; } });
    };
    return {
      loosen, aim: aim1, still: marks, first: () => pair, state: () => ({ from: pair[0].text, to: pair[1].text, moved, marks: marks.map(q => [q.text, q.x + q.ox, q.y + q.oy, !!q.cloud]) }),
      tick: dt => {
        const f = 1 - Math.exp(-dt * 9); for (const q of marks) { q.ox += (q.tx - q.ox) * f; q.oy += (q.ty - q.oy) * f; }
        for (const a of agents) { const { of, sx, sy } = a.place; a.place.ox = of.ox + sx; a.place.oy = of.oy + sy; if (!a.trip) { a.ox += (a.place.ox - a.ox) * f; a.oy += (a.place.oy - a.oy) * f; } }
        const there = manual > 0 || Math.abs(turned(goal[0] - cam[0])) + Math.abs(goal[1] - cam[1]) < 2; if (!away && there && (clock += dt) > (moved === 3 ? 2.6 : moved ? 1.7 : 1.9)) {      // the first service moves when the map has arrived
          clock = 0; if (moved < 3) { moved++; pose(); label(); } else { turn++; begin(); const old = marks.map(q => [q.ox, q.oy]); settleLayer(); marks.forEach((q, i) => { [q.ox, q.oy] = old[i]; }); } stirUp(); }
        return true;
      }
    };
  };
  const HOMEWARD = [-24, 54], LIKE = { Oregon: 1, Seattle: 1, 'Los Angeles': 1, Denver: 3, Chicago: 2, Atlanta: 1, 'N. Virginia': 5, 'New York': 0, Toronto: 6, Montreal: 0, London: 1, Berlin: 0, Frankfurt: 5, Seoul: 1, Tokyo: 0, Perth: 1, Sydney: 0 };

  // Projects. Two sketches in one large cloud, see projects.js. They take turns, and the two names below the cloud choose one.
  layers.projects = view => {
    const air = Site.projects(c, agents), cases = $$('.duo button[data-case]'), texts = $$('[data-for]', view), status = $$('.duo [role=status]')[0], names1 = cases.map(e => e.dataset.case), HOLD = { weavian: 20.5, cosmic: 21.5 }; let key = '', rest = 0, held = false, ready = false;
    const show2 = () => { if (!ready) return; if (Site.still()) { air.rest(); refresh(); } else stirUp(); }, listen = [], hear = (el, type, f) => { el.addEventListener(type, f); listen.push(() => el.removeEventListener(type, f)); };
    const report = () => { const k = key; if (Site.still()) status.textContent = air.report(); else setTimeout(() => { if (k === key && status.isConnected) status.textContent = air.report(); }, 1600); };
    const enter = (to, long) => { key = to; rest = long ? -12 : 0; cases.forEach(e => { if (e.dataset.case === key) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); }); texts.forEach(e => e.classList.toggle('on', e.dataset.for === key)); air.set(key); show2(); };
    const chosen = () => { const to = location.hash.slice(1); return names1.includes(to) ? to : ''; };
    cases.forEach(e => hear(e, 'click', () => { enter(e.dataset.case, true); report(); })); $$('[data-do]', view).forEach(e => hear(e, 'click', () => { rest = Math.min(rest, 8); air.press(e.dataset.do); show2(); report(); })); hear(window, 'hashchange', () => { if (chosen()) enter(chosen(), true); });
    const box = cases[0].closest('ol'); hear(box, 'pointerenter', e => { held = e.pointerType !== 'touch'; }); hear(box, 'pointerleave', () => { held = false; }); enter(chosen() || names1[0], !!chosen());
    return {
      air, names: () => [], state: () => air.state(), point: (x, y) => x !== null && air.over(x, y), put: (x, y) => { if (!air.hit(x, y)) return; rest = Math.min(rest, 8); show2(); },
      settle: () => { ready = true; const had = agents.every(a => a.path !== undefined); air.size(place(), W < 700); if (!had || Site.still()) air.seat(); if (Site.still()) air.rest(); },
      tick: dt => { air.tick(dt, away); return true; }, each: dt => { if (!held && !away && !air.quiet && (rest += dt) > HOLD[key]) enter(names1[(names1.indexOf(key) + 1) % names1.length]); },
      end: () => { listen.forEach(f => f()); agents.forEach(a => { a.path = undefined; }); }
    };
  };

  // The page of a paper. Its animation is in the large cloud, see papers.js.
  layers.paper = view => {
    const air = Site.papers.sheet(c, agents, view.dataset.film);
    return {
      air, names: () => [], state: () => air.state(), tick: dt => { air.tick(dt, away); return true; }, end: () => { agents.forEach(a => { a.path = undefined; }); },
      settle: () => { const had = agents.every(a => a.path !== undefined); air.size(place(), W < 700); if (!had || Site.still()) air.seat(); if (Site.still()) air.rest(); }
    };
  };

  // Papers and Service. Every entry of the list is a dot in the large cloud.
  // Papers: the title of the paper under the pointer comes up in the cloud, and the agents show one after the other. Small clouds have no room for a title, so it is below the cloud there.
  // A click on a paper with an animation (see papers.js) opens a note next to the cloud, or below it on narrow screens, and a line ties it to the dot. Service: they light up one year after the other.
  const card = document.createElement('a'); card.className = 'card'; card.href = '/publications/'; card.tabIndex = -1; stage.append(card);
  const wide1 = matchMedia('(min-width:1180px)');                              // the text is next to the cloud, as in site.css
  layers.papers = layers.service = layers.empty = view => {
    const fetch = view.dataset.fetch !== undefined, years = $$('[data-year]'), groups = fetch ? years.map(e => ({ text: e.dataset.year })).reverse() : (view.dataset.groups || '').split(',').filter(Boolean).map(q => { const [text, short] = q.split(':'); return { text, short: short || text }; });
    const items = $$('[data-name]').map(e => { const y = years.indexOf(e.closest('[data-year]')); return { e, text: e.dataset.name, sub: e.dataset.sub, won: e.dataset.won, title: e.dataset.title, line: e.dataset.line, film: !!Site.papers && Site.papers.has(e.id), ring: e.dataset.ring !== undefined, rank: +(e.dataset.rank || 99), year: y, group: fetch ? years.length - 1 - y : +e.dataset.group }; }).sort((p, q) => p.rank - q.rank);
    let shown = null, pointed = null, year = 0, rest = 0, held = false, below = false, note = null;
    const tell = q => { shown = q; if (q) { card.href = '#' + q.e.id; card.innerHTML = '<b></b> <span></span><em></em>'; card.children[0].textContent = q.text; card.children[1].textContent = q.sub; card.children[2].textContent = q.title; } card.classList.toggle('on', !!q); };
    const air = Site.cloud.shelf(c, agents, items, groups, { fetch, title: view.dataset.title, under: view.dataset.under, tell: q => { if (!pointed) tell(q); } });
    const show2 = () => { if (Site.still()) { air.now(); draw(0); } else stirUp(); };
    const set = (y, now) => { year = y; rest = 0; years.forEach((e, i) => e.classList.toggle('on', i === y)); air.light(q => q.year === y, now); if (now) refresh(); else stirUp(); };
    const point = q => { if (q === pointed) return; pointed = q; air.point(q); if (below) tell(q || air.told()); show2(); }, listen = [], hear = (el, type, f) => { el.addEventListener(type, f); listen.push(() => el.removeEventListener(type, f)); };
    if (!fetch) years.forEach((e, i) => { hear(e, 'pointerenter', ev => { if (ev.pointerType === 'touch') return; held = true; set(i, Site.still()); }); hear(e, 'pointerleave', () => { held = false; }); }); else { hear(card, 'pointerenter', () => { held = true; if (shown) air.point(shown); }); hear(card, 'pointerleave', () => { held = false; air.point(null); }); }
    const jump1 = q => { const id = q.e.id; if (location.hash === '#' + id) q.e.scrollIntoView({ behavior: Site.still() ? 'instant' : 'smooth', block: 'center' }); else location.hash = id; };

    // ---------- the note ----------
    const make = (tag, name, text) => { const e = document.createElement(tag); if (name) e.className = name; if (text) e.textContent = text; return e; };
    const shut = now => {
      if (!note) return; const { e, film, button } = note; note = null; film.stop(); if (button) button.setAttribute('aria-expanded', 'false'); else { air.loose(now || Site.still()); delete view.dataset.room; view.style.removeProperty('--push'); }
      if (now || Site.still()) e.remove(); else { e.classList.add('going'); setTimeout(() => e.remove(), 170); } show2();
    };
    // Next to the cloud there is room for the note under the text. If it is short, first the words at the foot go, and then the text.
    const put = () => {
      const { e, q } = note, f = canvas.getBoundingClientRect(), v = view.getBoundingClientRect(), high = e.offsetHeight, find = sel => $$(sel, view)[0].getBoundingClientRect(), cloud = air.box; let y, to;
      if (wide1.matches) {
        const from = find('.lead').bottom + 18, free = find('.say').top - 22 - high, last = f.bottom - 12 - high, room = free >= from ? 0 : last >= from ? 1 : 2; view.dataset.room = room; view.style.removeProperty('--push');
        y = room === 2 ? Math.max(find('h1').bottom + 14, last) : room ? Math.max(from, last - 26) : free; to = { x: (v.left + e.offsetLeft + e.offsetWidth - f.left) / Z, y0: (y - f.top) / Z + 16, y1: (y + high - f.top) / Z - 16 };
      } else { y = f.top + (cloud.y + cloud.h + (free ? 31 : 42)) * Z; delete view.dataset.room; view.style.setProperty('--push', Math.max(0, y + high + 26 - f.bottom) + 'px'); to = { y: (y - f.top) / Z }; }
      e.style.top = y - v.top + 'px'; const [p, r] = air.link(q, to); e.style.setProperty('--x', f.left + p * Z - v.left - e.offsetLeft + 'px'); e.style.setProperty('--y', f.top + r * Z - y + 'px'); e.style.setProperty('--late', Math.max(0, air.lead - .05) + 's');
    };
    // button: it was opened in the list, and is there below the paper.
    const open1 = (q, button) => {
      const same = note && note.q === q && !!note.button === !!button, old = note; if (old) shut(!same); if (same) return;
      const e = make('section', 'paper'), film = make('canvas'), line = make('p', 'tells', q.line); film.setAttribute('aria-hidden', 'true'); e.setAttribute('aria-label', q.text); if (Site.still()) e.classList.add('still');
      if (!button) {
        const head = make('p', 'of'), name = make('p', 'whole', q.title), close = make('button', 'shut'), links = $$('.links', q.e)[0].cloneNode(true), entry = make('a', '', 'In the list'); entry.href = '#' + q.e.id; links.querySelectorAll('button').forEach(b => b.remove()); links.append(entry);
        head.append(make('b', '', q.text), ' ', make('span', '', q.sub)); close.type = 'button'; close.setAttribute('aria-label', 'Close'); close.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1 11 11M11 1 1 11"/></svg>'; close.addEventListener('click', () => shut()); entry.addEventListener('click', () => shut(true));
        e.append(close, head, name, film, line, links); view.append(e); if (old && !old.button && !Site.still()) e.classList.add('swap');
      } else { e.classList.add('inline'); e.append(film, line); button.parentNode.after(e); button.setAttribute('aria-expanded', 'true'); }
      note = { q, e, button, film: Site.papers.film(film, q.e.id) }; if (button) return; put(); air.take(q, true); if (Site.still()) { air.rest(); } show2();
      if (!wide1.matches) { const r = e.getBoundingClientRect(), far = Math.min(r.bottom - innerHeight + 14, r.top - 78); if (far > 0) scrollBy({ top: far, behavior: Site.still() ? 'instant' : 'smooth' }); }
    };
    if (fetch) {
      items.forEach(q => { if (!q.film) return; const b = make('button', 'play', 'Animation'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Animation, ' + q.text); $$('.links', q.e)[0].append(' ', b); hear(b, 'click', () => open1(q, b)); });
      hear(document, 'keydown', e => { if (e.key !== 'Escape' || !note) return; const { button } = note; shut(); if (button) button.focus(); });
    }

    if (!fetch && years.length) set(0, true);
    return {
      air, names: () => [], state: () => ({ ...air.state(), year, card: below && shown && shown.text, note: note && { text: note.q.text, inline: !!note.button, t: note.film.now } }),
      settle: () => {
        const had = agents.every(a => a.path !== undefined), room = place(), was = below; below = fetch && getComputedStyle(stage).getPropertyValue('--card').trim() === '1'; if (was && !below) tell(null);
        // The cloud leaves the column of the text free, so that the note can be there.
        if (fetch && wide1.matches) { const f = canvas.getBoundingClientRect(), [p, q] = ['.lead', '.key'].map(sel => $$(sel, view)[0].getBoundingClientRect()); room.texts = [...room.texts, { x: (p.left - f.left) / Z, y: (p.bottom - f.top) / Z, w: Math.max(330, Math.min(470 * Z, innerWidth * .27)) / Z, h: (q.bottom - p.bottom) / Z }]; }
        air.size(room, W < 700, below); if (!had || Site.still()) air.seat(); if (Site.still()) air.rest(); const q = air.card; if (q) { card.style.left = q.x * Z + 'px'; card.style.top = q.y * Z + 'px'; } if (note && !note.button) put();
      },
      tick: dt => { air.tick(dt, away); return true; }, each: dt => { if (!fetch && years.length > 1 && !away && !held && (rest += dt) > 6.5) set((year + 1) % years.length); },
      point: (x, y) => { const q = x === null ? null : air.find(x, y); if (fetch) point(q); return !!q && fetch; },
      // A white dot opens its note, and a ring goes to the list. With a finger a ring shows its title first.
      press: (x, y, touch) => {
        const q = air.find(x, y); if (!fetch) return; if (!q) { shut(); if (touch) point(null); return; } if (q.film) { if (touch) point(null); return open1(q); } if (!touch || (pointed === q && !below)) return jump1(q);
        shut(); if (Site.still() || !below) point(q); else { air.take(q, false, true); tell(q); stirUp(); }                                // the title is there at once, and an agent brings the dot
      },
      // The list was filtered.
      update: () => { if (!fetch) return; const left = items.filter(q => !q.e.closest('[hidden]')), all = left.length === items.length, topic = $$('.topics [aria-pressed=true] b')[0]; if (note && !left.includes(note.q)) shut(); air.rename(all ? view.dataset.title : left.length + (left.length === 1 ? ' paper' : ' papers'), all ? view.dataset.under : topic ? 'on ' + topic.textContent.toLowerCase() : 'found'); air.light(q => left.includes(q), Site.still()); if (Site.still()) { air.rest(); draw(0); } else stirUp(); },
      end: () => { shut(true); listen.forEach(f => f()); air.end(); card.classList.remove('on'); }
    };
  };

  // About. A part of the map in a large cloud. The white dot goes once more through the places of study and work, and the agents stay around it.
  layers.life = view => {
    const stops = $$('.life button').map(e => ({ e, on: spotOf(e.dataset.at), name: Object.assign(name([{ text: e.dataset.name, ink: WHITE, bold: true, size: 14 }, ...small(e.dataset.sub)], 0), { roam: true, stay: true }), ring: true, r: 3.7, a: 0, to: 1, ox: 0, oy: 0 }));
    let stop = stops.length - 1, leg = null, rest = 0, hold = 4.5, held = false, ready = false; user.on = stops[stop].on; user.name = null; marks = stops;
    lamps = stops.map(q => ({ on: q.on, power: .8, reach: 620 })); agents.forEach(a => { a.trip = null; a.place = stops[stop]; });
    const mark = () => stops.forEach((q, i) => { if (i === stop && !leg) q.e.setAttribute('aria-current', 'true'); else q.e.removeAttribute('aria-current'); });
    const visit = (i, long) => { const from = user.on; stop = i; rest = 0; hold = long ? 9 : i === stops.length - 1 ? 8 : 2.6; if (Site.still()) { user.on = stops[i].on; if (ready) refresh(); } else { leg = { from, to: stops[i].on, t: 0, time: Math.min(2.4, .8 + km(from, stops[i].on) / 4600) }; stirUp(); } mark(); };
    const spread = f => stops.forEach(q => { locate(q); const x = q.x - user.x, y = q.y - user.y, d = Math.hypot(x, y), m = Math.max(0, 33 - d), here = d < 2; q.near = d < 24; q.ox += ((here ? 0 : x / d * m) - q.ox) * f; q.oy += ((here ? 0 : y / d * m) - q.oy) * f; q.name.gap = here ? 27 : 13; });
    const listen = [], hear = (el, type, f) => { el.addEventListener(type, f); listen.push(() => el.removeEventListener(type, f)); };
    stops.forEach((q, i) => hear(q.e, 'click', () => visit(i, true)));
    const box = main.querySelector('.life ol'); hear(box, 'pointerenter', e => { held = e.pointerType !== 'touch'; }); hear(box, 'pointerleave', () => { held = false; }); mark();
    return {
      user: true, gather: true, aim: () => sight(stops.map(q => q.on), HOMEWARD, free ? [16, 16] : [40, 40]), settle: () => { ready = true; locate(user); spread(1); }, state: () => ({ stop, moving: !!leg }),
      names: () => stops.filter((q, i) => W >= 700 || i === stop).map(q => [q.name, q.x + q.ox, q.x + q.ox, q.y + q.oy]),                 // small clouds have room for one name
      tick: dt => {
        if (leg) { leg.t += dt / leg.time; user.on = between(leg.from, leg.to, soft(Math.min(1, leg.t))); if (leg.t >= 1) { leg = null; mark(); } } else if (!held && !away && (rest += dt) > hold) visit((stop + 1) % stops.length);
        locate(user); spread(1 - Math.exp(-dt * 10)); if (leg && !away) agents.forEach((a, k) => trace(a, user.x + AROUND[k][0], user.y + AROUND[k][1])); else if (!away) agents.forEach(a => { a.wx = a.wy = undefined; });
        return true;
      },
      end: () => listen.forEach(f => f())
    };
  };

  // Lines up everything that stands still on this layer: where to look, marks and names.
  const settleLayer = () => {
    if (!layer || !W || !layer.aim) return; goal = layer.aim(); const keep = cam, look = () => { cam = goal; marks.forEach(locate); agents.forEach(locate); locate(user); if (layer.loosen) layer.loosen(); }; look();
    if (!layer.names) {
      let list, taken; const px = q => q.x + (q.ox || 0), py = q => q.y + (q.oy || 0), first = layer.first ? layer.first() : [], spot = (x, y, r, seat) => { if (rim.holds(x, y, -r)) taken.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r, heavy: 5, seat }); };
      const gather = () => {
        list = []; taken = []; marks.forEach(q => spot(px(q), py(q), first.includes(q) ? q.cloud ? 20 : 13 : q.cloud ? 11 : 6)); agents.forEach(a => { const p = locate({ on: a.place.on }); spot(p.x + (a.place.ox || 0), p.y + (a.place.oy || 0), 8, true); });
        const firsts = []; marks.forEach(q => { if (!q.name) return; q.name.next = null; if (rim.holds(px(q), py(q), q.cloud ? 15 : 8)) (first.includes(q) ? firsts : list).push([q.name, px(q), px(q), py(q)]); }); list.unshift(...firsts); return firsts.length;
      };
      // Narrow screens: move the view a little if the names of the first two find more room there.
      let fixed = gather(); if (free && first.length) { let low = 1e12, best = goal; const [lon, up] = goal; for (const j of [0, -6, 6, -12, 12, 18]) for (const i of [0, -9, 9, -18, 18, -27, 27]) { goal = [turned(lon + i), up + j]; look(); fixed = gather(); const all = list.slice(0, fixed).map(q => options(q, taken)), bill = (first.length - fixed) * 1e5 + Math.min(...orders(all).map(o => arrange(o))) + Math.hypot(i, j) * 6; if (bill < low) { low = bill; best = goal; } } goal = best; look(); fixed = gather(); }
      // Try a few orders and keep the one in which the most names find room.
      const all = list.map(q => options(q, taken)); let best = [], low = 1e12, order = all, seed = 7; const dice = k => (seed = (seed * 16807) % 2147483647) % k, mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = dice(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
      for (let t = 0; t < 200; t++) { const bill = arrange(order, low); if (bill < low) { low = bill; best = order.map(q => [q.t, q.t.next]); } order = [...mix(all.slice(0, fixed)), ...mix(all.slice(fixed))]; }
      best.forEach(([t, next]) => { t.next = next; }); settleNames(marks.filter(q => q.name).map(q => [q.name]));
    }
    cam = keep; marks.forEach(locate); agents.forEach(locate); locate(user);
  };

  // ---------- frame by frame ----------
  let drag = null, slid = 0, glide = 0, manual = 0, swing = 0;             // swing: which way around the world the map turns, 1 is east, -1 is west and 0 the shorter one
  const near = (v, to, f) => Math.abs(to - v) < .004 ? to : v + (to - v) * f;
  const tick = dt => {
    let busy = layer.tick ? layer.tick(dt) : false; if (layer.each) layer.each(dt);
    if (opening) { open = Math.max(0, Math.min(1, open + (opening.to ? dt : -dt) / 1.25)); if (open === opening.to) opening = null; busy = true; }
    for (const a of agents) {
      if (a.trip) {
        busy = true; if (a.trip.wait > 0) { a.trip.wait -= dt; } else { a.trip.t = Math.min(1, a.trip.t + dt / a.trip.time); a.on = along(a.trip, ease(a.trip.t)); locate(a); const g = Math.min(1, a.trip.t * 1.2) ** 2; a.ox += ((a.place.ox || 0) - a.ox) * g; a.oy += ((a.place.oy || 0) - a.oy) * g; if (!away) trace(a, a.x + a.ox, a.y + a.oy); if (a.trip.t >= 1) a.trip = null; }
      }
      a.ping = Math.max(0, a.ping - dt * 2.2);
    }
    if (!layer.air && !opening) {                                                 // the cloud moves over the world to where something happens, or where it is dragged to on narrow screens
      if (manual > 0) manual -= dt; if (drag) glide = 0; else if (Math.abs(glide) > .5) { cam = [turned(cam[0] - glide * dt), cam[1]]; glide *= Math.exp(-dt * 3.4); busy = true; }
      else if (!(manual > 0)) { let p = turned(goal[0] - cam[0]); if (p * swing < 0 && Math.abs(p) > 120) p += 360 * swing; const q = goal[1] - cam[1], f = 1 - Math.exp(-dt * 2.6); if (Math.abs(p) + Math.abs(q) > .05) { cam = [turned(cam[0] + p * f), cam[1] + q * f]; busy = true; } }
    }
    const f = 1 - Math.exp(-dt * 5.5), air = layer.air ? 1 : 0; let change = 0; if (big !== air || halo !== air) { big = near(big, air, 1 - Math.exp(-dt * 7)); halo = away ? 0 : near(halo, air, 1 - Math.exp(-dt * 7)); busy = true; }
    for (let i = 0; i < n; i++) { const d = aim[i] - now[i]; if (d > .003 || d < -.003) { now[i] += d * f; change++; } }
    if (change) { busy = true; }
    for (const [id, q] of wake) { q.v -= dt * 1.7; if (q.v <= .04) wake.delete(id); } if (wake.size) busy = true;
    const g = 1 - Math.exp(-dt * 9);
    for (const q of marks) { if (q.a !== q.to) busy = true; q.a = near(q.a, q.to, g); if (q.cloud) { const w = roomy(q); if ((q.w || CLOUD) !== w) busy = true; q.w = near(q.w || CLOUD, w, g); } } for (const q of gone) q.a = near(q.a, 0, g); gone = gone.filter(q => q.a > .02); if (gone.length) busy = true;
    if (user.a !== user.to) { user.a = near(user.a, user.to, g); busy = true; }
    return busy;
  };
  const roomy = q => ROOM[agents.filter(a => !a.trip && a.place && (a.place === q || a.place.of === q)).length];
  const jump = () => { opening = null; marks.forEach(q => { if (q.cloud) q.w = roomy(q); }); if (layer.settle) layer.settle(); now.set(aim); marks.forEach(q => { q.a = q.to; }); gone = []; user.a = user.to; agents.forEach(a => { if (a.trip) { a.on = a.trip.to; a.trip = null; } if (!layer.settle) { a.ox = a.place && a.place.ox || 0; a.oy = a.place && a.place.oy || 0; } a.ping = 0; }); wake.clear(); if (!(manual > 0)) cam = goal; away = false; big = halo = layer.air ? 1 : 0; };

  const colored = () => {
    if (!away) for (const a of agents) {
      const f = 1 + (BIG - 1) * big, x = a.x + a.ox, y = a.y + a.oy; if (halo > .02) { c.globalAlpha = halo; disc(x, y, 14, BACK); c.strokeStyle = a.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 12.6 + 2 * a.ping, 0, 7); c.stroke(); c.globalAlpha = 1; }
      disc(x, y, 5.6 * f + 2.6, layer.air ? BACK : BODY); disc(x, y, (5.6 + 1.9 * a.ping) * f, a.ink);
    }
  };
  const trails = () => { if (!wake.size) return; const up = north(), lists = INK.map(() => [[], [], [], []]); for (const [id, q] of wake) lists[q.k][Math.min(3, q.v * 4 | 0)].push(X((id % cols + .5) / cols * 360 - 180), ((id / cols | 0) + .5) * step + up); lists.forEach((m, k) => m.forEach((l, q) => { if (!l.length) return; const v = (q + .7) / 4, r = step * (.2 + .2 * v); c.fillStyle = `rgba(${INK[k]},${v})`; c.beginPath(); for (let i = 0; i < l.length; i += 2) { c.moveTo(l[i] + r, l[i + 1]); c.arc(l[i], l[i + 1], r, 0, 7); } c.fill(); })); };
  // The site of an agent, or its way there, can be outside of what the cloud shows. The agent stays at the edge then.
  const hold = () => { if (layer.gather) agents.forEach((a, k) => { a.x = user.x + AROUND[k][0]; a.y = user.y + AROUND[k][1]; a.ox = a.oy = 0; }); else agents.forEach(a => { const x = a.x + a.ox, y = a.y + a.oy, [p, q] = rim.keep(x, y, 11); a.x += p - x; a.y += q - y; }); };
  let lined = '';                                      // where everything was when the names were lined up
  const draw = dt => {
    if (!layer || !W) return false; let busy = dt ? tick(dt) : false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(D, 0, 0, D, 0, 0);
    if (opening) { if (!layer.air) { agents.forEach(locate); locate(user); hold(); } unfold(opening.air); trails(); colored(); return true; }
    if (layer.air) { layer.air.draw(1); colored(); return busy; }
    rim.body(); c.save(); rim.clip(); paint(); c.setTransform(1, 0, 0, 1, 0, 0); lay(); c.setTransform(D, 0, 0, D, 0, 0); trails(); [...marks, ...gone].forEach(locate); agents.forEach(locate); locate(user); hold();
    const list = [], quick = dt ? 1 - Math.exp(-dt * 9) : 1, there = (x, y, r = 5) => rim.holds(x, y, r);
    if (layer.names) {                                  // names that move with the white dot and the agents
      const taken = [...marks.map(q => { const w = q.cloud ? roomy(q) / 2 : 6, h = q.cloud ? w * .68 : 6; return { x: q.x + (q.ox || 0) - w, y: q.y + (q.oy || 0) - h, w: 2 * w, h: 2 * h, weight: 6 }; }), { x: user.x - 9, y: user.y - 9, w: 18, h: 18, weight: 6 }, ...agents.map(a => ({ x: a.x + a.ox - 8, y: a.y + a.oy - 8, w: 16, h: 16, weight: a.trip ? .5 : 5 }))].filter(q => there(q.x + q.w / 2, q.y + q.h / 2, -8));
      const all = layer.names(), seen1 = all.filter(q => there((q[1] + q[2]) / 2, q[3])); const calm = !agents.some(a => a.trip) && !drag && Math.abs(turned(goal[0] - cam[0])) + Math.abs(goal[1] - cam[1]) < 2, id = [calm, ...seen1.map(q => q[0].id), ...[...seen1.flatMap(q => q.slice(1)), ...taken.flatMap(q => [q.x, q.y])].map(Math.round)].join(); if (id !== lined) { lined = id; fitAll(seen1, taken, calm); settleNames(seen1); } for (const q of all) { const [t, x0, x1, y] = q; list.push([t, (x0 + x1) / 2 + t.dx, y + t.dy, (away && !t.stay) || !t.fits || !seen1.includes(q) ? 0 : 1]); }
    } else for (const q of marks) if (q.name && (q.name.fits || q.name.a > .02)) { const t = q.name, x = q.x + (q.ox || 0), y = q.y + (q.oy || 0); list.push([t, x + t.dx, y + t.dy, t.fits && there(x, y) && held(linesOf(t, x + t.dx, y + t.dy)) ? 1 : 0]); }
    for (const [t, , , to] of list) { if (t.a !== to) busy = true; t.a = near(t.a, to, quick); }
    if (layer.under) layer.under(); for (const [t, x, y] of list) if (t.a > .02) clear(t, x, y, t.a);
    gone.forEach(drawMark); marks.forEach(drawMark);
    if (user.a > .02) { c.globalAlpha = user.a; disc(user.x, user.y, 8.4, BODY); disc(user.x, user.y, 6, WHITE); c.globalAlpha = 1; }
    for (const [t, x, y] of list) write(t, x, y, t.a);
    c.restore(); rim.edge(); colored(); return busy;
  };

  const loop = Site.loop(stage, draw), stirUp = () => loop.want();
  const refresh = () => { if (!layer || !W) return; if (Site.still()) { jump(); draw(0); draw(0); } else { shine(); stirUp(); } };

  // ---------- from page to page ----------
  // Every page has the large cloud, so it stays where it is when another tab is chosen, and the dots in it move to their places in the new picture.
  // In the meantime the agents fetch the small cloud of the open tab, carry it to the new tab and come back.
  const strip = document.querySelector('.strip'), skies = [0, 1].map(() => { const e = document.createElement('canvas'); e.className = 'sky'; e.setAttribute('aria-hidden', 'true'); return e; }), [g, k] = skies.map(e => e.getContext('2d'));      // two canvases over the page, g for the large cloud and k for the agents
  const crew = (() => {
    let raf = 0, last = 0, team = null, full = null, phase = '', from = null, to = null, clock = 0, time = 0, ready = false, turn = 0, home = false, old = null, shift = null, since = 0, veiled = [];
    const LONG = .64, LOW = [[-17, 4], [0, 15], [17, 4]], HIGH = [[0, -17], [-17, 9], [17, 9]], small = () => innerWidth < 700;                // on phones the tabs are too close to the edge for an agent above the cloud
    const middle = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * .9, line: 1.6 }; };
    const round = (p, i, w = 0) => { const [x, y] = (small() ? LOW : HIGH)[i], q = Math.cos(w), r = Math.sin(w); return { x: p.x + x * q - y * r, y: p.y + x * r + y * q }; };
    const show1 = on => stage.classList.toggle('gone', !on), clip = v => Math.max(0, Math.min(1, v)), mix = (p, q, v) => p + (q - p) * v;

    // The picture as single dots on the screen: lists of [x, y] by color and size, and the outline of the cloud.
    const grind = () => {
      const f = canvas.getBoundingClientRect(), lists = new Map(); if (!layer || !W || f.bottom < 40 || f.top > innerHeight) return null;
      const put = (ink, r, x, y, ring = false) => { const id = ink + r + ring; if (!lists.has(id)) lists.set(id, { ink, r: r * Z, ring, at: [] }); lists.get(id).at.push(f.left + x * Z, f.top + y * Z); };
      if (layer.air) { const { X: px, Y: py, m, look } = layer.air.dots; for (let j = 0; j < m; j++) { const [ink, r, ring] = look(j); put(ink, r, px[j], py[j], ring); } }
      else land1((i, x, y) => { const q = Math.min(LEVELS - 1, aim[i] * LEVELS | 0); put(SHADES[q][0], step * SHADES[q][1], x, y); });
      const b = (layer.air || rim).box; return { lists: [...lists.values()], box: { x: f.left + (b.x + b.w / 2) * Z, y: f.top + (b.y + b.h / 2) * Z, w: b.w * Z, line: b.line * Z } };
    };
    // Dots of one color and size. Small ones are drawn as squares, which is much faster.
    const dots = (ink, r, ring, at) => {
      if (r < 3) { const d = Math.max(.7, r * 1.77); g.fillStyle = ink; for (let i = 0; i < at.length; i += 2) g.fillRect(at[i] - d / 2, at[i + 1] - d / 2, d, d); return; }
      const w = ring ? Math.max(1.5, r * .22) : 0; g.beginPath(); for (let i = 0; i < at.length; i += 2) { g.moveTo(at[i] + r - w / 2, at[i + 1]); g.arc(at[i], at[i + 1], r - w / 2, 0, 7); } if (ring) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } else { g.fillStyle = ink; g.fill(); }
    };
    const paint1 = ({ lists, box: b }) => { g.clearRect(0, 0, innerWidth, innerHeight); icon(g, b.x, b.y, b.w); g.fillStyle = BODY; g.fill(); g.save(); g.clip(); for (const l of lists) dots(l.ink, l.r, l.ring, l.at); g.restore(); icon(g, b.x, b.y, b.w); g.strokeStyle = WHITE; g.lineWidth = b.line; g.lineJoin = 'round'; g.stroke(); };
    // While the new page is loading the dots of the old one start to sway.
    const sway = t => { const far = 3 * Z * clip(t * 2.4); return { ...old, lists: old.lists.map(l => ({ ...l, at: l.at.map((v, i) => v + far * (i % 2 ? Math.cos(t * 5 + l.at[i - 1] * .021) : Math.sin(t * 6 + l.at[i + 1] * .024))) })) }; };
    // What becomes of every dot of the picture a in the picture b. Left stays left and up stays up. If there is nothing to start from, the cloud grows where it is.
    const rgba = ink => { const p = ink[0] === '#' ? [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)) : ink.match(/[\d.]+/g).map(Number); return p.length < 4 ? [...p, 1] : p; };
    const pair = (a, b) => {
      const groups = new Map(), flat = p => p.lists.flatMap((l, n) => Array.from({ length: l.at.length / 2 }, (_, i) => ({ x: l.at[2 * i], y: l.at[2 * i + 1], l, n }))), all = flat(b);
      const add = (id, l, m, r0, r1, x0, y0, x1, y1) => { if (!groups.has(id)) groups.set(id, { ink0: rgba(l.ink), ink1: rgba(m.ink), rings: [l.ring, m.ring], r0, r1, at: [] }); groups.get(id).at.push(x0, y0, x1, y1, .3 * Math.min(1, Math.hypot(x1 - b.box.x, y1 - b.box.y) / b.box.w * 1.8)); };
      if (!a) { const z = .55, { x, y, w } = b.box, y1 = y + w * .12; for (const p of all) add(p.n, p.l, p.l, p.l.r * z, p.l.r, x + (p.x - x) * z, y1 + (p.y - y) * z, p.x, p.y); return { groups: [...groups.values()], a: { ...b.box, y: y1, w: w * z }, b: b.box, fresh: true }; }
      const PARTS = 30, was = flat(a), part = (l, s) => l.slice(Math.round(s * l.length / PARTS), Math.round((s + 1) * l.length / PARTS)).sort((p, q) => p.y - q.y); was.sort((p, q) => p.x - q.x); all.sort((p, q) => p.x - q.x);
      for (let s = 0; s < PARTS; s++) {                  // several dots can become one, and one can become several
        const u = part(was, s), v = part(all, s), m = Math.max(u.length, v.length); if (!u.length || !v.length) continue; let i0 = -1, j0 = -1;
        for (let t = 0; t < m; t++) { const i = Math.floor(t * u.length / m), j = Math.floor(t * v.length / m), p = u[i], n = v[j], r0 = i === i0 ? 0 : p.l.r, r1 = j === j0 ? 0 : n.l.r; i0 = i; j0 = j; add(`${p.n} ${n.n} ${!r0} ${!r1}`, p.l, n.l, r0, r1, p.x, p.y, n.x, n.y); }
      }
      return { groups: [...groups.values()], a: a.box, b: b.box };
    };
    // The picture on its way from a to b, with t from 0 to 1.
    const halfway = t => {
      const { groups, a, b } = shift, e = ease(clip(t * 1.15)), f = clip(t * 1.6 - .3), box = {}; for (const q of ['x', 'y', 'line']) box[q] = mix(a[q], b[q], e); box.w = a.w * (b.w / a.w) ** e;
      return { box, lists: groups.map(g => { const at = new Array(g.at.length / 5 * 2); for (let i = 0, j = 0; i < g.at.length; i += 5, j += 2) { const v = ease(clip(t * 1.3 - g.at[i + 4])); at[j] = mix(g.at[i], g.at[i + 2], v); at[j + 1] = mix(g.at[i + 1], g.at[i + 3], v); } return { ink: `rgba(${g.ink0.map((v, i) => i < 3 ? Math.round(mix(v, g.ink1[i], f)) : mix(v, g.ink1[i], f))})`, r: mix(g.r0, g.r1, ease(clip(t * 1.1))), ring: g.rings[+(t > .45)], at }; }).filter(l => l.r > .25) };
    };

    // Texts and pictures of the new page that the cloud still covers on its way come as soon as it has passed.
    const covers = (b, r) => { const u = b.w / 94, x = b.x - b.w / 2, y = b.y - 31 * u; for (let i = 0; i < 45; i++) if (Site.cloud.inside((r.left + r.width * (i % 9) / 8 - x) / u, (r.top + r.height * (i / 9 | 0) / 4 - y) / u, -8 / u)) return true; return false; };
    const veil = () => { veiled = shift && !shift.fresh ? $$('.view>:not(.sr,.card,.paper,script),.notes>*,.stops ol').map(e => ({ e, r: e.getBoundingClientRect() })).filter(q => q.r.width && covers(shift.a, q.r) && !covers(shift.b, q.r)) : []; veiled.forEach(q => q.e.classList.add('held')); };
    const unveil = b => { veiled = veiled.filter(q => (b && covers(b, q.r)) || q.e.classList.remove('held')); };

    const fade = v => { skies[0].style.opacity = v; };
    const start = () => { if (!skies[0].isConnected) document.body.append(...skies); const d = Math.min(2, devicePixelRatio || 1); skies.forEach((e, i) => { e.width = innerWidth * d; e.height = innerHeight * d; [g, k][i].setTransform(d, 0, 0, d, 0, 0); }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const legs = () => { phase = 'come'; clock = 0; time = .26; team.forEach(a => { a.x0 = a.x; a.y0 = Math.max(-30, Math.min(innerHeight + 30, a.y)); a.r0 = a.r || Z; }); };
    const frame = t => { raf = 0; const dt = Math.max(0, Math.min(.04, (t - last) / 1000)); last = t; try { move(dt); } catch (e) { console.error(e); end(); } if (team && !raf) raf = requestAnimationFrame(frame); };
    const move = dt => {
      clock += dt; since += dt; k.clearRect(0, 0, innerWidth, innerHeight); let swell = 1;
      if (shift) {
        const t = since / LONG; if (t < 1) { const p = halfway(t); fade(shift.fresh ? clip(t * 2.6) : 1); paint1(p); if (veiled.length) unveil(p.box); } else { if (!shift.there) { shift.there = true; paint1(halfway(1)); show1(true); unveil(); } const v = 1 - clip((since - LONG) / .2); fade(v); if (!v) shift = null; }      // at the end the real picture shows through
      } else if (old) { fade(1); paint1(sway(since)); }
      if (phase === 'come') {
        const q = middle(from), t = clip(clock / time); full = q; swell = 1 + .5 * t;
        team.forEach((a, i) => { const e = ease(clip((clock - i * .02) / time)), p = round(q, i); a.x = a.x0 + (p.x - a.x0) * e; a.y = a.y0 + (p.y - a.y0) * e; a.r = a.r0 + (1 - a.r0) * e; }); if (clock > time + .02) { phase = 'carry'; clock = 0; from.classList.remove('full'); const p = middle(from), r = middle(to); time = .13 + Math.hypot(p.x - r.x, p.y - r.y) / 5200; }
      } else if (phase === 'carry') { const p = middle(from), q = middle(to), e = soft(clip(clock / time)); swell = 1.5; full = { x: p.x + (q.x - p.x) * e, y: p.y + (q.y - p.y) * e, w: p.w }; team.forEach((a, i) => { Object.assign(a, round(full, i)); a.r = 1; }); if (clock >= time) { phase = 'wait'; turn = 0; strip.classList.remove('carried'); } }
      if (phase === 'wait') { const q = middle(to); full = q; swell = 1.5; if (ready) { phase = 'go'; clock = 0; team.forEach((a, i) => { a.x0 = a.x; a.y0 = a.y; a.r0 = a.r || 1; agents[i].wx = agents[i].wy = undefined; }); } else { turn += dt * 5; team.forEach((a, i) => { Object.assign(a, round(q, i, small() ? 0 : turn)); a.r = 1; }); } }
      if (phase === 'stay' && ready) { phase = 'go'; clock = 0; team.forEach((a, i) => { a.x0 = a.x; a.y0 = a.y; a.r0 = a.r || 1; agents[i].wx = agents[i].wy = undefined; }); }
      if (phase === 'go') {
        let done = !shift; const f = canvas.getBoundingClientRect(), q = middle(to); full = q; swell = 1 + .5 * (1 - clip(clock / .4));
        team.forEach((a, i) => { const g = agents[i], q1 = at(g), d = Math.hypot(q1.x - a.x0, q1.y - a.y0), t = clip((clock - i * .06) / (.36 + Math.min(.36, d / 2900))), e = ease(t), bow = Math.sin(Math.PI * e) * Math.min(80, d * .13) * (i - 1); if (t < 1) done = false; a.x = a.x0 + (q1.x - a.x0) * e + bow * (q1.y - a.y0) / (d || 1); a.y = a.y0 + (q1.y - a.y0) * e - bow * (q1.x - a.x0) / (d || 1); a.r = a.r0 + (q1.r - a.r0) * e; if (t > .1 && t < 1 && !layer.air) trace(g, (a.x - f.left) / Z, (a.y - f.top) / Z); });
        if (done) return end();
      }
      // On the way over the page every agent leaves a few dots behind.
      team.forEach((a, i) => { a.tail = (phase === 'come' || phase === 'carry' ? [[a.x, a.y], ...(a.tail || [])] : a.tail || []).slice(0, phase === 'come' || phase === 'carry' ? 9 : -1); a.tail.forEach(([x, y], j) => { if (!j) return; k.globalAlpha = .34 * (1 - j / 9); k.fillStyle = agents[i].ink; k.beginPath(); k.arc(x, y, 5.6 * (a.r || 1) * (1 - j / 11), 0, 7); k.fill(); }); k.globalAlpha = 1; });
      if (!home && (phase !== 'go' || swell > 1)) { icon(k, full.x, full.y, full.w * swell); k.fillStyle = WHITE; k.fill(); }
      team.forEach((a, i) => { k.fillStyle = agents[i].ink; k.beginPath(); k.arc(a.x, a.y, 5.6 * (a.r || 1), 0, 7); k.fill(); });
    };
    const end = () => { cancelAnimationFrame(raf); raf = 0; unveil(); if (from) from.classList.remove('full'); team = full = old = shift = null; phase = ''; strip.classList.remove('carried'); skies.forEach(e => e.remove()); away = false; show1(true); try { draw(.001); } catch (e) { /* the loop reports it */ } stirUp(); };      // drawn in the same moment, so that the agents do not blink
    const spots = () => agents.map(a => ({ ...at(a) })), next1 = () => { const p = grind(); shift = p && pair(old && (since > .02 ? sway(since) : old), p); old = null; since = 0; veil(); if (!p) { fade(0); show1(true); } };
    return {
      get busy() { return !!team; }, get phase() { return phase; }, get box() { return old ? old.box : shift && !shift.there ? halfway(Math.min(1, since / LONG)).box : null; },
      // From one tab to another. If the agents are already on their way they turn to the new tab.
      carry(a, z) {
        ready = false; const first = !team, still = from; if (first) { team = spots(); old = grind(); since = 0; } else if (!old) { old = shift ? halfway(Math.min(1, since / LONG)) : grind(); since = 0; } shift = null; if (still) still.classList.remove('full'); away = true; show1(false);
        home = first && !!a && a === z; if (a && z && a !== z) { from = a; to = z; from.classList.add('full'); strip.classList.add('carried'); legs(); } else { to = z || a; phase = home ? 'stay' : 'wait'; strip.classList.remove('carried'); }
        start();
      },
      // The new page is there.
      spread() { ready = true; if (team) next1(); else { away = false; show1(true); stirUp(); } },
      begin(icon1) { home = false; team = [0, 1, 2].map(i => ({ ...round(middle(icon1), i), r: 1 })); to = icon1; phase = 'wait'; ready = true; away = true; old = null; show1(false); next1(); start(); }, end
    };
  })();

  // ---------- the visitor ----------
  // The home page starts at a guess of where the visitor is, from the time zone of the browser. It stays in the browser.
  // Every zone is its city followed by two digits each for longitude and latitude, in tenths of a degree and base 62.
  const ZONES = 'Africa AbidjanSOFN AccraT0FQ Addis_AbabaZHFy AlgiersTWKS AsmaraZJGz BamakoRkGY BanguiW2FE BanjulQMGh BissauQWGQ BlantyreYgBy BrazzavilleVVDp BujumburaXmDy CairoY4JM CasablancaRoJw CeutaSBKJ ConakryQpG3 DakarQEGt Dar_es_SalaamZNDQ Djiboutia0GO DoualaUbFA El_AaiunQuIu FreetownQuFt GaboroneXDAY HarareY2Be JohannesburgXYAI JubaY8FI KampalaYGEZ KhartoumYHH2 KigaliXtEC KinshasaVVDp LagosTaFY LibrevilleUYEa LomeTEFV LuandaVAD6 LubumbashiXTCd LusakaXbC2 MalaboUSF8 MaputoYIAK MaseruXT9l MbabaneY3AH MogadishuaMEr MonroviaRIFX NairobiYyEJ NdjamenaVSGT NiameyTNGh NouakchottQSHR OuagadougouSnGW Porto-NovoTSFZ Sao_TomeU7EZ TripoliVAJp TunisUgKS WindhoekVnAs|America Adak0XMt Anchorage4rOO AnguillaIrHS AntiguaJ4HG AraguainaLGDM Argentina/Buenos_AiresJc8w Argentina/CatamarcaIQ9v Argentina/CordobaIg9S Argentina/JujuyIVAc Argentina/La_RiojaIG9m Argentina/MendozaHw9D Argentina/Rio_GallegosHs6C Argentina/SaltaIUAW Argentina/San_JuanHz9R Argentina/San_LuisIK99 Argentina/TucumanIWAC Argentina/UshuaiaI15g ArubaHkGX AsuncionJjAR AtikokanEGMO BahiaMpCQ Bahia_BanderasC4Hs BarbadosJQGd BelemLDEI BelizeEoHL Blanc-SablonJpMo Boa_VistaJFEy BogotaH5FG BoiseAILY Cambridge_BayC5Pf Campo_GrandeKEBE CancunF2Hv CaracasIFGD CayenneKbFJ CaymanFuHd ChicagoEuLG ChihuahuaBvJ8 Ciudad_JuarezBrJd Costa_RicaFTG7 CoyhaiqueHP7A CrestonAFMR CuiabaJzC0 CuracaoHuGU DanmarkshavnQ1Qu Dawson6YOr Dawson_Creek9eNW DenverC6Kv DetroitFeLL DominicaJ8Gz EdmontonAjNA EirunepeHlDR El_SalvadorEeGj Fort_Nelson9FO0 FortalezaMpDv Glace_BayJMLy Goose_BayJIN7 Grand_TurkHZHz GrenadaJ4GS GuadeloupeJ7H8 GuatemalaERGs GuayaquilGAEA GuyanaJeFc HalifaxImLi HavanaFkIF HermosilloB8JD Indiana/IndianapolisF8Kw Indiana/KnoxF4LB Indiana/MarengoF7Ki Indiana/PetersburgExKj Indiana/Tell_CityF2Ke Indiana/VevayFJKl Indiana/VincennesEvKl Indiana/WinamacF4L9 Inuvik7TPX IqaluitHzOn JamaicaGeHQ Juneau7MNv Kentucky/LouisvilleFCKh Kentucky/MonticelloFMKS KralendijkI1GU La_PazI2Br LimaGcCa Los_Angeles9yK1 Lower_PrincesIsHR MaceioNHCx ManaguaF7GU ManausJME1 MarigotIrHR MartiniqueJBGs MatamorosDJIg MazatlanBsIG MenomineeEuLn MeridaEaHu Metlakatla7oNP Mexico_CityD2He MiquelonJxM6 MonctonIaLx MonterreyCrIf MontevideoJy8t MontserratJ0HD NassauGYIZ New_YorkH6L5 Nome2MOv NoronhaNoDu North_Dakota/BeulahCcM9 North_Dakota/CenterChM7 North_Dakota/New_SalemCgM4 NuukKhOs OjinagaCCJI PanamaGDFy ParamariboK8FS PhoenixAxJu Port-au-PrinceHNHV Port_of_SpainJ7GE Porto_VelhoIjD6 Puerto_RicoINHV Punta_ArenasHb5w Rankin_InletEBOe RecifeNPDE ReginaCAMe ResoluteDkQZ Rio_BrancoI6Cu SantaremKBE8 SantiagoHd98 Santo_DomingoHlHV Sao_PauloLWAj ScoresbysundPUPt Sitka7DNk St_BarthelemyIuHP St_JohnsKXMC St_KittsIvHJ St_LuciaJCGm St_ThomasIZHU St_VincentJAGe Swift_CurrentBeMd TegucigalpaEyGn ThuleHwQs TijuanaAAJl TorontoGELY TortolaIcHU Vancouver9BMT Whitehorse7FOJ WinnipegDMMZ Yakutat6VO7|Antarctica Caseykr3p Davisfc3S DumontDUrvillepc3l Macquariesg5j MawsondB3c McMurdotu1y PalmerIh44 RotheraI33c SyowaZQ3O TrollTR2u VostokkH1s|Arctic LongyearbyenVcR6|Asia AdenaKGa AlmatyfSLU AmmanYpJg AnadyrvfOy Aqtaub9Lh AqtobecGMd AshgabatcSKe AtyraubPM7 BaghdadaCJu BahrainbCIm Bakub4L2 BangkokjFGk BarnaulgYN8 BeirutYlJz Bishkekf4LR BruneilZFJ ChitalLMu ColombofuFd DamascusYtJv DhakahcIL DilinID8 DubaibxIb Dushanbee8Kk FamagustaYWKB GazaYbJb HebronYhJb Ho_Chi_MinhkFGG Hong_KonglSI7 HovdhoMG IrkutskjrMx JakartakGDW JayapurapjE7 JerusalemYiJe KabuleCK5 KamchatkascN4 KarachidqIX KathmandugnIz KhandygaouOd KolkatahII9 Krasnoyarski0NY Kuala_LumpurjRF2 KuchingkpEm KuwaitamJF MacaulLI6 MagadanrMO8 MakassarmIDh ManilamYGs MuscatcUIK NicosiaYQKC Novokuznetskh5NC NovosibirskgPNO OmskesNO OralbKMm Phnom_PenhjxGO PontianakkfEW PyongyangnKKo QatarbLIb QostanaydIN6 QyzylordadbLk RiyadhaZIU Sakhalinq3M6 SamarkanddoKv SeoulnWKa ShanghaimdJY SingaporejmEj SrednekolymskrpPP TaipeimdIY TashkenteDLB TbilisiaGLF TehranbKKH ThimphuhUIx TokyopZKH TomskgkNd UlaanbaatarkHMF UrumqihALa Ust-Neraq8Ow VientianejaHQ VladivostokoJLU YakutsknxOW YangoniYHE YekaterinburgcoNg YerevanaDL0|Atlantic AzoresOtKb BermudaIaJj CanaryQYJ3 Cape_VerdePFGv FaroeRwOW MadeiraQJJm ReykjavikPWOs South_GeorgiaN95l St_HelenaS7Bx StanleyJi6B|Australia AdelaidepO8t BrisbaneriA5 Broken_Hillpq9M Darwino8CV Euclanp9P Hobartqn7b Lindemanr4BF Lord_Howesh9Q MelbourneqQ8Q Perthli9M SydneyrQ93|Europe AmsterdamTpMy AndorraTHLN AstrakhanamM0 AthensWrKe BelgradeWLLk BerlinVCMz BratislavaVnMI BrusselsTjMi BucharestXFLg BudapestW7MB BusingenURMD ChisinauXgM6 CopenhagenV4NV DublinS2N7 GibraltarSAKL GuernseySdMV HelsinkiX4OE Isle_of_ManSJNG IstanbulXiL8 JerseyShMS KaliningradWLNL Kirovb2Ny KyivXxMe LisbonRZKl LjubljanaVNLw LondonT1Mp LuxembourgU2MW MadridSRL2 MaltaVNKJ MariehamnWGOD MinskXUND MonacoUELZ MoscowZ6NW OsloUmOB ParisTPMP PodgoricaW9LM PragueVMMb RigaWvNi RomeV3LH Samarab8N6 San_MarinoV3Lb SarajevoW0Lb SaratovaSMq SimferopolYXLm SkopjeWULI SofiaWnLP StockholmVwO5 TallinnX2O6 TiraneWELB UlyanovskaqNH VaduzUZM8 VaticanV3LH ViennaVfMI VilniusX7NL VolgogradaCMN WarsawWQMw ZagrebVcLu ZurichUPMA|Indian AntananarivoahBT ChagoseiDL Christmask5Cq CocosifCY Comoroa1Cd KergueleneM6Y MahebzDl MaldivesetFC MauritiuscJBG MayotteaKCS ReunionbzB9|Pacific Apia1LCI AucklandvE8Z Bougainvilles8DW Chatham0Y7Q ChuukrWFi EasterBOA8 EfateuCBf Fakaofo1QD0 FijivoBb FunafutivwD9 GalapagosEaEN Gambier7HAn GuadalcanalssCz GuamqOGh Honolulu3ZHx Kanton1LE4 Kiritimati3fEp KosraetKFN Kwajaleinu1Fz MajuroueFg Marquesas6XD4 Midway0QJ4 NaurutxER Niue1dBS Norfolku89q NoumeatsAv Pago_Pago1VCD PalauojFh Pitcairn83AT PohnpeisYFe Port_MoresbyqmCz Rarotonga3GB6 SaipanqYGy Tahiti4uBh TarawauwEk Tongatapu0mB7 WaketuHd Wallis0cCN', OLD = 'Africa/Asmera=Asmara Africa/Timbuktu=Bamako America/Argentina/ComodRivadavia=Argentina/Catamarca America/Atka=Adak America/Buenos_Aires=Argentina/Buenos_Aires America/Catamarca=Argentina/Catamarca America/Coral_Harbour=Atikokan America/Cordoba=Argentina/Cordoba America/Ensenada=Tijuana America/Fort_Wayne=Indiana/Indianapolis America/Godthab=Nuuk America/Indianapolis=Indiana/Indianapolis America/Jujuy=Argentina/Jujuy America/Knox_IN=Indiana/Knox America/Louisville=Kentucky/Louisville America/Mendoza=Argentina/Mendoza America/Montreal=Toronto America/Nipigon=Toronto America/Pangnirtung=Iqaluit America/Porto_Acre=Rio_Branco America/Rainy_River=Winnipeg America/Rosario=Argentina/Cordoba America/Santa_Isabel=Tijuana America/Shiprock=Denver America/Thunder_Bay=Toronto America/Virgin=St_Thomas America/Yellowknife=Edmonton Antarctica/South_Pole=McMurdo Asia/Ashkhabad=Ashgabat Asia/Calcutta=Kolkata Asia/Choibalsan=Ulaanbaatar Asia/Chongqing=Shanghai Asia/Chungking=Shanghai Asia/Dacca=Dhaka Asia/Harbin=Shanghai Asia/Istanbul=Europe/Istanbul Asia/Kashgar=Urumqi Asia/Katmandu=Kathmandu Asia/Macao=Macau Asia/Rangoon=Yangon Asia/Saigon=Ho_Chi_Minh Asia/Tel_Aviv=Jerusalem Asia/Thimbu=Thimphu Asia/Ujung_Pandang=Makassar Asia/Ulan_Bator=Ulaanbaatar Atlantic/Faeroe=Faroe Atlantic/Jan_Mayen=Europe/Oslo Australia/ACT=Sydney Australia/Canberra=Sydney Australia/Currie=Hobart Australia/LHI=Lord_Howe Australia/NSW=Sydney Australia/North=Darwin Australia/Queensland=Brisbane Australia/South=Adelaide Australia/Tasmania=Hobart Australia/Victoria=Melbourne Australia/West=Perth Australia/Yancowinna=Broken_Hill Europe/Belfast=London Europe/Kiev=Kyiv Europe/Nicosia=Asia/Nicosia Europe/Tiraspol=Chisinau Europe/Uzhgorod=Kyiv Europe/Zaporozhye=Kyiv Pacific/Enderbury=Kanton Pacific/Johnston=Honolulu Pacific/Ponape=Pohnpei Pacific/Samoa=Pago_Pago Pacific/Truk=Chuuk Pacific/Yap=Chuuk';
  const visitor = () => {
    let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return null; }
    const digit = t => { const v = t.charCodeAt(0); return v < 58 ? v - 48 : v < 91 ? v - 55 : v - 61; }, two = t => digit(t[0]) * 62 + digit(t[1]);
    const old = OLD.split(' ').find(l => l.startsWith(zone + '=')); let [area, ...city] = zone.split('/'); city = old ? old.split('=')[1] : city.join('/');
    const group = ZONES.split('|').find(g => g.startsWith(area + ' ')), hit = city && group && group.split(' ').slice(1).find(z => z.slice(0, -4) === city); if (!hit) return null;
    return { city: city.split('/').pop().replace(/_/g, ' '), at: [two(hit.slice(-4, -2)) / 10 - 180, two(hit.slice(-2)) / 10 - 90] };
  };

  // ---------- the pointer ----------
  const tip = document.createElement('p'); tip.className = 'tip'; tip.hidden = true; stage.append(tip);
  const spot = e => { const f = canvas.getBoundingClientRect(); return [(e.clientX - f.left) / Z, (e.clientY - f.top) / Z]; };
  const inside = e => e.target === canvas || !!(e.target.closest && e.target.closest('.view') && !e.target.closest('a'));
  let shown = null;
  const show1 = q => {
    if (q === shown) return; shown = q; tip.hidden = !q; if (!q) return;
    tip.textContent = layer.about(q); const x = (q.x + q.ox) * Z, y = q.y * Z, w = tip.offsetWidth, above = y - tip.offsetHeight - 14; tip.style.left = Math.max(12, Math.min(W * Z - w - 12, x - w / 2)) + 'px'; tip.style.top = (above < 8 ? y + 26 : above) + 'px';
  };
  addEventListener('pointermove', e => {
    if (!layer) return;
    if (drag && e.pointerId === drag.id) { const dx = e.clientX - drag.x; drag.moved += Math.abs(dx); cam = [turned(cam[0] - dx / s), cam[1]]; drag.v = drag.v * .6 + dx / s / Math.max(.004, (e.timeStamp - drag.t) / 1000) * .4; drag.x = e.clientX; drag.t = e.timeStamp; if (Site.still()) draw(0); else stirUp(); return; }
    if (e.pointerType === 'touch') return; const hit = inside(e), [x, y] = spot(e);
    if (layer.point) canvas.style.cursor = layer.point(hit && e.target !== card && !(e.target.closest && e.target.closest('.paper')) ? x : null, y) ? 'pointer' : ''; else if (layer.over) { canvas.style.cursor = hit && layer.over(x, y) ? 'crosshair' : ''; if (layer.hit) show1(hit ? layer.hit(x, y) : null); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { show1(null); if (layer && layer.point) layer.point(null); });
  canvas.addEventListener('pointerdown', e => { if (free && layer && !layer.air) { drag = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0, moved: 0 }; } });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved > 6) { manual = 12; glide = Math.max(-160, Math.min(160, drag.v)); } if (drag.moved > 6) slid = e.timeStamp; drag = null; stirUp(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let hand = ''; addEventListener('pointerdown', e => { hand = e.pointerType; }, { passive: true });      // not every browser says it with the click
  canvas.addEventListener('click', e => {
    if (!layer || e.timeStamp - slid < 80) return; const [x, y] = spot(e);
    if (layer.press) layer.press(x, y, (e.pointerType || hand) === 'touch'); else if (layer.put) { show1(null); layer.put(x, y); }
  });

  // ---------- start ----------
  let known = false;
  const show = v => {
    stage.parentNode.dataset.on = v.dataset.layer; if (!measure(v, true)) return; if (layer && layer.end) layer.end(); show1(null);
    gone.push(...marks); marks = []; user.name = null; agents.forEach(a => { a.path = undefined; }); manual = 0;
    layer = layers[v.dataset.layer](v); canvas.style.cursor = ''; user.to = layer.user ? 1 : 0; shine(); settleLayer(); if (layer.settle) layer.settle(); cam = goal;
    if (!known) { known = true; away = !Site.still() && !document.hidden && scrollY < 200; if (away) crew.begin(strip.querySelector('[aria-current] .puff') || strip.querySelector('.puff')); }
    refresh();
  };
  Site.add('.view', v => { show(v); return () => {}; });
  new ResizeObserver(() => { const first = main.querySelector('.view'); if (!layer) { if (first) show(first); return; } const w = W, h = H, was = free; if (measure(first) && (w !== W || h !== H)) { if (crew.busy) crew.end(); shine(); now.set(aim); settleLayer(); if (layer.settle) layer.settle(); if (!(manual > 0)) cam = goal; draw(0); refresh(); if (free !== was && layer.update) layer.update(); } }).observe(stage);
  document.fonts.ready.then(() => { widths.clear(); const v = main.querySelector('.view'); if (v && layer) { for (const q of [...marks, ...agents, user]) if (q.name) q.name.w = Math.max(...q.name.lines.map(wide)); measure(v, true); shine(); now.set(aim); settleLayer(); if (layer.settle && !opening) layer.settle(); refresh(); } });
  Site.map = { crew, update: () => { if (layer && layer.update) layer.update(); }, say: () => ({ W, H, s, step, cam, goal, away, open, phase: crew.phase, box: layer && (layer.air || rim).box, state: layer && layer.state && layer.state(), agents: agents.map(a => ({ x: a.x + a.ox, y: a.y + a.oy, place: a.place && a.place.text })), user: { x: user.x, y: user.y, a: user.a }, names: (layer && layer.names ? layer.names() : marks.filter(q => q.name).map(q => [q.name, q.x + (q.ox || 0), q.x + (q.ox || 0), q.y + (q.oy || 0)])).map(([t, x0, x1, y]) => ({ lines: linesOf(t, (x0 + x1) / 2 + t.dx, y + t.dy).map(q => ({ x: q.x, y: q.y, w: q.w })), text: t.lines.map(l => l.parts ? l.parts.map(q => q[0]).join(' ') : l.text).filter(Boolean).join(' / '), fits: t.fits, side: t.side })) }) };
})();

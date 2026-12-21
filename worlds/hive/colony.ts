// The colony: every cell, every bee and every flower, and the rules they run on.
// Nothing here draws. main.ts reads this state and paints it.

export const DAY = 100; // seconds in one day of the tree
export const LIGHT = 0.7; // the share of a day the sun is up

// ---- The flowers. Pollen is the colour the plant really gives, which is seldom the petal's. ----
export const FLOWERS = [
  { name: 'phacelia', petal: '#9a86ea', mid: '#5b4bb8', pollen: '#333399', nectar: true },
  { name: 'dandelion', petal: '#f6cf2e', mid: '#e8a80c', pollen: '#ff9933', nectar: true },
  { name: 'white clover', petal: '#f6f1e8', mid: '#e9b9cf', pollen: '#753313', nectar: true },
  { name: 'sunflower', petal: '#f7c21c', mid: '#5a3410', pollen: '#ffcc00', nectar: true },
  { name: 'poppy', petal: '#e2342a', mid: '#1c1418', pollen: '#708090', nectar: false }, // poppies give pollen and no nectar
];
export type Patch = { id: number; x: number; y: number; k: number; born: number; n: number; heads: { x: number; y: number; s: number; r: number }[]; found: boolean };
const CAP = 14; // visits a patch can give before it must refill
const LIFE = 10; // days a patch flowers
export const ROUND = 26; // nearer than this, a forager dances the round dance, which gives no direction

// ---- The comb: a lobe of six-sided cells hanging from the roof of the hollow ----
export const R = 19;
const HW = (R * Math.sqrt(3)) / 2;
export const EN = { x: -108, y: 380 }; // the inside of the entrance hole
export const DOOR = { x: 10, y: 0 }; // the same hole, in the garden
export const EMPTY = 0, EGG = 1, LARVA = 2, PUPA = 3, NECTAR = 4, HONEY = 5, POLLEN = 6;

const MID = 420; // the middle of the comb
export const cx: number[] = [];
export const cy: number[] = [];
const zone: number[] = []; // 0 brood nest, 1 the pollen ring round it, 2 honey
for (let row = 0; row < 40; row++)
  for (let col = 0; col < 26; col++) {
    const x = 20 + col * HW * 2 + (row % 2) * HW;
    const y = 12 + row * R * 1.5;
    const dx = (x - MID) / 372, dy = y / 1000;
    if (dx * dx + dy * dy * dy * 0.92 >= 1) continue;
    cx.push(x); cy.push(y);
    const d = Math.hypot((x - MID) / 230, (y - 430) / 300);
    zone.push(d < 1 ? 0 : d < 1.22 ? 1 : 2);
  }
export const N = cx.length;
// The order the comb is built in: down from the roof, the middle ahead of the edges.
const reach = (i: number) => Math.hypot((cx[i] - MID) * 1.35, cy[i] * 0.85);
const order = [...Array(N).keys()].sort((a, b) => reach(a) - reach(b));

export const built = new Uint8Array(N);
export const kind = new Uint8Array(N);
export const lvl = new Float32Array(N); // how full, for nectar and pollen
export const age = new Float32Array(N); // days in this stage, for brood
export const col = new Uint8Array(N); // which flower the pollen came from
export const ripe = new Float32Array(N); // nectar on its way to honey; a larva's days unfed
export const dirt = new Uint8Array(N); // a cell a bee has just left, to be cleaned
const hung = new Float32Array(N);
const res = new Uint8Array(N); // a bee is on her way to this cell
export const working = new Uint8Array(N); // being built now
export const changed = new Uint8Array(N).fill(1); // cells to repaint

// ---- The bees ----
export type Bee = {
  id: number; queen: boolean; x: number; y: number; a: number; out: boolean; gx: number; gy: number;
  age: number; life: number; st: 'idle' | 'walk' | 'dwell' | 'dance' | 'follow'; t: number; tx: number; ty: number; sp: number;
  then: (() => void) | null; load: number; k: number; mem: Patch | null; q: number; seek: boolean;
  dance: { n: number; i: number; wag: boolean; s: number; th: number; side: number; ox: number; oy: number; round: boolean; len: number; ang: number } | null;
  lead: Bee | null; ft: number; phi: number; fan: boolean; post: boolean; job: string; dead: boolean;
};
export type Role = 'clean' | 'nurse' | 'house' | 'guard' | 'forage' | 'queen';

export const S = {
  clock: 0.22, bees: [] as Bee[], patches: [] as Patch[], queen: null as unknown as Bee,
  born: 0, lost: 0, loads: 0, dances: 0, planted: 0, starving: false,
  floor: { x: 200, y: 300 },
  events: [] as { what: 'born' | 'wag' | 'built' | 'egg'; x: number; y: number }[],
};
let nextId = 1;
const rnd = Math.random;
const R2 = (a: number, b: number) => a + rnd() * (b - a);
const pick = <T>(l: T[]): T | undefined => l[Math.floor(rnd() * l.length)];

export const dayT = () => S.clock - Math.floor(S.clock);
export const isDay = () => dayT() < LIGHT;
/** Where the sun stands, in compass degrees: east at dawn, south at noon, west at dusk, and on round the north at night. */
export const sunAz = () => (isDay() ? 90 + (180 * dayT()) / LIGHT : 270 + (180 * (dayT() - LIGHT)) / (1 - LIGHT));
export const sunEl = () => (isDay() ? Math.sin((Math.PI * dayT()) / LIGHT) : 0);
export const bearing = (x: number, y: number) => (Math.atan2(x, -y) * 180) / Math.PI;
export const bloom = (p: Patch) => Math.max(0, Math.min(1, ((S.clock - p.born) * DAY) / 10, (LIFE - (S.clock - p.born)) * 4));

export function role(b: Bee): Role {
  if (b.queen) return 'queen';
  return b.age < 3 ? 'clean' : b.age < 12 ? 'nurse' : b.age < 18 ? 'house' : b.age < 21 && b.post ? 'guard' : b.age < 21 ? 'house' : 'forage';
}

function newBee(x: number, y: number, a: number, queen = false): Bee {
  const b: Bee = {
    id: nextId++, queen, x, y, a: rnd() * 6.28, out: false, gx: 0, gy: 0, age: a, life: R2(34, 44), st: 'idle', t: rnd() * 2, tx: x, ty: y,
    sp: queen ? 16 : 55, then: null, load: 0, k: 0, mem: null, q: 0, seek: false, dance: null, lead: null, ft: 0, phi: rnd() * 6.28, fan: false, post: false, job: '', dead: false,
  };
  S.bees.push(b);
  return b;
}

export function plant(x: number, y: number, k: number, wild = false): Patch | null {
  const d = Math.hypot(x, y);
  if (d < 16 || d > 104 || S.patches.some((p) => Math.hypot(p.x - x, p.y - y) < 11)) return null;
  const heads = [];
  const n = k === 3 ? 4 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + R2(-0.3, 0.3), r = i === 0 ? 0 : R2(3.5, k === 3 ? 7.5 : 8.5);
    heads.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: R2(0.8, 1.15), r: rnd() * 6.28 });
  }
  const p: Patch = { id: nextId++, x, y, k, born: S.clock, n: CAP, heads, found: false };
  S.patches.push(p);
  if (!wild) S.planted++;
  if (S.patches.length > 12) S.patches.shift();
  return p;
}

// ---- Lists the bees choose their work from, made afresh twice a second ----
const L = { dirty: [] as number[], hungry: [] as number[], cap: [] as number[], nectar: [] as number[], open: [] as number[], honey: [] as number[], pollen: [] as number[], fan: [] as number[], lay: [] as number[], blank: [] as number[], ring: [] as number[], all: [] as number[] };
export const count = { cells: 0, brood: 0, honey: 0, nectar: 0, pollen: 0, bees: 0, foragers: 0, out: 0, dancers: 0, nurses: 0, free: 0 };
const tasks: { x: number; y: number }[] = []; // nectar a forager has brought in, waiting for a house bee
let builders = 0, attendants = 0, guards = 0;

function census(): void {
  for (const k of Object.keys(L) as (keyof typeof L)[]) L[k].length = 0;
  count.brood = count.honey = count.nectar = count.pollen = 0;
  let cells = 0;
  for (let i = 0; i < N; i++) {
    if (!built[i]) continue;
    cells++;
    L.all.push(i);
    const k = kind[i];
    if (k === EMPTY) {
      if (dirt[i]) { if (!res[i]) L.dirty.push(i); }
      else if (!res[i]) (zone[i] === 0 ? L.lay : zone[i] === 1 ? L.ring : L.blank).push(i);
    } else if (k === LARVA) {
      count.brood++;
      if (age[i] >= 6) { if (!res[i]) L.cap.push(i); } else if (hung[i] > 0.5) L.hungry.push(i);
    } else if (k === EGG || k === PUPA) count.brood++;
    else if (k === NECTAR) {
      count.nectar += lvl[i];
      L.open.push(i);
      if (lvl[i] < 0.999) L.nectar.push(i);
      else if (ripe[i] >= 1) { if (!res[i]) L.cap.push(i); } else L.fan.push(i);
    } else if (k === HONEY) { count.honey++; L.honey.push(i); }
    else if (k === POLLEN) { count.pollen += lvl[i]; L.pollen.push(i); }
  }
  count.cells = cells;
  count.free = L.blank.length + L.nectar.length;
  count.bees = S.bees.length;
  count.foragers = count.out = count.dancers = count.nurses = 0;
  for (const b of S.bees) {
    const r = role(b);
    if (r === 'forage') count.foragers++;
    if (r === 'nurse') count.nurses++;
    if (b.out) count.out++;
    if (b.dance) count.dancers++;
  }
}

// ---- Moving about ----
function go(b: Bee, x: number, y: number, then: () => void): void { b.tx = x; b.ty = y; b.st = 'walk'; b.then = then; }
function dwell(b: Bee, sec: number, then: () => void): void { b.st = 'dwell'; b.t = sec; b.then = then; }
function rest(b: Bee, sec: number): void { b.st = 'idle'; b.t = sec; b.then = null; b.fan = false; b.job = ''; }
function near(b: Bee, x: number, y: number, rad: number): void {
  // Walk to a cell somewhere round a point, and stand there a moment.
  let c = -1;
  for (let i = 0; i < 10 && L.all.length; i++) { const j = pick(L.all)!; if (Math.hypot(cx[j] - x, cy[j] - y) < rad) { c = j; break; } }
  if (c < 0) go(b, x + R2(-20, 20), y + R2(-20, 20), () => rest(b, R2(1, 3)));
  else go(b, cx[c] + R2(-6, 6), cy[c] + R2(-6, 6), () => rest(b, R2(1, 3)));
}
function toCell(b: Bee, c: number, sec: number, job: string, done: () => void): void {
  res[c] = 1;
  b.job = job;
  go(b, cx[c] + R2(-3, 3), cy[c] + R2(4, 9), () => { b.a = -Math.PI / 2 + R2(-0.4, 0.4); dwell(b, sec, () => { res[c] = 0; done(); rest(b, R2(0.3, 1)); }); });
}

// ---- Food ----
function eat(amount: number): void {
  // Open nectar first; when that is gone a cell of honey is uncapped.
  let c = pick(L.nectar) ?? pick(L.open); // a part-filled cell before a full one, so that full cells are left to ripen
  if (c === undefined || kind[c] !== NECTAR) {
    c = pick(L.honey);
    if (c === undefined || kind[c] !== HONEY) { S.starving = count.honey + count.nectar < 0.5; return; }
    kind[c] = NECTAR; lvl[c] = 1; ripe[c] = 1; L.open.push(c);
  }
  S.starving = false;
  lvl[c] -= amount;
  if (lvl[c] <= 0.01) { kind[c] = EMPTY; lvl[c] = 0; ripe[c] = 0; }
}
function eatPollen(amount: number): boolean {
  const c = pick(L.pollen);
  if (c === undefined || kind[c] !== POLLEN) return false;
  lvl[c] -= amount;
  if (lvl[c] <= 0.01) { kind[c] = EMPTY; lvl[c] = 0; }
  return true;
}
function nectarCell(): number {
  // A cell already part full, else a clean empty one. The lists can be half a second stale, so each choice is checked.
  for (let i = 0; i < 6; i++) { const c = pick(L.nectar); if (c !== undefined && kind[c] === NECTAR && lvl[c] < 0.999) return c; }
  for (let i = 0; i < 6; i++) { const c = pick(L.blank); if (c !== undefined && kind[c] === EMPTY && !dirt[c] && !res[c]) return c; }
  return -1;
}
function pour(c: number, amount: number): void {
  if (kind[c] !== NECTAR) { kind[c] = NECTAR; lvl[c] = 0; ripe[c] = 0; }
  const fits = Math.min(amount, 1 - lvl[c]);
  ripe[c] = (ripe[c] * lvl[c]) / (lvl[c] + fits + 0.0001);
  lvl[c] += fits;
  if (amount - fits > 0.01) { const more = nectarCell(); if (more >= 0 && more !== c) pour(more, amount - fits); } // what will not fit goes in the next cell
}
function pollenCell(k: number): number {
  for (let i = 0; i < 6; i++) { const c = pick(L.pollen); if (c !== undefined && kind[c] === POLLEN && col[c] === k && lvl[c] < 0.999) return c; }
  for (let i = 0; i < 8; i++) { const c = pick(L.ring) ?? pick(L.blank); if (c !== undefined && kind[c] === EMPTY && !dirt[c] && !res[c]) return c; }
  return -1;
}

// ---- What each bee does, by her age ----
function think(b: Bee): void {
  b.fan = false; b.job = '';
  const r = role(b);
  if (r === 'queen') return queen(b);
  if (r === 'forage') return forager(b);
  if (r === 'clean') {
    const c = pick(L.dirty);
    if (c !== undefined && dirt[c] && !res[c]) return toCell(b, c, 2, 'clean', () => { dirt[c] = 0; });
    return near(b, MID, 430, 260);
  }
  if (r === 'nurse') {
    const c = pick(L.hungry);
    if (c !== undefined && kind[c] === LARVA && hung[c] > 0.5 && !res[c])
      return toCell(b, c, 1.2, 'feed', () => { if (kind[c] === LARVA && eatPollen(0.04)) { hung[c] = 0; eat(0.02); } });
    if (attendants < 8 && rnd() < 0.3) { attendants++; b.lead = S.queen; b.ft = -R2(5, 9); b.st = 'follow'; b.job = 'attend'; return; }
    return near(b, MID, 430, 270);
  }
  if (r === 'guard') {
    if (!isDay()) return near(b, S.floor.x, S.floor.y, 80);
    b.job = 'guard';
    return go(b, EN.x + R2(24, 70), EN.y + R2(-46, 46), () => { b.a = Math.PI + R2(-0.3, 0.3); b.st = 'idle'; b.t = R2(3, 7); });
  }
  // A house bee: takes nectar in, caps, builds, fans.
  if (b.age >= 18 && guards < 5 && isDay()) { b.post = true; guards++; return rest(b, 0.1); }
  const task = tasks.shift();
  if (task) {
    b.job = 'receive';
    return go(b, task.x + R2(-8, 8), task.y + R2(-8, 8), () => dwell(b, 0.5, () => {
      const c = nectarCell();
      if (c < 0) return rest(b, 1);
      b.load = 1;
      toCell(b, c, 1.4, 'store', () => { b.load = 0; pour(c, 0.25); });
    }));
  }
  const c = pick(L.cap);
  if (c !== undefined && !res[c] && rnd() < 0.7) return toCell(b, c, 1.3, 'cap', () => seal(c));
  if (builders < 5 && count.free < 14 && count.honey >= 6 && count.cells < N) {
    const n = order.find((i) => !built[i] && !res[i]);
    if (n !== undefined) {
      builders++; working[n] = 1; changed[n] = 1;
      return toCell(b, n, 5, 'build', () => { builders--; working[n] = 0; built[n] = 1; kind[n] = EMPTY; dirt[n] = 0; changed[n] = 1; eat(0.4); S.events.push({ what: 'built', x: cx[n], y: cy[n] }); placeFloor(); });
    }
  }
  const f = pick(L.fan);
  if (f !== undefined && rnd() < 0.5) return go(b, cx[f] + R2(-4, 4), cy[f] + 8, () => { b.a = -Math.PI / 2; b.fan = true; b.job = 'fan'; dwell(b, 3, () => rest(b, 0.5)); });
  near(b, MID, 400, 480);
}
function seal(c: number): void {
  if (kind[c] === LARVA && age[c] >= 6) { kind[c] = PUPA; age[c] = 0; }
  else if (kind[c] === NECTAR && lvl[c] >= 0.999 && ripe[c] >= 1) { kind[c] = HONEY; }
}

function queen(b: Bee): void {
  const room = count.brood < Math.min(210, count.nurses * 5 + 12) && count.bees + count.brood < 400;
  if (room && count.pollen > 0.5 && count.honey + count.nectar > 2 && L.lay.length) {
    let best = -1, bd = 1e9;
    for (const c of L.lay) { const d = Math.hypot(cx[c] - b.x, cy[c] - b.y); if (d < bd && !res[c]) { bd = d; best = c; } }
    if (best >= 0) {
      const c = best;
      res[c] = 1;
      return go(b, cx[c], cy[c] + 4, () => dwell(b, 2.2, () => { res[c] = 0; if (kind[c] === EMPTY && !dirt[c]) { kind[c] = EGG; age[c] = 0; S.events.push({ what: 'egg', x: cx[c], y: cy[c] }); } rest(b, R2(4, 7)); }));
    }
  }
  near(b, MID, 430, 220);
}

// ---- Foraging: out through the door, across the garden, and home to tell the others ----
const dancers = () => S.bees.filter((o) => o.dance && !o.out);

function forager(b: Bee): void {
  if (!isDay()) return near(b, S.floor.x + 60, S.floor.y, 220);
  if (b.mem && bloom(b.mem) > 0.5 && S.patches.includes(b.mem)) return depart(b, () => visit(b, b.mem!));
  b.mem = null;
  const ds = dancers();
  const d = pick(ds);
  if (d && rnd() < 0.55) { b.lead = d; b.ft = 0; b.st = 'follow'; b.job = 'follow'; return; }
  if (rnd() < (ds.length ? 0.03 : 0.14)) return depart(b, () => scout(b, 5));
  near(b, S.floor.x + 40, S.floor.y, 170);
}
function depart(b: Bee, then: () => void): void {
  b.job = 'leave';
  go(b, EN.x + 14, EN.y + R2(-12, 12), () => {
    if (b.age > b.life) { b.dead = true; S.lost++; return; } // an old forager flies out and does not come back
    b.out = true; b.gx = DOOR.x; b.gy = DOOR.y + R2(-2, 2); b.sp = 30; then();
  });
}
function fly(b: Bee, x: number, y: number, then: () => void): void { b.tx = x; b.ty = y; b.st = 'walk'; b.then = then; }
function home(b: Bee): void {
  b.seek = false;
  fly(b, DOOR.x, DOOR.y, () => { b.out = false; b.sp = 55; b.x = EN.x + 8; b.y = EN.y + R2(-12, 12); b.a = 0; unload(b); });
}
function scout(b: Bee, legs: number): void {
  b.seek = true; b.job = 'scout';
  if (legs <= 0) return home(b);
  const a = rnd() * 6.283, r = R2(25, 98);
  fly(b, Math.cos(a) * r, Math.sin(a) * r, () => scout(b, legs - 1));
}
function visit(b: Bee, p: Patch): void {
  b.seek = false; b.job = 'gather';
  let hops = 3;
  const hop = (): void => {
    if (!S.patches.includes(p)) { b.mem = null; return home(b); }
    const h = pick(p.heads)!;
    fly(b, p.x + h.x, p.y + h.y, () => dwell(b, 0.8, () => {
      if (--hops > 0) return hop();
      if (p.n >= 1 && bloom(p) > 0.5) {
        p.n--; p.found = true;
        b.load = !FLOWERS[p.k].nectar || rnd() < 0.35 ? 2 : 1;
        b.k = p.k; b.mem = p; b.q = p.n / CAP;
      } else { b.load = 0; b.mem = null; }
      home(b);
    }));
  };
  hop();
}
function unload(b: Bee): void {
  const after = (): void => {
    b.load = 0;
    if (b.mem) S.loads++;
    if (b.mem && isDay() && b.q > 0.2 && count.dancers < 6 && count.free + L.ring.length > 0) return startDance(b);
    rest(b, R2(0.5, 1.5));
  };
  if (b.load === 2) {
    const c = pollenCell(b.k);
    if (c < 0) return after();
    return toCell(b, c, 1.6, 'pack', () => { kind[c] = POLLEN; col[c] = b.k; lvl[c] = Math.min(1, lvl[c] + 0.34); after(); });
  }
  if (b.load === 1) {
    b.job = 'give';
    return go(b, S.floor.x + R2(-50, 50), S.floor.y + R2(-50, 50), () => dwell(b, 1, () => {
      if (tasks.length < 6) tasks.push({ x: b.x, y: b.y });
      else { const c = nectarCell(); if (c >= 0) pour(c, 0.25); }
      after();
    }));
  }
  after();
}
function startDance(b: Bee): void {
  const p = b.mem!;
  b.job = 'dance';
  count.dancers++;
  go(b, S.floor.x + R2(-45, 45), S.floor.y + R2(-45, 45), () => {
    const d = Math.hypot(p.x, p.y);
    b.dance = { n: Math.round(3 + 7 * b.q), i: 0, wag: true, s: 0, th: 0, side: rnd() < 0.5 ? 1 : -1, ox: b.x, oy: b.y, round: d < ROUND, len: 26 + d * 0.75, ang: 0 };
    b.st = 'dance';
    S.dances++;
  });
}
function danceStep(b: Bee, dt: number, now: number): void {
  const d = b.dance!, p = b.mem;
  if (!p || !S.patches.includes(p) || d.i >= d.n || !isDay()) { b.dance = null; b.then = null; return rest(b, 0.4); }
  if (d.round) {
    // The round dance: a circle one way, then the other. "Close by", and nothing more.
    d.th += dt * 5.5;
    const a = d.side * d.th;
    b.x = d.ox + Math.cos(a) * 14; b.y = d.oy + Math.sin(a) * 14; b.a = a + (d.side * Math.PI) / 2;
    if (d.th >= 6.283) { d.th = 0; d.side = -d.side; d.i++; }
    return;
  }
  // The waggle run points as far from straight up as the flowers lie from the sun.
  d.ang = ((bearing(p.x, p.y) - sunAz()) * Math.PI) / 180;
  const ux = Math.sin(d.ang), uy = -Math.cos(d.ang), h = d.len / 2;
  if (d.wag) {
    if (d.s === 0) S.events.push({ what: 'wag', x: b.x, y: b.y });
    d.s += dt * 42;
    const w = Math.sin(now * 6.283 * 13);
    b.x = d.ox + ux * (d.s - h) - uy * w * 3.2; b.y = d.oy + uy * (d.s - h) + ux * w * 3.2;
    b.a = Math.atan2(uy, ux) + w * 0.28;
    if (d.s >= d.len) { d.wag = false; d.th = 0; }
  } else {
    d.th += (dt * 110) / Math.max(h, 18);
    const along = Math.cos(d.th) * h, side = Math.sin(d.th) * Math.min(h, 24) * d.side;
    b.x = d.ox + ux * along - uy * side; b.y = d.oy + uy * along + ux * side;
    const tx = -Math.sin(d.th) * h, ty = Math.cos(d.th) * Math.min(h, 24) * d.side;
    b.a = Math.atan2(uy * tx + ux * ty, ux * tx - uy * ty);
    if (d.th >= Math.PI) { d.wag = true; d.s = 0; d.side = -d.side; d.i++; }
  }
}
function followStep(b: Bee, dt: number): void {
  const o = b.lead;
  if (!o || o.dead || o.out) { b.lead = null; if (b.job === 'attend') attendants--; return rest(b, 0.5); }
  b.ft += dt;
  let tx: number, ty: number;
  if (o.queen) { tx = o.x + Math.cos(b.phi) * 30; ty = o.y + Math.sin(b.phi) * 30; }
  else { tx = o.x - Math.cos(o.a) * 24 + Math.cos(b.phi) * 8; ty = o.y - Math.sin(o.a) * 24 + Math.sin(b.phi) * 8; }
  const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
  if (d > 3) { const v = Math.min(d, 75 * dt); b.x += (dx / d) * v; b.y += (dy / d) * v; }
  b.a = Math.atan2(o.y - b.y, o.x - b.x);
  if (o.queen) { if (b.ft > 0) { b.lead = null; attendants--; rest(b, 0.5); } return; }
  if (!o.dance || b.ft > 5) {
    const p = o.mem;
    b.lead = null;
    if (b.ft < 2.2 || !p || !isDay()) return rest(b, 0.5);
    // She has read the dance: a direction and a distance, neither of them exactly.
    const d0 = Math.hypot(p.x, p.y);
    let x: number, y: number;
    if (d0 < ROUND) { const a = rnd() * 6.283, r = R2(14, ROUND); x = Math.cos(a) * r; y = Math.sin(a) * r; }
    else { const a = ((bearing(p.x, p.y) + R2(-9, 9)) * Math.PI) / 180, r = d0 * R2(0.88, 1.12); x = Math.sin(a) * r; y = -Math.cos(a) * r; }
    depart(b, () => { b.job = 'recruit'; b.seek = false; fly(b, x, y, () => { b.seek = true; search(b, x, y, 5); }); });
  }
}
function search(b: Bee, x: number, y: number, hops: number): void {
  if (hops <= 0) return home(b);
  const a = rnd() * 6.283, r = R2(4, 13);
  fly(b, x + Math.cos(a) * r, y + Math.sin(a) * r, () => search(b, x, y, hops - 1));
}

function placeFloor(): void {
  // The dance floor is the comb nearest the door.
  let best = 0, bd = 1e9;
  for (let i = 0; i < N; i++) if (built[i]) { const d = Math.hypot(cx[i] - EN.x, (cy[i] - EN.y) * 1.3); if (d < bd) { bd = d; best = i; } }
  S.floor.x = cx[best] + 62; S.floor.y = cy[best] - 30;
}

// ---- One step of everything ----
let tick = 0, hungerDebt = 0, lastDay = 0;
export function step(dt: number, now: number): void {
  const dd = dt / DAY;
  S.clock += dd;
  if ((tick -= dt) <= 0) { tick = 0.5; census(); }

  // The cells.
  for (let i = 0; i < N; i++) {
    if (!built[i]) continue;
    const k = kind[i];
    if (k === EGG) { if ((age[i] += dd) >= 3) { kind[i] = LARVA; age[i] = 0; hung[i] = 0.6; ripe[i] = 0; } }
    else if (k === LARVA) {
      hung[i] += dd / 0.6;
      if (hung[i] < 1 || age[i] >= 6) { age[i] += dd; ripe[i] = 0; } else if ((ripe[i] += dd) > 3) { kind[i] = EMPTY; dirt[i] = 1; ripe[i] = 0; }
      if (age[i] >= 7.5) { kind[i] = PUPA; age[i] = 0; }
    } else if (k === PUPA) {
      if ((age[i] += dd) >= 12) {
        kind[i] = EMPTY; dirt[i] = 1; age[i] = 0;
        newBee(cx[i], cy[i], 0);
        S.born++;
        S.events.push({ what: 'born', x: cx[i], y: cy[i] });
      }
    } else if (k === NECTAR) { ripe[i] = Math.min(2.5, ripe[i] + dd / 1.2); if (lvl[i] >= 0.999 && ripe[i] >= 2.4) kind[i] = HONEY; }
    const v = k === LARVA ? Math.floor(age[i] * 1.5) : k === NECTAR ? Math.floor(lvl[i] * 8) + Math.floor(Math.min(1, ripe[i]) * 3) * 9 : k === POLLEN ? Math.floor(lvl[i] * 8) + col[i] * 9 : dirt[i];
    const sig = k * 64 + v + 1;
    if (seen[i] !== sig) { seen[i] = sig; changed[i] = 1; }
  }
  hungerDebt += S.bees.length * 0.015 * dd;
  while (hungerDebt >= 0.05) { hungerDebt -= 0.05; eat(0.05); }

  // The flowers refill by day and are done after a week or so. If the garden is bare, something wild comes up at dawn.
  for (const p of S.patches) if (isDay()) p.n = Math.min(CAP, p.n + CAP * dd * 1.4);
  for (let i = S.patches.length - 1; i >= 0; i--) if (S.clock - S.patches[i].born > LIFE) S.patches.splice(i, 1);
  if (Math.floor(S.clock) !== lastDay) {
    lastDay = Math.floor(S.clock);
    if (S.patches.length < 2) { const a = rnd() * 6.283, r = R2(30, 90); plant(Math.cos(a) * r, Math.sin(a) * r, rnd() < 0.5 ? 2 : 1, true); }
    guards = 0;
    for (const b of S.bees) b.post = false;
  }

  // The bees.
  const slow = (isDay() ? 1 : 0.45) * (S.starving ? 0.5 : 1);
  for (const b of S.bees) {
    b.age += dd;
    if (b.st === 'dance') { danceStep(b, dt, now); continue; }
    if (b.st === 'follow') { followStep(b, dt); continue; }
    if (b.st === 'walk') {
      const px = b.out ? b.gx : b.x, py = b.out ? b.gy : b.y;
      const dx = b.tx - px, dy = b.ty - py, d = Math.hypot(dx, dy), v = b.sp * (b.out ? 1 : slow) * dt;
      if (d <= v + 0.5) {
        if (b.out) { b.gx = b.tx; b.gy = b.ty; } else { b.x = b.tx; b.y = b.ty; }
        const f = b.then; b.then = null; b.st = 'idle'; b.t = 0.2;
        if (f) f();
      } else {
        const w = Math.sin(now * (b.out ? 5 : 9) + b.phi) * (b.out ? 0.35 : 0.22);
        const want = Math.atan2(dy, dx) + w;
        let da = want - b.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
        b.a += da * Math.min(1, dt * 10);
        if (b.out) { b.gx += Math.cos(want) * v; b.gy += Math.sin(want) * v; } else { b.x += Math.cos(want) * v; b.y += Math.sin(want) * v; }
      }
      if (b.out) {
        if (!isDay() && b.then && b.tx !== DOOR.x) home(b); // dusk: everyone comes in
        else if (b.seek) for (const p of S.patches) if (p.n >= 1 && bloom(p) > 0.5 && Math.hypot(p.x - b.gx, p.y - b.gy) < 15) { visit(b, p); break; }
      }
      continue;
    }
    if ((b.t -= dt) > 0) continue;
    if (b.st === 'dwell') { const f = b.then; b.then = null; b.st = 'idle'; if (f) f(); continue; }
    if (b.out) { home(b); continue; }
    think(b);
  }
  if (S.bees.some((b) => b.dead)) S.bees = S.bees.filter((b) => !b.dead);
}
const seen = new Int16Array(N);

// ---- Starting, and keeping ----
export function fresh(): void {
  S.bees.length = 0; S.patches.length = 0;
  S.clock = 0.22; S.born = S.lost = S.loads = S.dances = S.planted = 0;
  built.fill(0); kind.fill(0); lvl.fill(0); age.fill(0); ripe.fill(0); dirt.fill(0); res.fill(0); working.fill(0); changed.fill(1);
  for (let j = 0; j < 420 && j < N; j++) {
    const i = order[j];
    built[i] = 1;
    const n = rnd();
    if (zone[i] === 0) {
      if (n < 0.2) { kind[i] = EGG; age[i] = R2(0, 3); }
      else if (n < 0.5) { kind[i] = LARVA; age[i] = R2(0, 6); }
      else if (n < 0.82) { kind[i] = PUPA; age[i] = R2(0, 12); }
    } else if (zone[i] === 1) {
      if (n < 0.5) { kind[i] = POLLEN; lvl[i] = R2(0.4, 1); col[i] = n < 0.25 ? 2 : 1; }
    } else if (n < 0.62) kind[i] = HONEY;
    else if (n < 0.82) { kind[i] = NECTAR; lvl[i] = R2(0.2, 0.9); }
  }
  begin(120);
  plant(48, 30, 2, true);
  plant(-62, -52, 0, true);
}
function begin(bees: number, ages?: number[]): void {
  placeFloor();
  census();
  for (let j = 0; j < bees; j++) { const c = pick(L.all)!; newBee(cx[c], cy[c], ages ? ages[j] : R2(0, 34)); }
  S.queen = newBee(MID, 300, 0, true);
  S.queen.life = 1e9;
  lastDay = Math.floor(S.clock);
  builders = attendants = guards = 0; tasks.length = 0;
  census();
}
const KEY = 'portal-worlds.hive.1';
export function save(): void {
  try {
    const cells: number[][] = [];
    for (let i = 0; i < N; i++) if (built[i]) cells.push([i, kind[i], +lvl[i].toFixed(2), +age[i].toFixed(2), col[i], +ripe[i].toFixed(2), dirt[i]]);
    localStorage.setItem(KEY, JSON.stringify({
      clock: S.clock, cells, ages: S.bees.filter((b) => !b.queen).map((b) => +b.age.toFixed(1)),
      patches: S.patches.map((p) => ({ ...p, heads: p.heads.map((h) => ({ x: +h.x.toFixed(1), y: +h.y.toFixed(1), s: +h.s.toFixed(2), r: +h.r.toFixed(2) })) })),
      born: S.born, planted: S.planted,
    }));
  } catch { /* a full or closed store is no reason to stop the bees */ }
}
export function load(): boolean {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!d || !d.cells?.length || !d.ages?.length) return false;
    for (const [i, k, l, a, c, r, t] of d.cells as number[][]) { built[i] = 1; kind[i] = k; lvl[i] = l; age[i] = a; col[i] = c; ripe[i] = r; dirt[i] = t; }
    S.clock = d.clock; S.born = d.born ?? 0; S.planted = d.planted ?? 0;
    for (const p of d.patches as Patch[]) { S.patches.push(p); nextId = Math.max(nextId, p.id + 1); }
    begin(d.ages.length, d.ages);
    return true;
  } catch { return false; }
}

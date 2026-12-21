// The Honey Tree: a wild colony in a hollow tree, cut open, and the garden it lives on, seen from above.
// colony.ts runs the bees; this file paints them and takes the taps.
import {
  S, N, R, EN, DOOR, FLOWERS, ROUND, LIGHT, EMPTY, EGG, LARVA, PUPA, NECTAR, HONEY, POLLEN,
  cx, cy, built, kind, lvl, age, col, ripe, dirt, working, changed, count,
  step, fresh, load, save, plant, role, bloom, bearing, dayT, isDay, sunAz, sunEl,
  type Bee, type Patch, type Role,
} from './colony';

const $ = (id: string) => document.getElementById(id)!;
const canvas = $('world') as HTMLCanvasElement;
const g = canvas.getContext('2d')!;
const params = new URLSearchParams(location.search);
const SPEED = Math.max(1, Number(params.get('speed')) || 1);
const TAU = Math.PI * 2;
const rnd = Math.random;
const R2 = (a: number, b: number) => a + rnd() * (b - a);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

if (params.has('fresh') || !load()) fresh();
if (params.has('t')) S.clock = Math.floor(S.clock) + Number(params.get('t'));

// ---- Where things are on the screen ----
// Two panes: the garden from above, and the inside of the tree. Side by side on a wide screen, stacked on a tall one.
const HX0 = -190, HY0 = -50, HW = 1030, HH = 1110; // the piece of the hollow that is drawn
let W = 0, H = 0, dpr = 1;
const GP = { x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0, u: 1 };
const HP = { x: 0, y: 0, w: 0, h: 0, s: 1 };
const view = { z: 1, x: HX0, y: HY0 };
let seed = 2; // the flower that a tap plants
let picked: Bee | null = null;
let pickedAt = 0;

function layout(): void {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  if (W > H * 1.1) {
    const gw = Math.round(Math.min(H, W * 0.44));
    Object.assign(GP, { x: 0, y: 0, w: gw, h: H });
    Object.assign(HP, { x: gw, y: 0, w: W - gw, h: H });
  } else {
    const gh = Math.round(Math.min(W, H * 0.44));
    Object.assign(GP, { x: 0, y: 0, w: W, h: gh });
    Object.assign(HP, { x: 0, y: gh, w: W, h: H - gh });
  }
  GP.u = Math.min(GP.w, GP.h) / 226;
  GP.cx = GP.x + GP.w / 2; GP.cy = GP.y + GP.h / 2;
  HP.s = Math.min(HP.w / HW, HP.h / HH);
  paintGround();
  paintHollow();
  changed.fill(1);
  if (auto) Object.assign(view, fit());
  clampView();
}
function clampView(): void {
  view.z = clamp(view.z, 1, 3.6);
  const s = HP.s * view.z, vw = HP.w / s, vh = HP.h / s;
  view.x = vw >= HW ? HX0 : clamp(view.x, HX0, HX0 + HW - vw);
  view.y = vh >= HH ? HY0 : clamp(view.y, HY0, HY0 + HH - vh);
}
/** The view that holds the door and all the comb built so far. Left alone, the tree is shown like this. */
let auto = true;
function fit(): { z: number; x: number; y: number } {
  let x1 = 200, y1 = 300;
  for (let i = 0; i < N; i++) if (built[i]) { if (cx[i] > x1) x1 = cx[i]; if (cy[i] > y1) y1 = cy[i]; }
  const w = x1 + 60 - HX0, h = Math.max(y1 + 90, EN.y + 110) - HY0;
  const z = clamp(Math.min(HP.w / (w * HP.s), HP.h / (h * HP.s)), 1, 3.6);
  return { z, x: HX0, y: HY0 };
}
const hiveXY = (px: number, py: number) => ({ x: view.x + (px - HP.x) / (HP.s * view.z), y: view.y + (py - HP.y) / (HP.s * view.z) });
const gardenXY = (px: number, py: number) => ({ x: (px - GP.cx) / GP.u, y: (py - GP.cy) / GP.u });
const compass = (deg: number, r: number) => ({ x: Math.sin((deg * Math.PI) / 180) * r, y: -Math.cos((deg * Math.PI) / 180) * r });

// ---- Sprites: bees and flower heads are painted once and stamped ----
function sprite(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  draw(c);
  return cv;
}
const BS = 3; // bee sprites are painted at three times comb size
function paintBee(c: CanvasRenderingContext2D, o: { queen?: boolean; pollen?: string; fly?: boolean }): void {
  c.scale(BS, BS);
  c.translate(o.queen ? 40 : 30, 22);
  if (!o.fly) { c.fillStyle = 'rgba(30,14,2,0.32)'; c.beginPath(); c.ellipse(1, 4, o.queen ? 24 : 17, 8, 0, 0, TAU); c.fill(); }
  // wings: folded back along the body on the comb, a blur in the air
  c.fillStyle = o.fly ? 'rgba(255,250,235,0.3)' : 'rgba(255,248,230,0.42)'; c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 0.6;
  for (const k of [-1, 1]) {
    c.beginPath(); c.ellipse(-3, k * (o.fly ? 12 : 7), o.fly ? 14 : 13, o.fly ? 9 : 4.6, k * (o.fly ? 0.9 : 0.42), 0, TAU); c.fill();
    if (!o.fly) c.stroke();
  }
  const L = o.queen ? 30 : 15;
  const ab = c.createLinearGradient(-L - 6, 0, 4, 0);
  ab.addColorStop(0, '#2a1505'); ab.addColorStop(1, o.queen ? '#c9781e' : '#e0962a');
  c.fillStyle = ab; c.beginPath(); c.ellipse(-L / 2 - 4, 0, L / 2 + 5, o.queen ? 6.2 : 6.8, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2a1505'; c.lineWidth = o.queen ? 1.6 : 2.6;
  for (let i = 0; i < (o.queen ? 7 : 4); i++) { const bx = -5 - i * 4.4; c.beginPath(); c.moveTo(bx, -6); c.quadraticCurveTo(bx - 2.4, 0, bx, 6); c.stroke(); }
  const th = c.createRadialGradient(5, -1, 1, 5, 0, 8);
  th.addColorStop(0, '#e9b85a'); th.addColorStop(1, '#8a5a16');
  c.fillStyle = th; c.beginPath(); c.arc(5, 0, 7, 0, TAU); c.fill();
  c.fillStyle = '#2a1708'; c.beginPath(); c.ellipse(13.5, 0, 4.4, 5.2, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2a1708'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(16, -2); c.quadraticCurveTo(21, -5, 23, -9); c.moveTo(16, 2); c.quadraticCurveTo(21, 5, 23, 9); c.stroke();
  c.lineWidth = 1.1;
  for (const k of [-1, 1]) for (const lx of [8, 3, -3]) { c.beginPath(); c.moveTo(lx, k * 5); c.lineTo(lx - 3, k * 12); c.stroke(); }
  if (o.pollen) { c.fillStyle = o.pollen; c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.5; for (const k of [-1, 1]) { c.beginPath(); c.arc(-4, k * 9.5, 3.6, 0, TAU); c.fill(); c.stroke(); } }
}
const beeSprite = (o: { queen?: boolean; pollen?: string; fly?: boolean }) => sprite((o.queen ? 70 : 58) * BS, 44 * BS, (c) => paintBee(c, o));
const BEE = { plain: beeSprite({}), queen: beeSprite({ queen: true }), fly: beeSprite({ fly: true }), pollen: FLOWERS.map((f) => beeSprite({ pollen: f.pollen })), flyPollen: FLOWERS.map((f) => beeSprite({ pollen: f.pollen, fly: true })) };

function paintHead(c: CanvasRenderingContext2D, k: number): void {
  const f = FLOWERS[k];
  c.translate(48, 48);
  if (k === 0) { // phacelia: a curled spray of small lavender bells with long stamens
    for (let i = 0; i < 11; i++) {
      const a = i * 0.62, r = 6 + i * 2.5, x = Math.cos(a) * r, y = Math.sin(a) * r;
      c.strokeStyle = '#d8d0ff'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke();
      c.fillStyle = i % 2 ? f.petal : '#8470dc';
      for (let j = 0; j < 5; j++) { const b = (j / 5) * TAU; c.beginPath(); c.arc(x + Math.cos(b) * 3.4, y + Math.sin(b) * 3.4, 3.4, 0, TAU); c.fill(); }
      c.fillStyle = f.mid; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill();
    }
  } else if (k === 1) { // dandelion: rings of thin rays
    for (let ring = 0; ring < 3; ring++) {
      c.strokeStyle = ['#f0b414', '#f6cf2e', '#ffe45a'][ring]; c.lineWidth = 3.2; c.lineCap = 'round';
      const n = 26 - ring * 6, r = 34 - ring * 10;
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + ring * 0.2; c.beginPath(); c.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
    }
    c.fillStyle = f.mid; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
  } else if (k === 2) { // white clover: a round head of small florets, pink at the heart
    for (let ring = 2; ring >= 0; ring--) {
      const n = 6 + ring * 5, r = 6 + ring * 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + ring * 0.4;
        c.fillStyle = ring === 0 ? f.mid : ring === 1 ? '#f8ecec' : f.petal; c.strokeStyle = 'rgba(150,130,120,0.5)'; c.lineWidth = 0.6;
        c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 7, 3.6, a, 0, TAU); c.fill(); c.stroke();
      }
    }
  } else if (k === 3) { // sunflower: pointed rays round a dark seed head
    for (let ring = 0; ring < 2; ring++) {
      c.fillStyle = ring ? f.petal : '#e9a50e';
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * TAU + ring * 0.18;
        c.save(); c.rotate(a); c.beginPath(); c.moveTo(14, -6); c.quadraticCurveTo(34, -5, 46 - ring * 5, 0); c.quadraticCurveTo(34, 5, 14, 6); c.fill(); c.restore();
      }
    }
    const m = c.createRadialGradient(0, 0, 2, 0, 0, 19); m.addColorStop(0, '#7a4a16'); m.addColorStop(1, '#3a200a');
    c.fillStyle = m; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
    c.fillStyle = 'rgba(240,190,90,0.5)';
    for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = Math.sqrt(i / 60) * 17; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1, 0, TAU); c.fill(); }
  } else { // poppy: four wide red petals and a dark heart
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      const p = c.createRadialGradient(Math.cos(a) * 8, Math.sin(a) * 8, 2, Math.cos(a) * 18, Math.sin(a) * 18, 26);
      p.addColorStop(0, '#8c1410'); p.addColorStop(0.35, f.petal); p.addColorStop(1, '#f0564a');
      c.fillStyle = p; c.beginPath(); c.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 24, 20, a, 0, TAU); c.fill();
    }
    c.fillStyle = f.mid; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    c.fillStyle = '#c9d08a'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
    c.fillStyle = '#4a4650';
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.beginPath(); c.arc(Math.cos(a) * 7, Math.sin(a) * 7, 1.3, 0, TAU); c.fill(); }
  }
}
const HEAD = FLOWERS.map((_, k) => sprite(96, 96, (c) => paintHead(c, k)));
const HEAD_R = [4.6, 4, 3.8, 6.6, 5]; // how wide each flower is, in garden units

// ---- The garden: ground painted once, and the rest every frame ----
let ground: HTMLCanvasElement | null = null;
function paintGround(): void {
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  ground = sprite(Math.round(GP.w * dpr), Math.round(GP.h * dpr), (c) => {
    c.scale(dpr, dpr);
    const bg = c.createRadialGradient(GP.w / 2, GP.h / 2, 10, GP.w / 2, GP.h / 2, Math.max(GP.w, GP.h) * 0.75);
    bg.addColorStop(0, '#7f9a3c'); bg.addColorStop(1, '#55742c');
    c.fillStyle = bg; c.fillRect(0, 0, GP.w, GP.h);
    for (let i = 0; i < 260; i++) { // lighter and darker turf
      c.fillStyle = r() < 0.5 ? `rgba(160,190,80,${0.05 + r() * 0.08})` : `rgba(40,70,20,${0.05 + r() * 0.08})`;
      c.beginPath(); c.ellipse(r() * GP.w, r() * GP.h, 10 + r() * 40, 8 + r() * 26, r() * 3, 0, TAU); c.fill();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { // blades of grass
      const x = r() * GP.w, y = r() * GP.h, a = r() * TAU, l = 3 + r() * 6;
      c.strokeStyle = r() < 0.5 ? 'rgba(190,215,110,0.28)' : 'rgba(35,65,20,0.3)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    for (let i = 0; i < 90; i++) { // daisies and clover leaves too small to be worth a bee's while
      const x = r() * GP.w, y = r() * GP.h;
      if (r() < 0.5) { c.fillStyle = 'rgba(255,255,245,0.75)'; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); c.fillStyle = '#f0c030'; c.beginPath(); c.arc(x, y, 0.7, 0, TAU); c.fill(); }
      else { c.fillStyle = 'rgba(70,120,40,0.6)'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + Math.cos(k * 2.1) * 2.4, y + Math.sin(k * 2.1) * 2.4, 2.2, 0, TAU); c.fill(); } }
    }
    const u = GP.u, mx = GP.w / 2, my = GP.h / 2;
    // stepping stones wander in from the edge towards the tree
    for (let i = 0; i < 9; i++) {
      const t = i / 8, x = mx + (GP.w * 0.46 - t * GP.w * 0.36), y = my + GP.h * 0.44 - t * GP.h * 0.3 + Math.sin(t * 5) * 8 * u, w = (5.5 + r() * 2) * u;
      c.fillStyle = 'rgba(30,45,20,0.35)'; c.beginPath(); c.ellipse(x + 1.5, y + 2, w, w * 0.74, i, 0, TAU); c.fill();
      const st = c.createRadialGradient(x - w * 0.3, y - w * 0.3, 1, x, y, w);
      st.addColorStop(0, '#c9c4b4'); st.addColorStop(1, '#8f8a7a');
      c.fillStyle = st; c.beginPath(); c.ellipse(x, y, w, w * 0.74, i, 0, TAU); c.fill();
    }
    // a pond in the corner, where bees come to drink
    const px = Math.min(mx - 78 * u, GP.w * 0.2), py = Math.max(my + 82 * u, GP.h - 30 * u), pr = 24 * u;
    c.fillStyle = '#4a4a38'; c.beginPath(); c.ellipse(px, py, pr * 1.12, pr * 0.92, 0.3, 0, TAU); c.fill();
    const wt = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 2, px, py, pr);
    wt.addColorStop(0, '#9fd0d8'); wt.addColorStop(0.6, '#4f93a8'); wt.addColorStop(1, '#2c5f74');
    c.fillStyle = wt; c.beginPath(); c.ellipse(px, py, pr, pr * 0.8, 0.3, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { // lily pads
      const a = r() * TAU, d = r() * pr * 0.6, lx = px + Math.cos(a) * d, ly = py + Math.sin(a) * d * 0.8, lr = (2.4 + r() * 2) * u;
      c.fillStyle = '#3f8a3c'; c.beginPath(); c.moveTo(lx, ly); c.arc(lx, ly, lr, a, a + 5.6); c.closePath(); c.fill();
    }
    for (let i = 0; i < 16; i++) { // stones round the rim
      const a = (i / 16) * TAU + r() * 0.2, w = (2.5 + r() * 2.5) * u;
      c.fillStyle = `rgb(${140 + r() * 50},${140 + r() * 40},${125 + r() * 35})`;
      c.beginPath(); c.ellipse(px + Math.cos(a + 0.3) * pr * 1.05, py + Math.sin(a) * pr * 0.86, w, w * 0.7, a, 0, TAU); c.fill();
    }
    // a hedge along the edges, to stand the garden in
    for (let i = 0; i < 150; i++) {
      const side = i % 4, t = r(), dpt = r() * 9 * u;
      const x = side === 0 ? t * GP.w : side === 1 ? GP.w - dpt : side === 2 ? t * GP.w : dpt, y = side === 0 ? dpt : side === 1 ? t * GP.h : side === 2 ? GP.h - dpt : t * GP.h;
      if (Math.hypot(x - px, y - py) < pr * 1.3 || (y < 80 && x > 60)) continue;
      const w = (5 + r() * 7) * u, sh = 30 + r() * 40;
      c.fillStyle = `rgba(${sh * 0.5},${sh + 30},${sh * 0.4},0.9)`; c.beginPath(); c.arc(x, y, w, 0, TAU); c.fill();
      c.fillStyle = 'rgba(150,190,80,0.2)'; c.beginPath(); c.arc(x - w * 0.25, y - w * 0.25, w * 0.55, 0, TAU); c.fill();
    }
    const vg = c.createRadialGradient(mx, my, Math.min(GP.w, GP.h) * 0.35, mx, my, Math.max(GP.w, GP.h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,30,10,0.4)');
    c.fillStyle = vg; c.fillRect(0, 0, GP.w, GP.h);
  });
}
const gx = (x: number) => GP.cx + x * GP.u;
const gy = (y: number) => GP.cy + y * GP.u;

function drawGarden(now: number): void {
  const u = GP.u, el = sunEl(), day = isDay();
  g.save();
  g.beginPath(); g.rect(GP.x, GP.y, GP.w, GP.h); g.clip();
  g.drawImage(ground!, GP.x, GP.y, GP.w, GP.h);
  const sun = compass(day ? sunAz() : sunAz() - 180, 100); // by night it is the full moon, which stands opposite the sun

  // The tree's shadow lies away from the sun, and is long when the sun is low.
  const len = day ? Math.min(150, 13 / Math.max(0.1, el)) : 60;
  const sa = Math.atan2(-sun.y, -sun.x);
  g.fillStyle = day ? 'rgba(18,34,10,0.34)' : 'rgba(5,12,20,0.3)';
  g.beginPath();
  g.moveTo(gx(Math.cos(sa + 1.57) * 9), gy(Math.sin(sa + 1.57) * 9));
  g.lineTo(gx(Math.cos(sa) * len + Math.cos(sa + 1.57) * 13), gy(Math.sin(sa) * len + Math.sin(sa + 1.57) * 13));
  g.lineTo(gx(Math.cos(sa) * len + Math.cos(sa - 1.57) * 13), gy(Math.sin(sa) * len + Math.sin(sa - 1.57) * 13));
  g.lineTo(gx(Math.cos(sa - 1.57) * 9), gy(Math.sin(sa - 1.57) * 9));
  g.fill();

  // Flowers: leaves, then heads that open as they grow.
  for (const p of S.patches) {
    const b = bloom(p);
    g.globalAlpha = Math.min(1, b * 3 + 0.25);
    for (const h of p.heads) {
      g.fillStyle = '#3f6a24';
      for (let i = 0; i < 3; i++) { const a = h.r + i * 2.1; g.beginPath(); g.ellipse(gx(p.x + h.x + Math.cos(a) * 2.2), gy(p.y + h.y + Math.sin(a) * 2.2), 2.6 * u, 1.3 * u, a, 0, TAU); g.fill(); }
    }
    for (const h of p.heads) {
      const sway = Math.sin(now * 1.3 + h.r * 3) * 0.25, r = HEAD_R[p.k] * h.s * (0.25 + 0.75 * b) * u;
      g.save(); g.translate(gx(p.x + h.x + sway), gy(p.y + h.y)); g.rotate(h.r);
      g.drawImage(HEAD[p.k], -r, -r, r * 2, r * 2);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  // The tree from above: a broken old trunk, with the gold of the comb showing down the hollow.
  const tx = gx(0), ty = gy(0);
  g.fillStyle = '#3a2614';
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; g.beginPath(); g.ellipse(tx + Math.cos(a) * 9 * u, ty + Math.sin(a) * 9 * u, 5.5 * u, 2.6 * u, a, 0, TAU); g.fill(); } // roots
  const bk = g.createRadialGradient(tx, ty, 4 * u, tx, ty, 10.5 * u);
  bk.addColorStop(0, '#2a180b'); bk.addColorStop(0.6, '#5a3d24'); bk.addColorStop(1, '#3a2614');
  g.fillStyle = bk; g.beginPath(); g.arc(tx, ty, 10.5 * u, 0, TAU); g.fill();
  const hl = g.createRadialGradient(tx, ty, 0, tx, ty, 6 * u);
  hl.addColorStop(0, '#f6c860'); hl.addColorStop(0.5, '#b8741c'); hl.addColorStop(1, '#22120a');
  g.fillStyle = hl; g.beginPath(); g.arc(tx, ty, 6 * u, 0, TAU); g.fill();
  g.fillStyle = '#1a0d05'; g.beginPath(); g.ellipse(gx(DOOR.x - 0.5), gy(DOOR.y), 1.6 * u, 2.6 * u, 0, 0, TAU); g.fill(); // the door

  // What the dance on the comb means, drawn on the ground: the line to the sun, and the line to the flowers.
  const d = featured();
  if (d && d.mem && day) {
    const p = d.mem, far = Math.hypot(p.x, p.y) >= ROUND;
    g.lineWidth = 2; g.setLineDash([5, 6]);
    if (far) {
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(gx(sun.x), gy(sun.y)); g.stroke();
      g.strokeStyle = 'rgba(255,236,150,0.95)'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(gx(p.x), gy(p.y)); g.stroke();
      g.setLineDash([]);
      const a0 = Math.atan2(sun.y, sun.x), a1 = Math.atan2(p.y, p.x);
      let da = a1 - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(tx, ty, 20 * u, a0, a0 + da, da < 0); g.stroke();
    } else { g.strokeStyle = 'rgba(255,236,150,0.9)'; g.beginPath(); g.arc(tx, ty, ROUND * u, 0, TAU); g.stroke(); }
    g.setLineDash([]);
  }

  // Bees in the air, each with her shadow on the grass.
  const off = { x: -Math.cos(Math.atan2(sun.y, sun.x)) * 2.2, y: -Math.sin(Math.atan2(sun.y, sun.x)) * 2.2 };
  for (const b of S.bees) if (b.out) {
    const landed = b.st === 'dwell';
    g.fillStyle = 'rgba(15,30,10,0.3)'; g.beginPath(); g.ellipse(gx(b.gx + (landed ? 0.4 : off.x)), gy(b.gy + (landed ? 0.4 : off.y)), 2.2 * u, 1.2 * u, b.a, 0, TAU); g.fill();
  }
  for (const b of S.bees) if (b.out) {
    const sp = b.load === 2 ? BEE.flyPollen[b.k] : BEE.fly, w = 7.6 * u, h = (w * sp.height) / sp.width;
    g.save(); g.translate(gx(b.gx), gy(b.gy)); g.rotate(b.a);
    g.drawImage(sp, -w * 0.52, -h / 2, w, h);
    g.restore();
    if (b === picked) ring(gx(b.gx), gy(b.gy), 6 * u, now);
  }

  // The light of the hour.
  if (day) {
    const warm = Math.pow(1 - el, 2.2);
    const lg = g.createRadialGradient(gx(sun.x), gy(sun.y), 0, gx(sun.x), gy(sun.y), 240 * u);
    lg.addColorStop(0, `rgba(255,170,70,${0.34 * warm + 0.03})`); lg.addColorStop(1, `rgba(110,50,90,${0.3 * warm})`);
    g.fillStyle = lg; g.fillRect(GP.x, GP.y, GP.w, GP.h);
  } else { g.fillStyle = 'rgba(8,16,54,0.66)'; g.fillRect(GP.x, GP.y, GP.w, GP.h); }
  // The sun, or the moon, on the rim. It can be dragged.
  const sx = gx(sun.x), sy = gy(sun.y);
  g.globalCompositeOperation = 'lighter';
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 34 * u);
  if (day) { sg.addColorStop(0, 'rgba(255,246,214,1)'); sg.addColorStop(0.2, 'rgba(255,225,140,0.9)'); sg.addColorStop(0.45, 'rgba(255,190,90,0.3)'); sg.addColorStop(1, 'rgba(255,180,80,0)'); }
  else { sg.addColorStop(0, 'rgba(230,238,255,1)'); sg.addColorStop(0.17, 'rgba(210,222,255,0.9)'); sg.addColorStop(0.24, 'rgba(150,170,255,0.25)'); sg.addColorStop(1, 'rgba(120,140,255,0)'); }
  g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, 34 * u, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over';

  // The seeds to choose from.
  for (let k = 0; k < FLOWERS.length; k++) {
    const q = seedSpot(k);
    g.fillStyle = k === seed ? 'rgba(255,250,225,0.95)' : 'rgba(30,45,20,0.55)';
    g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.fill();
    if (k === seed) { g.strokeStyle = '#f0a020'; g.lineWidth = 3; g.stroke(); }
    g.drawImage(HEAD[k], q.x - q.r * 0.78, q.y - q.r * 0.78, q.r * 1.56, q.r * 1.56);
  }
  // Until the first flower is planted, a ring beats where one could go.
  if (!S.planted) {
    const t = (now * 0.8) % 1, hx = gx(-46), hy = gy(40);
    g.strokeStyle = `rgba(255,255,240,${1 - t})`; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, (6 + t * 16) * u, 0, TAU); g.stroke();
    g.globalAlpha = 0.85; g.drawImage(HEAD[seed], hx - 5 * u, hy - 5 * u, 10 * u, 10 * u); g.globalAlpha = 1;
  }
  g.restore();
}
function seedSpot(k: number): { x: number; y: number; r: number } {
  // Along the top of the garden, between the two round buttons where they sit over it.
  const left = GP.x + 76, right = GP.x + GP.w - (GP.x + GP.w > W - 70 ? 74 : 10);
  const r = clamp(((right - left) / FLOWERS.length - 8) / 2, 14, 24), gap = r * 2 + 8;
  return { x: Math.max(left + r, (left + right) / 2 - gap * 2) + k * gap, y: GP.y + 40, r };
}
function ring(x: number, y: number, r: number, now: number): void {
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.lineDashOffset = -now * 14;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]);
}
/** The dance that is explained on the screen: the picked bee's if she is dancing, else the first one going. */
function featured(): Bee | null {
  if (picked && picked.dance && !picked.out) return picked;
  for (const b of S.bees) if (b.dance && !b.out) return b;
  return null;
}

// ---- The hollow: wood painted once, the comb repainted cell by cell as it changes ----
let hollow: HTMLCanvasElement | null = null;
let comb: HTMLCanvasElement | null = null;
let CK = 1;
function paintHollow(): void {
  CK = Math.min(1.68, Math.max(0.8, HP.s * dpr * 2));
  let s = 5;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  hollow = sprite(Math.round(HW * CK), Math.round(HH * CK), (c) => {
    c.scale(CK, CK); c.translate(-HX0, -HY0);
    c.fillStyle = '#190e07'; c.fillRect(HX0, HY0, HW, HH);
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { // the grain of the heartwood behind the comb
      const x = HX0 + 80 + r() * (HW - 80);
      c.strokeStyle = `rgba(${70 + r() * 40},${40 + r() * 20},16,${0.05 + r() * 0.1})`; c.lineWidth = 2 + r() * 6;
      c.beginPath(); let y = HY0 - 20; c.moveTo(x, y);
      for (let k = 0; k < 10; k++) { y += 70 + r() * 70; c.lineTo(x + (r() - 0.5) * 26, y); }
      c.stroke();
    }
    // bark: the wall the door goes through, and the roof the comb hangs from
    const wall = (x0: number, x1: number) => {
      const bg = c.createLinearGradient(x0, 0, x1, 0);
      bg.addColorStop(0, '#4a3220'); bg.addColorStop(0.5, '#34200f'); bg.addColorStop(1, '#22140a');
      c.fillStyle = bg; c.fillRect(x0, HY0, x1 - x0, HH);
      for (let i = 0; i < 40; i++) {
        const x = x0 + r() * (x1 - x0);
        c.strokeStyle = `rgba(${10 + r() * 20},${5 + r() * 9},2,${0.35 + r() * 0.45})`; c.lineWidth = 1 + r() * 3;
        c.beginPath(); let y = HY0 - 40 + r() * HH; c.moveTo(x, y);
        for (let k = 0; k < 6; k++) { y += 30 + r() * 50; c.lineTo(x + (r() - 0.5) * 14, y); }
        c.stroke();
      }
    };
    wall(HX0, EN.x);
    c.fillStyle = '#2a190c'; c.fillRect(EN.x, HY0, HW, 44);
    c.fillStyle = '#3a2412'; for (let i = 0; i < 30; i++) c.fillRect(EN.x + r() * HW, HY0 + 36 + r() * 6, 20 + r() * 60, 4);
  });
  comb = sprite(Math.round(HW * CK), Math.round(HH * CK), () => {});
}
function hexPath(c: CanvasRenderingContext2D, x: number, y: number, rr: number): void {
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
function paintCell(c: CanvasRenderingContext2D, i: number): void {
  const x = cx[i], y = cy[i];
  if (!built[i]) {
    if (!working[i]) return;
    hexPath(c, x, y, R - 1); c.strokeStyle = 'rgba(240,190,90,0.6)'; c.lineWidth = 2; c.stroke(); // a wall going up
    return;
  }
  const glow = Math.max(0.3, 1 - Math.hypot(x - EN.x, y - EN.y) / 1300);
  hexPath(c, x, y, R + 0.6); c.fillStyle = `rgb(${90 * glow + 40},${52 * glow + 20},${10 * glow + 6})`; c.fill();
  const k = kind[i], rr = R - 2.6;
  const well = c.createRadialGradient(x, y, 1, x, y, R);
  well.addColorStop(0, '#2b1505'); well.addColorStop(0.8, '#5a300c'); well.addColorStop(1, '#8a5416');
  hexPath(c, x, y, rr); c.fillStyle = well; c.fill();
  c.save(); c.clip();
  if (k === HONEY) { // a white wax cap over ripe honey
    const f = c.createRadialGradient(x - 4, y - 5, 1, x, y, R); f.addColorStop(0, '#fff1c4'); f.addColorStop(0.6, '#eecb7c'); f.addColorStop(1, '#c9953e');
    c.fillStyle = f; c.fillRect(x - R, y - R, R * 2, R * 2);
  } else if (k === PUPA) { // a tan, breathing cap over a pupa
    const f = c.createRadialGradient(x - 3, y - 4, 1, x, y, R); f.addColorStop(0, '#d8a865'); f.addColorStop(1, '#a8743a');
    c.fillStyle = f; c.fillRect(x - R, y - R, R * 2, R * 2);
    c.fillStyle = 'rgba(90,50,14,0.35)'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + Math.sin(i * 3 + j * 2) * 6, y + Math.cos(i * 5 + j * 3) * 6, 1, 0, TAU); c.fill(); }
  } else if (k === NECTAR) { // wet and bright when new, deeper as it ripens
    const top = y + rr - lvl[i] * rr * 2, rp = Math.min(1, ripe[i]);
    const f = c.createLinearGradient(0, top, 0, y + rr);
    f.addColorStop(0, rp > 0.66 ? '#f2b84a' : '#ffd66a'); f.addColorStop(1, rp > 0.66 ? '#b06c0c' : rp > 0.33 ? '#d0800e' : '#e89010');
    c.fillStyle = f; c.fillRect(x - R, top, R * 2, R * 2);
    c.fillStyle = 'rgba(255,250,220,0.7)'; c.fillRect(x - R, top, R * 2, 1.6);
  } else if (k === POLLEN) { // packed, matt, and the colour of the plant it came from
    const top = y + rr - lvl[i] * rr * 2;
    c.fillStyle = FLOWERS[col[i]].pollen; c.fillRect(x - R, top, R * 2, R * 2);
    c.fillStyle = 'rgba(255,255,255,0.16)'; for (let j = 0; j < 9; j++) { const py = top + 2 + ((j * 7.3) % (rr * 2)); c.beginPath(); c.arc(x + Math.sin(i + j * 2.4) * rr * 0.8, py, 1.5, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x - R, y + rr * 0.5, R * 2, R);
  } else if (k === EGG) { c.strokeStyle = '#fff7e2'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 2, y + 3); c.lineTo(x + 3, y - 3); c.stroke(); }
  else if (k === LARVA) { // a white grub curled in a C, growing until it fills the cell
    const t = Math.min(1, age[i] / 6), cr = 2.6 + t * 4.2;
    c.strokeStyle = '#fbf2dc'; c.lineWidth = 2.4 + t * 3.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, cr, 0.5, 5.4); c.stroke();
    if (t > 0.4) { c.strokeStyle = 'rgba(160,120,70,0.5)'; c.lineWidth = 0.8; for (let j = 0; j < 6; j++) { const a = 0.8 + j * 0.75; c.beginPath(); c.moveTo(x + Math.cos(a) * (cr - 2.5), y + Math.sin(a) * (cr - 2.5)); c.lineTo(x + Math.cos(a) * (cr + 2.5), y + Math.sin(a) * (cr + 2.5)); c.stroke(); } }
  } else if (k === EMPTY && dirt[i]) { c.fillStyle = 'rgba(200,170,120,0.5)'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + Math.sin(i + j * 2.1) * 7, y + Math.cos(i * 2 + j * 1.7) * 7, 1.4, 0, TAU); c.fill(); } }
  c.restore();
}

function drawHive(now: number): void {
  const s = HP.s * view.z, el = sunEl(), day = isDay();
  g.save();
  g.beginPath(); g.rect(HP.x, HP.y, HP.w, HP.h); g.clip();
  g.fillStyle = '#190e07'; g.fillRect(HP.x, HP.y, HP.w, HP.h);
  g.translate(HP.x, HP.y); g.scale(s, s); g.translate(-view.x, -view.y);

  const cc = comb!.getContext('2d')!;
  let any = false;
  for (let i = 0; i < N; i++) if (changed[i]) { if (!any) { cc.setTransform(CK, 0, 0, CK, -HX0 * CK, -HY0 * CK); any = true; } paintCell(cc, i); changed[i] = 0; }
  g.fillStyle = '#34200f'; g.fillRect(HX0 - 2000, HY0 - 1000, 2000 + (EN.x - HX0), HH + 3000); // bark, on past the painted piece
  g.fillStyle = '#2a190c'; g.fillRect(EN.x, HY0 - 1000, 4000, 1010);
  g.drawImage(hollow!, HX0, HY0, HW, HH);

  // The door, and the daylight that comes through it.
  const sky = day ? `rgb(${mix(250, 190, el)},${mix(170, 225, el)},${mix(90, 250, el)})` : '#1a2a5c';
  g.fillStyle = sky; g.beginPath(); g.ellipse(EN.x - 38, EN.y, 44, 34, 0, 0, TAU); g.fill();
  const hg = g.createLinearGradient(HX0, 0, EN.x, 0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(20,10,4,0.55)');
  g.fillStyle = hg; g.beginPath(); g.ellipse(EN.x - 38, EN.y, 44, 34, 0, 0, TAU); g.fill();
  g.drawImage(comb!, HX0, HY0, HW, HH);
  if (day) { // daylight spills in and falls off across the comb
    g.globalCompositeOperation = 'lighter';
    const lg = g.createRadialGradient(EN.x - 20, EN.y, 10, EN.x + 60, EN.y, 620);
    lg.addColorStop(0, `rgba(255,214,130,${0.3 + 0.4 * el})`); lg.addColorStop(0.3, `rgba(255,180,80,${0.07 + 0.1 * el})`); lg.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = lg; g.fillRect(EN.x, EN.y - 640, 700, 1280);
    g.globalCompositeOperation = 'source-over';
  }

  // Each dance leaves its figure glowing on the comb. The one being explained is drawn again, over the bees.
  const f = featured();
  for (const b of S.bees) if (b.dance && !b.out && b !== f) figure(b, false);

  // The bees.
  for (const b of S.bees) if (!b.out) {
    const sp = b.queen ? BEE.queen : b.load === 2 ? BEE.pollen[b.k] : BEE.plain;
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    if (b.fan) { g.fillStyle = `rgba(255,250,235,${0.16 + 0.1 * Math.sin(now * 60 + b.id)})`; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(-3, k * 12, 15, 9, k * 0.9, 0, TAU); g.fill(); } }
    if (b.load === 1) { g.fillStyle = '#ffd66a'; g.beginPath(); g.arc(18.5, 0, 2.4, 0, TAU); g.fill(); } // a drop of nectar at her mouth
    g.drawImage(sp, b.queen ? -40 : -30, -22, sp.width / BS, 44);
    g.restore();
  }
  for (const e of sparks) { // a bee chewing her way out, a cell finished
    const t = (now - e.t) / 1.2;
    g.strokeStyle = `rgba(255,${e.what === 'born' ? 255 : 220},${e.what === 'born' ? 255 : 150},${1 - t})`; g.lineWidth = 2.5;
    g.beginPath(); g.arc(e.x, e.y, 10 + t * 26, 0, TAU); g.stroke();
  }
  if (f) figure(f, true);
  if (picked && !picked.out) ring(picked.x, picked.y, picked.queen ? 34 : 26, now);
  g.restore();

  g.save();
  g.beginPath(); g.rect(HP.x, HP.y, HP.w, HP.h); g.clip();
  if (!day) { g.fillStyle = 'rgba(6,8,30,0.5)'; g.fillRect(HP.x, HP.y, HP.w, HP.h); }
  const v = g.createRadialGradient(HP.x + HP.w / 2, HP.y + HP.h / 2, Math.min(HP.w, HP.h) * 0.45, HP.x + HP.w / 2, HP.y + HP.h / 2, Math.max(HP.w, HP.h) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,0,0.55)');
  g.fillStyle = v; g.fillRect(HP.x, HP.y, HP.w, HP.h);
  if (picked) lifeStrip(now);
  g.restore();
}
/** The figure a dancer traces. Explained: straight up stands for the sun, and the run leans from it as the flowers lie from the sun. */
function figure(b: Bee, on: boolean): void {
  const d = b.dance!;
  g.save(); g.translate(d.ox, d.oy); g.lineCap = 'round';
  if (d.round) {
    g.strokeStyle = on ? 'rgba(255,240,180,0.95)' : 'rgba(255,236,170,0.4)'; g.lineWidth = on ? 3 : 1.6;
    g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke(); g.restore(); return;
  }
  const h = d.len / 2, w = Math.min(h, 24), a = norm(d.ang);
  const run = (): void => {
    g.save(); g.rotate(d.ang);
    g.beginPath(); for (let i = 0; i <= 40; i++) { const y = h - (i / 40) * d.len, x = Math.sin(i * 1.5) * 3.2; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
    if (on) { g.beginPath(); g.moveTo(-6, -h + 8); g.lineTo(0, -h - 3); g.lineTo(6, -h + 8); g.stroke(); }
    g.globalAlpha *= 0.55;
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(0, 0, w, h, 0, -Math.PI / 2, Math.PI / 2, k < 0); g.stroke(); }
    g.restore();
  };
  if (!on) { g.strokeStyle = 'rgba(255,236,170,0.4)'; g.lineWidth = 1.6; run(); g.restore(); return; }
  const up = h + 46, r0 = Math.min(38, h + 4);
  for (const pass of [0, 1]) { // dark underneath so that it reads over the bees
    g.strokeStyle = pass ? 'rgba(255,255,255,0.95)' : 'rgba(20,8,0,0.55)'; g.lineWidth = pass ? 2 : 6;
    g.setLineDash([5, 7]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -up); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(0, 0, r0, -Math.PI / 2, -Math.PI / 2 + a, a < 0); g.stroke();
    g.strokeStyle = pass ? 'rgba(255,232,150,1)' : 'rgba(20,8,0,0.55)'; g.lineWidth = pass ? 3.2 : 7.5;
    run();
  }
  g.fillStyle = 'rgba(20,8,0,0.6)'; g.beginPath(); g.arc(0, -up - 14, 17, 0, TAU); g.fill();
  sunGlyph(0, -up - 14, 9.5);
  g.restore();
}
const norm = (a: number) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
function sunGlyph(x: number, y: number, r: number): void {
  g.fillStyle = '#ffd66a'; g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.fill();
  g.strokeStyle = '#ffd66a'; g.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85); g.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); g.stroke(); }
}

// ---- A picked bee shows the five jobs of a worker's life, with hers lit ----
const JOBS: Role[] = ['clean', 'nurse', 'house', 'guard', 'forage'];
function lifeStrip(now: number): void {
  const b = picked!, r = clamp(HP.w / 24, 15, 22), gap = r * 2 + 10;
  const x0 = HP.x + HP.w / 2 - gap * 2, y = HP.y + HP.h - r - 14;
  const mine = role(b);
  const a = Math.min(1, (now - pickedAt) * 4);
  g.globalAlpha = a;
  if (b.queen) { glyphDisc(HP.x + HP.w / 2, y, r, true); crown(HP.x + HP.w / 2, y, r); g.globalAlpha = 1; return; }
  g.strokeStyle = 'rgba(255,230,170,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + gap * 4, y); g.stroke();
  JOBS.forEach((j, i) => {
    const on = j === mine;
    const x = x0 + i * gap;
    glyphDisc(x, y, on ? r * 1.12 : r, on);
    g.save(); g.translate(x, y); g.scale(r / 20, r / 20); g.globalAlpha = a * (on ? 1 : 0.8);
    if (j === 'clean') { hexPath(g, 0, 0, 11); g.strokeStyle = '#8a5416'; g.lineWidth = 2.4; g.stroke(); star(6, -6, 5); }
    else if (j === 'nurse') { hexPath(g, 0, 0, 12); g.fillStyle = '#5a300c'; g.fill(); g.strokeStyle = '#fbf2dc'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 5, 0.5, 5.4); g.stroke(); }
    else if (j === 'house') { hexPath(g, 0, 0, 12); g.fillStyle = '#f0a020'; g.fill(); g.fillStyle = '#fff1c4'; g.fillRect(-10, -12, 20, 9); hexPath(g, 0, 0, 12); g.strokeStyle = '#8a5416'; g.lineWidth = 2; g.stroke(); }
    else if (j === 'guard') { g.fillStyle = '#3a2412'; g.fillRect(-12, -12, 24, 24); g.fillStyle = '#bfe2ff'; g.beginPath(); g.ellipse(0, 1, 7, 9, 0, 0, TAU); g.fill(); }
    else g.drawImage(HEAD[b.mem ? b.mem.k : 1], -14, -14, 28, 28);
    g.restore();
  });
  g.globalAlpha = 1;
}
function glyphDisc(x: number, y: number, r: number, on: boolean): void {
  g.fillStyle = on ? 'rgba(255,246,220,0.96)' : 'rgba(214,190,150,0.5)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  if (on) { g.strokeStyle = '#f0a020'; g.lineWidth = 3; g.stroke(); }
}
function star(x: number, y: number, r: number): void {
  g.strokeStyle = '#f0a020'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
}
function crown(x: number, y: number, r: number): void {
  const s = r / 20;
  g.fillStyle = '#f0a020'; g.beginPath();
  g.moveTo(x - 11 * s, y + 7 * s); g.lineTo(x - 12 * s, y - 6 * s); g.lineTo(x - 5 * s, y); g.lineTo(x, y - 9 * s); g.lineTo(x + 5 * s, y); g.lineTo(x + 12 * s, y - 6 * s); g.lineTo(x + 11 * s, y + 7 * s);
  g.closePath(); g.fill();
}

// ---- Sound: the hum of the tree, the buzz of a waggle run, a note when a bee is born ----
let ac: AudioContext | null = null, master: GainNode | null = null, hum: GainNode | null = null, soundOn = true;
function startSound(): void {
  if (ac) return;
  try {
    ac = new AudioContext();
    master = ac.createGain(); master.gain.value = soundOn ? 1 : 0; master.connect(ac.destination);
    hum = ac.createGain(); hum.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    for (const f of [118, 121.5, 236, 241]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); }
    lp.connect(hum); hum.connect(master);
  } catch { ac = null; }
}
function note(freq: number, vol: number, len: number, type: OscillatorType = 'sine'): void {
  if (!ac || !master) return;
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.value = freq;
  v.gain.setValueAtTime(0, ac.currentTime); v.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len);
  o.connect(v); v.connect(master); o.start(); o.stop(ac.currentTime + len + 0.05);
}
function buzz(): void { // the dancer's own sound: short pulses, near 250 beats a second
  if (!ac || !master) return;
  const o = ac.createOscillator(), v = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = 250; m.type = 'square'; m.frequency.value = 13; mg.gain.value = 0.02;
  v.gain.value = 0.02; m.connect(mg); mg.connect(v.gain);
  v.gain.setValueAtTime(0.02, ac.currentTime); v.gain.setValueAtTime(0.0001, ac.currentTime + 0.9);
  o.connect(v); v.connect(master); o.start(); m.start(); o.stop(ac.currentTime + 1); m.stop(ac.currentTime + 1);
}
$('sound').onclick = () => {
  startSound();
  soundOn = !soundOn;
  if (master) master.gain.value = soundOn ? 1 : 0;
  $('sound').style.opacity = soundOn ? '1' : '0.4';
};

// ---- Touch ----
// In the garden: a seed button chooses, the sun drags, a bee is picked, anywhere else plants.
// In the tree: drag to move about, pinch or wheel to come closer, tap a bee to pick her.
const touches = new Map<number, { x: number; y: number; x0: number; y0: number; moved: boolean; mode: 'sun' | 'pan' | 'tap' }>();
let pinch = 0;
const inGarden = (x: number, y: number) => x >= GP.x && x < GP.x + GP.w && y >= GP.y && y < GP.y + GP.h;

function dragSun(px: number, py: number): void {
  const p = gardenXY(px, py);
  const a = (bearing(p.x, p.y) + 360) % 360; // the sun and the moon both cross by the south
  const t = clamp((a - 90) / 180, 0.005, 0.995);
  const was = S.clock;
  S.clock = Math.floor(S.clock) + (isDay() ? t * LIGHT : LIGHT + t * (1 - LIGHT) * 0.999);
  for (const p of S.patches) p.born += S.clock - was; // turning the sun does not age the flowers, or un-grow them
}
canvas.addEventListener('pointerdown', (e) => {
  startSound();
  canvas.setPointerCapture(e.pointerId);
  let mode: 'sun' | 'pan' | 'tap' = 'tap';
  if (inGarden(e.clientX, e.clientY)) {
    const p = gardenXY(e.clientX, e.clientY), sun = compass(isDay() ? sunAz() : sunAz() - 180, 100);
    if (Math.hypot(p.x - sun.x, p.y - sun.y) < 24) mode = 'sun';
  } else mode = 'pan';
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, mode });
  const pans = [...touches.values()].filter((o) => o.mode === 'pan');
  if (pans.length === 2) pinch = Math.hypot(pans[0].x - pans[1].x, pans[0].y - pans[1].y);
});
canvas.addEventListener('pointermove', (e) => {
  const t = touches.get(e.pointerId);
  if (!t) return;
  const dx = e.clientX - t.x, dy = e.clientY - t.y;
  t.x = e.clientX; t.y = e.clientY;
  if (Math.hypot(t.x - t.x0, t.y - t.y0) > 9) t.moved = true;
  if (t.mode === 'sun') return dragSun(t.x, t.y);
  if (t.mode !== 'pan') return;
  const pans = [...touches.values()].filter((o) => o.mode === 'pan'); // only fingers in the tree pinch; one in the garden is someone else's
  if (pans.length >= 2) {
    const [a, b] = pans;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch);
    pinch = d;
  } else if (t.moved) { auto = false; view.x -= dx / (HP.s * view.z); view.y -= dy / (HP.s * view.z); clampView(); }
});
const lift = (e: PointerEvent) => {
  const t = touches.get(e.pointerId);
  touches.delete(e.pointerId);
  pinch = 0;
  if (!t || t.moved || t.mode === 'sun') return;
  tap(t.x, t.y);
};
canvas.addEventListener('pointerup', lift);
canvas.addEventListener('pointercancel', (e) => { touches.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (!inGarden(e.clientX, e.clientY)) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
function zoomAt(px: number, py: number, k: number): void {
  const before = hiveXY(px, py);
  view.z = clamp(view.z * k, 1, 3.6);
  auto = view.z <= fit().z * 1.02;
  const s = HP.s * view.z;
  view.x = before.x - (px - HP.x) / s; view.y = before.y - (py - HP.y) / s;
  clampView();
}
function tap(px: number, py: number): void {
  if (inGarden(px, py)) {
    for (let k = 0; k < FLOWERS.length; k++) { const q = seedSpot(k); if (Math.hypot(px - q.x, py - q.y) < q.r + 4) { seed = k; note(520 + k * 60, 0.05, 0.25); return; } }
    const p = gardenXY(px, py);
    let best: Bee | null = null, bd = 7;
    for (const b of S.bees) if (b.out) { const d = Math.hypot(b.gx - p.x, b.gy - p.y); if (d < bd) { bd = d; best = b; } }
    if (best) return pick(best);
    if (plant(p.x, p.y, seed)) { note(330, 0.07, 0.5, 'triangle'); note(495, 0.05, 0.7, 'triangle'); }
    return;
  }
  const p = hiveXY(px, py);
  let best: Bee | null = null, bd = 30 / Math.sqrt(view.z) + 6;
  for (const b of S.bees) if (!b.out) { const d = Math.hypot(b.x - p.x, b.y - p.y) - (b.dance ? 8 : 0) - (b.queen ? 10 : 0); if (d < bd) { bd = d; best = b; } }
  pick(best);
}
function pick(b: Bee | null): void {
  picked = b === picked ? null : b;
  pickedAt = performance.now() / 1000;
  if (picked) note(picked.queen ? 392 : 660, 0.05, 0.3);
}

// ---- Leaving, keeping, and every frame ----
const veil = $('veil');
$('home').onclick = () => {
  save();
  veil.style.background = '#4f9a5c';
  veil.classList.remove('open');
  setTimeout(() => { window.location.href = '../../index.html#from-hive'; }, 1500);
};
window.addEventListener('pageshow', (e) => { if (e.persisted) window.location.reload(); });
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('resize', layout);
setInterval(save, 15000);
requestAnimationFrame(() => veil.classList.add('open'));

const sparks: { what: string; x: number; y: number; t: number }[] = [];
let last = performance.now(), simNow = 0, lastBuzz = 0;
function frame(t: number): void {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  const now = t / 1000;
  for (let i = 0; i < SPEED; i++) { simNow += dt; step(dt, simNow); }
  for (const e of S.events) {
    if (e.what === 'born') { sparks.push({ ...e, t: now }); note(880 + rnd() * 220, 0.05, 0.9); }
    else if (e.what === 'built') { sparks.push({ ...e, t: now }); note(196, 0.03, 0.3, 'triangle'); }
    else if (e.what === 'wag' && now - lastBuzz > 1.2 && SPEED === 1) { lastBuzz = now; buzz(); }
  }
  S.events.length = 0;
  while (sparks.length && now - sparks[0].t > 1.2) sparks.shift();
  if (picked && picked.dead) picked = null;
  if (hum && ac) hum.gain.setTargetAtTime(0.012 + Math.min(0.03, (count.bees - count.out) * 0.00012) * (isDay() ? 1 : 0.5), ac.currentTime, 0.5);
  if (auto) { const f = fit(), k = Math.min(1, dt * 3); view.z = mix(view.z, f.z, k); view.x = mix(view.x, f.x, k); view.y = mix(view.y, f.y, k); clampView(); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawHive(now);
  drawGarden(now);
  // the bark between the two panes
  g.fillStyle = '#22140a';
  if (HP.x > 0) g.fillRect(HP.x - 3, 0, 6, H); else g.fillRect(0, HP.y - 3, W, 6);
  requestAnimationFrame(frame);
}
layout();
requestAnimationFrame(frame);

// For looking in from the console, and for the tests.
(window as unknown as { hive: unknown }).hive = { S, count, dayT, pick: (b: Bee) => pick(b), view, patches: (): Patch[] => S.patches, R2 };

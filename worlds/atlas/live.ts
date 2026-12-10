import { doors } from './draw';
import { place, walk } from './draw';

/**
 * The Unfinished Map: whoever is walking on it.
 *
 * Nobody on the map is drawn as a figure. Each is a pair of footprints, or
 * four, that are laid down one after another as they go and fade behind
 * them. Standing still, they are the last prints they made. A person paces
 * or potters about the room they are in; a mouse runs along the wall and
 * stops; a pigeon hops. Each kind leaves its own print.
 *
 * Which room anybody is in is decided by the night's clock, in `main.ts`.
 * This only walks them about inside that room, and walks them through the
 * door when the clock moves them on.
 */

const NS = 'http://www.w3.org/2000/svg';
export type Kind = 'boot' | 'big' | 'stick' | 'bare' | 'cat' | 'hound' | 'hoof' | 'mouse' | 'bird' | 'duck';
export type Mood = 'still' | 'pace' | 'potter' | 'shuffle' | 'prowl' | 'scurry' | 'hop';

export interface Part {
  id: string;
  /** What the map writes beside them, if anything. */
  name: string | null;
  kind: Kind;
  mood: Mood;
  at: string;
  /** Whether the map can see the room they are in. */
  show: boolean;
  colour: string;
  you?: boolean;
  faded?: boolean;
  /** How briskly they go about, against the usual for their kind: 1 if not given. */
  pace?: number;
  /** A word written under the name: hidden, asleep. */
  tag?: string;
}

interface Gait {
  stride: number;
  /** Half the distance between the left prints and the right. */
  gauge: number;
  speed: number;
  /** How many prints are on the ground at once. */
  feet: number;
  shape(left: boolean): string;
}
const boot = (k: number) => `<g transform="scale(${k})"><ellipse cx="2" cy="0" rx="5.2" ry="3"/><circle cx="-5.4" cy="0" r="2.2"/></g>`;
const paw = (k: number) => `<g transform="scale(${k})"><ellipse cx="-0.6" cy="0" rx="2.1" ry="1.9"/><circle cx="2.2" cy="-2.1" r="0.9"/><circle cx="3.3" cy="-0.75" r="0.9"/><circle cx="3.3" cy="0.75" r="0.9"/><circle cx="2.2" cy="2.1" r="0.9"/></g>`;
const GAIT: Record<Kind, Gait> = {
  boot: { stride: 15, gauge: 4.4, speed: 24, feet: 2, shape: () => boot(1) },
  big: { stride: 18, gauge: 5.2, speed: 20, feet: 2, shape: () => boot(1.25) },
  // A shoe, and every other step the mark of a stick out to one side.
  stick: { stride: 10, gauge: 4, speed: 11, feet: 2, shape: (left) => boot(0.95) + (left ? '<circle cx="5" cy="-8" r="1.6"/>' : '') },
  // A bare foot: the sole, and five toes, the big one on the inside.
  bare: {
    stride: 10,
    gauge: 3.2,
    speed: 30,
    feet: 2,
    shape: (left) => `<ellipse cx="-0.5" cy="0" rx="4" ry="2.1"/><circle cx="-4" cy="0" r="1.6"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${4.6 - Math.abs(i - (left ? 3 : 1)) * 0.45}" cy="${-2.2 + i * 1.1}" r="${i === (left ? 4 : 0) ? 0.95 : 0.65}"/>`).join('')}`,
  },
  cat: { stride: 7, gauge: 2, speed: 22, feet: 4, shape: () => paw(0.8) },
  hound: { stride: 12, gauge: 4.2, speed: 16, feet: 4, shape: () => paw(1.5) },
  hoof: { stride: 14, gauge: 4.2, speed: 9, feet: 4, shape: () => '<path d="M-3-2.7Q4.2-3.8 4.2 0Q4.2 3.8-3 2.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' },
  mouse: { stride: 4, gauge: 1.5, speed: 80, feet: 4, shape: () => '<circle cx="0" cy="0" r="0.95"/><circle cx="1.7" cy="0" r="0.5"/>' },
  bird: { stride: 6, gauge: 2.4, speed: 30, feet: 2, shape: () => '<path d="M-2.6 0H4.2M0 0L3.6-3M0 0L3.6 3" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round"/>' },
  duck: { stride: 7, gauge: 3, speed: 10, feet: 2, shape: () => '<path d="M-1.5 0L5-3.8Q6.6 0 5 3.8Z" fill-opacity="0.45" stroke="currentColor" stroke-width="0.8" stroke-linejoin="round"/>' },
};

interface Zone {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
interface Actor {
  part: Part;
  g: SVGGElement;
  feet: SVGGElement;
  lab: SVGGElement;
  wide: number;
  x: number;
  y: number;
  dir: number;
  left: boolean;
  since: number;
  queue: SVGGElement[];
  route: number[][];
  speed: number;
  wait: number;
  /** While walking from one room to the next, the prints left behind stay where they are. */
  trail: SVGGElement | null;
  room: string;
  zone: Zone;
  flip: boolean;
}

const actors = new Map<string, Actor>();
let layer: SVGSVGElement | null = null;
let trails: SVGGElement;
let fading: SVGGElement;
let figures: SVGGElement;
let last = 0;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const make = (cls = ''): SVGGElement => {
  const g = document.createElementNS(NS, 'g');
  if (cls) g.setAttribute('class', cls);
  return g;
};

/** The part of a room somebody keeps to. People who share a room are given a share of it each, so that their names stay apart. */
function zoneOf(part: Part, slot: number, of: number): Zone {
  const p = place(part.at);
  const short = p.h < 60;
  if (!part.name) return { x0: p.x + 11, y0: p.y + 11, x1: p.x + p.w - 11, y1: p.y + p.h - 11 };
  let x0 = p.x + 22;
  let x1 = p.x + p.w - 22;
  let y0 = p.y + (short ? 24 : 40);
  let y1 = p.y + p.h - (short ? 12 : 30);
  if (of > 1) {
    // A tall room is shared out in two rows; any room, in as many columns as it then needs.
    const rows = !short && p.h >= 140 ? 2 : 1;
    const cols = Math.ceil(of / rows);
    const cw = (x1 - x0) / cols;
    x0 += Math.floor(slot / rows) * cw + 4;
    x1 = x0 + cw - 8;
    if (rows === 2) {
      const ym = (y0 + y1) / 2;
      if (slot % 2 === 0) y1 = ym - 14;
      else y0 = ym + 14;
    }
  }
  // Nobody goes so near the edge of their share that their name hangs out of it.
  const half = (part.name.length * 13 * 0.5 + 10) / 2 - 16;
  const cx = (x0 + x1) / 2;
  x0 = Math.min(cx, x0 + Math.max(0, half));
  x1 = Math.max(cx, x1 - Math.max(0, half));
  return { x0, y0, x1: Math.max(x1, x0 + 2), y1: Math.max(y1, y0 + 2) };
}
const within = (z: Zone): [number, number] => [rnd(z.x0, z.x1), rnd(z.y0, z.y1)];
const centre = (z: Zone): [number, number] => [(z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2];

/** Puts one print on the ground. The oldest one lifts: it stays as part of a trail, or fades. */
function lay(a: Actor): void {
  const gait = GAIT[a.part.kind];
  const g = make('print');
  g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${((a.dir * 180) / Math.PI).toFixed(0)}) translate(0 ${a.left ? -gait.gauge : gait.gauge})`);
  g.style.color = a.part.colour;
  g.innerHTML = gait.shape(a.left);
  a.left = !a.left;
  a.feet.appendChild(g);
  a.queue.push(g);
  while (a.queue.length > gait.feet) {
    const old = a.queue.shift()!;
    if (a.trail) a.trail.appendChild(old);
    else if (a.g.style.display === 'none') old.remove();
    else {
      fading.appendChild(old);
      old.classList.add('gone');
      window.setTimeout(() => old.remove(), 3600);
    }
  }
}
/** Stands somebody where they are, feet together, with nothing behind them. */
function stand(a: Actor): void {
  for (const q of a.queue) q.remove();
  a.queue = [];
  const gait = GAIT[a.part.kind];
  const [x, y] = [a.x, a.y];
  for (let i = gait.feet / 2 - 1; i >= 0; i--) {
    a.x = x - Math.cos(a.dir) * gait.stride * i;
    a.y = y - Math.sin(a.dir) * gait.stride * i;
    lay(a);
    lay(a);
  }
  a.x = x;
  a.y = y;
}

function pause(mood: Mood): number {
  switch (mood) {
    case 'pace':
      return rnd(0.7, 1.8);
    case 'potter':
      return rnd(2, 6);
    case 'shuffle':
      return rnd(4, 9);
    case 'prowl':
      return rnd(1, 5);
    case 'scurry':
      return rnd(0.4, 4);
    case 'hop':
      return rnd(0.6, 3);
    default:
      return 1e9;
  }
}
/** Where somebody goes next, of their own accord, inside the room they are in. */
function next(a: Actor): void {
  const z = a.zone;
  const [cx, cy] = centre(z);
  let to: [number, number];
  switch (a.part.mood) {
    case 'pace':
      a.flip = !a.flip;
      to = z.x1 - z.x0 >= z.y1 - z.y0 ? [a.flip ? z.x0 : z.x1, cy + rnd(-3, 3)] : [cx + rnd(-3, 3), a.flip ? z.y0 : z.y1];
      break;
    case 'shuffle':
      to = [Math.min(z.x1, Math.max(z.x0, cx + rnd(-9, 9))), Math.min(z.y1, Math.max(z.y0, cy + rnd(-7, 7)))];
      break;
    case 'scurry': {
      // Along a wall, as mice go.
      const side = Math.floor(rnd(0, 4));
      to = side === 0 ? [rnd(z.x0, z.x1), z.y0] : side === 1 ? [z.x1, rnd(z.y0, z.y1)] : side === 2 ? [rnd(z.x0, z.x1), z.y1] : [z.x0, rnd(z.y0, z.y1)];
      break;
    }
    case 'hop':
      to = [Math.min(z.x1, Math.max(z.x0, a.x + rnd(-30, 30))), Math.min(z.y1, Math.max(z.y0, a.y + rnd(-14, 14)))];
      break;
    case 'still':
      a.wait = 1e9;
      return;
    default:
      to = within(z);
  }
  a.route = [to];
  a.speed = GAIT[a.part.kind].speed * (a.part.pace ?? 1);
}

function tick(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const a of actors.values()) {
    if (a.route.length) {
      const gait = GAIT[a.part.kind];
      const [tx, ty] = a.route[0];
      const dist = Math.hypot(tx - a.x, ty - a.y);
      const move = a.speed * dt;
      if (dist > 0.01) a.dir = Math.atan2(ty - a.y, tx - a.x);
      if (dist <= move) {
        a.x = tx;
        a.y = ty;
        a.since += dist;
        a.route.shift();
      } else {
        a.x += ((tx - a.x) / dist) * move;
        a.y += ((ty - a.y) / dist) * move;
        a.since += move;
      }
      while (a.since >= gait.stride) {
        a.since -= gait.stride;
        lay(a);
      }
      if (!a.route.length) {
        // Arrived: the other foot comes up beside the first.
        lay(a);
        a.since = 0;
        a.trail = null;
        a.wait = pause(a.part.mood) / (a.part.pace ?? 1);
      }
      const short = place(a.room).h < 60;
      a.lab.setAttribute('transform', short ? `translate(${(a.x + a.wide / 2 + 13).toFixed(1)} ${(a.y - 21).toFixed(1)})` : `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
    } else {
      a.wait -= dt;
      if (a.wait <= 0) next(a);
    }
  }
  requestAnimationFrame(tick);
}

function label(a: Actor): void {
  const p = a.part;
  const size = p.you ? 15 : p.kind === 'boot' || p.kind === 'big' ? 13 : 11.5;
  const name = (p.name ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  a.wide = name.length * size * 0.5 + 10;
  a.lab.innerHTML = name
    ? `<rect x="${-a.wide / 2}" y="11" width="${a.wide}" height="${size + 4}" rx="3" fill="#eedfb8" opacity="0.84"/><text x="0" y="${12 + size * 0.86}" text-anchor="middle" font-size="${size}" font-style="italic" font-weight="${p.you ? 'bold' : 'normal'}" fill="${p.colour}">${name}</text>${p.tag ? `<text x="0" y="${26 + size}" text-anchor="middle" font-size="11" font-style="italic" fill="#8a3324">${p.tag}</text>` : ''}`
    : '';
  const short = place(a.room).h < 60;
  a.lab.setAttribute('transform', short ? `translate(${(a.x + a.wide / 2 + 13).toFixed(1)} ${(a.y - 21).toFixed(1)})` : `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
}

/** Takes everybody off the sheet. */
export function clear(): void {
  for (const a of actors.values()) a.g.remove();
  actors.clear();
  if (layer) {
    trails.innerHTML = '';
    fading.innerHTML = '';
  }
}

/**
 * Sets out who is where at this tick of the night. Anybody whose room has
 * changed walks there through the door, if `walked` says the clock has just
 * moved, and leaves a trail that lasts three ticks.
 */
export function stage(svg: SVGSVGElement, cast: Part[], now: number, walked: boolean, seen: (room: string) => boolean): void {
  if (!layer) {
    layer = svg;
    trails = make();
    fading = make();
    figures = make();
    svg.append(trails, fading, figures);
    last = performance.now();
    requestAnimationFrame(tick);
  }
  for (const g of Array.from(trails.children) as SVGGElement[]) {
    const age = now - Number(g.dataset.tick);
    if (age < 0 || age > 2) g.remove();
    else g.setAttribute('opacity', String([0.85, 0.42, 0.2][age]));
  }
  for (const [id, a] of actors)
    if (!cast.some((p) => p.id === id)) {
      a.g.remove();
      actors.delete(id);
    }
  // Those with names share out the room between them. The reader comes first.
  const named = new Map<string, string[]>();
  for (const p of cast) if (p.name && p.show) named.set(p.at, [...(named.get(p.at) ?? []), p.id]);

  for (const part of cast) {
    const mates = named.get(part.at) ?? [];
    const zone = zoneOf(part, Math.max(0, mates.indexOf(part.id)), Math.max(1, mates.length));
    let a = actors.get(part.id);
    const target = part.you || part.mood === 'still' || part.mood === 'shuffle' ? centre(zone) : within(zone);
    if (!a) {
      const g = make('actor');
      const feet = make();
      const lab = make('lab');
      g.append(feet, lab);
      figures.appendChild(g);
      a = { part, g, feet, lab, wide: 0, x: target[0], y: target[1], dir: -Math.PI / 2, left: true, since: 0, queue: [], route: [], speed: 0, wait: rnd(0.3, 2.5), trail: null, room: part.at, zone, flip: Math.random() < 0.5 };
      actors.set(part.id, a);
      a.g.style.display = part.show ? '' : 'none';
      stand(a);
    } else if (a.room !== part.at) {
      const door = doors().find((d) => (d.a === a!.room && d.b === part.at) || (d.b === a!.room && d.a === part.at));
      a.part = part;
      if (walked && door && (seen(a.room) || seen(part.at))) {
        const line = walk(a.room, part.at);
        a.route = [...line.slice(1, -1), target];
        let len = 0;
        let [px, py] = [a.x, a.y];
        for (const [x, y] of a.route) {
          len += Math.hypot(x - px, y - py);
          [px, py] = [x, y];
        }
        a.speed = Math.max(GAIT[part.kind].speed, len / 1.3);
        a.trail = make();
        a.trail.dataset.tick = String(now);
        a.trail.setAttribute('opacity', '0.85');
        trails.appendChild(a.trail);
        a.room = part.at;
      } else {
        a.room = part.at;
        a.route = [];
        a.trail = null;
        [a.x, a.y] = target;
        a.wait = pause(part.mood);
        stand(a);
      }
    }
    a.part = part;
    a.zone = zone;
    if (part.mood === 'still' && !a.trail) a.route = [];
    else if (a.wait > 100) a.wait = rnd(0.4, 2);
    // Somebody whose share of the room has moved goes to it without waiting.
    if (!a.route.length && part.mood !== 'still' && (a.x < zone.x0 - 6 || a.x > zone.x1 + 6 || a.y < zone.y0 - 6 || a.y > zone.y1 + 6)) {
      a.route = [target];
      a.speed = GAIT[part.kind].speed * 2;
    }
    if (part.mood === 'still' && !a.trail && (a.x < zone.x0 - 6 || a.x > zone.x1 + 6 || a.y < zone.y0 - 6 || a.y > zone.y1 + 6)) {
      [a.x, a.y] = target;
      stand(a);
    }
    a.g.style.display = part.show ? '' : 'none';
    a.g.setAttribute('opacity', part.faded ? '0.45' : '1');
    label(a);
  }
}

/** Where everybody is at this instant, for checking. */
export const where = () => Array.from(actors.values()).map((a) => ({ id: a.part.id, room: a.room, x: Math.round(a.x), y: Math.round(a.y), shown: a.g.style.display !== 'none', prints: a.queue.length }));

import type { Chapter, Door, Place } from './types';

/**
 * The Unfinished Map: the sheet itself.
 *
 * It is drawn the way a surveyor would set out a place: rooms sharing their
 * walls, the walls thick and inked in, doors as openings with the swing of
 * the leaf, stairs as flights of treads, and a little of what stands in each
 * room. Streets and yards have no walls; tents have canvas. The sheet is old
 * parchment and the hand wanders slightly.
 *
 * A room is drawn only once the map has been carried into it. A room it
 * merely knows is there is a ghost: dashed walls and nothing inside.
 *
 * Whoever is walking on the map is not drawn here. They are in `live.ts`,
 * on a second sheet laid over this one, because they do not keep still.
 */

export const INK = '#3b2a1a';
export const RED = '#8a3324';
export const FLOOR = '#eedfb8';
export const WATER = '#4d6a78';
/** The size of the sheet. */
export let W = 1400;
export let H = 1064;

/** The chapter whose sheet is on the desk. */
let C: Chapter;
export function use(c: Chapter): void {
  C = c;
  [W, H] = c.sheet.size ?? [1400, 1064];
}
export const place = (id: string): Place => C.places.find((p) => p.id === id)!;
export const doors = (): Door[] => C.doors;
const mid = (p: Place): [number, number] => [p.x + p.w / 2, p.y + p.h / 2];
/** Whether a place has walls to put a door in. */
const walled = (p: Place) => p.kind !== 'street';

/** The line a way takes from one room's wall to the other's: a point, where they share a wall; a flight, where a stair joins two plans. */
export function way(d: Door): number[][] {
  if (d.path) return d.path;
  const a = place(d.a);
  const b = place(d.b);
  const x0 = Math.max(a.x, b.x);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y0 = Math.max(a.y, b.y);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  if (x1 - x0 > 20) {
    const x = (x0 + x1) / 2;
    return a.y < b.y ? [[x, a.y + a.h], [x, b.y]] : [[x, a.y], [x, b.y + b.h]];
  }
  const y = (y0 + y1) / 2;
  return a.x < b.x ? [[a.x + a.w, y], [b.x, y]] : [[a.x, y], [b.x + b.w, y]];
}
/** The whole walk from the middle of one room to the middle of the next. */
export function walk(from: string, to: string): number[][] {
  const d = C.doors.find((x) => (x.a === from && x.b === to) || (x.a === to && x.b === from));
  if (!d) return [mid(place(from)), mid(place(to))];
  const line = way(d);
  const through = d.a === from ? line : [...line].reverse();
  return [mid(place(from)), ...through, mid(place(to))];
}

export interface View {
  /** Ways that are not there at present. */
  gone?: (d: Door) => boolean;
  /** Rooms the map has been carried into, and rooms it only knows are there. */
  ink: Set<string>;
  faint: Set<string>;
  /** Rooms drawn for the first time just now. */
  fresh: Set<string>;
  /** Rooms shut up or taken down. */
  struck: Set<string>;
  know: string[];
  /** Where the reader may go from here. */
  moves: string[];
}

const DEFS = `<defs>
  <filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter>
  <filter id="stain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.27  0 0 0 0 0.1  0 0 0 0.55 -0.16"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 0.16 0"/></filter>
  <radialGradient id="edge" cx="50%" cy="50%" r="72%"><stop offset="62%" stop-color="#5a3c18" stop-opacity="0"/><stop offset="100%" stop-color="#5a3c18" stop-opacity="0.5"/></radialGradient>
  <pattern id="stone" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#4a3522"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1f140b" stroke-width="2.2"/></pattern>
  <pattern id="cobble" width="22" height="16" patternUnits="userSpaceOnUse"><path d="M2 5q4-4 9 0M13 12q4-4 8 0M1 13q3-3 6 0" fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.3"/></pattern>
  <pattern id="slate" width="18" height="9" patternUnits="userSpaceOnUse"><path d="M0 9h18M0 4.5h18M6 0v4.5M15 4.5v4.5" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.28"/></pattern>
  <pattern id="boards" width="40" height="11" patternUnits="userSpaceOnUse"><path d="M0 11h40M0 5.5h40M12 0v5.5M30 5.5v5.5" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.32"/></pattern>
  <pattern id="sand" width="26" height="20" patternUnits="userSpaceOnUse"><path d="M3 4h.1M14 9h.1M22 3h.1M8 15h.1M19 17h.1" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity="0.3"/></pattern>
  <pattern id="grass" width="24" height="18" patternUnits="userSpaceOnUse"><path d="M4 8l1-4M6 8l1-3M16 15l1-4M18 15l1-3" fill="none" stroke="#4d5a2c" stroke-width="0.8" opacity="0.45"/></pattern>
  <pattern id="roof" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="5" height="5" fill="#dcc592"/><line x1="0" y1="0" x2="5" y2="0" stroke="${INK}" stroke-width="0.9" opacity="0.35"/></pattern>
  <pattern id="rubble" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M6 9l4-2l3 3l-4 2zM30 6l3 1l-1 3zM20 24l5-1l1 4l-5 1zM38 30l3-2l2 3zM9 31l2 1" fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.3"/></pattern>
  <pattern id="canvas" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#efe2bf"/><rect width="7" height="16" fill="#e3cf9f"/></pattern>
</defs>`;

/** The parchment, its folds and its border. */

/** The parchment, its folds and its border. */
function parchment(): string {
  const full = `width="${W}" height="${H}"`;
  return `<rect ${full} fill="#e8d6a9"/><rect ${full} filter="url(#stain)"/><rect ${full} filter="url(#grain)"/><rect ${full} fill="url(#edge)"/>
    <path d="M${W / 3} 0V${H}M${(W * 2) / 3} 0V${H}M0 ${H / 2}H${W}" stroke="#6b4a22" stroke-width="1.6" opacity="0.2"/><path d="M${W / 3 + 2} 0V${H}M${(W * 2) / 3 + 2} 0V${H}M0 ${H / 2 + 2}H${W}" stroke="#fff6dc" stroke-width="1.2" opacity="0.34"/>
    ${neatline()}`;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
/**
 * The border a surveyor puts round a finished sheet: a faint grid to take
 * references from, a neat line, a band of alternate black and white bars to
 * measure by, the letters and figures of the squares, and the number of the
 * sheet in the series.
 */
function neatline(): string {
  const [o, i] = [12, 24];
  const step = 100;
  let grid = '';
  let bars = '';
  let refs = '';
  for (let x = step, n = 0; x < W - 40; x += step, n++) {
    grid += `M${x} ${i}V${H - i}`;
    if (n % 2 === 0) bars += `M${x} ${o + 3}h${Math.min(step, W - i - x)}v${i - o - 6}h${-Math.min(step, W - i - x)}zM${x} ${H - i + 3}h${Math.min(step, W - i - x)}v${i - o - 6}h${-Math.min(step, W - i - x)}z`;
    if (n % 2 === 1 && x + step < W - 40) refs += `<text x="${x + step / 2}" y="${i + 13}" text-anchor="middle">${String.fromCharCode(65 + ((n - 1) / 2) % 26)}</text>`;
  }
  for (let y = step, n = 0; y < H - 40; y += step, n++) {
    grid += `M${i} ${y}H${W - i}`;
    if (n % 2 === 0) bars += `M${o + 3} ${y}v${Math.min(step, H - i - y)}h${i - o - 6}v${-Math.min(step, H - i - y)}zM${W - i + 3} ${y}v${Math.min(step, H - i - y)}h${i - o - 6}v${-Math.min(step, H - i - y)}z`;
    if (n % 2 === 1 && y + step < H - 40) refs += `<text x="${i + 8}" y="${y + step / 2 + 4}">${(n + 1) / 2}</text>`;
  }
  return `<path d="${grid}" stroke="${INK}" stroke-width="0.5" opacity="0.09" fill="none"/>
    <g filter="url(#hand)"><rect x="${o}" y="${o}" width="${W - o * 2}" height="${H - o * 2}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="${i}" y="${i}" width="${W - i * 2}" height="${H - i * 2}" fill="none" stroke="${INK}" stroke-width="1"/><path d="${bars}" fill="${INK}" opacity="0.78"/>
      <path d="M${o} ${o}L${i} ${i}M${W - o} ${o}L${W - i} ${i}M${o} ${H - o}L${i} ${H - i}M${W - o} ${H - o}L${W - i} ${H - i}" stroke="${INK}" stroke-width="1"/></g>
    <g fill="${INK}" font-size="10" font-style="italic" opacity="0.45">${refs}</g>
    <g fill="${INK}" font-size="11.5" font-style="italic" opacity="0.62"><text x="${W - i - 12}" y="${H - i - 10}" text-anchor="end">Sheet ${ROMAN[C.n - 1] ?? C.n} of X</text><text x="${i + 26}" y="${H - i - 10}">M. delin. &#183; drawn only where it has been carried</text></g>`;
}

// ---- Things a chapter's sheet is ornamented with ----

export const row = (n: number, each: (i: number) => string) => Array.from({ length: n }, (_, i) => each(i)).join('');
/** A compass rose, with its N. */
export function rose(cx: number, cy: number, r: number): string {
  let out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const long = i % 2 === 0 ? r * 1.28 : r * 0.7;
    const side = r * 0.16;
    out += `<path d="M${cx + Math.cos(a + 1.57) * side} ${cy + Math.sin(a + 1.57) * side}L${cx + Math.cos(a) * long} ${cy + Math.sin(a) * long}L${cx - Math.cos(a + 1.57) * side} ${cy - Math.sin(a + 1.57) * side}Z" fill="${i % 4 === 0 ? INK : 'none'}" stroke="${INK}" stroke-width="0.8"/>`;
  }
  return `<g filter="url(#hand)">${out}</g><text x="${cx}" y="${cy - r * 1.42}" text-anchor="middle" font-size="17" fill="${INK}">N</text>`;
}
/** The title block: a ruled panel with the name of the place, a line under it, and a scale of paces. */
export function plate(x: number, y: number, title: string, under: string): string {
  return `<g filter="url(#hand)" transform="translate(${x} ${y})"><path d="M0 0h290v112h-290z" fill="#e2cd9a" stroke="${INK}" stroke-width="1.4"/><path d="M6 6h278v100h-278z" fill="none" stroke="${INK}" stroke-width="0.6"/><path d="M80 89h130v6h-130zM112.500 89v6M145 89v6M177.500 89v6" stroke="${INK}" stroke-width="0.9" fill="none"/><path d="M80 89h32.500v6h-32.500zM145 89h32.500v6h-32.500z" fill="${INK}"/></g>
    <g fill="${INK}"><text x="${x + 145}" y="${y + 36}" text-anchor="middle" font-size="23" letter-spacing="1.2">${title}</text><text x="${x + 145}" y="${y + 60}" text-anchor="middle" font-size="14" font-style="italic">${under}</text><text x="${x + 216}" y="${y + 96}" font-size="11" font-style="italic">paces</text></g>`;
}
/** Water: rows of small waves over a stretch of the sheet. */
export function waves(x0: number, y0: number, x1: number, y1: number): string {
  let out = '';
  let n = 0;
  for (let y = y0; y <= y1; y += 30) {
    for (let x = x0 + (n % 2) * 26; x < x1 - 30; x += 58) out += `<path d="M${x} ${y}q7-9 14 0t14 0" fill="none" stroke="${WATER}" stroke-width="1.2" opacity="${n % 2 ? 0.4 : 0.55}"/>`;
    n++;
  }
  return `<g filter="url(#hand)">${out}</g>`;
}

/** The sheet with nothing on it but its own ornaments. */
export const bare = (): string => DEFS + parchment() + C.sheet.ornaments();

/** The map folded up, as it lay on the blanket: one sixth of the sheet, back outwards, tied, with her seal. */
export function folded(): string {
  const [x, y, w, h] = [W / 3, H / 4, W / 3, H / 2];
  const [cx, cy] = [W / 2, H / 2];
  return (
    DEFS +
    `<rect x="${x + 10}" y="${y + 12}" width="${w}" height="${h}" fill="#000" opacity="0.4"/>
   <clipPath id="packet"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
   <g clip-path="url(#packet)"><rect width="${W}" height="${H}" fill="#d9c391"/><rect width="${W}" height="${H}" filter="url(#stain)"/><rect width="${W}" height="${H}" filter="url(#grain)"/>
     <path d="M${x} ${y + 7}h${w}M${x} ${y + 12}h${w}M${x} ${y + h - 12}h${w}M${x} ${y + h - 7}h${w}" stroke="#6b4a22" stroke-width="1" opacity="0.5"/>
     <g filter="url(#hand)"><rect x="${x + 24}" y="${y + 28}" width="${w - 48}" height="${h - 56}" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.45"/><path d="M${x} ${cy}h${w}M${cx} ${y}v${h}" stroke="#4a2f14" stroke-width="7" opacity="0.6"/></g></g>
   <circle cx="${cx}" cy="${cy}" r="42" fill="${RED}"/><circle cx="${cx}" cy="${cy}" r="32" fill="none" stroke="#5f2218" stroke-width="2.6"/>
   <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="38" font-style="italic" fill="#f0d9b0">M</text>
   <text x="${cx - 112}" y="${cy - 110}" text-anchor="middle" font-size="21" font-style="italic" fill="${INK}" opacity="0.75">for my</text><text x="${cx + 112}" y="${cy - 110}" text-anchor="middle" font-size="21" font-style="italic" fill="${INK}" opacity="0.75">apprentice</text>`
  );
}

/** A flight of stairs between two plans: side walls and treads. It runs down the sheet or across it. */
function stair(a: number[], b: number[], dim: number): string {
  let treads = '';
  if (Math.abs(a[0] - b[0]) < 1) {
    const [x, y0, y1] = [a[0], Math.min(a[1], b[1]), Math.max(a[1], b[1])];
    for (let y = y0 + 5; y < y1 - 1; y += 6) treads += `M${x - 15} ${y}h30`;
    return `<g opacity="${dim}"><rect x="${x - 19}" y="${y0 - 5}" width="38" height="${y1 - y0 + 10}" fill="${FLOOR}"/><path d="M${x - 19} ${y0 - 5}V${y1 + 5}M${x + 19} ${y0 - 5}V${y1 + 5}" stroke="${INK}" stroke-width="5"/><path d="${treads}" stroke="${INK}" stroke-width="1"/></g>`;
  }
  const [y, x0, x1] = [a[1], Math.min(a[0], b[0]), Math.max(a[0], b[0])];
  for (let x = x0 + 5; x < x1 - 1; x += 6) treads += `M${x} ${y - 15}v30`;
  return `<g opacity="${dim}"><rect x="${x0 - 5}" y="${y - 19}" width="${x1 - x0 + 10}" height="38" fill="${FLOOR}"/><path d="M${x0 - 5} ${y - 19}H${x1 + 5}M${x0 - 5} ${y + 19}H${x1 + 5}" stroke="${INK}" stroke-width="5"/><path d="${treads}" stroke="${INK}" stroke-width="1"/></g>`;
}
/** A door in a shared wall: the wall is opened, and the leaf drawn standing open with the sweep of its swing. */
function doorway(x: number, y: number, upright: boolean, dim: number): string {
  const w = 17;
  const r = w * 1.7;
  return upright
    ? `<g opacity="${dim}"><rect x="${x - 5.5}" y="${y - w}" width="11" height="${w * 2}" fill="${FLOOR}"/><path d="M${x} ${y - w}h${r}" stroke="${INK}" stroke-width="1.8"/><path d="M${x + r} ${y - w}A${r} ${r} 0 0 1 ${x} ${y + w * 0.7}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="2 2"/></g>`
    : `<g opacity="${dim}"><rect x="${x - w}" y="${y - 5.5}" width="${w * 2}" height="11" fill="${FLOOR}"/><path d="M${x - w} ${y}v${-r}" stroke="${INK}" stroke-width="1.8"/><path d="M${x - w} ${y - r}A${r} ${r} 0 0 1 ${x + w * 0.7} ${y}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="2 2"/></g>`;
}


/** A path worn across open ground from one thing to the next. */
function trodden(a: number[], b: number[], dim: number): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy);
  const [nx, ny] = [(-dy / len) * 7, (dx / len) * 7];
  return `<g opacity="${dim * 0.8}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="1 5" stroke-linecap="round" fill="none"><path d="M${a[0] + nx} ${a[1] + ny}L${b[0] + nx} ${b[1] + ny}M${a[0] - nx} ${a[1] - ny}L${b[0] - nx} ${b[1] - ny}"/></g>`;
}
/** A house door as a town map shows it: a step on the street. */
function doorstep(x: number, y: number, upright: boolean, dim: number): string {
  return upright
    ? `<rect x="${x - 5}" y="${y - 9}" width="10" height="18" fill="#f2e6c4" stroke="${INK}" stroke-width="1.3" opacity="${dim}"/>`
    : `<rect x="${x - 9}" y="${y - 5}" width="18" height="10" fill="#f2e6c4" stroke="${INK}" stroke-width="1.3" opacity="${dim}"/>`;
}
/** A building seen from above, as a town map draws one: its outline, the ridge of its roof, and the hips running down to the corners. */
function roofed(p: Place, fresh: string): string {
  const [x, y, w, h] = [p.x + 3, p.y + 3, p.w - 6, p.h - 6];
  const k = Math.min(w, h) * 0.42;
  const ridge = w >= h ? `M${x + k} ${y + h / 2}H${x + w - k}` : `M${x + w / 2} ${y + k}V${y + h - k}`;
  const hips =
    w >= h
      ? `M${x} ${y}L${x + k} ${y + h / 2}L${x} ${y + h}M${x + w} ${y}L${x + w - k} ${y + h / 2}L${x + w} ${y + h}`
      : `M${x} ${y}L${x + w / 2} ${y + k}L${x + w} ${y}M${x} ${y + h}L${x + w / 2} ${y + h - k}L${x + w} ${y + h}`;
  return `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" fill="#3a2510" opacity="0.22"/><rect class="parapet${fresh}" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#roof)" stroke="${INK}" stroke-width="2.4"/><path d="${ridge}" stroke="${INK}" stroke-width="1.6" fill="none" opacity="0.8"/><path d="${hips}" stroke="${INK}" stroke-width="0.9" fill="none" opacity="0.55"/>`;
}
/** A tent seen from above: a scalloped edge, the seams running up to the poles, and guy ropes pegged out all round. */
function pitched(p: Place, fresh: string): string {
  const [cx, cy] = [p.x + p.w / 2, p.y + p.h / 2];
  let out = '';
  if (p.round) {
    const r = p.w / 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      out += `<path d="M${cx} ${cy}L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}" stroke="${INK}" stroke-width="0.7" opacity="0.4"/><path d="M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}L${cx + Math.cos(a) * (r + 13)} ${cy + Math.sin(a) * (r + 13)}" stroke="${INK}" stroke-width="0.8"/><circle cx="${cx + Math.cos(a) * (r + 13)}" cy="${cy + Math.sin(a) * (r + 13)}" r="1.6" fill="${INK}"/>`;
    }
    return `${out}<circle class="parapet${fresh}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-dasharray="0.1 8" stroke-linecap="round" opacity="0.7"/><circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>`;
  }
  const [x, y, w, h] = [p.x, p.y, p.w, p.h];
  // Two poles along the long way of it, and a seam from each down to the corners.
  const k = Math.min(w, h) * 0.5;
  const [ax, ay, bx, by] = w >= h ? [x + k, cy, x + w - k, cy] : [cx, y + k, cx, y + h - k];
  const seams = w >= h ? `M${x} ${y}L${ax} ${ay}L${x} ${y + h}M${x + w} ${y}L${bx} ${by}L${x + w} ${y + h}M${ax} ${ay}L${bx} ${by}` : `M${x} ${y}L${ax} ${ay}L${x + w} ${y}M${x} ${y + h}L${bx} ${by}L${x + w} ${y + h}M${ax} ${ay}L${bx} ${by}`;
  out += `<path d="${seams}" stroke="${INK}" stroke-width="0.8" fill="none" opacity="0.38"/>`;
  // Guy ropes, from the corners and along the sides.
  const pegs: number[][] = [];
  for (const [px, py, dx, dy] of [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]]) pegs.push([px, py, px + dx * 11, py + dy * 11]);
  for (let i = 1; i < Math.round(w / 45); i++) {
    const px = x + (i * w) / Math.round(w / 45);
    pegs.push([px, y, px, y - 13], [px, y + h, px, y + h + 13]);
  }
  for (let i = 1; i < Math.round(h / 45); i++) {
    const py = y + (i * h) / Math.round(h / 45);
    pegs.push([x, py, x - 13, py], [x + w, py, x + w + 13, py]);
  }
  for (const [x0, y0, x1, y1] of pegs) out += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${INK}" stroke-width="0.8"/><circle cx="${x1}" cy="${y1}" r="1.6" fill="${INK}"/>`;
  return `${out}<rect class="parapet${fresh}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="${INK}" stroke-width="2"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="3" fill="none" stroke="${INK}" stroke-width="3.4" stroke-dasharray="0.1 8" stroke-linecap="round" opacity="0.7"/><circle cx="${ax}" cy="${ay}" r="2.6" fill="${INK}"/><circle cx="${bx}" cy="${by}" r="2.6" fill="${INK}"/>`;
}
/** The outline of a cave: nothing square about it, and never twice the same, but always the same for the same cave. */
export function blob(p: Place): string {
  let n = (p.x * 31 + p.y * 17 + p.w * 7 + p.h) | 1;
  const rnd = () => ((n = (n * 16807) % 2147483647) % 1000) / 1000;
  const [cx, cy, rx, ry] = [p.x + p.w / 2, p.y + p.h / 2, p.w / 2, p.h / 2];
  const count = Math.max(14, Math.round((p.w + p.h) / 26));
  const pts: number[][] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    // A squarish round, pulled in and let out by turns.
    const k = 0.84 + rnd() * 0.16 - (i % 5 === 2 ? 0.07 : 0);
    const [c, sn] = [Math.cos(a), Math.sin(a)];
    pts.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.62) * rx * k, cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * ry * k]);
  }
  const m = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = m(pts[count - 1], pts[0]);
  let d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let i = 0; i < count; i++) {
    const e = m(pts[i], pts[(i + 1) % count]);
    d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  }
  return `${d}Z`;
}
/** A cave as a miner's plan draws one: the rock hatched all round it, a hard edge, and a floor with the fall of it marked. */
function cavern(p: Place, fresh: string): string {
  const d = blob(p);
  const floor = p.floor ? `<path d="${d}" fill="url(#${p.floor})"/>` : '';
  return `<g class="parapet${fresh}"><path d="${d}" fill="none" stroke="${INK}" stroke-width="26" stroke-dasharray="1.2 5" opacity="0.4"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="15" stroke-dasharray="1.4 3.2" opacity="0.5"/>
    <path d="${d}" fill="${FLOOR}"/><path d="${d}" fill="#7a5a34" opacity="0.1"/>${floor}<path d="${d}" fill="url(#rubble)"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/></g>`;
}
/** A passage through rock from one cave to the next: it wanders, and where it goes down it is marked with the chevrons that mean a slope. */
function tunnel(a: number[], b: number[], dim: number, intoA = 24, intoB = 24): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  // Carried a little way into both caves, so that it breaks their walls.
  const [s, e] = [[a[0] - ux * intoA, a[1] - uy * intoA], [b[0] + ux * intoB, b[1] + uy * intoB]];
  const bend = ((Math.round(a[0] + a[1]) % 2 ? 1 : -1) * Math.min(18, len * 0.22));
  const [mx, my] = [(s[0] + e[0]) / 2 - uy * bend, (s[1] + e[1]) / 2 + ux * bend];
  const d = `M${s[0]} ${s[1]}Q${mx} ${my} ${e[0]} ${e[1]}`;
  let marks = '';
  const steps = Math.max(1, Math.floor(len / 16));
  const sign = dy >= 0 ? 1 : -1;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0];
    const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1];
    marks += `M${x - uy * 7 - ux * 4 * sign} ${y + ux * 7 - uy * 4 * sign}L${x + ux * 3 * sign} ${y + uy * 3 * sign}L${x + uy * 7 - ux * 4 * sign} ${y - ux * 7 - uy * 4 * sign}`;
  }
  return `<g opacity="${dim}" fill="none" stroke-linecap="butt"><path d="${d}" stroke="${INK}" stroke-width="40" stroke-dasharray="1.4 4" opacity="0.4" stroke-linecap="butt"/><path d="${d}" stroke="${INK}" stroke-width="30"/><path d="${d}" stroke="#e4d2a6" stroke-width="25"/><path d="${marks}" stroke="${INK}" stroke-width="1" opacity="0.6" stroke-linecap="round"/></g>`;
}
/** One tree, as an old map draws a wood: a round head and the shadow under it. */
const tree = (x: number, y: number, r: number): string => `<path d="M${x - r * 0.9} ${y + r * 0.55}q${r * 0.9} ${r * 0.7} ${r * 1.9} 0" stroke="${INK}" stroke-width="1.6" opacity="0.28" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d3c08a" stroke="${INK}" stroke-width="0.9"/><path d="M${x - r * 0.5} ${y + r * 0.1}q${r * 0.3}-${r * 0.5} ${r * 0.6} 0M${x} ${y + r * 0.45}q${r * 0.3}-${r * 0.5} ${r * 0.6} 0" stroke="${INK}" stroke-width="0.6" fill="none"/>`;
/** The edge of a clearing: the trees that stand round it. */
function clearing(p: Place): string {
  const [cx, cy, r] = [p.x + p.w / 2, p.y + p.h / 2, p.w / 2];
  let out = '';
  const n = Math.round((r * 6.3) / 19);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + p.x;
    out += tree(cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7), 8 + ((i * 7 + p.y) % 4));
  }
  return `<g opacity="0.9">${out}</g>`;
}
/** A wood: trees over a stretch of the sheet, leaving the clearings clear. */
export function woodland(x0: number, y0: number, x1: number, y1: number, clear: number[][], seed = 1): string {
  let n = seed * 7919;
  const rnd = () => ((n = (n * 16807) % 2147483647) % 1000) / 1000;
  let out = '';
  for (let y = y0; y < y1; y += 30) {
    for (let x = x0 + (Math.round(y / 30) % 2) * 17; x < x1; x += 34) {
      const [tx, ty] = [x + rnd() * 16 - 8, y + rnd() * 14 - 7];
      if (rnd() < 0.2 || clear.some(([cx, cy, r]) => Math.hypot(tx - cx, ty - cy) < r)) continue;
      out += tree(tx, ty, 7 + rnd() * 5);
    }
  }
  return `<g opacity="0.5" filter="url(#hand)">${out}</g>`;
}

/** The houses nobody in the story goes into: a block of them, in rows along its streets, with their gardens behind. */
export function houses(x0: number, y0: number, x1: number, y1: number, seed = 1): string {
  let n = seed * 7919;
  const rnd = () => ((n = (n * 16807) % 2147483647) % 1000) / 1000;
  let out = '';
  const one = (x: number, y: number, w: number, h: number) => {
    const k = Math.min(w, h) * 0.42;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d8c08c" stroke="${INK}" stroke-width="1"/><path d="${w >= h ? `M${x + k} ${y + h / 2}H${x + w - k}` : `M${x + w / 2} ${y + k}V${y + h - k}`}" stroke="${INK}" stroke-width="0.8"/>`;
  };
  const deep = y1 - y0;
  const rows = deep > 120 ? [y0, y1] : [y0];
  for (const [i, ry] of rows.entries()) {
    for (let x = x0; x < x1 - 20; ) {
      const w = Math.min(x1 - x, 24 + Math.floor(rnd() * 22));
      const h = Math.min(deep, 20 + Math.floor(rnd() * 14));
      if (rnd() > 0.12) one(x, i === 0 ? ry : ry - h, w, h);
      x += w + (rnd() > 0.7 ? 8 : 2);
    }
  }
  if (deep > 120) out += `<rect x="${x0 + 6}" y="${y0 + 42}" width="${x1 - x0 - 12}" height="${deep - 84}" fill="url(#grass)" stroke="${INK}" stroke-width="0.5" stroke-dasharray="2 4" opacity="0.7"/>`;
  return `<g opacity="0.55" filter="url(#hand)">${out}</g>`;
}

/** Draws the whole plan as it is at this moment. */
export function render(v: View): string {
  let out = DEFS + parchment() + C.sheet.ornaments();
  const shown = (id: string) => v.ink.has(id) || v.faint.has(id);
  const firm = (id: string) => v.ink.has(id);

  let outer = '';
  let walls = '';
  let floors = '';
  let inside = '';
  let labels = '';
  for (const p of C.places) {
    if (!shown(p.id)) continue;
    const f = firm(p.id);
    const kind = p.kind ?? 'room';
    const gone = v.struck.has(p.id);
    const fresh = v.fresh.has(p.id) ? ' fresh' : '';
    const [cx, cy, r] = [p.x + p.w / 2, p.y + p.h / 2, p.w / 2];
    const shape = p.round ? `<circle cx="${cx}" cy="${cy}" r="${r}"` : `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"`;
    if (f && gone) {
      // Taken down: the pegs and the worn patch are all that is left.
      walls += `${shape} fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="2 9" opacity="0.6"/><path d="M${p.x + 14} ${p.y + 14}L${p.x + p.w - 14} ${p.y + p.h - 14}M${p.x + p.w - 14} ${p.y + 14}L${p.x + 14} ${p.y + p.h - 14}" stroke="${INK}" stroke-width="0.8" stroke-dasharray="5 6" opacity="0.4"/>`;
    } else if (f) {
      if (C.sheet.outer) outer += C.sheet.outer(p);
      const fill = kind === 'tent' ? 'url(#canvas)' : kind === 'house' ? 'url(#roof)' : kind === 'street' ? 'rgba(238,223,184,0.55)' : FLOOR;
      if (kind !== 'cave') floors += `<g class="floor${fresh}">${shape} fill="${fill}"/>${p.floor ? `${shape} fill="url(#${p.floor})"/>` : ''}</g>`;
      // Stone walls are thick, and hatched as a mason's plan hatches them. A yard has a kerb or a parapet, a street nothing, a tent its canvas.
      if (kind === 'cave') walls += cavern(p, fresh);
      else if (kind === 'glade') walls += clearing(p);
      else if (kind === 'house') walls += roofed(p, fresh);
      else if (kind === 'tent') walls += pitched(p, fresh);
      else if (kind === 'room') walls += `${shape} class="wall${fresh}" fill="none" stroke="url(#stone)" stroke-width="9" pathLength="1"/>`;
      else if (kind === 'yard') walls += `${shape} class="parapet${fresh}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 5"/>`;
      else walls += `${shape} class="parapet${fresh}" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="1 7" opacity="0.5"/>`;
      if (kind !== 'house') inside += `<g class="things${fresh}" transform="translate(${p.x} ${p.y})" fill="none" stroke="${INK}" stroke-width="1" opacity="0.5">${C.sheet.furnish[p.id] ?? ''}</g>`;
    } else if (kind === 'cave') walls += `<path d="${blob(p)}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="8 6" opacity="0.4"/>`;
    else walls += `${shape} fill="none" stroke="${INK}" stroke-width="${kind === 'street' ? 1.2 : 2}" stroke-dasharray="8 6" opacity="0.4"/>`;
    const small = p.h < 60;
    const tone = gone ? 0.45 : f ? 0.95 : 0.5;
    // A tower's name is written beside it, outside, since there is no room for it within.
    // A tower's name is written outside it; a great round room has space for its own.
    labels += p.round && p.w <= 150
      ? `<text x="${p.x < W / 2 ? p.x + p.w - 12 : p.x + 12}" y="${p.above ? p.y - 9 : p.y < 540 ? p.y + p.h + 17 : p.y - 9}" text-anchor="${p.x < W / 2 ? 'end' : 'start'}" font-size="12" font-style="italic" fill="${INK}" opacity="${tone}">${p.name}</text>`
      : `<text x="${small ? p.x + 14 : cx}" y="${p.y + (small ? 17 : p.round ? 40 : kind === 'cave' ? 46 : 23)}" text-anchor="${small ? 'start' : 'middle'}" font-size="${p.w < 125 ? 12 : 14.5}" font-style="italic" letter-spacing="0.5" fill="${INK}" opacity="${tone}" ${gone ? 'text-decoration="line-through"' : ''}>${p.name}</text>`;
    if (v.moves.includes(p.id))
      labels += kind === 'cave'
        ? `<path class="go" data-go="${p.id}" d="${blob(p)}" transform="translate(${cx} ${cy}) scale(0.88) translate(${-cx} ${-cy})" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.6" stroke-dasharray="6 5"/>`
        : p.round
        ? `<circle class="go" data-go="${p.id}" cx="${cx}" cy="${cy}" r="${r - 6}" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/>`
        : `<rect class="go" data-go="${p.id}" x="${p.x + 7}" y="${p.y + 7}" width="${p.w - 14}" height="${p.h - 14}" rx="3" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  }
  if (C.sheet.extra) inside += C.sheet.extra(firm);

  // The ways between rooms.
  let ways = '';
  let secrets = '';
  for (const d of C.doors) {
    if (v.gone?.(d)) continue;
    const line = way(d);
    if (d.secret) {
      if (!v.know.includes(d.secret) || !(shown(d.a) || shown(d.b))) continue;
      const [a, b] = [line[0], line[line.length - 1]];
      // A secret door in a shared wall is marked as a surveyor marks one, with an S. A longer secret way is a line of red dots.
      if (line.length === 2 && Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) secrets += `<path d="M${a[0] - 18} ${a[1]}h36" stroke="${RED}" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="8" fill="#e8d6a9" stroke="${RED}" stroke-width="1.6"/><text x="${a[0]}" y="${a[1] + 3.8}" text-anchor="middle" font-size="10.5" fill="${RED}">S</text>`;
      else secrets += `<polyline points="${line.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
      continue;
    }
    if (!shown(d.a) || !shown(d.b) || v.struck.has(d.a) || v.struck.has(d.b)) continue;
    // Where one street runs into another there is nothing to draw.
    if (!walled(place(d.a)) && !walled(place(d.b))) continue;
    const dim = firm(d.a) && firm(d.b) ? 1 : firm(d.a) || firm(d.b) ? 0.75 : 0.35;
    const [a, b] = line;
    const soft = [place(d.a), place(d.b)].some((p) => p.kind === 'tent' || p.kind === 'house' || p.kind === 'street' || p.kind === 'glade');
    const rock = [place(d.a), place(d.b)].some((p) => p.kind === 'cave');
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1) ways += rock ? tunnel(a, b, dim, place(d.a).kind === 'cave' ? 24 : 3, place(d.b).kind === 'cave' ? 24 : 3) : soft ? trodden(a, b, dim) : stair(a, b, dim);
    else if ([place(d.a), place(d.b)].some((p) => p.kind === 'house')) ways += doorstep(a[0], a[1], place(d.a).x + place(d.a).w === a[0] || place(d.a).x === a[0], dim);
    else ways += doorway(a[0], a[1], place(d.a).x + place(d.a).w === a[0] || place(d.a).x === a[0], dim);
  }

  return out + `<g filter="url(#hand)">${outer}${floors}${walls}${ways}${inside}</g>${secrets}${labels}<g fill="${INK}" font-size="11" letter-spacing="1.8" opacity="0.6">${C.sheet.labels}</g>`;
}

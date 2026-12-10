import { DOORS, PLACES } from './hall';
import type { Door, Place } from './hall';

/**
 * The Unfinished Map: the sheet itself.
 *
 * It is drawn the way a surveyor would set out a building: one plan for each
 * floor, rooms sharing their walls, the walls thick and inked in, doors as
 * openings with the swing of the leaf, stairs as flights of treads, and a
 * little of what stands in each room. The ground floor is a castle: a
 * curtain wall with buttresses, round towers, a gatehouse and its bridge. The sheet is old parchment and the
 * hand wanders slightly.
 *
 * A room is drawn only once the map has been carried into it. A room it
 * merely knows is there is a ghost: dashed walls and nothing inside.
 *
 * Whoever is walking on the map is not drawn here. They are in `live.ts`,
 * on a second sheet laid over this one, because they do not keep still.
 */

const INK = '#3b2a1a';
const RED = '#8a3324';
const FLOOR = '#eedfb8';
/** The size of the sheet. */
export const W = 1400;
export const H = 1064;
/** The curtain wall: the bounds of the ground floor. */
const HULL = { x0: 120, y0: 300, x1: 1020, y1: 860 };
export const place = (id: string): Place => PLACES.find((p) => p.id === id)!;
const mid = (p: Place): [number, number] => [p.x + p.w / 2, p.y + p.h / 2];

/** The line a way takes from one room's wall to the other's: a point, where they share a wall; a flight, where a stair joins two floors. */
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
  const d = DOORS.find((x) => (x.a === from && x.b === to) || (x.a === to && x.b === from));
  if (!d) return [mid(place(from)), mid(place(to))];
  const line = way(d);
  const through = d.a === from ? line : [...line].reverse();
  return [mid(place(from)), ...through, mid(place(to))];
}

export interface View {
  /** Rooms the map has been carried into, and rooms it only knows are there. */
  ink: Set<string>;
  faint: Set<string>;
  /** Rooms drawn for the first time just now. */
  fresh: Set<string>;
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
</defs>`;

/** The parchment, its folds and its border. */
function parchment(): string {
  const full = `width="${W}" height="${H}"`;
  return `<rect ${full} fill="#e8d6a9"/><rect ${full} filter="url(#stain)"/><rect ${full} filter="url(#grain)"/><rect ${full} fill="url(#edge)"/>
    <path d="M${W / 3} 0V${H}M${(W * 2) / 3} 0V${H}M0 ${H / 2}H${W}" stroke="#6b4a22" stroke-width="1.6" opacity="0.2"/><path d="M${W / 3 + 2} 0V${H}M${(W * 2) / 3 + 2} 0V${H}M0 ${H / 2 + 2}H${W}" stroke="#fff6dc" stroke-width="1.2" opacity="0.34"/>
    <g filter="url(#hand)"><rect x="16" y="14" width="${W - 32}" height="${H - 28}" fill="none" stroke="${INK}" stroke-width="2.6"/><rect x="23" y="21" width="${W - 46}" height="${H - 42}" fill="none" stroke="${INK}" stroke-width="0.8"/></g>`;
}

/** What is on the sheet whatever has been found: the title, the compass, the river. */
function ornaments(): string {
  const [cx, cy, r] = [1240, 180, 42];
  let rose = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const long = i % 2 === 0 ? r * 1.28 : r * 0.7;
    const side = r * 0.16;
    rose += `<path d="M${cx + Math.cos(a + 1.57) * side} ${cy + Math.sin(a + 1.57) * side}L${cx + Math.cos(a) * long} ${cy + Math.sin(a) * long}L${cx - Math.cos(a + 1.57) * side} ${cy - Math.sin(a + 1.57) * side}Z" fill="${i % 4 === 0 ? INK : 'none'}" stroke="${INK}" stroke-width="0.8"/>`;
  }
  // The river, down the east side.
  let river = '';
  for (let i = 0; i < 11; i++) river += `<path d="M${1338 + (i % 3) * 7} ${300 + i * 52}q6-8 12 0t12 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.55"/>`;
  return `<g filter="url(#hand)">${rose}${river}
      <g transform="translate(1056 900)"><path d="M0 0h290v112h-290z" fill="#e2cd9a" stroke="${INK}" stroke-width="1.4"/><path d="M6 6h278v100h-278z" fill="none" stroke="${INK}" stroke-width="0.6"/><path d="M80 92h130M80 88v8M112.500 88v8M145 88v8M177.500 88v8M210 88v8" stroke="${INK}" stroke-width="1" fill="none"/></g></g>
    <g fill="${INK}"><text x="${cx}" y="${cy - r * 1.42}" text-anchor="middle" font-size="17">N</text>
      <text x="1201" y="936" text-anchor="middle" font-size="23" letter-spacing="1.2">The Chartmakers' Hall</text>
      <text x="1201" y="960" text-anchor="middle" font-size="14" font-style="italic">a castle once, and its three floors, by night</text><text x="1272" y="996" font-size="11" font-style="italic">paces</text>
      <text x="1386" y="640" font-size="13" font-style="italic" transform="rotate(90 1386 640)" opacity="0.7">the River Harrow</text></g>`;
}
/** The sheet with nothing on it but its own ornaments. */
export const bare = (): string => DEFS + parchment() + ornaments();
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

const row = (n: number, each: (i: number) => string) => Array.from({ length: n }, (_, i) => each(i)).join('');
/** A little of what stands in each room, in thin line, as on any careful plan. Measured from the room's own corner. */
const FURNISH: Record<string, string> = {
  garret: row(3, (i) => `<rect x="${14 + i * 54}" y="92" width="40" height="20" rx="2"/><rect x="${14 + i * 54}" y="118" width="40" height="20" rx="2"/><path d="M${22 + i * 54} 92v20M${22 + i * 54} 118v20"/>`),
  landing: '<path d="M14 96h112M14 104h112M14 112h112M14 120h112M14 128h112M14 136h112"/><path d="M70 96v44" stroke-dasharray="3 3"/>',
  drafting: '<rect x="16" y="86" width="74" height="26"/><rect x="100" y="86" width="74" height="26"/><rect x="16" y="120" width="158" height="16"/><path d="M26 86v26M80 86v26M110 86v26M164 86v26"/><rect x="160" y="34" width="16" height="16"/><path d="M160 34l16 16M176 34l-16 16"/>',
  instruments: '<rect x="12" y="40" width="26" height="96"/><path d="M12 64h26M12 88h26M12 112h26"/><circle cx="88" cy="104" r="22"/><circle cx="88" cy="104" r="3"/><path d="M68 104h40M88 84v40"/>',
  study: '<rect x="18" y="84" width="74" height="34"/><circle cx="55" cy="130" r="8"/><rect x="120" y="82" width="50" height="58"/><path d="M120 101h50M120 120h50"/>',
  gallery: row(7, (i) => `<rect x="${22 + i * 62}" y="5" width="36" height="5"/>`),
  hall: '<rect x="90" y="52" width="280" height="30"/><path d="M100 46h260M100 88h260" stroke-dasharray="14 6"/><rect x="170" y="150" width="120" height="16"/><path d="M186 150q8-14 16 0M214 150q8-14 16 0M242 150q8-14 16 0"/><rect x="10" y="60" width="12" height="46"/><circle cx="16" cy="118" r="7"/>',
  atlas: '<rect x="70" y="72" width="120" height="56"/><path d="M130 72v56"/><circle cx="216" cy="48" r="14"/><path d="M206 38l20 20M226 38l-20 20"/><rect x="12" y="112" width="30" height="30"/>',
  warden: '<rect x="24" y="70" width="80" height="32"/><circle cx="64" cy="56" r="8"/><path d="M130 40v40M138 40v40M146 40v40M154 40v40M162 40v40"/><rect x="24" y="116" width="40" height="22"/>',
  chapel: row(4, (i) => `<rect x="${18 + i * 26}" y="52" width="18" height="60"/>`) + '<rect x="134" y="60" width="26" height="44"/><path d="M147 68v28M140 78h14"/>',
  guardroom: row(9, (i) => `<path d="M${22 + i * 16} 44v70"/>`) + '<path d="M16 120h150"/><rect x="24" y="96" width="50" height="22"/>',
  kitchens: '<rect x="176" y="10" width="70" height="30"/><path d="M186 10q6-14 14 0t14 0t14 0"/><rect x="60" y="90" width="120" height="36"/><circle cx="226" cy="130" r="12"/><rect x="12" y="130" width="34" height="28"/><path d="M12 144h34"/>',
  buttery: row(4, (i) => `<circle cx="${40 + i * 44}" cy="78" r="16"/><path d="M${24 + i * 44} 78h32"/>`) + '<rect x="208" y="40" width="40" height="56"/><path d="M208 59h40M208 78h40"/>',
  stables: row(5, (i) => `<path d="M${18 + i * 46} 122V62h38"/>`) + '<path d="M248 62v60M14 122h236"/><rect x="24" y="100" width="24" height="12"/>',
  courtyard: '<circle cx="230" cy="112" r="24"/><circle cx="230" cy="112" r="14"/><path d="M206 112h-10M254 112h10M230 88v-10M230 136v10"/><rect x="40" y="150" width="60" height="34"/><path d="M40 167h60M70 150v34"/><path d="M380 40q14-22 28 0q14 22 28 0" /><circle cx="408" cy="60" r="22" stroke-dasharray="3 4"/>',
  lodge: '<rect x="14" y="42" width="34" height="34"/><circle cx="70" cy="60" r="9"/><rect x="100" y="38" width="36" height="14"/><path d="M104 38v14M112 38v14M120 38v14M128 38v14"/>',
  gatehouse: '<path d="M50 12v80M110 12v80" stroke-width="3"/><path d="M56 30h48M56 50h48M56 70h48" stroke-dasharray="2 4"/><circle cx="24" cy="60" r="12"/><path d="M12 60h24M24 48v24"/><circle cx="136" cy="60" r="12"/><path d="M124 60h24M136 48v24"/>',
  smithy: '<rect x="92" y="34" width="44" height="34"/><path d="M100 34q6-14 14 0t14 0"/><path d="M40 60h30l-6 12h-18z"/><circle cx="34" cy="84" r="8"/>',
  belltower: '<circle cx="35" cy="35" r="14"/><circle cx="35" cy="35" r="5"/><path d="M35 21v-6M35 49v6M21 35h-6M49 35h6M25 25l-4-4M45 45l4 4M45 25l4-4M25 45l-4 4"/>',
  startower: '<path d="M35 35L58 18" stroke-width="3"/><circle cx="35" cy="35" r="6"/><path d="M20 50a22 22 0 0 1 0-30" stroke-dasharray="2 3"/>',
  oldtower: '<rect x="27" y="30" width="16" height="14"/><path d="M27 30v-8h16v8"/><path d="M6 35h8M56 35h8M35 6v8"/>',
  dovecote: row(8, (i) => `<circle cx="${35 + Math.cos((i / 8) * 6.283) * 22}" cy="${35 + Math.sin((i / 8) * 6.283) * 22}" r="3.4"/>`) + '<circle cx="35" cy="35" r="4"/>',
  cellars: row(3, (i) => `<circle cx="${34 + i * 50}" cy="118" r="17"/><path d="M${17 + i * 50} 118h34"/>`) + '<path d="M14 60h60M14 68h60M14 76h60"/>',
  lockup: '<path d="M90 10v80" stroke-width="2"/>' + row(8, (i) => `<path d="M${98 + i * 8} 12v76" stroke-dasharray="2 3"/>`) + '<rect x="16" y="60" width="50" height="14"/>',
  rivergate: '<path d="M70 12v46M76 12v46M82 12v46"/><path d="M12 52h40" stroke-dasharray="4 3"/>',
  leads: row(6, (i) => `<rect x="${90 + i * 140}" y="8" width="20" height="13"/>`),
};
/** The turrets on the four corners of the curtain wall, each drawn with the room in that corner. */
const TURRETS: [string, number, number][] = [['study', HULL.x0, HULL.y0], ['atlas', HULL.x1, HULL.y0], ['guardroom', HULL.x0, HULL.y1], ['stables', HULL.x1, HULL.y1]];

/** The outer face of a room that stands against the curtain wall: thick masonry, and a buttress every so often. */
function curtain(p: Place): string {
  if (p.round || p.x < HULL.x0 || p.x + p.w > HULL.x1 || p.y < HULL.y0 || p.y + p.h > HULL.y1) return '';
  let out = '';
  const face = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    out += `<path d="M${x0 + nx * 5} ${y0 + ny * 5}L${x1 + nx * 5} ${y1 + ny * 5}" stroke="url(#stone)" stroke-width="17" stroke-linecap="square"/>`;
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 45; d < len - 20; d += 90) {
      const [bx, by] = [x0 + ((x1 - x0) * d) / len + nx * 18, y0 + ((y1 - y0) * d) / len + ny * 18];
      out += `<rect x="${bx - 6}" y="${by - 6}" width="12" height="12" fill="#4a3522" stroke="#1f140b" stroke-width="1"/>`;
    }
  };
  if (p.y === HULL.y0) face(p.x, p.y, p.x + p.w, p.y, 0, -1);
  if (p.y + p.h === HULL.y1) face(p.x, p.y + p.h, p.x + p.w, p.y + p.h, 0, 1);
  if (p.x === HULL.x0) face(p.x, p.y, p.x, p.y + p.h, -1, 0);
  if (p.x + p.w === HULL.x1) face(p.x + p.w, p.y, p.x + p.w, p.y + p.h, 1, 0);
  return out;
}
/** What lies outside the gate: the two drum towers, the bridge, the moat. Drawn when the gatehouse is. */
function gate(): string {
  let moat = '';
  for (let x = 96; x < 1040; x += 44) if (x < 470 || x > 590) moat += `<path d="M${x} ${912 + ((x / 44) % 2) * 9}q7-9 14 0t14 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.55"/><path d="M${x + 16} ${944 - ((x / 44) % 2) * 7}q7-9 14 0t14 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.4"/>`;
  return `<g class="things fresh-gate"><path d="M450 868a28 28 0 0 0 56 0zM554 868a28 28 0 0 0 56 0z" fill="${FLOOR}" stroke="url(#stone)" stroke-width="9"/>
    <rect x="506" y="852" width="48" height="24" fill="${FLOOR}"/><path d="M508 864h44" stroke="${INK}" stroke-width="3" stroke-dasharray="3 5"/>
    <rect x="506" y="896" width="48" height="70" fill="#d8c08c" stroke="${INK}" stroke-width="1.4"/><path d="M506 908h48M506 920h48M506 932h48M506 944h48M506 956h48" stroke="${INK}" stroke-width="0.7"/>
    <path d="M500 896L506 868M560 896L554 868" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>${moat}
    <text x="250" y="936" font-size="12" font-style="italic" fill="${INK}" opacity="0.6" stroke="none">the moat</text></g>`;
}

/** Draws the whole plan as it is at this moment. */
export function render(v: View): string {
  let out = DEFS + parchment() + ornaments();
  const shown = (id: string) => v.ink.has(id) || v.faint.has(id);
  const firm = (id: string) => v.ink.has(id);

  let outer = '';
  let walls = '';
  let floors = '';
  let inside = '';
  let labels = '';
  for (const p of PLACES) {
    if (!shown(p.id)) continue;
    const f = firm(p.id);
    const open = p.id === 'courtyard' || p.id === 'leads';
    const fresh = v.fresh.has(p.id) ? ' fresh' : '';
    const [cx, cy, r] = [p.x + p.w / 2, p.y + p.h / 2, p.w / 2];
    const shape = p.round ? `<circle cx="${cx}" cy="${cy}" r="${r}"` : `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"`;
    if (f) {
      outer += curtain(p);
      floors += `<g class="floor${fresh}">${shape} fill="${FLOOR}"/>${open ? `${shape} fill="url(#${p.id === 'leads' ? 'slate' : 'cobble'})"/>` : ''}</g>`;
      // Stone walls: thick, and hatched as a mason's plan hatches them. The courtyard and the leads have no more than a kerb or a parapet.
      walls += open ? `${shape} class="parapet${fresh}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 5"/>` : `${shape} class="wall${fresh}" fill="none" stroke="url(#stone)" stroke-width="9" pathLength="1"/>`;
      inside += `<g class="things${fresh}" transform="translate(${p.x} ${p.y})" fill="none" stroke="${INK}" stroke-width="1" opacity="0.5">${FURNISH[p.id] ?? ''}</g>`;
    } else walls += `${shape} fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="8 6" opacity="0.4"/>`;
    const small = p.h < 60;
    // A tower's name is written over it, outside, since there is no room for it within.
    labels += p.round
      ? `<text x="${p.x < W / 2 ? p.x + p.w - 12 : p.x + 12}" y="${p.y < 540 ? p.y + p.h + 17 : p.y - 9}" text-anchor="${p.x < W / 2 ? 'end' : 'start'}" font-size="12" font-style="italic" fill="${INK}" opacity="${f ? 0.95 : 0.5}">${p.name}</text>`
      : `<text x="${small ? p.x + 14 : cx}" y="${p.y + (small ? 17 : 23)}" text-anchor="${small ? 'start' : 'middle'}" font-size="${p.w < 125 ? 12 : 14.5}" font-style="italic" letter-spacing="0.5" fill="${INK}" opacity="${f ? 0.95 : 0.5}">${p.name}</text>`;
    if (v.moves.includes(p.id))
      labels += p.round
        ? `<circle class="go" data-go="${p.id}" cx="${cx}" cy="${cy}" r="${r - 6}" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/>`
        : `<rect class="go" data-go="${p.id}" x="${p.x + 7}" y="${p.y + 7}" width="${p.w - 14}" height="${p.h - 14}" rx="3" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  }
  for (const [id, x, y] of TURRETS) if (firm(id)) walls += `<circle cx="${x}" cy="${y}" r="27" fill="${FLOOR}" stroke="url(#stone)" stroke-width="10"/><path d="M${x - 10} ${y}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M${x} ${y - 10}v20M${x - 10} ${y}h20" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>`;
  if (firm('gatehouse')) inside += gate();

  // The ways between rooms.
  let ways = '';
  let secrets = '';
  for (const d of DOORS) {
    const line = way(d);
    if (d.secret) {
      if (!v.know.includes(d.secret) || !(shown(d.a) || shown(d.b))) continue;
      const [a, b] = [line[0], line[line.length - 1]];
      // A secret door in a shared wall is marked as a surveyor marks one, with an S. A longer secret way is a line of red dots.
      if (line.length === 2 && Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) secrets += `<path d="M${a[0] - 18} ${a[1]}h36" stroke="${RED}" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="8" fill="#e8d6a9" stroke="${RED}" stroke-width="1.6"/><text x="${a[0]}" y="${a[1] + 3.8}" text-anchor="middle" font-size="10.5" fill="${RED}">S</text>`;
      else secrets += `<polyline points="${line.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
      continue;
    }
    if (!shown(d.a) || !shown(d.b)) continue;
    const dim = firm(d.a) && firm(d.b) ? 1 : firm(d.a) || firm(d.b) ? 0.75 : 0.35;
    const [a, b] = line;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1) ways += stair(a, b, dim);
    else ways += doorway(a[0], a[1], place(d.a).x + place(d.a).w === a[0] || place(d.a).x === a[0], dim);
  }

  return (
    out +
    `<g filter="url(#hand)">${outer}${floors}${walls}${ways}${inside}</g>${secrets}${labels}
    <g fill="${INK}" font-size="11" letter-spacing="1.8" opacity="0.6"><text x="1036" y="62">THE LEADS AND UPPER FLOOR</text><text x="1104" y="288">THE GROUND FLOOR</text><text x="1082" y="724">THE CELLARS, BELOW</text></g>`
  );
}

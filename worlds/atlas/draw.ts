import { DOORS, PLACES } from './hall';
import type { Door, Place } from './hall';

/**
 * The Unfinished Map: the sheet itself.
 *
 * It is drawn the way a surveyor would set out a building: one plan for each
 * floor, rooms sharing their walls, the walls thick and inked in, doors as
 * openings with the swing of the leaf, stairs as flights of treads, and a
 * little of what stands in each room. The sheet is old parchment and the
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
  if (x1 > x0) {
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
  return `<rect width="1000" height="760" fill="#e8d6a9"/><rect width="1000" height="760" filter="url(#stain)"/><rect width="1000" height="760" filter="url(#grain)"/><rect width="1000" height="760" fill="url(#edge)"/>
    <path d="M333 0V760M667 0V760M0 380H1000" stroke="#6b4a22" stroke-width="1.4" opacity="0.2"/><path d="M335 0V760M669 0V760M0 382H1000" stroke="#fff6dc" stroke-width="1.1" opacity="0.34"/>
    <g filter="url(#hand)"><rect x="16" y="14" width="968" height="732" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="23" y="21" width="954" height="718" fill="none" stroke="${INK}" stroke-width="0.8"/></g>`;
}

/** What is on the sheet whatever has been found: the title, the compass, the river. */
function ornaments(): string {
  const [cx, cy, r] = [868, 150, 34];
  let rose = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const long = i % 2 === 0 ? r * 1.28 : r * 0.7;
    const side = r * 0.16;
    rose += `<path d="M${cx + Math.cos(a + 1.57) * side} ${cy + Math.sin(a + 1.57) * side}L${cx + Math.cos(a) * long} ${cy + Math.sin(a) * long}L${cx - Math.cos(a + 1.57) * side} ${cy - Math.sin(a + 1.57) * side}Z" fill="${i % 4 === 0 ? INK : 'none'}" stroke="${INK}" stroke-width="0.8"/>`;
  }
  // The river, down the east side.
  let river = '';
  for (let i = 0; i < 9; i++) river += `<path d="M${926 + (i % 3) * 12} ${250 + i * 54}q7-9 14 0t14 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.55"/>`;
  return `<g filter="url(#hand)">${rose}${river}
      <g transform="translate(44 636)"><path d="M0 0h190v84h-190z" fill="#e2cd9a" stroke="${INK}" stroke-width="1.4"/><path d="M5 5h180v74h-180z" fill="none" stroke="${INK}" stroke-width="0.6"/><path d="M40 68h112M40 65v6M68 65v6M96 65v6M124 65v6M152 65v6" stroke="${INK}" stroke-width="1" fill="none"/></g></g>
    <g fill="${INK}"><text x="${cx}" y="${cy - r * 1.42}" text-anchor="middle" font-size="15">N</text>
      <text x="139" y="661" text-anchor="middle" font-size="17" letter-spacing="1">The Chartmakers'</text><text x="139" y="680" text-anchor="middle" font-size="17" letter-spacing="1">Hall</text>
      <text x="139" y="695" text-anchor="middle" font-size="11.5" font-style="italic">its three floors, by night</text><text x="200" y="709" font-size="9.5" font-style="italic">paces</text>
      <text x="962" y="430" font-size="12" font-style="italic" transform="rotate(90 962 430)" opacity="0.7">the River Harrow</text></g>`;
}
/** The sheet with nothing on it but its own ornaments. */
export const bare = (): string => DEFS + parchment() + ornaments();
/** The map folded up, as it lay on the blanket: one sixth of the sheet, back outwards, tied, with her seal. */
export const folded = (): string =>
  DEFS +
  `<rect x="341" y="200" width="333" height="380" fill="#000" opacity="0.4"/>
   <clipPath id="packet"><rect x="333" y="190" width="334" height="380"/></clipPath>
   <g clip-path="url(#packet)"><rect width="1000" height="760" fill="#d9c391"/><rect width="1000" height="760" filter="url(#stain)"/><rect width="1000" height="760" filter="url(#grain)"/>
     <path d="M333 196H667M333 200H667M333 562H667M333 566H667" stroke="#6b4a22" stroke-width="0.8" opacity="0.5"/>
     <g filter="url(#hand)"><rect x="351" y="210" width="298" height="340" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.45"/><path d="M333 380H667M500 190V570" stroke="#4a2f14" stroke-width="5" opacity="0.6"/></g></g>
   <circle cx="500" cy="380" r="30" fill="${RED}"/><circle cx="500" cy="380" r="23" fill="none" stroke="#5f2218" stroke-width="2"/>
   <text x="500" y="390" text-anchor="middle" font-size="27" font-style="italic" fill="#f0d9b0">M</text>
   <text x="420" y="300" text-anchor="middle" font-size="15" font-style="italic" fill="${INK}" opacity="0.75">for my</text><text x="580" y="300" text-anchor="middle" font-size="15" font-style="italic" fill="${INK}" opacity="0.75">apprentice</text>`;

/** A flight of stairs between two floors: side walls and treads. */
function stair(x: number, y0: number, y1: number, dim: number): string {
  let treads = '';
  for (let y = y0 + 5; y < y1 - 1; y += 6) treads += `M${x - 15} ${y}h30`;
  return `<g opacity="${dim}"><rect x="${x - 19}" y="${y0 - 5}" width="38" height="${y1 - y0 + 10}" fill="${FLOOR}"/><path d="M${x - 19} ${y0 - 5}V${y1 + 5}M${x + 19} ${y0 - 5}V${y1 + 5}" stroke="${INK}" stroke-width="5"/><path d="${treads}" stroke="${INK}" stroke-width="1"/></g>`;
}
/** A door in a shared wall: the wall is opened, and the leaf drawn standing open with the sweep of its swing. */
function doorway(x: number, y: number, upright: boolean, dim: number): string {
  const w = 17;
  const r = w * 1.7;
  return upright
    ? `<g opacity="${dim}"><rect x="${x - 5.5}" y="${y - w}" width="11" height="${w * 2}" fill="${FLOOR}"/><path d="M${x} ${y - w}h${r}" stroke="${INK}" stroke-width="1.8"/><path d="M${x + r} ${y - w}A${r} ${r} 0 0 1 ${x} ${y + w * 0.7}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="2 2"/></g>`
    : `<g opacity="${dim}"><rect x="${x - w}" y="${y - 5.5}" width="${w * 2}" height="11" fill="${FLOOR}"/><path d="M${x - w} ${y}v${-r}" stroke="${INK}" stroke-width="1.8"/><path d="M${x - w} ${y - r}A${r} ${r} 0 0 1 ${x + w * 0.7} ${y}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="2 2"/></g>`;
}

/** A little of what stands in each room, in thin line, as on any careful plan. */
const FURNISH: Record<string, string> = {
  garret: [0, 1, 2].map((i) => `<rect x="${72 + i * 56}" y="150" width="40" height="18" rx="2"/><rect x="${72 + i * 56}" y="172" width="40" height="18" rx="2"/><path d="M${80 + i * 56} 150v18M${80 + i * 56} 172v18"/>`).join(''),
  landing: '<path d="M262 152h106M262 160h106M262 168h106M262 176h106M262 184h106"/>',
  drafting: '<rect x="396" y="140" width="70" height="26"/><rect x="476" y="140" width="70" height="26"/><rect x="396" y="172" width="150" height="16"/><path d="M406 140v26M456 140v26M486 140v26M536 140v26"/>',
  study: '<rect x="76" y="332" width="74" height="34"/><circle cx="113" cy="378" r="8"/><rect x="190" y="330" width="50" height="60"/><path d="M190 350h50M190 370h50"/>',
  gallery: [0, 1, 2, 3, 4].map((i) => `<rect x="${268 + i * 58}" y="254" width="34" height="5"/>`).join(''),
  atlas: '<rect x="624" y="330" width="80" height="46"/><path d="M664 330v46"/><circle cx="720" cy="290" r="13"/><path d="M711 281l18 18M729 281l-18 18"/>',
  warden: '<rect x="82" y="470" width="78" height="32"/><circle cx="121" cy="456" r="8"/><path d="M196 420v40M204 420v40M212 420v40M220 420v40M228 420v40"/>',
  hall: '<rect x="300" y="430" width="210" height="30"/><circle cx="405" cy="500" r="18"/><circle cx="405" cy="500" r="10"/><rect x="262" y="388" width="10" height="50"/><path d="M262 400h10M262 412h10M262 424h10"/>',
  kitchens: '<rect x="704" y="410" width="48" height="26"/><path d="M714 410q4-12 14 0t14 0"/><rect x="600" y="500" width="60" height="30"/><circle cx="730" cy="520" r="10"/>',
  courtyard: '<circle cx="405" cy="640" r="20"/><circle cx="405" cy="640" r="12"/><rect x="380" y="692" width="50" height="14"/><rect x="368" y="686" width="16" height="22"/><rect x="426" y="686" width="16" height="22"/>',
  cellars: [0, 1, 2].map((i) => `<circle cx="${636 + i * 44}" cy="696" r="15"/><path d="M${621 + i * 44} 696h30"/>`).join(''),
  rivergate: '<path d="M876 646v44M884 646v44M892 646v44"/>',
  leads: [0, 1, 2, 3].map((i) => `<rect x="${200 + i * 150}" y="36" width="18" height="12"/>`).join(''),
};
/** The round turrets at the corners of the principal floor, each drawn when the room it belongs to is. */
const TURRETS: [string, number, number][] = [['study', 60, 250], ['atlas', 760, 250], ['warden', 60, 560], ['kitchens', 760, 560]];

/** Draws the whole plan as it is at this moment. */
export function render(v: View): string {
  let out = DEFS + parchment() + ornaments();
  const shown = (id: string) => v.ink.has(id) || v.faint.has(id);
  const firm = (id: string) => v.ink.has(id);

  let walls = '';
  let floors = '';
  let inside = '';
  let labels = '';
  for (const p of PLACES) {
    if (!shown(p.id)) continue;
    const f = firm(p.id);
    const open = p.id === 'courtyard' || p.id === 'leads';
    const fresh = v.fresh.has(p.id) ? ' fresh' : '';
    if (f) {
      floors += `<g class="floor${fresh}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${FLOOR}"/>${open ? `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="url(#${p.id === 'leads' ? 'slate' : 'cobble'})"/>` : ''}</g>`;
      // Stone walls: thick, and hatched as a mason's plan hatches them. The courtyard and the leads have a parapet instead.
      walls += open
        ? `<rect class="parapet${fresh}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 5"/>`
        : `<rect class="wall${fresh}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="url(#stone)" stroke-width="9" pathLength="1"/>`;
      inside += `<g class="things${fresh}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.5">${FURNISH[p.id] ?? ''}</g>`;
    } else walls += `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="8 6" opacity="0.4"/>`;
    const small = p.h < 60;
    labels += `<text x="${small ? p.x + 14 : p.x + p.w / 2}" y="${p.y + (small ? 17 : 23)}" text-anchor="${small ? 'start' : 'middle'}" font-size="${p.w < 125 ? 11.5 : 14}" font-style="italic" letter-spacing="0.5" fill="${INK}" opacity="${f ? 0.95 : 0.5}">${p.name}</text>`;
    if (v.moves.includes(p.id)) labels += `<rect class="go" data-go="${p.id}" x="${p.x + 7}" y="${p.y + 7}" width="${p.w - 14}" height="${p.h - 14}" rx="3" fill="rgba(138,51,36,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  }
  for (const [id, x, y] of TURRETS) if (firm(id)) walls += `<circle cx="${x}" cy="${y}" r="24" fill="${FLOOR}" stroke="url(#stone)" stroke-width="9"/><path d="M${x - 9} ${y}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M${x} ${y - 9}v18M${x - 9} ${y}h18" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>`;

  // The ways between rooms.
  let ways = '';
  let secrets = '';
  for (const d of DOORS) {
    const line = way(d);
    if (d.secret) {
      if (!v.know.includes(d.secret) || !(shown(d.a) || shown(d.b))) continue;
      const [a, b] = [line[0], line[line.length - 1]];
      // A secret door in a shared wall is marked as a surveyor marks one, with an S. A longer secret way is a line of red dots.
      if (line.length === 2 && Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) secrets += `<path d="M${a[0] - 18} ${a[1]}h36" stroke="${RED}" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="7.5" fill="#e8d6a9" stroke="${RED}" stroke-width="1.6"/><text x="${a[0]}" y="${a[1] + 3.6}" text-anchor="middle" font-size="10" fill="${RED}">S</text>`;
      else secrets += `<polyline points="${line.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
      continue;
    }
    if (!shown(d.a) || !shown(d.b)) continue;
    const dim = firm(d.a) && firm(d.b) ? 1 : firm(d.a) || firm(d.b) ? 0.75 : 0.35;
    const [a, b] = line;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1) ways += stair(a[0], Math.min(a[1], b[1]), Math.max(a[1], b[1]), dim);
    else ways += doorway(a[0], a[1], place(d.a).x + place(d.a).w === a[0] || place(d.a).x === a[0], dim);
  }

  return (
    out +
    `<g filter="url(#hand)">${floors}${walls}${ways}${inside}</g>${secrets}${labels}
    <g fill="${INK}" font-size="10" letter-spacing="1.6" opacity="0.6"><text x="772" y="56">THE LEADS AND UPPER FLOOR</text><text x="796" y="268">PRINCIPAL FLOOR</text><text x="800" y="724">THE CELLARS</text></g>`
  );
}

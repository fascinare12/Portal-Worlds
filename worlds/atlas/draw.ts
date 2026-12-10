import { DOORS, PLACES } from './hall';
import type { Door, Place } from './hall';

/**
 * The Unfinished Map: the sheet itself. Old parchment, brown ink, a hand
 * that wanders a little; rooms that are drawn only once the map has been
 * carried into them; and footprints, each pair with its name.
 */

const INK = '#3b2a1a';
const RED = '#8a3324';
export const place = (id: string): Place => PLACES.find((p) => p.id === id)!;
const mid = (p: Place): [number, number] => [p.x + p.w / 2, p.y + p.h / 2];

/** The line a way takes from one room's wall to the other's. */
export function way(d: Door): number[][] {
  if (d.path) return d.path;
  const a = place(d.a);
  const b = place(d.b);
  const x0 = Math.max(a.x, b.x);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y0 = Math.max(a.y, b.y);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  if (x1 > x0) {
    // One is above the other: a short straight passage between them.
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

/** A pair of footprints at a point, facing a way: a sole and a heel. */
function print(x: number, y: number, angle: number, left: boolean, colour: string, extra = ''): string {
  const off = left ? -4.4 : 4.4;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(0)}) translate(0 ${off})" fill="${colour}" ${extra}><ellipse cx="2" cy="0" rx="5.2" ry="3"/><circle cx="-5.4" cy="0" r="2.2"/></g>`;
}
/** Footprints along a walk, one after another. `fresh` makes them appear in turn, as if being trodden now. */
export function prints(line: number[][], colour: string, opacity: number, fresh: boolean): string {
  let out = '';
  let n = 0;
  let carry = 9;
  for (let i = 0; i < line.length - 1; i++) {
    const [x0, y0] = line[i];
    const [x1, y1] = line[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const angle = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    for (let d = carry; d < len; d += 16) {
      const t = d / len;
      out += print(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, angle, n % 2 === 0, colour, fresh ? `class="step" style="animation-delay:${(n * 0.045).toFixed(2)}s"` : '');
      n++;
      carry = d + 16 - len;
    }
  }
  return `<g opacity="${opacity}">${out}</g>`;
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
  you: { at: string; name: string; hidden: boolean; with: string | null };
  /** Everyone else the map can see: where they stand and what it calls them. */
  others: { id: string; name: string | null; at: string }[];
  /** Walks taken lately, newest last, with how many ticks ago. */
  trails: { name: string | null; you: boolean; from: string; to: string; age: number }[];
}

const DEFS = `<defs>
  <filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter>
  <filter id="stain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.27  0 0 0 0 0.1  0 0 0 0.55 -0.16"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 0.16 0"/></filter>
  <radialGradient id="edge" cx="50%" cy="50%" r="72%"><stop offset="62%" stop-color="#5a3c18" stop-opacity="0"/><stop offset="100%" stop-color="#5a3c18" stop-opacity="0.5"/></radialGradient>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="${INK}" stroke-width="0.7" opacity="0.22"/></pattern>
</defs>`;

/** The sheet with nothing drawn on it yet but its own ornaments. */
function sheet(): string {
  const rose = (cx: number, cy: number, r: number) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const long = i % 2 === 0 ? r * 1.25 : r * 0.7;
      const px = cx + Math.cos(a) * long;
      const py = cy + Math.sin(a) * long;
      const side = r * 0.16;
      s += `<path d="M${cx + Math.cos(a + 1.57) * side} ${cy + Math.sin(a + 1.57) * side}L${px} ${py}L${cx - Math.cos(a + 1.57) * side} ${cy - Math.sin(a + 1.57) * side}Z" fill="${i % 4 === 0 ? INK : 'none'}" stroke="${INK}" stroke-width="0.8"/>`;
    }
    return s + `<text x="${cx}" y="${cy - r * 1.36}" text-anchor="middle" font-size="15" fill="${INK}">N</text>`;
  };
  return `<rect width="1000" height="760" fill="#e8d6a9"/><rect width="1000" height="760" filter="url(#stain)"/><rect width="1000" height="760" filter="url(#grain)"/><rect width="1000" height="760" fill="url(#edge)"/>
    <path d="M333 0V760M667 0V760M0 380H1000" stroke="#6b4a22" stroke-width="1.2" opacity="0.16"/><path d="M335 0V760M669 0V760M0 382H1000" stroke="#fff6dc" stroke-width="1" opacity="0.3"/>
    <g filter="url(#hand)"><rect x="18" y="18" width="964" height="724" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="26" y="26" width="948" height="708" fill="none" stroke="${INK}" stroke-width="0.8"/>
      ${rose(872, 212, 30)}
      <g transform="translate(70 654)"><path d="M0 0h232v76h-232z" fill="#e2cd9a" stroke="${INK}" stroke-width="1.4"/><path d="M5 5h222v66h-222z" fill="none" stroke="${INK}" stroke-width="0.6"/>
        <path d="M60 60h112M60 57v6M88 57v6M116 57v6M144 57v6M172 57v6" stroke="${INK}" stroke-width="1" fill="none"/></g>
    </g>
    <g transform="translate(70 654)" fill="${INK}"><text x="116" y="30" text-anchor="middle" font-size="19" letter-spacing="1.5">The Chartmakers' Hall</text>
      <text x="116" y="49" text-anchor="middle" font-size="12.5" font-style="italic">as it stands by night</text><text x="180" y="64" font-size="10" font-style="italic">paces</text></g>`;
}

/** The sheet before the map has been unfolded: nothing on it. */
export const bare = (): string => DEFS + sheet();

/** Draws the whole map as it is at this moment. */
export function render(v: View): string {
  let out = DEFS + sheet();
  const shown = (id: string) => v.ink.has(id) || v.faint.has(id);

  // The ways between rooms: an ordinary passage is two ruled lines; a secret one is a line of red dots.
  let ways = '';
  for (const d of DOORS) {
    if (d.secret) {
      if (!v.know.includes(d.secret) || !(shown(d.a) || shown(d.b))) continue;
      ways += `<polyline points="${way(d).map((p) => p.join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-dasharray="1 7" stroke-linecap="round"/>`;
      continue;
    }
    if (!shown(d.a) || !shown(d.b)) continue;
    const pts = way(d).map((p) => p.join(',')).join(' ');
    const dim = v.ink.has(d.a) && v.ink.has(d.b) ? 1 : 0.4;
    ways += `<g opacity="${dim}"><polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="19"/><polyline points="${pts}" fill="none" stroke="#e6d3a4" stroke-width="15"/></g>`;
  }

  // The rooms. One the map has been carried into is drawn firmly; one it only knows of is a ghost.
  let rooms = '';
  let labels = '';
  for (const p of PLACES) {
    if (!shown(p.id)) continue;
    const firm = v.ink.has(p.id);
    const can = v.moves.includes(p.id);
    const fresh = v.fresh.has(p.id) ? ' fresh' : '';
    rooms += `<g class="room${firm ? '' : ' ghost'}${fresh}" opacity="${firm ? 1 : 0.42}">
      <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${firm ? '#ecdcb2' : 'none'}" stroke="${INK}" stroke-width="${firm ? 3 : 1.6}" ${firm ? '' : 'stroke-dasharray="7 5"'} pathLength="1"/>
      ${firm ? `<rect x="${p.x + 5}" y="${p.y + 5}" width="${p.w - 10}" height="${p.h - 10}" fill="${p.id === 'courtyard' || p.id === 'leads' ? 'url(#hatch)' : 'none'}" stroke="${INK}" stroke-width="0.7"/>` : ''}</g>`;
    const [cx] = mid(p);
    labels += `<text x="${cx}" y="${p.y + 21}" text-anchor="middle" font-size="${p.w < 120 ? 11.5 : 14}" font-style="italic" letter-spacing="0.6" fill="${INK}" opacity="${firm ? 0.92 : 0.5}">${p.name}</text>`;
    if (can) labels += `<rect class="go" data-go="${p.id}" x="${p.x - 4}" y="${p.y - 4}" width="${p.w + 8}" height="${p.h + 8}" rx="4" fill="rgba(138,51,36,0.07)" stroke="${RED}" stroke-width="2.2" stroke-dasharray="5 5"/>`;
  }
  out += `<g filter="url(#hand)">${ways}${rooms}</g>${labels}`;

  // Footprints. Old walks fade out over three ticks.
  for (const t of v.trails) {
    if (!v.ink.has(t.from) && !v.ink.has(t.to)) continue;
    out += prints(walk(t.from, t.to), t.you ? '#1d130b' : t.name ? INK : '#5c5348', [0.85, 0.4, 0.18][t.age] ?? 0, t.age === 0);
  }
  // Where each one stands, and the name beside them.
  const standing = (id: string, slot: number, of: number): [number, number] => {
    const p = place(id);
    const [cx, cy] = mid(p);
    const spread = Math.min(p.w / (of + 0.6), 96);
    // Two side by side are set a little apart up and down as well, so that their names do not run into each other.
    return [cx + (slot - (of - 1) / 2) * spread, cy - 2 + (of > 1 && slot % 2 ? 20 : 0) - (of > 1 ? 10 : 0)];
  };
  const byRoom = new Map<string, { name: string | null; you: boolean }[]>();
  const put = (at: string, who: { name: string | null; you: boolean }) => byRoom.set(at, [...(byRoom.get(at) ?? []), who]);
  put(v.you.at, { name: v.you.name, you: true });
  for (const o of v.others) if (v.ink.has(o.at)) put(o.at, { name: o.name, you: false });
  for (const [at, people] of byRoom) {
    people.forEach((who, i) => {
      const [x, y] = standing(at, i, people.length);
      const colour = who.you ? '#1d130b' : who.name ? INK : '#5c5348';
      const faded = who.you && v.you.hidden ? 0.45 : 1;
      out += `<g opacity="${faded}">${print(x - 5, y, -90, true, colour)}${print(x + 5, y, -90, false, colour)}
        <text x="${x}" y="${y + 23}" text-anchor="middle" font-size="${who.you ? 15 : 13}" font-style="italic" font-weight="${who.you ? 'bold' : 'normal'}" fill="${colour}">${who.name ?? ''}</text></g>`;
      if (who.you && v.you.hidden) out += `<text x="${x}" y="${y + 37}" text-anchor="middle" font-size="11.5" fill="${RED}" font-style="italic">hidden</text>`;
    });
  }
  return out;
}

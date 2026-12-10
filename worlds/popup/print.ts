import { ART, urlOf } from './art';
import { BRACE_FOOT, L, STRIP, W, inner, quads, standAngles, stands } from './fold';
import type { Piece, Spread } from './fold';

/**
 * The Pop-up Book, on real paper.
 *
 * For each spread: one sheet that is the two pages, with the flat pictures
 * printed in place and every glue patch marked with a letter; then the pieces
 * themselves, each with its folds, its glue tabs and the same letters.
 *
 * Everything is drawn at its true size, in centimetres, so the sheets must be
 * printed at 100%, not "fit to page".
 */

const TAB = 1;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const n = (v: number) => v.toFixed(2);
const cutLine = 'fill="none" stroke="#222" stroke-width="0.04"';
const foldLine = 'fill="none" stroke="#222" stroke-width="0.04" stroke-dasharray="0.25 0.18"';
const glue = 'fill="#d9d4c8" stroke="#888" stroke-width="0.03"';
const label = (x: number, y: number, text: string, size = 0.42) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" text-anchor="middle" font-family="sans-serif" fill="#333">${text}</text>`;
const picture = (art: string, x: number, y: number, w: number, h: number, extra = '') => `<image href="${urlOf(art)}" xlink:href="${urlOf(art)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none" ${extra}/>`;

/** Where a point of the open book is on the printed spread: the spine down the middle, the reader at the bottom. */
const sx = (x: number) => W + x;
const sy = (z: number) => L / 2 + z;

/** The two pages, with the stickers printed on and the glue patches marked. */
function base(spread: Spread, names: string[]): string {
  let out = `<rect x="0" y="0" width="${2 * W}" height="${L}" ${cutLine}/><path d="M${W} 0V${L}" ${foldLine}/>`;
  spread.pieces.forEach((p) => {
    if (p.kind === 'sticker') out += picture(p.art, sx(p.x - p.w / 2), sy(p.z - p.h / 2), p.w, p.h);
  });
  spread.pieces.forEach((p, i) => {
    const name = names[i];
    if (p.kind === 'flap') {
      // The flap's tab is glued just beyond its far edge.
      out += `<rect x="${n(sx(p.x - p.w / 2))}" y="${n(sy(p.z - p.h / 2) - TAB)}" width="${n(p.w)}" height="${TAB}" ${glue}/>` + label(sx(p.x), sy(p.z - p.h / 2) - 0.35, name);
    } else if (p.kind === 'slide') {
      // Two bands hold the strip to the page; it slides under them.
      const [, track] = quads(p, 1, 0);
      const xs = track.c.map((c) => c[0]);
      const zs = track.c.map((c) => c[2]);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...xs);
      const z0 = Math.min(...zs);
      const z1 = Math.max(...zs);
      out += `<rect x="${n(sx(x0))}" y="${n(sy(z0))}" width="${n(x1 - x0)}" height="${n(z1 - z0)}" fill="none" stroke="#888" stroke-width="0.03" stroke-dasharray="0.15 0.15"/>`;
      for (const f of [0.3, 0.7]) {
        const bx = p.flip ? x0 + (x1 - x0) * f : (x0 + x1) / 2;
        const bz = p.flip ? (z0 + z1) / 2 : z0 + (z1 - z0) * f;
        const [bw, bh] = p.flip ? [0.8, 2.6] : [2.6, 0.8];
        out += `<rect x="${n(sx(bx) - bw / 2)}" y="${n(sy(bz) - bh / 2)}" width="${bw}" height="${bh}" fill="none" stroke="#888" stroke-width="0.03"/>` + label(sx(bx), sy(bz) + 0.15, name, 0.32);
      }
    } else if (p.kind === 'vfold' || p.kind === 'double') {
      // A strip along each glue line, on the side the tab folds to.
      const [left, right] = quads(p, 1);
      for (const [q, tag, a, b] of [[left, name + '1', 1, 0], [right, name + '2', 0, 1]] as const) {
        const [x0, , z0] = q.c[a];
        const [x1, , z1] = q.c[b];
        const len = Math.hypot(x1 - x0, z1 - z0);
        const ang = (Math.atan2(z1 - z0, x1 - x0) * 180) / Math.PI;
        // The tab may fold to either side of this line; the line itself is what has to be right.
        out += `<g transform="translate(${n(sx(x0))} ${n(sy(z0))}) rotate(${n(ang)})"><rect x="0" y="-0.2" width="${n(len)}" height="0.4" ${glue}/></g>` + label(sx((x0 + x1) / 2), sy((z0 + z1) / 2) + 0.15, tag);
      }
    } else if (p.kind === 'stand') {
      // The foot runs straight out from the spine; the brace's foot slants across the other page.
      const sd = p.x < 0 ? -1 : 1;
      const far = Math.abs(p.x) + p.w / 2;
      out += `<rect x="${n(sx(sd > 0 ? 0.3 : -far))}" y="${n(sy(p.z) - 0.2)}" width="${n(far - 0.3)}" height="0.4" ${glue}/>` + label(sx((sd * far) / 2), sy(p.z) - 0.3, name + '1');
      const [, , braceQuad] = quads(p, 1);
      const [bx, , bz] = braceQuad.c[1];
      const ang = (Math.atan2(bz - p.z, bx) * 180) / Math.PI;
      out += `<g transform="translate(${n(sx(0))} ${n(sy(p.z))}) rotate(${n(ang)})"><rect x="0.3" y="-0.2" width="${n(BRACE_FOOT - 0.3)}" height="0.4" ${glue}/></g>` + label(sx(bx / 2) - sd * 0.6, sy((p.z + bz) / 2), name + '2');
    } else if (stands(p)) {
      const a = p.kind === 'tent' ? p.reach - p.x : p.reach;
      const b = p.kind === 'tent' ? p.reach + p.x : p.reach;
      const y = sy(p.z - p.w / 2);
      out += `<rect x="${n(sx(-a) - TAB)}" y="${n(y)}" width="${TAB}" height="${n(p.w)}" ${glue}/>` + label(sx(-a) - TAB / 2, sy(p.z) + 0.15, name + '1');
      out += `<rect x="${n(sx(b))}" y="${n(y)}" width="${TAB}" height="${n(p.w)}" ${glue}/>` + label(sx(b) + TAB / 2, sy(p.z) + 0.15, name + '2');
      if (p.kind === 'platform') out += `<rect x="${n(sx(0) - TAB / 2)}" y="${n(y)}" width="${TAB}" height="${n(p.w)}" ${glue}/>` + label(sx(0), sy(p.z) + 0.15, name + '3');
    }
  });
  return out;
}

/** One piece, flat, with its folds and tabs: what to cut out. Returns the drawing and its size. */
function net(p: Piece, name: string): { svg: string; w: number; h: number; note: string } | null {
  const pad = 0.3;
  if (p.kind === 'slide') {
    const len = p.reach + (p.flip ? p.w : p.h) + 2.2;
    const svg =
      `<rect x="${pad}" y="${pad}" width="0.9" height="${n(len)}" ${cutLine}/>` + label(pad + 0.45, pad + len - 0.4, 'pull', 0.28) +
      picture(p.art, pad + 1.6, pad, p.w, p.h) + `<rect x="${n(pad + 1.6)}" y="${pad}" width="${n(p.w)}" height="${n(p.h)}" ${foldLine.replace('0.25 0.18', '0.06 0.12')}/>` +
      [0, 1].map((i) => `<rect x="${n(pad + 2.2 + p.w + i * 1.3)}" y="${pad}" width="0.8" height="2.6" ${cutLine}/><rect x="${n(pad + 2.2 + p.w + i * 1.3)}" y="${pad}" width="0.8" height="0.6" ${glue}/><rect x="${n(pad + 2.2 + p.w + i * 1.3)}" y="${n(pad + 2)}" width="0.8" height="0.6" ${glue}/>`).join('');
    return { svg, w: pad * 2 + 2.2 + p.w + 2.6, h: Math.max(len, p.h, 2.6) + 2 * pad, note: `${name}: a pull tab. Cut out the long strip, the picture and the two short bands. Glue the picture on one end of the strip. Lay the strip in the dotted track on the page, picture at the start, and glue the two bands over it by their grey ends only, at the boxes marked ${name}, so that the strip slides under them. Pull the other end.` };
  }
  if (p.kind === 'double') {
    const small = inner(p);
    const first = net({ ...p, kind: 'vfold', flip: !p.flip }, name)!;
    const second = net({ ...p, kind: 'vfold', art: p.art2 ?? p.art, w: small.w, h: small.h, flip: true }, name + 'x')!;
    return {
      svg: first.svg + `<g transform="translate(${n(first.w + 0.4)} 0)">${second.svg}</g>`,
      w: first.w + second.w + 0.4,
      h: Math.max(first.h, second.h),
      note: `${name}: a double V. The big piece is an ordinary V-fold: fold it down the middle and glue ${name}1 and ${name}2 to the pages, opening towards you. The small piece goes inside it, across the big one's fold: fold it down the middle, and glue ${name}x1 to the left wing and ${name}x2 to the right wing, ${small.up.toFixed(1)} cm up from the page, with its fold exactly on the big fold and its tabs pointing up at the same angle as the big piece's tabs make with the spine. Shut the big piece on it to let it find its place.`,
    };
  }
  if (p.kind === 'vfold') {
    const w = 2 * p.w;
    const cutOut = ART[p.art]?.paper === false;
    const svg =
      picture(p.art, pad, pad, w, p.h) +
      `<rect x="${pad}" y="${pad}" width="${n(w)}" height="${n(p.h)}" ${cutOut ? foldLine.replace('0.25 0.18', '0.06 0.12') : cutLine}/>` +
      `<path d="M${n(pad + p.w)} ${pad}V${n(pad + p.h)}" ${foldLine}/><path d="M${pad} ${n(pad + p.h)}H${n(pad + w)}" ${foldLine}/>` +
      `<rect x="${pad}" y="${n(pad + p.h)}" width="${n(p.w - 0.15)}" height="${TAB}" ${glue}/><rect x="${n(pad + p.w + 0.15)}" y="${n(pad + p.h)}" width="${n(p.w - 0.15)}" height="${TAB}" ${glue}/>` +
      label(pad + p.w / 2, pad + p.h + 0.65, name + '1') +
      label(pad + p.w * 1.5, pad + p.h + 0.65, name + '2');
    return { svg, w: w + 2 * pad, h: p.h + TAB + 2 * pad, note: `${name}: a V-fold. Fold down the middle so the picture is outside${p.flip ? '' : ' (its corner points towards you)'}. Fold both tabs the same way, whichever hides them best. ${cutOut ? 'Cut round the picture, but leave the bottom edge and tabs whole. ' : ''}Glue ${name}1 on the left page and ${name}2 on the right, with the bottom edge of the piece along the grey line and the fold exactly on the spine.` };
  }
  if (p.kind === 'tent') {
    const left = p.reach + p.x + p.h;
    const right = p.reach - p.x + p.h;
    const x = pad + TAB;
    const svg =
      picture(p.art, x, pad, left + right, p.w) +
      `<rect x="${pad}" y="${pad}" width="${n(left + right + 2 * TAB)}" height="${n(p.w)}" ${cutLine}/>` +
      `<path d="M${n(x)} ${pad}V${n(pad + p.w)}M${n(x + left)} ${pad}V${n(pad + p.w)}M${n(x + left + right)} ${pad}V${n(pad + p.w)}" ${foldLine}/>` +
      `<rect x="${pad}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/><rect x="${n(x + left + right)}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/>` +
      label(pad + TAB / 2, pad + p.w / 2, name + '1') +
      label(x + left + right + TAB / 2, pad + p.w / 2, name + '2');
    return { svg, w: left + right + 2 * TAB + 2 * pad, h: p.w + 2 * pad, note: `${name}: a tent. Fold the middle line into a ridge and both tabs outwards. Glue ${name}1 on the left page${Math.abs(p.x) > 0.01 ? ' (the longer side goes nearer the spine)' : ''}, then shut the book on ${name}2 so that it finds its own place.` };
  }
  if (p.kind === 'platform') {
    const x = pad + TAB;
    const widths = [p.h, p.reach, p.reach, p.h];
    let at = x;
    let folds = `M${n(x)} ${pad}V${n(pad + p.w)}`;
    for (const d of widths) folds += `M${n((at += d))} ${pad}V${n(pad + p.w)}`;
    const total = 2 * p.h + 2 * p.reach;
    const legX = x + total + TAB + 0.8;
    const svg =
      picture(p.art, x + p.h, pad, 2 * p.reach, p.w) +
      `<rect x="${pad}" y="${pad}" width="${n(total + 2 * TAB)}" height="${n(p.w)}" ${cutLine}/><path d="${folds}" ${foldLine}/>` +
      `<rect x="${pad}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/><rect x="${n(x + total)}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/>` +
      label(pad + TAB / 2, pad + p.w / 2, name + '1') +
      label(x + total + TAB / 2, pad + p.w / 2, name + '2') +
      // The middle leg: a strip folded into a T at each end.
      `<rect x="${n(legX)}" y="${pad}" width="${n(p.h + 2 * TAB)}" height="${n(p.w)}" ${cutLine}/><path d="M${n(legX + TAB)} ${pad}V${n(pad + p.w)}M${n(legX + TAB + p.h)} ${pad}V${n(pad + p.w)}" ${foldLine}/>` +
      `<rect x="${n(legX)}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/><rect x="${n(legX + TAB + p.h)}" y="${pad}" width="${TAB}" height="${n(p.w)}" ${glue}/>` +
      label(legX + TAB / 2, pad + p.w / 2, name + '3') +
      label(legX + TAB + p.h + TAB / 2, pad + p.w / 2, 'top');
    return { svg, w: legX + p.h + 2 * TAB + pad, h: p.w + 2 * pad, note: `${name}: a platform. Fold the long strip into a table with a crease across the middle of its top, and glue ${name}1 and ${name}2 to the pages. The short strip is the middle leg: glue its "top" tab under the crease, fold tab ${name}3 in half along its length, and glue half to each page across the spine.` };
  }
  if (p.kind === 'stand') {
    // Laid flat: the brace unfolds to the far side of the crease from the picture.
    const { lean, corner } = standAngles;
    const k = Math.min(STRIP, p.h);
    const near = Math.abs(p.x) - p.w / 2;
    const far = Math.abs(p.x) + p.w / 2;
    const tip = [k / Math.tan(lean), k];
    const end = [BRACE_FOOT * Math.cos(lean + corner), BRACE_FOOT * Math.sin(lean + corner)];
    const left = -end[0] + TAB + pad;
    const X = (v: number) => n(left + v);
    const Y = (v: number) => n(pad + p.h - v);
    // The brace's tab, standing out square from its foot.
    const along = [end[0] / BRACE_FOOT, end[1] / BRACE_FOOT];
    const off = [-along[1] * TAB, along[0] * TAB];
    const svg =
      picture(p.art, left + near, pad, p.w, p.h) +
      `<path d="M${X(0)} ${Y(0)}H${X(far)}V${Y(p.h)}H${X(near)}V${Y(k)}H${X(tip[0])}L${X(end[0])} ${Y(end[1])}Z" ${cutLine}/>` +
      `<path d="M${X(0)} ${Y(0)}L${X(tip[0])} ${Y(tip[1])}" ${foldLine}/><path d="M${X(0.3)} ${Y(0)}H${X(far)}" ${foldLine}/>` +
      `<rect x="${X(0.3)}" y="${Y(0)}" width="${n(far - 0.3)}" height="${TAB}" ${glue}/>` +
      `<path d="M${X(along[0] * 0.3)} ${Y(along[1] * 0.3)}L${X(end[0])} ${Y(end[1])}L${X(end[0] + off[0])} ${Y(end[1] + off[1])}L${X(along[0] * 0.3 + off[0])} ${Y(along[1] * 0.3 + off[1])}Z" ${glue}/>` +
      label(left + far / 2, pad + p.h + 0.65, name + '1') +
      label(left + end[0] / 2 + off[0] / 2, pad + p.h - end[1] / 2 - off[1] / 2 + 0.15, name + '2');
    return { svg, w: left + far + pad, h: p.h + TAB + 2 * pad, note: `${name}: a stand-up. Fold the slanting line so that the small triangle goes behind the picture. Fold both tabs. Glue ${name}1 along its grey line, with the corner of the piece exactly on the spine, then shut the book on ${name}2 so that the brace finds its own place.` };
  }
  if (p.kind === 'flap') {
    const svg = picture(p.art, pad, pad + TAB, p.w, p.h) + `<rect x="${pad}" y="${pad}" width="${n(p.w)}" height="${n(p.h + TAB)}" ${cutLine}/><path d="M${pad} ${n(pad + TAB)}H${n(pad + p.w)}" ${foldLine}/><rect x="${pad}" y="${pad}" width="${n(p.w)}" height="${TAB}" ${glue}/>` + label(pad + p.w / 2, pad + 0.65, name);
    return { svg, w: p.w + 2 * pad, h: p.h + TAB + 2 * pad, note: `${name}: a flap. Fold the tab back and glue it on patch ${name}.` };
  }
  return null;
}

/** Everything needed to make the book, as sheets to print. */
/** One side of a sheet of paper, as wide and tall as the open book, with a line of small print above it. */
const PAGE_W = 2 * W;
const PAGE_H = L;
const page = (inner: string, caption = '') => `<section class="pg"><p class="cap">${caption}&nbsp;</p>${inner}</section>`;
const BLANK = '<section class="pg blank"><p class="cap">This side is left blank on purpose.</p></section>';

/**
 * Everything needed to make the book, as pages to print on both sides of the paper.
 *
 * It comes in three parts, each a whole number of sheets:
 *
 * 1. How to make it.
 * 2. The book itself, laid out so that the sheets fold in half and nest inside one another: the first
 *    sheet has the back and front covers outside and the second and second-last pages inside, the next
 *    sheet the third and third-last, and so on. The two pages of a spread are therefore on different
 *    sheets, and meet at the fold when the sheets are nested.
 * 3. The pieces to cut out, each sheet with nothing on its back, so that cutting one out spoils nothing.
 */
export function sheets(title: string, spreads: Spread[], lines: string[] = [], cover: Spread | null = null, backs: (string | undefined)[] = []): string {
  // ---- The pages of the book, in reading order ----
  const leaves: { inner: string; name: string }[] = [];
  const coverArt = label(W / 2, 2.6, title, 0.9) + (cover ? cover.pieces.map((p) => picture(p.art, W / 2 + p.x - p.w / 2, L / 2 + p.z - p.h / 2, p.w, p.h)).join('') : '');
  leaves.push({ inner: coverArt, name: 'front cover' });
  const nets: { svg: string; w: number; h: number; caption: string }[] = [];
  const notes: string[] = [];
  spreads.forEach((spread, s) => {
    // A piece's name carries its spread's number, since the two halves of a printed sheet belong to different spreads.
    const names = spread.pieces.map((_, i) => `${s + 1}${LETTERS[i % LETTERS.length]}`);
    const back = backs[s] ? `<image href="${backs[s]}" xlink:href="${backs[s]}" x="0" y="0" width="${2 * W}" height="${L}" preserveAspectRatio="none"/>` : '';
    const whole = back + base(spread, names);
    // Each half of the spread is its own page: the same drawing, seen through a window half as wide.
    for (const [side, from] of [['left', 0], ['right', W]] as const) leaves.push({ inner: `<svg x="0" y="0" width="${W}" height="${L}" viewBox="${from} 0 ${W} ${L}">${whole}</svg>`, name: `spread ${s + 1}, ${side}` });
    const here: string[] = [];
    spread.pieces.forEach((p, i) => {
      const made = net(p, names[i]);
      if (!made) return;
      nets.push({ svg: made.svg, w: made.w, h: made.h, caption: `Piece ${names[i]}, for spread ${s + 1}` });
      here.push(made.note);
    });
    if (here.length) notes.push(`<b>Spread ${s + 1}${lines[s] ? `</b> <i>${lines[s]}</i>` : '</b>'}`, ...here);
  });
  // Folded sheets hold four pages each. If the book does not fill them, the spare pages go at the end.
  let spare = 0;
  while ((leaves.length + 1) % 4 !== 0) leaves.push({ inner: spare++ === 0 ? label(W / 2, L / 2, 'The End', 0.9) : '', name: 'spare' });
  leaves.push({ inner: '', name: 'back cover' });

  // ---- How to make it ----
  const count = leaves.length / 4;
  const intro = `<h1>${title}</h1>
    <p><b>Print on both sides of the paper, flipping on the short edge, at 100% (not "fit to page").</b> Card or heavy paper is best.</p>
    <p><span class="k cut"></span> cut &nbsp; <span class="k fold"></span> fold &nbsp; <span class="k glue"></span> glue here</p>
    <ol><li>These instructions come first. Keep them out.</li>
    <li>The next ${count === 1 ? 'sheet is' : `${count} sheets are`} the book. Cut each along its outside edge. Fold each in half along the dashed line, with the side marked "front" outwards. Nest them inside one another in order, sheet 1 on the outside. Staple or sew along the fold.</li>
    <li>The sheets after that are the pieces, each with a blank back. Cut them out.</li>
    <li>Each grey tab on a piece has a letter. Glue it on the grey patch with the same letter, on the spread named beside the piece. For a piece that goes on both pages, glue one side, then shut the book on the other so that it finds its own place.</li></ol>`;
  const texts: string[] = [];
  const per = 11;
  let rest = notes.slice();
  texts.push(intro + (rest.length ? `<ul class="notes">${rest.splice(0, 5).map((t) => `<li>${t}</li>`).join('')}</ul>` : ''));
  while (rest.length) texts.push(`<ul class="notes">${rest.splice(0, per).map((t) => `<li>${t}</li>`).join('')}</ul>`);
  rest = [];
  let out = texts.map((t) => `<section class="pg text">${t}</section>`).join('');
  if (texts.length % 2) out += BLANK;

  // ---- The book, sheet by sheet ----
  const side = (left: number, right: number, caption: string): string => {
    // Each page says, small, in its outer bottom corner, which page of the book it is.
    const draw = (leaf: { inner: string; name: string }, x: number) => `<g transform="translate(${x} 0)">${leaf.inner}<text x="${x === 0 ? 0.3 : W - 0.3}" y="${L - 0.25}" font-size="0.3" text-anchor="${x === 0 ? 'start' : 'end'}" font-family="sans-serif" fill="#999">${leaf.name}</text></g>`;
    return page(`<svg xmlns="http://www.w3.org/2000/svg" width="${PAGE_W}cm" height="${PAGE_H}cm" viewBox="0 0 ${PAGE_W} ${PAGE_H}">${draw(leaves[left], 0)}${draw(leaves[right], W)}<rect x="0" y="0" width="${PAGE_W}" height="${PAGE_H}" ${cutLine}/><path d="M${W} 0V${L}" ${foldLine}/></svg>`, `${caption}: ${leaves[left].name} | ${leaves[right].name}`);
  };
  const last = leaves.length - 1;
  for (let i = 0; i < count; i++) {
    // Outside: a late page on the left and an early one on the right. Inside: the next early page on the left, the next late one on the right.
    out += side(last - 2 * i, 2 * i, `Book sheet ${i + 1} of ${count}, front`);
    out += side(2 * i + 1, last - 2 * i - 1, `Book sheet ${i + 1} of ${count}, back`);
  }

  // ---- The pieces: packed onto sheets in rows, each sheet with a blank back ----
  const gap = 0.35;
  const capH = 0.45;
  const rows: string[][] = [[]];
  let x = 0;
  let y = 0;
  let tall = 0;
  for (const piece of nets) {
    if (x > 0 && x + piece.w > PAGE_W) {
      x = 0;
      y += tall + gap;
      tall = 0;
    }
    if (y > 0 && y + piece.h + capH > PAGE_H) {
      rows.push([]);
      x = 0;
      y = 0;
      tall = 0;
    }
    const long = piece.w > PAGE_W || piece.h + capH > PAGE_H;
    rows[rows.length - 1].push(`<figure style="left:${n(x)}cm;top:${n(y)}cm"><figcaption>${piece.caption}${long ? ' (too big for one sheet: make it smaller in the book)' : ''}</figcaption><svg xmlns="http://www.w3.org/2000/svg" width="${n(piece.w)}cm" height="${n(piece.h)}cm" viewBox="0 0 ${n(piece.w)} ${n(piece.h)}">${piece.svg}</svg></figure>`);
    x += piece.w + gap;
    tall = Math.max(tall, piece.h + capH);
  }
  const filled = rows.filter((r) => r.length);
  filled.forEach((r, i) => {
    out += `<section class="pg pieces"><p class="cap">Pieces, sheet ${i + 1} of ${filled.length}&nbsp;</p><div class="lay">${r.join('')}</div></section>`;
    if (i < filled.length - 1) out += BLANK;
  });
  return out;
}

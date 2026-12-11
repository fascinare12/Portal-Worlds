import './atlas.css';
import { H, W, folded, place as placed, render, use } from './draw';
import type { View } from './draw';
import { clear, stage, where } from './live';
import type { Part } from './live';
import { EMBER } from './ember';
import { FAIR } from './fair';
import { HALL } from './hall';
import { HARROW } from './harrow';
import { VELL } from './vell';
import { WOOD } from './wood';
import { STAIR } from './stair';
import { HERON } from './heron';
import { ROCK } from './rock';
import { UNDER } from './under';
import { called, roams } from './types';
import type { Act, Chapter, Meeting, State } from './types';

/**
 * The Unfinished Map: how it is played.
 *
 * The map is the game. You move by touching a room next to the one you are
 * in. Every step you take, everyone else takes one too, and the map shows
 * you where they are, wherever it has been carried. Waiting is a step.
 * Hiding is a step. Nobody is hurt: being found costs time, and time is what
 * every chapter is short of.
 *
 * The story is in chapters, each a place with a sheet of its own. What is
 * found out and given up in one is carried into the next.
 */

const CHAPTERS: Chapter[] = [HALL, HARROW, FAIR, EMBER, VELL, WOOD, STAIR, HERON, ROCK, UNDER];
const ORDINAL = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** What comes after the last chapter that is drawn. */
const NEXT = 'Chapter four, the Ember Line, is not drawn yet.';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const svg = document.getElementById('map') as unknown as SVGSVGElement;
const live = document.getElementById('live') as unknown as SVGSVGElement;
const scroll = el('scroll');
const sheet = el('sheet');
const panel = el('panel');
const reader = el('reader');

// ---- What is kept ----

const STORE = 'portal-worlds-atlas-v1';
/** What is kept of one chapter. */
interface Leaf {
  /** Rooms the map has drawn, on any visit: the ink stays. */
  ink: string[];
  /** Secret ways found, on any visit. */
  secrets: string[];
  /** Ways it has been brought to an end. */
  endings: string[];
  /** What was carried out of it, the last time it was finished. */
  out?: Record<string, number>;
}
interface Kept {
  name: string;
  ch: Record<string, Leaf>;
  /** The chapter in progress, if there is one. */
  run: State | null;
  /** How large the reader likes the sheet. */
  zoom?: number;
}
function load(): Kept {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const k = JSON.parse(raw) as Kept & { ink?: string[]; secrets?: string[]; endings?: string[] };
      // As it was kept when the Hall was the only chapter there was.
      const ch = k.ch ?? (Array.isArray(k.ink) ? { hall: { ink: k.ink, secrets: k.secrets ?? [], endings: k.endings ?? [] } } : {});
      let run = k.run ?? null;
      if (run && !run.ch) run = { ...run, ch: 'hall', past: {}, trail: [run.at] };
      return { name: k.name ?? '', ch, run, zoom: k.zoom };
    }
  } catch {
    // Private windows: it still plays, it is just not remembered.
  }
  return { name: '', ch: {}, run: null };
}
const kept = load();
function keep(): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(kept));
  } catch {
    // See above.
  }
}

let C: Chapter = HALL;
let s: State;
/** Looking over a chapter's whole sheet without playing it: nothing is kept. */
let peeking = false;
/** True for the one drawing that follows a step, so that everybody is seen to walk it. */
let walked = false;
let fresh = new Set<string>();
/** What the last thing done led to, read out above the room. */
let said = '';
/** A meeting that has to be answered before anything else. */
let meeting: Meeting | null = null;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const placeName = (id: string) => C.places.find((p) => p.id === id)!.name;
const leaf = (c: Chapter = C): Leaf => (kept.ch[c.id] ??= { ink: [], secrets: [], endings: [] });
const secretsOf = (c: Chapter) => c.doors.filter((d) => d.secret).map((d) => d.secret!);
function turnTo(c: Chapter): void {
  C = c;
  use(c);
  // Each chapter's sheet is as long as the place it draws.
  for (const id of ['map', 'live']) document.getElementById(id)?.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const sh = document.getElementById('sheet');
  if (sh) sh.style.aspectRatio = `${W} / ${H}`;
}
/** What is carried into a chapter: whatever the ones before it handed on, or what they are supposed to have. */
function pastFor(c: Chapter): Record<string, number> {
  const past: Record<string, number> = {};
  for (const before of CHAPTERS) {
    if (before.n >= c.n) break;
    Object.assign(past, kept.ch[before.id]?.out ?? before.assumed);
  }
  return past;
}
const doorsFrom = (at: string) =>
  peeking
    ? C.places.filter((p) => p.id !== at).map((p) => p.id)
    : C.doors.filter((d) => (d.a === at || d.b === at) && (!d.secret || s.know.includes(d.secret)) && !C.barred?.(d, s) && !C.gone?.(d, s)).map((d) => (d.a === at ? d.b : d.a));

function ink(id: string): void {
  if (peeking) return;
  const l = leaf();
  if (!l.ink.includes(id)) {
    l.ink.push(id);
    fresh.add(id);
  }
}
const inked = (id: string) => peeking || leaf().ink.includes(id);

function place(): void {
  s.was = { ...s.where };
  for (const w of C.walkers) s.where[w.id] = C.whereIs(w.id, s.tick, s);
}

/** Sets out the beginning of a chapter. */
function fresh_(c: Chapter): State {
  const past = pastFor(c);
  const st = c.start(past);
  const known = peeking ? secretsOf(c) : leaf(c).secrets.filter((k) => secretsOf(c).includes(k));
  return { ch: c.id, name: called(kept.name || 'Skye', past), at: st.at, tick: st.tick, hidden: false, know: [...new Set([...st.know, ...known])], carry: st.carry, flags: {}, past, where: {}, was: {}, trail: [st.at] };
}
function begin(): void {
  s = fresh_(C);
  place();
  s.was = { ...s.where };
  clear();
  const first = C.ink(s.past);
  fresh = new Set(first.filter((id) => !leaf().ink.includes(id)));
  for (const id of first) ink(id);
  said = '';
  meeting = null;
  save();
}
function save(): void {
  if (peeking) return;
  kept.run = s;
  const l = leaf();
  for (const k of s.know) if (secretsOf(C).includes(k) && !l.secrets.includes(k)) l.secrets.push(k);
  keep();
}

/** One step: you go somewhere, or wait, or hide, and everyone else moves too. */
function step(to: string | null, hide: boolean): void {
  fresh = new Set();
  const from = s.at;
  if (to) s.at = to;
  s.hidden = hide;
  s.tick++;
  if (to) s.trail = [...s.trail, to].slice(-6);
  place();
  walked = true;
  for (const w of C.walkers) {
    const a = s.was[w.id];
    const b = s.where[w.id];
    if (a === b || C.bearing(w.id, s).gone) continue;
    // Somebody who walks through a wall, in a room the map can see, has shown you where the door is.
    const door = C.doors.find((d) => (d.a === a && d.b === b) || (d.a === b && d.b === a));
    if (door?.secret && !s.know.includes(door.secret) && (inked(a) || inked(b))) {
      s.know.push(door.secret);
      said += ` On the map, a pair of footprints with no name walks straight through a wall. ${C.know[door.secret]}`;
    }
  }
  ink(s.at);

  // What follows: being found, being turned back, overhearing, a meeting.
  const [tick, at] = [s.tick, s.at];
  const then = C.after(s, { from, to });
  if (then?.said) said = said && !then.said.includes(said) && s.tick === tick && s.at === at ? `${said} ${then.said}` : then.said;
  if (then?.meeting) meeting = then.meeting;
  if (s.tick !== tick || s.at !== at) {
    if (s.at !== at) s.trail = [...s.trail, s.at].slice(-6);
    place();
    ink(s.at);
  }
  save();
}

function finish(): void {
  const end = C.ending(s);
  const with_ = C.carried(s);
  const l = leaf();
  if (!l.endings.includes(end.id)) l.endings.push(end.id);
  l.out = C.legacy(s);
  kept.run = null;
  keep();
  const next = CHAPTERS.find((c) => c.n === C.n + 1);
  panel.innerHTML = `<div class="leaf end"><p class="kicker">Chapter ${ORDINAL[C.n - 1]} ends</p><h2>${esc(end.title)}</h2>${end.text.map((t) => `<p>${esc(t)}</p>`).join('')}
    <h3>What you take with you</h3><ul>${with_.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="quiet">Endings of this chapter found: ${l.endings.length} of ${C.endings}. What the map has drawn here, and the secret ways you found, will still be there.</p>
    ${next ? '' : `<p class="quiet">${NEXT}</p>`}
    <div class="row">${next ? `<button data-do="next" class="go">Go on to chapter ${ORDINAL[next.n - 1]}: ${esc(next.name)}</button>` : ''}<button data-do="again" class="${next ? 'small' : 'go'}">Begin this chapter again</button></div></div>`;
  drawMap([]);
  panel.scrollTop = 0;
}

// ---- What is shown ----

function drawMap(moves: string[]): void {
  const drawn = peeking ? C.places.map((p) => p.id) : leaf().ink;
  const faint = new Set<string>();
  for (const id of drawn) for (const d of C.doors) if ((d.a === id || d.b === id) && (!d.secret || s.know.includes(d.secret))) faint.add(d.a === id ? d.b : d.a);
  const view: View = { ink: new Set(drawn), faint, fresh, struck: new Set(C.struck?.(s) ?? []), know: s.know, moves, gone: (d) => !!C.gone?.(d, s) };
  svg.innerHTML = render(view);
  sheet.classList.remove('folded');
  isFolded = false;
  fit();
  // Everybody the map can see, and how each of them carries themselves.
  const cast: Part[] = [{ id: 'you', name: s.name, kind: 'boot', mood: 'still', at: s.at, show: true, colour: '#1d130b', you: true, faded: s.hidden, tag: s.hidden ? 'hidden' : '' }];
  for (const w of C.walkers) {
    const at = s.where[w.id];
    const b = C.bearing(w.id, s);
    if (b.gone || !at) continue;
    cast.push({ id: w.id, name: b.name ?? w.name, kind: b.kind, mood: b.mood, at, show: inked(at), colour: w.name ? '#3b2a1a' : '#6a6055', pace: b.pace, tag: b.tag ?? '' });
  }
  const down = view.struck;
  for (const r of C.roamers) {
    const at = roams(r, s.tick);
    cast.push({ id: r.id, name: r.name, kind: r.kind, mood: r.mood, at, show: inked(at) && !down.has(at), colour: '#4a3826' });
  }
  stage(live, cast, s.tick, walked, inked);
  walked = false;
}

// ---- How large the sheet is, and where it is looked at ----

const ZOOMS = [1, 1.5, 2, 2.75, 3.5, 5];
const narrow = window.matchMedia('(max-aspect-ratio: 1/1)');
let zoom = ZOOMS.includes(kept.zoom ?? 0) ? kept.zoom! : narrow.matches ? 3.5 : 1.5;
let isFolded = true;
/** Sizes the sheet: at its smallest the whole of it is in view, and each size up is that much larger, to be moved about. */
function fit(): void {
  const w = scroll.clientWidth - 24;
  const h = scroll.clientHeight - 24;
  const whole = Math.max(220, Math.min(w, (h * 1400) / 1064));
  // A longer sheet is drawn to the same scale as the others, and runs off to be scrolled along.
  sheet.style.width = `${Math.round(whole * (isFolded ? 1 : zoom) * (isFolded ? 1 : W / 1400))}px`;
}
/** Brings the room the reader is in to the middle of what can be seen. */
function centre(smooth: boolean): void {
  const p = placed(s.at);
  const k = sheet.offsetWidth / W;
  const [x, y] = isFolded ? [W / 2, H / 2] : [p.x + p.w / 2, p.y + p.h / 2];
  scroll.scrollTo({ left: sheet.offsetLeft + x * k - scroll.clientWidth / 2, top: sheet.offsetTop + y * k - scroll.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
}
function resize(by: number): void {
  const i = Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + by));
  zoom = ZOOMS[i];
  kept.zoom = zoom;
  keep();
  fit();
  centre(false);
  el<HTMLButtonElement>('smaller').disabled = i === 0;
  el<HTMLButtonElement>('larger').disabled = i === ZOOMS.length - 1;
}
el('smaller').onclick = () => resize(-1);
el('larger').onclick = () => resize(1);
window.addEventListener('resize', () => {
  fit();
  centre(false);
});
// With a mouse, the sheet can be taken hold of and pulled about.
let pull: { x: number; y: number; left: number; top: number; moved: boolean } | null = null;
scroll.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 0) pull = { x: e.clientX, y: e.clientY, left: scroll.scrollLeft, top: scroll.scrollTop, moved: false };
});
window.addEventListener('pointermove', (e) => {
  if (!pull) return;
  if (Math.hypot(e.clientX - pull.x, e.clientY - pull.y) > 5) pull.moved = true;
  if (pull.moved) {
    scroll.scrollLeft = pull.left - (e.clientX - pull.x);
    scroll.scrollTop = pull.top - (e.clientY - pull.y);
    scroll.classList.add('pulling');
  }
});
window.addEventListener('pointerup', () => {
  const was = pull;
  pull = null;
  scroll.classList.remove('pulling');
  // A pull is not a touch on a room.
  if (was?.moved) scroll.addEventListener('click', (e) => e.stopPropagation(), { capture: true, once: true });
});

/** What the map is showing nearby, in words: who is in the rooms next to this one. */
function nearby(): string {
  const lines: string[] = [];
  for (const next of doorsFrom(s.at)) {
    if (!inked(next)) continue;
    for (const w of C.walkers) {
      const b = C.bearing(w.id, s);
      if (s.where[w.id] !== next || b.gone || w.id === 'tobin') continue;
      lines.push(`${w.name ?? 'Footprints with no name'} ${w.name ? 'is' : 'are'} in ${placeName(next)}${b.tag === 'asleep' ? ', asleep' : ''}.`);
    }
  }
  return lines.join(' ');
}
const clock = () => {
  const pips = Math.round(C.length / 6);
  return `<div class="clock"><span>${C.hour(s.tick)}</span><span class="bells">${Array.from({ length: pips }, (_, i) => `<i class="${Math.floor(s.tick / 6) > i ? 'rung' : Math.floor(s.tick / 6) === i ? 'now' : ''}"></i>`).join('')}</span></div>`;
};

function draw(): void {
  if (peeking) return drawPeek();
  if (C.over(s)) return finish();
  const here = C.places.find((p) => p.id === s.at)!;
  const moves = meeting ? [] : doorsFrom(s.at);
  drawMap(moves);
  centre(true);
  const left = C.length - s.tick;
  const list = meeting ? meeting.acts : C.acts(s);
  const near = nearby();
  const also = meeting ? [] : C.roamers.filter((r) => r.note && roams(r, s.tick) === s.at);
  panel.innerHTML = `<div class="leaf">
    ${clock()}
    ${left <= 6 ? `<p class="warn">${esc(C.warn(left))}</p>` : ''}
    ${said ? `<p class="said">${esc(said)}</p>` : ''}
    <h2>${esc(here.name)}</h2>
    <p>${esc(meeting ? meeting.text : C.look(s))}</p>
    ${also.map((r) => `<p class="also">${esc(r.note!)}</p>`).join('')}
    ${near && !meeting ? `<p class="near"><b>The map shows:</b> ${esc(near)}</p>` : ''}
    <div class="acts">${list.map((a, i) => `<button data-act="${i}">${esc(a.say)}${a.takes ? ` <small>(takes ${a.takes === 1 ? 'a step' : `${a.takes} steps`})</small>` : ''}</button>`).join('')}</div>
    ${
      meeting
        ? ''
        : `<div class="acts moves">${moves.map((m) => `<button data-go="${m}">Go to ${esc(placeName(m))}</button>`).join('')}
           ${here.hide ? `<button data-do="hide">Hide ${esc(here.hide)}</button>` : ''}<button data-do="wait">Wait, and watch the map</button></div>`
    }
    <details${s.know.length <= 3 ? ' open' : ''}><summary>Knowledge (${s.know.length})</summary><ul>${s.know.map((k) => `<li>${esc(C.know[k] ?? k)}</li>`).join('') || '<li class="quiet">Nothing yet.</li>'}</ul></details>
    <details open><summary>Pouch (${s.carry.length})</summary><ul>${s.carry.map((c) => `<li><button class="thing" data-read="${c}">${esc(C.carry[c] ?? c)}</button></li>`).join('')}</ul></details>
    <p class="quiet">Touch a room edged in red to go there. Every step you take, everyone else takes one too. People pace about where they are, but nobody goes anywhere else until you take a step.</p>
    <div class="row"><button data-do="again" class="small">Begin this chapter again</button></div></div>`;
}

/** The whole of a chapter's sheet laid open, to be looked over. Any room can be gone to, and time let run. */
function drawPeek(): void {
  const here = C.places.find((p) => p.id === s.at)!;
  drawMap(doorsFrom(s.at));
  const list = C.acts(s);
  const who = C.walkers.filter((w) => s.where[w.id] === s.at && !C.bearing(w.id, s).gone && w.id !== 'tobin' && w.name);
  panel.innerHTML = `<div class="leaf">
    <p class="kicker">Looking ahead · Chapter ${ORDINAL[C.n - 1]}</p>
    ${clock()}
    <h2>${esc(here.name)}</h2>
    <p>${esc(C.look(s))}</p>
    ${who.length ? `<p class="near"><b>Here now:</b> ${esc(who.map((w) => w.name).join(', '))}.</p>` : ''}
    ${here.hide ? `<p class="quiet">A person could hide here ${esc(here.hide)}.</p>` : ''}
    ${list.length ? `<h3>To be done here, as things stand</h3><ul>${list.map((a) => `<li>${esc(a.say)}</li>`).join('')}</ul>` : ''}
    <div class="acts moves"><button data-do="pass">Let one step of time pass</button><button data-do="pass6">Let six pass</button><button data-do="rewind">Back to the beginning of it</button></div>
    <p class="quiet">This is the whole sheet, with every room drawn and every secret way marked in red. Touch any room to stand in it. Step ${s.tick} of ${C.length}. Nothing done here is kept, and it tells you things the chapter means you to find out.</p>
    <div class="row"><button data-do="resume" class="go">Stop looking</button></div></div>`;
}
function peek(c: Chapter): void {
  peeking = true;
  turnTo(c);
  s = fresh_(c);
  place();
  s.was = { ...s.where };
  clear();
  fresh = new Set();
  said = '';
  meeting = null;
  draw();
  centre(false);
  panel.scrollTop = 0;
}

function act(a: Act): void {
  // Doing something in a room takes no time, as a rule: only moving, waiting and hiding do.
  const first = a.go(s);
  meeting = null;
  said = '';
  for (let i = 0; i < (a.takes ?? 0) && !C.over(s); i++) step(null, false);
  said = [first, said].filter(Boolean).join(' ');
  save();
  draw();
}
function go(to: string): void {
  if (meeting || !doorsFrom(s.at).includes(to)) return;
  said = '';
  if (peeking) s.at = to;
  else step(to, false);
  draw();
  // A new room is read from the top.
  panel.scrollTop = 0;
}

/** Takes a carried thing out to look at it again. It costs no time. */
function show(id: string): void {
  const r = C.read(id, s);
  reader.innerHTML = `<div class="leaf card" role="dialog" aria-modal="true" aria-label="${esc(r.title)}"><p class="kicker">From your pouch</p><h2>${esc(r.title)}</h2>${r.text.map((t) => `<p>${esc(t)}</p>`).join('')}<div class="row"><button class="go" data-shut>Put it away</button></div></div>`;
  reader.hidden = false;
  reader.querySelector<HTMLElement>('button')!.focus();
}
/** The chapters there are: each can be played from its beginning, or its sheet looked over whole. */
function contents(): void {
  reader.innerHTML = `<div class="leaf card" role="dialog" aria-modal="true" aria-label="Chapters"><p class="kicker">The Unfinished Map</p><h2>Chapters</h2>
    ${CHAPTERS.map((c) => {
      const l = kept.ch[c.id];
      const state = l?.endings.length ? `Finished. Endings found: ${l.endings.length} of ${c.endings}.` : l?.ink.length ? 'Begun.' : 'Not yet reached.';
      return `<div class="chapter"><h3>${ORDINAL[c.n - 1]} · ${esc(c.name)}</h3><p class="quiet">${state}</p><div class="row"><button data-play="${c.id}">Play from its beginning</button><button data-peek="${c.id}">See the whole map</button></div></div>`;
    }).join('')}
    <p class="quiet">A later chapter played before the one in front of it supposes a middling sort of ending to that one. ${NEXT}</p>
    <div class="row"><button class="go" data-shut>Shut</button></div></div>`;
  reader.hidden = false;
}
reader.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const b = t.closest<HTMLElement>('button');
  if (t === reader || b?.dataset.shut !== undefined) reader.hidden = true;
  const c = CHAPTERS.find((x) => x.id === (b?.dataset.play ?? b?.dataset.peek));
  if (!c) return;
  reader.hidden = true;
  if (b!.dataset.peek) return peek(c);
  peeking = false;
  turnTo(c);
  if (kept.name) opening();
  else askName();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') reader.hidden = true;
});
el('chapters').onclick = contents;

panel.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  const what = b.dataset.do;
  if (b.dataset.act !== undefined) return act((meeting ? meeting.acts : C.acts(s))[Number(b.dataset.act)]);
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.read) return show(b.dataset.read);
  if (what === 'wait' || what === 'hide') {
    said = what === 'hide' ? `You get ${C.places.find((p) => p.id === s.at)!.hide}, and keep still.` : '';
    step(null, what === 'hide');
    return draw();
  }
  if (what === 'pass' || what === 'pass6') {
    for (let i = 0; i < (what === 'pass' ? 1 : 6) && s.tick < C.length - 1; i++) {
      s.tick++;
      place();
    }
    // Nobody is left standing in a place that has been taken down.
    if (C.struck?.(s).includes(s.at)) s.at = C.start(s.past).at;
    walked = what === 'pass';
    return draw();
  }
  if (what === 'rewind') return peek(C);
  if (what === 'resume') return resume();
  if (what === 'again') return opening();
  if (what === 'next') {
    const next = CHAPTERS.find((c) => c.n === C.n + 1);
    if (next) turnTo(next);
    return opening();
  }
  if (what === 'unfold') {
    begin();
    draw();
    centre(false);
    // The packet opens down its length, and then out to either side.
    sheet.classList.add('unfolding');
    window.setTimeout(() => sheet.classList.remove('unfolding'), 1700);
    panel.scrollTop = 0;
    return;
  }
  if (what === 'name') {
    const name = (el<HTMLInputElement>('name').value || '').trim().slice(0, 24);
    if (name) {
      kept.name = name;
      opening();
    }
  }
});
panel.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.target as HTMLElement).id === 'name') el('sign').click();
});
svg.addEventListener('click', (e) => {
  const room = (e.target as Element).closest<SVGElement>('[data-go]');
  if (room?.dataset.go) go(room.dataset.go);
});

// ---- Beginning ----

function blank(): void {
  // Before the map is unfolded it is a folded packet, sealed.
  s = fresh_(C);
  clear();
  svg.innerHTML = folded();
  sheet.classList.add('folded');
  isFolded = true;
  fit();
  centre(false);
}
function askName(): void {
  blank();
  panel.innerHTML = `<div class="leaf"><p class="kicker">The Unfinished Map</p><h2>Whose map is this?</h2>
    <p>A map knows the name of whoever carries it. Write yours.</p>
    <input id="name" type="text" maxlength="24" autocomplete="off" value="${esc(kept.name)}" aria-label="Your name">
    <div class="row"><button id="sign" data-do="name" class="go">This is my name</button></div></div>`;
}
function opening(): void {
  peeking = false;
  kept.run = null;
  keep();
  blank();
  panel.innerHTML = `<div class="leaf"><p class="kicker">Chapter ${ORDINAL[C.n - 1]} · ${esc(C.name)}</p><h2>${esc(C.heading)}</h2>${C.opening(s.name, s.past).map((t) => `<p>${esc(t)}</p>`).join('')}
    <p class="quiet">${esc(C.goal)}</p>
    <div class="row"><button data-do="unfold" class="go">Unfold the map</button></div></div>`;
  panel.scrollTop = 0;
}
/** Takes up wherever things were left. */
function resume(): void {
  peeking = false;
  if (kept.run && kept.name) {
    turnTo(CHAPTERS.find((c) => c.id === kept.run!.ch) ?? HALL);
    s = kept.run;
    clear();
    draw();
    centre(false);
  } else if (kept.name) {
    // The chapter after the last one finished, or the last one there is.
    const done = CHAPTERS.filter((c) => kept.ch[c.id]?.out).length;
    turnTo(CHAPTERS[Math.min(done, CHAPTERS.length - 1)]);
    opening();
  } else {
    turnTo(HALL);
    askName();
  }
}

el('home').onclick = () => {
  window.location.href = '../../index.html#from-atlas';
};

turnTo(HALL);
resume();

(window as unknown as { atlas: Record<string, unknown> }).atlas = {
  state: () => ({ ...s, chapter: C.id, peeking, meeting: !!meeting, said, moves: meeting ? [] : doorsFrom(s.at), acts: (meeting ? meeting.acts : C.acts(s)).map((a) => a.say), hour: C.hour(s.tick), ink: leaf().ink, endings: leaf().endings, struck: C.struck?.(s) ?? [] }),
  where,
  zoom: () => zoom,
  peek: (id: string) => peek(CHAPTERS.find((c) => c.id === id)!),
};

import './atlas.css';
import { W, folded, place as placed, render } from './draw';
import type { View } from './draw';
import { clear, stage, where } from './live';
import type { Kind, Mood, Part } from './live';
import { CARRY, DOORS, KNOW, OPENING, PLACES, ROAMERS, WALKERS, acts, asleep, carried, caught, dawn, ending, hour, look, nameless, read, roams, ticksLeft, turnedBack, whereIs } from './hall';
import type { Act, State } from './hall';

/**
 * The Unfinished Map: how it is played.
 *
 * The map is the game. You move by touching a room next to the one you are
 * in. Every step you take, everyone else takes one too, and the map shows
 * you where they are, wherever it has been carried. Waiting is a step.
 * Hiding is a step. Nobody is hurt: being found costs time, and time is what
 * the night is short of.
 */

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const svg = document.getElementById('map') as unknown as SVGSVGElement;
const live = document.getElementById('live') as unknown as SVGSVGElement;
const scroll = el('scroll');
const sheet = el('sheet');
const panel = el('panel');

// ---- What is kept ----

const STORE = 'portal-worlds-atlas-v1';
interface Kept {
  name: string;
  /** Rooms the map has drawn, on any night: the ink stays. */
  ink: string[];
  /** Secret ways found, on any night. */
  secrets: string[];
  /** Ways out of the Hall that have been taken. */
  endings: string[];
  /** The night in progress, if there is one. */
  run: State | null;
  /** How large the reader likes the sheet. */
  zoom?: number;
}
const START = ['garret', 'landing', 'gallery', 'study'];
const SECRETS = DOORS.filter((d) => d.secret).map((d) => d.secret!);
function load(): Kept {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const k = JSON.parse(raw) as Kept;
      if (Array.isArray(k.ink)) return { name: k.name ?? '', ink: k.ink, secrets: k.secrets ?? [], endings: k.endings ?? [], run: k.run ?? null, zoom: k.zoom };
    }
  } catch {
    // Private windows: it still plays, it is just not remembered.
  }
  return { name: '', ink: [], secrets: [], endings: [], run: null };
}
const kept = load();
function keep(): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(kept));
  } catch {
    // See above.
  }
}

let s: State;
/** True for the one drawing that follows a step, so that everybody is seen to walk it. */
let walked = false;
let fresh = new Set<string>();
/** What the last thing done led to, read out above the room. */
let said = '';
/** A meeting that has to be answered before anything else. */
let meeting: { text: string; acts: Act[] } | null = null;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const placeName = (id: string) => PLACES.find((p) => p.id === id)!.name;
const doorsFrom = (at: string) => DOORS.filter((d) => (d.a === at || d.b === at) && (!d.secret || s.know.includes(d.secret)) && !(s.flags.locked && !d.secret && (d.a === 'garret' || d.b === 'garret'))).map((d) => (d.a === at ? d.b : d.a));

function ink(id: string): void {
  if (!kept.ink.includes(id)) {
    kept.ink.push(id);
    fresh.add(id);
  }
}
const inked = (id: string) => kept.ink.includes(id) || START.includes(id);

function place(): void {
  s.was = { ...s.where };
  for (const w of WALKERS) s.where[w.id] = whereIs(w.id, s.tick, s);
}

function begin(name: string): void {
  kept.name = name;
  s = { name, at: 'garret', tick: 0, hidden: false, know: kept.secrets.filter((k) => SECRETS.includes(k)), carry: ['map', 'note'], flags: {}, where: {}, was: {}, };
  place();
  s.was = { ...s.where };
  clear();
  fresh = new Set(START.filter((id) => !kept.ink.includes(id)));
  for (const id of START) ink(id);
  said = '';
  meeting = null;
  save();
}
function save(): void {
  kept.run = s;
  for (const k of s.know) if (SECRETS.includes(k) && !kept.secrets.includes(k)) kept.secrets.push(k);
  keep();
}

/** One step of the night: you go somewhere, or wait, or hide, and everyone else moves too. */
function step(to: string | null, hide: boolean): void {
  fresh = new Set();
  const from = s.at;
  if (to) s.at = to;
  s.hidden = hide;
  s.tick++;
  place();
  walked = true;
  for (const w of WALKERS) {
    const a = s.was[w.id];
    const b = s.where[w.id];
    if (a === b || (w.id === 'tobin' && s.flags.ally)) continue;
    // Somebody who walks through a wall, in a room the map can see, has shown you where the door is.
    const door = DOORS.find((d) => (d.a === a && d.b === b) || (d.a === b && d.b === a));
    if (door?.secret && !s.know.includes(door.secret) && (inked(a) || inked(b))) {
      s.know.push(door.secret);
      said += ` On the map, a pair of footprints with no name walks straight through a wall. ${KNOW[door.secret]}`;
    }
  }
  ink(s.at);

  // Who has found you?
  const warden = s.where.warden;
  const crossed = to && s.was.warden === to && warden === from;
  if ((warden === s.at || crossed) && !s.hidden) {
    said = caught(s);
    place();
  } else if (s.at === 'hall' && s.where.bram === 'hall' && !asleep(s.tick) && !s.hidden) {
    said = turnedBack(s);
    place();
  } else if (s.hidden && warden === s.at) {
    said = `The Warden comes in. You are ${PLACES.find((p) => p.id === s.at)!.hide}, and you do not breathe. He stands a moment. He goes out again.`;
  } else if (s.where.nameless === s.at && s.flags.nameless === undefined && !s.hidden) {
    meeting = nameless(s);
  }
  save();
}

function finish(): void {
  const how = dawn(s.tick) && !s.flags.out ? 'dawn' : s.flags.out === 3 ? 'wall' : s.flags.ally ? 'skiff' : 'gate';
  if (!kept.endings.includes(how)) kept.endings.push(how);
  const end = ending(s);
  const with_ = carried(s);
  kept.run = null;
  keep();
  panel.innerHTML = `<div class="leaf end"><p class="kicker">Chapter one ends</p><h2>${end.title}</h2>${end.text.map((t) => `<p>${esc(t)}</p>`).join('')}
    <h3>What you carry out of the Hall</h3><ul>${with_.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="quiet">Ways out of the Hall found: ${kept.endings.length} of 4. What the map has drawn, and the secret ways you found, will still be there.</p>
    <p class="quiet">Chapter two, Low Harrow, is not drawn yet.</p>
    <div class="row"><button data-do="again" class="go">Begin the night again</button></div></div>`;
  drawMap([]);
  panel.scrollTop = 0;
}

// ---- What is shown ----

function drawMap(moves: string[]): void {
  const faint = new Set<string>();
  for (const id of [...kept.ink, ...START]) for (const d of DOORS) if ((d.a === id || d.b === id) && (!d.secret || s.know.includes(d.secret))) faint.add(d.a === id ? d.b : d.a);
  const view: View = {
    ink: new Set([...kept.ink, ...START]),
    faint,
    fresh,
    know: s.know,
    moves,
  };
  svg.innerHTML = render(view);
  sheet.classList.remove('folded');
  isFolded = false;
  fit();
  // Everybody the map can see, and how each of them carries themselves.
  const cast: Part[] = [{ id: 'you', name: s.name, kind: 'boot', mood: 'still', at: s.at, show: true, colour: '#1d130b', you: true, faded: s.hidden, tag: s.hidden ? 'hidden' : '' }];
  for (const w of WALKERS) {
    const at = s.where[w.id];
    const dozing = w.id === 'bram' && asleep(s.tick);
    const mood: Mood = w.id === 'warden' ? (at === 'warden' ? 'shuffle' : 'pace') : w.id === 'bram' ? (dozing ? 'still' : 'pace') : w.id === 'tobin' ? 'shuffle' : 'potter';
    const kind: Kind = w.id === 'bram' ? 'big' : 'boot';
    // The Warden does not hurry. Nobody in the Hall does, at night, but he least of all.
    const pace = w.id === 'warden' ? 0.3 : w.id === 'nameless' ? 0.4 : 0.6;
    cast.push({ id: w.id, name: w.name, kind, mood, at, show: inked(at), colour: w.name ? '#3b2a1a' : '#6a6055', pace, tag: dozing ? 'asleep' : '' });
  }
  for (const r of ROAMERS) {
    const at = roams(r, s.tick);
    cast.push({ id: r.id, name: r.name, kind: r.kind, mood: r.mood, at, show: inked(at), colour: '#4a3826' });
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
  sheet.style.width = `${Math.round(whole * (isFolded ? 1 : zoom))}px`;
}
/** Brings the room the reader is in to the middle of what can be seen. */
function centre(smooth: boolean): void {
  const p = placed(s.at);
  const k = sheet.offsetWidth / W;
  const [x, y] = isFolded ? [700, 532] : [p.x + p.w / 2, p.y + p.h / 2];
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
    const who = WALKERS.filter((w) => s.where[w.id] === next && !(w.id === 'tobin' && s.flags.ally));
    for (const w of who) lines.push(`${w.name ?? 'Footprints with no name'} ${w.name ? 'is' : 'are'} in ${placeName(next)}${w.id === 'bram' && asleep(s.tick) ? ', asleep' : ''}.`);
  }
  return lines.join(' ');
}

function draw(): void {
  if (s.flags.out || dawn(s.tick)) return finish();
  const here = PLACES.find((p) => p.id === s.at)!;
  const moves = meeting ? [] : doorsFrom(s.at);
  drawMap(moves);
  centre(true);
  const left = ticksLeft(s.tick);
  const pips = Array.from({ length: 6 }, (_, i) => `<i class="${Math.floor(s.tick / 6) > i ? 'rung' : Math.floor(s.tick / 6) === i ? 'now' : ''}"></i>`).join('');
  const list = meeting ? meeting.acts : acts(s);
  const near = nearby();
  const also = meeting ? [] : ROAMERS.filter((r) => r.note && roams(r, s.tick) === s.at);
  panel.innerHTML = `<div class="leaf">
    <div class="clock"><span>${hour(s.tick)}</span><span class="bells" title="Six bells to dawn">${pips}</span></div>
    ${left <= 6 ? `<p class="warn">The sky is going grey. ${left} ${left === 1 ? 'step' : 'steps'} to dawn.</p>` : ''}
    ${said ? `<p class="said">${esc(said)}</p>` : ''}
    <h2>${here.name}</h2>
    <p>${esc(meeting ? meeting.text : look(s))}</p>
    ${also.map((r) => `<p class="also">${esc(r.note!)}</p>`).join('')}
    ${near && !meeting ? `<p class="near"><b>The map shows:</b> ${esc(near)}</p>` : ''}
    <div class="acts">${list.map((a, i) => `<button data-act="${i}">${esc(a.say)}</button>`).join('')}</div>
    ${
      meeting
        ? ''
        : `<div class="acts moves">${moves.map((m) => `<button data-go="${m}">Go to ${placeName(m)}</button>`).join('')}
           ${here.hide ? `<button data-do="hide">Hide ${here.hide}</button>` : ''}<button data-do="wait">Wait, and watch the map</button></div>`
    }
    <details${s.know.length <= 3 ? ' open' : ''}><summary>What you know (${s.know.length})</summary><ul>${s.know.map((k) => `<li>${esc(KNOW[k])}</li>`).join('') || '<li class="quiet">Nothing yet.</li>'}</ul></details>
    <details open><summary>What you carry (${s.carry.length})</summary><ul>${s.carry.map((c) => `<li><button class="thing" data-read="${c}">${esc(CARRY[c])}</button></li>`).join('')}</ul></details>
    <p class="quiet">Touch a room edged in red to go there. Every step you take, everyone else takes one too. People pace about the room they are in, but nobody changes rooms until you take a step.</p>
    <div class="row"><button data-do="again" class="small">Begin the night again</button></div></div>`;
}

function act(a: Act): void {
  // Doing something in a room takes no time: only moving, waiting and hiding do.
  said = a.go(s);
  if (meeting) meeting = null;
  save();
  draw();
}
function go(to: string): void {
  if (meeting || !doorsFrom(s.at).includes(to)) return;
  said = '';
  step(to, false);
  draw();
  // A new room is read from the top.
  panel.scrollTop = 0;
}

/** Takes a carried thing out to look at it again. It costs no time. */
const reader = el('reader');
function show(id: string): void {
  const r = read(id, s);
  reader.innerHTML = `<div class="leaf card" role="dialog" aria-modal="true" aria-label="${esc(r.title)}"><p class="kicker">You are carrying</p><h2>${esc(r.title)}</h2>${r.text.map((t) => `<p>${esc(t)}</p>`).join('')}<div class="row"><button class="go" data-shut>Put it away</button></div></div>`;
  reader.hidden = false;
  reader.querySelector<HTMLElement>('button')!.focus();
}
reader.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t === reader || t.closest('[data-shut]')) reader.hidden = true;
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') reader.hidden = true;
});

panel.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  if (b.dataset.act !== undefined) return act((meeting ? meeting.acts : acts(s))[Number(b.dataset.act)]);
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.read) return show(b.dataset.read);
  if (b.dataset.do === 'wait' || b.dataset.do === 'hide') {
    said = b.dataset.do === 'hide' ? `You get ${PLACES.find((p) => p.id === s.at)!.hide}, and keep still.` : '';
    step(null, b.dataset.do === 'hide');
    return draw();
  }
  if (b.dataset.do === 'again') return opening(kept.name);
  if (b.dataset.do === 'unfold') {
    begin(kept.name);
    draw();
    centre(false);
    // The packet opens down its length, and then out to either side.
    sheet.classList.add('unfolding');
    window.setTimeout(() => sheet.classList.remove('unfolding'), 1700);
    panel.scrollTop = 0;
    return;
  }
  if (b.dataset.do === 'name') {
    const name = (el<HTMLInputElement>('name').value || '').trim().slice(0, 24);
    if (name) opening(name);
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
  s = { name: '', at: 'garret', tick: 0, hidden: false, know: [], carry: [], flags: {}, where: {}, was: {} };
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
function opening(name: string): void {
  kept.name = name;
  kept.run = null;
  keep();
  blank();
  panel.innerHTML = `<div class="leaf"><p class="kicker">Chapter one · The Hall</p><h2>The night she went</h2>${OPENING(name).map((t) => `<p>${esc(t)}</p>`).join('')}
    <p class="quiet">You have until dawn: six bells. Find out where she went, and get out of the Hall.</p>
    <div class="row"><button data-do="unfold" class="go">Unfold the map</button></div></div>`;
  panel.scrollTop = 0;
}

el('home').onclick = () => {
  window.location.href = '../../index.html#from-atlas';
};

if (kept.run && kept.name) {
  s = kept.run;
  draw();
  centre(false);
} else askName();

(window as unknown as { atlas: Record<string, unknown> }).atlas = {
  state: () => ({ ...s, meeting: !!meeting, said, moves: meeting ? [] : doorsFrom(s.at), acts: (meeting ? meeting.acts : acts(s)).map((a) => a.say), hour: hour(s.tick), ink: kept.ink, endings: kept.endings }),
  where,
  zoom: () => zoom,
};

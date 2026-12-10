import './atlas.css';
import { bare, render } from './draw';
import type { View } from './draw';
import { CARRY, DOORS, KNOW, OPENING, PLACES, WALKERS, acts, asleep, carried, caught, dawn, ending, hour, look, nameless, ticksLeft, turnedBack, whereIs } from './hall';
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
  trails: Trail[];
}
interface Trail {
  id: string;
  from: string;
  to: string;
  tick: number;
}
const START = ['garret', 'landing', 'gallery', 'study'];
const SECRETS = DOORS.filter((d) => d.secret).map((d) => d.secret!);
function load(): Kept {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const k = JSON.parse(raw) as Kept;
      if (Array.isArray(k.ink)) return { name: k.name ?? '', ink: k.ink, secrets: k.secrets ?? [], endings: k.endings ?? [], run: k.run ?? null, trails: k.trails ?? [] };
    }
  } catch {
    // Private windows: it still plays, it is just not remembered.
  }
  return { name: '', ink: [], secrets: [], endings: [], run: null, trails: [] };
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
let trails: Trail[] = [];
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
  trails = [];
  fresh = new Set(START.filter((id) => !kept.ink.includes(id)));
  for (const id of START) ink(id);
  said = '';
  meeting = null;
  save();
}
function save(): void {
  kept.run = s;
  kept.trails = trails;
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
  if (to) trails.push({ id: 'you', from, to, tick: s.tick });
  for (const w of WALKERS) {
    const a = s.was[w.id];
    const b = s.where[w.id];
    if (a === b || (w.id === 'tobin' && s.flags.ally)) continue;
    trails.push({ id: w.id, from: a, to: b, tick: s.tick });
    // Somebody who walks through a wall, in a room the map can see, has shown you where the door is.
    const door = DOORS.find((d) => (d.a === a && d.b === b) || (d.a === b && d.b === a));
    if (door?.secret && !s.know.includes(door.secret) && (inked(a) || inked(b))) {
      s.know.push(door.secret);
      said += ` On the map, a pair of footprints with no name walks straight through a wall. ${KNOW[door.secret]}`;
    }
  }
  trails = trails.filter((t) => s.tick - t.tick < 3);
  ink(s.at);

  // Who has found you?
  const warden = s.where.warden;
  const crossed = to && s.was.warden === to && warden === from;
  if ((warden === s.at || crossed) && !s.hidden) {
    said = caught(s);
    place();
    trails = [];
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
    you: { at: s.at, name: s.name, hidden: s.hidden, with: s.flags.ally ? 'Tobin Reck' : null },
    others: WALKERS.map((w) => ({ id: w.id, name: w.name, at: s.where[w.id] })),
    trails: trails.map((t) => ({ name: t.id === 'you' ? s.name : (WALKERS.find((w) => w.id === t.id)?.name ?? null), you: t.id === 'you', from: t.from, to: t.to, age: s.tick - t.tick })),
  };
  svg.innerHTML = render(view);
}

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
  const left = ticksLeft(s.tick);
  const pips = Array.from({ length: 6 }, (_, i) => `<i class="${Math.floor(s.tick / 6) > i ? 'rung' : Math.floor(s.tick / 6) === i ? 'now' : ''}"></i>`).join('');
  const list = meeting ? meeting.acts : acts(s);
  const near = nearby();
  panel.innerHTML = `<div class="leaf">
    <div class="clock"><span>${hour(s.tick)}</span><span class="bells" title="Six bells to dawn">${pips}</span></div>
    ${left <= 6 ? `<p class="warn">The sky is going grey. ${left} ${left === 1 ? 'step' : 'steps'} to dawn.</p>` : ''}
    ${said ? `<p class="said">${esc(said)}</p>` : ''}
    <h2>${here.name}</h2>
    <p>${esc(meeting ? meeting.text : look(s))}</p>
    ${near && !meeting ? `<p class="near"><b>The map shows:</b> ${esc(near)}</p>` : ''}
    <div class="acts">${list.map((a, i) => `<button data-act="${i}">${esc(a.say)}</button>`).join('')}</div>
    ${
      meeting
        ? ''
        : `<div class="acts moves">${moves.map((m) => `<button data-go="${m}">Go to ${placeName(m)}</button>`).join('')}
           ${here.hide ? `<button data-do="hide">Hide ${here.hide}</button>` : ''}<button data-do="wait">Wait, and watch the map</button></div>`
    }
    <details${s.know.length <= 3 ? ' open' : ''}><summary>What you know (${s.know.length})</summary><ul>${s.know.map((k) => `<li>${esc(KNOW[k])}</li>`).join('') || '<li class="quiet">Nothing yet.</li>'}</ul></details>
    <details><summary>What you carry (${s.carry.length})</summary><ul>${s.carry.map((c) => `<li>${esc(CARRY[c])}</li>`).join('')}</ul></details>
    <p class="quiet">Touch a room edged in red to go there. Every step you take, everyone else takes one too.</p>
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

panel.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  if (b.dataset.act !== undefined) return act((meeting ? meeting.acts : acts(s))[Number(b.dataset.act)]);
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.do === 'wait' || b.dataset.do === 'hide') {
    said = b.dataset.do === 'hide' ? `You get ${PLACES.find((p) => p.id === s.at)!.hide}, and keep still.` : '';
    step(null, b.dataset.do === 'hide');
    return draw();
  }
  if (b.dataset.do === 'again') return opening(kept.name);
  if (b.dataset.do === 'unfold') {
    begin(kept.name);
    draw();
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
  // Before the map is unfolded there is nothing on it.
  s = { name: '', at: 'garret', tick: 0, hidden: false, know: [], carry: [], flags: {}, where: {}, was: {} };
  svg.innerHTML = bare();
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
  trails = kept.trails;
  draw();
} else askName();

(window as unknown as { atlas: Record<string, unknown> }).atlas = {
  state: () => ({ ...s, meeting: !!meeting, said, moves: meeting ? [] : doorsFrom(s.at), acts: (meeting ? meeting.acts : acts(s)).map((a) => a.say), hour: hour(s.tick), ink: kept.ink, endings: kept.endings }),
};

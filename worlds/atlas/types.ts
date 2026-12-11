/**
 * The Unfinished Map: the shapes every chapter is made of.
 *
 * A chapter is one place and one stretch of time in it: its rooms and the
 * ways between them, who walks there and by what round, what is to be found
 * and said, how it can end, and what is carried out of it into the next.
 * The rules that all chapters share are in `main.ts`.
 */

export interface Place {
  id: string;
  name: string;
  /** Where it is drawn on the sheet, which is 1400 wide and 1064 tall. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** A tower, or anything else drawn round. */
  round?: boolean; /** Write a round place's name above it. */ above?: boolean;
  /** How its edge is drawn: stone walls (the default), a kerb or parapet, nothing at all, canvas, a roof seen from above, a ring of trees, or the rough wall of a cave. */
  kind?: 'room' | 'yard' | 'street' | 'tent' | 'house' | 'glade' | 'cave';
  /** What it is floored with, if that is worth drawing. */
  floor?: 'cobble' | 'slate' | 'boards' | 'sand' | 'grass';
  /** Where a person can hide here, if anywhere. */
  hide?: string;
}
export interface Door {
  a: string;
  b: string;
  /** A secret way: the thing that has to be known before it can be seen or used. */
  secret?: string;
  /** The line it takes across the sheet, where that is not simply straight from one room to the other. */
  path?: number[][];
}
export interface Walker {
  id: string;
  /** Null for the one the map cannot name. */
  name: string | null;
  /** Where they are at each tick, round and round, unless the chapter says otherwise. */
  round: string[];
}
/** Something else the map can see walking: the people and animals who have no part in the business. */
export interface Roamer {
  id: string;
  /** What the map writes beside them. Null for the ones too small to be worth a name. */
  name: string | null;
  kind: 'boot' | 'stick' | 'bare' | 'cat' | 'hound' | 'hoof' | 'mouse' | 'bird' | 'duck';
  mood: 'pace' | 'potter' | 'shuffle' | 'prowl' | 'scurry' | 'hop';
  /** The rooms they go between, and how many ticks they stay in each. Each room is next door to the one before. */
  round: string[];
  hold: number;
  /** What is said of them when you are in the same room. */
  note?: string;
}

export interface State {
  /** Which chapter this is. */
  ch: string;
  name: string;
  at: string;
  tick: number;
  hidden: boolean;
  know: string[];
  carry: string[];
  flags: Record<string, number>;
  /** What was carried out of the chapters before this one. */
  past: Record<string, number>;
  /** Where each walker is now, and where they were a tick ago. */
  where: Record<string, string>;
  was: Record<string, string>;
  /** The rooms the reader has lately been in, newest last. */
  trail: string[];
}
export interface Act {
  say: string;
  /** What happens: it may change the state, and returns what is read out. */
  go(s: State): string;
  /** How many ticks it takes. Most things take none: only moving, waiting and hiding do. */
  takes?: number;
}
export interface Meeting {
  text: string;
  acts: Act[];
}
/** How somebody carries themselves on the map just now. */
export interface Bearing {
  kind: 'boot' | 'big' | 'stick' | 'bare';
  mood: 'still' | 'pace' | 'potter' | 'shuffle';
  pace: number;
  tag?: string;
  /** What the map writes beside these prints at present, if not the usual. */
  name?: string;
  /** Not on the map at all at present. */
  gone?: boolean;
}

/** What a chapter's sheet has on it besides its rooms. */
export interface Sheet {
  /** How big the sheet is, if it is not the usual 1400 by 1064. A long thing wants a long sheet. */
  size?: [number, number];
  /** A little of what stands in each room, measured from the room's own corner. */
  furnish: Record<string, string>;
  /** What is on the sheet whatever has been found: the title, the compass, the water. */
  ornaments(): string;
  /** Anything a room has on its outer face. */
  outer?(p: Place): string;
  /** Anything else, drawn once the rooms it belongs to are. */
  extra?(firm: (id: string) => boolean): string;
  /** The small capitals that say which part of the sheet is which. */
  labels: string;
}

export interface Chapter {
  id: string;
  n: number;
  /** The place. */
  name: string;
  /** The title of its opening. */
  heading: string;
  /** What there is to do, in a line. */
  goal: string;
  places: Place[];
  doors: Door[];
  walkers: Walker[];
  roamers: Roamer[];
  /** Rooms the map has drawn already when it is unfolded. */
  ink(past: Record<string, number>): string[];
  /** How the reader comes into it. */
  start(past: Record<string, number>): { at: string; tick: number; carry: string[]; know: string[] };
  /** How many ticks it lasts, and how the hour is told. */
  length: number;
  hour(tick: number): string;
  /** What is said when time is nearly gone. */
  warn(left: number): string;
  opening(name: string, past: Record<string, number>): string[];
  whereIs(id: string, tick: number, s: State): string;
  bearing(id: string, s: State): Bearing;
  look(s: State): string;
  acts(s: State): Act[];
  /** What follows from a step, once everybody has moved: being found, being overheard, a meeting. */
  after(s: State, step: { from: string; to: string | null }): { said?: string; meeting?: Meeting } | void;
  /** A way that cannot be taken just now. */
  barred?(d: Door, s: State): boolean;
  /** A way that is not there at all just now, and is not drawn. */
  gone?(d: Door, s: State): boolean;
  /** Rooms that are shut up, struck or gone. */
  struck?(s: State): string[];
  over(s: State): boolean;
  ending(s: State): { id: string; title: string; text: string[] };
  /** How many different endings it has. */
  endings: number;
  /** What is carried out of it, in words, and as it is handed to the next chapter. */
  carried(s: State): string[];
  legacy(s: State): Record<string, number>;
  /** What the next chapter supposes, if this one was never played. */
  assumed: Record<string, number>;
  know: Record<string, string>;
  carry: Record<string, string>;
  read(id: string, s: State): { title: string; text: string[] };
  sheet: Sheet;
}

export const roams = (r: Roamer, tick: number): string => r.round[Math.floor(tick / r.hold) % r.round.length];
export const has = (s: State, k: string) => s.know.includes(k);
export const holds = (s: State, c: string) => s.carry.includes(c);
export function learn(s: State, k: string): void {
  if (!has(s, k)) s.know.push(k);
}
export function take(s: State, c: string): void {
  if (!holds(s, c)) s.carry.push(c);
}
export function drop(s: State, c: string): void {
  s.carry = s.carry.filter((x) => x !== c);
}
export const here = (s: State, id: string) => s.where[id] === s.at;
/** The name the map writes for the reader, which is not always the whole of it. */
export const called = (name: string, past: Record<string, number>, flags: Record<string, number> = {}) => (past.letter || flags.letter ? name.slice(0, -1) : name);

import { INK, plate, rose, row } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter four: the Ember Line.
 *
 * A day and a night on a train with nowhere to go but along it. The one in
 * grey gloves is aboard, and so is the page, and one of you has it. The
 * conductor wants a ticket you have not got. The business of the chapter is
 * to reach Vell with the page still yours, or to get it back, and to find
 * out on the way what there is at Vell and why Maren went there.
 *
 * The train is long, so its sheet is: nearly twice the usual width, to be
 * scrolled along.
 */

const PLACES: Place[] = [
  // From the tail, on the left, to the engine.
  { id: 'rear', name: 'The Back Step', x: 110, y: 300, w: 78, h: 140, kind: 'yard' },
  { id: 'guard', name: "The Guard's Van", x: 188, y: 300, w: 150, h: 140, floor: 'boards' },
  { id: 'luggage', name: 'The Luggage Van', x: 352, y: 300, w: 200, h: 140, floor: 'boards', hide: "in a wicker hamper, on top of somebody's linen" },
  { id: 'third', name: 'Third Class', x: 566, y: 300, w: 260, h: 140, floor: 'boards' },
  { id: 'sleepcor', name: 'Sleeping Car Corridor', x: 840, y: 300, w: 480, h: 50, floor: 'boards' },
  { id: 'berth1', name: 'Berth 1', x: 840, y: 350, w: 160, h: 90 },
  { id: 'berth2', name: 'Berth 2', x: 1000, y: 350, w: 160, h: 90, hide: 'in the upper berth, with the curtain drawn' },
  { id: 'berth3', name: 'Berth 3', x: 1160, y: 350, w: 160, h: 90 },
  { id: 'galley', name: 'The Galley', x: 1334, y: 300, w: 80, h: 140, floor: 'slate', hide: 'in the pan cupboard, with the door pulled to' },
  { id: 'dining', name: 'The Dining Car', x: 1414, y: 300, w: 220, h: 140, floor: 'boards' },
  { id: 'compA', name: 'Compartment A', x: 1648, y: 300, w: 160, h: 90, hide: 'along the luggage rack, under a travelling rug' },
  { id: 'compB', name: 'Compartment B', x: 1808, y: 300, w: 160, h: 90 },
  { id: 'compC', name: 'Compartment C', x: 1968, y: 300, w: 160, h: 90 },
  { id: 'firstcor', name: 'First Class Corridor', x: 1648, y: 390, w: 480, h: 50, floor: 'boards' },
  { id: 'mail', name: 'The Mail Van', x: 2142, y: 300, w: 180, h: 140, floor: 'boards', hide: 'between two mail sacks, with a third pulled over' },
  { id: 'tender', name: 'The Tender', x: 2336, y: 300, w: 80, h: 140, kind: 'yard' },
  { id: 'engine', name: 'The Footplate', x: 2416, y: 300, w: 118, h: 140, floor: 'slate' },
];

const DOORS: Door[] = [
  { a: 'galley', b: 'dining' },
  { a: 'dining', b: 'firstcor' },
  { a: 'firstcor', b: 'compA' },
  { a: 'firstcor', b: 'compB' },
  { a: 'firstcor', b: 'compC' },
  { a: 'firstcor', b: 'mail' },
  { a: 'mail', b: 'tender' },
  { a: 'tender', b: 'engine' },
  { a: 'galley', b: 'sleepcor' },
  { a: 'sleepcor', b: 'berth1' },
  { a: 'sleepcor', b: 'berth2' },
  { a: 'sleepcor', b: 'berth3' },
  { a: 'sleepcor', b: 'third' },
  { a: 'third', b: 'luggage' },
  { a: 'luggage', b: 'guard' },
  { a: 'guard', b: 'rear' },
  { a: 'compA', b: 'compB', secret: 'between' },
  { a: 'rear', b: 'mail', secret: 'roofwalk', path: [[150, 300], [150, 246], [2232, 246], [2232, 300]] },
];

const VERSE2 = '"Ask of the stair how many are sleeping; tread on the odd and never the even; give them a name that you can spare them; and go up blind when the gulls go quiet."';
const KNOW: Record<string, string> = {
  between: 'Compartments A and B have a door between them, behind the seat-back, for families who take both.',
  roofwalk: "There is a ladder at the back step and a running-board along the roofs. The guard uses it to reach the mail van when the corridor is blocked.",
  ticketneed: 'The conductor wants a ticket. The next time he finds you without one, it will not be a warning.',
  uncouple: "The rear three, the luggage van and the guard's van and the back step, are slipped at Marrow Junction and go no further.",
  teawant: 'The old lady in Compartment B has been ringing for tea since Strand Halt, and nobody has come.',
  index: 'At Vell is the Index, where the name of every place is kept. A name struck out there is struck everywhere. A name written back there is so again.',
  keeper: 'Maren wrote ahead to the Keeper of Erasures, at the Index. Her letter is in the Vell bag on this train.',
  gloves: 'The one in grey gloves was sent by the Warden, to see that Plate 61 reaches the Office of Erasures at Vell and is struck for good. They gave their own name up to get the work.',
  song1: 'The first verse of the waysong.',
  song2: `The second verse of the waysong: ${VERSE2}`,
  nameboards: 'There are stations on this line with their nameboards painted out, where the train does not stop and nobody looks out of the window.',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  tea: 'A pot of tea on a tray',
  pass: "A steward's chit",
  ticket: 'A third-class ticket to Vell',
  token: "Dame Pell's reader's token",
  receipt: 'A post office receipt',
};

const DAY = 30;
/** The stops, and the tick at which the rear of the train is left behind. */
const CINDER = 10;
const MARROW = 20;
const SLIP = 22;
const REAR = ['luggage', 'guard', 'rear'];
const struck = (s: State): string[] => (s.tick >= SLIP ? REAR : []);

const FULL = ['guard', 'luggage', 'third', 'sleepcor', 'galley', 'dining', 'firstcor', 'mail', 'firstcor', 'dining', 'galley', 'sleepcor', 'third', 'luggage'];
const SHORT = ['third', 'sleepcor', 'galley', 'dining', 'firstcor', 'mail', 'firstcor', 'dining', 'galley', 'sleepcor'];
const PROWL = ['firstcor', 'compA', 'firstcor', 'dining', 'galley', 'sleepcor', 'berth2', 'sleepcor', 'third', 'sleepcor', 'galley', 'dining'];
const PROWL2 = ['firstcor', 'compB', 'firstcor', 'compA', 'firstcor', 'dining', 'galley', 'sleepcor', 'third', 'sleepcor', 'galley', 'dining'];
/** Whether the page is in the grey case just now. */
const theirs = (s: State): boolean => !!s.flags.taken || (!s.past.page && !s.flags.back);
/** Twice in the day the one in gloves goes along to the dining car, and leaves the case on the seat. */
const atTable = (tick: number) => (tick >= 12 && tick <= 15) || (tick >= 24 && tick <= 26);
const ticketed = (s: State): boolean => !!s.flags.pass || !!s.flags.vouch || holds(s, 'ticket');

const WALKERS: Walker[] = [
  { id: 'ferrow', name: 'Mr Ferrow', round: FULL },
  { id: 'finder', name: '— — —', round: ['compC'] },
  { id: 'pell', name: 'Dame Orrery Pell', round: ['compB'] },
  { id: 'ines', name: 'Ines Marlow', round: ['mail'] },
  { id: 'cob', name: 'Cob Arkle', round: ['engine'] },
  { id: 'hanne', name: 'Hanne Brake', round: ['engine'] },
  { id: 'pye', name: 'Mr Pye', round: ['dining'] },
  { id: 'bess', name: 'Bess Tallis', round: ['galley'] },
  { id: 'lull', name: 'Mr Lull', round: ['sleepcor'] },
  { id: 'feather', name: 'Nat Feather', round: ['third'] },
  { id: 'oake', name: 'Mrs Oake', round: ['guard'] },
  { id: 'tobin', name: 'Tobin Reck', round: ['third'] },
  { id: 'nameless', name: null, round: ['third'] },
];
const ROAMERS: Roamer[] = [
  { id: 'soot', name: 'Soot', kind: 'cat', mood: 'prowl', round: ['dining', 'galley', 'sleepcor', 'galley'], hold: 3, note: 'Soot, the train cat, black to the last whisker, walks the corridor as if the swaying were somebody else\'s problem.' },
  { id: 'biscuit', name: 'Biscuit', kind: 'hound', mood: 'potter', round: ['third', 'sleepcor', 'third'], hold: 4, note: 'Biscuit, a terrier on a string with nobody holding the other end, sniffs your boots and then the empty place beside them.' },
  { id: 'wren', name: 'Wren', kind: 'bare', mood: 'potter', round: ['third', 'sleepcor', 'berth1', 'sleepcor'], hold: 2, note: 'Wren, about five, with one sock, is counting the doors of the train and has got to more than there are.' },
  { id: 'hen', name: null, kind: 'duck', mood: 'hop', round: ['third'], hold: 1 },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['luggage'], hold: 1 },
  { id: 'mouse2', name: null, kind: 'mouse', mood: 'scurry', round: ['galley', 'dining'], hold: 5 },
  { id: 'pigeon1', name: null, kind: 'bird', mood: 'hop', round: ['guard'], hold: 1 },
  { id: 'pigeon2', name: null, kind: 'bird', mood: 'hop', round: ['guard'], hold: 1 },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.trail[s.trail.length - 3] ?? s.trail[0] ?? s.at;
  if (id === 'ferrow') return tick < SLIP ? FULL[tick % FULL.length] : SHORT[(tick - SLIP + 6) % SHORT.length];
  if (id === 'finder') {
    if (theirs(s)) return atTable(tick) ? 'dining' : 'compC';
    if (s.past.page && tick < 4 && !s.flags.back) return 'compC';
    const round = tick >= MARROW ? PROWL2 : PROWL;
    return round[tick % round.length];
  }
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4 };
  if (id === 'finder') return { kind: 'boot', mood: theirs(s) ? 'still' : 'pace', pace: 0.45, tag: 'a name struck out' };
  if (id === 'ferrow') return { kind: 'big', mood: 'pace', pace: 0.5 };
  if (id === 'pell') return { kind: 'stick', mood: 'still', pace: 0.4, gone: s.tick >= MARROW };
  if (id === 'lull') return { kind: 'boot', mood: 'still', pace: 0.3, tag: 'asleep' };
  if (id === 'cob') return { kind: 'big', mood: 'pace', pace: 0.8 };
  if (id === 'hanne') return { kind: 'boot', mood: 'still', pace: 0.4 };
  return { kind: 'boot', mood: 'potter', pace: 0.5, gone: struck(s).includes(s.where[id]) };
}

const HOURS = ['Sunrise, on the dunes', 'Morning, running inland', 'Noon, at Cinder Halt', 'Afternoon, in the hills', 'Dusk, past Marrow Junction'];
const hour = (tick: number): string => (tick >= DAY ? 'Vell' : HOURS[Math.floor(tick / 6)]);

function opening(name: string, past: Record<string, number>): string[] {
  return [
    'The Ember Line. Six carriages and two vans behind an engine that burns something redder than coal, going inland with the sun coming up behind it. It will be at Vell by dark, and it does not stop for long anywhere between.',
    past.page
      ? 'You have Plate 61 inside your jacket, against the map. You have not had it an hour, and already you have caught yourself checking it is there four times.'
      : 'You do not have Plate 61. It is in a flat grey case, on this train, and the map has already drawn you the compartment: C, in First Class, with a pair of prints in it and a line ruled through where the name should be.',
    past.page
      ? 'The one in grey gloves got on at the Halt as well. You saw the coat go up the step of the first-class carriage. They did not come all this way to lose it to an apprentice.'
      : 'They got it fairly, or what the Fair calls fairly. That does not make it theirs. It has your name on the wrapper.',
    `And you, ${name}, have no ticket. You unfold the map on your knee and it draws the train, and goes on drawing it, and lets out more of itself at the edge than you knew it had.`,
  ];
}

function look(s: State): string {
  const f = s.flags;
  if (struck(s).includes(s.at)) return 'There is no carriage here any longer.';
  switch (s.at) {
    case 'galley':
      return 'The galley. A range bolted to the floor, pans on hooks all swinging the same way, and Bess Tallis cooking for forty with one hand and holding on with the other. A door at the far end lets onto the gangway to the sleeping car.';
    case 'dining':
      return here(s, 'finder')
        ? 'The dining car. White cloths, heavy forks, little lamps with red shades. At the table by the door somebody in a long coat is eating soup with grey gloves on, and has not taken them off for the bread.'
        : 'The dining car. White cloths, heavy forks, little lamps with red shades, and the whole country going by the windows at forty miles an hour. Mr Pye, the steward, can carry five plates down a moving train and has never been seen to hurry.';
    case 'compA':
      return 'Compartment A. Empty. Two long seats in worn red plush, a rack overhead, a window with a leather strap. Somebody has left a newspaper, three days old, with a column cut out of it.';
    case 'compB':
      return s.tick >= MARROW
        ? 'Compartment B. Empty now. A smell of lavender and pipe tobacco, and a ring on the little table where a teapot stood.'
        : 'Compartment B. A very old lady in a great many shawls, with a map-case across her knees, a brass telescope, and a bell-push she is leaning on with one thumb. She looks at you over the top of her spectacles as surveyors look at a hill.';
    case 'compC':
      return here(s, 'finder')
        ? 'Compartment C. The blind is half down. Somebody in a long coat sits in the corner with a flat grey case across their knees and both gloved hands on it. They are not asleep. You do not think they sleep.'
        : theirs(s)
          ? 'Compartment C. Nobody. A long coat on the hook, swinging. On the seat, where a person would leave it who was only going along for a plate of soup, a flat grey case.'
          : 'Compartment C. Nobody. The blind half down, the seat still dented, and a cold in the air that has nothing to do with the window.';
    case 'firstcor':
      return 'The first-class corridor. Brass rail, three sliding doors with little curtains, the window side all hills. Every time the train goes over a joint the three doors rattle one after another, A, B, C.';
    case 'mail':
      return 'The mail van. A wall of pigeon-holes, sacks hung on hooks with the names of towns stencilled on them, and Ines Marlow sorting letters into the holes without looking, as fast as dealing cards. One sack, sealed with red wax, says VELL.';
    case 'tender':
      return 'The tender. A narrow plank along the side of the coal, a hand-rail, and the wind. The fuel is not quite coal. It is dull red right through, like the inside of a fire, and it is not hot until it is in the box.';
    case 'engine':
      return 'The footplate. Heat, noise, brass, and a fire-door that opens on something too bright to look at. Hanne Brake drives with her head out of the side and one hand on the regulator. Cob Arkle shovels, and sings to the shovel.';
    case 'sleepcor':
      return 'The sleeping car corridor. Dark green blinds, a strip of carpet, three narrow doors. Mr Lull, the attendant, is on a folding stool at the end with his cap over his eyes and his arms folded, doing what his name suggests.';
    case 'berth1':
      return 'Berth 1. A commercial traveller asleep on his back in his waistcoat, with a case of samples open on the floor: forty-one kinds of button. He snores in time with the wheels.';
    case 'berth2':
      return 'Berth 2. Made up and empty: two bunks, a curtain on a rail, a wash-stand that folds into the wall. The upper bunk is very high and very dark.';
    case 'berth3':
      return 'Berth 3. A bride and a great deal of luggage, or the luggage of a bride: hat-boxes to the ceiling, and from somewhere behind them, somebody practising a speech in a whisper.';
    case 'third':
      return `Third class. Wooden benches, a stove, forty people and their dinners. A woman with a hen in a basket. Two soldiers asleep on each other. In the corner Nat Feather has a tea-chest for a table and three cards face down on it${ticketed(s) ? '.' : ', and nobody here has asked you for anything.'}`;
    case 'luggage':
      return 'The luggage van. Trunks, hampers, a harp in a crate, a bicycle. It is cold and quiet and smells of rope. Nobody comes in here between stations.';
    case 'guard':
      return "The guard's van. A stove, a brake wheel, a desk with a lamp, a basket of pigeons for sending word ahead. Mrs Oake has a kettle on and both flags rolled under her arm, and has been a guard longer than the engine has been an engine.";
    case 'rear':
      return f.roofseen
        ? 'The back step. An iron platform, a rail, a red lamp, and the line running away behind you. The ladder goes up beside the door.'
        : 'The back step. An iron platform, a rail, a red lamp, and the line running away behind you between the hills like something being unrolled.';
    default:
      return '';
  }
}

function acts(s: State): Act[] {
  const f = s.flags;
  const p = s.past;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  if (struck(s).includes(s.at)) return out;
  switch (s.at) {
    case 'compB':
      add(here(s, 'pell') && s.tick < MARROW && !has(s, 'teawant') && !f.vouch, 'Say good morning to the old lady', (st) => {
        learn(st, 'teawant');
        return `"It is not," she says. "I have rung for tea eleven times since Strand Halt and I might as well have rung for the moon. Sixty years I surveyed for the Hall, in places with no roads at all, and I was never once without tea." She takes her thumb off the bell and looks at you properly. "You have ink on your cuff. Whose apprentice are you?"`;
      });
      add(here(s, 'pell') && s.tick < MARROW && holds(s, 'tea'), 'Give her the tea', (st) => {
        drop(st, 'tea');
        st.flags.vouch = 1;
        learn(st, 'index');
        return `She pours, and drinks, and shuts her eyes. "Maren's," she says, when you have told her. "I taught Maren to hold a pen. Sit down. If that fool Ferrow puts his head in, you are my grandchild and you have been here since the Strand." She tops up the cup. "She will have gone to Vell. They all do, who want to undo something. The Index is at Vell: every name of every place, on a slip, in a drawer. Strike a name there and the roads forget where they went. Write one back, and they remember."`;
      });
      add(here(s, 'pell') && s.tick < MARROW && f.vouch && !holds(s, 'token'), 'Show her the map', (st) => {
        take(st, 'token');
        return `She does not touch it. She looks at it for a long time, and at the prints beside yours, and her face does something complicated. "So she finished it. And it draws that one too. Well." She unpins a brass disc from the inside of her shawl. "I get down at Marrow Junction, and I am too old for Vell. This is my reader's token. It will take you past the porter and into the stacks, and nobody will ask why. Do not lose it, and do not let anyone in grey see you use it."`;
      });
      break;
    case 'dining':
      add(has(s, 'teawant') && !holds(s, 'tea') && !f.vouch, 'Ask for a pot of tea for Compartment B', (st) => {
        take(st, 'tea');
        return `"B," says Mr Pye, and something crosses his face. "The bell. Yes. I had hoped it was a fault in the wiring." He has a tray made up before you have finished asking, and puts it in your hands. "She will say it is stewed. It is not. Walk with the train, not against it."`;
      });
      add(here(s, 'finder') && !f.watched, 'Watch the grey gloves eat', (st) => {
        st.flags.watched = 1;
        return 'Soup, bread, a glass of water. The gloves stay on. When Mr Pye brings the bill it is signed, without a pause, with a single straight line. He looks at it, and at the coat, and takes it away without a word. The case is not at the table. It was not brought.';
      });
      break;
    case 'galley':
      add(
        !ticketed(s) && !f.pass,
        'Offer to wash plates',
        (st) => {
          st.flags.pass = 1;
          take(st, 'pass');
          return `"Can you stand up?" says Bess Tallis. "Then you can wash." It is a great many plates, and the water goes one way while the train goes the other. At the end she wipes her hands and writes on the back of a menu: THIS ONE IS MINE TILL VELL. B.T. "Show Ferrow that. He is frightened of me. Everybody who wants a hot dinner is."`;
        },
        3,
      );
      break;
    case 'compA':
      add(!has(s, 'nameboards'), 'Look out of the window', (st) => {
        learn(st, 'nameboards');
        return 'Hills, a river, a viaduct. Then a station, going by without slowing: a platform, a lamp, a waiting room with its door open, and a nameboard painted over in grey from end to end. A woman on the platform with a basket watches the train as you would watch a train that has never once stopped. Nobody else in the carriage looks out.';
      });
      add(!has(s, 'between'), 'Look behind the seat-back', (st) => {
        learn(st, 'between');
        return 'The middle panel of the seat-back is on a hinge. Behind it is a narrow door with a brass bolt on this side, and on the other, by the sound of it, an old lady and a bell.';
      });
      break;
    case 'compC':
      add(!here(s, 'finder') && theirs(s), 'Open the grey case', (st) => {
        take(st, 'page');
        st.flags.back = 1;
        st.flags.taken = 0;
        return 'Two catches, not locked: who would dare? Inside, a pair of grey gloves exactly like the other pair, a ruler, a bottle of something that is not ink, and under a sheet of blotting paper, Plate 61. You have it inside your jacket before you have breathed out. You shut the case and set it back on the seat, square, as it was.';
      });
      add(here(s, 'finder') && theirs(s), 'Ask for it back', () => '"No." It is the first word you have heard them say. The voice has nothing in it at all: not anger, not anything. The gloved hands do not move on the case. After a moment you find you are out in the corridor again.');
      break;
    case 'mail':
      add(!has(s, 'keeper'), 'Watch her sort', (st) => {
        learn(st, 'keeper');
        return `Harrow, Cinder, Marrow, Vell, Vell, Cinder. One goes by slower than the rest, because you have put your hand out. A square of good paper, addressed in a quick brown hand you would know anywhere: THE KEEPER OF ERASURES, THE INDEX, VELL. "Do you know the writing?" says Ines Marlow. "Then you know more than I do, and I will thank you not to touch Her Majesty's mail." She drops it in the Vell sack.`;
      });
      add(
        holds(s, 'page') && !f.posted,
        'Ask her to seal the page in the Vell sack',
        (st) => {
          drop(st, 'page');
          st.flags.posted = 1;
          take(st, 'receipt');
          return `"Not without postage, and you have not a penny." She looks at you, and at the door, and at you. "Sort the Marrow letters. Alphabetical, by street." You do. It takes a long while. Then she folds Plate 61 into a stiff envelope, writes your name on it, CARE OF THE POST ROOM, THE INDEX, and seals it into the red-waxed sack with a lead seal and a pair of pliers. "Nobody opens that before Vell. Not the conductor, not the Queen." She gives you a slip of paper. "Do not lose the receipt."`;
        },
        2,
      );
      break;
    case 'engine':
      add(!has(s, 'song2') && (has(s, 'song1') || p.song1), 'Sing the verse you know, with his', (st) => {
        learn(st, 'song2');
        return `He is singing to the shovel, and what he is singing has the same bones as yours. You come in on the last line. Cob Arkle stops with the shovel in the air. "That is the first. Where is a child your size getting the first?" He does not wait to be told. "My gran had the second. It is all I have of her." He sings it through, twice, in time with the fire-door. ${VERSE2}`;
      });
      add(
        !has(s, 'song2') && !(has(s, 'song1') || p.song1),
        'Take the second shovel',
        (st) => {
          learn(st, 'song2');
          return `It is the hardest you have ever worked, and you cannot do it at all until you fall in with his singing, because the song is how the shovel goes. By the third time round you have it without trying. ${VERSE2} "That is a second verse," says Cob Arkle. "I never had the first. If you find it, come back and tell me what my gran was on about."`;
        },
        2,
      );
      add(!f.ahead, 'Look out ahead', (st) => {
        st.flags.ahead = 1;
        return `Hanne Brake moves over without being asked. The line goes on ahead between the hills, two bright threads. "Vell by lamplighting," she shouts. "One stop at Cinder, one at Marrow, where we drop the tail. I do not wait at either. I have never been late into Vell and I will not start for a passenger."`;
      });
      break;
    case 'third':
      add(!ticketed(s) && !f.cards, 'Watch the card game', (st) => {
        st.flags.cards = 1;
        if (p.ally) {
          take(st, 'ticket');
          return `"Find the lady," says Nat Feather, and his hands go round. Tobin watches for exactly one turn and puts his finger on the middle card. It is the lady. Nat Feather looks at him with real dislike. "I have no coin, young sir." "I will take that, then," says Tobin, and points at the ticket in his hatband. He gives it to you without looking round. "My uncle did this at fairs. Do not ever play it."`;
        }
        return `"Find the lady," says Nat Feather, and his hands go round. You do not find her. Nor does anyone. "No charge for looking," he says, and then, lower: "No ticket, eh? Ferrow goes front to back and back to front like a shuttle, and never once into a compartment unless he is called. The cook is short of hands. That is free as well."`;
      });
      break;
    case 'berth3':
      add(!f.bride, 'Listen to the speech', (st) => {
        st.flags.bride = 1;
        return '"…and though I have known him only a fortnight, I know the name of every street in the town where he was born, because he says them over in his sleep." A pause. "It is not on any map I can find. I do not mind. I shall draw one." The hat-boxes shift. You go out quietly.';
      });
      break;
    case 'luggage':
      add(!f.spoke, 'Say something to the empty place by the harp', (st) => {
        st.flags.spoke = 1;
        return `You feel a fool. "You may as well sit down," you say, to nobody. "It is a long way." On the map the prints with no name, which have stood two rooms behind you since the Hall, walk forward, slowly, and stop beside yours. A trunk creaks as if somebody had sat on it. Its label has been scraped off with a knife, so carefully the leather is hardly marked.`;
      });
      break;
    case 'guard':
      add(here(s, 'oake') && !has(s, 'uncouple'), 'Ask how far this van goes', (st) => {
        learn(st, 'uncouple');
        learn(st, 'roofwalk');
        return `"Marrow Junction, and not a yard further. Luggage, my van and the step: we are slipped there and go round by the valley line, and the front runs on to Vell without us. If you are for Vell, be forward of Third by then." She pours you tea without asking. "And if the corridor is ever blocked, and it is, with hat-boxes, there is the ladder on the back step and a board along the roofs as far as the mail van. I do it twice a week. Hold your hat."`;
      });
      break;
    case 'rear':
      add(!has(s, 'roofwalk'), 'Look up', (st) => {
        learn(st, 'roofwalk');
        st.flags.roofseen = 1;
        return 'An iron ladder goes up beside the door, and along the middle of the carriage roofs, as far forward as you can see through the smoke, there is a plank with a rope rail. Somebody uses it. The rungs are worn bright.';
      });
      add(!f.behind, 'Look back down the line', (st) => {
        st.flags.behind = 1;
        return 'The rails come together a long way off. Beside the track, in the cinders, there is a line of footprints, coming along behind the train at forty miles an hour and not hurrying. You look at the map. They are on the step with you.';
      });
      break;
    default:
      break;
  }
  return out;
}

/** What the one in gloves says, the first time you are face to face with the page on you. */
function pressed(s: State): Meeting {
  s.flags.seen = 1;
  return {
    text: 'The corridor is narrow, and somebody is standing in it who was not there a moment ago. A long coat. Grey gloves. A face you forget while you are looking at it. One hand comes out, palm up, and waits. On the map, where a name should be, there is a ruled line.',
    acts: [
      {
        say: 'Say nothing, and go past',
        go: () => 'You go past sideways, with your arm across your jacket. The hand does not follow you. It closes, slowly, and goes back into the coat. "At Vell, then," says a voice with nothing in it. "Or before."',
      },
      {
        say: 'Ask what they want with it',
        go: (st) => {
          learn(st, 'gloves');
          return `"It is to be struck." The voice is quite patient. "It was struck once and a copy was overlooked. I am to see it to the Office of Erasures and watch it done. Your Warden does not leave things half rubbed out." You ask who they are. "Nobody. That was the price of the work, and I paid it, and I have not missed it." The hand closes. "You will find you can spare a great deal, in the end."`;
        },
      },
    ],
  };
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const vell = 'Vell comes up out of the dusk all at once: a hill of roofs, and on top of the hill one great dome with a light in it. The train runs in under glass and stops as if it had hit something soft.';
  if (f.posted)
    return {
      id: 'posted',
      title: 'By the night mail',
      text: [
        vell,
        'They take the Vell sack off first, on a barrow, with a man walking either side of it. You watch it go up the ramp with your receipt in your fist. The one in grey gloves watches it too, from the far end of the platform, and then looks at you, and for the first time there is something in the face. It might be respect. It is gone at once.',
        'The page is going where you are going, under a lead seal. You follow the barrow up the hill.',
      ],
    };
  if (theirs(s))
    return {
      id: 'taken',
      title: 'Empty-handed at Vell',
      text: [
        vell,
        'The grey coat is first off the train, with the flat case under one arm, and does not look back. It goes up the hill towards the dome at an even walk, and the crowd opens for it without seeming to notice that it has.',
        'You have the map. You have your feet. The Office of Erasures does not open until morning, and neither of you can get in before then. You follow.',
      ],
    };
  return {
    id: f.back ? 'back' : 'kept',
    title: f.back ? 'Taken back' : 'Carried through',
    text: [
      vell,
      f.back
        ? 'Somewhere up the train a compartment door slides open very hard. You are already on the platform and walking. You took back what was yours out of an unlocked case, and you do not feel like a thief, and you do not altogether feel like not one.'
        : 'You get down with your arm across your jacket, as you have had it all day, and your shoulder aches from it. You carried it the whole length of the line with that one walking up and down looking for you. It is still there. You check.',
      'Above the station, the dome. That is the Index. You do not need the map to find it: every street in Vell runs uphill to it, as if the town had been drawn round it afterwards.',
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.posted ? 'Plate 61 is in the Vell mail, under seal, addressed to you.' : theirs(s) ? 'The one in grey gloves has Plate 61.' : 'You have Plate 61.',
    holds(s, 'token') ? "You have Dame Pell's reader's token for the Index." : 'You have nothing to show the porter at the Index.',
    has(s, 'index') ? 'You know what the Index is, and what can be done there.' : 'You do not know what there is at Vell.',
    has(s, 'keeper') ? 'You know Maren wrote ahead to the Keeper of Erasures.' : 'You do not know that Maren wrote ahead.',
    has(s, 'song2') ? 'You have the second verse of the waysong.' : 'You do not have the second verse.',
    has(s, 'gloves') ? 'You know who sent the one in grey gloves, and what for.' : 'You do not know what the one in grey gloves wants the page for.',
    f.spoke || s.past.trust ? 'The nameless one walks beside you now, not behind.' : 'The nameless one is still two rooms behind you.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return {
        title: "Maren's note",
        text: [
          `"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`,
          'On the back, smaller: "The nameless one will not hurt you. I am sorry I never told you about them."',
        ],
      };
    case 'map':
      return {
        title: "Maren's map",
        text: [
          'It has drawn the train end to end, and to do it has let out a length of parchment you would swear was not there yesterday.',
          'It draws the carriages. It does not draw the country going by. It seems to think the train is the only place there is, and for today it is right.',
        ],
      };
    case 'page':
      return {
        title: 'Plate 61 of the Great Atlas',
        text: [
          'One sheet of vellum, cut clean down the binding edge. The west coast, a bay, soundings in fathoms in a tiny upright hand.',
          'Nine dots going out from the shore, a tenth with a ring round it, and at the end a rock and a lighthouse with the name scratched out. In the margin, in Maren\'s hand: Quill Rock.',
        ],
      };
    case 'tea':
      return { title: 'A pot of tea', text: ['A tin pot, a cup, a jug, two lumps of sugar, on a tray with a rim. It is not stewed. Walk with the train, not against it.'] };
    case 'pass':
      return { title: "A steward's chit", text: ['The back of a dining-car menu, in pencil: THIS ONE IS MINE TILL VELL. B.T.', 'On the front: brown soup, boiled fowl, a shape.'] };
    case 'ticket':
      return { title: 'A third-class ticket', text: ['Strand Halt to Vell, single, third. It has been in a hatband and smells of hair oil. It is perfectly good.'] };
    case 'token':
      return { title: "A reader's token", text: ['A brass disc the size of a penny, worn smooth. On one side a dome. On the other: O. PELL, SURVEYOR. ADMIT TO ALL PARTS.', 'She said: do not let anyone in grey see you use it.'] };
    case 'receipt':
      return { title: 'A post office receipt', text: [`One packet, flat. To ${s.name}, care of the Post Room, the Index, Vell. Sealed in the Vell sack on the Ember Line. I.M.`] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

/** Seats down both sides of a compartment, and its window. */
const seats = '<rect x="14" y="14" width="26" height="62" rx="4"/><rect x="120" y="14" width="26" height="62" rx="4"/><path d="M60 6h40"/>';
const bunk = '<rect x="14" y="14" width="132" height="26" rx="4"/><path d="M34 14v26"/><rect x="120" y="56" width="26" height="20"/>';
const FURNISH: Record<string, string> = {
  galley: '<rect x="12" y="20" width="24" height="60"/><circle cx="24" cy="36" r="6"/><circle cx="24" cy="62" r="6"/><rect x="48" y="96" width="22" height="30"/>',
  dining: row(6, (i) => `<rect x="${26 + (i % 3) * 64}" y="${22 + Math.floor(i / 3) * 62}" width="36" height="34" rx="3"/><circle cx="${44 + (i % 3) * 64}" cy="${39 + Math.floor(i / 3) * 62}" r="4"/>`),
  compA: seats,
  compB: seats + '<circle cx="80" cy="50" r="9"/>',
  compC: seats,
  firstcor: '<path d="M14 42h452"/>',
  mail: row(15, (i) => `<rect x="${16 + (i % 5) * 20}" y="${16 + Math.floor(i / 5) * 16}" width="16" height="12"/>`) + row(4, (i) => `<path d="M${30 + i * 36} 124q-12-22 0-34q12 12 0 34z"/>`),
  tender: row(9, (i) => `<circle cx="${22 + (i % 3) * 18}" cy="${40 + Math.floor(i / 3) * 26}" r="7"/>`),
  engine: '<circle cx="76" cy="70" r="26"/><circle cx="76" cy="70" r="14"/><rect x="14" y="24" width="20" height="92"/><path d="M96 20v20M104 20v20"/>',
  sleepcor: '<path d="M14 8h452"/><rect x="448" y="20" width="16" height="16"/>',
  berth1: bunk,
  berth2: bunk,
  berth3: bunk + row(3, (i) => `<circle cx="${40 + i * 30}" cy="64" r="10"/>`),
  third: row(8, (i) => `<rect x="${20 + (i % 4) * 58}" y="${22 + Math.floor(i / 4) * 68}" width="44" height="16"/>`) + '<circle cx="236" cy="70" r="10"/><rect x="18" y="110" width="22" height="18"/>',
  luggage: '<rect x="16" y="20" width="50" height="30"/><rect x="74" y="24" width="38" height="38"/><rect x="20" y="84" width="60" height="40" rx="6"/><path d="M130 110l30-70l14 6l-30 70z"/><circle cx="170" cy="100" r="14"/>',
  guard: '<circle cx="110" cy="40" r="16"/><path d="M110 24v32M94 40h32"/><rect x="16" y="90" width="50" height="30"/><circle cx="36" cy="36" r="10"/>',
  rear: '<path d="M10 20v100M68 14v112"/><circle cx="52" cy="70" r="7"/><path d="M22 24h12M22 36h12M22 48h12"/>',
};

/** Two rails and their sleepers, from one end to the other. */
const track = (x0: number, x1: number, y: number): string =>
  `<path d="M${x0} ${y - 8}H${x1}M${x0} ${y + 8}H${x1}" stroke="${INK}" stroke-width="1.4" fill="none" opacity="0.55"/>${row(Math.floor((x1 - x0) / 16), (i) => `<path d="M${x0 + 8 + i * 16} ${y - 14}v28" stroke="${INK}" stroke-width="1" opacity="0.4"/>`)}`;

export const EMBER: Chapter = {
  id: 'ember',
  n: 4,
  name: 'The Ember Line',
  heading: 'The night train, by day',
  goal: 'The train is at Vell by dark. Be on it, with the page, when it gets there. The conductor wants a ticket, and the one in grey gloves wants what you are carrying.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['third', 'sleepcor'],
  start: (past) => ({
    at: 'third',
    tick: 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page ? ['page'] : [])],
    know: [...(past.song1 ? ['song1'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The lamps are being lit along the train. ${left} ${left === 1 ? 'step' : 'steps'} to Vell.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    const f = s.flags;
    let said = '';
    let meeting: Meeting | undefined;
    if (s.tick >= CINDER && !f.cinder) {
      f.cinder = 1;
      said += 'Brakes. A platform slides up and stops: CINDER HALT. Milk churns go off, a crate of something that clucks comes on, a whistle, and you are moving again before the porter has shut the last door. ';
    }
    if (s.tick >= MARROW && !f.marrow) {
      f.marrow = 1;
      said += `Brakes again, and a longer stop: MARROW JUNCTION. ${has(s, 'teawant') || f.vouch ? 'An old lady in a great many shawls is handed down from First Class by three porters, and stands on the platform looking at the train as if she were taking its bearings.' : 'People get down. Somebody is uncoupling something at the back, with a hammer.'} `;
    }
    if (s.tick >= SLIP && !f.slip) {
      f.slip = 1;
      if (REAR.includes(s.at)) {
        s.at = 'third';
        said += 'A jolt, and a clank, and daylight where the gangway was. The front of the train is going and you are not on it. You jump. Somebody in Third gets you by the collar and one arm, and you are in a heap on the boards with the tail of the train getting smaller through the open door. ';
      } else said += 'A jolt, and the train is lighter. Through the end door of Third there is no luggage van any more: only the rails, and three carriages standing in a siding, getting smaller. ';
    }
    // The conductor.
    if (s.where.ferrow === s.at && !s.hidden) {
      if (ticketed(s)) {
        if (!f.clipped) {
          f.clipped = 1;
          said += f.vouch && !holds(s, 'ticket') && !f.pass ? '"Tickets, please." Mr Ferrow looks at you, and at his list. "Dame Pell\'s party. Quite so." He touches his cap with obvious reluctance and goes on. ' : '"Tickets, please." Mr Ferrow reads what you give him twice, turns it over, sighs, and clips it. ';
        }
      } else {
        const n = (f.caught = (f.caught ?? 0) + 1);
        learn(s, 'ticketneed');
        if (n === 1) said += '"Tickets, please." Mr Ferrow, very tall, with a punch on a chain. You go through every pocket you have. He watches all of it. "I shall be back along directly," he says. "Have one by then, or have a good reason." ';
        else if (n === 2 && s.tick < SLIP - 3) {
          s.at = 'guard';
          s.tick += s.past.ally ? 1 : 2;
          said += s.past.ally
            ? "\"No ticket,\" says Mr Ferrow, and walks you to the guard's van. You have hardly sat down when Tobin comes in with a very long story about a lost aunt, and Mrs Oake, who is trying to count mailbags, tells the pair of you to get out from under her feet. "
            : "\"No ticket,\" says Mr Ferrow, and walks you the length of the train to the guard's van, and tells Mrs Oake you are to sit there till Vell. She gives you tea. It is some time before she goes out on the step with her flags, and forgets to say you may not leave. ";
        } else {
          s.at = 'galley';
          s.tick += s.past.ally ? 1 : 2;
          f.pass = 1;
          take(s, 'pass');
          said += '"No ticket," says Mr Ferrow, "and I have run out of places to put you." He marches you to the galley. Bess Tallis looks you over, hands you a cloth, and tells him to go away. By the time the plates are done she has written you a chit. ';
        }
      }
    } else if (s.where.ferrow === s.at && s.hidden) said += `Mr Ferrow goes through, punching the air with his clipper. You are ${PLACES.find((p) => p.id === s.at)!.hide}. He does not look. `;
    // The one in gloves.
    if (s.where.finder === s.at && !theirs(s)) {
      if (s.hidden) said += 'The door slides. Somebody stands in it for a long moment. The map, against your ribs, goes cold. The door slides shut. ';
      else if (holds(s, 'page')) {
        const n = (f.press = (f.press ?? 0) + 1);
        if (n === 1) meeting = pressed(s);
        else if (s.past.ally && !f.saved) {
          f.saved = 1;
          said += 'A grey hand, very quick, at your jacket. And Tobin, quicker, is somehow between you with a full cup of somebody\'s cocoa, most of which goes down the long coat. "Oh, I am sorry," he says, not sounding it. By the time the coat has been dabbed at you are two carriages off. "That only works once," he says. ';
        } else {
          drop(s, 'page');
          f.taken = 1;
          f.seen = 1;
          said += 'The train goes into a tunnel. In the dark somebody is standing very close, and there is a grey hand, very quick and not rough, inside your jacket and out again. When the light comes back the corridor is empty, and so is your pocket. The map is still there. They did not want the map. ';
        }
      } else if (f.posted && !f.searched) {
        f.searched = 1;
        f.seen = 1;
        said += 'The one in grey gloves stops in front of you and looks you over from boots to collar, as you would read a page. "Not on you," says the voice, with nothing in it. The eyes go, for half a second, towards the front of the train and the mail van, and come back. "Clever. It will still have to come out of the sack." ';
      }
    } else if (s.where.finder === s.at && theirs(s) && !s.hidden && !f.seen && s.at !== 'compC') {
      f.seen = 1;
      said += 'The one in grey gloves goes by you without a glance. They have what they came for. You are of no more interest than the luggage. ';
    }
    if (said || meeting) return { said: said.trim() || undefined, meeting };
  },
  barred(d, s) {
    const down = struck(s);
    return down.includes(d.a) || down.includes(d.b);
  },
  struck,
  over: (s) => s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      page: f.posted || !theirs(s) ? 1 : 0,
      posted: f.posted ? 1 : 0,
      token: holds(s, 'token') ? 1 : 0,
      index: has(s, 'index') ? 1 : 0,
      keeper: has(s, 'keeper') ? 1 : 0,
      gloves: has(s, 'gloves') ? 1 : 0,
      song2: has(s, 'song2') ? 1 : 0,
      trust: f.spoke || s.past.trust ? 1 : 0,
      seen: f.seen || s.past.seen ? 1 : 0,
    };
  },
  assumed: { page: 1, posted: 0, token: 0, index: 1, keeper: 0, gloves: 0, song2: 0, trust: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    furnish: FURNISH,
    size: [2640, 760],
    ornaments: () =>
      rose(2530, 130, 34) +
      plate(60, 50, 'The Ember Line', 'the train, from the tail to the engine') +
      track(24, 110, 370) +
      track(2534, 2616, 370) +
      row(13, (i) => `<path d="M${60 + i * 196} ${560 + (i % 3) * 22}q40-50 90 0t90 0" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.3"/>`) +
      `<text x="1320" y="690" text-anchor="middle" font-size="14" font-style="italic" fill="${INK}" opacity="0.7">hills, going by</text>`,
    labels: '<text x="2360" y="284">THE FRONT OF THE TRAIN</text><text x="110" y="466">THE TAIL</text><text x="2380" y="466">TO VELL, BY DARK</text>',
  },
};

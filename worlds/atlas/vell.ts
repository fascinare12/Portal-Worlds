import { INK, plate, rose, row } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter five: the Index at Vell.
 *
 * The house where the name of every place is kept, each on a slip in a
 * drawer. Quill Rock was struck out here, long ago, and what was struck is
 * kept in a locked cage. The business of the chapter is to get in, find where
 * the entry went, read it, and if it can be done have it written back, in the
 * one day the doors are open, while the page is on its way to be destroyed.
 */

const PLACES: Place[] = [
  { id: 'steps', name: 'The Steps of the Index', x: 560, y: 800, w: 280, h: 70, kind: 'street', floor: 'cobble' },
  { id: 'hall', name: 'The Entrance Hall', x: 600, y: 670, w: 200, h: 130, floor: 'slate' },
  { id: 'cloak', name: 'The Cloakroom', x: 400, y: 670, w: 200, h: 130, hide: 'in among the coats, with your feet in a pair of galoshes' },
  { id: 'post', name: 'The Post Room', x: 800, y: 670, w: 200, h: 130, floor: 'boards', hide: 'behind the sorting frame' },
  { id: 'rotunda', name: 'The Reading Room', x: 570, y: 410, w: 260, h: 260, round: true, floor: 'boards' },
  { id: 'catA', name: 'Catalogue, A to M', x: 400, y: 470, w: 170, h: 140 },
  { id: 'catN', name: 'Catalogue, N to Z', x: 830, y: 470, w: 170, h: 140 },
  { id: 'erasures', name: 'The Office of Erasures', x: 600, y: 250, w: 200, h: 160, floor: 'boards' },
  { id: 'cage', name: 'The Cage', x: 400, y: 270, w: 200, h: 140, kind: 'yard' },
  { id: 'persons', name: 'Index of Persons', x: 800, y: 270, w: 200, h: 140 },
  { id: 'stacks2', name: 'The Upper Stacks', x: 180, y: 270, w: 220, h: 200, floor: 'boards', hide: 'between two rolling presses, wound nearly shut' },
  { id: 'stacks1', name: 'The Lower Stacks', x: 180, y: 470, w: 220, h: 140, floor: 'boards', hide: 'on the bottom shelf of an empty press, behind a row of gazetteers' },
  { id: 'court', name: 'The Cloister', x: 180, y: 610, w: 220, h: 230, kind: 'yard', floor: 'grass' },
  { id: 'bindery', name: 'The Bindery', x: 1000, y: 270, w: 220, h: 200, floor: 'boards', hide: 'under the pressing bench, behind the glue pots' },
  { id: 'scriptorium', name: 'The Copying Room', x: 1000, y: 470, w: 220, h: 140, floor: 'boards' },
  { id: 'refectory', name: 'The Refectory', x: 1000, y: 610, w: 220, h: 190, floor: 'slate', hide: 'under the long table, behind the bench' },
  { id: 'lantern', name: 'The Lantern', x: 1220, y: 335, w: 70, h: 70, round: true },
];

const DOORS: Door[] = [
  { a: 'steps', b: 'hall' },
  { a: 'hall', b: 'rotunda' },
  { a: 'hall', b: 'cloak' },
  { a: 'hall', b: 'post' },
  { a: 'rotunda', b: 'catA' },
  { a: 'rotunda', b: 'catN' },
  { a: 'rotunda', b: 'erasures' },
  { a: 'catA', b: 'stacks1' },
  { a: 'stacks1', b: 'stacks2' },
  { a: 'stacks2', b: 'cage' },
  { a: 'cage', b: 'erasures' },
  { a: 'erasures', b: 'persons' },
  { a: 'persons', b: 'bindery' },
  { a: 'catN', b: 'scriptorium' },
  { a: 'scriptorium', b: 'bindery' },
  { a: 'bindery', b: 'lantern' },
  { a: 'stacks1', b: 'court' },
  { a: 'court', b: 'cloak' },
  { a: 'scriptorium', b: 'refectory' },
  { a: 'refectory', b: 'post' },
  { a: 'steps', b: 'post', secret: 'chute' },
  { a: 'bindery', b: 'cage', secret: 'hoist', path: [[1110, 270], [1110, 214], [500, 214], [500, 270]] },
];

const KNOW: Record<string, string> = {
  chute: 'The brass flap on the steps is the mouth of the parcel chute. It comes out in the Post Room, behind the porter.',
  hoist: 'The book hoist runs in the roof from the Bindery to the Cage, so that struck volumes can be mended without the Cage being unlocked.',
  shelf: 'The slip for Quill Rock is still in its drawer, with a line ruled through it and a reference: Erasures, volume 61, in the Cage.',
  cagelock: 'The Cage has one key, and the Keeper of Erasures wears it.',
  marenhere: 'Maren was here three days ago. She read volume 61, and went west the same night.',
  orders: 'An order came by bird from the Hall this morning: admit the bearer in grey, and strike Plate 61 before the closing bell.',
  entry: 'Quill Rock: a rock and a light, a mile out from Grey Heron, reached on foot at the lowest tides. Struck by order of C. Hale. The road to it goes by the Wandering Wood and the Listeners\' Stair.',
  hale: 'Corvin Hale was a surveyor before he was Warden. He moved a river with one line, and a valley went under. Every place that remembered it has been struck since, one at a time.',
  initial: 'The one with no name is in the back of volume 61: an apprentice of the Hall, taken off the roll the year the river was moved. The name was cut out. It began with an E.',
  closing: 'At the closing bell every reader is put out and the doors are barred until morning.',
  song1: 'The first verse of the waysong.',
  song2: 'The second verse of the waysong.',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  token: "Dame Pell's reader's token",
  receipt: 'A post office receipt',
  cagekey: 'The key of the Cage',
  paper: 'A sheet of copying paper',
  copy: 'A fair copy of the entry for Quill Rock',
  soup: 'A bowl of barley soup',
};

const DAY = 30;
/** When the one in gloves lays the page on the Keeper's desk, and when it is done. */
const ARRIVE = 18;
const STRUCK = 21;
const RESTRICTED = ['stacks1', 'stacks2', 'cage', 'bindery'];

const PROCTOR = ['rotunda', 'catA', 'stacks1', 'stacks2', 'stacks1', 'catA', 'rotunda', 'catN', 'scriptorium', 'bindery', 'scriptorium', 'catN'];
const KEEPER = ['erasures', 'erasures', 'erasures', 'rotunda', 'erasures', 'erasures', 'erasures', 'persons'];
/** With the page: straight in, a look in the catalogue to be sure of the reference, and to the Office. */
const BEARER = ['steps', 'hall', 'rotunda', 'catN', 'catN', 'rotunda', 'rotunda', 'rotunda', 'rotunda', 'rotunda', 'erasures', 'erasures', 'erasures', 'erasures', 'rotunda', 'hall', 'steps'];
/** Without it: looking for whoever has. */
const HUNTER = ['hall', 'rotunda', 'catN', 'rotunda', 'catA', 'rotunda', 'erasures', 'rotunda', 'hall', 'post'];
/** Whether the one in gloves is carrying the page. */
const theirs = (s: State): boolean => !s.past.page && !s.flags.evidence && !s.flags.burnt;
const full = (s: State): boolean => holds(s, 'token') || holds(s, 'cagekey');

const WALKERS: Walker[] = [
  { id: 'hasp', name: 'Mr Hasp', round: ['hall'] },
  { id: 'vane', name: 'Proctor Vane', round: PROCTOR },
  { id: 'tallow', name: 'Oswin Tallow', round: KEEPER },
  { id: 'quire', name: 'Nell Quire', round: ['bindery'] },
  { id: 'stint', name: 'Ivo Stint', round: ['scriptorium'] },
  { id: 'wafer', name: 'Hetty Wafer', round: ['post'] },
  { id: 'ladle', name: 'Dan Ladle', round: ['refectory'] },
  { id: 'finder', name: '— — —', round: BEARER },
  { id: 'tobin', name: 'Tobin Reck', round: ['steps'] },
  { id: 'nameless', name: null, round: ['steps'] },
];
const ROAMERS: Roamer[] = [
  { id: 'mumble', name: 'Dr Mumble', kind: 'stick', mood: 'shuffle', round: ['rotunda', 'catA', 'rotunda', 'catN'], hold: 4, note: 'Dr Mumble, who has been reading here since before the porter was born, goes by with eleven books and does not see you.' },
  { id: 'kes', name: 'Kes', kind: 'boot', mood: 'potter', round: ['rotunda', 'catN', 'scriptorium', 'refectory', 'scriptorium', 'catN'], hold: 3, note: 'Kes, a student with ink to the elbow, is looking for a village and has been for a week. "It was there on Monday," she says, to nobody.' },
  { id: 'vellum', name: 'Vellum', kind: 'cat', mood: 'prowl', round: ['court', 'cloak', 'hall', 'cloak'], hold: 3, note: 'Vellum, the Index cat, cream-coloured and enormous, is employed against mice and paid in fish.' },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['stacks1'], hold: 1 },
  { id: 'mouse2', name: null, kind: 'mouse', mood: 'scurry', round: ['stacks2', 'stacks1'], hold: 5 },
  { id: 'dove1', name: null, kind: 'bird', mood: 'hop', round: ['court'], hold: 1 },
  { id: 'dove2', name: null, kind: 'bird', mood: 'hop', round: ['court', 'steps'], hold: 6 },
  { id: 'jackdaw', name: null, kind: 'bird', mood: 'hop', round: ['lantern'], hold: 1 },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.past.trust ? (s.trail[s.trail.length - 2] ?? s.at) : (s.trail[s.trail.length - 3] ?? s.trail[0] ?? s.at);
  if (id === 'tallow') return tick >= ARRIVE - 2 && tick <= STRUCK + 1 ? 'erasures' : KEEPER[tick % KEEPER.length];
  if (id === 'finder') {
    if (!s.past.page) return BEARER[Math.max(0, Math.min(BEARER.length - 1, tick - 8))];
    return HUNTER[Math.max(0, tick - 6) % HUNTER.length];
  }
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4 };
  if (id === 'finder') return { kind: 'boot', mood: 'still', pace: 0.45, tag: 'a name struck out', gone: s.past.page ? s.tick < 6 : s.tick < 8 || s.tick > 24 };
  if (id === 'vane') return { kind: 'big', mood: 'pace', pace: 0.45 };
  if (id === 'tallow') return { kind: 'stick', mood: 'shuffle', pace: 0.5 };
  if (id === 'hasp') return { kind: 'big', mood: 'still', pace: 0.3 };
  return { kind: 'boot', mood: 'potter', pace: 0.5 };
}

const HOURS = ['The doors are open', 'Morning reading', 'Noon', 'The long afternoon', 'The lamps are lit'];
const hour = (tick: number): string => (tick >= DAY ? 'The closing bell' : HOURS[Math.floor(tick / 6)]);

function opening(name: string, past: Record<string, number>): string[] {
  return [
    'The Index at Vell. A dome on a hill, with a wing to either side like a bird sitting. Over the door, cut in the stone: WHAT IS WRITTEN HERE, IS. They have left room underneath for a second line, and never cut it.',
    past.index
      ? 'Every place there is has a slip here, in a drawer. Quill Rock had one. You know what was done to it, and you know it can be undone in the same room, by the same pen.'
      : 'You do not know what the place is for. You know Maren came here, because every road in Vell comes here, and because the map is already drawing it.',
    past.posted
      ? 'Plate 61 went up the hill last night under a lead seal. It is in the Post Room, with your name on it, and you have the receipt.'
      : past.page
        ? 'Plate 61 is inside your jacket. Somebody in grey gloves was on the platform when you got down. You did not see where they went.'
        : 'Plate 61 is in a flat grey case, and the case is coming here, to the Office of Erasures, to be struck for good. You have until it is done.',
    `The doors open at the first bell and are barred at the last. You have the one day, ${name}.`,
  ];
}

function look(s: State): string {
  const f = s.flags;
  switch (s.at) {
    case 'steps':
      return 'The steps of the Index. Forty of them, worn in the middle. Doves. At the top, bronze doors standing open, and beside the doors, low down, a brass flap with PARCELS on it.';
    case 'hall':
      return f.admitted
        ? 'The entrance hall. Black and white marble, a desk like a pulpit, and Mr Hasp the porter behind it, who has your name in his book and no further interest in you.'
        : "The entrance hall. Black and white marble, a desk like a pulpit, and behind it Mr Hasp, the porter, who is as wide as the desk. A rope across the way in. A book lies open: READERS. A notice: NO PERSON PAST THIS POINT WITHOUT A TOKEN OR A SIGNATURE.";
    case 'cloak':
      return here(s, 'finder') || (!s.past.page && s.tick >= 9 && s.tick <= 24)
        ? 'The cloakroom. Rows of pegs, wet umbrellas, a hundred coats. On the last peg, by itself, a long grey one. Nobody has hung anything near it.'
        : 'The cloakroom. Rows of pegs, wet umbrellas, a hundred coats that all smell of rain and pipe smoke. Nobody minds it. You could stand in here a week.';
    case 'post':
      return 'The Post Room. A counter, a sorting frame, scales, string. Everything sent to the Index comes through here and is written in a ledger by Hetty Wafer, who licks her pencil before every word. A square hole in the wall, with a leather curtain, is the bottom of the parcel chute.';
    case 'rotunda':
      return 'The Reading Room, under the dome. Desks in rings, like a target, each with a green lamp, and at every desk somebody bent over a gazetteer. The floor is a map of the kingdom in coloured wood. Nobody speaks. A dropped pencil is an event.';
    case 'catA':
      return 'The Catalogue, A to M. Drawers from floor to ceiling, each with a brass handle and a card, and a ladder on a rail. Every place whose name begins with those letters is here on a slip. Some drawers are fuller than others.';
    case 'catN':
      return 'The Catalogue, N to Z. Drawers from floor to ceiling and a ladder on a rail. The drawer marked QUA-QUY is at the height of your chin.';
    case 'erasures':
      return here(s, 'finder') && theirs(s)
        ? 'The Office of Erasures. A high desk, a ruler, a bottle of the grey that is not ink. The one in gloves stands before the desk with a flat case open on it. The Keeper has not yet picked up his pen.'
        : here(s, 'tallow')
          ? 'The Office of Erasures. A high desk, one ruler, one pen, and a bottle of something grey that is not ink. Oswin Tallow, the Keeper, is very old and very neat, and has a key on a cord round his neck. On the wall behind him, in a frame, a blank sheet with one line ruled through it.'
          : 'The Office of Erasures. A high desk, one ruler, one pen, and a bottle of something grey that is not ink. Nobody at the desk. A door on the left has bars in it.';
    case 'cage':
      return 'The Cage. An iron grille on two sides and shelves on the others: the Erasures, in grey bindings, a volume for every year anything was struck. They are thicker lately. Volume 61 has been taken down recently. There is no dust on it.';
    case 'persons':
      return 'The Index of Persons. Smaller drawers, closer together. Not everybody is in here: only those who have made a map, or been put on one, or been taken off. One drawer near the floor has no card in its holder at all.';
    case 'stacks2':
      return 'The Upper Stacks. Presses on rails, wound together with a wheel so that only one aisle is open at a time. Atlases too big to lift. At the end, an iron door with bars, and through the bars, grey books.';
    case 'stacks1':
      return 'The Lower Stacks. Gazetteers by the mile. Somebody has chalked a small cross on the end of every shelf that has had a volume taken out and not put back, and there are a great many crosses.';
    case 'court':
      return 'The cloister. A square of grass, a well with a stone lid, a covered walk round it. The only place in the Index where you can hear the town. Doves on the roof. It is where the readers come to eat an apple and say what they could not say inside.';
    case 'bindery':
      return 'The bindery. Glue, leather, a press with a great screw. Nell Quire is sewing the back of a book with a needle as long as her hand. In the wall behind her is a cupboard door with a rope beside it, and the rope goes up through the ceiling.';
    case 'scriptorium':
      return 'The copying room. Twelve sloping desks. Ivo Stint and his clerks write out the day\'s corrections to the Index, every one, three times. There is a wire tray on his desk marked FROM THE HALL, and it has one paper in it.';
    case 'refectory':
      return 'The refectory. One long table, benches, a hatch, and Dan Ladle with a cauldron of barley soup that is the same every day and has been for thirty years. It is very good soup.';
    case 'lantern':
      return 'The lantern, on top of the dome. A ring of windows and a wind. All Vell below, and the plain, and the line of the railway. To the west, a long way off, a dark edge to the land that is not hills and not cloud.';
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
  const keeper = here(s, 'tallow');
  switch (s.at) {
    case 'steps':
      add(!has(s, 'chute'), 'Look at the brass flap', (st) => {
        learn(st, 'chute');
        return 'It lifts. Behind it a smooth wooden chute goes down and round a corner, wide enough for a hat-box, or for one apprentice who breathes in. It smells of string and sealing wax. From the bottom comes the sound of somebody licking a pencil.';
      });
      add(has(s, 'entry') || f.copied || f.restored, 'Go down the steps, and west', (st) => {
        st.flags.out = 1;
        return '';
      });
      break;
    case 'hall':
      add(!f.admitted && holds(s, 'token'), "Show Dame Pell's token", (st) => {
        st.flags.admitted = 1;
        return `Mr Hasp takes the brass disc, turns it to the light, and stands up. It is like a wardrobe standing up. "Dame Orrery's," he says. "She has not been in since the autumn. All parts." He unhooks the rope himself. "The Proctor will not trouble you. Mind the wheel in the Upper Stacks, it runs away."`;
      });
      add(!f.admitted, "Sign the readers' book", (st) => {
        st.flags.admitted = 1;
        return p.letter
          ? `You write your name. Mr Hasp turns the book round and reads it, and frowns, and reads it again, as if a word in it were spelt wrong and he could not say which. "${st.name}," he says slowly. "Day reader. Reading Room and Catalogue. Not the Stacks, not the Bindery, and nowhere with bars on it." He unhooks the rope, still frowning.`
          : `You write your name. Mr Hasp turns the book round and reads it. "${st.name}. Day reader. Reading Room and Catalogue. Not the Stacks, not the Bindery, and nowhere with bars on it. Out by the closing bell." He unhooks the rope.`;
      });
      break;
    case 'post':
      add(p.posted && !f.collected, 'Hand over your receipt', (st) => {
        st.flags.collected = 1;
        take(st, 'page');
        drop(st, 'receipt');
        return `Hetty Wafer licks her pencil, finds the line, reads the receipt, reads the line again, and brings out from under the counter a stiff flat envelope with a lead seal. "Somebody in grey asked for this at seven this morning," she says. "I said, have you the receipt. They had not the receipt." She cuts the seal. Plate 61 is inside your jacket again.`;
      });
      add(!f.hallpost, 'Ask if anything has come from the Hall', (st) => {
        st.flags.hallpost = 1;
        learn(st, 'orders');
        return `"A bird, at first light. Addressed to the Keeper, marked urgent, sealed with the Warden's own seal." She licks the pencil. "It went up to the copying room to be entered, like everything. I do not read them. I only write down that they came." She has, however, written down a good deal.`;
      });
      break;
    case 'catN':
      add(!has(s, 'shelf'), 'Look up Quill Rock', (st) => {
        learn(st, 'shelf');
        learn(st, 'cagelock');
        return 'QUA, QUE, QUI. The slip is there. You had thought it would be gone. QUILL ROCK, in a clerk\'s copperplate, and across it one ruled line in grey, so straight and so sure that your eye slides off the name before you have read it. Underneath, small: Struck. See Erasures, vol. 61. The Cage. Key with the Keeper.';
      });
      add(!f.vellslip, 'Look up Vell', (st) => {
        st.flags.vellslip = 1;
        return 'VELL. A city on a hill. See also: Index, the. The slip has been handled so often it is soft as cloth. Somebody has written on the back, in pencil, a long time ago: if this one goes, who would know?';
      });
      break;
    case 'catA':
      add(!f.hallslip, 'Look up the Hall', (st) => {
        st.flags.hallslip = 1;
        return 'HALL OF CARTOGRAPHERS, THE. A castle on the Harrow water. Seat of the Warden. The slip is new, on whiter card than its neighbours, and you can see where an older one was taken out, because the rod through the drawer has a kink in it.';
      });
      add(!f.fairslip, 'Look up the Dawn Fair', (st) => {
        st.flags.fairslip = 1;
        return 'DAWN FAIR, THE. No fixed place. The slip is on a spring, and when you let go of it, it is in a different part of the drawer.';
      });
      break;
    case 'persons':
      add(!has(s, 'hale'), 'Look up Corvin Hale', (st) => {
        learn(st, 'hale');
        return `HALE, CORVIN. Surveyor; later Warden. And a list of his works, which is long, and in which one line stands out because it is the only one in red: the Aldwater Diversion. One river, moved four miles, by one line on one sheet. Under it a clerk has added: Valley of the same name, see Erasures. Then, year after year in different hands: see Erasures. See Erasures. See Erasures.${p.valley ? ' You think of a puppet with a pen as tall as himself.' : ''}`;
      });
      add(!f.selfslip, 'Look up your own name', (st) => {
        st.flags.selfslip = 1;
        return p.letter
          ? `It takes a while to find, because it is not where it ought to be. ${st.name}. Apprentice, the Hall. The card is your card. But there is a gap at the end of the name, clean, the width of one letter, and the slip has been moved along the rod to where that spelling goes. Nobody did that. It did it.`
          : `${st.name}. Apprentice, the Hall. Pupil of Maren. Nothing else yet. It is a strange thing to see: so little, and so much room left on the card.`;
      });
      add(!f.blank, 'Open the drawer with no card on it', (st) => {
        st.flags.blank = 1;
        return 'It is full of slips, and every one of them is blank. Not new: old, thumbed, soft at the corners. Names that were here. You run a finger along them. One, near the front, is warm, as a chair is warm when somebody has just got up from it. On the map, the prints with no name are standing so close to yours that the two pairs make one mark.';
      });
      break;
    case 'erasures':
      add(keeper && theirs(s) && here(s, 'finder'), 'Tell the Keeper whose page that is', (st) => {
        st.flags.evidence = 1;
        st.flags.told = 1;
        learn(st, 'marenhere');
        return `Your voice comes out too loud. "That was left for me. By Maren. It was stolen from a strongbox in Low Harrow and it has my name on the wrapper." Nobody moves. Then Oswin Tallow puts down his pen. "A disputed sheet," he says, with what in anyone else would be relief, "cannot be struck. It is the oldest rule we have. It stays on this desk until I have looked into it." The grey gloves do not argue. They close the case, empty, and go out. They do not look at you. That is worse than if they had.`;
      });
      add(keeper && !f.told && !(theirs(s) && here(s, 'finder')), 'Ask after Maren', (st) => {
        st.flags.told = 1;
        learn(st, 'marenhere');
        if (p.keeper) {
          take(st, 'cagekey');
          return `"You are the apprentice." He has a letter on the desk, in a quick brown hand, and has plainly read it many times. "She wrote that you would come, and that I was to do for you what I did for her. She was here three days ago. She read volume 61 and she wept, and she went west the same night." He lifts the cord over his head. The key is small and black. "I ruled that line myself, forty years ago, because a young surveyor told me to. Go and read what I did."`;
        }
        return `He looks at you for some time. "She was my pupil before she was anybody's teacher. She was here three days ago. She read a volume in the Cage, and she wept, and she went west the same night." His hand goes to the cord round his neck, and stops. "I let her in because I knew her. I do not know you. Show me something."`;
      });
      add(keeper && f.told && !holds(s, 'cagekey') && (holds(s, 'page') || holds(s, 'token') || f.evidence), 'Show him what you have, and ask for the key', (st) => {
        take(st, 'cagekey');
        return holds(st, 'page') || st.flags.evidence
          ? 'He looks at Plate 61 as you would look at a face you had last seen forty years ago. "I ruled the line through this," he says. "On that desk. With that ruler. A young surveyor stood where you are standing and told me a rock was not there, and I did not go and look." He lifts the cord over his head. The key is small and black. "Go and read what I did."'
          : 'He turns the brass token over. "Orrery Pell. She told me I was a fool, the day I did it. She was right, and she has had forty years to say so, and has never once missed." He lifts the cord over his head. The key is small and black. "Volume 61. Go and read what I did."';
      });
      add(keeper && f.told && !holds(s, 'cagekey') && !(holds(s, 'page') || holds(s, 'token') || f.evidence), 'Ask for the key of the Cage', () => '"I cannot." He is not unkind about it. "A name and a story. Anyone may have those. If I gave the key to everyone who came with a story, there would be nothing in the Cage and nothing out of it either." He looks at the door with the bars, and then, for no reason, at the ceiling. "Nell Quire, in the bindery, mends what is in there. I have never asked her how she gets at it."');
      add(
        keeper && has(s, 'entry') && (holds(s, 'page') || f.evidence) && !f.restored,
        'Ask him to write Quill Rock back',
        (st) => {
          st.flags.restored = 1;
          if (st.flags.evidence) take(st, 'page');
          return `He is quiet for so long you think he has not heard. Then he takes down the framed sheet from the wall, the blank one with the line through it, and turns it face to the plaster. He lays Plate 61 flat. He takes a different bottle from the back of the drawer, brown, with dust on it. "I have never done this," says Oswin Tallow. "I am not sure anybody has." He writes two words on a fresh slip, slowly, and blots them. Somewhere below you, in a drawer marked QUA-QUY, something settles. In the Reading Room every lamp flickers once. He gives you back the page. "Now go, before I am asked what I have done."`;
        },
        3,
      );
      break;
    case 'stacks2':
      add(!has(s, 'cagelock'), 'Try the barred door', (st) => {
        learn(st, 'cagelock');
        return 'Locked. A plate on it says: ERASURES. NO READER. KEY WITH THE KEEPER. Through the bars you can see the grey spines, and a gap in the row where one has been put back not quite straight.';
      });
      break;
    case 'bindery':
      add(!has(s, 'hoist'), 'Ask what the cupboard in the wall is', (st) => {
        learn(st, 'hoist');
        return `"Book hoist." Nell Quire bites off a thread. "When a struck volume wants mending they will not unlock the Cage for a binder, oh no. So it comes to me along the roof in a box on a rope, and goes back the same way." She looks you up and down, the way a person measures something for a box. "It takes a folio atlas. I have often thought it would take a child. I have never looked to see, and I am not looking now." She turns her back and goes on sewing.`;
      });
      break;
    case 'scriptorium':
      add(!has(s, 'orders'), 'Read the paper in the wire tray', (st) => {
        learn(st, 'orders');
        return `It is upside down from where you stand, which is no trouble to an apprentice. "To the Keeper of Erasures. Admit the bearer, who is in grey and will give no name. Receive Plate 61 from the bearer's hand and strike it in the bearer's sight before the closing bell. C. Hale, Warden." Ivo Stint, without looking up, moves a ledger over it.`;
      });
      add(!holds(s, 'paper') && !f.copied, 'Ask for a sheet of paper', (st) => {
        take(st, 'paper');
        return '"Reader\'s issue, one sheet." Ivo Stint slides it off the top of a ream without looking. "It is counted. Do not blot it."';
      });
      break;
    case 'refectory':
      add(!f.soup, 'Have some soup', (st) => {
        st.flags.soup = 1;
        learn(st, 'closing');
        return `Dan Ladle fills a bowl to the brim and asks for nothing. "Readers eat free. Founder's rule." He nods at the clock. "Mind, at the closing bell it is everybody out, and Hasp bars the door, and the Proctor goes round with a lantern. Nobody has ever been shut in. Nobody that I know the name of, any road."`;
      });
      break;
    case 'court':
      add(!f.well, 'Look down the well', (st) => {
        st.flags.well = 1;
        return 'The lid is in two halves and one is pushed back. No water. A long way down, shelves, going round and round the shaft, and a lamp moving along them. The Index goes as far into the hill as it does above it. You wonder what they keep that low.';
      });
      break;
    case 'lantern':
      add(!f.west, 'Look west', (st) => {
        st.flags.west = 1;
        return `That dark edge is trees. A wood, and a big one, lying right across the way to the coast. As you watch, you could swear the near edge of it is not quite where it was when you first looked. ${has(st, 'entry') ? 'The Wandering Wood. The entry had it right.' : 'There is a road going towards it, white in the dusk, and nobody on it.'}`;
      });
      break;
    case 'cage':
      add(
        !has(s, 'entry'),
        'Take down volume 61',
        (st) => {
          learn(st, 'entry');
          return `It is heavy as a paving stone. You find the place by the ribbon somebody has left in it. QUILL ROCK. A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones. Keeper of the light: and a name, struck. Then, in a hard young hand: "No such rock. Struck from all charts by my order. C. Hale." And under that, in pencil, in a hand you know: "It is there. I am going. The road is by the Wandering Wood and the Listeners' Stair. M."`;
        },
        1,
      );
      add(has(s, 'entry') && !has(s, 'initial'), 'Turn to the back of the volume', (st) => {
        learn(st, 'initial');
        return `The last pages are not places. They are people. A short list, each with a line through. One is not ruled through but cut, a neat slot in the paper where a name was. Beside the slot: "Apprentice of the Hall. Was in the valley, the day of the water. Would not agree that it had not happened. Removed from the roll." The knife missed the very top of the first letter. An upright and three bars. E.${p.scar ? ' The scar the lamp showed you on the map is exactly this long.' : ''} Something beside you is standing very still.`;
      });
      add(
        has(s, 'entry') && !f.copied && (holds(s, 'paper') || holds(s, 'note')),
        holds(s, 'paper') ? 'Copy the entry onto your sheet of paper' : "Copy the entry on the back of Maren's note",
        (st) => {
          st.flags.copied = 1;
          drop(st, 'paper');
          take(st, 'copy');
          return 'You write small and you write fast, as she taught you: the rock, the light, the ten stones, the mile from Grey Heron, the Wood and the Stair. You copy the Warden\'s line too, and his initials. A thing that has been copied is harder to strike. That is the first rule of the Hall, and tonight you are the only apprentice keeping it.';
        },
        2,
      );
      break;
    default:
      break;
  }
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const west = 'You go down the forty steps and through the town with the dome behind you, and out by the west gate, where the road is white and goes towards a dark line of trees.';
  if (f.restored)
    return {
      id: 'restored',
      title: 'Written back',
      text: [
        'There is a slip in a drawer in Vell with two words on it in brown ink, and no line through them. It is a small thing to have done to a kingdom.',
        west,
        'A carter going the other way stops to ask the road to the coast, and you tell him: by the Wood, and down to Grey Heron. "Grey Heron," he says. "Now why did I think there was nothing out that way?" He looks surprised at himself, and drives on.',
      ],
    };
  if (f.copied)
    return {
      id: 'copied',
      title: 'A fair copy',
      text: [
        f.burnt ? 'Plate 61 is ash in a grey dish. But the entry is in your pocket in your own hand, and they do not know that.' : 'The entry is in your pocket in your own hand. Whatever is done in that office now, there is one more copy in the world than the Warden has counted.',
        west,
        'You say it over as you walk, so as to have it twice. A mile from Grey Heron. Ten stones. By the Wood, and the Stair.',
      ],
    };
  if (has(s, 'entry'))
    return {
      id: 'heart',
      title: 'By heart',
      text: [
        'You have nothing on paper. You have read it once, in a cage, standing up, and you are an apprentice of the Hall, and you were trained to carry a coastline in your head across a room and set it down without a fault.',
        west,
        'A mile from Grey Heron. Ten stones. By the Wood, and the Stair. You say it until it stops being words.',
      ],
    };
  return {
    id: 'shut',
    title: 'Put out at closing',
    text: [
      'The bell goes, and Proctor Vane comes round with a lantern, and you are on the steps with the bronze doors shut behind you and no more than you came with.',
      f.told
        ? 'A side door opens. The Keeper, in a muffler, not looking at you. "West," says Oswin Tallow, to the doves. "By the Wood. That is all I am able to say, and I have not said it." The door shuts.'
        : 'An old man in a muffler comes out by a side door and stops, as if to look at the weather. "Maren\'s?" he says, to the doves. "West. By the Wood. I have not spoken to you." He goes back in.',
      'It is not much. It is a direction. You have followed her on less.',
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.restored ? 'Quill Rock is written back into the Index.' : 'Quill Rock is still struck from the Index.',
    f.copied ? 'You have the entry, copied in your own hand.' : has(s, 'entry') ? 'You have read the entry, and have it by heart.' : 'You never read the entry. You know only: west, by the Wood.',
    holds(s, 'page') ? 'You have Plate 61.' : f.burnt ? 'Plate 61 has been struck. There is no other.' : f.evidence ? 'Plate 61 is on the Keeper\'s desk, in dispute.' : 'You do not have Plate 61.',
    has(s, 'initial') ? 'You know the nameless one was an apprentice of the Hall, and that the name began with an E.' : 'You do not know who the nameless one was.',
    has(s, 'hale') ? 'You know what the Warden did, and why he goes on striking.' : 'You do not know why the Warden wants the rock gone.',
    f.blank || s.past.trust ? 'The nameless one walks beside you.' : 'The nameless one is still behind you.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return {
        title: "Maren's note",
        text: [
          `"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`,
          s.flags.copied && !s.carry.includes('copy') ? 'On the back, very small, in your own hand: the entry for Quill Rock.' : 'On the back, smaller: "The nameless one will not hurt you. I am sorry I never told you about them."',
        ],
      };
    case 'map':
      return {
        title: "Maren's map",
        text: ['It has drawn the Index with great care and a ruler, as if it were on its best behaviour. It knows where it is. It was thought of here.', 'It will not draw the Cage until you are standing in it.'],
      };
    case 'page':
      return {
        title: 'Plate 61 of the Great Atlas',
        text: ['The west coast, a bay, ten stones, a rock and a light.', s.flags.restored ? 'The name in the margin is in Maren\'s hand. The scratched place beside the lighthouse has healed over, like skin, and the same two words are there in a hand two hundred years old.' : 'The name is scratched out beside the lighthouse and written back in the margin in Maren\'s hand: Quill Rock.'],
      };
    case 'token':
      return { title: "A reader's token", text: ['A brass disc the size of a penny. On one side a dome. On the other: O. PELL, SURVEYOR. ADMIT TO ALL PARTS.'] };
    case 'receipt':
      return { title: 'A post office receipt', text: [`One packet, flat. To ${s.name}, care of the Post Room, the Index, Vell. I.M.`] };
    case 'cagekey':
      return { title: 'The key of the Cage', text: ['Small, black, on a cord still warm from an old man\'s neck. It has opened that door for a striking more times than anyone has counted, and, before this week, never once for a reader.'] };
    case 'paper':
      return { title: 'A sheet of copying paper', text: ['Reader\'s issue, one sheet. It is counted. Do not blot it.'] };
    case 'copy':
      return {
        title: 'The entry for Quill Rock',
        text: ['"A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones."', '"No such rock. Struck from all charts by my order. C. Hale."', '"It is there. I am going. The road is by the Wandering Wood and the Listeners\' Stair. M."'],
      };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

/** Drawers, floor to ceiling, round three walls. */
const drawers = (w: number, h: number) => row(Math.floor((w - 28) / 18), (i) => `<rect x="${14 + i * 18}" y="34" width="14" height="${h - 50}"/>`) + `<path d="M14 ${h / 2 + 8}h${w - 28}"/>`;
const presses = (w: number, h: number) => row(Math.floor((w - 30) / 22), (i) => `<rect x="${16 + i * 22}" y="36" width="12" height="${h - 54}"/>`);
const FURNISH: Record<string, string> = {
  steps: row(5, (i) => `<path d="M10 ${10 + i * 12}h260"/>`),
  hall: '<rect x="70" y="50" width="60" height="26"/><path d="M40 96h120" stroke-dasharray="3 4"/>',
  cloak: row(9, (i) => `<path d="M${22 + i * 20} 40v40"/><circle cx="${22 + i * 20}" cy="38" r="2.5"/>`),
  post: '<rect x="20" y="40" width="110" height="18"/><rect x="146" y="30" width="38" height="60"/><path d="M146 45h38M146 60h38M146 75h38M165 30v60"/>',
  rotunda:
    '<circle cx="130" cy="130" r="96"/><circle cx="130" cy="130" r="62"/><circle cx="130" cy="130" r="26"/>' +
    row(12, (i) => `<rect x="${126 + Math.cos((i / 12) * 6.283) * 79}" y="${126 + Math.sin((i / 12) * 6.283) * 79}" width="8" height="8"/>`),
  catA: drawers(170, 140),
  catN: drawers(170, 140),
  erasures: '<rect x="62" y="44" width="76" height="34"/><path d="M70 61h60"/><rect x="150" y="100" width="30" height="40"/>',
  cage: row(8, (i) => `<path d="M${22 + i * 22} 34v92"/>`) + '<path d="M14 54h172M14 106h172"/>',
  persons: drawers(200, 140),
  stacks2: presses(220, 200) + '<circle cx="196" cy="24" r="8"/>',
  stacks1: presses(220, 140),
  court: '<circle cx="110" cy="124" r="20"/><circle cx="110" cy="124" r="12"/><rect x="26" y="40" width="168" height="168" stroke-dasharray="3 5"/>',
  bindery: '<rect x="20" y="44" width="80" height="40"/><circle cx="60" cy="64" r="10"/><rect x="130" y="40" width="70" height="26"/><rect x="88" y="6" width="44" height="14"/><path d="M110 20v30" stroke-dasharray="2 3"/>',
  scriptorium: row(6, (i) => `<path d="M${24 + (i % 3) * 64} ${42 + Math.floor(i / 3) * 46}h44l-6 22h-32z"/>`),
  refectory: '<rect x="30" y="50" width="160" height="26"/><path d="M30 40h160M30 86h160"/><circle cx="110" cy="150" r="18"/>',
  lantern: '<circle cx="35" cy="35" r="20" stroke-dasharray="6 5"/><circle cx="35" cy="35" r="4"/>',
};

/** Put out, to the steps. */
function out(s: State, cost: number): void {
  s.at = 'steps';
  s.tick += cost;
}

export const VELL: Chapter = {
  id: 'vell',
  n: 5,
  name: 'The Index at Vell',
  heading: 'What is written here, is',
  goal: 'The doors are barred at the closing bell. Get in, find what became of the entry for Quill Rock, and read it. Better: copy it. Best: have it written back.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['steps', 'hall'],
  start: (past) => ({
    at: 'steps',
    tick: 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page && !past.posted ? ['page'] : []), ...(past.posted ? ['receipt'] : []), ...(past.token ? ['token'] : [])],
    know: [...(past.song1 ? ['song1'] : []), ...(past.song2 ? ['song2'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The lamps are lit and the readers are packing up. ${left} ${left === 1 ? 'step' : 'steps'} to the closing bell.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    const f = s.flags;
    let said = '';
    // The page, on its way to the desk.
    if (!s.past.page && !f.evidence && !f.burnt) {
      if (s.tick >= ARRIVE && !f.warned) {
        f.warned = 1;
        if (s.at !== 'erasures') said += 'On the map, the prints with a struck-out name cross the Reading Room and go in at the door of the Office of Erasures. They do not come out. ';
      }
      if (s.tick >= STRUCK) {
        f.burnt = 1;
        said +=
          s.at === 'erasures'
            ? 'The Keeper dips his pen in the grey bottle. You open your mouth, and are too late. One line, ruled, corner to corner. The vellum does not burn. It simply has less on it, and then nothing, and he tips what is left into a dish. '
            : 'Every lamp in the Index dips at once, and comes up again. A reader near you looks at the gazetteer in front of him as if a line had gone out of it. Something has been struck. ';
      }
    }
    // The Proctor.
    const wrong = !f.admitted || f.denounced || (RESTRICTED.includes(s.at) && !full(s));
    if (s.where.vane === s.at && !s.hidden && wrong) {
      const n = (f.caught = (f.caught ?? 0) + 1);
      const why = f.denounced ? 'A reader has complained of you.' : !f.admitted ? 'You are not in the book.' : 'Day readers do not come in here.';
      f.denounced = 0;
      out(s, s.past.ally ? 1 : n === 1 ? 1 : 2);
      said +=
        n === 1
          ? `A hand on your shoulder, not heavy. Proctor Vane, in a black gown, with a lantern he carries lit at noon. "${why}" He says it in a whisper, because of the readers, and walks you to the doors in a whisper too. "You may come in again, by the front, like a Christian." `
          : `Proctor Vane again. "${why}" He does not sigh, but you can tell he would like to. You are on the steps before the sentence is over${s.past.ally ? ', and Tobin is already holding the door for you to go back in' : ''}. `;
    } else if (s.where.vane === s.at && s.hidden) said += `The Proctor goes by with his lantern. You are ${PLACES.find((p) => p.id === s.at)!.hide}. The light goes along the shelves and on. `;
    // The one in gloves, when it is you they are looking for.
    if (s.past.page && s.where.finder === s.at && s.tick >= 6 && !s.hidden) {
      if (holds(s, 'page') && !f.fseen) {
        f.fseen = 1;
        f.denounced = 1;
        said += 'The one in grey gloves is at the next desk, and has been looking at you over the top of a book for some time. They do not come nearer. Here, they cannot. Instead they get up, without hurry, and go to speak to somebody in a black gown. ';
      } else if (!holds(s, 'page') && !f.fseen) {
        f.fseen = 1;
        said += 'The one in grey gloves looks you over, boots to collar, and finds nothing, and looks at the door of the Post Room instead. ';
      }
    } else if (s.past.page && s.where.finder === s.at && s.tick >= 6 && s.hidden) said += 'Grey gloves go by. The map, against your ribs, goes cold, and then is only parchment again. ';
    if (said) return { said: said.trim() };
  },
  barred(d, s) {
    const f = s.flags;
    if (s.at === 'hall' && !f.admitted && d.a !== 'steps' && d.b !== 'steps') return true;
    // The Cage opens from inside for anyone, and from outside for whoever has the key.
    if ((d.a === 'cage' || d.b === 'cage') && !d.secret && s.at !== 'cage' && !holds(s, 'cagekey')) return true;
    return false;
  },
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      page: holds(s, 'page') ? 1 : 0,
      posted: 0,
      entry: has(s, 'entry') ? 1 : 0,
      copied: f.copied ? 1 : 0,
      restored: f.restored ? 1 : 0,
      burnt: f.burnt ? 1 : 0,
      initial: has(s, 'initial') ? 1 : 0,
      hale: has(s, 'hale') ? 1 : 0,
      trust: f.blank || s.past.trust ? 1 : 0,
    };
  },
  assumed: { page: 1, posted: 0, entry: 1, copied: 1, restored: 0, burnt: 0, initial: 0, hale: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    furnish: FURNISH,
    ornaments: () =>
      rose(1290, 150, 36) +
      plate(60, 40, 'The Index at Vell', 'where the name of every place is kept') +
      `<text x="700" y="930" text-anchor="middle" font-size="14" font-style="italic" fill="${INK}" opacity="0.7">the town of Vell, going downhill in every direction</text>` +
      row(9, (i) => `<path d="M${120 + i * 140} ${965 + (i % 2) * 26}h60v-18l30-16l30 16v18" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.3"/>`),
    labels: '<text x="186" y="258">THE WEST WING</text><text x="1006" y="258">THE EAST WING</text><text x="640" y="236">UNDER THE DOME</text>',
  },
};

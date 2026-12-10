import { INK, WATER, houses, plate, rose, row, waves } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter two: Low Harrow.
 *
 * A small harbour town at the mouth of the river, on the evening after the
 * Hall. Maren left something here for you, and it has been stolen and sold.
 * The business of the chapter is to find out who bought it, which means
 * following the boy who sold it and overhearing what he says to the buyer,
 * without the constable finding you first. It ends when the tide turns.
 */

const PLACES: Place[] = [
  { id: 'light', name: 'The Harbour Light', x: 30, y: 800, w: 70, h: 70, round: true },
  { id: 'quay', name: 'The Quay', x: 100, y: 800, w: 1080, h: 70, kind: 'street', floor: 'boards', hide: 'between two stacks of fish crates' },
  { id: 'jetty', name: 'The Jetty', x: 200, y: 870, w: 80, h: 90, kind: 'street', floor: 'boards' },
  { id: 'boatyard', name: 'The Boatyard', x: 980, y: 700, w: 200, h: 100, kind: 'street', floor: 'grass', hide: 'under an upturned boat' },
  { id: 'netloft', name: 'The Net Loft', x: 1040, y: 580, w: 140, h: 120, kind: 'house', hide: 'in a heap of nets' },
  { id: 'fishstreet', name: 'Fish Street', x: 560, y: 470, w: 80, h: 330, kind: 'street', floor: 'cobble', hide: 'in a doorway, flat to the wood' },
  { id: 'square', name: 'The Market Square', x: 400, y: 300, w: 400, h: 170, kind: 'street', floor: 'cobble', hide: 'behind the steps of the market cross' },
  { id: 'heronlane', name: 'Heron Lane', x: 150, y: 350, w: 250, h: 70, kind: 'street', floor: 'cobble' },
  { id: 'ropewalk', name: 'The Ropewalk', x: 800, y: 350, w: 300, h: 70, kind: 'street', floor: 'cobble', hide: 'down among the coiled cable' },
  { id: 'bridge', name: 'The Bridge', x: 1100, y: 350, w: 100, h: 70, kind: 'street', floor: 'boards' },
  { id: 'causeway', name: 'The Causeway', x: 1200, y: 350, w: 140, h: 70, kind: 'street', floor: 'sand' },
  { id: 'heron', name: 'Sign of the Heron', x: 180, y: 420, w: 150, h: 120, kind: 'house' },
  { id: 'inkroom', name: 'The Ink Room', x: 180, y: 540, w: 150, h: 100, kind: 'house', hide: 'behind the drying racks' },
  { id: 'chandlery', name: 'The Chandlery', x: 150, y: 230, w: 150, h: 120, kind: 'house', hide: 'behind a rack of oilskins' },
  { id: 'chapel', name: "Sailors' Chapel", x: 430, y: 170, w: 140, h: 130, kind: 'house', hide: "in the ringers' cupboard" },
  { id: 'tideoffice', name: 'The Tide Office', x: 600, y: 170, w: 180, h: 130, kind: 'house' },
  { id: 'taproom', name: 'The Drowned Bell', x: 640, y: 470, w: 220, h: 150, kind: 'house' },
  { id: 'snug', name: 'The Snug', x: 860, y: 470, w: 120, h: 90, kind: 'house', hide: 'behind the high-backed settle' },
  { id: 'innyard', name: 'The Inn Yard', x: 640, y: 620, w: 220, h: 120, kind: 'yard', floor: 'cobble', hide: 'behind the water butt' },
  { id: 'stable', name: 'The Stable', x: 860, y: 560, w: 120, h: 140, kind: 'house', hide: 'up in the hay' },
  { id: 'fishhall', name: 'The Fish Hall', x: 400, y: 520, w: 160, h: 180, kind: 'house', hide: 'under a gutting table' },
];

const DOORS: Door[] = [
  { a: 'jetty', b: 'quay' },
  { a: 'quay', b: 'light' },
  { a: 'quay', b: 'fishstreet' },
  { a: 'quay', b: 'boatyard' },
  { a: 'boatyard', b: 'netloft' },
  { a: 'fishstreet', b: 'square' },
  { a: 'fishstreet', b: 'taproom' },
  { a: 'fishstreet', b: 'innyard' },
  { a: 'fishstreet', b: 'fishhall' },
  { a: 'square', b: 'heronlane' },
  { a: 'square', b: 'ropewalk' },
  { a: 'square', b: 'chapel' },
  { a: 'square', b: 'tideoffice' },
  { a: 'square', b: 'taproom' },
  { a: 'heronlane', b: 'heron' },
  { a: 'heronlane', b: 'chandlery' },
  { a: 'heron', b: 'inkroom' },
  { a: 'ropewalk', b: 'bridge' },
  { a: 'bridge', b: 'causeway' },
  { a: 'taproom', b: 'snug' },
  { a: 'taproom', b: 'innyard' },
  { a: 'innyard', b: 'stable' },
  { a: 'inkroom', b: 'quay', secret: 'alley', path: [[255, 640], [255, 800]] },
  { a: 'snug', b: 'stable', secret: 'hatch' },
];

const VERSE = '"Nine stones out, and the tenth is under; keep the lamp on your left-hand side; wait for the bell that the sea took from us; and walk when the road comes out of the tide."';
const KNOW: Record<string, string> = {
  alley: "There is a way from the ink-seller's back room down to the quay, between the walls.",
  hatch: 'The serving hatch between the snug and the stable does not latch.',
  maren: 'Maren left Low Harrow on last night\'s tide. She left Plate 61 with the ink-seller, for you.',
  stolen: "Jem Wray took the page from his aunt's strongbox and sold it at the Drowned Bell.",
  quince: 'The buyer is a Mr Quince, a dealer in lost things.',
  fair: 'Quince is bound for the Dawn Fair on Salt Strand, east by the causeway. The Fair is gone by sunrise.',
  keys: 'At the Fair, Quince trades under the sign of the Three Keys, on Whisper Row. He does not sell for coin.',
  cart: "Quince's cart stands in the inn yard. He leaves at the turn of the tide, and settles his bill in the taproom first.",
  watch: 'The Warden sent a bird. Constable Varney is looking for a runaway apprentice of the Hall.',
  bell: "Low Harrow's bell lies under the bay. They ring the rope all the same.",
  song1: `The first verse of the waysong: ${VERSE}`,
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  bread: 'Half a loaf and a heel of cheese',
  letter: "The Warden's letter",
  wrapper: 'An oilcloth wrapper',
};

const TURN = 30;
const VARNEY = ['tideoffice', 'square', 'fishstreet', 'quay', 'quay', 'fishstreet', 'square', 'ropewalk', 'square', 'heronlane', 'square'];
const WALKERS: Walker[] = [
  { id: 'dorcas', name: 'Dorcas Wray', round: ['heron'] },
  { id: 'jem', name: 'Jem Wray', round: ['heron'] },
  { id: 'quince', name: 'Mr Quince', round: ['snug'] },
  { id: 'tansy', name: 'Tansy Brill', round: ['taproom'] },
  { id: 'abel', name: 'Abel Stroud', round: ['taproom'] },
  { id: 'varney', name: 'Constable Varney', round: VARNEY },
  { id: 'tobin', name: 'Tobin Reck', round: ['jetty'] },
  { id: 'nameless', name: null, round: ['jetty'] },
];
const ROAMERS: Roamer[] = [
  { id: 'gull1', name: null, kind: 'bird', mood: 'hop', round: ['quay'], hold: 1 },
  { id: 'gull2', name: null, kind: 'bird', mood: 'hop', round: ['quay', 'jetty'], hold: 4 },
  { id: 'gull3', name: null, kind: 'bird', mood: 'hop', round: ['boatyard'], hold: 1 },
  { id: 'herring', name: 'Herring', kind: 'cat', mood: 'prowl', round: ['fishhall', 'fishstreet', 'quay', 'fishstreet'], hold: 4, note: 'Herring, who belongs to the Fish Hall and to nobody, watches you from a great distance of about a yard.' },
  { id: 'bosun', name: 'Bosun', kind: 'hound', mood: 'potter', round: ['innyard', 'fishstreet', 'square', 'fishstreet'], hold: 5, note: "Bosun, the inn's dog, smells your pockets thoroughly and finds them wanting." },
  { id: 'dapple', name: 'Dapple', kind: 'hoof', mood: 'shuffle', round: ['stable'], hold: 1, note: "Dapple, a grey cob with feathered heels, is already in her collar. Somebody means to leave tonight." },
  { id: 'wick', name: 'Old Wick', kind: 'stick', mood: 'potter', round: ['square', 'heronlane', 'square', 'ropewalk', 'square', 'fishstreet', 'quay', 'fishstreet'], hold: 2, note: 'Old Wick the lamplighter is here with his pole, lighting what there is to light. He nods to you as he would to anyone.' },
  { id: 'kit', name: 'Kit', kind: 'bare', mood: 'potter', round: ['quay', 'boatyard'], hold: 3, note: 'Kit, who is about six, is fishing off the edge with a bent pin and has caught, so far, a boot.' },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['inkroom'], hold: 1 },
  { id: 'mouse2', name: null, kind: 'mouse', mood: 'scurry', round: ['stable', 'innyard'], hold: 5 },
  { id: 'mouse3', name: null, kind: 'mouse', mood: 'scurry', round: ['netloft'], hold: 1 },
  { id: 'duck', name: null, kind: 'duck', mood: 'hop', round: ['jetty'], hold: 1 },
];

/** The boy goes twice to the man he sold to: once to the snug, and once, later, to be paid the rest in the yard. */
function jem(t: number): string {
  if (t <= 5) return 'heron';
  if (t <= 8) return ['heronlane', 'square', 'taproom'][t - 6];
  if (t <= 11) return 'snug';
  if (t <= 14) return ['taproom', 'square', 'heronlane'][t - 12];
  if (t <= 16) return 'heron';
  if (t <= 19) return ['heronlane', 'square', 'fishstreet'][t - 17];
  if (t <= 21) return 'innyard';
  if (t <= 24) return ['fishstreet', 'square', 'heronlane'][t - 22];
  return 'heron';
}
function quince(t: number): string {
  if (t <= 12) return 'snug';
  if (t === 13) return 'taproom';
  if (t <= 17) return 'innyard';
  if (t <= 19) return 'taproom';
  if (t <= 21) return 'innyard';
  return ['fishstreet', 'square', 'ropewalk', 'bridge', 'causeway'][Math.min(4, t - 22)];
}
function whereIs(id: string, tick: number, s: State): string {
  if (id === 'jem') return jem(tick);
  if (id === 'quince') return quince(tick);
  if (id === 'tobin') return s.at;
  // The one with no name comes after you, two rooms behind, and stops when you stop.
  if (id === 'nameless') return s.trail[s.trail.length - 3] ?? s.trail[0] ?? s.at;
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4 };
  if (id === 'quince') return { kind: 'boot', mood: s.where.quince === 'innyard' ? 'pace' : 'shuffle', pace: 0.5, gone: s.tick > 26 };
  if (id === 'varney') return { kind: 'big', mood: 'pace', pace: 0.5 };
  if (id === 'abel') return { kind: 'stick', mood: 'shuffle', pace: 1 };
  if (id === 'jem') return { kind: 'boot', mood: 'shuffle', pace: 1 };
  return { kind: 'boot', mood: 'potter', pace: 0.6 };
}

const MARKS = ['first', 'second', 'third', 'fourth', 'fifth'];
function hour(tick: number): string {
  if (tick >= TURN) return 'The tide has turned';
  const m = MARKS[Math.floor(tick / 6)];
  return tick % 6 === 0 ? `The tide is at the ${m} mark` : `The tide is past the ${m} mark`;
}

function opening(name: string, past: Record<string, number>): string[] {
  const how =
    past.how === 0
      ? `The morning boat puts you down on the jetty at Low Harrow as the lamps are being lit, with the Warden's letter in your jacket and the map against your ribs. Nobody on the boat spoke to you. You think that was arranged.`
      : past.how === 3
        ? `You have walked the river path all day with the map inside your jacket, and you come down into Low Harrow by the quay as the lamps are being lit, with a blister on each heel.`
        : past.ally
          ? `Tobin rows as if he has done it all his life, which he says he has. The river widens, and smells of salt, and at lamp-lighting the skiff bumps against the jetty at Low Harrow.`
          : `The current did most of it. You have learned to row in the way a person learns to swim by falling in, and at lamp-lighting the skiff bumps, sideways, against the jetty at Low Harrow.`;
  return [
    how,
    past.harrow
      ? `"The ink-seller at the sign of the Heron will know which boat." That is all you have. You unfold the map on your knee, and it thinks for a moment, and then begins to draw: a jetty, a quay, a street going up.`
      : `You do not know why Maren came here, or that she did. You know that the river comes here, and so have you. You unfold the map on your knee, and it thinks for a moment, and then begins to draw: a jetty, a quay, a street going up.`,
    `Your own prints, and your name, ${name}. Gulls. And far up the sheet, where nothing is drawn yet, a pair of boots walking a slow square round, with a name the map takes care over: Constable Varney.`,
    `Behind you, at the very edge of the parchment, a pair of prints with no name steps off the water and stops.`,
  ];
}

function look(s: State): string {
  switch (s.at) {
    case 'jetty':
      return 'The jetty. Wet boards, a row of iron rings, the river going out past you to a sea you can hear and not see.';
    case 'quay':
      return 'The quay, the whole length of the town. Fish crates, tarred rope, lobster pots stacked like cages. Every boat that belongs here is in, and tied up twice.';
    case 'light':
      return 'The Harbour Light. A short round tower with a lamp at the top no bigger than a kitchen fire, and yet you could see it from the last bend of the river. The keeper is not about. The lamp does not seem to need one.';
    case 'boatyard':
      return 'The boatyard. Ribs of a half-built boat standing up out of the grass like something that died there. Shavings underfoot, and the smell of hot pitch gone cold.';
    case 'netloft':
      return 'The net loft. Nets hung to dry from every beam, so that crossing the room is like walking through weather. Cork floats, glass floats, and a lantern somebody left burning.';
    case 'fishstreet':
      return 'Fish Street, which goes up from the quay to the square and runs with water all the way down. The inn is on one side and the Fish Hall on the other, and they shout across.';
    case 'square':
      return 'The market square. A stone cross on three steps, a pump, a board for notices. The Tide Office and the chapel look at each other across it and do not seem to get on.';
    case 'heronlane':
      return 'Heron Lane. Narrow enough to touch both sides. A painted heron on a bracket stands on one leg over a shop door, and under it, in gilt gone green: D. WRAY. INKS, PAPERS, PENS.';
    case 'ropewalk':
      return 'The ropewalk. A long strip of trodden ground where they lay the cable, with posts every few yards. A rope as thick as your arm lies along it, waiting for morning.';
    case 'bridge':
      return 'The bridge over the creek. Plank and rail. Below it the creek is nearly empty, with a boat lying on its side in the mud, waiting for the water to come back.';
    case 'causeway':
      return 'The causeway, and the end of the town. A raised road of sand and stone going east along the shore, with white posts to keep carts off the marsh. A long way down it there is a glow that is not the moon.';
    case 'heron':
      return here(s, 'jem')
        ? 'The sign of the Heron. Shelves of ink in stone bottles, every colour of black. Dorcas Wray is behind the counter, small and upright. A boy of about your age is sweeping the same square yard of floor over and over, and listening.'
        : 'The sign of the Heron. Shelves of ink in stone bottles, every colour of black, and paper in reams, and quills in sheaves. Dorcas Wray is behind the counter, small and upright, with ink to the wrist on both hands.';
    case 'inkroom':
      return 'The ink room. Vats, and galls steeping, and sheets pegged up to dry. In the corner an iron strongbox, with its lid up and its lock hanging by one screw.';
    case 'chandlery':
      return 'The chandlery. It is shut, and the door is not locked, which is how you know it is that kind of town. Lamps, oilskins, biscuit, and rope by the fathom.';
    case 'chapel':
      return "The sailors' chapel. Model ships hang from the roof on wires, one for every boat that did not come back. A bell rope comes down through the ceiling at the west end. You look up. There is no bell.";
    case 'tideoffice':
      return here(s, 'varney')
        ? 'The Tide Office. Constable Varney is here, at a high desk, writing something down slowly.'
        : 'The Tide Office. A high desk, a slate the size of a door chalked with the hours of high and low water for a month, and a cage on the sill with one tired pigeon in it.';
    case 'taproom':
      return 'The Drowned Bell. Low beams, a fire, a dozen people who all know each other. Tansy Brill is behind the bar with six pots in each hand. In the chimney corner an old man with a stick is singing to himself, and nobody is listening, and everybody knows the words.';
    case 'snug':
      return here(s, 'quince')
        ? 'The snug. A small panelled room off the bar with its own fire. A man sits alone at the table with a glass he is not drinking: thin, neat, a coat the colour of a wet slate. He has laid three keys in a row on the cloth in front of him.'
        : 'The snug. A small panelled room off the bar, with its own fire and a high-backed settle. Nobody in it. Three rings on the tablecloth, where three small things lay.';
    case 'innyard':
      return here(s, 'quince')
        ? 'The inn yard. A covered cart stands with its shafts down and its tilt laced. The man in the slate-coloured coat is going round it, trying every knot.'
        : 'The inn yard. A covered cart stands with its shafts down and its tilt laced tight. Painted small on the tailboard: three keys.';
    case 'stable':
      return 'The stable. Three stalls, hay overhead. Through the back wall, quite clearly, you can hear the fire in the snug.';
    case 'fishhall':
      return 'The Fish Hall. Stone tables, a gutter down the middle, a smell you will carry for a week. The catch is sold and gone. A cat has stayed.';
    default:
      return '';
  }
}

/** What is overheard, a part at a time. */
function overhear(s: State, where: string): string {
  const n = (s.flags.heard = (s.flags.heard ?? 0) + 1);
  learn(s, 'stolen');
  learn(s, 'quince');
  if (where === 'innyard') {
    learn(s, 'fair');
    learn(s, 'cart');
    return `You keep still, and listen. Coins, counted. "That is the rest," says the man, "and I do not know you, Jem Wray, and you have never seen me." "Yes, Mr Quince." "I shall be at the Fair by midnight and gone by sunrise. If your aunt asks, a gull took it."`;
  }
  if (n === 1) return `You keep still, and listen. "…out of her strongbox," the boy is saying. "She never looks." A dry voice: "And nobody saw you bring it here." "No, Mr Quince." A pause. "It is a page out of a book, Jem. Why is your hand shaking?"`;
  if (n === 2) {
    learn(s, 'fair');
    learn(s, 'keys');
    return `"Will you sell it?" says the boy. "At the Fair. Tonight, on Salt Strand, under the Three Keys, on Whisper Row, where I always am." "For a lot?" The dry voice is amused. "Not for coin. I never sell a lost thing for coin. Coin can be got twice."`;
  }
  learn(s, 'cart');
  return `"You will have the rest when I have loaded," says Mr Quince. "In the yard, before the tide turns. I settle with Mistress Brill first. I always settle." A chair goes back. "And stop looking at the door. Nobody is listening."`;
}

function acts(s: State): Act[] {
  const f = s.flags;
  const p = s.past;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  if (here(s, 'nameless') && f.shown === undefined) {
    add(true, 'Hold the map out, so that they can see it', (st) => {
      st.flags.shown = 1;
      return 'You hold it flat on both hands, towards the place where nobody is. On the sheet the nameless prints come one step nearer, and stop. They are looking at their own feet, drawn. You wonder how long it is since anybody showed them where they were.';
    });
  }
  switch (s.at) {
    case 'heron':
      add(!has(s, 'stolen'), 'Tell her who you are', (st) => {
        learn(st, 'maren');
        learn(st, 'stolen');
        return `"${st.name}." She says it as if checking it against something. "She said you would come, and she said you would be younger than I expected. She went out on last night's tide. She left a thing here for you, a page, wrapped, in my strongbox." Her mouth goes thin. "It was there at noon. My nephew has new boots. I can add."`;
      });
      add(has(s, 'stolen') && !has(s, 'alley'), 'Ask how to keep out of sight in this town', (st) => {
        learn(st, 'alley');
        learn(st, 'watch');
        return `"Varney had a bird from your Warden this morning. He walks the same round every night of his life: Tide Office, square, Fish Street, quay and back, then the ropewalk, then here. Learn it." She tips her head at the back room. "And there is a way out behind the vats, down between the walls to the quay. Jem thinks I do not know he uses it."`;
      });
      add(holds(s, 'letter') && !f.letter, "Give her the Warden's letter", (st) => {
        st.flags.letter = 1;
        drop(st, 'letter');
        return 'She breaks the seal with an inky thumb and opens it out. It is blank, except that across the middle of the sheet somebody has ruled one line, very straight, as you would strike out a name. She looks at it for a while. "That is him telling me he knows where I am," she says, and puts it in the stove.';
      });
      add(here(s, 'jem') && has(s, 'stolen') && !f.asked, 'Ask Jem about the strongbox', (st) => {
        st.flags.asked = 1;
        return `"Never touched it." He does not stop sweeping. His boots creak, the way new boots do. He looks at the window, and at the clock, and at the window. He is waiting to be somewhere. If you were him, you would go to whoever paid you.`;
      });
      break;
    case 'inkroom':
      add(!holds(s, 'wrapper'), 'Look in the strongbox', (st) => {
        take(st, 'wrapper');
        return 'Ledgers, a bag of small coin nobody took, and a square of oilcloth still folded to the shape of what was in it. You pick it up. It is addressed, in a hand you would know anywhere.';
      });
      break;
    case 'square':
      add(!f.notices, 'Read the notice board', (st) => {
        st.flags.notices = 1;
        learn(st, 'watch');
        learn(st, 'fair');
        return `Herring prices. A lost dog. A printed bill with a border of stars: THE DAWN FAIR, on Salt Strand by the causeway, this night only, ALL GONE BY SUNRISE. And a sheet in fresh ink, signed Varney: an apprentice of the Chartmakers' Hall, run off, to be held. The description could be anybody. It is you.`;
      });
      break;
    case 'chapel':
      add(!has(s, 'bell'), 'Pull the bell rope', (st) => {
        learn(st, 'bell');
        return 'It comes down easily and goes up again, and makes no sound at all. A brass plate by the door explains: the tower went into the bay in a storm in your grandmother\'s time, bell and all. They ring it anyway, every Sunday, and say that on a still night you can hear it answer.';
      });
      break;
    case 'tideoffice':
      add(!f.slate, 'Read the tide slate', (st) => {
        st.flags.slate = 1;
        return `Tonight's line: high water at dusk, and the turn when the tide has dropped past the fifth mark on the quay wall. Chalked beside it, in another hand: Dawn Fair. Carts off the causeway by the turn. Whatever is leaving Low Harrow tonight leaves then.`;
      });
      break;
    case 'taproom':
      add(!f.maren2, 'Ask if a woman from the Hall stayed here', (st) => {
        st.flags.maren2 = 1;
        learn(st, 'maren');
        learn(st, 'watch');
        return `"The map woman? One night. Paid in advance and left before her breakfast, on the tide." Tansy Brill puts down six pots without spilling one. "You are the second to ask. Varney was in at noon, and he was not asking after her. He was asking after somebody about your size."`;
      });
      add(
        has(s, 'stolen') && !has(s, 'cart'),
        'Carry pots for Tansy, and ask about the gentleman in the snug',
        (st) => {
          learn(st, 'quince');
          learn(st, 'fair');
          learn(st, 'cart');
          return `It takes a while, and you learn to carry four. "Mr Quince," she says at last, wiping her hands. "Every year, the night of the Fair. Buys what people have lost, or says they have. Pays in new coin, never argues, never drinks what he orders. His cart is in my yard, and he goes at the turn of the tide, when he has settled." She looks at you. "He will not sell you anything for money. Whatever you have in mind."`;
        },
        2,
      );
      add(!has(s, 'song1') && p.verse, "Sing the line you know, under your breath, with the old man's song", (st) => {
        learn(st, 'song1');
        return `"…and the tenth is under." He stops dead. So does half the room. "Where did you have that?" "A cook. At the Hall." "Then she had it from her mother, and she was Harrow born." He beats it out for you on the hearthstone with his stick, slowly, until you have the whole verse. ${VERSE} "That is the first," says Abel Stroud. "There are more. I am not the one who has them."`;
      });
      add(
        !has(s, 'song1') && !p.verse,
        'Sit by the old man and hear his song out',
        (st) => {
          learn(st, 'song1');
          return `It goes round and round, like a thing for hauling to. By the third time you have it. ${VERSE} He sees your lips moving and nods, once, as if you had paid him. "That is the first," says Abel Stroud. "There are more. I am not the one who has them."`;
        },
        2,
      );
      add(has(s, 'song1') && has(s, 'fair') && !f.out, 'Ask Abel to row you round the point to the Fair', (st) => {
        st.flags.out = 3;
        return '';
      });
      break;
    case 'snug':
      add(here(s, 'quince') && !here(s, 'jem') && !f.spoke, 'Ask the man what the keys are for', (st) => {
        st.flags.spoke = 1;
        return `He looks up. His eyes go over you like a hand going through a pocket. "One opens what is shut," he says. "One shuts what is open. The third I have never found a use for, and I would not part with it for the world." He turns the glass a quarter turn. "You have lost something. I can always tell. Good evening."`;
      });
      add(!has(s, 'hatch'), 'Look behind the settle', (st) => {
        learn(st, 'hatch');
        return 'There is a square hatch in the panelling, for passing pots through to the ostlers. It has a latch, and the latch has no catch. On the other side: hay, and the breath of a horse.';
      });
      break;
    case 'stable':
      add(!has(s, 'hatch'), 'Look at the back wall', (st) => {
        learn(st, 'hatch');
        return 'A square of boards set in the stone, with firelight round the edges. A serving hatch into the snug. It has a latch on the far side, and the latch does not hold.';
      });
      break;
    case 'innyard':
      add(has(s, 'quince') && !here(s, 'quince') && s.tick < 22, 'Climb in under the tilt of the cart', (st) => {
        st.flags.out = 1;
        return '';
      });
      add(has(s, 'quince') && here(s, 'quince') && !s.hidden, 'Wait for him to go in and settle', () => 'He is not going to leave that cart while there is somebody standing in the yard looking at it. He has not looked at you once. He knows exactly where you are.');
      break;
    case 'light':
      add(!f.lamp, 'Look at the lamp', (st) => {
        st.flags.lamp = 1;
        return 'You climb the eleven steps. The lamp is a plain brass thing with one wick. But where its light falls on the water you can see the rocks under the surface, every one, as if the sea were glass. Where it falls on your hand you can see the ink that will not wash out. You hold the map up to it. For a moment the nameless prints have a shadow.';
      });
      break;
    case 'jetty':
      add(p.ally && p.how === 1 && has(s, 'fair') && !f.out, 'Row round the point to the Fair, with Tobin', (st) => {
        st.flags.out = 4;
        return '';
      });
      break;
    case 'causeway':
      add(has(s, 'fair') && !f.out, 'Take the coast road to the Fair', (st) => {
        st.flags.out = 2;
        return '';
      });
      add(!has(s, 'fair'), 'Look along the road', () => 'Sand, white posts, the marsh on one side and the sea on the other. That glow, far off. You do not know what it is, and you have nothing that tells you it is where you ought to go.');
      break;
    default:
      break;
  }
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const knows = has(s, 'quince');
  switch (s.flags.out) {
    case 1:
      return {
        id: 'cart',
        title: 'Under the tilt',
        text: [
          'The lacing gives at one corner, enough. Inside it is dark and close and full of small locked boxes, and it smells of camphor and other people\'s attics.',
          'After a long time boots cross the yard. The cart dips. A dry voice says "Walk on, Dapple," and the wheels begin to turn.',
          'You lie among the lost things of half a county, with the map against your ribs, and are carried towards the Fair by the man you are following.',
        ],
      };
    case 2:
      return {
        id: 'road',
        title: 'By the coast road',
        text: [
          'You walk east with the sea on your right hand and the white posts going by. The glow ahead does not seem to get nearer for a long time. Then it does, all at once.',
          knows ? 'A covered cart went by you an hour back, at a trot, with three keys painted on the tailboard. The driver did not turn his head.' : 'Carts go by you all the way. You do not know which of them you ought to have been watching.',
          'You come down onto Salt Strand on your own feet, later than you would have liked, and there is the Fair, lit like a town on fire.',
        ],
      };
    case 3:
      return {
        id: 'ferry',
        title: 'Sung across',
        text: [
          'Abel Stroud rows the way he sings, as if it were no effort and he could do it till morning. He takes the boat out past the Harbour Light and round the point, close in, between rocks you cannot see.',
          '"Keep the lamp on your left-hand side," he says, and laughs. "It is not only a song. Nothing in it is only a song."',
          'He puts you ashore on Salt Strand below the Fair and will not come up. "I was there once. I traded something. I do not remember what, and that tells you what it was."',
        ],
      };
    case 4:
      return {
        id: 'skiff',
        title: 'Round the point',
        text: [
          'Tobin looks at the black water beyond the Harbour Light, and at you, and spits on his hands.',
          '"If we drown," he says, "I want it understood that I was against this." He takes the skiff out past the lamp and round the point, and is a great deal better at it than he lets on.',
          'You run her up on Salt Strand below the Fair, and stand, wet to the knee, looking at the lights.',
        ],
      };
    default:
      return {
        id: 'tide',
        title: 'The turn of the tide',
        text: [
          'The water drops past the fifth mark. Somewhere above the town a whip cracks, and wheels go away east along the causeway, quickly, and are gone.',
          knows
            ? 'You know whose wheels. You know where they are going. You are standing in Low Harrow all the same.'
            : 'You do not know whose. It is Dorcas Wray who tells you, coming down Fish Street with a lantern and her mouth like a line ruled on a page: a dealer, a cart with three keys on it, the Dawn Fair.',
          '"The carrier goes that way before light," she says. "You will be late. Be late, then. It is better than not going." She puts you on the wagon herself.',
        ],
      };
  }
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    has(s, 'quince') ? 'You know who bought the page: a Mr Quince.' : 'You do not know who bought the page.',
    has(s, 'keys') ? 'You know where he trades at the Fair, and that he does not sell for coin.' : 'You do not know where at the Fair to look for him.',
    has(s, 'song1') ? 'You have the first verse of the waysong.' : 'You have none of the waysong.',
    f.seen ? 'Constable Varney has had a good look at you.' : 'Nobody in Low Harrow could describe you.',
    f.out === 1 ? 'You reach the Fair early, in his own cart.' : f.out === 3 || f.out === 4 ? 'You reach the Fair in good time, by water.' : f.out === 2 ? 'You reach the Fair late, on foot.' : 'You reach the Fair very late.',
    f.shown ? 'You showed the nameless one the map.' : 'The nameless one is still two rooms behind you.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return {
        title: "Maren's note",
        text: [
          `"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`,
          s.past.back ? 'On the back, smaller: "The nameless one will not hurt you. I am sorry I never told you about them."' : 'There is something written on the back, smaller. You turn it over. "The nameless one will not hurt you. I am sorry I never told you about them."',
        ],
      };
    case 'map':
      return {
        title: "Maren's map",
        text: [
          'It has folded the Hall away. You can feel it in there still, a thickness in the parchment, like a page turned.',
          'On top it is drawing Low Harrow, a street at a time, as you walk it. It writes the name of everybody it can see. It has no name for the one who follows you.',
        ],
      };
    case 'bread':
      return { title: 'Bread and cheese', text: ['What is left of the loaf from the Hall kitchens. A day in a jacket has not improved it. It still smells of Hesper\'s fire.'] };
    case 'letter':
      return { title: "The Warden's letter", text: ['One sheet, folded in three and sealed with the plain seal of the Hall. For the ink-seller at Low Harrow, by hand.', 'It is very thin. You hold it up to the light. As far as you can tell, there is nothing written in it at all.'] };
    case 'wrapper':
      return {
        title: 'An oilcloth wrapper',
        text: ['A square of oilcloth, creased to the shape of one large sheet folded in four. Empty.', `On the outside, in Maren's quick hand: "For ${s.name}. Plate 61. He will say it was never there. It was. Do not let it be struck."`],
      };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const FURNISH: Record<string, string> = {
  quay: row(9, (i) => `<rect x="${60 + i * 118}" y="46" width="22" height="16"/><path d="M${60 + i * 118} 54h22"/>`) + row(6, (i) => `<circle cx="${130 + i * 170}" cy="12" r="5"/>`),
  jetty: row(4, (i) => `<circle cx="${i % 2 ? 70 : 10}" cy="${20 + Math.floor(i / 2) * 50}" r="4"/>`),
  light: '<circle cx="35" cy="35" r="12"/><path d="M35 35l14-14M35 35l-14-14M35 35l0 20" stroke-dasharray="2 3"/><circle cx="35" cy="35" r="4"/>',
  boatyard: '<path d="M40 70q60-50 120 0q-60 26-120 0z"/><path d="M70 52v34M100 46v44M130 52v34"/>',
  netloft: row(5, (i) => `<path d="M${16 + i * 26} 36q8 30 0 70"/>`) + '<circle cx="120" cy="104" r="6"/>',
  fishstreet: '<path d="M40 20v290" stroke-dasharray="3 9"/>',
  square: '<rect x="170" y="62" width="60" height="60"/><rect x="182" y="74" width="36" height="36"/><path d="M200 82v20M190 92h20"/><circle cx="330" cy="120" r="9"/><rect x="56" y="40" width="8" height="40"/>',
  ropewalk: '<path d="M14 40q70-10 140 0t136 0" stroke-width="2.4"/>' + row(5, (i) => `<rect x="${20 + i * 64}" y="52" width="6" height="6"/>`),
  bridge: '<path d="M0 8h100M0 62h100"/>',
  causeway: row(4, (i) => `<rect x="${12 + i * 36}" y="6" width="5" height="5"/><rect x="${12 + i * 36}" y="59" width="5" height="5"/>`),
  heron: '<rect x="14" y="70" width="120" height="16"/>' + row(6, (i) => `<rect x="${14 + i * 21}" y="98" width="15" height="10"/>`) + '<circle cx="124" cy="48" r="8"/>',
  inkroom: '<circle cx="34" cy="60" r="17"/><circle cx="76" cy="60" r="17"/><rect x="108" y="66" width="28" height="22"/><path d="M108 76h28"/>',
  chandlery: '<rect x="12" y="36" width="126" height="12"/><rect x="12" y="62" width="14" height="48"/>' + row(4, (i) => `<circle cx="${50 + i * 24}" cy="86" r="8"/>`),
  chapel: row(3, (i) => `<rect x="${22 + i * 0}" y="${48 + i * 24}" width="70" height="12"/>`) + '<rect x="104" y="60" width="22" height="34"/><path d="M115 66v22M108 74h14"/>',
  tideoffice: '<rect x="20" y="40" width="60" height="26"/><rect x="100" y="34" width="64" height="80"/><path d="M100 54h64M100 74h64M100 94h64M132 34v80"/>',
  taproom: '<rect x="16" y="40" width="20" height="96"/>' + row(3, (i) => `<circle cx="${84 + i * 46}" cy="${i % 2 ? 106 : 70}" r="13"/>`) + '<rect x="176" y="112" width="34" height="26"/><path d="M182 112q6-12 12 0t10 0"/>',
  snug: '<rect x="14" y="14" width="12" height="60"/><rect x="48" y="36" width="38" height="24"/><rect x="92" y="60" width="20" height="18"/>',
  innyard: '<rect x="60" y="44" width="86" height="44" rx="6"/><circle cx="76" cy="40" r="9"/><circle cx="130" cy="40" r="9"/><circle cx="76" cy="92" r="9"/><circle cx="130" cy="92" r="9"/><path d="M146 58h34M146 74h34"/><circle cx="24" cy="96" r="11"/>',
  stable: row(3, (i) => `<path d="M12 ${44 + i * 30}h66"/>`) + '<path d="M78 34v96"/>',
  fishhall: row(3, (i) => `<rect x="20" y="${40 + i * 44}" width="120" height="20"/>`) + '<path d="M80 30v140" stroke-dasharray="6 4"/>',
};

export const HARROW: Chapter = {
  id: 'harrow',
  n: 2,
  name: 'Low Harrow',
  heading: 'Lamp-lighting',
  goal: 'You have until the turn of the tide: five marks on the quay wall. Find out what Maren left here, and who has it now, and go after it.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: (past) => (past.how === 3 ? ['quay', 'fishstreet'] : ['jetty', 'quay', 'fishstreet']),
  start: (past) => ({ at: past.how === 3 ? 'quay' : 'jetty', tick: 0, carry: ['map', 'note', ...(past.bread ? ['bread'] : []), ...(past.how === 0 ? ['letter'] : [])], know: [] }),
  length: TURN,
  hour,
  warn: (left) => `The water is a long way down the wall. ${left} ${left === 1 ? 'step' : 'steps'} to the turn of the tide.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    const [j, q] = [s.where.jem, s.where.quince];
    const together = j === q && (j === 'snug' || j === 'innyard') && s.tick <= 26;
    // Through the hatch, from the stable, you can hear the snug; over the half-door, the yard.
    if (together && ((s.at === j && s.hidden) || s.at === 'stable')) return { said: overhear(s, j) };
    if (together && s.at === j) return { said: 'They stop talking the moment you are in the room. The boy goes red. The man looks at you pleasantly until it is quite clear that he can do so for longer than you can stand there.' };
    if (s.where.varney === s.at && !s.hidden) {
      const n = (s.flags.caught = (s.flags.caught ?? 0) + 1);
      learn(s, 'watch');
      if (n === 1) {
        s.tick += 1;
        return { said: `"Now then." Constable Varney, large and unhurried, with a lantern. "I do not know your face, and I know every face." You tell him you are the chandler's cousin's child, come for the Fair. He writes it down, slowly, with his tongue between his teeth, and it takes a while. "Mind you are indoors by the turn," he says.` };
      }
      s.flags.seen = 1;
      s.at = 'tideoffice';
      // After the second time he knows you, and it is only ever the bench again, for less long.
      s.tick += s.past.ally ? 1 : n === 2 ? 3 : 2;
      return {
        said: s.past.ally
          ? `"The chandler has no cousin," says Varney. He walks you to the Tide Office and sits you on the bench under the slate. You have been there no time at all when Tobin puts his head in, out of breath, and says the Fish Hall is on fire. It is not. By the time the constable has found that out, the bench is empty.`
          : `"The chandler has no cousin," says Varney. He walks you to the Tide Office and sits you on the bench under the slate, and writes a long note for the pigeon. He is not unkind. He gives you half his supper. It is a great while before his chin goes down on his chest, and you can lift the latch.`,
      };
    }
    if (s.where.varney === s.at && s.hidden) return { said: `The constable goes by with his lantern. You are ${PLACES.find((p) => p.id === s.at)!.hide}. The light crosses you and does not stop.` };
  },
  over: (s) => !!s.flags.out || s.tick >= TURN,
  ending,
  endings: 5,
  carried,
  legacy(s) {
    const out = s.flags.out ?? 0;
    return {
      // How far gone the Fair is when you get to it.
      fairStart: out === 1 ? 0 : out === 3 ? 2 : out === 4 ? 3 : out === 2 ? 5 : 9,
      rode: out === 1 ? 1 : 0,
      quince: has(s, 'quince') ? 1 : 0,
      keys: has(s, 'keys') ? 1 : 0,
      song1: has(s, 'song1') ? 1 : 0,
      seen: s.flags.seen ? 1 : 0,
      shown: s.flags.shown ? 1 : 0,
      bread: holds(s, 'bread') ? 1 : 0,
      back: 1,
    };
  },
  assumed: { fairStart: 4, rode: 0, quince: 1, keys: 0, song1: 0, seen: 0, shown: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    furnish: FURNISH,
    ornaments: () =>
      // The creek, coming down past the bridge and out by the boatyard.
      `<path d="M1118 24C1100 160 1124 260 1112 350L1112 420C1120 520 1190 600 1196 700C1200 780 1190 840 1186 874L1392 874L1392 24Z" fill="${WATER}" opacity="0.1"/>
       <path d="M1118 24C1100 160 1124 260 1112 350M1112 420C1120 520 1190 600 1196 700C1200 780 1190 840 1186 874" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.6" filter="url(#hand)"/>
       <path d="M1192 24C1180 170 1204 250 1196 350M1196 420C1210 500 1290 560 1300 680C1306 760 1330 820 1392 850" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.6" filter="url(#hand)"/>
       <path d="M1300 24C1290 150 1310 250 1300 340M1300 430C1330 520 1380 560 1392 600" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="3 5" opacity="0.4"/>` +
      // The sea wall.
      `<path d="M22 874H1186" stroke="${INK}" stroke-width="3" opacity="0.7" filter="url(#hand)"/><path d="M22 880H1186" stroke="${INK}" stroke-width="0.8" opacity="0.5"/>` +
      // The rest of the town: the houses the story does not go into, and the lanes between them.
      houses(440, 56, 1090, 92, 1) +
      houses(440, 122, 1090, 158, 2) +
      houses(812, 182, 1092, 340, 3) +
      houses(308, 186, 422, 340, 4) +
      houses(40, 236, 140, 340, 5) +
      houses(40, 436, 170, 530, 6) +
      houses(40, 556, 170, 640, 7) +
      houses(60, 662, 392, 790, 8) +
      houses(340, 432, 392, 510, 9) +
      houses(650, 750, 975, 794, 10) +
      houses(990, 432, 1094, 560, 11) +
      houses(400, 708, 552, 790, 12) +
      `<g fill="${INK}" font-style="italic" opacity="0.55"><text x="700" y="113" text-anchor="middle" font-size="11.5" letter-spacing="1">Back Lane</text><text x="585" y="240" font-size="10.5" transform="rotate(-90 585 240)" text-anchor="middle">to the Hall</text><text x="225" y="656" text-anchor="middle" font-size="10.5">Net Lane</text></g>
       <path d="M585 300V30" stroke="${INK}" stroke-width="1" stroke-dasharray="2 5" opacity="0.45"/>` +
      // The marsh beyond the creek.
      row(14, (i) => `<path d="M${1230 + (i % 4) * 38 + (i % 3) * 6} ${470 + Math.floor(i / 4) * 44}l-4-8M${1232 + (i % 4) * 38 + (i % 3) * 6} ${470 + Math.floor(i / 4) * 44}v-10M${1234 + (i % 4) * 38 + (i % 3) * 6} ${470 + Math.floor(i / 4) * 44}l4-8" stroke="${INK}" stroke-width="0.8" opacity="0.4"/>`) +
      rose(1260, 170, 38) +
      waves(60, 905, 1340, 1030) +
      plate(52, 44, 'Low Harrow', 'the town and harbour, at the fall of the tide') +
      `<text x="700" y="1000" text-anchor="middle" font-size="14" font-style="italic" fill="${INK}" opacity="0.7">the River Harrow, going out to sea</text><text x="1150" y="610" font-size="12" font-style="italic" fill="${INK}" opacity="0.6" transform="rotate(62 1150 610)">the creek</text><text x="1290" y="640" font-size="11" font-style="italic" fill="${INK}" opacity="0.5">salt marsh</text>`,
    extra: (firm) =>
      (firm('jetty') ? `<path d="M290 940q22-16 44 0q-22 12-44 0z" fill="none" stroke="${INK}" stroke-width="1.2"/><path d="M312 932v14" stroke="${INK}" stroke-width="1"/>` : '') +
      (firm('heronlane') ? `<path d="M258 424v-22h16" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M270 402q8 2 6 12M276 414v8" fill="none" stroke="${INK}" stroke-width="1.2"/>` : ''),
    labels: '<text x="1210" y="340">TO SALT STRAND</text>',
  },
};

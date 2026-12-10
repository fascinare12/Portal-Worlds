/**
 * The Unfinished Map, chapter one: the Hall.
 *
 * Everything about this one place is here: its rooms and doors, who walks it
 * at night and by what round, and what is to be found and said in each room.
 * The rules of play that every chapter shares are in `main.ts`.
 */

import { FLOOR, INK, plate, rose, row, waves } from './draw';
import { has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

// The Hall is an old castle, and is drawn as three plans on one sheet. Across the top, the upper floor, with the
// leads along its north side. Below it the ground floor: four ranges round a courtyard inside a curtain wall, a
// tower near each corner, the gatehouse to the south. To the east, towards the river, the cellars.
// Rooms on one floor share their walls. A stair joins a room to one drawn straight above it or beside it on another plan.
export const PLACES: Place[] = [
  { id: 'leads', name: 'The Leads', x: 120, y: 34, w: 900, h: 46, kind: 'yard', floor: 'slate', hide: 'behind a chimney stack' },
  { id: 'garret', name: "Apprentices' Garret", x: 120, y: 80, w: 180, h: 150, hide: 'under the eaves, where the roof comes down to the floor' },
  { id: 'landing', name: 'The Landing', x: 300, y: 80, w: 140, h: 150 },
  { id: 'drafting', name: 'The Drafting Hall', x: 440, y: 80, w: 190, h: 150, hide: 'between two plan chests' },
  { id: 'instruments', name: 'Instrument Room', x: 630, y: 80, w: 130, h: 150, hide: 'behind the case of the great theodolite' },
  { id: 'study', name: "Maren's Study", x: 120, y: 300, w: 180, h: 150, hide: 'under the desk, with the chair pulled in' },
  { id: 'gallery', name: 'The Long Gallery', x: 300, y: 300, w: 460, h: 70, hide: 'behind the curtain of a window seat' },
  { id: 'hall', name: 'The Great Hall', x: 300, y: 370, w: 460, h: 170 },
  { id: 'atlas', name: 'The Atlas Room', x: 760, y: 300, w: 260, h: 150, hide: 'under the great plan table' },
  { id: 'warden', name: "The Warden's Office", x: 120, y: 450, w: 180, h: 150 },
  { id: 'chapel', name: 'The Chapel', x: 120, y: 600, w: 180, h: 130, hide: 'in the end pew, flat on the boards' },
  { id: 'guardroom', name: 'The Old Guardroom', x: 120, y: 730, w: 180, h: 130, hide: 'among the ranging poles' },
  { id: 'kitchens', name: 'The Kitchens', x: 760, y: 450, w: 260, h: 170, hide: 'in the pantry, among the hanging hams' },
  { id: 'buttery', name: 'The Buttery', x: 760, y: 620, w: 260, h: 110, hide: 'behind the cider barrels' },
  { id: 'stables', name: 'The Stables', x: 760, y: 730, w: 260, h: 130, hide: 'in the empty stall, under the straw' },
  { id: 'courtyard', name: 'The Courtyard', x: 300, y: 540, w: 460, h: 220, kind: 'yard', floor: 'cobble', hide: 'in the well-house' },
  { id: 'lodge', name: "Porter's Lodge", x: 300, y: 760, w: 150, h: 100, hide: 'behind the door, which opens inwards' },
  { id: 'gatehouse', name: 'The Gatehouse', x: 450, y: 760, w: 160, h: 100 },
  { id: 'smithy', name: 'The Smithy', x: 610, y: 760, w: 150, h: 100, hide: 'behind the cold forge' },
  { id: 'belltower', name: 'The Bell Tower', x: 50, y: 320, w: 70, h: 70, round: true },
  { id: 'startower', name: 'The Star Tower', x: 1020, y: 310, w: 70, h: 70, round: true },
  { id: 'oldtower', name: 'The Old Tower', x: 50, y: 770, w: 70, h: 70, round: true },
  { id: 'dovecote', name: 'The Dovecote', x: 1020, y: 770, w: 70, h: 70, round: true },
  { id: 'cellars', name: 'The Cellars', x: 1080, y: 450, w: 170, h: 150, hide: 'behind the great tuns' },
  { id: 'lockup', name: 'The Lock-up', x: 1080, y: 600, w: 170, h: 100 },
  { id: 'rivergate', name: 'River Gate', x: 1250, y: 490, w: 90, h: 70 },
];

export const DOORS: Door[] = [
  { a: 'garret', b: 'landing' },
  { a: 'landing', b: 'drafting' },
  { a: 'landing', b: 'gallery' },
  { a: 'gallery', b: 'study' },
  { a: 'gallery', b: 'atlas' },
  { a: 'gallery', b: 'hall' },
  { a: 'hall', b: 'warden' },
  { a: 'hall', b: 'kitchens' },
  { a: 'hall', b: 'courtyard' },
  { a: 'kitchens', b: 'cellars' },
  { a: 'cellars', b: 'rivergate' },
  { a: 'drafting', b: 'instruments' },
  { a: 'study', b: 'belltower' },
  { a: 'atlas', b: 'startower' },
  { a: 'courtyard', b: 'chapel' },
  { a: 'courtyard', b: 'buttery' },
  { a: 'kitchens', b: 'buttery' },
  { a: 'courtyard', b: 'lodge' },
  { a: 'courtyard', b: 'gatehouse' },
  { a: 'courtyard', b: 'smithy' },
  { a: 'lodge', b: 'gatehouse' },
  { a: 'lodge', b: 'guardroom' },
  { a: 'guardroom', b: 'oldtower' },
  { a: 'smithy', b: 'stables' },
  { a: 'stables', b: 'dovecote' },
  { a: 'cellars', b: 'lockup' },
  { a: 'garret', b: 'leads', secret: 'window' },
  { a: 'leads', b: 'atlas', secret: 'skylight' },
  { a: 'study', b: 'warden', secret: 'press' },
  { a: 'drafting', b: 'cellars', secret: 'shaft', path: [[620, 230], [620, 268], [757, 300], [757, 450], [1020, 453], [1080, 470]] },
];

/** What can be known, as it is written in the margin of the map. */
export const KNOW: Record<string, string> = {
  window: 'The bar on the garret window lifts out. The leads are one step away.',
  skylight: 'The Atlas Room skylight opens from the roof, and there is a ladder under it.',
  press: "Behind the map-press in Maren's study a stair goes down to the Warden's office.",
  shaft: 'The plumb shaft in the Drafting Hall drops to the cellars. There are rungs.',
  doze: 'Bram the porter sleeps in his chair from the third bell to the fifth.',
  plate: 'Plate 61 has been cut out of the Great Atlas with a knife.',
  harrow: 'Maren was going to Low Harrow, to the ink-seller at the sign of the Heron.',
  struck: 'The Warden keeps a ledger of places struck from the charts. The newest is Quill Rock.',
  coast: 'Tobin was ordered to draw the west coast again and leave a rock off it.',
  chain: 'The river gate is not locked. Its chain lifts off the hook if you pull down first.',
  river: 'Maren left by the river gate. Her prints are a day old and still on the map.',
  verse: 'A line of a song the cook hums: "Nine stones out, and the tenth is under."',
};
export const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  bread: 'Half a loaf and a heel of cheese',
  line: "A surveyor's chain, sixty feet of it",
  key: 'The river gate key',
};

const DAWN = 36;
/** The Warden's round takes twelve ticks. The night begins with him in Maren's study. */
const WARDEN = ['study', 'gallery', 'landing', 'gallery', 'hall', 'warden', 'warden', 'hall', 'gallery', 'atlas', 'atlas', 'gallery'];
/** Bram is awake at the door, walks out to the yard and back, and sleeps from the third bell to the fifth. */
const BRAM = ['hall', 'hall', 'hall', 'courtyard', 'courtyard', 'hall'];
const HESPER = ['kitchens', 'kitchens', 'kitchens', 'cellars', 'cellars', 'kitchens', 'kitchens'];
/** The one with no name goes where nobody else can: through the roof, and through the wall. */
const NAMELESS = ['atlas', 'atlas', 'leads', 'leads', 'atlas', 'gallery', 'study', 'warden', 'study', 'gallery', 'atlas'];

export const WALKERS: Walker[] = [
  { id: 'warden', name: 'Corvin Hale, Warden', round: WARDEN },
  { id: 'bram', name: 'Bram Tully', round: BRAM },
  { id: 'hesper', name: 'Hesper Dunn', round: HESPER },
  { id: 'tobin', name: 'Tobin Reck', round: ['drafting'] },
  { id: 'nameless', name: null, round: NAMELESS },
];

/** The people and animals of the Hall who have no part in the night's business. */
export const ROAMERS: Roamer[] = [
  { id: 'pellam', name: 'Old Pellam', kind: 'stick', mood: 'potter', round: ['drafting', 'landing', 'gallery', 'landing'], hold: 4, note: 'Old Pellam is here, tapping along with his stick. He has been deaf for twenty years and all but blind for ten, and he walks the Hall every night of his life. He does not know you are there.' },
  { id: 'pip', name: 'Pip', kind: 'bare', mood: 'potter', round: ['kitchens', 'cellars'], hold: 5, note: 'Pip the boot-boy is here, barefoot, with an apple in each hand that he ought not to have. He looks at you. You look at him. Neither of you has seen the other.' },
  { id: 'smudge', name: 'Smudge', kind: 'cat', mood: 'prowl', round: ['kitchens', 'hall', 'gallery', 'study', 'gallery', 'atlas', 'gallery', 'hall'], hold: 3, note: 'Smudge, the kitchen cat, is here, and takes no notice of you whatever.' },
  { id: 'tally', name: 'Tally', kind: 'hound', mood: 'potter', round: ['courtyard'], hold: 1, note: 'Tally the yard dog lifts a head, knows you, and puts it down again.' },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['garret'], hold: 1 },
  { id: 'mouse2', name: null, kind: 'mouse', mood: 'scurry', round: ['cellars'], hold: 1 },
  { id: 'mouse3', name: null, kind: 'mouse', mood: 'scurry', round: ['cellars', 'kitchens'], hold: 6 },
  { id: 'mouse4', name: null, kind: 'mouse', mood: 'scurry', round: ['drafting'], hold: 1 },
  { id: 'bird1', name: null, kind: 'bird', mood: 'hop', round: ['leads'], hold: 1 },
  { id: 'bird2', name: null, kind: 'bird', mood: 'hop', round: ['leads'], hold: 1 },
  { id: 'burr', name: 'Burr', kind: 'hoof', mood: 'shuffle', round: ['stables'], hold: 1, note: 'Burr, the survey pony, blows down a long nose at you and goes back to the hay.' },
  { id: 'mouse5', name: null, kind: 'mouse', mood: 'scurry', round: ['buttery'], hold: 1 },
  { id: 'mouse6', name: null, kind: 'mouse', mood: 'scurry', round: ['chapel', 'courtyard'], hold: 7 },
  { id: 'bird3', name: null, kind: 'bird', mood: 'hop', round: ['dovecote'], hold: 1 },
  { id: 'bird4', name: null, kind: 'bird', mood: 'hop', round: ['dovecote'], hold: 1 },
  { id: 'duck', name: null, kind: 'duck', mood: 'hop', round: ['rivergate'], hold: 1 },
];
export const asleep = (tick: number) => tick >= 12 && tick < 24;
/** Where a walker is at a given tick. */
export function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') {
    // Tobin works till the third bell and a half, then goes up to bed. Once he is with you, he is where you are.
    if (s.flags.ally) return s.at;
    return tick < 15 ? 'drafting' : tick === 15 ? 'landing' : 'garret';
  }
  if (id === 'bram' && asleep(tick)) return 'hall';
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}

/** How the hour is told: by the bell, and how far past it. */
export function hour(tick: number): string {
  const bell = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][Math.min(5, Math.floor(tick / 6))];
  const past = tick % 6;
  return tick >= DAWN ? 'Dawn' : `${past === 0 ? 'The' : past < 3 ? 'Just past the' : past === 3 ? 'Half past the' : 'Going on from the'} ${bell} bell`;
}
export const dawn = (tick: number) => tick >= DAWN;
export const ticksLeft = (tick: number) => DAWN - tick;

/** What a carried thing is like when it is taken out and looked at again. */
export function read(id: string, s: State): { title: string; text: string[] } {
  const f = s.flags;
  switch (id) {
    case 'note':
      return {
        title: "Maren's note",
        text: [
          'Half a sheet of drafting paper, folded twice, in her quick hand.',
          `"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`,
          f.read ? 'On the back, smaller: "The nameless one will not hurt you. I am sorry I never told you about them."' : 'You have not turned it over.',
        ],
      };
    case 'map':
      return {
        title: "Maren's map",
        text: [
          'Parchment, soft as cloth along the folds, sealed with an M in red wax when it came to you. It is warm, as if it had been in a pocket, even when it has not.',
          'It shows who walks, and writes their names. It draws a room only once it has been carried into it. A room it merely knows is there, it draws as a ghost.',
          s.know.some((k) => ['window', 'skylight', 'press', 'shaft'].includes(k)) ? 'The secret ways you have found are on it in red, and they stay.' : 'There is no red on it yet.',
          f.nameless === undefined ? 'One pair of footprints on it has no name beside it.' : 'One pair of footprints on it has no name beside it. You have stood next to them.',
        ],
      };
    case 'bread':
      return { title: 'Bread and cheese', text: ['Half a loaf, still a little warm in the middle, and a heel of hard yellow cheese, in a cloth tied by the corners.', here(s, 'hesper') || has(s, 'doze') ? 'Hesper wrapped it for a journey without being asked to.' : 'Hesper will know exactly who took it.'] };
    case 'line':
      return {
        title: "A surveyor's chain",
        text: ['Sixty feet of light steel links, a brass ring at each end and a brass tag at every tenth link, for measuring ground. It would hold a good deal more than your weight.', s.at === 'leads' ? 'There is a chimney stack here to make it fast to.' : 'It wants something solid to be made fast to, and a drop worth the fright.'],
      };
    case 'key':
      return { title: 'The river gate key', text: ['Black iron, as long as your hand, with a brass tag stamped RIVER. It hung on the third hook in the Warden\'s office.', 'The empty hook is going to be the first thing he sees in the morning.'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

/** How the night begins. */
export const OPENING = (name: string): string[] => [
  `You wake because something is on your blanket. A square of folded parchment, and a note in Maren Oake's quick hand.`,
  `"${name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`,
  `You unfold it. Ink runs across the blank sheet like water finding its way: your garret, the landing, the Long Gallery, her study. In the garret, a pair of footprints, and beside them, in small neat letters, your own name.`,
  `And in her study, another pair, pacing. Corvin Hale, Warden.`,
];

/** What a room is like, and what can be done in it. */
export function look(s: State): string {
  const f = s.flags;
  switch (s.at) {
    case 'garret':
      return f.locked
        ? 'The garret. The key turned in the lock a while ago, from the outside. That leaves the window.'
        : 'The garret under the roof, six beds, five of them empty this week with the survey away in the north. Yours is still warm. The one small window looks out along the leads.';
    case 'landing':
      return 'The landing at the top of the stair. Everything in the Hall passes through here sooner or later, which is the trouble with it: there is nowhere to stand that is not in plain sight.';
    case 'drafting':
      return here(s, 'tobin') && !f.ally
        ? 'The Drafting Hall, long tables under green-shaded lamps. One lamp is lit. Tobin Reck is bent over a coast sheet with his tongue between his teeth, and he has not seen you yet.'
        : 'The Drafting Hall, long tables and plan chests, the smell of gum and lampblack. A coast sheet is pinned out half finished on the end table. Chains and rods hang on their hooks by the door.';
    case 'study':
      return "Maren's study, and somebody has been through it like a gale. Drawers out, rolls unrolled, her tide tables face down on the floor. Her travelling coat is gone from its peg. The big map-press against the far wall has not been touched.";
    case 'gallery':
      return 'The Long Gallery, a hundred paces of polished boards with the old county surveys hanging down one side and tall windows down the other. Moonlight comes in bars. A footstep here can be heard at both ends.';
    case 'atlas':
      return 'The Atlas Room. The Great Atlas lies open on its stand, as wide as a door, every sheet of the kingdom bound into it. Above the plan table there is a skylight, and through it, stars.';
    case 'warden':
      return here(s, 'warden')
        ? "The Warden's office. He is at his desk, writing, with his back half turned."
        : "The Warden's office. It is the tidiest room in the Hall. One ledger on the desk, squared to the edge. A row of keys on hooks, each with a brass tag.";
    case 'hall':
      return here(s, 'bram')
        ? asleep(s.tick)
          ? 'The Great Hall. Bram Tully is in his porter\'s chair by the great door with his chin on his chest, snoring like a saw. The door itself is barred with a beam it takes two to lift.'
          : 'The Great Hall. Bram Tully is at the great door with his lantern, wide awake.'
        : "The Great Hall, with the kingdom laid out in coloured stone across the floor. The porter's chair is empty. The great door is barred with a beam it takes two to lift.";
    case 'kitchens':
      return here(s, 'hesper')
        ? 'The kitchens, warm as a bed. Hesper Dunn is setting tomorrow\'s dough, humming, up to her elbows in it. She looks round, and does not look surprised.'
        : 'The kitchens, warm as a bed, the fire banked for the night. Tomorrow\'s dough is rising under a cloth. Nobody about.';
    case 'courtyard':
      return 'The courtyard, open to the sky and cold. The well-house in the middle, the gatehouse dark. You look at the map out of habit, and stop.';
    case 'cellars':
      return 'The cellars. Tuns of ale, racks of last year\'s apples, and a breath of river from the far end, where a passage runs down to a small iron gate.';
    case 'rivergate':
      return 'The river gate. Black water going by a yard beyond the bars, and a skiff knocking against the steps. A chain is wound through the gate and over a hook.';
    case 'instruments':
      return 'The Instrument Room. Brass in glass cases, every piece asleep on green baize: theodolites, levels, a circumferentor as big as a cartwheel. It smells of oil and cold metal.';
    case 'belltower':
      return 'The Bell Tower. A stone stair winds up round a clock with no face, only a train of wheels and six bells of six sizes. This is what tells the Hall the hour. It ticks like something thinking.';
    case 'startower':
      return 'The Star Tower, where the Hall fixes its latitude. The roof is a shutter, open to the sky, and a long brass glass on a pivot points out through it, westward, over the sea.';
    case 'chapel':
      return 'The chapel, older than the Hall. The walls are set with small stone tablets, one for each chartmaker who has died in the work, and a lamp that is never let go out.';
    case 'guardroom':
      return 'The old guardroom. Nobody has guarded anything from here in a hundred years. It is where the ranging poles live now, a thicket of red and white, and the flags for the long sights.';
    case 'oldtower':
      return 'The Old Tower, which is the oldest part of the Hall and the coldest. Arrow slits. A floor of bare rock. Somebody keeps a chair here, and a blanket, and has done for years.';
    case 'buttery':
      return 'The buttery. Cider in the barrel, cheeses on the slate, and a hatch through to the kitchens that Hesper can see through from where she stands.';
    case 'stables':
      return 'The stables, warm with breath. Nine stalls, eight of them empty with the survey away. Harness on pegs, and pack-saddles made to carry a plane table.';
    case 'dovecote':
      return 'The dovecote. A round wall of nesting holes, floor to roof, and the soft noise of a great many birds asleep. This is how word comes to the Hall, and goes out of it.';
    case 'lodge':
      return "The porter's lodge. Bram's other chair, Bram's kettle, a slate with the names of everyone gone out on survey and the day they are due back. Maren's name is not on it.";
    case 'gatehouse':
      return 'The gatehouse. The passage runs out under the wall to the drawbridge, and the portcullis is down across it, as it is every night. Through the bars: the moat, the road, the dark.';
    case 'smithy':
      return 'The smithy. The forge is banked and grey. On the bench, a row of new surveying chains, every link the same, waiting to be tested against the standard.';
    case 'lockup':
      return 'The lock-up. One cell, one bench, a door of iron bars standing open. It has not held anyone in your time. There is a ring of keys on a nail, and none of them fits anything you know of.';
    case 'leads':
      return 'The leads: the flat walk behind the parapet, the whole length of the roof. The river is a long way down on one side. On the other, the skylights of the rooms below, like lit and unlit windows in a street.';
    default:
      return '';
  }
}

export function acts(s: State): Act[] {
  const f = s.flags;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string) => {
    if (cond) out.push({ say, go });
  };
  switch (s.at) {
    case 'garret':
      add(!has(s, 'window'), 'Try the window', (st) => {
        learn(st, 'window');
        return 'The window is barred, as it has been since before you came. But the middle bar turns in your hand, and then lifts clean out of its socket. Somebody has done this many times. The leads are one long step across.';
      });
      add(!f.read, "Read Maren's note again", (st) => {
        st.flags.read = 1;
        return '"It shows who walks. It does not show why." You turn it over. On the back, smaller: "The nameless one will not hurt you. I am sorry I never told you about them."';
      });
      break;
    case 'drafting':
      if (here(s, 'tobin') && !f.ally) {
        add(!has(s, 'coast'), 'Ask what he is drawing at this hour', (st) => {
          learn(st, 'coast');
          return `He jumps, and blots it, and swears. "Warden's orders. The whole west sheet again by morning, and I am to leave off the rock at the mouth of the bay. Copyist's error, he says." He jabs his pen at the plan chest. "It is on every sheet in there for two hundred years. Some error."`;
        });
        add(!f.lied, 'Tell him Maren is gone, and show him the map', (st) => {
          st.flags.ally = 1;
          learn(st, 'chain');
          return `You put it on the table between you. He looks for a long time at the two small pairs of footprints side by side, and the two names. "That is me," he says. "That is me, standing here." Then, quietly: "The river gate. It is not locked, it only looks it. Pull the chain down first and it comes off the hook. I have a skiff." He takes his coat. Tobin is with you now.`;
        });
        add(!f.lied, 'Say you could not sleep', (st) => {
          st.flags.lied = 1;
          return 'He looks at you, and at your boots, which you have on, and at the bulge in your jacket. "No," he says. "I don\'t suppose you could." He goes back to his sheet. You have the feeling that the Warden will hear about this at breakfast.';
        });
      } else {
        add(!has(s, 'coast'), 'Look at the sheet on the end table', (st) => {
          learn(st, 'coast');
          return 'The west coast, in Tobin\'s careful line. Pinned beside it is the old sheet he is copying from, and a slip in the Warden\'s hand: "Omit the rock at the bay mouth. Copyist\'s error." On the old sheet the rock is there, with a tiny lighthouse on it, and a name scratched out so hard the paper is torn.';
        });
        add(!holds(s, 'line'), "Take a surveyor's chain from the hooks", (st) => {
          take(st, 'line');
          return 'Sixty feet of light steel links with a ring at each end. It goes over your shoulder and under your jacket, and clinks once, and is quiet.';
        });
        add(!has(s, 'shaft'), 'Look round the far end of the room', (st) => {
          learn(st, 'shaft');
          return 'In the corner, under a trapdoor every apprentice has been told never to lift, is the plumb shaft: a square well going straight down through the whole Hall, for testing the long lines. There are iron rungs. At the bottom, a long way off, a smell of apples.';
        });
      }
      break;
    case 'study':
      add(!has(s, 'harrow'), 'Search the desk', (st) => {
        learn(st, 'harrow');
        return 'Whoever searched it was looking for something large. They left the blotter. Under it, half a sheet in her hand, the rest torn away: "…Low Harrow by the evening tide. The ink-seller at the sign of the Heron will know which boat. Burn this." She did not have time to burn it.';
      });
      add(!has(s, 'press'), 'Look at the map-press', (st) => {
        learn(st, 'press');
        return 'It is the size of a wardrobe and ought to weigh as much as a horse. There is a draught along the floor from under it. You put your shoulder to one end, and it swings out as if it were on a hinge, which it is. Behind it, a narrow stair going down.';
      });
      break;
    case 'atlas':
      add(!has(s, 'plate'), 'Look at the Great Atlas', (st) => {
        learn(st, 'plate');
        return 'It is open at the west coast. Plate 60, and facing it, plate 62. Between them, down in the gutter of the binding, a stub of vellum no wider than your finger, cut so clean it shines. You turn to the index. Plate 61 has a line through it, and the line is fresh.';
      });
      add(!has(s, 'skylight'), 'Look up at the skylight', (st) => {
        learn(st, 'skylight');
        return 'There is a ladder on the wall for reaching the top shelves, and it reaches the skylight too. The catch is on the inside, and it has been oiled.';
      });
      break;
    case 'warden':
      add(!has(s, 'struck'), 'Open the ledger', (st) => {
        learn(st, 'struck');
        return 'A column of place names in his upright hand, and against each a date and one word: Struck. Hallam Cross. The Vane. Saint Orrin\'s Stair. Forty or more, going back years. You have heard of none of them. The last entry is three days old and the ink still has its shine: Quill Rock.';
      });
      add(!holds(s, 'key'), 'Take the key tagged RIVER', (st) => {
        take(st, 'key');
        return 'It comes off its hook without a sound. The empty hook is going to be the first thing he sees in the morning.';
      });
      break;
    case 'kitchens':
      if (here(s, 'hesper')) {
        add(!holds(s, 'bread'), 'Ask if there is anything to eat', (st) => {
          take(st, 'bread');
          learn(st, 'doze');
          learn(st, 'verse');
          return `"There's always something." She wraps half a loaf and a heel of cheese in a cloth without asking why you want it wrapped. "If you are going by the Hall, mind Bram. He is sharp till the third bell and after the fifth. In between you could drive a cart past him." She goes back to her dough, humming. You catch one line of it: nine stones out, and the tenth is under.`;
        });
        add(!f.asked, 'Ask if she has seen Maren', (st) => {
          st.flags.asked = 1;
          return `Her hands stop. "At supper. She took bread for a journey and asked me the state of the tide at Low Harrow, as if a cook would know." She looks at you properly. "I told her it turns at the sixth bell. If I were going after somebody, I would want to be on the water before then."`;
        });
      } else {
        add(!holds(s, 'bread'), 'Take some bread from the pantry', (st) => {
          take(st, 'bread');
          return 'Half a loaf and a heel of cheese. Hesper will know exactly who took it, and will say nothing.';
        });
      }
      break;
    case 'belltower':
      add(!f.clock, 'Watch the clock work', (st) => {
        st.flags.clock = 1;
        return 'A weight the size of a churn creeps down its chain. A wheel with six pegs in it turns too slowly to see. When the next peg comes round, a hammer will lift, and the Hall will have one bell less until morning. You count the pegs that are left.';
      });
      break;
    case 'startower':
      add(!f.glass, 'Look through the great glass', (st) => {
        st.flags.glass = 1;
        return 'It is already pointed at something. You put your eye to it. Black sea, a long way out, and on it one small steady light, where every chart you have ever copied shows nothing at all.';
      });
      break;
    case 'chapel':
      add(!f.tablets, 'Read the tablets', (st) => {
        st.flags.tablets = 1;
        return 'Names, and what each was drawing when they died: the Northern Fens, the Salt Road, the Reach. Low down in a corner one tablet has been chiselled flat, lately. The stone dust is still on the floor beneath it.';
      });
      break;
    case 'oldtower':
      add(!f.chair, 'Look at the chair', (st) => {
        st.flags.chair = 1;
        return 'The blanket is folded. The seat is worn. Nobody is sitting in it, and you look at the map to be sure of that, and the map is not sure at all.';
      });
      break;
    case 'gatehouse':
      add(!f.windlass, 'Try the portcullis windlass', (st) => {
        st.flags.windlass = 1;
        return 'It is chained and the chain is locked, and when you lean on the handle the whole iron grid groans once, like a ship. You let go very carefully. Not this way.';
      });
      break;
    case 'dovecote':
      add(!f.doves, 'Look at the message slate', (st) => {
        st.flags.doves = 1;
        return 'Birds out, birds in, and where to. Yesterday, in the Warden\'s hand: one bird to Low Harrow, at dusk. That is after Maren left. Somebody there has been told to expect her.';
      });
      break;
    case 'courtyard':
      add(!has(s, 'river'), 'Look at what the map is showing', (st) => {
        learn(st, 'river');
        return "Prints you have not seen before, pale as a watermark: old ones. They cross the yard from the hall door to the kitchen door, and the name beside them is hers. Maren Oake, a day gone. She did not leave by the great gate. She went down through the kitchens, to the river.";
      });
      break;
    case 'rivergate':
      add(has(s, 'chain') || holds(s, 'key'), s.flags.ally ? 'Go out by the river gate, with Tobin' : 'Go out by the river gate', (st) => {
        st.flags.out = st.flags.ally ? 1 : 2;
        return '';
      });
      add(!has(s, 'chain') && !holds(s, 'key'), 'Try the chain', () => 'You haul on it. It bites tighter on its hook, and rattles, and the sound goes up the passage behind you like a dropped tray. It is locked, or it is as good as locked.');
      break;
    case 'leads':
      add(holds(s, 'line') && !s.flags.ally, 'Make the chain fast and go down the wall', (st) => {
        st.flags.out = 3;
        return '';
      });
      add(holds(s, 'line') && s.flags.ally, 'Look over the parapet with Tobin', () => '"No," says Tobin, looking down. "Not for the Warden and not for you. The river gate. I told you."');
      add(!holds(s, 'line'), 'Look over the parapet', () => 'Forty feet of sheer wall to the river path, and no ivy. With a rope it would be a short, frightening minute. Without one it is not worth thinking about.');
      break;
    default:
      break;
  }
  return out;
}

/** What is said when the Warden finds you. The first time he sends you to bed. The second, he locks the door. */
export function caught(s: State): string {
  s.flags.caught = (s.flags.caught ?? 0) + 1;
  const inOffice = s.at === 'warden';
  s.at = 'garret';
  s.hidden = false;
  s.tick += 2;
  if (s.flags.caught > 1 || inOffice) {
    s.flags.locked = 1;
    s.flags.knows = 1;
    learn(s, 'window');
    return `"${s.name}." He does not raise his voice. He never does. He holds out his hand, and waits, and when you give him nothing he looks at you for a while as if you were a sheet with an error in it that he cannot yet find. "She gave you something. I shall know what by morning." He walks you up to the garret himself, and this time you hear the key turn. When his steps have gone you try the door anyway. Then you try the window, and the middle bar lifts out in your hand.`;
  }
  return `"${s.name}." The Warden, at your shoulder, as if he had been drawn there. "Apprentices are abed at this hour." He does not ask what you are doing. He takes your elbow, not roughly, and walks you all the way back up to the garret, and stands in the door until you are under the blanket. The map is flat against your ribs the whole time.`;
}

/** What Bram says when he finds you in the Hall and is awake. */
export function turnedBack(s: State): string {
  s.at = 'landing';
  s.tick += 1;
  return `Bram lifts his lantern. "Now then, ${s.name}. Whatever it is, it will keep till morning." He is not unkind about it, and he is not going to move. He watches you all the way back up the stair.`;
}

/** Meeting the one with no name. */
export function nameless(s: State): Meeting {
  return {
    text: 'There is nobody in the room. You look at the map, and there are two pairs of footprints in it: yours, with your name, and beside them, an arm\'s length away, another pair with nothing written at all. The air by your left hand is a little colder than it should be.',
    acts: [
      {
        say: 'Stand still, and say your own name',
        go(st) {
          st.flags.nameless = 2;
          const next = ['press', 'skylight', 'window', 'shaft'].find((k) => !st.know.includes(k));
          if (next) st.know.push(next);
          return `"${st.name}," you say, to nobody. On the map the nameless prints turn to face yours. Then, slowly, a line of them walks out across the sheet, through a wall, where there is no door. ${next ? `You look at where they went. ${KNOW[next]}` : 'They stop at a door you already know, and wait, and fade.'}`;
        },
      },
      {
        say: 'Stay quite still and say nothing',
        go(st) {
          st.flags.nameless = 1;
          return 'You do not breathe. The prints stand beside yours for as long as it takes to count twenty. Then they walk on, unhurried, and you find you are not as frightened as you expected to be.';
        },
      },
      {
        say: 'Back away',
        go(st) {
          st.flags.nameless = -1;
          return 'You go backwards until your shoulders find the wall. The prints do not follow. They stand where they were, and if footprints can look like anything, these look like somebody who is used to it.';
        },
      },
    ],
  };
}

/** How the chapter ends, by each of the four ways out of the Hall. */
export function ending(s: State): { title: string; text: string[] } {
  const knows = has(s, 'harrow');
  const where = knows ? 'Low Harrow, and the sign of the Heron' : 'downriver, because that is the way the water goes, and you do not know what else to do';
  if (dawn(s.tick) && !s.flags.out)
    return {
      title: 'The sixth bell',
      text: [
        'The bell goes while you are still inside. Doors open all down the Hall. There is nowhere to be that is not somewhere you should not be.',
        `The Warden finds you himself. He looks tired, and he looks as if he has decided something. "${s.name}. I have a letter for the ink-seller at Low Harrow, and nobody else to carry it. You will go by the morning boat." He puts it in your hand. It is sealed, and it is very thin, as if there were nothing in it at all.`,
        'You are out of the Hall with the map against your ribs. You are also, you are fairly sure, being sent where he wants you to go.',
      ],
    };
  if (s.flags.out === 3)
    return {
      title: 'Over the wall',
      text: [
        'You loop the chain round a chimney stack, and test it, and test it again, and go over the parapet backwards with your eyes shut.',
        'It is a short, frightening minute. Then there is grass under your boots and the river beside you, and the Hall above, with one lit window in it, in the Warden\'s office.',
        `You leave the chain hanging. Somebody will find it by breakfast. By then you mean to be at ${where}.`,
      ],
    };
  return {
    title: s.flags.ally ? 'Two in a skiff' : 'By the river gate',
    text: [
      has(s, 'chain') ? 'You pull the chain down, and it drops off its hook as meekly as a coat off a peg.' : 'The key turns as if it had been waiting to.',
      s.flags.ally
        ? `Tobin takes the oars without being asked, which is as well, because you have never rowed anything. "I am not doing this for her," he says, three strokes out. "I want to know why I was told to draw a lie." The Hall goes away behind you, black against the stars.`
        : 'You untie the skiff and push off with your foot and nearly lose the oars. The current does the rest. The Hall goes away behind you, black against the stars.',
      `You unfold the map on your knees. It has drawn the river as far as the first bend, and no further. Beyond that the sheet is blank, all the way to ${where}.`,
    ],
  };
}

/** What is carried out of the Hall into the next chapter, in words. */
export function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.ally ? 'Tobin Reck is with you.' : f.lied ? 'You are alone, and Tobin knows you were up to something.' : 'You are alone.',
    f.knows || (dawn(s.tick) && !f.out) ? 'The Warden knows she gave you something.' : f.lied ? 'The Warden will hear of it by breakfast.' : holds(s, 'key') ? 'The Warden does not know yet. He will miss his key.' : 'The Warden does not know.',
    has(s, 'harrow') ? 'You know where Maren was going.' : 'You do not know where Maren was going.',
    has(s, 'struck') ? 'You have seen the ledger, and the name Quill Rock.' : has(s, 'plate') || has(s, 'coast') ? 'You know a place has been taken off the charts, but not its name.' : 'You do not know what was taken off the charts.',
    has(s, 'verse') ? 'You have one line of a song.' : 'You have none of the song.',
    f.nameless === 2 ? 'The nameless one knows your name.' : f.nameless === 1 ? 'You stood beside the nameless one, and were not afraid.' : f.nameless === -1 ? 'You backed away from the nameless one.' : 'You never met the nameless one.',
  ];
}

// ---- The sheet ----

/** The curtain wall: the bounds of the ground floor. */
const HULL = { x0: 120, y0: 300, x1: 1020, y1: 860 };
/** A little of what stands in each room, in thin line, as on any careful plan. Measured from the room's own corner. */
const FURNISH: Record<string, string> = {
  garret: row(3, (i) => `<rect x="${14 + i * 54}" y="92" width="40" height="20" rx="2"/><rect x="${14 + i * 54}" y="118" width="40" height="20" rx="2"/><path d="M${22 + i * 54} 92v20M${22 + i * 54} 118v20"/>`),
  landing: '<path d="M14 96h112M14 104h112M14 112h112M14 120h112M14 128h112M14 136h112"/><path d="M70 96v44" stroke-dasharray="3 3"/>',
  drafting: '<rect x="16" y="86" width="74" height="26"/><rect x="100" y="86" width="74" height="26"/><rect x="16" y="120" width="158" height="16"/><path d="M26 86v26M80 86v26M110 86v26M164 86v26"/><rect x="160" y="34" width="16" height="16"/><path d="M160 34l16 16M176 34l-16 16"/>',
  instruments: '<rect x="12" y="40" width="26" height="96"/><path d="M12 64h26M12 88h26M12 112h26"/><circle cx="88" cy="104" r="22"/><circle cx="88" cy="104" r="3"/><path d="M68 104h40M88 84v40"/>',
  study: '<rect x="18" y="84" width="74" height="34"/><circle cx="55" cy="130" r="8"/><rect x="120" y="82" width="50" height="58"/><path d="M120 101h50M120 120h50"/>',
  gallery: row(7, (i) => `<rect x="${22 + i * 62}" y="5" width="36" height="5"/>`),
  hall: '<rect x="90" y="52" width="280" height="30"/><path d="M100 46h260M100 88h260" stroke-dasharray="14 6"/><rect x="170" y="150" width="120" height="16"/><path d="M186 150q8-14 16 0M214 150q8-14 16 0M242 150q8-14 16 0"/><rect x="10" y="60" width="12" height="46"/><circle cx="16" cy="118" r="7"/>',
  atlas: '<rect x="70" y="72" width="120" height="56"/><path d="M130 72v56"/><circle cx="216" cy="48" r="14"/><path d="M206 38l20 20M226 38l-20 20"/><rect x="12" y="112" width="30" height="30"/>',
  warden: '<rect x="24" y="70" width="80" height="32"/><circle cx="64" cy="56" r="8"/><path d="M130 40v40M138 40v40M146 40v40M154 40v40M162 40v40"/><rect x="24" y="116" width="40" height="22"/>',
  chapel: row(4, (i) => `<rect x="${18 + i * 26}" y="52" width="18" height="60"/>`) + '<rect x="134" y="60" width="26" height="44"/><path d="M147 68v28M140 78h14"/>',
  guardroom: row(9, (i) => `<path d="M${22 + i * 16} 44v70"/>`) + '<path d="M16 120h150"/><rect x="24" y="96" width="50" height="22"/>',
  kitchens: '<rect x="176" y="10" width="70" height="30"/><path d="M186 10q6-14 14 0t14 0t14 0"/><rect x="60" y="90" width="120" height="36"/><circle cx="226" cy="130" r="12"/><rect x="12" y="130" width="34" height="28"/><path d="M12 144h34"/>',
  buttery: row(4, (i) => `<circle cx="${40 + i * 44}" cy="78" r="16"/><path d="M${24 + i * 44} 78h32"/>`) + '<rect x="208" y="40" width="40" height="56"/><path d="M208 59h40M208 78h40"/>',
  stables: row(5, (i) => `<path d="M${18 + i * 46} 122V62h38"/>`) + '<path d="M248 62v60M14 122h236"/><rect x="24" y="100" width="24" height="12"/>',
  courtyard: '<circle cx="230" cy="112" r="24"/><circle cx="230" cy="112" r="14"/><path d="M206 112h-10M254 112h10M230 88v-10M230 136v10"/><rect x="40" y="150" width="60" height="34"/><path d="M40 167h60M70 150v34"/><path d="M380 40q14-22 28 0q14 22 28 0" /><circle cx="408" cy="60" r="22" stroke-dasharray="3 4"/>',
  lodge: '<rect x="14" y="42" width="34" height="34"/><circle cx="70" cy="60" r="9"/><rect x="100" y="38" width="36" height="14"/><path d="M104 38v14M112 38v14M120 38v14M128 38v14"/>',
  gatehouse: '<path d="M50 12v80M110 12v80" stroke-width="3"/><path d="M56 30h48M56 50h48M56 70h48" stroke-dasharray="2 4"/><circle cx="24" cy="60" r="12"/><path d="M12 60h24M24 48v24"/><circle cx="136" cy="60" r="12"/><path d="M124 60h24M136 48v24"/>',
  smithy: '<rect x="92" y="34" width="44" height="34"/><path d="M100 34q6-14 14 0t14 0"/><path d="M40 60h30l-6 12h-18z"/><circle cx="34" cy="84" r="8"/>',
  belltower: '<circle cx="35" cy="35" r="14"/><circle cx="35" cy="35" r="5"/><path d="M35 21v-6M35 49v6M21 35h-6M49 35h6M25 25l-4-4M45 45l4 4M45 25l4-4M25 45l-4 4"/>',
  startower: '<path d="M35 35L58 18" stroke-width="3"/><circle cx="35" cy="35" r="6"/><path d="M20 50a22 22 0 0 1 0-30" stroke-dasharray="2 3"/>',
  oldtower: '<rect x="27" y="30" width="16" height="14"/><path d="M27 30v-8h16v8"/><path d="M6 35h8M56 35h8M35 6v8"/>',
  dovecote: row(8, (i) => `<circle cx="${35 + Math.cos((i / 8) * 6.283) * 22}" cy="${35 + Math.sin((i / 8) * 6.283) * 22}" r="3.4"/>`) + '<circle cx="35" cy="35" r="4"/>',
  cellars: row(3, (i) => `<circle cx="${34 + i * 50}" cy="118" r="17"/><path d="M${17 + i * 50} 118h34"/>`) + '<path d="M14 60h60M14 68h60M14 76h60"/>',
  lockup: '<path d="M90 10v80" stroke-width="2"/>' + row(8, (i) => `<path d="M${98 + i * 8} 12v76" stroke-dasharray="2 3"/>`) + '<rect x="16" y="60" width="50" height="14"/>',
  rivergate: '<path d="M70 12v46M76 12v46M82 12v46"/><path d="M12 52h40" stroke-dasharray="4 3"/>',
  leads: row(6, (i) => `<rect x="${90 + i * 140}" y="8" width="20" height="13"/>`),
};
/** The turrets on the four corners of the curtain wall, each drawn with the room in that corner. */
const TURRETS: [string, number, number][] = [['study', HULL.x0, HULL.y0], ['atlas', HULL.x1, HULL.y0], ['guardroom', HULL.x0, HULL.y1], ['stables', HULL.x1, HULL.y1]];

/** The outer face of a room that stands against the curtain wall: thick masonry, and a buttress every so often. */
function curtain(p: Place): string {
  if (p.round || p.x < HULL.x0 || p.x + p.w > HULL.x1 || p.y < HULL.y0 || p.y + p.h > HULL.y1) return '';
  let out = '';
  const face = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    out += `<path d="M${x0 + nx * 5} ${y0 + ny * 5}L${x1 + nx * 5} ${y1 + ny * 5}" stroke="url(#stone)" stroke-width="17" stroke-linecap="square"/>`;
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 45; d < len - 20; d += 90) {
      const [bx, by] = [x0 + ((x1 - x0) * d) / len + nx * 18, y0 + ((y1 - y0) * d) / len + ny * 18];
      out += `<rect x="${bx - 6}" y="${by - 6}" width="12" height="12" fill="#4a3522" stroke="#1f140b" stroke-width="1"/>`;
    }
  };
  if (p.y === HULL.y0) face(p.x, p.y, p.x + p.w, p.y, 0, -1);
  if (p.y + p.h === HULL.y1) face(p.x, p.y + p.h, p.x + p.w, p.y + p.h, 0, 1);
  if (p.x === HULL.x0) face(p.x, p.y, p.x, p.y + p.h, -1, 0);
  if (p.x + p.w === HULL.x1) face(p.x + p.w, p.y, p.x + p.w, p.y + p.h, 1, 0);
  return out;
}
/** What lies outside the gate: the two drum towers, the bridge, the moat. Drawn when the gatehouse is. */
function gate(): string {
  let moat = '';
  for (let x = 96; x < 1040; x += 44) if (x < 470 || x > 590) moat += `<path d="M${x} ${912 + ((x / 44) % 2) * 9}q7-9 14 0t14 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.55"/><path d="M${x + 16} ${944 - ((x / 44) % 2) * 7}q7-9 14 0t14 0" fill="none" stroke="#4d6a78" stroke-width="1.2" opacity="0.4"/>`;
  return `<g class="things fresh-gate"><path d="M450 868a28 28 0 0 0 56 0zM554 868a28 28 0 0 0 56 0z" fill="${FLOOR}" stroke="url(#stone)" stroke-width="9"/>
    <rect x="506" y="852" width="48" height="24" fill="${FLOOR}"/><path d="M508 864h44" stroke="${INK}" stroke-width="3" stroke-dasharray="3 5"/>
    <rect x="506" y="896" width="48" height="70" fill="#d8c08c" stroke="${INK}" stroke-width="1.4"/><path d="M506 908h48M506 920h48M506 932h48M506 944h48M506 956h48" stroke="${INK}" stroke-width="0.7"/>
    <path d="M500 896L506 868M560 896L554 868" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>${moat}
    <text x="250" y="936" font-size="12" font-style="italic" fill="${INK}" opacity="0.6" stroke="none">the moat</text></g>`;
}


const TURRET = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="27" fill="${FLOOR}" stroke="url(#stone)" stroke-width="10"/><path d="M${x - 10} ${y}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M${x} ${y - 10}v20M${x - 10} ${y}h20" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>`;

function bearing(id: string, s: State): Bearing {
  const at = s.where[id];
  // The Warden does not hurry. Nobody in the Hall does, at night, but he least of all.
  if (id === 'warden') return { kind: 'boot', mood: at === 'warden' ? 'shuffle' : 'pace', pace: 0.3 };
  if (id === 'bram') return asleep(s.tick) ? { kind: 'big', mood: 'still', pace: 0.6, tag: 'asleep' } : { kind: 'big', mood: 'pace', pace: 0.6 };
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6 };
  if (id === 'nameless') return { kind: 'boot', mood: 'potter', pace: 0.4 };
  return { kind: 'boot', mood: 'potter', pace: 0.6 };
}

export const HALL: Chapter = {
  id: 'hall',
  n: 1,
  name: 'The Hall',
  heading: 'The night she went',
  goal: 'You have until dawn: six bells. Find out where she went, and get out of the Hall.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['garret', 'landing', 'gallery', 'study'],
  start: () => ({ at: 'garret', tick: 0, carry: ['map', 'note'], know: [] }),
  length: DAWN,
  hour,
  warn: (left) => `The sky is going grey. ${left} ${left === 1 ? 'step' : 'steps'} to dawn.`,
  opening: (name) => OPENING(name),
  whereIs,
  bearing,
  look,
  acts,
  after(s, step) {
    const warden = s.where.warden;
    const crossed = step.to && s.was.warden === step.to && warden === step.from;
    if ((warden === s.at || crossed) && !s.hidden) return { said: caught(s) };
    if (s.at === 'hall' && s.where.bram === 'hall' && !asleep(s.tick) && !s.hidden) return { said: turnedBack(s) };
    if (s.hidden && warden === s.at) return { said: `The Warden comes in. You are ${PLACES.find((p) => p.id === s.at)!.hide}, and you do not breathe. He stands a moment. He goes out again.` };
    if (s.where.nameless === s.at && s.flags.nameless === undefined && !s.hidden) return { meeting: nameless(s) };
  },
  // Once the garret is locked, the only way out of it is the window.
  barred: (d: Door, s) => !!s.flags.locked && !d.secret && (d.a === 'garret' || d.b === 'garret'),
  over: (s) => !!s.flags.out || dawn(s.tick),
  ending(s) {
    const id = dawn(s.tick) && !s.flags.out ? 'dawn' : s.flags.out === 3 ? 'wall' : s.flags.ally ? 'skiff' : 'gate';
    return { id, ...ending(s) };
  },
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    const late = dawn(s.tick) && !f.out;
    return {
      // How you left: 0 sent by the Warden at dawn, 1 in the skiff with Tobin, 2 alone by the river gate, 3 over the wall.
      how: late ? 0 : f.out === 3 ? 3 : f.ally ? 1 : 2,
      ally: f.ally ? 1 : 0,
      harrow: has(s, 'harrow') ? 1 : 0,
      verse: has(s, 'verse') ? 1 : 0,
      struck: has(s, 'struck') ? 1 : 0,
      knows: f.knows || late ? 1 : 0,
      nameless: f.nameless ?? 0,
      bread: holds(s, 'bread') ? 1 : 0,
      back: f.read ? 1 : 0,
    };
  },
  assumed: { how: 2, ally: 0, harrow: 1, verse: 0, struck: 0, knows: 0, nameless: 0, bread: 0, back: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    furnish: FURNISH,
    ornaments: () =>
      rose(1240, 180, 42) +
      waves(1330, 300, 1380, 840) +
      plate(1056, 900, "The Chartmakers' Hall", 'a castle once, and its three floors, by night') +
      `<text x="1386" y="640" font-size="13" font-style="italic" transform="rotate(90 1386 640)" opacity="0.7" fill="${INK}">the River Harrow</text>`,
    outer: curtain,
    extra: (firm) => TURRETS.filter(([id]) => firm(id)).map(([, x, y]) => TURRET(x, y)).join('') + (firm('gatehouse') ? gate() : ''),
    labels: '<text x="1036" y="62">THE LEADS AND UPPER FLOOR</text><text x="1104" y="288">THE GROUND FLOOR</text><text x="1082" y="724">THE CELLARS, BELOW</text>',
  },
};

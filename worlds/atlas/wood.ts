import { INK, plate, rose, row, woodland } from './draw';
import { has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter six: the Wandering Wood.
 *
 * A wood whose paths are not where they were. Every five steps it moves, and
 * a way that was open is trees. A few paths, marked with white stones, keep
 * still. The map can make others keep still too: what it has drawn firmly
 * stays drawn, three times and no more. The Warden's surveyors are cutting a
 * straight ride through the middle, which is the quick way across and the
 * end of the wood. The business of the chapter is to come out at the west
 * gate before dark, and to find the cold fire where Maren slept.
 */

/** A clearing: where it is, and how far across. */
const glade = (id: string, name: string, cx: number, cy: number, r: number, hide?: string): Place => ({ id, name, x: cx - r, y: cy - r, w: r * 2, h: r * 2, round: true, kind: 'glade', floor: 'grass', hide });

const PLACES: Place[] = [
  glade('eastgate', 'The East Stile', 1490, 620, 50),
  glade('beech', 'Beech Hanger', 1290, 440, 62, 'up a beech, in the first fork'),
  glade('ford', 'The Ford', 1300, 810, 56),
  glade('charcoal', "The Burners' Hearth", 1090, 290, 62),
  glade('ring', 'The Stone Ring', 1070, 620, 70, 'flat behind the fallen stone'),
  glade('hollow', 'Fox Hollow', 1100, 980, 56, 'in the bracken, at the mouth of the earth'),
  glade('oak', 'The King Oak', 860, 430, 66, 'inside the oak, which is hollow to the height of a man'),
  glade('mere', 'Black Mere', 840, 830, 70),
  glade('camp', 'A Cold Fire', 640, 630, 54),
  glade('yews', 'The Yews', 630, 280, 56, 'under the lowest yew, where it is dark at noon'),
  glade('bog', 'Cotton Bog', 610, 1030, 56),
  glade('birch', 'Birch Clearing', 410, 450, 60),
  glade('well', 'The Wishing Spring', 390, 850, 56),
  glade('westgate', 'The West Gate', 140, 380, 50),
  { id: 'hut', name: "The Woodward's Hut", x: 180, y: 590, w: 120, h: 90, kind: 'house' },
  { id: 'rideE', name: 'The Ride, east', x: 780, y: 110, w: 380, h: 50, kind: 'yard', hide: 'in the bracken at the edge of the cut' },
  { id: 'rideW', name: 'The Ride, west', x: 300, y: 110, w: 480, h: 50, kind: 'yard', hide: 'behind a stack of felled poles' },
];

const at = (id: string) => PLACES.find((p) => p.id === id)!;
/** A path through the trees from the edge of one clearing to the edge of the next. */
function link(a: string, b: string): number[][] {
  const [p, q] = [at(a), at(b)];
  const [ax, ay, bx, by] = [p.x + p.w / 2, p.y + p.h / 2, q.x + q.w / 2, q.y + q.h / 2];
  const d = Math.hypot(bx - ax, by - ay);
  const [ra, rb] = [p.round ? p.w / 2 : Math.min(p.w, p.h) / 2, q.round ? q.w / 2 : Math.min(q.w, q.h) / 2];
  return [
    [Math.round(ax + ((bx - ax) / d) * ra), Math.round(ay + ((by - ay) / d) * ra)],
    [Math.round(bx - ((bx - ax) / d) * rb), Math.round(by - ((by - ay) / d) * rb)],
  ];
}

/** The paths, and for those that move, the fifths of the day in which each is open. */
const PATHS: [string, string, number[]?][] = [
  // Marked with white stones: these keep still.
  ['eastgate', 'beech'],
  ['eastgate', 'ford'],
  ['beech', 'charcoal'],
  ['beech', 'ring'],
  ['ford', 'ring'],
  ['ford', 'hollow'],
  ['charcoal', 'rideE'],
  ['birch', 'westgate'],
  ['birch', 'hut'],
  ['hut', 'well'],
  ['hut', 'westgate'],
  ['rideW', 'westgate'],
  // These do not.
  ['ring', 'oak', [0, 1, 3, 4]],
  ['ring', 'mere', [1, 2, 4, 5]],
  ['hollow', 'mere', [0, 2, 3, 5]],
  ['hollow', 'bog', [0, 1, 2]],
  ['charcoal', 'oak', [2, 3, 5]],
  ['charcoal', 'yews', [0, 1, 4]],
  ['oak', 'yews', [1, 2, 3]],
  ['oak', 'camp', [2, 5]],
  ['mere', 'camp', [0, 3]],
  ['ring', 'camp', [4]],
  ['oak', 'birch', [0, 2, 4]],
  ['yews', 'birch', [3, 4, 5]],
  ['camp', 'birch', [1, 3, 5]],
  ['camp', 'well', [0, 2, 4]],
  ['mere', 'well', [1, 3, 5]],
  ['mere', 'bog', [0, 1, 4, 5]],
  ['bog', 'well', [2, 3, 4]],
];
const DOORS: Door[] = [...PATHS.map(([a, b]) => ({ a, b, path: link(a, b) })), { a: 'rideE', b: 'rideW' }];
const OPEN = new Map<Door, number[] | undefined>(PATHS.map(([, , open], i) => [DOORS[i], open]));
const RIDE = DOORS[DOORS.length - 1];
const key = (d: Door) => `pin_${d.a}_${d.b}`;

const DAY = 30;
const SHIFT = 5;
const phase = (tick: number) => Math.min(5, Math.floor(tick / SHIFT));
/** Whether a path is there at this moment. */
function open(d: Door, s: State, when = phase(s.tick)): boolean {
  if (d === RIDE) return (s.flags.pegs ?? 0) < 2;
  const o = OPEN.get(d);
  if (!o || s.flags[key(d)]) return true;
  // Where a name has been written back, the roads remember a little better.
  if (s.past.restored && d.a === 'ring' && d.b === 'oak') return true;
  return o.includes(when);
}
const moving = (d: Door) => !!OPEN.get(d);
const other = (d: Door, id: string) => (d.a === id ? d.b : d.a);
const name = (id: string) => at(id).name;

const VERSE3 = '"The heron stands where the ferry was; give the boatman back his oar; say no word till the water answers; and what you came to find, find twice."';
const KNOW: Record<string, string> = {
  fives: 'The wood moves every five steps. What was a path is trees, and somewhere else trees are a path.',
  stones: 'A path with white stones along it does not move. They go round the edge of the wood, the long way.',
  ink: "What the map has drawn firmly stays where it is drawn. Maren's ink will hold a path still. There is enough in the sheet to do it three times.",
  pegs: "The surveyors are pegging a straight line through the wood. Once it has a straight line through it, it will stop wandering, and then it can be put on a chart, and then it can be taken off one. Pull the pegs at both ends and the wood will close the cut by morning.",
  campnear: 'Somebody had a fire three nights ago in the middle of the wood, between the oak and the mere. The paths to it are never open for long.',
  stairwarn: "Maren's leaf: the Stair listens, and keeps what it hears. Do not give it your name. Give it one you can spare.",
  song1: 'The first verse of the waysong.',
  song2: 'The second verse of the waysong.',
  song3: `The third verse of the waysong: ${VERSE3}`,
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  copy: 'A fair copy of the entry for Quill Rock',
  leaf: "A leaf from Maren's field book",
  peg: "A surveyor's peg",
  falsemap: 'A map of the Wandering Wood, by J. Fold',
};

const SURVEY = ['rideW', 'rideW', 'rideE', 'rideE', 'charcoal', 'rideE', 'rideE', 'rideW', 'rideW', 'rideW'];
const WALKERS: Walker[] = [
  { id: 'rule', name: 'Mr Rule', round: SURVEY },
  { id: 'plumb', name: 'Mr Plumb', round: SURVEY },
  { id: 'bracken', name: 'Mother Bracken', round: ['charcoal'] },
  { id: 'hob', name: 'Hob Ashlar', round: ['hut'] },
  { id: 'fold', name: 'Jasper Fold', round: ['ring', 'ring', 'beech', 'ring', 'ring', 'ford'] },
  { id: 'finder', name: '— — —', round: ['eastgate'] },
  { id: 'tobin', name: 'Tobin Reck', round: ['eastgate'] },
  { id: 'nameless', name: null, round: ['eastgate'] },
];
const ROAMERS: Roamer[] = [
  { id: 'hind', name: null, kind: 'hoof', mood: 'potter', round: ['oak', 'birch', 'oak', 'yews'], hold: 4, note: 'A hind and her calf are standing at the edge of the clearing. They look at you, and then, with more interest, at the place beside you.' },
  { id: 'calf', name: null, kind: 'hoof', mood: 'potter', round: ['oak', 'birch', 'oak', 'yews'], hold: 4 },
  { id: 'fox', name: 'Russet', kind: 'hound', mood: 'prowl', round: ['hollow', 'ford', 'hollow', 'bog'], hold: 3, note: 'Russet the fox trots through on business of his own. The paths do not seem to move for him.' },
  { id: 'boar', name: null, kind: 'hoof', mood: 'shuffle', round: ['mere', 'bog'], hold: 6, note: 'An old boar is rooting under the alders, and is not to be argued with.' },
  { id: 'hedgehog', name: null, kind: 'mouse', mood: 'scurry', round: ['camp'], hold: 1 },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['ring'], hold: 1 },
  { id: 'owl', name: null, kind: 'bird', mood: 'hop', round: ['yews'], hold: 1 },
  { id: 'jay1', name: null, kind: 'bird', mood: 'hop', round: ['beech', 'charcoal'], hold: 5 },
  { id: 'jay2', name: null, kind: 'bird', mood: 'hop', round: ['birch'], hold: 1 },
  { id: 'duck', name: null, kind: 'duck', mood: 'hop', round: ['mere'], hold: 1 },
  { id: 'pip', name: 'Nan and Wat', kind: 'bare', mood: 'potter', round: ['beech', 'eastgate', 'beech', 'ford'], hold: 3, note: 'Nan and Wat, from the last farm, are filling a sack with beech mast. "Do not go past the stones," says Nan. "We never go past the stones."' },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') {
    // One who is trusted walks ahead, and stands where the wood is about to open.
    if (s.past.trust || s.flags.spoke) {
      const next = Math.min(5, phase(tick) + 1);
      const d = DOORS.find((x) => (x.a === s.at || x.b === s.at) && moving(x) && !open(x, s) && open(x, s, next));
      if (d && tick % SHIFT >= 2) return other(d, s.at);
    }
    return s.trail[s.trail.length - 2] ?? s.at;
  }
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4 };
  if (id === 'finder') return { kind: 'boot', mood: 'still', pace: 0.3, tag: 'a name struck out', gone: s.tick < 2 };
  if (id === 'rule' || id === 'plumb') return { kind: id === 'rule' ? 'big' : 'boot', mood: 'pace', pace: 0.5, gone: (s.flags.pegs ?? 0) >= 2 && s.tick >= (s.flags.closed ?? 99) };
  if (id === 'bracken') return { kind: 'stick', mood: 'potter', pace: 0.5 };
  if (id === 'hob') return { kind: 'big', mood: 'potter', pace: 0.5 };
  return { kind: 'boot', mood: 'potter', pace: 0.6 };
}

const HOURS = ['Morning, under the leaves', 'The wood has moved once', 'Noon, somewhere overhead', 'Afternoon, green and dim', 'The light is going gold', 'Dusk under the trees'];
const hour = (tick: number): string => (tick >= DAY ? 'Dark' : HOURS[phase(tick)]);

function opening(who: string, past: Record<string, number>): string[] {
  return [
    'The road from Vell runs white across the plain for a day, and stops at a stile. Beyond the stile there is no road. There is a wood, and the wood is not on any chart in the Hall, though it is forty miles across, because nobody has ever been able to draw it twice the same.',
    past.entry
      ? 'By the Wandering Wood and the Listeners\' Stair: that is what the entry said, in her pencil. She went in here four days ago.'
      : 'West, by the Wood. That is all you were given. She went in here four days ago.',
    past.restored
      ? 'Something is different since Vell. The road behind you has milestones you do not remember passing. One of them, quite new, says GREY HERON, and a number.'
      : 'The map is shivering a little in your hands, as a dog does at a gate.',
    `It draws the stile, ${who}, and one path, and stops, and waits to see what the wood will do.`,
  ];
}

/** The paths out of here that move, in words. */
function ways(s: State): string {
  const mine = DOORS.filter((d) => (d.a === s.at || d.b === s.at) && moving(d));
  if (!mine.length) return '';
  const shut = mine.filter((d) => !open(d, s));
  const left = SHIFT - (s.tick % SHIFT);
  const soon = has(s, 'fives') ? ` The wood moves again in ${left === 1 ? 'one step' : `${left} steps`}.` : '';
  return shut.length ? ` Where the map remembers a path to ${shut.map((d) => name(other(d, s.at))).join(', and one to ')}, there are only trees.${soon}` : soon;
}

function look(s: State): string {
  const f = s.flags;
  const tail = ways(s);
  switch (s.at) {
    case 'eastgate':
      return here(s, 'finder') && s.tick >= 2
        ? 'The east stile. Two posts and a step, and the white road stopping dead at it. Out on the road, a hundred yards back, somebody in a long grey coat is standing quite still. They have been to the stile. You can see the prints. The wood would not have them: a path wants a name to lead somewhere, and they have none to give it.'
        : 'The east stile. Two posts and a step, and the white road stopping dead at it. Two paths go in under the trees, each with a white stone set at its mouth.';
    case 'beech':
      return `Beech Hanger. Grey trunks like pillars, and a floor of copper leaves a foot deep. It is the last place the farm children will come.${tail}`;
    case 'ford':
      return `The ford. A brown stream over a bed of gravel, six stepping stones, and a white stone on either bank. The water runs west here. An hour ago, by the wet on the stones, it ran east.${tail}`;
    case 'charcoal':
      return `The burners' hearth. A turf mound as big as a cottage, smoking from a dozen cracks, and Mother Bracken walking round it with a long rake, stopping each one up. North of here somebody has been felling: there is daylight between the trunks in a straight line, which is not a thing woods do.${tail}`;
    case 'ring':
      return `The stone ring. Nine grey stones in a circle and a tenth fallen. Paths go out of it between the stones like the spokes of a wheel, and not always between the same stones.${tail}`;
    case 'hollow':
      return `Fox Hollow. A dip full of bracken, a sandy bank, and the smell of fox. Something has dug here for a hundred years.${tail}`;
    case 'oak':
      return `The King Oak. Thirty feet round and hollow, with a doorway in it you could ride a pony through. The bark is cut all over with names, some so old they have grown shut. Whatever else moves, this does not. The wood goes round it.${tail}`;
    case 'mere':
      return `Black Mere. Still water the colour of strong tea, alders, a heron's feather. It shows you the trees upside down, and yourself, and beside yourself, very faintly, somebody the height of your shoulder.${tail}`;
    case 'camp':
      return f.camp
        ? `A cold fire. A ring of stones, ash, a bed of cut bracken gone flat. A blaze on the nearest tree: M, and an arrow, west.${tail}`
        : `A small clearing you would have walked past. A ring of blackened stones. A bed of cut bracken. Somebody tidy slept here, and banked the fire before they left, and cut one letter into the bark of the nearest tree.${tail}`;
    case 'yews':
      return `The Yews. Seven of them, older than the oak, with red trunks and a darkness under them that is cool to walk into. An owl is asleep on a low branch in broad day, and does not trouble to wake.${tail}`;
    case 'bog':
      return `Cotton Bog. White tufts on black water, a path of alder poles laid end to end, and the poles are not all where the last traveller left them.${tail}`;
    case 'birch':
      return `Birch Clearing. White trunks, thin leaves, sunlight. After the middle of the wood it is like coming up for air. A path with white stones goes on west.${tail}`;
    case 'well':
      return `The Wishing Spring. Water coming up cold through sand in a stone basin, and the basin full of things people have dropped in it: buttons, a thimble, a key, a tooth.${tail}`;
    case 'hut':
      return "The woodward's hut. Turf roof, a bench by the door, tools hung in order of size. Hob Ashlar has kept the wood for forty years, which means, he says, that he has kept out of its way.";
    case 'westgate':
      return 'The west gate. A real gate, on a real hinge, in a wall of mossy stone. Beyond it the ground goes up, and keeps going up, bare and grey, to a ridge with the sky behind it. There are steps cut in it.';
    case 'rideE':
    case 'rideW':
      return (f.pegs ?? 0) >= 2
        ? 'The ride. A straight cut through the wood, forty feet wide, with the stumps still white. But there are brambles across it that were not there an hour ago, and saplings up to your knee. It is healing.'
        : `The ride. A straight cut through the wood, forty feet wide, stumps still white and weeping. A line of red-topped pegs goes down the middle of it as far as you can see, and a brass chain lies along the pegs. It is the only straight thing for forty miles. ${f[`peg_${s.at}`] ? 'The pegs at this end are out.' : 'Nothing moves here. Nothing will, now.'}`;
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
  // What the map can do for a path.
  const pins = f.pins ?? 0;
  if (has(s, 'ink') && pins < 3)
    for (const d of DOORS.filter((x) => (x.a === s.at || x.b === s.at) && moving(x) && open(x, s) && !f[key(x)])) {
      add(true, `Draw the path to ${name(other(d, s.at))} firmly, so that it stays`, (st) => {
        st.flags[key(d)] = 1;
        st.flags.pins = (st.flags.pins ?? 0) + 1;
        const left = 3 - st.flags.pins;
        return `You lay the map on your knee and go over the faint line with your finger, slowly, as you were taught to ink a coast. The line darkens. In front of you a bramble that was reaching across the path seems to think better of it. That one will stay. ${left ? `The sheet has ink in it for ${left === 1 ? 'one more' : 'two more'}.` : 'The sheet has no more to give. The rest of the wood will do as it likes.'}`;
      });
    }
  switch (s.at) {
    case 'eastgate':
      add(!has(s, 'stones'), 'Look at the white stones', (st) => {
        learn(st, 'stones');
        return 'They are set every twenty paces, each the size of a loaf, each scrubbed. Somebody keeps them. Where there are stones the path has ruts in it, and a path cannot have ruts unless it has been in one place for a very long time.';
      });
      add(!has(s, 'ink') && !f.tried, 'Try drawing the wood', (st) => {
        st.flags.tried = 1;
        learn(st, 'ink');
        return 'You are an apprentice of the Hall, and this is what you are for. You take a bearing on the nearest path and draw it, firmly, and the map lets you: the line goes down dark and wet and stays. Then you look up. It was a deer track, wandering. It is a path now, with an edge. You did that. You look at the sheet. There is not much of that ink in it: three such lines, perhaps, before it is only an ordinary map again.';
      });
      break;
    case 'charcoal':
      add(!has(s, 'fives'), 'Ask her how anyone finds the way', (st) => {
        learn(st, 'fives');
        learn(st, 'stones');
        return `"They do not, mostly." Mother Bracken stops a crack with the back of her rake. "It moves. Not all the time. It holds its breath for about as long as it takes to walk from one clearing to the fifth, and then it lets go, and everything in the middle is somewhere else. The stone paths keep still, round the edge. And the oak. The oak has never moved for anybody."`;
      });
      add(!has(s, 'song3') && (has(s, 'song2') || p.song2 || has(s, 'song1') || p.song1), 'Sing her what you have of the waysong', (st) => {
        learn(st, 'song3');
        return `She leans on the rake and listens with her eyes shut. "Harrow, that is. And the engine-men's one. I never thought to hear them joined." She has a voice like a gate, and she uses it. ${VERSE3} "That is the wood's verse. We had it from the ferry people, when there was a ferry. Do not ask me what it means. I only keep it."`;
      });
      add(
        !has(s, 'song3') && !(has(s, 'song2') || p.song2 || has(s, 'song1') || p.song1),
        'Help her rake the hearth',
        (st) => {
          learn(st, 'song3');
          return `It is hot work and she sings at it, the same four lines, over and over, to keep the rakes in time. ${VERSE3} "That is the wood's verse," she says. "There are others. I never had them. If you are going west you will want all there are."`;
        },
        1,
      );
      break;
    case 'ring':
    case 'beech':
    case 'ford':
      add(here(s, 'fold') && !f.fold, 'Speak to the man with the maps', (st) => {
        st.flags.fold = 1;
        learn(st, 'campnear');
        take(st, 'falsemap');
        return `It is Jasper Fold, the map-pedlar from the Fair, with a roll of charts under each arm and leaves in his hair. "I have been in here two days," he says. "I drew a map of it before I came, so as to have one to sell on the far side. It is a very handsome map." He gives you one. It is. "There was a woman at a fire, the first night, between the great oak and the black water. She looked at my map and laughed until she cried. I have not found the place again."`;
      });
      add(s.at === 'ring' && !f.spokes, 'Stand in the middle of the ring', (st) => {
        st.flags.spokes = 1;
        const next = Math.min(5, phase(st.tick) + 1);
        const will = DOORS.filter((d) => (d.a === 'ring' || d.b === 'ring') && moving(d) && open(d, st, next)).map((d) => name(other(d, 'ring')));
        return `From the exact middle you can see out between every pair of stones at once. Some gaps have a path in them. Some have a path that is not there yet: a thinning, a lightness, as if the trees were making up their minds. ${will.length ? `When the wood next moves there will be a way from here to ${will.join(', and to ')}.` : 'When the wood next moves there will be no way on from here but the stone paths.'}`;
      });
      break;
    case 'oak':
      add(!f.names, 'Read the names in the bark', (st) => {
        st.flags.names = 1;
        return `Hundreds. Lovers, soldiers, a whole school. Low down, where a child would reach, one has been cut away, a square of bark lifted clean off with a chisel, and the tree has spent years growing a lip round the wound. ${p.initial ? 'Above the scar, too high for the chisel, the first stroke of the first letter is still there. An upright and three bars.' : 'Somebody did not want that one read.'} Beside it, fresh, four days old: M.`;
      });
      break;
    case 'mere':
      add(!f.spoke && !p.trust, 'Say something to the one in the water', (st) => {
        st.flags.spoke = 1;
        return 'You speak to the reflection, because it is easier than speaking to the air. "You could go in front," you say. "You have been here before. I can tell." The faint shape in the water turns its head. On the map the prints with no name, which have been behind you since the Hall, walk round you and stop ahead, at the mouth of a path that is not open yet.';
      });
      break;
    case 'camp':
      add(!f.camp, 'Look at what she left', (st) => {
        st.flags.camp = 1;
        take(st, 'leaf');
        learn(st, 'stairwarn');
        return `The letter cut in the bark is an M, with an arrow under it pointing west. Pushed into the split of the blaze, folded small, is a leaf torn from a field book, in a quick brown hand. "If you have come this far you are better than I taught you. The Stair is next. It listens, and it keeps what it hears. Do NOT give it your name. Give it one you can spare. I gave it mine, and I will not be able to tell you so again."`;
      });
      add(f.camp && !f.ashes, 'Feel the ashes', (st) => {
        st.flags.ashes = 1;
        return 'Cold right through, and rained on once. Four days. She is not hurrying, then. Or she cannot. You count the bracken beds. One.';
      });
      break;
    case 'well':
      add(!f.wish, 'Look into the basin', (st) => {
        st.flags.wish = 1;
        return 'Buttons, a thimble, a key, a tooth. And, quite new, bright on the sand, a brass disc with a dome on one side. A reader\'s token for the Index. She will not be going back, then. You leave it where it is.';
      });
      break;
    case 'hut':
      add(here(s, 'hob') && !has(s, 'pegs'), 'Ask about the felling in the north', (st) => {
        learn(st, 'pegs');
        return `Hob Ashlar spits, accurately. "Hall men. Two of them, with a chain. They are running a line straight through from the hearth to my gate, and a ride cut along it. Do you know what happens to a wood that has a straight line through it? It stops. It can be measured. A thing that can be measured can be put on a chart, and I have noticed, this last forty years, that the things your Warden puts on a chart have a way of coming off again." He looks at your cuff. "Pegs come out easier than they go in. One lot at each end would do it. I am too old and too well known."`;
      });
      break;
    case 'rideE':
    case 'rideW': {
      const mine = `peg_${s.at}`;
      add(
        !f[mine] && !here(s, 'rule') && has(s, 'pegs'),
        'Pull up the pegs at this end',
        (st) => {
          st.flags[mine] = 1;
          st.flags.pegs = (st.flags.pegs ?? 0) + 1;
          take(st, 'peg');
          if (st.flags.pegs >= 2) st.flags.closed = st.tick + 2;
          return st.flags.pegs >= 2
            ? 'The last one comes up with a suck. For a moment nothing. Then, all down the ride, a sound like a long breath let out. A bramble puts a hand across the cut. Somewhere behind you a sapling stands up that was not there. The wood is taking its line back.'
            : 'They are driven deep and they are numbered. You pull eleven, and throw ten into the bracken, and keep one. The chain lies slack. The other end of the ride is still pegged.';
        },
        1,
      );
      add(!f[mine] && !has(s, 'pegs') && !f.lookpeg, 'Look at the pegs', (st) => {
        st.flags.lookpeg = 1;
        return 'Ash, red-topped, each with a number and a small stamped H. The Hall\'s. You have driven pegs like these yourself, on survey, and been proud of a straight line.';
      });
      break;
    }
    case 'westgate':
      add(true, 'Go out by the west gate', (st) => {
        st.flags.out = 1;
        return '';
      });
      break;
    default:
      break;
  }
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const saved = (f.pegs ?? 0) >= 2 ? 'Behind you the wood shuts over the ride like water over a stone. By the summer there will be nothing to show where the line went.' : '';
  if (!f.out)
    return {
      id: 'late',
      title: 'A night in the wood',
      text: [
        'It gets dark all at once under trees. You stop, because the map has stopped, and sit down with your back against something that you hope is the same tree in the morning.',
        'It is not. You wake at first light on short grass, by a stone wall, with a gate in it. The wood has put you out on its west side like a cat putting out a kitten. It has taken a night to do it, and you have that much less of the lead she had.',
        saved,
      ].filter(Boolean),
    };
  if (f.camp)
    return {
      id: 'heels',
      title: 'On her heels',
      text: [
        'You shut the gate behind you, because Hob Ashlar would want it shut.',
        'You found where she slept. You have her writing in your pocket, four days old, and it was written to you: not to an apprentice, to you. She knew you would come. She is not running from you. She is going ahead to do something, and has left the door open.',
        saved,
        'Above you the steps go up into the sky.',
      ].filter(Boolean),
    };
  if (f.rode && (f.pegs ?? 0) < 2)
    return {
      id: 'ride',
      title: "By the Warden's line",
      text: [
        'You came through the Wandering Wood in less time than it takes to eat a dinner, down a straight cut forty feet wide, and you never once had to look at the map.',
        'It was easy. That is what is wrong with it. You stand at the gate and look back down the ride, straight as a ruled line, with the wood standing either side of it not moving, not able to move, and you think of a slip in a drawer.',
        'Above you the steps go up into the sky.',
      ],
    };
  return {
    id: 'through',
    title: 'Through the wood',
    text: [
      'You shut the gate behind you, because Hob Ashlar would want it shut.',
      'You came through a wood that nobody has ever drawn, by watching it, and by drawing the little that would hold still. You did not find where she slept. But the gate has been opened lately: the moss on the latch is rubbed.',
      saved,
      'Above you the steps go up into the sky.',
    ].filter(Boolean),
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.out ? 'You came out at the west gate by daylight.' : 'The wood kept you a night. You are a day further behind.',
    f.camp ? "You found Maren's fire, and what she left for you." : "You did not find where Maren slept.",
    has(s, 'stairwarn') ? 'You know not to give the Stair your name.' : 'You know nothing about the Stair but that it is next.',
    has(s, 'song3') ? 'You have the third verse of the waysong.' : 'You do not have the third verse.',
    (f.pegs ?? 0) >= 2 ? 'The ride is closing. The wood will go on wandering.' : 'The ride is still open, and the surveyors are still at work.',
    f.spoke || s.past.trust ? 'The nameless one walks ahead of you.' : 'The nameless one is still behind you.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return {
        title: "Maren's note",
        text: [`"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`],
      };
    case 'map': {
      const left = 3 - (s.flags.pins ?? 0);
      return {
        title: "Maren's map",
        text: [
          'It is drawing the wood in pencil, which it has never done before, and rubbing out as it goes. Only the stone paths and the oak are in ink.',
          has(s, 'ink') ? (left ? `It will ink ${left === 3 ? 'three paths' : left === 2 ? 'two more paths' : 'one more path'} for you, and what it inks will stay.` : 'It has inked three paths for you and has no more to give. They are still there.') : 'You have not tried what your own pen can do here.',
        ],
      };
    }
    case 'page':
      return { title: 'Plate 61 of the Great Atlas', text: ['The west coast, a bay, ten stones, a rock and a light. It is nearer now than it has ever been.'] };
    case 'copy':
      return { title: 'The entry for Quill Rock', text: ['"A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones."', '"The road is by the Wandering Wood and the Listeners\' Stair. M."'] };
    case 'leaf':
      return {
        title: "A leaf from Maren's field book",
        text: [
          '"If you have come this far you are better than I taught you. The Stair is next. It listens, and it keeps what it hears. Do NOT give it your name. Give it one you can spare. I gave it mine, and I will not be able to tell you so again."',
          'On the back, a sketch: steps, a great many, and beside every second landing a small seated figure with its head on one side.',
        ],
      };
    case 'peg':
      return { title: "A surveyor's peg", text: ['Ash, a foot long, red at the top, numbered 114, stamped with a small H.', 'You have driven a thousand like it. This is the first you have pulled.'] };
    case 'falsemap':
      return { title: 'A map of the Wandering Wood', text: ['By J. Fold. Very handsome. It shows a lake with a dragon in it, three inns, and a turnpike.', 'There is not a true line on it. Oddly, that makes it the only map of this wood that has never been wrong twice.'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const stonesAt = (n: number, r: number, c: number) => row(n, (i) => `<rect x="${c - 5 + Math.cos((i / n) * 6.283) * r}" y="${c - 7 + Math.sin((i / n) * 6.283) * r}" width="10" height="14" rx="3"/>`);
const FURNISH: Record<string, string> = {
  eastgate: '<path d="M30 40v24M70 40v24M30 48h40M30 58h40"/>',
  beech: row(4, (i) => `<circle cx="${34 + (i % 2) * 54}" cy="${40 + Math.floor(i / 2) * 44}" r="6"/>`),
  ford: '<path d="M10 56q20-10 46 0t46 0" /><path d="M10 68q20-10 46 0t46 0"/>' + row(5, (i) => `<circle cx="${24 + i * 16}" cy="62" r="4"/>`),
  charcoal: '<circle cx="62" cy="62" r="26"/><circle cx="62" cy="62" r="14" stroke-dasharray="2 3"/><path d="M62 30q6-10 0-18M74 34q8-8 4-16"/>',
  ring: stonesAt(9, 46, 70) + '<rect x="96" y="104" width="22" height="9" rx="3" transform="rotate(30 107 108)"/>',
  hollow: '<path d="M30 66q26-30 52 0"/><ellipse cx="56" cy="70" rx="10" ry="6"/>',
  oak: '<circle cx="66" cy="66" r="22"/><circle cx="66" cy="66" r="11"/><path d="M66 88v10"/>',
  mere: '<ellipse cx="70" cy="74" rx="46" ry="32"/><path d="M40 70q8-5 16 0t16 0M58 86q8-5 16 0t16 0"/>',
  camp: stonesAt(7, 13, 54) + '<path d="M70 78h24v10h-24z" stroke-dasharray="2 2"/>',
  yews: row(3, (i) => `<circle cx="${30 + i * 26}" cy="${44 + (i % 2) * 26}" r="9"/><circle cx="${30 + i * 26}" cy="${44 + (i % 2) * 26}" r="3"/>`),
  bog: row(7, (i) => `<path d="M${22 + (i % 4) * 22} ${44 + Math.floor(i / 4) * 30}v-8m-3 2l3-2l3 2"/>`) + '<path d="M16 86h80" stroke-dasharray="10 3"/>',
  birch: row(5, (i) => `<circle cx="${30 + (i % 3) * 30}" cy="${44 + Math.floor(i / 3) * 40}" r="4"/>`),
  well: '<circle cx="56" cy="58" r="14"/><circle cx="56" cy="58" r="8"/><path d="M56 72q4 14 20 22" stroke-dasharray="2 3"/>',
  westgate: '<path d="M22 40v26M78 40v26M22 46h56M22 60h56M22 46l56 14"/>',
  rideE: row(12, (i) => `<path d="M${20 + i * 30} 21v8" stroke-width="2"/>`) + '<path d="M20 25h340" stroke-dasharray="4 2"/>',
  rideW: row(15, (i) => `<path d="M${20 + i * 31} 21v8" stroke-width="2"/>`) + '<path d="M20 25h440" stroke-dasharray="4 2"/>',
};

export const WOOD: Chapter = {
  id: 'wood',
  n: 6,
  name: 'The Wandering Wood',
  heading: 'Where the road stops',
  goal: 'Come out at the west gate before dark. The paths in the middle move every five steps; the ones with white stones do not. Somewhere in here is the place where Maren slept.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['eastgate'],
  start: (past) => ({
    at: 'eastgate',
    tick: 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page ? ['page'] : []), ...(past.copied ? ['copy'] : [])],
    know: [...(past.song1 ? ['song1'] : []), ...(past.song2 ? ['song2'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The green is going out of the light. ${left} ${left === 1 ? 'step' : 'steps'} to dark.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s, step) {
    const f = s.flags;
    let said = '';
    if (s.at === 'rideE' || s.at === 'rideW') f.rode = 1;
    // The wood moves.
    if (s.tick % SHIFT === 0 && s.tick > 0 && s.tick < DAY && f.moved !== s.tick) {
      f.moved = s.tick;
      learn(s, 'fives');
      const lost = DOORS.filter((d) => (d.a === s.at || d.b === s.at) && moving(d) && !open(d, s) && open(d, s, phase(s.tick) - 1));
      const found = DOORS.filter((d) => (d.a === s.at || d.b === s.at) && moving(d) && open(d, s) && !open(d, s, phase(s.tick) - 1));
      said += 'Everything goes quiet, as if the wood had taken a breath. Then a creaking, all round, like a ship. ';
      if (lost.length) said += `The path to ${lost.map((d) => name(other(d, s.at))).join(' and the path to ')} ${lost.length > 1 ? 'are' : 'is'} not there. `;
      if (found.length) said += `There is a way now to ${found.map((d) => name(other(d, s.at))).join(' and to ')}. `;
      if (!lost.length && !found.length) said += 'Here, nothing has changed. ';
    }
    if (f.closed && s.tick >= f.closed && !f.shut) {
      f.shut = 1;
      said += 'From the north, a long way off, two voices shouting to each other, and the sound of somebody trying to find the end of a chain. ';
    }
    // The surveyors.
    const working = !((f.pegs ?? 0) >= 2 && s.tick >= (f.closed ?? 99));
    if (working && s.where.rule === s.at && !s.hidden) {
      const n = (f.caught = (f.caught ?? 0) + 1);
      if (s.past.ally && !f.talked) {
        f.talked = 1;
        s.tick += 1;
        said += '"A child! Two children. In here?" Mr Rule, with a brass chain over his shoulder, and Mr Plumb behind him with a pole. Tobin says, without a blink, that you are the woodward\'s grandchildren, and asks whether it is true that a chain is sixty-six feet, and why. Mr Rule tells him. It takes some time. ';
      } else {
        s.at = 'eastgate';
        s.tick += n === 1 ? 2 : 3;
        said +=
          n === 1
            ? '"A child! In here? Alone?" Mr Rule, with a brass chain over his shoulder, and Mr Plumb behind him with a pole. They are Hall men and they are not unkind, and nothing you say makes any difference. They walk you back along the stone path to the east stile, and tell you to go home, and stand there until you have gone some way down the road. '
            : '"The same child," says Mr Plumb. This time Mr Rule takes your name, or what you tell him is your name, and writes it in his field book under the day\'s bearings, and they walk you back to the stile again, more slowly. ';
      }
    } else if (working && s.where.rule === s.at && s.hidden) said += `Two men go by with a chain between them, calling numbers. You are ${at(s.at).hide}. One of them says the wood is quieter than it was last week, and the other says good. `;
    void step;
    if (said) return { said: said.trim() };
  },
  gone: (d, s) => !open(d, s),
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      late: f.out ? 0 : 1,
      camp: f.camp ? 1 : 0,
      stairwarn: has(s, 'stairwarn') ? 1 : 0,
      song3: has(s, 'song3') ? 1 : 0,
      saved: (f.pegs ?? 0) >= 2 ? 1 : 0,
      trust: f.spoke || s.past.trust ? 1 : 0,
      page: holds(s, 'page') ? 1 : 0,
    };
  },
  assumed: { late: 0, camp: 0, stairwarn: 0, song3: 0, saved: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    size: [1640, 1200],
    furnish: FURNISH,
    ornaments: () =>
      woodland(
        60,
        60,
        1600,
        1150,
        [...PLACES.map((p) => [p.x + p.w / 2, p.y + p.h / 2, Math.max(p.w, p.h) / 2 + 26]), [205, 100, 190], [1530, 130, 90], [730, 135, 470], [1560, 620, 60], [60, 380, 60]],
        6,
      ) +
      rose(1530, 130, 36) +
      plate(60, 40, 'The Wandering Wood', 'as it stood when this was drawn, and not since') +
      `<path d="M1540 620H1630" stroke="${INK}" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.6"/><text x="1560" y="606" font-size="11" font-style="italic" fill="${INK}" opacity="0.6">from Vell</text><text x="30" y="350" font-size="11" font-style="italic" fill="${INK}" opacity="0.6">to the Stair</text>`,
    labels: '<text x="1060" y="96">THE SURVEYORS\' RIDE</text>',
  },
};

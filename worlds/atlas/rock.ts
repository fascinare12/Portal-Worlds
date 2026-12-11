import { INK, WATER, plate, rose, row, waves } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter nine: Quill Rock.
 *
 * Ten stones across a mile of sand with the tide coming in behind, and at
 * the end of them a rock, a dark lighthouse, an old keeper, and Maren. The
 * business of the chapter is to get the lamp lit before the Warden's cutter
 * lands: a thing can be struck off a chart, but nobody can strike off a
 * light that a whole coast can see.
 */

const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
const stone = (n: number): Place => {
  const cx = 150 + (n - 1) * 96;
  const cy = 730 + Math.round(60 * Math.sin((n - 1) * 0.7));
  return { id: `s${n}`, name: `The ${ORD[n - 1]} Stone`, x: cx - 36, y: cy - 36, w: 72, h: 72, round: true, kind: 'street' };
};
const PLACES: Place[] = [
  { id: 'shore', name: 'The Causeway Head', x: 24, y: 610, w: 84, h: 90, kind: 'yard', floor: 'sand' },
  ...Array.from({ length: 10 }, (_, i) => stone(i + 1)),
  { id: 'landing', name: 'The Landing', x: 1110, y: 700, w: 170, h: 100, kind: 'yard', floor: 'slate', hide: 'behind the winch' },
  { id: 'cave', name: 'The Boat Cave', x: 1090, y: 850, w: 210, h: 120, kind: 'cave', hide: 'under the bow of the keeper\'s boat' },
  { id: 'rsteps', name: 'The Rock Steps', x: 1280, y: 620, w: 100, h: 180, kind: 'yard', floor: 'slate' },
  { id: 'kitchen', name: "The Keeper's Kitchen", x: 1380, y: 620, w: 200, h: 140, floor: 'slate' },
  { id: 'store', name: 'The Oil Store', x: 1380, y: 760, w: 200, h: 110, hide: 'between the oil tuns' },
  { id: 'well', name: 'The Stair Well', x: 1580, y: 630, w: 120, h: 120, round: true },
  { id: 'plates', name: 'The Plate Room', x: 1620, y: 430, w: 230, h: 150, floor: 'boards', hide: 'behind the press' },
  { id: 'gallery', name: 'The Gallery', x: 1570, y: 250, w: 330, h: 110, kind: 'yard', floor: 'boards' },
  { id: 'lamp', name: 'The Lamp Room', x: 1670, y: 80, w: 130, h: 130, round: true, above: true },
];
const DOORS: Door[] = [
  { a: 'shore', b: 's1' },
  ...Array.from({ length: 9 }, (_, i) => ({ a: `s${i + 1}`, b: `s${i + 2}` })),
  { a: 's10', b: 'landing' },
  { a: 'landing', b: 'cave' },
  { a: 'landing', b: 'rsteps' },
  { a: 'rsteps', b: 'kitchen' },
  { a: 'kitchen', b: 'store' },
  { a: 'kitchen', b: 'well' },
  { a: 'well', b: 'plates' },
  { a: 'plates', b: 'gallery' },
  { a: 'gallery', b: 'lamp' },
  { a: 'cave', b: 'store', secret: 'hoist', path: [[1290, 910], [1400, 910], [1400, 870]] },
];

const KNOW: Record<string, string> = {
  song4: 'The fourth verse: "Ten stones out and ten stones back; the third will tip you, the seventh will crack; carry a light and carry it high; and ring when you get there, to say you are dry."',
  how: 'To light the lamp: oil from the store carried up to the reservoir, the storm shutters on the gallery unbarred, and a flame.',
  hoist: 'The oil came by boat. There is a hoist from the boat cave straight up into the store.',
  under: 'Under the tower, down the hatch in the stair well, is the Under-Survey: the first survey of the kingdom, cut in copper, from which every chart was ever printed.',
  datum: 'Quill Rock is the datum: the one fixed point every other place in the kingdom was measured from. Strike it off, and nothing else is quite anywhere.',
  wray: "The nameless one is Ellis Wray of Low Harrow, Maren's apprentice before you, struck out by the Warden nine years ago for drawing a valley from memory.",
  song5: 'The fifth and last verse of the waysong: "Under the light is the place it was measured; under the measure, the thing that was drowned; say what it was, and say it together, and what has been lost may be found."',
  cutter: "The Warden has a cutter. It will be at the landing well before dark.",
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  copy: 'A fair copy of the entry for Quill Rock',
  leaf: "A leaf from Maren's field book",
  lamp: 'A storm lantern',
  key: 'The key of the Rock Gate',
  oil: 'A can of lamp oil, heavy',
  brand: 'A burning brand from the kitchen fire',
};

const DAY = 34;
const LAND = 22;
/** The tick at which the sea comes over each stone, the nearest the shore first. */
const under = (n: number, tick: number) => tick >= 11 + n;
const num = (id: string) => (/^s\d+$/.test(id) ? Number(id.slice(1)) : 0);
const CLIMB = ['landing', 'rsteps', 'kitchen', 'well', 'plates', 'gallery', 'lamp'];
const flame = (s: State) => holds(s, 'lamp') || holds(s, 'brand');
const helped = (s: State) => !!(s.past.ally || s.past.said || s.past.trust || s.flags.maren);

const WALKERS: Walker[] = [
  { id: 'ione', name: 'Ione Quill', round: ['kitchen'] },
  { id: 'maren', name: 'Maren', round: ['plates'] },
  { id: 'hale', name: 'The Warden', round: CLIMB },
  { id: 'brack', name: 'Sergeant Brack', round: CLIMB },
  { id: 'noll', name: 'Noll Tarbert', round: ['cave'] },
  { id: 'tobin', name: 'Tobin Reck', round: ['shore'] },
  { id: 'nameless', name: null, round: ['shore'] },
];
const ROAMERS: Roamer[] = [
  { id: 'seal1', name: null, kind: 'hound', mood: 'potter', round: ['cave', 'landing', 'cave'], hold: 6, note: 'A seal is lying on the weed like a wet sack, watching you with eyes like a dog\'s. It has never been taught to be afraid of anybody.' },
  { id: 'crab1', name: null, kind: 'mouse', mood: 'scurry', round: ['s4', 's5'], hold: 3 },
  { id: 'crab2', name: null, kind: 'mouse', mood: 'scurry', round: ['s8', 's9'], hold: 4 },
  { id: 'gull1', name: null, kind: 'bird', mood: 'hop', round: ['gallery', 'lamp', 'gallery'], hold: 4 },
  { id: 'gull2', name: null, kind: 'bird', mood: 'hop', round: ['landing', 'rsteps'], hold: 5 },
  { id: 'shag', name: null, kind: 'bird', mood: 'hop', round: ['s10', 'landing'], hold: 7, note: 'A cormorant is standing on the last stone with its wings held out to dry, like a man showing you how big the fish was.' },
  { id: 'cat', name: 'Wick', kind: 'cat', mood: 'prowl', round: ['kitchen', 'store', 'kitchen', 'well'], hold: 4, note: 'Wick, a very old tortoiseshell cat, walks round your ankles once and sits down facing the door. She has not had a visitor to inspect before.' },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.past.trust || s.past.said || s.flags.maren ? s.at : (s.trail[s.trail.length - 2] ?? s.at);
  if (id === 'hale') return CLIMB[Math.max(0, Math.min(CLIMB.length - 1, tick - LAND))];
  if (id === 'brack') return CLIMB[Math.max(0, Math.min(2, tick - LAND - 1))];
  return WALKERS.find((w) => w.id === id)!.round[0];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4, name: s.flags.maren ? 'Ellis Wray' : s.past.said ? 'Ellis' : undefined };
  if (id === 'hale') return { kind: 'stick', mood: 'pace', pace: 0.5, gone: s.tick < LAND };
  if (id === 'brack') return { kind: 'big', mood: 'pace', pace: 0.8, gone: s.tick < LAND + 1 };
  if (id === 'noll') return { kind: 'stick', mood: 'still', pace: 0.2, gone: !s.past.boat };
  if (id === 'ione') return { kind: 'stick', mood: 'potter', pace: 0.3 };
  return { kind: 'boot', mood: 'still', pace: 0.3, tag: id === 'maren' && !s.flags.maren ? 'not moving' : '' };
}

const hour = (tick: number): string => (tick >= DAY ? 'Night' : tick < 8 ? 'The tide is out' : tick < 21 ? 'The tide is making' : tick < 28 ? 'High water, and a sail' : 'The light is going');

function opening(who: string, past: Record<string, number>): string[] {
  if (past.boat)
    return [
      'Noll Tarbert brings the boat in under the rock on the back of a swell, into a cave that opens like a mouth, and ships his oars without looking, as you do in a place your arms remember.',
      'There is a boat in here already, drawn up on a slip, tarred and tight. Somebody has been keeping it. Above you, through a square hole in the roof, a rope hangs down from a hoist.',
      `"I will stop here," says Noll. "I want to sit and look at the inside of it." You climb out onto wet stone, ${who}. You are on Quill Rock. On the map, for the first time, the dot in the bare paper has a line round it.`,
    ];
  return [
    past.missed ? 'It is the grey before dawn, and the sea has gone out further than it did by day. The stones are black on grey.' : 'The ninth bell is still ringing behind you. The sand shines like a plate.',
    'Ten stones, each the size of a cart, going out in a slow curve across a mile of nothing to the foot of a rock with a tower on it. The tower has a lantern at the top, glass all round. There is no light in it.',
    past.song4 ? 'The third will tip you, the seventh will crack. You know that much.' : 'They look sound enough. They all look the same.',
    `Far out, at the edge of everything, there is a thin white line, and it is coming this way. ${past.lamp ? 'You hold the lantern up.' : 'You have no light.'} You step out, ${who}.`,
  ];
}

function look(s: State): string {
  const f = s.flags;
  const n = num(s.at);
  if (n) {
    const wet = under(n, s.tick);
    return `The ${ORD[n - 1]} Stone. ${wet ? 'The sea is over it, and over your boots, and pulling.' : n === 3 || n === 7 ? 'It sits a little crooked on its bed.' : 'Black, flat-topped, bearded with weed, and cut across the top with grooves to give a boot something to hold.'} ${n > 1 && under(n - 1, s.tick) ? 'Behind you the stones are going under, one after another, without any fuss.' : 'The white line is nearer than it was.'}`;
  }
  switch (s.at) {
    case 'shore':
      return 'The causeway head. A paved ramp, the sand, and the first stone twenty paces out.';
    case 'landing':
      return `The landing. A shelf cut in the rock, a winch, iron rings, and steps going up. Everything is limpets and rust, and everything has been kept: the winch is greased.${s.tick >= LAND ? ' A grey cutter is tied at the rings with her sail down.' : ''}`;
    case 'cave':
      return `The boat cave. The sea breathes in and out of it. A tarred boat on a slip, a hoist rope hanging from a square hole in the roof.${s.past.boat ? ' Noll Tarbert is sitting in his own boat with his hand flat on the rock wall, as you would touch a horse.' : ''}`;
    case 'rsteps':
      return 'The rock steps. Sixty of them, cut by hand, with a chain to hold. Thrift grows in the cracks. Half-way up there is a date and two letters: A. Q.';
    case 'kitchen':
      return 'The keeper\'s kitchen. A round room with a square range in it, a kettle, a dresser of blue plates, a bed in the wall. It is warm, and smells of fish and paraffin and bread. An old woman in a man\'s jersey is sitting by the fire with a brass burner in her lap, polishing it.';
    case 'store':
      return 'The oil store. Six great tuns on trestles, a row of cans, a funnel, a measuring stick. Five of the tuns ring hollow. A square hatch in the floor has a rope going down through it.';
    case 'well':
      return `The stair well. The tower is a hollow stone pipe and the stair goes round the inside of it, up into the dark. In the floor, in the exact middle, there is an iron hatch with a ring, and round the ring a brass plate let into the stone: a small engraved cross, and the figure 0.${has(s, 'under') ? '' : ' You cannot think what it is for.'}`;
    case 'plates':
      return f.maren
        ? 'The plate room. A press, a bench, a rack of copper plates new and bright, each one a place that is not on any chart. Maren is sitting on the floor with her back to the bench and her right hand wrapped in a cloth, watching you with an expression you have never seen on her before. You think it may be pride.'
        : 'The plate room. A press, a bench under the window, gravers laid out in order of size, and a rack of copper plates, new and bright. Somebody is sitting on the floor with their back to the bench and their head down on their knees. On the map the name has been there, in this room, not moving, since you first unfolded it this morning.';
    case 'gallery':
      return `The gallery. An iron balcony round the outside of the tower, and a very long way down. ${f.shutters ? 'The storm shutters are folded back, and the great glass of the lantern stands above you open to the whole sky.' : 'Above you the lantern is boxed in with storm shutters of tarred oak, barred across.'} A bronze bell as big as a barrel hangs from a bracket over the sea, green with age. There is no rope on it. There is a lever.`;
    case 'lamp':
      return f.lit
        ? 'The lamp room. You cannot look at it. The lens turns, slowly, on a bath of quicksilver, and with every turn a bar of light as solid as a plank goes out over the bay, over the town, over the ridge, and on.'
        : `The lamp room. A cage of glass, and in the middle of it a lens taller than you are, ring within ring, like a beehive made of ice. Not a speck on it. Thirty years unlit, and polished every day.${f.guard ? ' The Warden is standing between you and the burner with his hands behind his back.' : f.filled ? ' The reservoir is full.' : ' The reservoir is dry as a bone.'}`;
    default:
      return '';
  }
}

function warden(s: State): Meeting {
  const had = holds(s, 'page');
  return {
    text: `The Warden comes up the last of the stair without hurrying, a tall tired man with ink on his finger and salt on his coat. ${s.flags.lit ? 'The light goes over his face, and away, and over it again. He does not look at you. He looks at that.' : s.past.halemet ? '"You," he says. "I said there was nothing out here. I should like you to understand that I very nearly believed it."' : '"So you are the apprentice," he says. "I have had your footprints described to me in five towns."'}`,
    acts: [
      {
        say: 'Stand where you are',
        go: (st) => {
          st.flags.hale2 = 1;
          if (had) {
            drop(st, 'page');
            st.flags.taken = 1;
          }
          return `${had ? '"You have something of mine." He takes the plate out of your jacket himself, quite gently. ' : ''}${st.flags.lit ? '"I lit that," he says. "The night I passed for surveyor. Abel Quill let me put the match to it. I was nineteen." He watches it go round. "I cannot put it out. You know that. Forty miles of coast have seen it by now." Then he turns and goes down the stair, towards the hatch with the nought on it, like a man going down to look at something he has not looked at for a long time.' : '"There is a room under this tower," he says. "I am going down to it, and I am going to finish something. You may come or not. It makes no difference." He goes on, up, towards the lamp.'}`;
        },
      },
    ],
  };
}

function acts(s: State): Act[] {
  const f = s.flags;
  const p = s.past;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  const sing = has(s, 'song4') || p.song3 || p.song2 || p.song1;
  switch (s.at) {
    case 'cave':
      add(!has(s, 'hoist'), 'Look up the hoist', (st) => {
        learn(st, 'hoist');
        return 'A square shaft through the rock, with iron rungs up one side for whoever had to free the rope. Light at the top, and the smell of oil. It comes out in a store room.';
      });
      break;
    case 'kitchen':
      add(!f.ione, 'Say good day', (st) => {
        st.flags.ione = 1;
        learn(st, 'how');
        learn(st, 'cutter');
        return `She looks at you for some time. "You are the second this week," says Ione Quill. "Before that, nobody since my father died. I was beginning to think I had made the mainland up." She holds the burner to the light. "The woman upstairs wants the lamp lit. I told her: I have one tun of oil, and I have kept it thirty years for the night somebody came and asked. Oil up to the reservoir. Shutters off. A flame. I cannot carry a can up two hundred steps now, or I would have done it for my own pleasure." She nods at the window. "And be quick. There has been a sail in the bay since noon."`;
      });
      add(f.ione && !holds(s, 'brand') && !holds(s, 'lamp') && !f.lit, 'Take a brand from the fire', (st) => {
        take(st, 'brand');
        return 'Driftwood, tarry at one end, burning with a blue salt flame. "Keep your hand round it on the gallery," says Ione Quill. "The wind up there would put out the sun."';
      });
      add(f.ione && sing && !has(s, 'song5'), 'Sing her what you have of the waysong', (st) => {
        learn(st, 'song5');
        learn(st, 'under');
        return 'You sing what you have. She listens with her eyes shut, and beats the time on the brass. "That is the light-keepers\' song," she says. "We made it for the supply boat, so the men would know the road here if the charts were ever lost. And they sang it to their children and forgot what it was for." Then, in a cracked, true voice, she gives you the end of it: "Under the light is the place it was measured; under the measure, the thing that was drowned; say what it was, and say it together, and what has been lost may be found." She opens her eyes. "There is a hatch in my stair well. I have never lifted it. It is not mine to lift."';
      });
      break;
    case 'store':
      add(!holds(s, 'oil') && !f.filled, 'Fill a can from the last tun', (st) => {
        take(st, 'oil');
        return 'The oil comes thick and gold and slow. You fill the biggest can you can lift, and then find you can only just lift it.';
      }, 1);
      break;
    case 'well':
      add(has(s, 'under'), 'Lift the hatch, and go down', (st) => {
        st.flags.out = 1;
        return '';
      });
      break;
    case 'plates':
      add(!f.maren, 'Go to her', (st) => {
        st.flags.maren = 1;
        learn(st, 'under');
        learn(st, 'datum');
        learn(st, 'wray');
        learn(st, 'how');
        return `She looks up. She is thinner, and grey in the face, and her right hand is done up in a cloth, and for a moment she does not seem to believe in you. "${st.name || 'You'}," says Maren. "I left you a map and a note that said do not follow me. Which of those did you think I meant?" Then she laughs, and it turns into something else, and you sit down on the floor beside her. She tells it quickly. This rock is the datum: the nought, the point every place in the kingdom was measured from. Under it is the first survey, cut in copper. Corvin Hale struck the rock off because of what else is down there on those plates, and she came to cut it back, and burned her hand on the acid the second night, and cannot hold a graver. "So it will have to be you." She looks past your shoulder. On the map, the prints that have walked beside you since the Hall are standing very close. "And you brought Ellis," she says, quite steadily. "Ellis Wray. My apprentice before you. I could not say that name for nine years." The map writes it.`;
      });
      add(f.maren && !f.asked, 'Ask what is on the plates downstairs', (st) => {
        st.flags.asked = 1;
        return '"A valley," says Maren. "Aldwater. Forty houses, a mill, a church. Hale surveyed the river above it for a new cut, when he was young and very good, and got one level wrong by the width of a pencil. They dug where he said. The river went where he had not said. It took a night." She flexes the bad hand. "Nobody blamed him. That is the dreadful thing. So he took the valley off the sheet, to make it tidy, and then the road that led to it, and then the people who asked where the road went. He has been tidying ever since. Ellis drew Aldwater from an old woman\'s telling, to see if it could be done. That was all Ellis did."';
      });
      break;
    case 'gallery':
      add(!f.shutters, helped(s) ? 'Unbar the storm shutters, with help' : 'Unbar the storm shutters', (st) => {
        st.flags.shutters = 1;
        return helped(st)
          ? `The bars are oak, and swollen. You take one end. ${st.flags.maren || p.said || p.trust ? 'Something you cannot see takes the other, and it lifts.' : 'Tobin takes the other, swearing in a low reverent voice at the drop.'} Eight shutters fold back like the petals of a black flower, and the glass stands clear.`
          : 'The bars are oak, and swollen, and meant for two. You get your shoulder under each in turn and heave until your eyes go dark. Eight shutters. When the last one folds back, the glass stands clear, and your hands are shaking.';
      }, helped(s) ? 1 : 2);
      add(!f.bell, 'Throw the lever on the Rock bell', (st) => {
        st.flags.bell = 1;
        return 'It takes your whole weight. The hammer swings back and falls, and the note that comes out of that bell is not a sound so much as a thing that happens to your chest. It goes out over the water like a ring from a dropped stone. A mile away, in a belfry, a rope with nothing on it jerks in an old man\'s hand. Ring when you get there, to say you are dry.';
      });
      break;
    case 'lamp':
      add(holds(s, 'oil') && !f.filled, 'Fill the reservoir', (st) => {
        drop(st, 'oil');
        st.flags.filled = 1;
        return 'You tip the can, and the oil goes down the brass throat in a long gold rope, and somewhere in the works a float rises and a little needle moves off its pin for the first time in thirty years.';
      });
      add(f.filled && f.shutters && flame(s) && !f.lit && !f.guard, 'Light the lamp', (st) => {
        st.flags.lit = 1;
        drop(st, 'brand');
        return 'You open the little door in the burner and put the flame to the wick. It catches blue, then yellow, then white, and climbs. You shut the door. For a breath it is only a bright lamp in a glass room. Then the lens takes hold of it, and gathers it, and throws it, and a blade of light goes out from Quill Rock across the whole of the bay. Down in the kitchen an old woman starts the clockwork without being asked, and the beam begins to turn. In Grey Heron, forty bricked-up windows are suddenly, plainly, facing something.';
      });
      add(f.filled && !f.lit && !f.guard && (!f.shutters || !flame(s)), 'See what is still wanting', () => `${f.shutters ? '' : 'The shutters are still barred: you could light it, and nobody would see. '}${flame(s) ? '' : 'You have nothing to light it with.'}`);
      break;
    default:
      break;
  }
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const down = 'The hatch comes up on a counterweight, as easily as a lid. Iron rungs go down into the rock, and cold air comes up, dry, smelling of copper.';
  if (!f.out)
    return {
      id: 'held',
      title: "The Warden's key",
      text: [
        'The light goes, and the sea is black, and Sergeant Brack finds you wherever you are and brings you down to the stair well with a hand on your collar.',
        `The Warden is standing by the hatch with a key. ${f.lit ? 'Every few seconds the beam goes over the window slit behind him and he shuts his eyes.' : 'The tower above him is dark.'} "I would rather you saw it," he says. "I find I should like one person to have seen it who was not me."`,
        'He unlocks the hatch. You go down in front of him.',
      ],
    };
  if (f.lit)
    return f.bell
      ? { id: 'both', title: 'Seen and heard', text: ['A light on Quill Rock, and the Rock bell ringing under it. There is not a soul on forty miles of coast who can be told tonight that there is nothing in that bay.', 'On the quay at Grey Heron they have come out of their houses and are standing in a row, not speaking, with the beam going over their faces.', down] }
      : { id: 'lit', title: 'A light on Quill Rock', text: ['The beam goes round. Out over the bay, over the roofs of Grey Heron, up the ridge to the Saddle, and on. A thing can be struck off a chart. Nobody can strike off a light.', 'You could stand and watch it all night. There is not time.', down] };
  return {
    id: 'unlit',
    title: 'Down in the dark',
    text: [
      'The lantern at the top of the tower is still dark when you put your hand to the ring. Ione Quill has kept her last tun of oil for thirty years, and will have to keep it a little longer.',
      f.maren ? 'Maren comes behind you, one-handed on the rungs.' : 'You go alone. Whoever is sitting so still in the plate room, you have not been up to see.',
      down,
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.lit ? 'The lamp on Quill Rock is lit.' : 'The lamp on Quill Rock is dark.',
    f.bell ? 'You rang the Rock bell.' : 'The Rock bell has not been rung.',
    f.maren ? 'You found Maren. She cannot hold a graver.' : 'You did not go up to Maren.',
    f.maren ? 'The map writes Ellis Wray.' : 'The one beside you still has no surname.',
    has(s, 'song5') ? 'You have the whole of the waysong.' : 'You do not have the last verse.',
    f.taken || s.past.page === 0 ? 'You are not carrying Plate 61.' : 'You still have Plate 61.',
    f.out ? 'You went down of your own accord.' : 'The Warden took you down.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return { title: "Maren's note", text: [`"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`] };
    case 'map':
      return { title: "Maren's map", text: ['It is drawing the rock as fast as you can climb it, and with a kind of greed. Stone by stone, stair by stair. It has wanted to come here since before it was yours.'] };
    case 'page':
      return { title: 'Plate 61 of the Great Atlas', text: ['A bay, ten stones, a rock and a light. In the corner, very small, the engraver\'s mark: C. H.'] };
    case 'copy':
      return { title: 'The entry for Quill Rock', text: ['"A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones."'] };
    case 'leaf':
      return { title: "A leaf from Maren's field book", text: ['"Do NOT give it your name. Give it one you can spare. I gave it mine, and I will not be able to tell you so again."'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const FURNISH: Record<string, string> = {
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`s${i + 1}`, '<path d="M20 28h32M18 38h36M22 48h28" stroke-dasharray="5 3"/>'])),
  landing: '<circle cx="40" cy="50" r="14"/><path d="M40 36v28M26 50h28"/><circle cx="110" cy="80" r="4"/><circle cx="140" cy="80" r="4"/>',
  cave: '<path d="M50 80q40-40 80 0q-40 16-80 0z"/><path d="M165 34v40" stroke-dasharray="2 4"/>',
  rsteps: row(11, (i) => `<path d="M14 ${24 + i * 14}h72"/>`),
  kitchen: '<rect x="14" y="16" width="50" height="34"/><circle cx="150" cy="96" r="14"/><rect x="120" y="14" width="64" height="16"/>',
  store: row(6, (i) => `<circle cx="${26 + (i % 3) * 36}" cy="${38 + Math.floor(i / 3) * 42}" r="14"/>`) + '<rect x="150" y="60" width="26" height="26"/>',
  well: '<circle cx="60" cy="60" r="40" stroke-dasharray="4 5"/><rect x="50" y="50" width="20" height="20"/><path d="M60 54v12M54 60h12"/>',
  plates: '<rect x="16" y="94" width="70" height="40"/><circle cx="51" cy="114" r="12"/><path d="M120 110h96" /><path d="M130 100v-18M150 100v-18M170 100v-18M190 100v-18"/>',
  gallery: '<circle cx="165" cy="55" r="30" stroke-dasharray="3 5"/><path d="M290 30q14 10 0 28q-14-18 0-28z"/>',
  lamp: '<circle cx="65" cy="65" r="26"/><circle cx="65" cy="65" r="16"/><circle cx="65" cy="65" r="6"/>',
};

export const ROCK: Chapter = {
  id: 'rock',
  n: 9,
  name: 'Quill Rock',
  heading: 'Ten stones, and a dark light',
  goal: 'Cross before the tide does. Then find who is on the rock, and get the lamp lit before the Warden lands: oil, shutters, and a flame.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: (past) => (past.boat ? ['cave', 'landing'] : ['shore', ...Array.from({ length: 10 }, (_, i) => `s${i + 1}`), 'landing']),
  start: (past) => ({
    at: past.boat ? 'cave' : 'shore',
    tick: past.boat ? 4 : 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page ? ['page'] : []), ...(past.copied ? ['copy'] : []), ...(past.camp ? ['leaf'] : []), ...(past.lamp ? ['lamp'] : [])],
    know: [...(past.song4 ? ['song4'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The sun is on the water. ${left} ${left === 1 ? 'step' : 'steps'} of daylight.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s, step) {
    let said = '';
    const f = s.flags;
    const n = step.to ? num(step.to) : 0;
    if (n && step.from !== `s${n + 1}`) {
      if ((n === 3 || n === 7) && !has(s, 'song4')) {
        s.tick += 1;
        said += n === 3 ? 'The stone tips. It goes over under you like a plate on a table edge, and you are in to the knee in a pool of cold sea, and have to haul yourself back on. It costs you a step. ' : 'The stone cracks: a long flake of it slides off under your foot and you go down hard on one hand. It costs you a step. ';
      } else if ((n === 3 || n === 7) && !f[`tip${n}`]) {
        f[`tip${n}`] = 1;
        said += n === 3 ? 'The third will tip you. You step on the landward edge, where the verse does not say but the grooves do, and it stays. ' : 'The seventh will crack. You go round the rim of it on your toes. ';
      }
      if (n >= 6 && !holds(s, 'lamp') && (s.past.missed || s.tick >= 8)) {
        s.tick += 1;
        said += 'You cannot see the grooves. You feel for them with your foot, like a blind man on a stair, and it is slow. ';
      }
    }
    const on = num(s.at);
    if (on && under(on, s.tick) && !f.wet) {
      f.wet = 1;
      if (holds(s, 'copy')) drop(s, 'copy');
      said += 'The sea has caught you up. It comes over the stone and over your boots and up to your knees, cold as iron, and tries your feet. Whatever paper was in your pocket is pulp. Go on. There is no going back. ';
    }
    if (s.tick >= LAND && !f.sail) {
      f.sail = 1;
      said += 'Below, at the landing, a sail comes down with a rattle. A grey cutter. Somebody steps ashore who does not need a hand. ';
    }
    if (s.tick >= LAND + 6 && !f.lit && !f.guard) {
      f.guard = 1;
      said += 'The Warden has reached the lamp room. It will not be lit now unless he lights it. ';
    }
    if (here(s, 'hale') && s.tick >= LAND && !s.hidden && !f.hale2) return { said: said.trim() || undefined, meeting: warden(s) };
    if (said) return { said: said.trim() };
  },
  // The tide only shuts the way behind you. Nobody is left standing on a stone with nowhere to go.
  gone: (d, s) => {
    const a = num(d.a);
    const b = num(d.b);
    if (d.a === 'shore') return s.at === 's1' && under(1, s.tick);
    return !!a && !!b && s.at === d.b && under(a, s.tick);
  },
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      lit: f.lit ? 1 : 0,
      bell: f.bell ? 1 : 0,
      maren: f.maren ? 1 : 0,
      said: f.maren || s.past.said ? 1 : 0,
      wray: f.maren ? 1 : 0,
      song5: has(s, 'song5') ? 1 : 0,
      held: f.out ? 0 : 1,
      lamp: holds(s, 'lamp') ? 1 : 0,
      page: holds(s, 'page') ? 1 : 0,
      asked: f.asked ? 1 : 0,
    };
  },
  assumed: { lit: 1, bell: 0, maren: 1, wray: 1, song5: 0, held: 0, asked: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    size: [2000, 1064],
    furnish: FURNISH,
    ornaments: () =>
      `<path d="M22 600C60 640 90 720 60 1040H22Z" fill="#d8c08c" opacity="0.5"/><path d="M22 600C60 640 90 720 60 1040" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.6" filter="url(#hand)"/>
       <path d="M1080 660C1120 520 1380 380 1560 220C1640 60 1860 40 1920 240C1960 420 1900 640 1740 820C1600 960 1200 1000 1090 940C1040 860 1050 740 1080 660Z" fill="#d8c08c" opacity="0.45"/>
       <path d="M1080 660C1120 520 1380 380 1560 220C1640 60 1860 40 1920 240C1960 420 1900 640 1740 820C1600 960 1200 1000 1090 940C1040 860 1050 740 1080 660Z" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.6" filter="url(#hand)"/>` +
      waves(120, 120, 1040, 560) +
      waves(120, 880, 1040, 1030) +
      `<path d="M22 60H1040V1040H22Z" fill="${WATER}" opacity="0.07"/>` +
      `<path d="M108 660${Array.from({ length: 10 }, (_, i) => `L${150 + i * 96} ${730 + Math.round(60 * Math.sin(i * 0.7))}`).join('')}L1110 750" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="2 7" opacity="0.55"/>` +
      rose(520, 330, 40) +
      plate(50, 40, 'Quill Rock', 'the causeway, the rock and the light') +
      `<text x="66" y="600" font-size="13" font-style="italic" fill="${INK}" opacity="0.7">Grey Heron</text>`,
    labels: '<text x="420" y="960">THE SANDS AT LOW WATER</text><text x="1700" y="960">THE ROCK</text>',
  },
};

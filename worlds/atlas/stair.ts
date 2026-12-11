import { INK, plate, rose, row } from './draw';
import { has, holds, learn } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter seven: the Listeners' Stair.
 *
 * Ten landings up a bare ridge, and on every second one a Listener: a stone
 * toll-keeper that sleeps and wakes by turns, and when it is awake asks the
 * name of whoever is standing in front of it, and keeps the name for good.
 * There is nowhere on a stair to hide. The business of the chapter is to get
 * to the top having given away as little as can be managed: best nothing,
 * next best a name you can spare, and at the worst your own.
 */

const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
/** Where each row of the stair is drawn: the foot is lowest on the sheet. */
const rowY = (r: number) => 1480 - r * 120;
const landing = (n: number): Place => ({ id: `l${n}`, name: `The ${ORD[n - 1]} Landing`, x: n % 2 ? 420 : 560, y: rowY(n), w: 220, h: 80, kind: 'yard', floor: 'slate' });

const PLACES: Place[] = [
  { id: 'foot', name: 'The Foot of the Stair', x: 520, y: rowY(0), w: 300, h: 80, kind: 'yard', floor: 'grass' },
  ...Array.from({ length: 10 }, (_, i) => landing(i + 1)),
  { id: 'saddle', name: 'The Saddle', x: 380, y: rowY(11), w: 300, h: 80, kind: 'yard', floor: 'grass' },
  { id: 'spring', name: 'The Drip', x: 290, y: rowY(1), w: 130, h: 80, kind: 'yard' },
  { id: 'cell', name: "The Hermit's Cell", x: 230, y: rowY(3) - 15, w: 160, h: 110, kind: 'cave' },
  { id: 'niche', name: 'The Keeping Niche', x: 670, y: rowY(5) - 15, w: 160, h: 110, kind: 'cave' },
  { id: 'ledge', name: 'The Gull Ledge', x: 250, y: rowY(7), w: 170, h: 80, kind: 'yard' },
];

const DOORS: Door[] = [
  { a: 'foot', b: 'l1' },
  ...Array.from({ length: 9 }, (_, i) => ({ a: `l${i + 1}`, b: `l${i + 2}` })),
  { a: 'l10', b: 'saddle' },
  { a: 'spring', b: 'l1' },
  { a: 'cell', b: 'l3' },
  { a: 'l5', b: 'niche' },
  { a: 'ledge', b: 'l7' },
  { a: 'cell', b: 'ledge', secret: 'track', path: [[320, rowY(3) - 10], [300, rowY(5)], [340, rowY(7) + 80]] },
];

const KNOW: Record<string, string> = {
  track: "A goat track goes from the hermit's door up to the gull ledge. It misses the Fourth and Sixth Landings altogether.",
  count: 'Each Listener wakes for three steps and sleeps for three, and each a little out of step with the one below it. The map shows which are asleep.',
  gulls: 'When the gulls go quiet, every Listener on the Stair is asleep at once. It lasts two steps, and comes round every ten.',
  keeps: 'A name given to the Stair is kept. Whoever gave it has a hard time saying it afterwards. A Listener that has been given a name is satisfied, and asks nothing more of anyone.',
  stairwarn: "Maren's leaf: do not give the Stair your name. Give it one you can spare.",
  ellis: 'One of the names the Stair is keeping is Ellis, given by a child, carefully, a long time ago. When it was said, the footprints beside yours stopped dead.',
  song2: 'The second verse of the waysong: "Ask of the stair how many are sleeping; tread on the odd and never the even; give them a name that you can spare them; and go up blind when the gulls go quiet."',
  song1: 'The first verse of the waysong.',
  song3: 'The third verse of the waysong.',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  copy: 'A fair copy of the entry for Quill Rock',
  leaf: "A leaf from Maren's field book",
  peg: "A surveyor's peg",
};

const DAY = 30;
/** Two steps in every ten the gulls are quiet, and all the Listeners sleep. */
const quiet = (tick: number) => tick % 10 >= 8;
/** Whether the k-th Listener, counting from the bottom, is awake. */
const awake = (k: number, tick: number) => !quiet(tick) && (tick + k * 2) % 6 < 3;
const fed = (s: State, k: number) => !!s.flags[`fed${k}`];
/** The Listener on this landing, if it has one: 1 to 5. */
const listenerAt = (id: string) => (/^l\d+$/.test(id) && Number(id.slice(1)) % 2 === 0 ? Number(id.slice(1)) / 2 : 0);

const WALKERS: Walker[] = [
  ...Array.from({ length: 5 }, (_, i) => ({ id: `lis${i + 1}`, name: `The ${ORD[i]} Listener`, round: [`l${(i + 1) * 2}`] })),
  { id: 'tally', name: 'Sister Tally', round: ['foot'] },
  { id: 'anselm', name: 'Brother Anselm', round: ['cell'] },
  { id: 'tobin', name: 'Tobin Reck', round: ['foot'] },
  { id: 'nameless', name: null, round: ['foot'] },
];
const ROAMERS: Roamer[] = [
  { id: 'goat1', name: null, kind: 'hoof', mood: 'potter', round: ['ledge', 'cell', 'ledge'], hold: 4, note: 'A goat with a broken horn looks at you from a rock no wider than a plate, chewing. It has never used the steps in its life.' },
  { id: 'goat2', name: null, kind: 'hoof', mood: 'potter', round: ['ledge'], hold: 1 },
  { id: 'gull1', name: null, kind: 'bird', mood: 'hop', round: ['ledge'], hold: 1 },
  { id: 'gull2', name: null, kind: 'bird', mood: 'hop', round: ['ledge', 'l7', 'ledge', 'saddle'], hold: 3 },
  { id: 'gull3', name: null, kind: 'bird', mood: 'hop', round: ['saddle'], hold: 1 },
  { id: 'lizard', name: null, kind: 'mouse', mood: 'scurry', round: ['spring', 'l1'], hold: 4 },
  { id: 'raven', name: 'Grip', kind: 'bird', mood: 'hop', round: ['foot', 'l1', 'foot'], hold: 5, note: 'Grip, Sister Tally\'s raven, says "How many? How many?" and does not wait to be told.' },
];

function whereIs(id: string, _tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.past.trust ? s.at : (s.trail[s.trail.length - 2] ?? s.at);
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[0];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4, name: s.flags.said ? 'Ellis' : undefined };
  if (id.startsWith('lis')) {
    const k = Number(id.slice(3));
    return { kind: 'big', mood: 'still', pace: 0.15, tag: fed(s, k) ? 'saying a name over' : awake(k, s.tick) ? 'listening' : 'asleep' };
  }
  if (id === 'tally') return { kind: 'stick', mood: 'still', pace: 0.3 };
  return { kind: 'bare', mood: 'still', pace: 0.3 };
}

const HOURS = ['Early, and the stone is cold', 'Morning on the ridge', 'Noon, and no shade', 'The afternoon wind', 'The sun is on the sea'];
const hour = (tick: number): string => (tick >= DAY ? 'Dark' : HOURS[Math.floor(tick / 6)]);

function opening(who: string, past: Record<string, number>): string[] {
  return [
    past.late ? 'You are a day behind. The wall of the wood is at your back and the ridge is in front of you, bare and grey, with the morning just getting onto it.' : 'The wall of the wood is at your back, and the ridge is in front of you, bare and grey, with the morning just getting onto it.',
    'There are steps cut in it. Ten flights, each with a landing, going up in zigzags to a notch against the sky. On every second landing something is sitting in a niche. From here they look like statues. On the map they are footprints, very large, not moving, each with a name: the First Listener, the Second, the Third.',
    past.stairwarn
      ? 'It listens, she wrote, and keeps what it hears. Do not give it your name. Give it one you can spare.'
      : past.song2
        ? 'Tread on the odd and never the even, the stoker sang. Give them a name that you can spare them. It was only a shovelling song, on the train.'
        : 'Nobody has told you anything about this place but its name.',
    `At the bottom, on a stool, an old woman in grey is counting something on her fingers. She does not look up, ${who}. "How many?" says a raven.`,
  ];
}

/** How the Listener above or on this landing is doing, in words. */
function state(s: State, k: number): string {
  if (k < 1 || k > 5) return '';
  return fed(s, k) ? `The ${ORD[k - 1]} Listener is saying a name over to itself and will not trouble you.` : awake(k, s.tick) ? `The ${ORD[k - 1]} Listener has its head up.` : `The ${ORD[k - 1]} Listener has its chin on its chest.`;
}

function look(s: State): string {
  const f = s.flags;
  const hush = quiet(s.tick) ? ' The gulls are quiet.' : '';
  const m = /^l(\d+)$/.exec(s.at);
  if (m) {
    const n = Number(m[1]);
    if (n % 2 === 0) {
      const k = n / 2;
      return `The ${ORD[n - 1]} Landing. A niche in the rock, and in the niche the ${ORD[k - 1]} Listener: a seated figure twice your height, grey, worn smooth, with one ear turned to the stair. ${fed(s, k) ? 'Its lips are moving. It has what it wanted.' : awake(k, s.tick) ? 'Its head is up.' : 'It is asleep. You can hear it breathing, very slowly, like the sea in a cave.'}${hush}`;
    }
    const side = n === 1 ? ' Water drips somewhere to the left.' : n === 3 ? ' A doorway is cut in the rock to the left, with a sack hung across it.' : n === 5 ? ' To the right a slot in the rock goes back into the dark.' : n === 7 ? ' To the left a ledge runs out along the cliff, white with gulls.' : '';
    return `The ${ORD[n - 1]} Landing. Bare stone, a low wall, and the wind. Nothing sits here.${side} ${state(s, (n + 1) / 2)}${hush}`;
  }
  switch (s.at) {
    case 'foot':
      return `The foot of the Stair. Turf, a wall, the first step worn into a bowl by feet that stopped coming a long time ago. Sister Tally sits on a three-legged stool with her back to the ridge, counting on her fingers. ${state(s, 1)}${hush}`;
    case 'spring':
      return 'The Drip. Water comes out of a crack in the rock one drop at a time into a stone cup somebody has put there, and it has taken all night to fill. A lizard is asleep on the rim.';
    case 'cell':
      return 'The hermit\'s cell. A hole in the rock the size of a cupboard: a shelf to sleep on, a crock, a slate on a nail. Brother Anselm is thin and brown and barefoot and has not, as far as anyone knows, spoken in forty years. He nods to you, and points at the slate.';
    case 'niche':
      return 'The Keeping Niche. A slot in the rock, cold, no wider than your shoulders, going back further than the light. The walls are covered in small scratches, close together, like the tally in a prison. If you hold your breath the stone is not quite silent.';
    case 'ledge':
      return `The Gull Ledge. A shelf of rock along the cliff, white with droppings, loud with birds, and a long way up. A goat track comes onto it from below. ${quiet(s.tick) ? 'The gulls are all sitting, facing the same way, and not one of them is making a sound.' : 'The noise is tremendous.'}`;
    case 'saddle':
      return s.past.restored
        ? 'The Saddle. The top. The wind comes over it like water. Below you the land falls away to a grey sea, a bay, a huddle of roofs that must be Grey Heron, and a mile out, small and exact, a rock with a tower on it. You can look straight at it. Since Vell, anybody can.'
        : `The Saddle. The top. The wind comes over it like water. Below you the land falls away to a grey sea, a bay, and a huddle of roofs that must be Grey Heron. Out in the bay there is a place your eye will not stay on. You look at it and find you are looking at the water beside it.${f.said ? ' Somebody beside you is looking at it too, and has no trouble.' : ''}`;
    default:
      return '';
  }
}

/** A Listener is awake, and you are in front of it. */
function challenged(s: State, k: number): Meeting {
  const f = s.flags;
  const p = s.past;
  const pass = (st: State) => {
    st.flags[`fed${k}`] = 1;
    learn(st, 'keeps');
  };
  const list: Act[] = [];
  if ((p.trust || f.trusted) && !f.shield)
    list.push({
      say: 'Stand quite still, and let the one beside you step in front',
      go: (st) => {
        st.flags.shield = 1;
        return 'You do not move. On the map the prints with no name walk round you and stop between you and the niche. The great head turns, and listens, and listens. There is somebody there. It can tell that. But there is nothing to ask for: you cannot take a name from one who has none. Very slowly the chin goes down again. You go past on your toes. It will not work twice. It knows the trick now.';
      },
    });
  if (!f.gaveHale)
    list.push({
      say: "Give it the Warden's name",
      go: (st) => {
        st.flags.gaveHale = 1;
        pass(st);
        return `"Corvin Hale," you say, as clearly as you can. The Listener takes it. You feel it go, like a coin dropped down a well. "Corvin Hale," it says, in a voice like a millstone, and then again, more quietly, and again. It has had that name before, you think, from the way it settles to it: a long time ago, and given proudly. It did not expect to be given it twice.`;
      },
    });
  if (p.quince && !f.gaveQuince)
    list.push({
      say: "Give it Mr Quince's name",
      go: (st) => {
        st.flags.gaveQuince = 1;
        pass(st);
        return '"Quince," you say. "A dealer in lost things. He has three keys." The Listener turns it over. "Quince," it says, doubtfully, as you might taste something, and then seems to find it will do. A hundred miles away, at a table with a dark cloth, a man who has taken a letter of a great many names puts his hand suddenly to his mouth.';
      },
    });
  if (p.ally && !f.gaveTobin)
    list.push({
      say: 'Let Tobin give it his middle name',
      go: (st) => {
        st.flags.gaveTobin = 1;
        pass(st);
        return `"I have one I never use," says Tobin, rather white. "It was my great-uncle's and I have always hated it." He steps up to the niche and says, loudly, "Aloysius." The Listener takes it. "Aloysius," it says, with what sounds like satisfaction. Tobin breathes out. "Good riddance," he says. "Do not ever tell anyone that was in there."`;
      },
    });
  if (!f.gaveOwn)
    list.push({
      say: 'Give it your own name',
      go: (st) => {
        st.flags.gaveOwn = 1;
        pass(st);
        return `You say it. ${p.letter ? 'The short one, the one the map writes now. The Listener weighs it and seems to find it light, and takes it all the same.' : 'It is the only one you have.'} "${st.name}," says the Listener, in a voice like a millstone, and then again, and again, turning it over. You try to say it after it, to be sure it is still yours, and your tongue goes to the place and finds it smooth, like a tooth that has come out.`;
      },
    });
  list.push({
    say: 'Say nothing',
    go: (st) => {
      st.at = `l${k * 2 - 1}`;
      st.tick += 1;
      return 'You shut your mouth and keep it shut. The Listener waits. Then it breathes out, once, a long cold breath that smells of wet slate, and you are standing on the landing below with your hair blown flat, and no notion of how you came down the flight.';
    },
  });
  return {
    text: `The great grey head comes up. The ear turns. You cannot have made a sound, and it has heard you. "Name," says the ${ORD[k - 1]} Listener. It is not a question, or a threat. It is what it is for.`,
    acts: list,
  };
}

function acts(s: State): Act[] {
  const f = s.flags;
  const p = s.past;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  add(has(s, 'ellis') && !f.said, 'Say "Ellis" to the one beside you', (st) => {
    st.flags.said = 1;
    st.flags.trusted = 1;
    return 'You say it quietly, not to the stone, to the air at your shoulder. Nothing happens for the space of a breath. Then, on the map, beside the prints that have had nothing beside them for as long as you have carried it, a letter comes up out of the parchment as a thing comes up through water. E. Then, slowly, as if it were being remembered rather than written: l, l, i, s. It does not go on. There is more of the name than that, somewhere. But the gulls have stopped, and somebody you cannot see is standing very close to you, and you think they are crying.';
  });
  switch (s.at) {
    case 'foot':
      add(true, 'Ask how many are sleeping', (st) => {
        learn(st, 'count');
        const left = [1, 2, 3, 4, 5].filter((k) => !fed(st, k));
        const n = left.filter((k) => !awake(k, st.tick)).length;
        return left.length
          ? `She has it ready. "${n === left.length ? 'All of them' : n === 0 ? 'Not one' : `${['', 'One', 'Two', 'Three', 'Four'][n]}`}, this minute. Ask me again in a minute and it will be different." She holds up three fingers, then folds them. "Three awake and three asleep, each one, and each a bit behind the one below, like a row of men mowing. I have counted them sixty years. Your map will show you. It is cleverer than I am."`
          : '"It does not matter now," says Sister Tally. "They are all fed. I never thought to see it."';
      });
      add(!f.who, 'Ask what the Listeners are', (st) => {
        st.flags.who = 1;
        learn(st, 'keeps');
        return `"Toll-keepers. This was the only road to the coast, once, and the toll was your name, for the record: who went down to the sea and who came back." She counts a finger. "Then the place at the bottom was taken off the charts, and nobody came, and they went on sitting. Stone will, if you leave it long enough. They still want what they were set to want. Give one a name and it is content, and lets the world go by. But it keeps the name. You will not get it back by asking."`;
      });
      break;
    case 'spring':
      add(!f.drank, 'Drink', (st) => {
        st.flags.drank = 1;
        return 'One cupful, a night\'s worth, very cold, tasting of iron. The lizard watches you take it. You put the cup back under the drip, because somebody will be glad of it tomorrow.';
      });
      break;
    case 'cell':
      add(!has(s, 'track'), 'Read the slate', (st) => {
        learn(st, 'track');
        learn(st, 'keeps');
        return 'He has written it out before, you can tell: the chalk is worn into the grooves. "I said my name on the Sixth Landing when I was a young man and a fool. It has it still. I have not been able to say it since, nor much else. Do not do as I did." Under that, a drawing: his door, a dotted line going up the cliff, a ledge with birds on it. "The goats do not pay toll."';
      });
      add(has(s, 'track') && !f.thanked, 'Write THANK YOU on the slate', (st) => {
        st.flags.thanked = 1;
        return 'He reads it, and rubs it out with his sleeve, and writes underneath, in a hurry, as if it had been waiting forty years for somebody to ask: "It was ANSELM. I can write it. I cannot say it. If you are ever up there with a name to spare, the Sixth is the one that has mine."';
      });
      break;
    case 'niche':
      add(!f.heard, 'Put your ear to the stone', (st) => {
        st.flags.heard = 1;
        const mine = p.initial || p.trust || st.flags.trusted;
        if (mine) learn(st, 'ellis');
        return `Names. Hundreds, one under another, each in the voice that gave it. A carter. A bride. A young man, loud and pleased with himself: "Corvin Hale. Surveyor." A woman, four days ago, tired: "Maren." ${st.flags.gaveOwn ? 'Your own, in your own voice, which is horrible. ' : ''}And very far down, a child's voice, saying it carefully, the way you do when you have only just learned to: "Ellis." ${mine ? 'On the map, the prints beside yours stop as if they had walked into a wall.' : 'You do not know why that one stays with you.'}`;
      });
      break;
    case 'ledge':
      add(!has(s, 'gulls'), 'Watch the gulls', (st) => {
        learn(st, 'gulls');
        const wait = (8 - (st.tick % 10) + 10) % 10;
        return `They scream for a long while and then, all together, they stop, as if a door had been shut on them. And in the stop you can hear, from every second landing, up and down the whole ridge, the same slow breathing. All asleep at once. It does not last: two of your steps, and the birds are up again. ${quiet(st.tick) ? 'It is happening now.' : `By your count it comes round every ten, and the next is ${wait === 1 ? 'one step' : `${wait} steps`} off.`}`;
      });
      break;
    case 'saddle':
      add(true, 'Go over the Saddle, and down to the sea', (st) => {
        st.flags.out = 1;
        return '';
      });
      break;
    default:
      break;
  }
  return out;
}

const spared = (s: State) => !!(s.flags.gaveHale || s.flags.gaveQuince || s.flags.gaveTobin);
/** Whether the Stair has the reader's own name by the end of it. */
const own = (s: State) => !!s.flags.gaveOwn || (!s.flags.out && !(s.past.trust || s.flags.trusted));

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const down = 'The path on the far side is not steps. It is a sheep track, and it goes down in long easy loops through heather to the roofs of Grey Heron, and the sea.';
  if (!f.out)
    return {
      id: 'benighted',
      title: 'A night on the Stair',
      text: [
        'The sun goes into the sea on the far side of the ridge, where you cannot see it, and the stone goes cold in a minute. You cannot climb this in the dark. You wedge yourself into the corner of a landing with the map inside your jacket, and sleep.',
        own(s) && !f.gaveOwn
          ? 'People talk in their sleep. You wake at grey light with a Listener\'s head turned towards you from the landing above, and your own name going round and round in a voice like a millstone. You try to say it, and cannot find the place.'
          : f.gaveOwn
            ? 'In the night the one that has your name says it over, and over, and you lie and listen to it.'
            : 'You wake once in the night. Something is sitting between you and the stair, quite still, keeping the wind off. In the morning every Listener is asleep, and you go up past them in your socks.',
        down,
      ],
    };
  if (f.gaveOwn)
    return {
      id: 'kept',
      title: 'The Stair has your name',
      text: [
        'You come over the top with the wind in your face, and somebody a long way below you is saying your name in a voice like a millstone, and will be saying it when you are old.',
        'You know who you are. That has not gone. But when you try to say it aloud there is a smooth place where it was, and you find you have to come at it sideways, by way of other words.',
        down,
      ],
    };
  if (spared(s))
    return {
      id: 'spared',
      title: 'A name you could spare',
      text: [
        `You come over the top with the wind in your face. Behind you, going down in zigzags, ${f.gaveHale ? 'a stone voice is saying "Corvin Hale" to nobody, patiently, and will be for a hundred years. You wonder if he will feel it. You find you hope so.' : 'a stone voice is turning over a name that was never yours to lose.'}`,
        'You gave the Stair something. Not yourself. Maren gave it herself, and you understand now why her leaf said she would not be able to tell you so again.',
        down,
      ],
    };
  return {
    id: 'unheard',
    title: 'Past them all, asleep',
    text: [
      'You come over the top with the wind in your face, and not one of them heard you.',
      'Ten flights, five Listeners, and you gave the Stair nothing at all: not your name, not anybody\'s. You watched the map, and you counted, and you put your feet down when the breathing was slow. It is the neatest piece of work you have ever done, and there is nobody to show it to but the one who walked up beside you.',
      down,
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    own(s) ? 'The Stair has your name. You cannot say it aloud.' : 'The Stair does not have your name.',
    f.gaveHale ? "The Stair has the Warden's name, for the second time." : "You did not give the Stair the Warden's name.",
    f.said ? 'The map writes Ellis beside the prints that had no name.' : has(s, 'ellis') ? 'You have heard the name Ellis, and have not said it.' : 'You do not know what the nameless one was called.',
    f.out ? 'You came over the Saddle by daylight.' : 'You spent the night on the Stair.',
    has(s, 'gulls') ? 'You know what it means when the gulls go quiet.' : 'You never learned what the gulls were for.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return { title: "Maren's note", text: [`"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`] };
    case 'map':
      return {
        title: "Maren's map",
        text: [
          'It has drawn the Stair as a mason would, flight by flight, and has had to turn itself the long way up to get it on.',
          s.flags.said ? 'Beside the prints that walk with yours it now writes: Ellis. It has left a space after, as you leave a space for a word you mean to look up.' : 'Beside each Listener it writes whether it is asleep. It does not like them. The ink is thinner there.',
        ],
      };
    case 'leaf':
      return { title: "A leaf from Maren's field book", text: ['"The Stair is next. It listens, and it keeps what it hears. Do NOT give it your name. Give it one you can spare. I gave it mine, and I will not be able to tell you so again."'] };
    case 'page':
      return { title: 'Plate 61 of the Great Atlas', text: ['The west coast, a bay, ten stones, a rock and a light. From the top of this ridge you will be able to hold it up against the real thing.'] };
    case 'copy':
      return { title: 'The entry for Quill Rock', text: ['"A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones."'] };
    case 'peg':
      return { title: "A surveyor's peg", text: ['Ash, a foot long, red at the top, numbered 114, stamped with a small H.'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const bare = '<path d="M14 66h192" stroke-dasharray="3 6"/>';
const seat = '<path d="M150 12h56v56h-56z"/><circle cx="178" cy="40" r="17"/><circle cx="178" cy="40" r="7"/><path d="M196 34q8 6 0 12"/>';
const FURNISH: Record<string, string> = {
  foot: '<rect x="30" y="34" width="14" height="14"/><path d="M90 10v60M110 10v60M130 10v60" stroke-dasharray="2 5"/>',
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`l${i + 1}`, i % 2 ? seat : bare])),
  saddle: '<path d="M20 60q60-50 130-10t130-6" /><path d="M150 20v16m-7-8h14"/>',
  spring: '<circle cx="40" cy="44" r="9"/><circle cx="40" cy="44" r="4"/><path d="M40 12v18" stroke-dasharray="1 4"/>',
  cell: '<rect x="40" y="70" width="54" height="18"/><circle cx="118" cy="76" r="7"/>',
  niche: row(16, (i) => `<path d="M${40 + (i % 8) * 11} ${44 + Math.floor(i / 8) * 26}v12"/>`),
  ledge: row(6, (i) => `<path d="M${18 + i * 24} ${30 + (i % 2) * 22}l5-5l5 5"/>`),
};

/** The side of a hill, as old maps draw it: short strokes running downhill. */
const hachures = (x0: number, x1: number, y0: number, y1: number, lean: number): string => {
  let out = '';
  for (let y = y0; y < y1; y += 26) for (let x = x0 + ((y / 26) % 2) * 9; x < x1; x += 18) out += `M${x} ${y}l${lean} 15`;
  return `<path d="${out}" stroke="${INK}" stroke-width="0.9" fill="none" opacity="0.3" filter="url(#hand)"/>`;
};

export const STAIR: Chapter = {
  id: 'stair',
  n: 7,
  name: "The Listeners' Stair",
  heading: 'Ten flights, and who sits on them',
  goal: 'Get to the top before dark. A Listener that is awake when you stand in front of it will ask for a name, and keep it. The map shows which are asleep.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  // The whole stair can be seen from the bottom of it. What is off to the side cannot.
  ink: () => ['foot', ...Array.from({ length: 10 }, (_, i) => `l${i + 1}`), 'saddle'],
  start: (past) => ({
    at: 'foot',
    tick: 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page ? ['page'] : []), ...(past.copied ? ['copy'] : []), ...(past.camp ? ['leaf'] : []), ...(past.saved ? ['peg'] : [])],
    know: [...(past.stairwarn ? ['stairwarn'] : []), ...(past.song2 ? ['song2'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The shadow of the ridge is a long way out over the wood. ${left} ${left === 1 ? 'step' : 'steps'} to dark.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    let said = '';
    if (s.tick % 10 === 8 && s.flags.hush !== s.tick) {
      s.flags.hush = s.tick;
      said += has(s, 'gulls') ? 'The gulls have gone quiet. Every Listener on the Stair is asleep. ' : 'All at once the gulls stop, as if a door had been shut on them. ';
    } else if (s.tick % 10 === 0 && s.tick > 0 && s.flags.hush !== s.tick) {
      s.flags.hush = s.tick;
      said += 'The gulls are up again, screaming. ';
    }
    const k = listenerAt(s.at);
    if (k && !fed(s, k) && awake(k, s.tick)) return { said: said.trim() || undefined, meeting: challenged(s, k) };
    if (k && !fed(s, k) && !s.flags[`crept${k}`]) {
      s.flags[`crept${k}`] = 1;
      said += `You come up onto the landing with your boots in your hand. The ${ORD[k - 1]} Listener does not stir. `;
    }
    if (said) return { said: said.trim() };
  },
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      stairname: own(s) ? 1 : 0,
      halename: f.gaveHale ? 1 : 0,
      ellis: has(s, 'ellis') ? 1 : 0,
      said: f.said ? 1 : 0,
      trust: f.said || s.past.trust ? 1 : 0,
      benighted: f.out ? 0 : 1,
      page: holds(s, 'page') ? 1 : 0,
    };
  },
  assumed: { stairname: 0, halename: 1, ellis: 0, said: 0, benighted: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    size: [1100, 1660],
    furnish: FURNISH,
    ornaments: () =>
      hachures(60, 250, 240, 1560, -7) +
      hachures(820, 1040, 240, 1560, 7) +
      rose(960, 130, 34) +
      plate(50, 40, "The Listeners' Stair", 'from the wood wall to the Saddle') +
      `<text x="600" y="1626" text-anchor="middle" font-size="13" font-style="italic" fill="${INK}" opacity="0.7">the wall of the Wandering Wood</text><text x="530" y="140" text-anchor="middle" font-size="13" font-style="italic" fill="${INK}" opacity="0.7">over, and down to Grey Heron</text>`,
    labels: '<text x="840" y="1520">THE RIDGE</text>',
  },
};

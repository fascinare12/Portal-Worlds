import { INK, WATER, houses, plate, rose, row, waves } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter eight: Grey Heron.
 *
 * A fishing town with its back to a bay, and in the bay a rock nobody in the
 * town can look at. The causeway to it is dry for a short while at the
 * lowest tide of the day. The business of the chapter is to be standing at
 * the head of it then, with a light, before the Warden's coach comes down
 * the hill and his men are put along the sea wall.
 */

const PLACES: Place[] = [
  { id: 'track', name: 'The Sheep Track', x: 620, y: 40, w: 80, h: 110, kind: 'street', floor: 'grass' },
  { id: 'high', name: 'High Street', x: 620, y: 150, w: 80, h: 300, kind: 'street', floor: 'cobble', hide: 'in the mouth of an alley' },
  { id: 'cross', name: 'The Cross', x: 420, y: 450, w: 480, h: 90, kind: 'street', floor: 'cobble', hide: 'behind the horse trough' },
  { id: 'chapel', name: 'Nine Bells Chapel', x: 440, y: 290, w: 160, h: 160, kind: 'house', hide: 'in the box pew at the back' },
  { id: 'belfry', name: 'The Belfry', x: 350, y: 320, w: 90, h: 90 },
  { id: 'tide', name: 'The Tide Office', x: 720, y: 300, w: 160, h: 150, kind: 'house' },
  { id: 'inn', name: 'The Blind Gull', x: 250, y: 430, w: 170, h: 130, kind: 'house', hide: 'in the settle by the chimney' },
  { id: 'school', name: 'The Dame School', x: 900, y: 430, w: 170, h: 130, kind: 'house' },
  { id: 'fore', name: 'Fore Street', x: 620, y: 540, w: 80, h: 200, kind: 'street', floor: 'cobble', hide: 'in a doorway, flat to the wood' },
  { id: 'quay', name: 'The Quay', x: 200, y: 740, w: 900, h: 70, kind: 'street', floor: 'boards', hide: 'behind a stack of crab pots' },
  { id: 'sheds', name: 'The Net Sheds', x: 220, y: 610, w: 180, h: 130, kind: 'house', hide: 'under a tarred sail' },
  { id: 'chandler', name: "Arrow's Chandlery", x: 760, y: 610, w: 180, h: 130, kind: 'house' },
  { id: 'mole', name: 'The Mole', x: 1100, y: 740, w: 200, h: 70, kind: 'street', floor: 'boards' },
  { id: 'steps', name: 'The Sea Steps', x: 1220, y: 810, w: 80, h: 80, kind: 'yard' },
  { id: 'wall', name: 'The Sea Wall', x: 60, y: 740, w: 140, h: 70, kind: 'street', floor: 'cobble' },
  { id: 'gate', name: 'The Rock Gate', x: 60, y: 810, w: 100, h: 80 },
  { id: 'strand', name: 'The Strand', x: 60, y: 890, w: 300, h: 80, kind: 'yard', floor: 'sand', hide: 'under the overhang of the wall' },
  { id: 'head', name: 'The Causeway Head', x: 360, y: 890, w: 160, h: 80, kind: 'yard', floor: 'sand' },
];
const DOORS: Door[] = [
  { a: 'track', b: 'high' },
  { a: 'high', b: 'cross' },
  { a: 'cross', b: 'chapel' },
  { a: 'chapel', b: 'belfry' },
  { a: 'cross', b: 'tide' },
  { a: 'cross', b: 'inn' },
  { a: 'cross', b: 'school' },
  { a: 'cross', b: 'fore' },
  { a: 'fore', b: 'quay' },
  { a: 'quay', b: 'sheds' },
  { a: 'quay', b: 'chandler' },
  { a: 'quay', b: 'mole' },
  { a: 'mole', b: 'steps' },
  { a: 'quay', b: 'wall' },
  { a: 'wall', b: 'gate' },
  { a: 'gate', b: 'strand' },
  { a: 'strand', b: 'head' },
  { a: 'sheds', b: 'strand', secret: 'slip', path: [[250, 740], [250, 890]] },
];
const GATE = DOORS[14];
const DRY = DOORS[16];

const KNOW: Record<string, string> = {
  rockname: 'The thing in the bay that nobody here can look at is Quill Rock: a rock and a light, a mile out.',
  tide: 'The causeway is dry from the ninth bell until a little after the bells stop, and at no other time of day.',
  slip: "There is an old boat slip under the quay. It goes from the back of the net sheds down to the strand, and misses the sea wall.",
  song4: 'The fourth verse of the waysong, as the children skip to it: "Ten stones out and ten stones back; the third will tip you, the seventh will crack; carry a light and carry it high; and ring when you get there, to say you are dry."',
  coach: "The Warden's coach is expected at the sixth bell. He does not often come himself.",
  bellgone: 'The chapel had a tenth bell, the Rock bell, rung for fog. It was not taken down. It was never here: it hangs out on the rock, and the rope in the belfry is only to remember it by.',
  song1: 'The first verse of the waysong.',
  song2: 'The second verse of the waysong.',
  song3: 'The third verse of the waysong.',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  page: 'Plate 61 of the Great Atlas',
  copy: 'A fair copy of the entry for Quill Rock',
  leaf: "A leaf from Maren's field book",
  peg: "A surveyor's peg",
  lamp: 'A storm lantern, trimmed and full',
  key: 'The key of the Rock Gate',
};

const DAY = 30;
const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'];
const bell = (tick: number) => Math.min(9, Math.floor((tick + 5) / 3));
const dry = (tick: number) => tick >= 22 && tick <= 27;
const COACH = 14;
const BEAT = ['cross', 'fore', 'quay', 'mole', 'quay', 'wall', 'quay', 'fore'];
/** The men on the sea wall, unless the bells have just called them off it. */
const posted = (s: State) => s.tick >= 16 && !(s.flags.rung && s.tick < s.flags.rung + 9);
const proof = (s: State) => holds(s, 'page') || holds(s, 'copy') || !!s.past.restored;

const WALKERS: Walker[] = [
  { id: 'hester', name: 'Hester Sark', round: ['tide'] },
  { id: 'bartle', name: 'Old Bartle', round: ['belfry'] },
  { id: 'arrow', name: 'Jonas Arrow', round: ['chandler'] },
  { id: 'noll', name: 'Noll Tarbert', round: ['inn'] },
  { id: 'pip', name: 'Pip Arrow', round: ['school'] },
  { id: 'hale', name: 'The Warden', round: ['tide'] },
  { id: 'brack', name: 'Sergeant Brack', round: BEAT },
  { id: 'tobin', name: 'Tobin Reck', round: ['track'] },
  { id: 'nameless', name: null, round: ['track'] },
];
const ROAMERS: Roamer[] = [
  { id: 'heron', name: null, kind: 'bird', mood: 'hop', round: ['strand', 'head', 'strand'], hold: 5, note: 'A grey heron stands in the shallows on one leg, looking out at the bay. It has no trouble seeing what is there.' },
  { id: 'gull1', name: null, kind: 'bird', mood: 'hop', round: ['quay', 'mole'], hold: 3 },
  { id: 'gull2', name: null, kind: 'bird', mood: 'hop', round: ['mole', 'steps'], hold: 4 },
  { id: 'cat', name: 'Kipper', kind: 'cat', mood: 'prowl', round: ['sheds', 'quay', 'chandler', 'quay'], hold: 3, note: 'Kipper, the chandler\'s cat, is sitting on a coil of rope washing a paw that smells of herring.' },
  { id: 'dog', name: null, kind: 'hound', mood: 'potter', round: ['cross', 'inn', 'cross', 'fore'], hold: 4 },
  { id: 'wife1', name: null, kind: 'boot', mood: 'potter', round: ['quay', 'fore', 'cross', 'fore'], hold: 3, note: 'A woman goes by with a creel of fish on her back, and nods to you, and looks out over the bay, and looks away again without knowing she has.' },
  { id: 'man1', name: null, kind: 'boot', mood: 'shuffle', round: ['quay', 'sheds'], hold: 5 },
  { id: 'child1', name: null, kind: 'bare', mood: 'scurry', round: ['school', 'cross'], hold: 6 },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.past.trust ? s.at : (s.trail[s.trail.length - 2] ?? s.at);
  if (id === 'noll') return s.flags.boat ? 'steps' : 'inn';
  if (id === 'hale') return tick <= COACH ? 'track' : tick === COACH + 1 ? 'high' : tick === COACH + 2 ? 'cross' : 'tide';
  if (id === 'brack') return tick < COACH + 2 ? 'track' : BEAT[(tick - COACH - 2) % BEAT.length];
  return WALKERS.find((w) => w.id === id)!.round[0];
}
function bearing(id: string, s: State): Bearing {
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4, name: s.past.said ? 'Ellis' : undefined };
  if (id === 'hale') return { kind: 'stick', mood: 'pace', pace: 0.5, gone: s.tick < COACH };
  if (id === 'brack') return { kind: 'big', mood: 'pace', pace: 0.8, gone: s.tick < COACH + 2 };
  if (id === 'pip') return { kind: 'bare', mood: 'potter', pace: 0.9 };
  if (id === 'bartle' || id === 'noll') return { kind: 'stick', mood: 'still', pace: 0.3 };
  return { kind: 'boot', mood: 'potter', pace: 0.5 };
}

const hour = (tick: number): string => (tick >= DAY ? 'Dark, and the tide in' : tick >= 25 ? 'After the last bell' : `${ORD[bell(tick) - 1]} bell`);

function opening(who: string, past: Record<string, number>): string[] {
  return [
    past.benighted ? 'You come down off the ridge stiff and cold, a day behind, by a sheep track through heather.' : 'You come down off the ridge by a sheep track through heather, with the wind behind you.',
    'Grey Heron is forty roofs and a chapel, with its back to the hill and its feet in the sea. There is a quay, and a mole, and a bay. Every window in the town looks at the bay.',
    past.restored
      ? 'And in the bay, a mile out, a rock with a tower on it, as plain as a thumb. A woman passes you with a creel on her back and you watch her look at the water, and look past it, and frown, like somebody who has come into a room and forgotten what for. It has been written back. They have not got used to it yet.'
      : 'And in the bay there is a place your eye will not stay on. A woman passes you with a creel on her back and you watch her look at the water, and slide off it, and go on. She does not know she did it. Nobody here does.',
    `A causeway of ten stones, the entry says, at the lowest tides. The tide is in. Somebody in this town must know when it goes out, ${who}, and somebody must sell lamps.`,
  ];
}

function look(s: State): string {
  const f = s.flags;
  const low = dry(s.tick);
  switch (s.at) {
    case 'track':
      return 'The sheep track, where it turns into a street. Heather on one side and the first garden wall on the other. The whole town is below you, and the bay beyond it.';
    case 'high':
      return 'High Street. Steep, cobbled, with a gutter down the middle and houses that lean on each other. Washing. Lobster pots by every door. Every house has one window bricked up, and it is always the one that would look furthest out to sea.';
    case 'cross':
      return `The Cross. Four ways meet at a horse trough and a worn stone post. Chapel, tide office, inn and school, one at each corner.${s.tick >= COACH + 2 ? ' A black coach with no arms on the door is standing outside the tide office, and the horses have not been taken out.' : ''}`;
    case 'chapel':
      return 'The Chapel of the Nine Bells. Whitewash, boat models hung from the roof, and a board of names lost at sea that runs to three columns and then, part-way down the fourth, stops. Thirty years ago, by the last date. Nobody from here has drowned since. Or nobody has been written down.';
    case 'belfry':
      return 'The belfry. Nine ropes come down through nine holes in the ceiling, each with a woollen sally worn grey. There is a tenth hole, and a tenth rope, and when Old Bartle is not looking you give it a pull. It moves freely. There is nothing on the end of it.';
    case 'tide':
      return s.tick > COACH + 2
        ? 'The tide office. The tables are shut and the brass tide-clock has been stopped with a finger. A tall man in a grey travelling coat is sitting in Hester Sark\'s chair as if it had always been his.'
        : 'The tide office. A brass clock with one hand that goes round with the moon, a wall of tide tables bound by the year, and Hester Sark on a high stool, ruling lines. She does it without looking, the way other people knit.';
    case 'inn':
      return `The Blind Gull. A low room, smoke, a fire of driftwood that burns blue. The sign outside is a gull with a bandage over its eyes, and nobody you ask knows why. ${f.boat ? 'The settle by the window is empty.' : 'An old man sits in the window with his back to the view.'}`;
    case 'school':
      return 'The Dame School. One room, slates, a map of the kingdom on the wall with the bay drawn smooth and empty. In the yard behind, the little ones are skipping. A boy of about seven is standing on the wall, looking straight out to sea, at one place, without any trouble at all.';
    case 'fore':
      return 'Fore Street. It goes down to the water between sail lofts and smokehouses, and smells of both.';
    case 'quay':
      return `The quay. Boats drawn up, nets drying, crab pots in stacks. ${low ? 'The harbour is nearly empty of water, and the boats are lying on their sides in the mud like things asleep.' : 'The tide is slapping at the stones.'}${s.tick >= 16 ? ' Two men in grey are standing at the west end, where the sea wall begins, not doing anything.' : ''}`;
    case 'sheds':
      return `The net sheds. Tarred black, hung with nets and floats and corks, and dark as a pocket.${has(s, 'slip') ? ' At the back, under a heap of old sail, there is a trap in the floor and a slope of green stones going down under the quay.' : ' The floor at the back sounds hollow.'}`;
    case 'chandler':
      return "Arrow's Chandlery. Rope, tar, tallow, hooks by the gross, oilskins hung like drowned men, and a row of storm lanterns on a shelf, brass and glass. Jonas Arrow is behind the counter splicing an eye into a rope and does not stop.";
    case 'mole':
      return 'The mole. A long arm of stone going out to shelter the harbour. From the end of it you ought to be able to see the whole bay.';
    case 'steps':
      return `The sea steps. Weedy stone going down into the water at the end of the mole. ${f.boat ? 'A tarred boat is tied at the bottom, and Noll Tarbert is sitting in it with the oars shipped, looking at one place, a mile out, as if he were afraid it would go if he blinked.' : 'Nothing is tied here.'}`;
    case 'wall':
      return `The sea wall. It runs west from the quay, and at the end of it there is an arch with an iron gate.${posted(s) ? ' Two of the Warden\'s men are leaning on the gate.' : ''}`;
    case 'gate':
      return 'The Rock Gate. An arch through the sea wall, with steps down to the sand. The name is cut over it. Somebody has been at the first word with a chisel, and not finished.';
    case 'strand':
      return `The strand. Grey sand, wrack, and the long wet shine where the sea ${low ? 'has gone. And it has gone a very long way.' : 'will go, when it goes.'}`;
    case 'head':
      return low
        ? 'The causeway head. The sea has drawn back like a cloth off a table, and there they are: ten stones, each the size of a cart, black and dripping, going out in a slow curve across a mile of wet sand to the foot of a rock with a tower on it.'
        : 'The causeway head. A paved ramp going down into the sea, and stopping.';
    default:
      return '';
  }
}

/** Brought before the Warden. It happens once. */
function warden(s: State): Meeting {
  const p = s.past;
  const had = holds(s, 'page');
  const done = (st: State) => {
    st.flags.hale = 1;
    st.at = 'cross';
    st.tick += 2;
    if (holds(st, 'page')) {
      drop(st, 'page');
      st.flags.taken = 1;
    }
  };
  const after = `${had ? ' He holds out his hand, and the sergeant takes the plate out of your jacket and gives it to him. He looks at it for a long time. "Sixty-one," he says. "I drew the first state of this. I was nineteen."' : ''} "Put the child out in the street. There is nothing out there, and nobody can walk to nothing." You are standing at the Cross, and two bells have gone by.`;
  const acts: Act[] = [];
  if (p.stairname)
    acts.push({
      say: 'Try to tell him',
      go: (st) => {
        done(st);
        return `You open your mouth, and your tongue goes to the place, and the place is smooth. Nothing comes. He waits, pen up. Then, slowly, he puts the pen down. "The Stair," he says. "You gave it to the Stair." For the first time he looks at you as if you were a person. "So did I, once. I got mine back. It is not worth what it costs."${after}`;
      },
    });
  else {
    acts.push({
      say: 'Tell him your name',
      go: (st) => {
        st.flags.haleknows = 1;
        done(st);
        return `"${st.name}," you say. He writes it down in a small book, carefully, and blots it. "Thank you," he says, and you wish at once, with your whole body, that you had not.${after}`;
      },
    });
    acts.push({
      say: 'Say nothing',
      go: (st) => {
        done(st);
        return `You look at the floor. He waits. "No," he says at last. "She will have told you not to. She is right. It is the only thing she is right about."${after}`;
      },
    });
  }
  return {
    text: `Sergeant Brack's hand comes down on your shoulder like a sack of coal, and you are walked up to the tide office. The man in Hester Sark's chair is tall and tired and very tidy. He has ink on his first finger. "Sit down," says the Warden. "You have come a long way after a woman who stole from me. I am not angry. I should like to know your name."`,
    acts,
  };
}

function acts(s: State): Act[] {
  const f = s.flags;
  const p = s.past;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  switch (s.at) {
    case 'tide':
      if (s.tick > COACH + 2) break;
      add(!has(s, 'tide'), 'Ask for the time of low water', (st) => {
        learn(st, 'tide');
        return '"Which low water?" says Hester Sark, and takes down this year\'s book, and opens it at today, and stops. The page has been cut out, close to the stitching, with a very sharp knife. So has the same page in last year\'s. So has every lowest tide of every month, back and back. "Well, I know it anyway," she says, crossly. "Ninth bell, till a bit after they stop. My mother made me learn the springs by heart. I never knew what for. There is nothing out there to walk to."';
      });
      add(has(s, 'tide') && proof(s) && !f.hester, 'Show her what there is to walk to', (st) => {
        st.flags.hester = 1;
        st.flags.told = (st.flags.told ?? 0) + 1;
        learn(st, 'rockname');
        learn(st, 'slip');
        return `${p.restored ? 'You take her to the window and point. She looks, and looks past, and you say the name, and she looks again.' : 'You put the paper on her desk. She reads it twice.'} "Quill Rock," says Hester Sark. She says it as you might say the name of somebody you were at school with. "A rock and a light. My father kept the tide book for the light." She sits down. "Thirty years I have ruled these tables and never once asked why the springs were cut out." Then, briskly: "The gate is locked and Bartle has the key. But there is a slip under the quay, from the back of the net sheds. We used it as children. To go where, I could not have told you this morning."`;
      });
      add(!has(s, 'coach'), 'Ask who the good chair is for', (st) => {
        learn(st, 'coach');
        return '"The Warden of the Hall. There was a rider at dawn: he is to be here by the sixth bell, with men, and I am to give him my office." She sniffs. "He came once before, when I was a girl. He took the lamp oil account away with him and we never had it back."';
      });
      break;
    case 'chapel':
      add(!f.board, 'Read the board of the lost', (st) => {
        st.flags.board = 1;
        return 'Tarberts, Arrows, Sarks, Quills. A great many Quills, and after each one, where the others have the name of a boat, the same two words: "the Light." The last line on the board is "Abel Quill, the Light", and a date thirty years gone. After it somebody has ruled a line as you rule off an account.';
      });
      break;
    case 'belfry':
      add(!has(s, 'bellgone'), 'Ask about the tenth rope', (st) => {
        learn(st, 'bellgone');
        learn(st, 'rockname');
        return '"The Rock bell," says Old Bartle, and then looks surprised at his own mouth. "Now where did that come from? The fog bell. You rang it from here and it sounded out there, my grandfather said, which is foolishness, a rope a mile long. It never hung in this tower. It hangs" — he waves at the wall, at the bay beyond the wall, and his hand drifts off sideways — "wherever it hangs. I oil the rope. I could not tell you why."';
      });
      add(!holds(s, 'key') && !f.rang, 'Ring the hour for him', (st) => {
        st.flags.rang = 1;
        take(st, 'key');
        return 'He has a bad shoulder and nine ropes. You take the three heaviest. It is harder than it looks and you are lifted clean off the floor twice. "You will do," says Bartle, when the last one has stopped humming. "What is it you want? Nobody rings for love." You tell him. He takes a big iron key off a nail without a word. "The Rock Gate. I lock it every night and I have never once seen anybody go through it. Bring it back."';
      }, 1);
      add(s.tick >= 16 && !f.rung, 'Pull all nine at once', (st) => {
        st.flags.rung = st.tick;
        return 'You get your arms round as many sallies as you can hold and hang on them. The noise is like a cart of pans going over a cliff. Nine bells all at once means one thing in a fishing town, and every door in Grey Heron opens. Down on the sea wall two men in grey look at each other, and then run for the chapel with everybody else. You have a few minutes. Bartle is laughing so hard he has had to sit down.';
      }, 1);
      break;
    case 'inn':
      add(!f.noll, 'Ask the old man why he sits with his back to the bay', (st) => {
        st.flags.noll = 1;
        return '"Makes my eyes ache," says Noll Tarbert. "Has for thirty years. There is a place out there the eye will not go, like a blind spot, only it is in the sea and not in me. I fished round it man and boy and could not tell you what I was going round." He drinks. "The young ones do not notice. I notice. So I sit this way."';
      });
      add(f.noll && has(s, 'rockname') && !f.boat, 'Say it to him: Quill Rock', (st) => {
        if (!proof(st)) return '"Quill Rock," you say. His head comes up. For a moment there is something. Then it goes, like a fish off a hook. "No," he says. "Nearly. Have you got it written? I could hold it if I saw it written."';
        st.flags.boat = 1;
        st.flags.told = (st.flags.told ?? 0) + 1;
        return `${p.restored ? 'You say it, and you turn his chair round for him, settle and all, and point.' : 'You say it, and you put the writing in front of him, and he follows the words with a finger like a boy.'} He is quiet for so long that you think he has not understood. "I was born in sight of that," says Noll Tarbert. "My brother Dan kept the boat for the Light. I had a brother Dan." He gets up, a joint at a time. "The causeway is for people with good knees. I have a boat. End of the mole, the sea steps, when you want me. I will be sitting there looking at it. I have thirty years to make up."`;
      });
      add(!has(s, 'coach'), 'Listen to the talk', (st) => {
        learn(st, 'coach');
        return 'It is all of one thing: a coach coming down from the top road at the sixth bell, with the Warden of the Hall in it. Nobody can think what he wants with Grey Heron. "There is nothing here," says the landlord, polishing a pot, and looks out of the window at the bay, and looks away.';
      });
      break;
    case 'school':
      add(!has(s, 'song4'), 'Listen to the skipping', (st) => {
        learn(st, 'song4');
        learn(st, 'tide');
        return 'Two turn the rope and the rest run in, and they all sing it, flat and fast, as children sing things they have never thought about: "Ten stones out and ten stones back; the third will tip you, the seventh will crack; carry a light and carry it high; and ring when you get there, to say you are dry. Nine bells, nine bells, out goes she!" And out the skipper goes. It is the tune from the lamp-wife\'s yard, and the stoker\'s shovel. It is the fourth verse.';
      });
      add(!f.pip, 'Ask the boy on the wall what he is looking at', (st) => {
        st.flags.pip = 1;
        learn(st, 'slip');
        learn(st, 'rockname');
        return '"The tower," says Pip Arrow, as if you were simple. "Everybody can see the tower till they go up into the big class and learn the map. Then they cannot. Dame Fenner says I will grow out of it." He considers you. "You can see it. You are old, though." He jumps down. "We go under the quay to look at the stones. By my grandfer\'s sheds, where the floor is hollow. Do not tell."';
      });
      break;
    case 'sheds':
      add(!has(s, 'slip'), 'Stamp on the floor at the back', (st) => {
        learn(st, 'slip');
        return 'Hollow. You drag a heap of rotten sail aside and there is a trap, and under the trap a slope of green cobbles going down into the dark under the quay, with daylight and the sound of the sea at the bottom of it. A boat slip. Boats went from here to somewhere, once, often enough to want a roof over them.';
      });
      break;
    case 'chandler':
      add(!f.priced && !holds(s, 'lamp'), 'Ask the price of a storm lantern', (st) => {
        st.flags.priced = 1;
        return '"More than you have got," says Jonas Arrow, without looking up. Then he looks up. "What do you want it for? Nobody here goes out at night. There is nowhere to go." He frowns at that, as if it had come out wrong.';
      });
      add(f.priced && !holds(s, 'lamp') && holds(s, 'peg'), "Offer him the surveyor's peg for it", (st) => {
        drop(st, 'peg');
        take(st, 'lamp');
        return 'He turns the peg over, sees the little H burned in the top, and his face changes. "They put a line of these across my father\'s drying ground and told him it was the Hall\'s now. Where did you get it?" Out of the ground, you say. In a wood. He fills the lantern himself, to the brim, trims the wick, and nails the peg up over his door, upside down.';
      });
      add(f.priced && !holds(s, 'lamp') && !!p.ally, 'Let Tobin beat him down', (st) => {
        take(st, 'lamp');
        return 'Tobin was brought up in a harbour. He picks up a lantern, finds the dent in it, finds the place where the glass has been puttied, asks after the price of herring, mentions a cousin, and in the time it takes to tell he has the dented one for the mending of a net, which he does on the spot, badly. "It will hold fish," he says, "if they are large and not trying."';
      });
      add(f.priced && !holds(s, 'lamp'), 'Work for it: tar rope till he says stop', (st) => {
        take(st, 'lamp');
        return 'It takes a long time, and you will smell of it for a week. He watches how you coil. "Somebody has taught you to be neat," he says. A map-maker, you say. He fills the lantern and trims it and puts it in your black hands. "Bring it back, or do not. Nobody else has wanted one in my lifetime."';
      }, 2);
      break;
    case 'wall':
      add(posted(s) && !has(s, 'slip'), 'Ask the woman mending nets if there is another way down', (st) => {
        learn(st, 'slip');
        return 'She does not look up, and she does not look at the men on the gate either. "There was a slip under the quay when I was a girl," she says, to the net. "Back of the sheds, where the floor sounds hollow. I could not tell you what it was for."';
      });
      break;
    case 'gate':
      add(!f.cut, 'Read what is cut over the arch', (st) => {
        st.flags.cut = 1;
        learn(st, 'rockname');
        return 'THE ROCK GATE, it says, and under it, smaller: "Go dry and come back dry. Ione Quill, keeper, set this up." Somebody has started to chisel out ROCK and got as far as the R. The cuts are old and furred with moss. You think they came with a mallet, and men, and an order, and got one letter in, and found they could not remember what they were doing there.';
      });
      break;
    case 'steps':
      add(f.boat && s.tick < 10, 'Ask Noll when he will go', () => '"When there is water under her," says Noll, not taking his eyes off the bay. "She is sitting on the mud. Fifth bell, or near it."');
      add(f.boat && s.tick >= 10, "Go down into Noll's boat", (st) => {
        st.flags.out = 1;
        st.flags.byboat = 1;
        return '';
      });
      break;
    case 'head':
      add(dry(s.tick), 'Step out onto the first stone', (st) => {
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
  if (f.byboat)
    return {
      id: 'boat',
      title: 'Rowed out by Noll Tarbert',
      text: [
        'He rows as old men do, short and slow and never stopping. The mole goes by, and the harbour mouth, and then there is nothing between you and it but grey water.',
        `"I keep thinking it will go," says Noll. "If I look away. Say it again." Quill Rock, you say. He says it after you, every twenty strokes, all the way out.${holds(s, 'lamp') ? ' You light the lantern and put it in the bow, because it seems right that something should be seen going out there.' : ''}`,
        'Behind you, very small, a bell begins to ring.',
      ],
    };
  if (f.out)
    return holds(s, 'lamp')
      ? {
          id: 'tide',
          title: 'Dry-shod at the ninth bell',
          text: [
            'The ninth bell is still in the air when you put your foot on the first stone. It is wet and cold and perfectly solid.',
            'You light the lantern, though it is not dark yet, because the verse says to, and because a mile of sand with the sea waiting at the edge of it is a place where you want to be seen.',
            f.hale ? 'Up in the town a coach is standing at the Cross with the horses still in. He said there was nothing out here. You hold the light up high.' : 'Nobody shouts after you. Ten stones out. You count the first one aloud.',
          ],
        }
      : {
          id: 'dark',
          title: 'Without a light',
          text: [
            'The ninth bell is still in the air when you put your foot on the first stone. It is wet and cold and perfectly solid.',
            'Carry a light, the children sang, and carry it high. You have not got one. The sun is a hand above the sea, and there is a mile to go, and you will be doing the last of it by feel.',
            'Ten stones out. You count the first one aloud, to hear a voice.',
          ],
        };
  return {
    id: 'missed',
    title: 'The tide came back',
    text: [
      'The sea comes in over the sand as it has every night for thirty years with nobody watching, and whatever was dry is not.',
      'You sleep under an upturned boat on the strand, with the map inside your jacket. There is another low water before dawn, Hester Sark\'s mother would have told you: lower than the day\'s, and in the dark.',
      'You wake to the sound of nothing, which is the sea having gone. The stones are there, black on grey. You are half a day behind, and the Warden is in the town, and you go.',
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.byboat ? 'You went out by boat.' : f.out ? 'You went out on foot, at the ninth bell.' : 'You missed the day tide, and went out before dawn.',
    holds(s, 'lamp') ? 'You have a lantern.' : 'You have no light.',
    has(s, 'song4') ? 'You have the fourth verse, and know which stones are false.' : 'You do not know which stones are false.',
    f.haleknows ? 'The Warden has your name, written in his book.' : f.hale ? 'You have met the Warden. He does not have your name.' : 'The Warden has not seen you.',
    f.taken ? 'The Warden has Plate 61.' : holds(s, 'page') ? 'You still have Plate 61.' : 'You are not carrying Plate 61.',
    (f.told ?? 0) >= 2 ? 'Two people in Grey Heron can look at the rock again.' : f.told ? 'One person in Grey Heron can look at the rock again.' : 'Nobody in Grey Heron knows what is in their bay.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return { title: "Maren's note", text: [`"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`] };
    case 'map':
      return { title: "Maren's map", text: ['It has drawn the town as a town clerk would, every roof. Where the bay should be it has left the paper bare, and out in the bare paper, a mile from anything, it has put one small firm dot, and nothing else. It has not been there yet.'] };
    case 'leaf':
      return { title: "A leaf from Maren's field book", text: ['"The Stair is next. It listens, and it keeps what it hears. Do NOT give it your name. Give it one you can spare. I gave it mine, and I will not be able to tell you so again."'] };
    case 'page':
      return { title: 'Plate 61 of the Great Atlas', text: ['The west coast, a bay, ten stones, a rock and a light. You hold it up against the real bay. It fits.'] };
    case 'copy':
      return { title: 'The entry for Quill Rock', text: ['"A rock and a light, one mile from the shore at Grey Heron. Reached on foot at the lowest tides by a causeway of ten stones."'] };
    case 'peg':
      return { title: "A surveyor's peg", text: ['Ash, a foot long, red at the top, numbered 114, stamped with a small H.'] };
    case 'lamp':
      return { title: 'A storm lantern', text: ['Brass, with a wire guard and a thick glass. Full. It will burn all night in a gale, Jonas Arrow says, and has never had the chance.'] };
    case 'key':
      return { title: 'The key of the Rock Gate', text: ['Iron, as long as your hand, with a bow worn bright by one thumb.'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const FURNISH: Record<string, string> = {
  cross: '<rect x="225" y="36" width="34" height="16"/><circle cx="290" cy="44" r="6"/>',
  belfry: row(10, (i) => `<circle cx="${18 + (i % 5) * 14}" cy="${34 + Math.floor(i / 5) * 26}" r="3"/>`),
  quay: row(9, (i) => `<circle cx="${60 + i * 96}" cy="20" r="6"/>`) + row(5, (i) => `<path d="M${120 + i * 170} 50h40l-6 10h-28z"/>`),
  mole: '<path d="M20 20h160M20 50h160" stroke-dasharray="2 6"/>',
  steps: '<path d="M12 20h56M12 34h56M12 48h56M12 62h56"/>',
  gate: '<path d="M30 14v52M40 14v52M50 14v52M60 14v52M70 14v52"/>',
  strand: row(7, (i) => `<path d="M${20 + i * 40} ${50 + (i % 2) * 14}q6-6 12 0"/>`),
  head: '<path d="M20 20h120M30 40h100M40 60h80" stroke-dasharray="6 4"/>',
};

export const HERON: Chapter = {
  id: 'heron',
  n: 8,
  name: 'Grey Heron',
  heading: 'A town with its back to the bay',
  goal: 'Be at the Causeway Head when the tide is out, with a light if you can get one. Somebody here knows when that is. The Warden is coming down the hill.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['track', 'high', 'cross', 'fore', 'quay', 'mole'],
  start: (past) => ({
    at: 'track',
    tick: past.benighted ? 4 : 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.page ? ['page'] : []), ...(past.copied ? ['copy'] : []), ...(past.camp ? ['leaf'] : []), ...(past.saved ? ['peg'] : [])],
    know: [...(past.entry || past.copied || past.page || past.restored ? ['rockname'] : []), ...(past.song3 ? ['song3'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The water is coming back over the sand. ${left} ${left === 1 ? 'step' : 'steps'} until the stones are under.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    let said = '';
    const f = s.flags;
    if (s.tick >= COACH && !f.coach) {
      f.coach = 1;
      said += 'Wheels on the top road, and a brake squealing. A black coach is coming down the hill into the town, slowly, with men walking beside it. ';
    }
    if (s.tick >= 22 && !f.ninth) {
      f.ninth = 1;
      said += has(s, 'tide') ? 'The ninth bell. The causeway is dry. ' : 'The ninth bell. Out in the bay the water is drawing back off something. ';
    }
    if (s.tick >= 26 && !f.turn && s.tick < 28) {
      f.turn = 1;
      said += 'The bells have stopped. Far out, a line of white has started back across the sand. ';
    }
    if (!s.hidden && s.tick >= COACH + 2 && (here(s, 'brack') || here(s, 'hale'))) {
      if (!f.hale) return { said: said.trim() || undefined, meeting: warden(s) };
      if (here(s, 'brack')) {
        s.tick += 1;
        s.at = 'cross';
        said += '"You again," says Sergeant Brack, and walks you up to the Cross by the collar, and leaves you there. It costs you a step. ';
      }
    } else if (s.hidden && here(s, 'brack')) said += `Sergeant Brack goes by, heavy and slow, looking in at doors. You are ${PLACES.find((x) => x.id === s.at)!.hide}. `;
    if (said) return { said: said.trim() };
  },
  barred: (d, s) => d === GATE && (!holds(s, 'key') || posted(s)) && s.at === 'wall',
  gone: (d, s) => d === DRY && !dry(s.tick),
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      lamp: holds(s, 'lamp') ? 1 : 0,
      boat: f.byboat ? 1 : 0,
      song4: has(s, 'song4') ? 1 : 0,
      haleknows: f.haleknows ? 1 : 0,
      halemet: f.hale ? 1 : 0,
      page: holds(s, 'page') ? 1 : 0,
      missed: f.out ? 0 : 1,
      town: f.told ?? 0,
    };
  },
  assumed: { lamp: 1, boat: 0, song4: 0, haleknows: 0, halemet: 0, missed: 0, town: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    furnish: FURNISH,
    ornaments: () =>
      `<path d="M22 812H60M200 812H1100M1300 812H1392" stroke="${INK}" stroke-width="3" opacity="0.7" filter="url(#hand)"/>
       <path d="M22 812H1392V1040H22Z" fill="${WATER}" opacity="0.1"/>` +
      waves(560, 850, 1200, 1030) +
      waves(1300, 850, 1392, 1030) +
      houses(60, 170, 600, 206, 1) +
      houses(720, 170, 1300, 206, 2) +
      houses(60, 236, 330, 300, 3) +
      houses(900, 236, 1300, 400, 4) +
      houses(60, 330, 230, 560, 5) +
      houses(1090, 430, 1340, 560, 6) +
      houses(60, 590, 200, 710, 7) +
      houses(420, 590, 600, 710, 8) +
      houses(960, 590, 1340, 710, 9) +
      rose(1300, 100, 36) +
      plate(50, 40, 'Grey Heron', 'the town, the quay and the strand') +
      `<text x="660" y="30" text-anchor="middle" font-size="13" font-style="italic" fill="${INK}" opacity="0.7">to the Saddle</text>`,
    labels: '<text x="820" y="960">THE BAY</text>',
  },
};

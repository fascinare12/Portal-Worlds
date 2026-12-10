import { INK, plate, rose, row, waves } from './draw';
import { drop, has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter three: the Dawn Fair.
 *
 * A night market on the sands, which is taken down a row at a time and is
 * gone by sunrise. The page is here, on a stall whose keeper does not sell
 * for coin. The business of the chapter is to get it back at a price you can
 * live with, before the stall is struck or somebody else buys it. The dear
 * prices are quick. The cheap one takes most of the night.
 */

const PLACES: Place[] = [
  { id: 'wagons', name: 'The Wagon Lines', x: 90, y: 80, w: 260, h: 200, kind: 'street', floor: 'grass', hide: 'under a wagon, behind the wheel' },
  { id: 'gate', name: 'The Toll Gate', x: 380, y: 220, w: 130, h: 110, kind: 'street', floor: 'sand' },
  { id: 'auction', name: 'The Auction Tent', x: 580, y: 100, w: 210, h: 160, kind: 'tent', hide: 'under the block, behind the baize' },
  { id: 'fortune', name: "The Seer's Van", x: 860, y: 180, w: 90, h: 90, round: true, above: true, kind: 'tent' },
  { id: 'pens', name: 'The Beast Pens', x: 1010, y: 100, w: 330, h: 170, kind: 'yard', floor: 'grass', hide: 'in among the goats' },
  { id: 'pedlars', name: "Pedlars' Row", x: 200, y: 330, w: 1300, h: 56, kind: 'street', floor: 'sand' },
  { id: 'maps', name: 'The Map-pedlar', x: 250, y: 440, w: 150, h: 130, kind: 'tent' },
  { id: 'names', name: 'The Namewright', x: 470, y: 440, w: 150, h: 130, kind: 'tent' },
  { id: 'turn', name: 'The Fair Green', x: 690, y: 386, w: 320, h: 314, kind: 'street', floor: 'grass' },
  { id: 'lamps', name: "Venn's Lamps", x: 1080, y: 500, w: 150, h: 140, kind: 'tent' },
  { id: 'clocks', name: 'The Clockwife', x: 1300, y: 500, w: 150, h: 140, kind: 'tent' },
  { id: 'lantern', name: 'Lantern Row', x: 200, y: 700, w: 1300, h: 56, kind: 'street', floor: 'sand' },
  { id: 'knots', name: 'Rope and Knot', x: 250, y: 810, w: 150, h: 120, kind: 'tent' },
  { id: 'songs', name: 'The Song-catcher', x: 470, y: 840, w: 150, h: 110, kind: 'tent' },
  { id: 'cookfires', name: 'The Cookfires', x: 740, y: 756, w: 220, h: 234, kind: 'street', floor: 'sand', hide: 'behind the stacked firewood' },
  { id: 'threekeys', name: 'The Three Keys', x: 1060, y: 840, w: 150, h: 110, kind: 'tent' },
  { id: 'pies', name: 'The Pie-wife', x: 1300, y: 810, w: 150, h: 120, kind: 'tent' },
  { id: 'whisper', name: 'Whisper Row', x: 200, y: 990, w: 1300, h: 56, kind: 'street', floor: 'sand' },
  { id: 'shore', name: 'The Strand', x: 200, y: 1046, w: 800, h: 80, kind: 'street', floor: 'sand' },
  { id: 'halt', name: 'Strand Halt', x: 1000, y: 1046, w: 500, h: 80, kind: 'street', floor: 'boards' },
  { id: 'puppets', name: 'The Puppet Booth', x: 1500, y: 688, w: 80, h: 80, round: true, kind: 'tent' },
];

const DOORS: Door[] = [
  { a: 'wagons', b: 'pedlars' },
  { a: 'gate', b: 'pedlars' },
  { a: 'auction', b: 'pedlars' },
  { a: 'fortune', b: 'pedlars' },
  { a: 'pens', b: 'pedlars' },
  { a: 'pedlars', b: 'maps' },
  { a: 'pedlars', b: 'names' },
  { a: 'pedlars', b: 'turn' },
  { a: 'turn', b: 'lantern' },
  { a: 'lamps', b: 'lantern' },
  { a: 'clocks', b: 'lantern' },
  { a: 'lantern', b: 'knots' },
  { a: 'lantern', b: 'pies' },
  { a: 'lantern', b: 'cookfires' },
  { a: 'lantern', b: 'puppets' },
  { a: 'cookfires', b: 'whisper' },
  { a: 'songs', b: 'whisper' },
  { a: 'threekeys', b: 'whisper' },
  { a: 'whisper', b: 'shore' },
  { a: 'whisper', b: 'halt' },
  { a: 'shore', b: 'halt' },
  { a: 'cookfires', b: 'threekeys', secret: 'flap', path: [[960, 895], [1060, 895]] },
];

const VERSE = '"Nine stones out, and the tenth is under; keep the lamp on your left-hand side; wait for the bell that the sea took from us; and walk when the road comes out of the tide."';
const KNOW: Record<string, string> = {
  flap: 'The back of the Three Keys laces shut with a single cord. It opens from the cookfires.',
  quince: 'The buyer is a Mr Quince, a dealer in lost things.',
  keys: 'Quince trades under the sign of the Three Keys, on Whisper Row. He does not sell for coin.',
  song1: `The first verse of the waysong: ${VERSE}`,
  strike: "Pedlars' Row is struck first, then Lantern Row, then Whisper Row. By sunrise there is only sand.",
  halt: 'The night train stops at Strand Halt while the Fair is coming down, and at no other time.',
  price: 'Quince names three prices for the page: a letter of your name, a song you know, or the note Maren left you. He says there may be a fourth.',
  lampwant: "The fourth price: Ysolt Venn's smallest lamp, the kind that cannot lie. He has wanted one for years, and she will not sell to him.",
  tunewant: 'Ysolt will give the lamp for the tune that is going round the Fair tonight, the one she cannot catch.',
  tune: "You have the fiddler's tune, every turn of it.",
  letter: 'A name with a letter gone still answers, the Namewright says, but not to everyone, and not always to you.',
  bidder: 'Somebody in grey gloves is asking after the same page, and has coin, and something better than coin.',
  valley: 'The puppet play: a man who moved a river with one stroke of a pen, and the valley under it, and a boy on a roof.',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  bread: 'Half a loaf and a heel of cheese',
  wrapper: 'An oilcloth wrapper',
  page: 'Plate 61 of the Great Atlas',
  lamp: "Ysolt Venn's smallest lamp",
  pie: 'A hot mutton pie',
  jar: 'A stoppered jar with a song in it',
};

const DAY = 30;
/** When each part of the Fair comes down. */
const STRIKE: [number, string[]][] = [
  [14, ['maps', 'names', 'fortune']],
  [22, ['lamps', 'clocks', 'knots', 'pies', 'puppets', 'auction', 'pens']],
  [26, ['songs', 'threekeys']],
];
const struck = (s: State): string[] => STRIKE.filter(([t]) => s.tick >= t).flatMap(([, ids]) => ids);

const FIDDLER = ['pedlars', 'turn', 'lantern', 'cookfires', 'whisper', 'cookfires', 'lantern', 'turn'];
/** The one in grey gloves comes late, goes to the auction first, and then straight to the Three Keys. */
const FINDER = ['gate', 'pedlars', 'auction', 'auction', 'pedlars', 'turn', 'lantern', 'cookfires', 'whisper', 'threekeys', 'whisper'];
const WALKERS: Walker[] = [
  { id: 'quince', name: 'Mr Quince', round: ['threekeys'] },
  { id: 'ysolt', name: 'Ysolt Venn', round: ['lamps'] },
  { id: 'hake', name: 'Old Hake', round: ['gate'] },
  { id: 'fiddler', name: 'Perrin Joy', round: FIDDLER },
  { id: 'fold', name: 'Jasper Fold', round: ['maps'] },
  { id: 'ash', name: 'Mother Ash', round: ['names'] },
  { id: 'ward', name: 'Tabitha Ward', round: ['clocks'] },
  { id: 'hemp', name: 'Sal Hemp', round: ['knots'] },
  { id: 'corry', name: 'Lin Corry', round: ['songs'] },
  { id: 'marsh', name: 'Goody Marsh', round: ['pies'] },
  { id: 'finder', name: '— — —', round: FINDER },
  { id: 'tobin', name: 'Tobin Reck', round: ['gate'] },
  { id: 'nameless', name: null, round: ['gate'] },
];
const ROAMERS: Roamer[] = [
  { id: 'goat1', name: null, kind: 'hoof', mood: 'shuffle', round: ['pens'], hold: 1 },
  { id: 'goat2', name: null, kind: 'hoof', mood: 'shuffle', round: ['pens'], hold: 1 },
  { id: 'goose1', name: null, kind: 'duck', mood: 'hop', round: ['pens'], hold: 1 },
  { id: 'goose2', name: null, kind: 'duck', mood: 'hop', round: ['pens', 'pedlars'], hold: 5 },
  { id: 'dapple', name: 'Dapple', kind: 'hoof', mood: 'shuffle', round: ['wagons'], hold: 1, note: 'Dapple the grey cob is tethered here with her nosebag on. She knows you, or knows your smell, from somewhere.' },
  { id: 'moll', name: 'Moll', kind: 'bare', mood: 'potter', round: ['pedlars', 'turn', 'lantern', 'cookfires', 'lantern', 'turn'], hold: 2, note: 'Moll, barefoot, about seven, has a toffee apple and the run of the whole Fair, and stops to look at your map upside down.' },
  { id: 'rag', name: 'Rag', kind: 'hound', mood: 'potter', round: ['cookfires', 'whisper', 'shore', 'whisper'], hold: 3, note: 'Rag, a long grey dog belonging to the cookfires in general, leans on your leg.' },
  { id: 'gull1', name: null, kind: 'bird', mood: 'hop', round: ['shore'], hold: 1 },
  { id: 'gull2', name: null, kind: 'bird', mood: 'hop', round: ['shore', 'halt'], hold: 6 },
  { id: 'mouse1', name: null, kind: 'mouse', mood: 'scurry', round: ['cookfires'], hold: 1 },
  { id: 'cat', name: 'Tuppence', kind: 'cat', mood: 'prowl', round: ['wagons', 'pedlars', 'turn', 'pedlars'], hold: 4, note: 'Tuppence, a ginger cat with half a tail, is going from stall to stall as if collecting rent.' },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'tobin') return s.at;
  if (id === 'nameless') return s.trail[s.trail.length - 3] ?? s.trail[0] ?? s.at;
  if (id === 'finder') return tick > 26 ? 'halt' : FINDER[Math.max(0, Math.min(FINDER.length - 1, tick - 16))];
  const w = WALKERS.find((x) => x.id === id)!;
  return w.round[tick % w.round.length];
}
function bearing(id: string, s: State): Bearing {
  const down = struck(s);
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  if (id === 'nameless') return { kind: 'boot', mood: 'still', pace: 0.4 };
  if (id === 'finder') return { kind: 'boot', mood: 'still', pace: 0.5, gone: s.tick < 16, tag: 'a name struck out' };
  if (id === 'fiddler') return { kind: 'boot', mood: 'pace', pace: 0.7 };
  if (id === 'hake') return { kind: 'stick', mood: 'shuffle', pace: 1 };
  // A stall-keeper goes when the stall does.
  return { kind: 'boot', mood: id === 'quince' ? 'shuffle' : 'potter', pace: 0.5, gone: down.includes(s.where[id]) };
}

const HOURS = ['Deep night', 'The small hours', 'The Plough is setting', 'The east is grey', 'First light is close'];
const hour = (tick: number): string => (tick >= DAY ? 'Sunrise' : HOURS[Math.floor(tick / 6)]);

function opening(name: string, past: Record<string, number>): string[] {
  const first = past.rode
    ? 'The cart stops. Canvas is unlaced somewhere near your head, a box is lifted out, and boots go away over sand. You count a hundred, and put your eye to the gap.'
    : past.fairStart >= 8
      ? 'The carrier puts you down where the causeway meets the sand and will not go a yard nearer. It is very late. Half the sky has already lost its stars.'
      : 'You come down onto Salt Strand with wet feet and the tide a long way out, and there it is.';
  return [
    first,
    'A town of canvas where there was no town at noon. Rows of stalls with a lantern on every pole, smoke, a fiddle, a smell of hot sugar and goats. People selling knots, and clocks, and things in jars that are not there when you look straight at them.',
    past.quince
      ? `Somewhere in it is Mr Quince, and on his stall, Plate 61. ${past.keys ? 'Under the Three Keys, on Whisper Row: you heard him say so.' : 'You do not know where. You know what he looks like from behind.'}`
      : 'Somewhere in it is the page Maren left for you, on the stall of somebody whose name you never learned.',
    `You unfold the map, ${name}, and it begins to draw as fast as it can, as if it knew the whole thing would be gone by morning.`,
  ];
}

function look(s: State): string {
  if (struck(s).includes(s.at)) return 'There was a stall here.';
  switch (s.at) {
    case 'wagons':
      return 'The wagon lines. Carts and vans drawn up in the dune grass with their shafts in the air, horses tethered and dozing. One covered cart has three keys painted on the tailboard.';
    case 'gate':
      return s.flags.toll
        ? 'The toll gate: two poles and a rope, and Old Hake on a stool with a stick across his knees. He has let you through. He will let you out again for nothing. "Nobody ever leaves owing," he says. "That is rather the point of the place."'
        : 'The toll gate: two poles and a rope, and an old man on a stool with a stick across his knees. A board says: TOLL, ONE TRUE THING. NO COIN TAKEN.';
    case 'auction':
      return here(s, 'finder')
        ? 'The auction tent. Benches, a block, a man with a hammer selling a clock that runs backwards. At the back, standing, somebody in a long coat and grey gloves, who has not bid on anything and is not looking at the clock.'
        : 'The auction tent. Benches, a block, a man with a hammer and a voice like a gate. He is selling a week of fine weather, in a bottle, to a farmer who does not believe in it and is bidding anyway.';
    case 'fortune':
      return "The seer's van. A round painted caravan with its steps down. Inside, a woman is laying out cards that have no pictures on them. She does not look up. \"Wipe your feet,\" she says. \"All three of you.\"";
    case 'pens':
      return 'The beast pens. Goats, geese, a pig that can count, and something under a blanket in a cage that its owner will not uncover until he has been paid.';
    case 'pedlars':
      return "Pedlars' Row, the first you come to and the cheapest. Ribbons, tin whistles, maps of places that are not there. Everybody calls out to you. Nobody means it.";
    case 'maps':
      return 'The map-pedlar. Charts hang from every pole like washing: islands of gold, the road to tomorrow, a plan of the moon. Jasper Fold has a quill behind each ear. Every sheet is in the same hand, and the ink on some of them is not dry.';
    case 'names':
      return "The Namewright. A bare tent, a table, a ledger, and a very old woman with a pen. People wait on a bench to buy a name for a child, or a boat, or to sell one they are tired of. The ledger is in two columns, and one is a good deal longer than the other.";
    case 'turn':
      return "The Fair Green, where the rows meet. A ship's mast is set in the turf, hung with lanterns to the top, with bunting going out from it to every corner, and room all round for people to stand about and be seen. Whoever is going anywhere in the Fair crosses it, sooner or later.";
    case 'lamps':
      return here(s, 'ysolt')
        ? "Venn's Lamps. Hundreds, all lit, and the tent is not hot. Ysolt Venn is trimming a wick with a pair of gold scissors. Her lamps do not flicker when you breathe on them. In the light of the nearest, the stitching on your jacket is exactly the colour it is."
        : "Venn's Lamps. Hundreds, all lit, and the tent is not hot.";
    case 'clocks':
      return 'The Clockwife. Every clock in the tent tells a different time, and she can tell you which is right for what: this one for tides, this for bread, this for how long a person will stay angry.';
    case 'lantern':
      return 'Lantern Row, the middle of the Fair and the brightest. Brass, glass, rope and hot pastry. A lantern on every pole, and under every lantern somebody arguing about a price.';
    case 'knots':
      return 'Rope and Knot. Sal Hemp sells rope by the fathom and knots by the each: a knot to hold a boat, a knot to hold a promise, a knot for remembering one thing. She ties them while you watch, and you still cannot see how.';
    case 'songs':
      return 'The Song-catcher. Shelves of stoppered jars, each with a paper label and nothing in it. Lin Corry takes one down and holds it to your ear, and somebody a long way off is singing a child to sleep.';
    case 'cookfires':
      return 'The cookfires. Six fires in a ring, a pot on each, and everyone who works the Fair eating standing up. Nobody trades here. It is the one place in the Fair where a thing is only what it is.';
    case 'threekeys':
      return here(s, 'quince')
        ? holds(s, 'page')
          ? 'The Three Keys. Mr Quince has turned a little away from you, towards his boxes, as a man does when a thing is finished.'
          : 'The Three Keys. No goods on show: a table with a dark cloth, and behind it a wall of small locked boxes, each with a label. Mr Quince sits with his hands folded. On the cloth in front of him, flat under a sheet of glass, is a page of an atlas, cut clean down one side.'
        : 'The Three Keys. A table, a dark cloth, a wall of small locked boxes. Nobody behind it.';
    case 'pies':
      return 'The Pie-wife. A brick oven on a cart, and Goody Marsh, who is the size and shape of the oven, and who knows the business of every stall on the Strand and will tell you all of it for the price of listening.';
    case 'whisper':
      return 'Whisper Row, the last and the darkest, nearest the sea. Fewer lanterns. The stalls here do not call out. People come down this row on purpose, and talk low, and do not look at each other.';
    case 'shore':
      return 'The Strand. Hard wet sand going out and out to where the sea has gone. The lights of the Fair lie on it in long streaks. Behind you your footprints fill slowly with water.';
    case 'halt':
      return s.tick >= 22
        ? 'Strand Halt: a platform of old sleepers, one lamp on a post, and a single line of rail coming out of the dunes and going back into them. There is a glow in the north, low down, and it is getting nearer.'
        : 'Strand Halt: a platform of old sleepers, one lamp on a post, and a single line of rail coming out of the dunes and going back into them. Nothing on it. A board says: EMBER LINE. STOPS BY REQUEST OF THE FAIR.';
    case 'puppets':
      return 'The puppet booth. A striped box no bigger than a wardrobe, with a little lit stage, and a crowd of children sitting in the sand in front of it, perfectly silent.';
    default:
      return '';
  }
}

/** The page is yours. */
function bought(s: State, how: number): void {
  take(s, 'page');
  s.flags.paid = how;
}

function acts(s: State): Act[] {
  const f = s.flags;
  const out: Act[] = [];
  const add = (cond: unknown, say: string, go: (s: State) => string, takes?: number) => {
    if (cond) out.push({ say, go, takes });
  };
  if (struck(s).includes(s.at)) return out;
  const q = here(s, 'quince') && !holds(s, 'page') && !f.lost;
  switch (s.at) {
    case 'gate':
      add(!f.toll, 'Pay the toll: say one true thing', (st) => {
        st.flags.toll = 1;
        learn(st, 'strike');
        learn(st, 'halt');
        return `"I am looking for somebody," you say, "and I do not know if she wants to be found." Old Hake considers it, and lifts the rope. "That will do. Now listen, because I say it once. Pedlars' Row comes down first, then Lantern, then Whisper. When the sun is up there is nothing here but sand, and you do not want to be standing on it wondering where your bargain went. If you need to be away fast, the night train stops at the Halt while we strike. Only then."`;
      });
      break;
    case 'threekeys':
      add(q && !has(s, 'price'), 'Ask for Plate 61', (st) => {
        learn(st, 'price');
        learn(st, 'quince');
        learn(st, 'keys');
        return `"Ah," says Mr Quince. "The owner." He does not seem surprised. "I do not sell for coin. I sell a lost thing for a thing that will be missed. From you, I would take the last letter of your name. Or a song, if you have one worth having. Or the note in your left-hand pocket, the one you keep touching." He lifts the glass an inch. "Or a fourth thing, which you do not have."`;
      });
      add(q && has(s, 'price') && s.name.length > 1, 'Pay with the last letter of your name', (st) => {
        const whole = st.name;
        st.name = whole.slice(0, -1);
        st.flags.letter = 1;
        bought(st, 1);
        return `He takes a small empty box from the wall and opens it. "Say it," he says. You say your name. Something goes out of the end of it, like the last step of a stair that is not there, and the box shuts. You look at the map. Beside your footprints, in small neat letters: ${st.name}. He slides the page across. "It will still be you who answers," says Mr Quince. "Mostly."`;
      });
      add(q && has(s, 'price') && has(s, 'song1'), 'Pay with the verse of the waysong', (st) => {
        st.know = st.know.filter((k) => k !== 'song1');
        bought(st, 2);
        return `"Sing it into the box," he says. You do. It is the oddest thing: you can hear yourself singing, and as each line goes into the box you cannot think what it was. When you stop there is a tune in your head with no words on it at all. He slides the page across.${f.jar ? ' In your pocket, the jar is faintly warm.' : ''}`;
      });
      add(q && has(s, 'price') && holds(s, 'note'), "Pay with Maren's note", (st) => {
        drop(st, 'note');
        bought(st, 3);
        return 'You know it by heart. You tell yourself that is the same as having it. He takes it by one corner, reads both sides without any expression, and puts it in a box, and locks the box, and you find you were wrong. He slides the page across.';
      });
      add(q && has(s, 'price') && !has(s, 'lampwant'), 'Ask what the fourth price is', (st) => {
        learn(st, 'lampwant');
        return `For the first time he looks like a man who wants something. "Ysolt Venn, on Lantern Row, makes a lamp that shows what is so and nothing else. I buy and sell lost things. Half of what is brought to me is not what its seller says it is. I have asked her for the smallest of them every year for eleven years." He smooths the cloth. "She will not sell to me. She might to you."`;
      });
      add(q && holds(s, 'lamp'), 'Put the lamp on his table', (st) => {
        drop(st, 'lamp');
        bought(st, 4);
        return 'He does not touch it at first. Then he lifts the glass off the page and holds the lamp over it, and you both look. Every line of the coast is where it is. The rock is there. In the margin, in a hand you know, a few words stand up out of the paper that were not there by lantern light. "Genuine," says Mr Quince, a little hoarsely. "They so seldom are." He slides the page across, and keeps his eyes on the lamp.';
      });
      add(q && has(s, 'price') && !f.offered, 'Offer him the map', (st) => {
        st.flags.offered = 1;
        return 'You have it half out of your jacket before you know you mean to. Mr Quince goes very still, and then, slowly, sits back. "No," he says. "Put that away. I know what that is. I should never be rid of you, or of her, or of the other one." His eyes go to the empty air at your shoulder, and away again.';
      });
      break;
    case 'lamps':
      add(here(s, 'ysolt') && has(s, 'lampwant') && !has(s, 'tunewant') && !holds(s, 'lamp') && !f.paid, 'Ask for her smallest lamp', (st) => {
        learn(st, 'tunewant');
        return `"For Quince." It is not a question. "He would only use it to haggle." She snips a wick. "But I will tell you what I want, and it is not coin either, this is not that sort of fair. There is a tune going round tonight. Perrin Joy has it on his fiddle, and I have heard it four times and cannot keep it past the end of the row. Bring it me whole, so that I can whistle it over my work, and you may have the lamp and do what you like with it."`;
      });
      add(here(s, 'ysolt') && has(s, 'tunewant') && has(s, 'tune') && !holds(s, 'lamp') && !f.paid, 'Whistle her the tune', (st) => {
        take(st, 'lamp');
        return 'You whistle it through, all three turns. Half way she joins in, a third below. At the end she laughs out loud, and goes on whistling, and reaches down from the back of the stall a lamp no bigger than an egg-cup. "It will not lie to you," she says. "Be sure that is what you want, before you light it."';
      });
      add(here(s, 'ysolt') && !f.looked, 'Hold the map under one of her lamps', (st) => {
        st.flags.looked = 1;
        return 'You do. The ink is browner than you thought, and older. Your name is in a different hand from everything else on the sheet: the map\'s own. And the prints with no name, in this light, are not empty beside them. There is a name there. It has been scraped out with a knife, so carefully that only the lamp can find the scar.';
      });
      break;
    case 'clocks':
      add(!f.asked, 'Ask her how long the Fair has left', (st) => {
        st.flags.asked = 1;
        learn(st, 'strike');
        const left = DAY - st.tick;
        return `She consults a clock shaped like a ship. "Pedlars' Row ${st.tick >= 14 ? 'is down already' : `has ${14 - st.tick} of your steps`}. Lantern Row ${st.tick >= 22 ? 'is down' : `has ${22 - st.tick}`}. Whisper Row ${st.tick >= 26 ? 'is down' : `has ${26 - st.tick}`}. And the sun, my dear, has ${left}. I should not dawdle."`;
      });
      break;
    case 'names':
      add(!has(s, 'letter'), 'Ask what a letter of a name is worth', (st) => {
        learn(st, 'letter');
        return `Mother Ash does not stop writing. "To the buyer, a good deal. A letter of a true name is a handle on the person. To the seller?" She blots the line. "You will still turn round when you are called. But a door that knew you may not open. A dog may not come. And there are places that keep a list, and you will not be on it quite as you were."`;
      });
      add(!f.unnamed, 'Ask about somebody who has no name at all', (st) => {
        st.flags.unnamed = 1;
        return `Now she stops. She looks, not at you, but a little to one side of you. "There are two ways to come to that," she says. "It can be taken, or it can be given up. The first sort stand very close to people and hope to be asked. The second sort wear gloves." She dips her pen. "You have one of each at this fair tonight. Mind which you speak to."`;
      });
      break;
    case 'maps':
      add(!f.fold, 'Look at his maps', (st) => {
        st.flags.fold = 1;
        return `They are beautiful, and there is not a true line on any of them. "Your own work?" you say. "Every one," says Jasper Fold, proudly, and then sees the corner of parchment in your jacket, and his face changes. "That is not, though, is it," he says, very quietly. "I will give you the stall for it. I will give you the stall and the horse." You button your jacket.`;
      });
      break;
    case 'songs':
      add(has(s, 'song1') && !f.jar, 'Let her hear the verse you know', (st) => {
        st.flags.jar = 1;
        take(st, 'jar');
        return `You sing it. Lin Corry has a jar unstoppered before the second line, and stops it at the last word, and writes a label. "That is an old one. I have been after that one." She weighs it in her hand, and then, to your surprise, gives it to you. "You keep it. I have heard it now, and I do not forget. But you might. Things get lost at this fair. That is what it is for."`;
      });
      add(!has(s, 'song1') && !f.jars, 'Ask what is in the jars', (st) => {
        st.flags.jars = 1;
        return '"Songs somebody stopped singing." She turns one to the light. "A song is the oldest sort of map there is. You cannot burn it and you cannot strike a line through it. You can only get everybody who knows it to forget, and that takes a great deal longer." She looks at you. "You do not have one yet. Come back when you do."';
      });
      break;
    case 'knots':
      add(!f.knot, 'Ask for a knot for remembering one thing', (st) => {
        st.flags.knot = 1;
        return `"What thing?" You think. "Why I came." Sal Hemp nods, and ties it in a bit of tarred twine in about a second, and puts it in your hand. It is small and hard and there is no end to be found on it. "No charge," she says. "You will want it later more than I want anything for it now."`;
      });
      break;
    case 'pies':
      add(!has(s, 'flap'), 'Ask her about the Three Keys', (st) => {
        learn(st, 'flap');
        return `"Quince? Never took a penny off anyone in his life, and half the Strand owes him something worse. He had a man's laugh off him last year. You can hear it in the box if you put your ear to it." She slides a tray into the oven. "He is fair, mind. He names his price and keeps to it. And if you want to see what he is doing when he thinks nobody is looking, his back flap laces with one cord, and it gives onto my woodpile."`;
      });
      add(holds(s, 'bread') && !holds(s, 'pie'), 'Trade your bread for a pie', (st) => {
        drop(st, 'bread');
        take(st, 'pie');
        return `She turns the half loaf over and sniffs it. "Hall bread. Hesper Dunn's, or I am a herring. We were girls together in Harrow." A pie comes across the board, too hot to hold. "Tell her Goody Marsh still has her mother's song, most of it. She will know what I mean."`;
      });
      break;
    case 'fortune':
      add(!f.cards, 'Sit down', (st) => {
        st.flags.cards = 1;
        return `She turns three blank cards. "One behind you that you know. One behind you that has no name, and would follow you off the edge of the world for the sake of being drawn. And one coming who threw a name away on purpose, and has been looking for you since the pigeon." She turns a fourth, and frowns at nothing. "And a woman on a rock, walking in a circle. That one is not behind you. That one is ahead."`;
      });
      break;
    case 'puppets':
      add(
        !has(s, 'valley'),
        'Sit in the sand and watch',
        (st) => {
          learn(st, 'valley');
          return 'A puppet in a long coat sits at a desk with a pen as tall as himself. He draws a blue line across a green cloth. Somebody behind the stage pours water from a jug. A little painted valley, with a little painted house, goes under, and a very small puppet is left sitting on the roof. That is all. The children do not clap. They get up and go away quietly, as if they had been told something.';
        },
        1,
      );
      break;
    case 'auction':
      add(here(s, 'finder') && !has(s, 'bidder'), 'Listen to what the one in gloves is asking', (st) => {
        learn(st, 'bidder');
        return `You get near enough to hear. Not bidding: asking, of the auctioneer's clerk, in a voice with nothing in it. "A single sheet. A coast. It will have been cut, not torn." The clerk says try Whisper Row. The grey gloves put a coin on the table for the answer, and something else beside it that makes the clerk go white, and leave.`;
      });
      break;
    case 'wagons':
      add(!f.cartlook, "Look in the back of Quince's cart", (st) => {
        st.flags.cartlook = 1;
        return 'Boxes, each with a label in a neat slanting hand. A LAUGH, HEARTY. THE WAY TO MY MOTHER\'S HOUSE. ONE WEDNESDAY. A NAME (GIVEN UP). You do not touch that one. It is the only box with no dust on it.';
      });
      break;
    case 'shore':
      add(!f.prints, 'Look back at your footprints', (st) => {
        st.flags.prints = 1;
        return 'Yours come down from the Fair in a line and stop where you stand. A yard to the left of them there is a second line, pressed just as deep, filling with water just as slowly, made by nobody. You did not need the map to see them. That is new.';
      });
      break;
    case 'halt':
      add(holds(s, 'page') || f.lost, 'Board the night train', (st) => {
        st.flags.out = 1;
        return '';
      });
      add(!holds(s, 'page') && !f.lost, 'Look up the line', () => 'Rail, dune grass, dark. If there is a train it is a long way off yet. You have not got what you came for, and it is still back there among the lanterns.');
      break;
    default:
      break;
  }
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const late = !f.out;
  const board = late
    ? 'The sun comes up out of the marsh, and where the Fair was there is sand, and pegs, and one glove. A whistle sounds. You run for the Halt as you have never run, and somebody on the step of the last carriage puts down a hand and hauls you in.'
    : 'It comes in with its fire-door open and sparks going up, six dark carriages and a van, and stops for exactly as long as it takes you to climb on.';
  if (f.lost)
    return {
      id: 'lost',
      title: 'Sold to another',
      text: [
        'You were not quick enough. The page went into a long grey coat on Whisper Row while you were somewhere else, and Mr Quince, packing his boxes, would not say for what. "A fair price," he said. "The buyer had already paid it."',
        board,
        'You stand in the corridor with the map inside your jacket. Somewhere in these six carriages is Plate 61, and whoever is carrying it. You unfold the map. It begins, obligingly, to draw a train.',
      ],
    };
  const paid =
    f.paid === 1
      ? `Somebody on the platform calls a name that is nearly yours, and you are a moment late in turning round.`
      : f.paid === 2
        ? f.jar
          ? 'In the corridor you take the jar out of your pocket and ease the stopper. Your own voice comes out, small and clear, and you stand and learn the verse again from yourself, line by line. Mr Quince has it in a box. So, now, have you.'
          : 'There is a tune in your head. You hum it. It used to mean something, and tell you where to put your feet.'
        : f.paid === 3
          ? 'Your hand goes to your left-hand pocket and finds nothing there, and goes on doing it for a long time.'
          : 'You paid with a tune you learned for the purpose and a lamp you carried across a field. You have everything you came with. You are not sure anybody has ever done that here before.';
  return {
    id: ['', 'letter', 'song', 'note', 'lamp'][f.paid ?? 0] || 'lost',
    title: ['', 'A letter short', 'A song short', 'The note', 'Owing nothing'][f.paid ?? 0],
    text: [
      board,
      paid,
      'You find an empty compartment and lay Plate 61 on the seat. The west coast, in a hand two hundred years dead. A bay. Nine small dots going out from the shore, and a tenth with a ring round it, and at the end of them a rock with a lighthouse on it no bigger than a grain of rice. Its name has been scratched out. In the margin, in fresh ink, Maren has written it back.',
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    holds(s, 'page') ? 'You have Plate 61.' : 'You do not have the page. Somebody in grey gloves does, and is on the same train.',
    f.paid === 1 ? `It cost the last letter of your name. The map writes you as ${s.name}.` : f.paid === 2 ? (f.jar ? 'It cost the verse of the waysong, and you had kept a copy.' : 'It cost the verse of the waysong.') : f.paid === 3 ? "It cost Maren's note." : f.paid === 4 ? 'It cost you nothing that was yours.' : 'You paid nothing, and have nothing.',
    has(s, 'song1') || (f.paid === 2 && f.jar) ? 'You have the first verse of the waysong.' : 'You do not have the waysong.',
    f.seen ? 'The one in grey gloves has seen your face.' : 'The one in grey gloves has not seen you.',
    has(s, 'valley') ? 'You have seen the puppet play about the river.' : 'You did not see the puppet play.',
    f.looked ? 'You know the nameless one had a name, and that it was cut out.' : 'You have not looked at the map by a true lamp.',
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
          'It has folded away the Hall, and Low Harrow on top of that. The Fair it is drawing in a lighter line than either, as if it did not expect to need it long.',
          s.flags.letter ? `Beside your footprints it writes ${s.name}. It did not hesitate. It seems to think that is who you are.` : 'Stalls that have been struck it does not rub out. It puts a cross through them, and leaves them.',
        ],
      };
    case 'page':
      return {
        title: 'Plate 61 of the Great Atlas',
        text: [
          'One sheet of vellum, cut clean down the binding edge. The west coast, a bay, soundings in fathoms in a tiny upright hand.',
          'From the shore, a line of nine small dots goes out across the bay, and a tenth with a ring round it and the words "under, at all states but the lowest". At the end of the line, a rock, a lighthouse, and a name scratched out so hard the skin is torn.',
          'In the margin, in fresh brown ink, in Maren\'s hand: Quill Rock.',
        ],
      };
    case 'lamp':
      return {
        title: "Ysolt Venn's smallest lamp",
        text: ['Brass, no bigger than an egg-cup, with a wick like a thread. It is not lit. She told you to be sure, first.', 'Mr Quince has wanted one for eleven years.'],
      };
    case 'pie':
      return { title: 'A hot mutton pie', text: ['Too hot to eat and too good not to. Goody Marsh made it, who was a girl in Low Harrow with Hesper Dunn.'] };
    case 'jar':
      return { title: 'A stoppered jar', text: ['Green glass, a cork, a paper label in Lin Corry\'s writing: WAYSONG, FIRST VERSE. SUNG BY THE OWNER.', 'It weighs nothing. If you hold it to your ear you can hear yourself, very small, getting the third line slightly wrong.'] };
    case 'bread':
      return { title: 'Bread and cheese', text: ['The last of the loaf from the Hall kitchens. It has come a long way.'] };
    case 'wrapper':
      return { title: 'An oilcloth wrapper', text: ['A square of oilcloth, creased to the shape of one large sheet folded in four.', `On the outside, in Maren's quick hand: "For you. Plate 61. He will say it was never there. It was. Do not let it be struck."`] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

/** A stall: a table across the back, and whatever it sells. */
const stall = (goods: string, h = 130) => `<rect x="24" y="${h - 36}" width="102" height="20"/>${goods}`;
const lanterns = (r: number) => row(16, (i) => `<circle cx="${40 + i * 81}" cy="8" r="${r}"/>${r > 3 ? `<circle cx="${40 + i * 81}" cy="8" r="1.5"/>` : ''}`);
const FURNISH: Record<string, string> = {
  wagons: row(3, (i) => `<rect x="${28 + i * 76}" y="${50 + (i % 2) * 70}" width="52" height="30" rx="5"/><circle cx="${36 + i * 76}" cy="${46 + (i % 2) * 70}" r="6"/><circle cx="${72 + i * 76}" cy="${46 + (i % 2) * 70}" r="6"/><circle cx="${36 + i * 76}" cy="${84 + (i % 2) * 70}" r="6"/><circle cx="${72 + i * 76}" cy="${84 + (i % 2) * 70}" r="6"/>`),
  gate: '<circle cx="26" cy="86" r="5"/><circle cx="104" cy="86" r="5"/><path d="M26 86q39 12 78 0"/><rect x="92" y="40" width="20" height="16"/>',
  auction: row(3, (i) => `<path d="M28 ${78 + i * 22}h154"/>`) + '<rect x="86" y="38" width="38" height="20"/>',
  fortune: '<path d="M38 45h14M45 38v14"/>',
  pens: row(4, (i) => `<rect x="${16 + i * 76}" y="44" width="64" height="104"/>`) + '<path d="M16 96h292"/>',
  pedlars: lanterns(3),
  lantern: lanterns(4),
  whisper: row(8, (i) => `<circle cx="${60 + i * 168}" cy="8" r="3"/>`),
  turn:
    '<circle cx="160" cy="157" r="10"/><circle cx="160" cy="157" r="3.5"/><circle cx="160" cy="157" r="92" stroke-dasharray="2 7"/>' +
    row(8, (i) => `<path d="M160 157L${160 + Math.cos((i / 8) * 6.283 + 0.39) * 138} ${157 + Math.sin((i / 8) * 6.283 + 0.39) * 138}" stroke-dasharray="6 3 1 3"/>`) +
    row(6, (i) => `<rect x="${154 + Math.cos((i / 6) * 6.283) * 58}" y="${153 + Math.sin((i / 6) * 6.283) * 58}" width="12" height="8" rx="2"/>`) +
    '<circle cx="62" cy="258" r="20"/><circle cx="62" cy="258" r="6"/>' +
    row(6, (i) => `<path d="M62 258L${62 + Math.cos((i / 6) * 6.283) * 20} ${258 + Math.sin((i / 6) * 6.283) * 20}"/>`) +
    '<rect x="238" y="40" width="46" height="22" rx="3"/><path d="M244 62v8M278 62v8"/>',
  maps: stall(row(4, (i) => `<rect x="${20 + i * 29}" y="36" width="21" height="28"/>`)),
  names: stall('<rect x="47" y="42" width="56" height="34"/><path d="M75 42v34"/>'),
  lamps: stall(row(10, (i) => `<circle cx="${25 + (i % 5) * 25}" cy="${42 + Math.floor(i / 5) * 28}" r="6"/><circle cx="${25 + (i % 5) * 25}" cy="${42 + Math.floor(i / 5) * 28}" r="1.6"/>`), 140),
  clocks: stall(row(6, (i) => `<circle cx="${32 + (i % 3) * 43}" cy="${42 + Math.floor(i / 3) * 30}" r="11"/><path d="M${32 + (i % 3) * 43} ${42 + Math.floor(i / 3) * 30}l${5 - i * 2} -6"/>`), 140),
  knots: stall(row(4, (i) => `<circle cx="${32 + i * 29}" cy="50" r="10"/><circle cx="${32 + i * 29}" cy="50" r="5"/>`), 120),
  songs: stall(row(10, (i) => `<rect x="${22 + (i % 5) * 23}" y="${28 + Math.floor(i / 5) * 24}" width="13" height="18" rx="4"/>`), 110),
  cookfires: row(6, (i) => `<circle cx="${110 + Math.cos((i / 6) * 6.283) * 60}" cy="${125 + Math.sin((i / 6) * 6.283) * 60}" r="11"/><circle cx="${110 + Math.cos((i / 6) * 6.283) * 60}" cy="${125 + Math.sin((i / 6) * 6.283) * 60}" r="4"/>`) + '<rect x="186" y="150" width="24" height="44"/><path d="M186 161h24M186 172h24M186 183h24"/>',
  threekeys: stall(row(15, (i) => `<rect x="${22 + (i % 5) * 22}" y="${26 + Math.floor(i / 5) * 16}" width="16" height="11"/>`), 110),
  pies: stall('<rect x="45" y="30" width="60" height="44" rx="20"/><path d="M57 74v-18h36v18"/>', 120),
  shore: row(6, (i) => `<path d="M${40 + i * 126} ${50 + (i % 2) * 12}q10-6 20 0t20 0" stroke-dasharray="3 4"/>`),
  halt: '<rect x="396" y="20" width="6" height="40"/><circle cx="399" cy="16" r="6"/><rect x="60" y="18" width="120" height="16"/>',
  puppets: '<rect x="28" y="28" width="24" height="24"/><path d="M28 36h24"/>',
};

export const FAIR: Chapter = {
  id: 'fair',
  n: 3,
  name: 'The Dawn Fair',
  heading: 'Salt Strand, by lantern',
  goal: 'You have until sunrise, and the Fair is taken down a row at a time before that. Find the page, and get it back at a price you can live with.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: (past) => (past.rode ? ['wagons', 'pedlars'] : ['gate', 'pedlars']),
  start: (past) => ({
    at: past.rode ? 'wagons' : 'gate',
    tick: Math.min(12, past.fairStart ?? 4),
    carry: ['map', 'note', ...(past.bread ? ['bread'] : [])],
    know: [...(past.quince ? ['quince'] : []), ...(past.keys ? ['keys'] : []), ...(past.song1 ? ['song1'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The lanterns are going pale. ${left} ${left === 1 ? 'step' : 'steps'} to sunrise.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    const down = struck(s);
    let said = '';
    // Nobody is left standing in a stall that has been taken down.
    if (down.includes(s.at)) {
      const d = DOORS.find((x) => (x.a === s.at || x.b === s.at) && !x.secret)!;
      s.at = d.a === s.at ? d.b : d.a;
      said += 'Two men you had not noticed pull four pegs, and the canvas comes down round your ears like a sail. By the time you are out from under it the stall is a bundle on a handcart. ';
    }
    if (STRIKE.some(([t]) => t === s.tick)) said += `A handbell rings along the Fair. ${s.tick === 14 ? "Pedlars' Row is coming down." : s.tick === 22 ? 'Lantern Row is coming down.' : 'Whisper Row is coming down.'} `;
    if (s.tick >= 25 && !holds(s, 'page') && !s.flags.lost) {
      s.flags.lost = 1;
      learn(s, 'bidder');
      said += 'On the map, a pair of prints with a struck-out name stops at the Three Keys, stands a moment, and walks away towards the Halt. Whatever was on that table is not on it now. ';
    }
    // A fiddle carries: he need only be in the next row for you to have another turn of it.
    const near = s.where.fiddler === s.at || DOORS.some((d) => !d.secret && ((d.a === s.at && d.b === s.where.fiddler) || (d.b === s.at && d.a === s.where.fiddler)));
    if (near && !has(s, 'tune')) {
      const need = s.past.ally ? 1 : 3;
      const n = (s.flags.tune = (s.flags.tune ?? 0) + 1);
      if (n >= need) {
        learn(s, 'tune');
        said += s.past.ally ? 'The fiddle again, close by. Tobin, who has not said a word in ten minutes, whistles the whole thing back at him, note for note. "Six years of choir," he says, when you stare. "Do not tell anybody." ' : 'The fiddle again, close by, and this time it stays. You have it, every turn. ';
      } else said += `Perrin Joy's fiddle, close by. It is a tune that goes round three times and each time comes out somewhere else. You have ${n === 1 ? 'the first turn of it' : 'two turns of it'}. `;
    }
    if (s.where.finder === s.at && s.tick >= 16) {
      if (s.hidden) said += `Grey gloves go by. You are ${PLACES.find((p) => p.id === s.at)!.hide}. The map, against your ribs, has gone cold. `;
      else if (!s.flags.seen) {
        s.flags.seen = 1;
        said += 'Somebody in a long coat and grey gloves is standing quite near you, and has been for some time. The face is one you would not know again. It looks at you for exactly as long as it takes to be sure, and looks away. On the map, where their name should be, there is a line ruled through nothing. ';
      }
    }
    if (said) return { said: said.trim() };
  },
  barred(d, s) {
    if (!s.flags.toll && s.at === 'gate') return true;
    const down = struck(s);
    return down.includes(d.a) || down.includes(d.b);
  },
  struck,
  over: (s) => !!s.flags.out || s.tick >= DAY,
  ending,
  endings: 5,
  carried,
  legacy(s) {
    const f = s.flags;
    return {
      page: holds(s, 'page') ? 1 : 0,
      paid: f.paid ?? 0,
      letter: f.letter ? 1 : 0,
      song1: has(s, 'song1') || (f.paid === 2 && f.jar) ? 1 : 0,
      seen: f.seen ? 1 : 0,
      valley: has(s, 'valley') ? 1 : 0,
      scar: f.looked ? 1 : 0,
    };
  },
  assumed: { page: 1, paid: 3, letter: 0, song1: 0, seen: 0, valley: 0, scar: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    size: [1700, 1280],
    furnish: FURNISH,
    ornaments: () =>
      rose(1570, 270, 40) +
      waves(60, 1160, 1640, 1250) +
      plate(1380, 40, 'The Dawn Fair', 'as it stands on Salt Strand, this night only') +
      // Dune grass round the edges of it, and the trodden ground between the tents.
      row(26, (i) => `<path d="M${70 + ((i * 197) % 1560)} ${i % 2 ? 60 + ((i * 31) % 30) : 300 + ((i * 53) % 24)}l-4-9m6 9v-11m2 11l4-9" stroke="${INK}" stroke-width="0.8" fill="none" opacity="${i % 2 ? 0.4 : 0}"/>`) +
      `<text x="850" y="1226" text-anchor="middle" font-size="14" font-style="italic" fill="${INK}" opacity="0.7">the sea, a long way out</text>`,
    extra: (firm) =>
      firm('halt')
        ? `<path d="M1500 1080H1680M1500 1094H1680" stroke="${INK}" stroke-width="1.6" fill="none"/>${row(9, (i) => `<path d="M${1512 + i * 19} 1074v26" stroke="${INK}" stroke-width="1.2"/>`)}<text x="1510" y="1122" font-size="11" letter-spacing="1.8" fill="${INK}" opacity="0.6" stroke="none">THE EMBER LINE</text>`
        : '',
    labels: '<text x="96" y="66">THE DUNES</text><text x="210" y="1150">SALT STRAND, AT LOW WATER</text>',
  },
};

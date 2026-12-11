import { INK, plate, rose, row } from './draw';
import { has, here, holds, learn, take } from './types';
import type { Act, Bearing, Chapter, Door, Meeting, Place, Roamer, State, Walker } from './types';

/**
 * The Unfinished Map, chapter ten: the Under-Survey.
 *
 * The room under the rock, where the kingdom was first measured and cut in
 * copper. Everything the Warden ever struck off is still here, because the
 * copper remembers; so is the one plate he could not bring himself to touch.
 * He is coming down to finish. What is done about him is the reader's to
 * choose, and there is no choice here that is simply the right one.
 */

const PLACES: Place[] = [
  { id: 'shaft', name: 'The Datum Shaft', x: 610, y: 40, w: 180, h: 180, round: true },
  { id: 'zero', name: 'The Nought Room', x: 550, y: 300, w: 300, h: 150, kind: 'cave', floor: 'slate' },
  { id: 'survey', name: 'The First Survey', x: 250, y: 540, w: 900, h: 190, kind: 'cave', floor: 'boards', hide: 'behind a rack of plates' },
  { id: 'ledger', name: 'The Ledger of Strikings', x: 70, y: 820, w: 280, h: 180, kind: 'cave', hide: 'under the ledger desk' },
  { id: 'press', name: 'The Proving Press', x: 1040, y: 810, w: 290, h: 180, kind: 'cave', floor: 'boards' },
  { id: 'strike', name: 'The Striking Room', x: 540, y: 850, w: 320, h: 190, kind: 'cave', floor: 'slate' },
  { id: 'aldwater', name: 'The Lower Press', x: 150, y: 1130, w: 260, h: 170, kind: 'cave' },
];
const DOORS: Door[] = [
  { a: 'shaft', b: 'zero' },
  { a: 'zero', b: 'survey' },
  { a: 'survey', b: 'ledger' },
  { a: 'survey', b: 'press' },
  { a: 'survey', b: 'strike' },
  { a: 'ledger', b: 'aldwater', secret: 'vault', path: [[250, 990], [230, 1060], [270, 1140]] },
];

const KNOW: Record<string, string> = {
  datum: 'Quill Rock is the datum: the one fixed point every other place in the kingdom was measured from.',
  wray: "The nameless one is Ellis Wray of Low Harrow, Maren's apprentice before you.",
  ghost: 'Copper remembers. A line that has been burnished out of a plate can still be seen, with a light held low, as a brightness where the dark was.',
  vault: 'There is a press below the ledger room, down a stair behind the desk. One plate is kept there, apart from all the rest.',
  level: 'The Aldwater plate has never been struck. In its margin, in pencil, in a young man\'s hand: "Level at the weir taken 3 ft high. Error mine. C. H."',
  roll: 'The Roll of Surveyors is cut in copper on the ledger room wall. A name burnished off it is a surveyor who never was.',
  song5: 'The last verse: "Under the light is the place it was measured; under the measure, the thing that was drowned; say what it was, and say it together, and what has been lost may be found."',
};
const CARRY: Record<string, string> = {
  map: "Maren's map",
  note: "Maren's note to you",
  lamp: 'A storm lantern',
  graver: 'A graver, for cutting copper',
  burnisher: 'A burnisher, for taking copper out',
  valley: 'The Aldwater plate, in its oilcloth',
  proofs: 'A quire of proofs, still wet',
};

const DAY = 26;
const DOWN = 8;
const FINISH = 17;
const light = (s: State) => holds(s, 'lamp') || !!s.past.lit;
const descent = (tick: number, lag = 0) => ['shaft', 'zero', 'survey', 'strike'][Math.max(0, Math.min(3, tick - DOWN - lag))];

const WALKERS: Walker[] = [
  { id: 'hale', name: 'Corvin Hale', round: ['strike'] },
  { id: 'finder', name: null, round: ['survey'] },
  { id: 'maren', name: 'Maren', round: ['shaft'] },
  { id: 'tobin', name: 'Tobin Reck', round: ['shaft'] },
  { id: 'nameless', name: null, round: ['shaft'] },
];
const ROAMERS: Roamer[] = [
  { id: 'moth', name: null, kind: 'bird', mood: 'hop', round: ['zero', 'shaft'], hold: 5 },
  { id: 'crab', name: null, kind: 'mouse', mood: 'scurry', round: ['aldwater', 'ledger'], hold: 6 },
  { id: 'cat', name: 'Wick', kind: 'cat', mood: 'prowl', round: ['shaft', 'zero', 'survey', 'press', 'survey'], hold: 4, note: 'Wick the lighthouse cat has come down the rungs after you, which ought not to be possible, and is walking along the tops of the plate racks leaving small exact prints in thirty years of dust.' },
];

function whereIs(id: string, tick: number, s: State): string {
  if (id === 'hale') return descent(tick);
  if (id === 'finder') return descent(Math.min(tick, DOWN + 3), 1);
  return s.at;
}
function bearing(id: string, s: State): Bearing {
  if (id === 'hale') return { kind: 'stick', mood: s.tick >= DOWN + 3 ? 'still' : 'pace', pace: 0.5, gone: s.tick < DOWN, tag: s.flags.rockstruck ? 'has finished' : s.tick >= DOWN + 3 ? 'at the bench' : '' };
  if (id === 'finder') return { kind: 'boot', mood: 'still', pace: 0.4, gone: s.tick < DOWN + 1, tag: 'a name struck out' };
  if (id === 'maren') return { kind: 'boot', mood: 'shuffle', pace: 0.4, gone: !s.past.maren };
  if (id === 'tobin') return { kind: 'boot', mood: 'shuffle', pace: 0.6, gone: !s.past.ally };
  return { kind: 'boot', mood: 'still', pace: 0.4, name: s.flags.ellis || s.past.wray ? 'Ellis Wray' : s.past.said ? 'Ellis' : undefined };
}

const hour = (tick: number): string => (tick < DOWN ? 'Nobody else is down here yet' : tick < FINISH ? 'The Warden is at the bench' : tick < DAY ? 'Late, and the tide is turning' : 'The last of it');

function opening(who: string, past: Record<string, number>): string[] {
  return [
    past.held ? 'You go down the rungs with the Warden\'s boots above your hands.' : 'You go down the rungs. Forty of them. The hatch is a square of grey above you and then a coin and then nothing.',
    `At the bottom there is a round room cut in the living rock, and in the middle of the floor a brass stud no bigger than a button, with a cross cut in it. ${past.lit ? 'A blade of white light comes down the shaft from the lamp, a hundred feet above, and stands on the stud like a pin in a chart.' : 'It is very dark.'}`,
    'This is the nought. Every mile in the kingdom was counted from that button. Beyond it there are doors, and racks, and the dull gold shine of more copper than you have ever seen: the first survey, every sheet of it, and every sheet with places on it that are on no chart you were ever given to copy.',
    past.maren ? `"He will come down," says Maren, behind you. "He has to. He cannot leave it half done. You have a little while, ${who}. Look at everything."` : `You have a little while, ${who}, before anyone follows. Look at everything.`,
  ];
}

function look(s: State): string {
  const f = s.flags;
  switch (s.at) {
    case 'shaft':
      return `The datum shaft. Rungs going up, a brass stud in the floor. ${s.past.lit ? 'The light from the lamp stands on it. Every few seconds, as the lens turns, it winks.' : 'You can only just see it.'}`;
    case 'zero':
      return 'The Nought Room. A brass meridian line is let into the floor from wall to wall, and along it the first surveyors have cut their initials, each beside the year they began. The last pair but two is C. H. The last pair is M. After M. somebody began an E, and it has been burnished out so hard there is a dip in the metal.';
    case 'survey':
      return `The First Survey. A gallery eighty paces long, racked floor to roof with copper plates on edge like books. Each rack has a county's name. ${light(s) ? 'Where the light falls across a plate you can see two maps in it: the one that is cut there, dark, and another, bright, in all the places where something has been rubbed away.' : 'They are too dark to read.'}${s.tick > DOWN + 3 ? ' Somebody in grey gloves is standing at the far end with their hands folded, waiting to be told what to do.' : ''}`;
    case 'ledger':
      return `The Ledger of Strikings. A desk, a book as big as a door, a pen. On the wall, a sheet of copper as tall as a man, cut with names in a column: the Roll of Surveyors. ${has(s, 'vault') ? 'Behind the desk a narrow stair goes down.' : 'The wall behind the desk is hung with a green baize curtain.'}`;
    case 'press':
      return `The Proving Press. An iron star-wheel press, a slab, a dabber, a keg of ink stiff as tar, and a ream of paper gone the colour of tea. ${f.printed ? 'The lines over your head are hung with proofs of a valley.' : 'This is where a plate was proved before it went up to the Hall: one pull, to see that it said what was meant.'}`;
    case 'strike':
      return s.tick >= DOWN + 3
        ? `The Striking Room. A bench, a vice, a lamp with a green shade. The Warden is sitting at the bench with his coat off and a plate clamped in front of him, and a burnisher in his hand.${f.rockstruck ? ' He is not working. The plate is as smooth as a pond.' : s.past.lit ? ' Every few seconds a bar of light comes down the passage and across the copper, and when it does he stops.' : ' He works like a man planing a door.'}`
        : `The Striking Room. A bench, a vice, a lamp with a green shade, and a rack of steel tools worn thin. A plate is clamped on the bench: a bay, ten stones, a rock. One corner of it has been rubbed bright, long ago, and left.${holds(s, 'burnisher') ? '' : ' A burnisher lies beside it, where it was put down thirty years ago.'}`;
    case 'aldwater':
      return f.plate
        ? 'The Lower Press. A cupboard of a room, dry, with one shelf. The shelf is empty now.'
        : 'The Lower Press. A cupboard of a room, dry, with one shelf, and on the shelf one plate, wrapped in oilcloth and tied with red tape. There are thirty years of dust on everything in the Under-Survey. There is none on this.';
    default:
      return '';
  }
}

/** Standing in front of him at the bench. It comes round as often as you come back. */
function reckoning(s: State): Meeting {
  const f = s.flags;
  const list: Act[] = [];
  const end = (st: State, how: number) => {
    st.flags.end = how;
  };
  if (holds(s, 'valley'))
    list.push({
      say: 'Put the Aldwater plate on the bench in front of him',
      go: (st) => {
        end(st, 1);
        return '';
      },
    });
  if (holds(s, 'proofs'))
    list.push({
      say: 'Show him a proof, and tell him the rest go ashore tonight',
      go: (st) => {
        end(st, 3);
        return '';
      },
    });
  if (!f.why)
    list.push({
      say: 'Ask him why',
      go: (st) => {
        st.flags.why = 1;
        return '"Because a chart must be true," says Corvin Hale. "That is the whole of my trade. And if there is a thing on it that is not there, a village under forty feet of water, shall I leave it on, to send some carter down a road into a lake? I took it off. That was right. Then the road that went to it, because a road must go somewhere. Then the name of the road. Then a woman who kept writing to ask where her sister\'s house had gone." He turns the burnisher over. "Each one was right. I have never done a thing in my life that was not correct. Add them up, and look."';
      },
    });
  if (s.past.ally && !f.tobin)
    list.push({
      say: 'Let Tobin try',
      go: (st) => {
        st.flags.tobin = 1;
        return '"What would you take to stop?" says Tobin, in his market voice, and the Warden actually smiles. "I have been asked that by a king," he says. "There is nothing I want. That is what is the matter with me." Tobin thinks. "Then what would you take," he says, more slowly, "to have not done it?" The burnisher stops moving. He does not answer. But he does not start again at once.';
      },
    });
  list.push({
    say: 'Step back out',
    go: (st) => {
      st.at = 'survey';
      return 'You go back up into the gallery. Behind you the small dry sound begins again.';
    },
  });
  return {
    text: f.rockstruck
      ? 'The Warden does not look up. "It is done," he says. "It was the last. There is nothing left now that remembers." He sounds like a man who has put down something heavy and found that his arms still ache.'
      : `The Warden does not look up. "You may watch," he says. "I began this plate thirty years ago and could not finish it. I have finished everything else."${s.past.haleknows && !f.mine ? ' He nods at a small book open beside the vice. Your name is in it, in his hand, and the ink is dry.' : ''}`,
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
  if (s.at === 'strike' && s.tick >= DOWN + 3 && !f.end) {
    add(holds(s, 'valley'), 'Put the Aldwater plate on the bench in front of him', (st) => ((st.flags.end = 1), ''));
    add(holds(s, 'proofs'), 'Show him a proof, and tell him the rest go ashore tonight', (st) => ((st.flags.end = 3), ''));
  }
  switch (s.at) {
    case 'zero':
      add((p.song5 || has(s, 'song5')) && !f.sung, 'Sing the waysong through, here, on the line', (st) => {
        st.flags.sung = 1;
        learn(st, 'vault');
        return `You start it alone, and badly. The lamp-wife's yard; the stoker's shovel; the charcoal-burner's hearth; ten stones out. ${p.maren ? 'Maren comes in on the third verse, flat. ' : ''}And on the last, "say what it was, and say it together", there is a second voice at your shoulder that you have never heard: young, hoarse from want of use, exactly in tune. The room rings like a glass. Somewhere to the west, below you, a door that has been shut for thirty years shifts in its frame. Under the measure, the thing that was drowned.`;
      });
      add(!f.line, 'Read the initials on the line', (st) => {
        st.flags.line = 1;
        learn(st, 'wray');
        return 'Each surveyor cut their own, the day they were sworn. C. H., neat as type. M., with a flourish she would be ashamed of now. And the place where the next was begun. You put your thumb in the dip. E. It was taken out before the second letter could be cut. Whoever did it leaned on the tool.';
      });
      break;
    case 'survey':
      add(!has(s, 'ghost'), light(s) ? 'Hold the light low across a plate' : 'Run your fingers over a plate', (st) => {
        learn(st, 'ghost');
        return light(st)
          ? 'You take one down at hazard. The south road, the Hall, Low Harrow. Tilt it, and there is another country in it: bright threads where the dark was cut away. A lane. A ford. A farm called Wray\'s. A whole valley running up into the hills beyond the fair field, with a river in it, and a mill, and a church with a spire, and a name in fine italic capitals: ALDWATER. He could take the ink out. He could not take out the place where it had been.'
          : 'You cannot see, so you feel. The cut lines are sharp under your fingers. But between them there are others: smooth, shallow, wide, like the scar of a burn. Roads that go nowhere. A valley with a river in it. He rubbed them out, and the rubbing is still there.';
      }, light(s) ? 0 : 1);
      break;
    case 'ledger':
      add(!f.book, 'Open the ledger at the beginning', (st) => {
        st.flags.book = 1;
        learn(st, 'vault');
        return 'The first entry is thirty years old, in a young, upright hand. "Aldwater, par. of St Bride. Struck from sheets 60 to 62 and index, the place no longer existing. Plate removed to the lower press. C. Hale, Asst Surveyor." Then a week\'s gap. Then: "The Aldwater road." Then a mill-leat, a bridge, a carrier\'s name. The entries come faster. By the tenth year there is one a day. You look behind the desk. There is a curtain, and behind the curtain a stair.';
      });
      add(f.book && !f.ellis, 'Find the entry for Ellis Wray, rule it through, and write the name back', (st) => {
        st.flags.ellis = 1;
        learn(st, 'wray');
        learn(st, 'roll');
        return 'Nine years back. "E. Wray, apprentice. For drawing from hearsay a place not on the charts. Struck from the Roll, the indentures, and the parish." You take the pen. You rule one line through the whole entry, as he rules them, and under it you write, as plainly as you were ever taught: ELLIS WRAY. Nothing happens. Then somebody sneezes. There is a person standing by the desk: your age or a little more, thin, in clothes nine years too small, staring at their own hands. "Oh," says Ellis Wray. It is the voice of somebody who has not been answered in a long time. "Oh. I had forgotten I was this tall."';
      });
      add(f.ellis && p.haleknows && !f.mine, 'Ask Ellis about your own name', (st) => {
        st.flags.mine = 1;
        return '"He wrote it in his pocket book," says Ellis. "I was standing behind him. I was always standing behind somebody. He means to enter it here when he has done the Rock." Ellis takes the pen from you, turns to the last used page, and writes your name at the foot of it, large, with today\'s date, and under it: "Entered in error. Stands." "There. He never goes back over a page. He told me that himself, the day he struck me."';
      });
      add(holds(s, 'burnisher') && has(s, 'roll') && !f.end, "Find Corvin Hale on the Roll of Surveyors, and burnish him out", (st) => {
        st.flags.end = 2;
        return '';
      });
      add(!has(s, 'roll'), 'Look at the Roll', (st) => {
        learn(st, 'roll');
        return 'Every surveyor the Hall ever swore, cut one under another in copper. Near the bottom: CORVIN HALE. Then MAREN, with a fresh scratch through it that has not gone deep. Then a bright smooth place the length of a name.';
      });
      break;
    case 'aldwater':
      add(!f.plate, 'Untie the tape', (st) => {
        st.flags.plate = 1;
        take(st, 'valley');
        learn(st, 'level');
        return 'It is the most beautiful plate you have ever seen. A valley, drawn by somebody who loved it: every hedge, every orchard, the mill-race, forty roofs each with its own chimney. It has never been struck. Not a line. And it has been handled: the edges are worn bright by one pair of hands, taking it down, and looking, and putting it back. In the margin, in pencil, faint: "Level at the weir taken 3 ft high. Error mine. C. H." Then a date. Then, under it, the same three words again, and another date, a year later. And again. Thirty times.';
      });
      break;
    case 'press':
      add(holds(s, 'valley') && !f.printed, 'Ink the Aldwater plate, and pull proofs', (st) => {
        st.flags.printed = 1;
        take(st, 'proofs');
        return `${p.maren ? 'Maren tells you how, from a stool, with her bad hand in her lap: warm the plate, dab it, wipe with the heel of your palm. ' : 'You have watched it done a hundred times. Warm the plate, dab it, wipe with the heel of your palm. '}Damp paper, blankets, and then the star-wheel, which takes all your weight on each spoke. You peel the sheet back. Aldwater, in black on cream, as sharp as the day it was cut, with a pencilled confession in the margin that has come out grey. You pull twenty. ${f.ellis ? 'Ellis hangs them on the lines, and reads each one as it goes up.' : 'You hang them on the lines.'}`;
      }, 2);
      break;
    case 'strike':
      add(s.tick < DOWN + 3 && !holds(s, 'burnisher'), 'Take the burnisher', (st) => {
        take(st, 'burnisher');
        return 'Steel, with a boxwood handle dark from one hand. It is heavier than it looks. This is the thing that does it. You put it inside your jacket, and it is cold through your shirt.';
      });
      add(s.tick < DOWN + 3 && !holds(s, 'graver') && !f.recut, 'Take a graver from the rack', (st) => {
        take(st, 'graver');
        return 'The smallest, the one for lettering. Maren has one like it, and never lets you use it.';
      });
      add(s.tick < DOWN + 3 && holds(s, 'graver') && !f.recut, 'Cut the bright corner of the Rock plate back in', (st) => {
        st.flags.recut = 1;
        return `He took out a compass rose and the first letter of a name, thirty years ago, and stopped. ${p.maren ? 'Maren stands at your shoulder and does not touch your hand. "Lean from the elbow. Let the tool do it. Do not be clever."' : 'You know how it should go. You have only ever done it on practice copper.'} The graver bites, and a bright curl comes up in front of it. Q. Your first letter on a master plate. It is not as good as his. It is there.`;
      }, 2);
      break;
    default:
      break;
  }
  return out;
}

/** What became of everybody: the same in every ending, and different for every reader. */
function after(s: State, mended: boolean): string[] {
  const f = s.flags;
  const p = s.past;
  const out: string[] = [];
  if (p.stairname) out.push(`${f.ellis || p.maren ? `"${s.name}," says ${f.ellis ? 'Ellis' : 'Maren'}, to you, on the rungs going up.` : 'On the rungs going up you try it, under your breath.'} You have not been able to say it since the Stair. You say it now. It was only ever kept, it turns out, and a thing that is kept can be said back to you by anyone who remembers it.`);
  else if (p.haleknows && !f.mine && !mended) out.push('Your name is in his book. For a long time afterwards the map will write you as it once wrote Ellis: prints, and nothing beside them. You find you mind less than you expected. You know who is standing in them.');
  if (f.ellis) out.push('Ellis Wray goes home to Low Harrow on the carrier\'s cart, in a coat of Noll Tarbert\'s, to knock on a door in Fish Street where an old woman has set two places at table every night for nine years without knowing why.');
  else out.push(`The prints with ${p.wray ? 'a name' : 'no name'} beside them are still beside yours. The entry is still in the ledger with nothing ruled through it. That is one thing not done, and you know where the pen is.`);
  if (p.maren) out.push('Maren\'s hand heals crooked. She can hold a pen and not a graver. "Then you will cut and I will tell you what you are doing wrong," she says. "It is what I have always wanted from an apprentice."');
  if (p.ally) out.push('Tobin Reck is given the keeping of the Hall\'s new index, on the grounds that nobody else can be trusted to charge for it.');
  if (p.lit) out.push('The lamp on Quill Rock is lit every night at dusk by an old woman who has waited thirty years to do it, and after her by a boy called Pip Arrow, who never did grow out of being able to see it.');
  return out;
}

function ending(s: State): { id: string; title: string; text: string[] } {
  const f = s.flags;
  const last = 'You unfold the map. It has drawn the whole road now: the Hall, the harbour, the fair, the line, the Index, the wood, the Stair, the town, the rock, and this room under it. There is bare paper beyond every edge. Maren called it the best thing she ever made, and never called it finished.';
  if (f.end === 1)
    return {
      id: 'mended',
      title: 'Written back in his own hand',
      text: [
        'You put it down on the bench in front of him, in its oilcloth, and untie the tape, and say nothing at all.',
        'He looks at it for a long time. He does not ask how you found it. "I go down and look at it," says Corvin Hale. "Every year, on the day. I have never been able to put the tool to it. I told myself that was a weakness." He touches the margin, where the pencil is. "Forty houses. I knew every one. I lodged at the mill the whole summer I took the levels."',
        `Then he takes the Rock plate out of the vice, and turns it over, and reaches for a graver. ${f.rockstruck ? 'It is as smooth as a pond. He begins at the top left corner, as he was taught, and cuts the bay again from memory. It takes him the night. He does not get a line wrong.' : 'He cuts back the corner he took out thirty years ago, and under the title he cuts, small: "Restored. C. H."'} "Bring me the ledger," he says, "and a ruler. There are four thousand entries. I had better begin." The one in grey gloves has taken the gloves off, and is holding out both hands, like a child waiting for something to be put into them. "Yours first," says the Warden. "I remember it. I remember all of them. That has been the difficulty."`,
        ...after(s, true),
        last,
      ],
    };
  if (f.end === 2)
    return {
      id: 'struck',
      title: 'A name struck out',
      text: [
        'It is easier than cutting. That is the first thing you learn. You lean on the steel and move it in small circles, and the letters go soft, and shallow, and are a brightness, and are gone. CORVIN HALE. It takes less time than it took to cut the Q.',
        'In the Striking Room the small dry sound stops. When you go to look there is a tall tired man standing at the bench with a tool in his hand, frowning at it, and at the plate, and at you. "I beg your pardon," he says. "I seem to have come down here for something." He has ink on his finger. He looks at it as if it were somebody else\'s. Nobody in the Under-Survey can tell him who he is. The one in grey gloves looks at him, and past him, and away.',
        'So it is over, and nothing he did can be done again, because there is nobody to do it. Four thousand strikings stand in the ledger in a hand that now belongs to no one. And there is a new bright place on the Roll, the length of a name, and you made it, and you know exactly how it felt.',
        `${s.past.maren ? '"I would have done the same," says Maren, at last. "That is not the same as saying you were right." ' : ''}You put the burnisher back on the bench where you found it. You do not want it in your jacket.`,
        ...after(s, false),
        last,
      ],
    };
  if (f.end === 3 || holds(s, 'proofs'))
    return {
      id: 'printed',
      title: 'Twenty copies',
      text: [
        f.end === 3
          ? 'You hold one up where he can see it. Aldwater, black on cream, and his own pencil in the margin, printed grey. He reads it as if he had never seen it. "That is not for publication," says the Warden. It is the only foolish thing you ever hear him say.'
          : 'You do not go to him at all. You roll the proofs in oilcloth and go up the rungs with them inside your jacket, while the small dry sound goes on below.',
        `${s.past.boat ? 'Noll Tarbert takes them ashore in his boat.' : 'Ione Quill\'s tarred boat takes them ashore, with you at one oar.'} One is nailed to the chapel door in Grey Heron. One goes to Hester Sark, who rules a line under it. One to the Index at Vell; one, by the Ember Line mail, to the Hall; one to a lamp-wife at the Dawn Fair, who will know what to do with it. By the end of the month there is not a market in the kingdom where somebody has not seen a valley they were told was never there.`,
        `${f.rockstruck ? 'He finished the Rock plate. It does not matter. ' : ''}A thing struck from one copper can be struck. A thing printed twenty times, and copied from those, cannot. He is still the Warden. He still has his tool and his ledger. But every striking he makes now, somebody somewhere will hold a sheet up to the light, and look for the bright place, and ask.`,
        ...after(s, false),
        last,
      ],
    };
  return {
    id: 'only',
    title: 'The only copy',
    text: [
      s.past.lit && !f.rockstruck
        ? 'He works until the tide turns. And every few seconds the light from the lamp comes down the shaft and along the gallery and across the bench, and in the light the lines he has taken out are all still there, bright where they were dark. He burnishes, and the beam comes round, and shows him the rock. In the end he puts the tool down. "I cannot see what I have done," he says, to nobody. He goes up the rungs like an old man.'
        : 'He works until the tide turns, and then he blows the dust off the plate, and it is as smooth as a pond. No bay. No stones. No rock. He puts on his coat. "There," says the Warden. "Now it is true." He goes up the rungs without looking at you, and the one in grey gloves goes after him.',
      'You stand in the Striking Room. Then, because there is nothing else to do, you unfold the map.',
      'It has the bay. It has the ten stones, each with its number. It has the rock, and the tower, stair by stair, and the Nought Room, and the brass button in the floor. It draws only where it has been carried, and you have carried it the whole way. He has the Great Atlas. He has every plate under this rock. And there is one sheet of parchment in the kingdom with all of it on, and it is inside your jacket, and it shows who walks.',
      ...after(s, false),
      'It is the only copy. So you had better start making more. You were taught how.',
    ],
  };
}

function carried(s: State): string[] {
  const f = s.flags;
  return [
    f.end === 1 ? 'The Warden is writing back what he struck, beginning with the first.' : f.end === 2 ? 'There is no Warden. You struck his name yourself.' : f.rockstruck ? 'Quill Rock is off the master plate.' : 'Quill Rock is still on the master plate.',
    f.plate ? 'You found Aldwater, and what was written in its margin.' : 'You never found the plate he kept apart.',
    f.ellis ? 'Ellis Wray has a name, a voice and a shadow.' : 'Ellis is still only footprints.',
    f.printed ? 'There are twenty proofs of Aldwater in the world.' : 'Nothing was printed.',
    f.recut ? 'You cut one letter on a master plate. It is a Q.' : 'You did not put a tool to the copper.',
    'The map is not finished.',
  ];
}

function read(id: string, s: State): { title: string; text: string[] } {
  switch (id) {
    case 'note':
      return { title: "Maren's note", text: [`"${s.name}. I have gone where I should have gone a year ago, and I could not take you. This is the best thing I ever made, and it is yours now. It shows who walks. It does not show why. It draws only where it has been carried. Do not let the Warden see it. M."`] };
    case 'map':
      return { title: "Maren's map", text: ['It has drawn the Under-Survey in a few plain lines, as if it had always known the shape. Beside the Striking Room it has written a name it never wrote before. Not "the Warden". Corvin Hale. It shows who walks.'] };
    case 'valley':
      return { title: 'The Aldwater plate', text: ['A valley, forty roofs, a mill, a church. Never struck.', '"Level at the weir taken 3 ft high. Error mine. C. H." Thirty times, a year apart.'] };
    case 'proofs':
      return { title: 'A quire of proofs', text: ['Twenty pulls of the Aldwater plate, black on cream. The pencil in the margin has printed grey, and can be read.'] };
    case 'burnisher':
      return { title: 'A burnisher', text: ['A blunt steel tongue in a boxwood handle. It does not cut. It persuades the copper that nothing was ever there.'] };
    case 'graver':
      return { title: 'A graver', text: ['A steel point in a mushroom handle. The smallest size, for names.'] };
    default:
      return { title: CARRY[id] ?? '', text: [] };
  }
}

const rack = (w: number, h: number) => row(Math.floor((w - 150) / 26), (i) => `<path d="M${78 + i * 26} 44v30M${84 + i * 26} 44v30M${78 + i * 26} ${h - 74}v30M${84 + i * 26} ${h - 74}v30"/>`);
const FURNISH: Record<string, string> = {
  shaft: '<circle cx="90" cy="150" r="5"/><path d="M90 140v20M80 150h20"/>',
  zero: '<path d="M40 82h220"/><path d="M150 72v20"/>' + row(8, (i) => `<path d="M${70 + i * 22} 77v10"/>`),
  survey: rack(900, 190),
  ledger: '<rect x="100" y="76" width="80" height="44"/><path d="M140 76v44"/><rect x="40" y="50" width="10" height="90"/>',
  press: '<rect x="95" y="62" width="100" height="60"/><circle cx="145" cy="92" r="20"/><path d="M145 66v52M119 92h52M127 74l36 36M163 74l-36 36"/>',
  strike: '<rect x="100" y="76" width="120" height="50"/><rect x="130" y="86" width="60" height="30"/><circle cx="250" cy="66" r="10"/>',
  aldwater: '<path d="M60 96h140"/><rect x="100" y="80" width="60" height="16"/>',
};

/** How far down each part of it lies, set against the side of the sheet as a mine plan sets it. */
const depths = (): string => {
  const marks: [number, string][] = [[130, 'the lamp, 20 fathoms above'], [300, 'the hatch'], [375, 'high water'], [635, '6 fathoms'], [910, '11 fathoms'], [1215, '15 fathoms']];
  return `<path d="M1352 110V1330" stroke="${INK}" stroke-width="1.2" opacity="0.6"/>${marks.map(([y, t]) => `<path d="M1344 ${y}h16" stroke="${INK}" stroke-width="1.2" opacity="0.6"/><text x="1338" y="${y + 4}" text-anchor="end" font-size="11.5" font-style="italic" fill="${INK}" opacity="0.65">${t}</text>`).join('')}`;
};
/** The beds of the rock, lying nearly level, as they show in the sides of the shaft. */
const strata = (): string => {
  let out = '';
  for (let y = 250; y < 1420; y += 62) out += `M40 ${y + ((y / 62) % 3) * 6}C380 ${y - 14} 720 ${y + 22} 1060 ${y - 6}S1300 ${y + 12} 1360 ${y + 2}`;
  return `<path d="${out}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-dasharray="14 5 2 5" opacity="0.16" filter="url(#hand)"/>`;
};

export const UNDER: Chapter = {
  id: 'under',
  n: 10,
  name: 'The Under-Survey',
  heading: 'Under the measure',
  goal: 'Everything he struck is still here in the copper. Find what he kept apart, and decide what is to be done about him before he finishes the last plate.',
  places: PLACES,
  doors: DOORS,
  walkers: WALKERS,
  roamers: ROAMERS,
  ink: () => ['shaft', 'zero'],
  start: (past) => ({
    at: 'shaft',
    tick: past.held ? DOWN - 2 : 0,
    carry: ['map', ...(past.paid === 3 ? [] : ['note']), ...(past.lamp ? ['lamp'] : [])],
    know: ['datum', ...(past.wray ? ['wray'] : []), ...(past.song5 ? ['song5'] : [])],
  }),
  length: DAY,
  hour,
  warn: (left) => `The sea is loud in the rock. ${left} ${left === 1 ? 'step' : 'steps'} before the tide shuts the cave.`,
  opening,
  whereIs,
  bearing,
  look,
  acts,
  after(s) {
    let said = '';
    const f = s.flags;
    if (s.tick >= DOWN && !f.came) {
      f.came = 1;
      said += s.past.held ? 'The Warden goes past you towards the gallery, not hurrying. ' : 'Boots on the rungs. Somebody is coming down the shaft who does not need a light. ';
    }
    if (s.tick >= FINISH && !f.rockstruck && !f.fin) {
      f.fin = 1;
      if (s.past.lit) said += 'From the Striking Room the small dry sound stops, and starts, and stops. The light keeps coming round. ';
      else {
        f.rockstruck = 1;
        said += 'From the Striking Room the small dry sound stops. He has finished the Rock plate. ';
      }
    }
    if (s.at === 'strike' && here(s, 'hale') && s.tick >= DOWN + 3 && !s.hidden) return { said: said.trim() || undefined, meeting: reckoning(s) };
    if (said) return { said: said.trim() };
  },
  over: (s) => !!s.flags.end || s.tick >= DAY,
  ending,
  endings: 4,
  carried,
  legacy: (s) => ({ end: s.flags.end ?? 0 }),
  assumed: { end: 0 },
  know: KNOW,
  carry: CARRY,
  read,
  sheet: {
    size: [1400, 1440],
    furnish: FURNISH,
    ornaments: () =>
      `<rect x="24" y="230" width="1352" height="1186" fill="#5a4326" opacity="0.1"/>` +
      strata() +
      depths() +
      rose(1180, 150, 40) +
      plate(50, 40, 'The Under-Survey', 'beneath the light, at the nought') +
      `<text x="700" y="1380" text-anchor="middle" font-size="14" font-style="italic" fill="${INK}" opacity="0.6">all levels are reckoned from the brass stud in the floor of the shaft</text>`,
    labels: '<text x="980" y="1240">CUT IN THE LIVING ROCK</text><text x="840" y="250">THE SEA BED</text>',
  },
};

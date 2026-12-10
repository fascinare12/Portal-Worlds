# The Unfinished Map

The world behind the ink-brown pool: a story that is walked through on a map.
The map shows the footprints of everyone nearby, each pair with its name, and
the reader decides where to go and when by watching them.

It is planned as one long story across ten maps. **Three are made:** the
Hall (a castle where the kingdom's maps are drawn), Low Harrow (a harbour
town at the fall of the tide) and the Dawn Fair (a night market on a beach
that is taken down, row by row, before sunrise). The reader is an apprentice
of the Hall, and types their own name.

Each chapter is one file (`hall.ts`, `harrow.ts`, `fair.ts`) exporting a
`Chapter` as described in `types.ts`: its places, doors, walkers, what can be
done where, how it ends and what it hands on to the next. `main.ts`, `draw.ts`
and `live.ts` know nothing about any particular chapter. What a chapter hands
on (who is with you, what you learned, what you paid) changes the next one.

The **Chapters** button on the map lists them. Any chapter can be played from
its beginning (one played out of turn assumes a plain version of what came
before), and **See the whole map** lays its whole sheet open with every room
drawn and every secret way marked: any room can be stood in, and time let
run, to watch where everybody goes. Nothing done while looking is kept.

## How it is played

- **The map is the game.** Touch a room next to the one you are in to go
  there (or use the "Go to" lines beside the map).
- **Every step you take, everyone else takes one too.** Waiting is a step.
  Hiding is a step. Doing something in a room (searching, talking) is not.
- **The map draws only where it has been carried.** A room you have been in
  is drawn firmly and shows who is in it. A room next to one of those is a
  ghost: you know it is there and cannot see into it.
- **What you know opens ways.** Secret passages are found by searching, by
  being told, or by watching the footprints with no name walk through a wall
  in a room the map can see. Known secret ways are red dotted lines.
- **Nobody is hurt.** The Warden sends you back to bed, which costs time. The
  second time he locks the door. The porter turns you back unless he is
  asleep. The night ends at dawn whatever you have done.
- **The ink stays.** Rooms drawn and secret ways found are kept from one
  night to the next, so a second night starts ahead of the first.

## Chapter one: the Hall

Thirteen places, four people and the nameless one, thirty-six steps to dawn.

| Walker | Round |
|---|---|
| Corvin Hale, the Warden | A twelve-step round: study, gallery, landing, gallery, hall, his office, hall, gallery, Atlas Room, gallery |
| Bram Tully, the porter | The hall door and the yard; asleep from the third bell to the fifth |
| Hesper Dunn, the cook | Kitchens and cellars |
| Tobin Reck, the other apprentice | The Drafting Hall till half past the third bell, then to bed; with you, if you trust him |
| The one with no name | Through the Atlas Room skylight and the stair behind the map-press |

Four ways out: the river gate with Tobin, the river gate alone, down the wall
from the leads with a surveyor's chain, or caught by the dawn bell. Each ends
the chapter with a list of what is carried into the next: whether Tobin is
with you, what the Warden knows, whether you know where Maren went and what
was struck from the charts, whether you have a line of the song, and how you
met the nameless one.

## The story it belongs to

Someone is cutting places out of the kingdom's maps. A place removed from
every map is slowly forgotten, with the people in it. The maps to come: Low
Harrow (a tavern town), the Dawn Fair, the Ember Line (a night train), the
Index at Vell (a library), the Wandering Wood, the Listeners' Stair, the Grey
Heron (a ship), Quill Rock (a tidal island), and the Under-Survey. The
world's crafts are charting, naming, waysong, bargaining and lamplight. The
Warden hides places to protect them, and has his reasons.

It is its own world. It borrows the idea of a map that shows who is walking
where, and nothing else, from anybody.

## Files

- `hall.ts`: chapter one. Its rooms, doors, walkers and their rounds, and
  everything that is found and said.
- `draw.ts`: the sheet, drawn as a floor plan: one plan to each floor, shared
  hatched walls, doors with their swing, stairs as treads, a little furniture.
  Also the folded packet the map starts as.
- `live.ts`: whoever is walking. A second sheet laid over the first, on which
  everybody is a set of footprints laid down and fading as they go. People pace
  or potter in the room they are in; the Hall's other inhabitants (an old man
  with a stick, a barefoot boot-boy, a cat, a yard dog, mice, pigeons, a duck)
  each leave their own kind of print and take no part in the story. Nobody
  changes rooms except when the reader takes a step.
- `main.ts`: the rules of play shared by every chapter, and the controls.
- `atlas.css`, `index.html`.
- In the wood: pool 1 in `src/world/layout.ts`.

## Not done

- Chapters two to ten.
- Nothing yet reads what was carried out of chapter one.
- No sound.
- On a phone the map is small; the "Go to" lines do the work there.
- The pool in the wood has nothing on it yet.

## Chapter two: Low Harrow

Twenty-one places, thirty steps to the turn of the tide. Constable Varney
walks an eleven-step round and the first time he meets you costs a step, the
second the bench in the Tide Office. Jem Wray and Mr Quince talk in the snug
(steps 9 to 11) and the inn yard (20 and 21); they can be overheard from
hiding there, or from the stable. Five ways on to the Fair: under the tilt of
Quince's cart, the coast road, Abel Stroud's boat (for the first verse of the
waysong), the skiff with Tobin, or being still there at the turn of the tide.

## Chapter three: the Dawn Fair

Twenty-one places, thirty steps to sunrise. Pedlars' Row is struck at step
14, Lantern Row at 22, Whisper Row at 26; a struck stall is crossed through
and cannot be entered. Mr Quince will sell Plate 61 for the last letter of
your name, the verse of the waysong, Maren's note, or a lamp from Ysolt Venn,
who wants the fiddler's tune for it. At step 25 somebody in grey gloves buys
the page if you have not. The chapter ends on the night train.

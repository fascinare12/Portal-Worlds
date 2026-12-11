# The Unfinished Map

The world behind the ink-brown pool: a story that is walked through on a map.
The map shows the footprints of everyone nearby, each pair with its name, and
the reader decides where to go and when by watching them.

It is planned as one long story across ten maps. **Five are made:** the
Hall (a castle where the kingdom's maps are drawn), Low Harrow (a harbour
town at the fall of the tide), the Dawn Fair (a night market on a beach
that is taken down, row by row, before sunrise), the Ember Line (a train)
and the Index at Vell (the house where the name of every place is kept). The reader is an apprentice
of the Hall, and types their own name.

Each chapter is one file (`hall.ts`, `harrow.ts`, `fair.ts`, `ember.ts`,
`vell.ts`) exporting a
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

## Chapter four: the Ember Line

Seventeen places in one line, on a sheet nearly twice the usual width that is
scrolled along (`sheet.size`). Thirty steps to Vell. The conductor walks the
train and wants a ticket: the first meeting is a warning, the second the
guard's van, the third the galley and a chit. A ticket can be had by washing
plates, by carrying tea to Dame Pell in Compartment B, or from the card game
if Tobin is with you. The one in grey gloves walks the train looking for the
page and takes it the second time you are met carrying it; it can be sealed
in the Vell mail sack, or taken back out of the grey case while they are at
table (steps 12 to 15 and 24 to 26). At step 22 the rear three vehicles are
left behind. Four endings: carried through, by the night mail, taken back,
empty-handed.

## Chapter five: the Index at Vell

Seventeen places round a domed reading room. Thirty steps to the closing
bell. In by a reader's token, by signing the book (reading room and catalogue
only), or down the parcel chute. The slip for Quill Rock is in the N to Z
catalogue and points to the Cage, which opens with the Keeper's key or by the
book hoist from the bindery. If the one in gloves has the page it reaches the
Office of Erasures at step 18 and is struck at step 21 unless you are there
to dispute it. Four endings: written back, a fair copy, by heart, put out at
closing.

## Chapter six: the Wandering Wood

Fourteen clearings, a hut and a surveyors' ride. Thirty steps to dark. The
paths marked with white stones keep still; the rest come and go every five
steps, and a path that is not there is not drawn. Up to three paths can be
drawn firmly so that they stay. Maren's cold fire is in the middle. Two
surveyors walk the ride and the hearth and take you back to the east stile if
they meet you; the ride closes for good if the pegs are pulled at both ends.
Four endings: on her heels, by the Warden's line, through the wood, a night in
the wood.

## Chapter seven: the Listeners' Stair

Ten landings and a Listener on every second one. Each is awake three steps and
asleep three, each out of step with the one below, and all are asleep for two
steps in every ten when the gulls go quiet. An awake Listener asks for a name
and keeps it. A goat track from the hermit's cell misses the Fourth and Sixth
Landings. Four endings: past them all asleep, a name you could spare, the
Stair has your name, a night on the Stair.

## Chapter eight: Grey Heron

A town map: eighteen places from the sheep track down to the strand. Thirty
steps. The causeway head can only be reached from step 22 to step 27, at low
water. The Warden's coach comes at step 14; from step 16 his men stand at the
Rock Gate (ringing all nine bells calls them off for a while) and Sergeant
Brack walks the streets. The other way to the strand is the slip under the
quay. A lantern is to be had at the chandler's. Four endings: dry-shod at the
ninth bell, without a light, rowed out by Noll Tarbert, the tide came back.

## Chapter nine: Quill Rock

A long sheet: ten stones, then the rock and the light. The tide shuts the way
behind you from step 12. The third and seventh stones cost a step without the
fourth verse, and the far stones cost a step each without a lantern. The lamp
wants oil from the store, the gallery shutters unbarred, and a flame. The
Warden lands at step 22 and reaches the lamp room at step 28. Four endings:
seen and heard, a light on Quill Rock, down in the dark, the Warden's key.

## Chapter ten: the Under-Survey

Seven rooms under the rock. The Warden comes down at step 8 and finishes the
Rock plate at step 17, unless the lamp is lit above. The plate he kept apart
is below the ledger room. Four endings, chosen and not scored: written back
in his own hand, a name struck out, twenty copies, the only copy. What became
of everyone else is told from what was carried out of the nine chapters
before.

## How the sheets are drawn

A place's `kind` decides how it looks: `room` (thick hatched stone walls and
what stands inside), `yard`, `street`, `tent` (canvas, seams, guy ropes and
pegs) and `house` (a roof seen from above, as on a town map). A door between
two things that do not touch is a stair between rooms and a trodden path
anywhere else. `houses()` fills a block with the buildings nobody goes into. A `glade` is a
clearing ringed with trees, and `woodland()` fills the rest of the sheet. A
chapter's `gone()` says which ways are not there at present.

A `cave` is drawn as a miner's plan draws one: an uneven outline with the rock
hatched round it, and winding passages marked with the chevrons of a slope.
Every sheet has a surveyor's border: a reference grid, a measured band, and
its number in the series.

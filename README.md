# Portal Worlds

A small 3D wood full of pools for children to explore. Some pools are open
doorways to other worlds: they glow, swirl and send up sparks.

There is no text in the world and nothing to lose. It runs entirely in the
browser: no server, no accounts, no data collected.

## Controls

| Action | Touch | Laptop |
|---|---|---|
| Move | drag with one finger | drag, arrow keys or WASD |
| Zoom (overhead view down to standing in the wood) | pinch | scroll wheel, trackpad pinch, `+` / `-` |
| Turn | twist with two fingers | right-drag, `Q` / `E` |
| Go to a spot or a pool | tap it | click it |
| Wake a sleeping pool | touch it | pass the mouse over it |

## Worlds

The wood is the hub. A pool that leads somewhere shows that place when you
stand over it: tap the pool once to lean in, and again to dive through. You
arrive rising out of a matching pool, which is also the way home.

Each world is a separate page in its own folder under `worlds/`, with its own
code and its own rules. To add one, create `worlds/<name>/index.html`, list it
in `vite.config.ts`, and set `world: '<name>'` on a pool in
`src/world/layout.ts`.

| World | Folder | Pool |
|---|---|---|
| Desert | `worlds/desert/` | pale sand; shows a pyramid being built |
| Shibuya | `worlds/shibuya/` | red; shows 日本 being sprayed on a wall |
| The deep sea | `worlds/sea/` | ice blue; shows small fish circling in dark water |
| The Printer's World | `worlds/print/` | parchment cream; a woodblock print appears on its surface block by block |
| The Tapestry | `worlds/tapestry/` | wool gold; shows soldiers being embroidered on linen |
| The Spire | `worlds/canon/` | white; a band with one side turns in it, with ants walking round |
| The Night Sky | `worlds/cosmos/` | dark blue; a field of stars, and the Milky Way when you lean in; shooting stars leave it now and then |
| The Painted Cave | `worlds/cave/` | ochre red; a woolly mammoth wades out of it now and then, walks a turn round the bank, and goes back in |
| The Pop-up Book | `worlds/popup/` | blue-green; a pop-up book floats open on it, and now and then half shuts and opens again so that its straw house folds down and stands up |
| The Painter's Garden | `worlds/atelier/` | the blue-violet of an Impressionist shadow; water lilies drift on it, and now and then one opens |
| The Unfinished Map | `worlds/atlas/` | the brown of old ink |
| The Honey Tree | `worlds/hive/` | the amber of honey; bees come up out of it all day (never at night), fly to wherever the wood is in flower and to the rims of the other pools, and carry what they find back down |

The **Worlds** button in the top corner of the wood lists every world, for going
straight to one. Every page has its own icon.

## The folk of the wood

Tap a tree and someone comes out of it for a few seconds: a dryad rising
from the crown in a swirl of leaves, a faun dancing once round the trunk, an
owl sailing a circle overhead, or a squirrel racing over the leaves. Tap a
tall mushroom and a mouse or a hedgehog runs a ring round its stem; now and
then it is a guinea pig with a yellow ring tied to its back. They are the
old creatures of myth and fable, not anyone's characters. Seen from far
overhead they are drawn larger. (`src/world/folk.ts`; for development,
`?folk=0&kind=2` taps the tree nearest the middle as the page opens, and
`?folk=m0` a mushroom.)

## Visitors

Creatures from other worlds come through their pools. A sandstone sphinx
wades out of the desert pool every couple of minutes, lies on the bank for a
while, then walks back in. Add `?visit=now` to the address to see it at once.

A white fox with red markings comes through the red pool. It springs out and
shakes itself dry, trots about with its nose down, freezes with ears pricked,
pounces nose-first into the grass, curls up for a nap, then stretches and
jumps back in.

A jellyfish made of light rises out of the ice-blue pool, drifts among the
trees as if the air were sea, and sinks back in.

A sheet of printed paper slides up out of the parchment pool, drifts about
like a leaf, folds itself in half and in half again, and opens out as a paper
crane. It flies a few circuits among the trees, then folds flat, opens into a
sheet again and slips back in.

## Time of day

The sky follows the real sun over Brevard, North Carolina: morning light,
golden evenings, and night with a moon, stars and fireflies. To try another
time while developing, add `?sun=` and the sun's height in degrees to the
address (`?sun=50` noon, `?sun=1` sunset, `?sun=-20` night).

## Seasons

Leaf colour and fallen leaves follow the calendar in Brevard: blossom in
spring, deep green in summer, turning in early fall, dark red in late fall,
thin brown crowns in winter. To try another, add `?season=` with `spring`,
`summer`, `earlyFall`, `lateFall` or `winter`.

## Run it

```
npm install
npm run dev      # local development
npm run build    # static site in dist/, hostable anywhere
```

# The Painter's Garden

The world behind the blue-violet pool: a photograph is turned into a
painting, by code that can be read, with a slider for every decision.

## The rule

No picture-making AI is used, and nothing here has learned anything from
anybody's paintings. A painting is made by laying down brush strokes one at
a time, by a handful of rules in `paint.ts`. The photograph is read in the
page and never leaves the device.

## How a painting is made

1. **Study the photograph.** Find where its brightness changes and which way
   (the edges of things), averaged over a neighbourhood so that grain is not
   mistaken for shape. That gives, at every point, the direction a brush
   would run to go *along* a shape.
2. **Decide what is aimed at.** The photograph's colours, changed by the
   colour sliders: the light of the hour, the key, shadows turned from black
   to blue and violet, strength of colour.
3. **Lay strokes, big brush first.** The first brush covers the canvas. Each
   smaller brush then goes only where the canvas is still far from what is
   aimed at. A stroke starts at a point, takes the colour wanted there, and
   travels along the shapes (or its own fixed slant, or round a curl) until
   it has gone its length or the picture turns into another colour.
4. **Change each stroke's colour as the painter would.** Broken colour makes
   each stroke differ a little from its neighbours. Divided colour pushes
   each to a purer colour to one side of the one wanted, so that only
   together do they make it.
5. **Give the paint thickness.** A thick stroke throws a small shadow and
   catches a small light, and the hairs of the brush leave ridges.

The method is a well-known one in computer graphics: strokes that follow
edges (Litwinowicz, 1997) laid coarse to fine with curved paths (Hertzmann,
1998). The colour rules are this world's own attempt at what the painters
described.

## The six painters

`artists.ts` gives each as a setting of the sliders and three things to look
for in the real paintings. Three are Impressionists (Monet, Renoir,
Morisot); Seurat is a Neo-Impressionist; Cézanne and Van Gogh are
Post-Impressionists. The page says so.

**These are caricatures of a way of handling paint**, made so that the
differences can be seen and then taken apart one slider at a time. They are
not reproductions, and the page says that too.

What is said about each painter is taken from museum writing:

- Monet: broken colour, coloured shadows, the series (National Gallery of
  Art, Washington; the Getty; the Metropolitan Museum).
- Seurat: divisionism, optical mixing, Chevreul; "pointillism" as a name
  Signac rejected (the Tate; the Metropolitan Museum).
- Cézanne: the constructive stroke, parallel and often at about 45 degrees
  whatever the form (National Gallery of Art; Philadelphia Museum of Art).
- Van Gogh: swirling strokes from 1887 to 1889, complementary pairs, dark
  outlines, Japanese prints (National Gallery of Art; Ny Carlsberg
  Glyptotek).
- Morisot: from short rapid strokes to long sweeps; "unfinished" as the
  complaint of the time (National Gallery of Art).
- Renoir: loose, quick-looking handling and staccato touches (National
  Gallery of Art). The warm palette and soft edges given here are common
  description and were not checked against a museum text.

These are American and European museums writing in English. Thick paint for
Van Gogh is universally described and was not separately confirmed.

## Things to try

- **One picture, six painters**: the same picture painted small in all six
  manners at once.
- **One subject, four lights**: the same picture at dawn, noon, sunset and
  dusk, as Monet painted his stacks and his cathedral.
- **Watch it being painted**: slow enough to see the big brush go first.
- **Step back**: the painting from across the room, where separate dots mix
  in the eye.
- **See the photo**: the photograph laid over the painting.

A slider moved away from the chosen painter's own turns orange, and the
painter's card lists what has been changed.

## Files

- `paint.ts`: the study of the photograph, the colour rules, the strokes.
- `artists.ts`: the six settings and what to look for.
- `scenes.ts`: six pictures to paint from, drawn in code, for anyone with no
  photograph to hand. They are the Impressionists' kinds of subject and copy
  no painting.
- `main.ts`, `atelier.css`, `index.html`: the room and the controls.
- In the wood: pool 13 in `src/world/layout.ts`; the lilies on it are
  `src/world/creatures/lilies.ts`.

## Not done

- A painting is at most 900 pixels on its long side: fine on a screen, small
  for a print.
- Nothing recognises what is in the picture. A face gets the same strokes as
  a hedge.
- The strokes are drawn flat, with a painted-on shadow and highlight. There
  is no real thickness, and one stroke does not smear the wet paint under it.
- The six sample pictures are plain. A real photograph is much better.

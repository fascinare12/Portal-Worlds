# The Pop-up Book

The world behind the cream pool: a book that is built on the screen, opened
and shut by hand, read through, and then printed, cut out and made in paper.

## The rule

Nothing here is faked. Every piece moves as stiff paper would: it bends only
at its folds, stays glued where it is glued, and lies flat when the book is
shut. A piece that could not be made in paper is edged in red, with a
sentence saying why:

- it pokes out of the book when the book shuts;
- its glue is not on the page;
- a corner of it would be pushed through a page part way shut;
- it would pass through another piece somewhere between shut and open (a tent through a platform's top, for one), or two pieces are glued to the same stretch of the spine.

## The mechanisms

| Piece | What it is | The rule it obeys |
|---|---|---|
| V-fold | Creased down the middle, glued to both pages along two lines that meet on the spine | The crease stays square to both glue lines; that fixes how far it leans at every angle |
| Stand-up | A piece that stands on one page, facing the reader, anywhere out from the spine. It is one wing of a lopsided V-fold: its foot runs straight out from the spine, and a small triangular brace on the other page pulls it up | The brace's foot is at 30° to the spine; the crease is at atan(2 tan 30°) ≈ 49.1° to the piece's foot. With those two angles it is exactly upright when the book is flat and exactly flat when it is shut |
| Double V | A V-fold with a second, smaller V-fold glued across its own crease, a third of the way up | The first fold's wings are to the second what the pages are to the first, and the same rule moves it. The second is kept short enough that its tip clears the page. Each fold has its own picture: leafy things start with the same picture on both, anything else starts with a bush on the small fold |
| Pull tab | A picture on a strip that slides along one page; a tap pulls it and pushes it back | Its whole travel, and its tab, must stay on the one page |
| Tent | A strip with one ridge, glued to each page parallel to the spine | The longer side is glued nearer the spine, by exactly the difference in lengths |
| Platform | A level top over the spine, on three legs of one height | The middle leg stands on the spine and stays upright; the top halves stay parallel to the pages |
| Flap | Hinged to one page; lifted by a tap | Cannot cross the spine |
| Sticker | A picture glued flat | Cannot cross the spine |

Parallel ("box" or "step") folds are left out on purpose. They stand when a
card is half open and lie flat when it is opened right out, and this is a
book that opens right out.

## Adding a piece

Tap a kind of piece and its pictures open. Each tap on a picture puts one
more piece of that kind into the book, in the first free place where it
works, edged green for a moment so it can be found. To change a piece that is
already in the book, tap it on the page (it is edged blue), then tap a
picture. A flap has a button to lift it and a line saying what is under it.

## How it is checked

`checkFold()` in `fold.ts` opens two hundred pieces of random size to six
angles each and requires that every side and diagonal of every piece keeps
its length, that every glued corner is still on its page, that folds do not
tear, and that with the book shut everything lies in one plane.
`window.popup.check()` runs it on the page.

## The stories

`story.ts` holds eight tales, five spreads each. Every spread has a line of
the tale and one thing the scene needs. The check looks at what stands, what
is hidden, what slides and how tall; it asks for one particular kind of piece
only where trying that piece is the point of the spread. The next spread
opens when the need is met and nothing is edged in red.

| Tale | From | What it makes the builder try |
|---|---|---|
| The Three Little Pigs | English | standing things, a hidden wolf, height |
| Jack and the Beanstalk | English | the tallest thing that still shuts; a pull tab; a double V |
| The Three Billy Goats Gruff | Norwegian | a bridge with something under it; three sizes |
| Little Red Riding Hood | French and German | depth: near and far |
| Rapunzel | German | a tower; hair let down on a pull tab |
| Momotaro, the Peach Boy | Japanese | a peach that floats, and opens |
| Anansi and the Pot of Wisdom | Akan, Ghana | the tallest tree; father and son |
| Stone Soup | told with travelling monks | a village; a table; a feast |

The tales are told in this book's own words. Stone Soup with monks follows
the setting Jon J Muth gave it in 2003 and takes nothing else from his book.
A test builds a solution to every one of the forty spreads and requires that
it passes with nothing edged in red, and that an empty page never passes.

"My own book" is the same tray with empty pages and no needs.

## Printing

`print.ts` lays the book out to be printed on both sides of the paper
(flipped on the short edge, at 100%), in three parts, each a whole number of
sheets:

1. **How to make it.**
2. **The book**, as sheets that fold in half and nest inside one another.
   Sheet 1 has the back and front covers outside, and the second and
   second-last pages inside; sheet 2 has the third and third-last; and so on.
   The two pages of a spread are therefore on different sheets, and meet at
   the fold once the sheets are nested. Each page is one half of its spread's
   drawing at true size (13 cm by 19 cm), with stickers printed in place and a
   lettered grey patch wherever something is glued. If the pages do not fill
   the sheets, the spare ones go at the end. The front cover is a real page
   of the book.
3. **The pieces**, packed onto sheets in rows, each sheet with a blank back,
   so that cutting one out spoils nothing. A piece's name carries its
   spread's number (`2B`), and its tabs match the patches (`2B1`, `2B2`).

Every side of every sheet is one fixed-size block, so that fronts and backs
can be counted; a test prints to a real PDF and checks one block per page.

**The printed sheets have not been made up in paper by anyone yet.** The
geometry is the same as on the screen, but tab sizes, the platform's middle
leg, how well front and back line up on a given printer, and the wording of
the instructions are a first attempt. Pop-ups glued across a fold made of
two separate nested sheets are less firmly held than on a single sheet.

## The bookshelf and the covers

The first screen is a bookshelf: the stories to build, the builder's own
books (as many as wanted, each with a name), and a way to start a new one.
Any book can be emptied to build it again, or an own book thrown away; both
take two taps. Books are kept in this browser only.

Every book comes off the shelf shut. Its front cover takes stickers, and an
own book's cover has its title. The cover is printed with the rest.

## Painted pictures and page backgrounds

The pictures are drawn in code as cut paper. Any of them can be replaced by a
painted one, and any spread of a story can have a painted background, by
putting a file in `pictures/` (see the README there). The book loads whatever
is there and keeps the drawing for the rest. Painted backgrounds are printed
on the page sheets.

**What has been made** (December 2026): all 49 pictures and all 8 papers, and
one page background as a sample (the first spread of The Three Little Pigs).
The other 39 page backgrounds have not been made.

They were made with Replicate: `black-forest-labs/flux-schnell` painted each
one from the prompts in `scripts/illustrate.mjs` (seed 7), and
`851-labs/background-remover` cut each picture out. Each was then trimmed to
its own edge and shrunk to 512 pixels (pictures as WebP, papers as JPEG); the
page background was made paler, so that what stands on it shows. Every one
was looked at before it went in.

Known oddities, left as they are: the sun has a face and legs; the bush is
more of a small tree; the boat has someone in it; the pheasant looks like a
green cockerel.

To make more, or to redo one:

1. The Replicate token has to be in the session's environment as
   `REPLICATE_API_TOKEN` (or a Replicate connector has to be attached). It
   must never be committed or pasted into a chat.
2. `node scripts/illustrate.mjs --list` shows what is still to make and the
   prompt for each, and makes nothing. A file that exists is left alone, so
   delete a picture to redo it.
3. A page background's prompt should describe the *ground seen from straight
   above*. An ordinary view, with a horizon and trees, looks wrong lying flat
   under things that stand up.
4. Look at every picture before committing.

The fold checks still treat each picture as its whole square, and the
stories still name pictures by the same ids, so nothing else changes.

## A book as a link

In "My own book", "Copy a link" puts the whole book into the address. Whoever
opens the link sees the book without disturbing their own, and can keep it.
Nothing is stored anywhere but in the link.

## Files

- `fold.ts`: the geometry, the faults, and the check.
- `art.ts`: the pictures and papers, as cut paper.
- `story.ts`: the tale and what each spread needs.
- `print.ts`: the sheets.
- `main.ts`: the book on its table, and the controls.
- In the wood: pool 10 in `src/world/layout.ts`, and the book that floats on it is
  `src/world/creatures/popbook.ts`, which uses `fold.ts` so that its house folds
  as one built here would (`?at=10&visit=now` makes it fold at once).

## Not done

- Standing one piece on another, such as a house on a platform.
- Pictures are cut out round a rectangle on screen for the fault checks, not
  round their true outline, so the checks are slightly strict.
- Reordering and naming pages in "My own book".

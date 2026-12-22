# Zigzag Franks — "The mustard line"

Why the starter looks the way it does, how the mustard is made, and what the
review rounds changed.

## Subject, audience, the page's one job

Zigzag Franks is a fictional corner shop on Linnet Avenue in Milwaukee: cream
brick, one flat-top, four stools, a blue sign board nobody got around to
painting. People come on foot, on a lunch break, or on the way home with two
kids. They know what they want. The page's one job: show one very good frank, then
get out of the way of the order.

## Signature: one line of mustard

The mustard goes on last, in one go, from one end to the other. So does the page.

- **The first screen** is one frank in its bun, larger than the window, with a line
  of mustard squeezed along it. The line leaves the end of the sausage and goes off
  the bottom of the window.
- **The home page and the menu** are what it passes. It comes in at one end of each
  dish, goes under it and leaves at the other, so the turn is always where there is
  something to order. Under the sides it runs straight, like something put down in
  a hurry. At the foot it zigzags once and stops: "That's all the mustard."
- **Building one**: bun, sausage and toppings are laid in as photographs, and the
  sauce is squeezed on last, by the same code. Two sauces cross. Three share the
  width.
- **The order** has a length of it under the last dish, with more turns the more
  there is to eat.
- **Tracking** is the line and nothing else. It is as long as the order is far
  along; the steps it has not reached are grey dots. It moves only when the order's
  real status does.

With no picture the line still goes from dish to dish. With no canvas there are
still a name, a price and a button. Everything it says is also written in words.

## How the mustard is made

`src/lib/mustard.ts`, about 160 lines, no library, no WebGL, no picture.

1. **The hand.** The route is straight runs joined by curves. Beads are set along it
   at a fifth of the line's half-width. Where the hand slows (a tight turn, the
   start, the end) the bead is fatter; in between it is never quite even; a long
   pull wanders a little.
2. **The body.** Each pixel finds where on the tube it lies. That gives a slope,
   and a round height with slightly flattened sides, as a thick sauce sets.
3. **The light.** One window, upper left, as in the photographs. The slope picks a
   colour from five (a brown foot, a shaded side, the body, a lit side, a glow), a
   long reflection breaks up along the top, small dents catch it, and a soft shadow
   falls to the lower right.
4. **The page.** A page is too tall for one canvas, so the line is painted in small
   cells that exist only near the window. It appears as the visitor scrolls, ahead
   of the words it passes; with reduced motion it is already all there.

The route is not a path in a file. Empty `<Stop>` elements stand in the page and
the style sheet places them at each width, so the line moves with the layout. A
browser test measures every word against the painted mustard at nine widths.

## Palette

| Name | Value | Use |
|---|---|---|
| Board | `#b4c4cf` | The ground, in the site and in every photograph |
| Ink | `#171c22` | Words, buttons, the bar on a phone's button |
| Ink, quiet | `#35424d` | Second lines |
| Paper | `#ffffff` | Anything decided, written down or paid for |
| Mustard | `#7d4a00` to `#ffe06a` | The mustard, and nothing else |

Measured: ink on board 9.6:1, ink on paper 17.1:1. White on mustard would be
1.7:1, so there is no text on mustard anywhere. Mustard on the board is only 1.1:1
in lightness; it is told apart by its colour, its dark foot and its shadow, which is
why it may show something but never be the only thing that says it.

**Not a fast-food look.** That look is red and yellow in flat fields, with the food
small on top. Here yellow covers no field, no button, no heading; there is no red
in the interface at all; the ground is a cold blue; and the largest thing is a
photograph.

## Type

- **Besley, 900**, for headings and dish names: a Clarendon, heavy and round at the
  joints, the letter of a painted shop front. Set tight, in sentences with a full
  stop.
- **Chivo** for everything read: plain, a little wide, with clear figures.

## Layout

```
wide                                      phone
+------------------------------------+    +---------------+
| Zigzag Franks See the menu, build..|    | Zigzag Franks |
| Follow the            ___====bun== |    | Follow the    |
| mustard.         ___===sausage~~~/ |    | mustard.  //  |
|            __===~~~~\/\/\/\/\/     |    |        ~//~// |
|       __==~~\/\/\/         [Zigzag]|    |     ~//~ [One]|
|      /\/                 [One][Two]|    |  ~//~  [A pair]
|    ~~~                      [Order]|    |Menu Build[Order]
+------------------------------------+    +---------------+
| ~~~\                               |    | ===dog======~ |
|  ===dog=======    Kraut and Brown  |    | Kraut and   | |
|            \      [One] [A pair]   |    | Brown       | |
|  Chicago    ~~~~~=====dog=======   |    | [One] [Pair]| |
```

There is no bar of links. The pages are one sentence beside the name; on a phone
they are under the thumb with the order at the end. The menu is not a grid of
cards: dishes alternate sides because the line does.

Tablets have their own: upright, the frank stands steeper and takes the lower two
thirds of the window; lying, it is the wide layout with a shorter heading.

## Voice

Short and plain. "Kraut, warm. Mustard, coarse. Nobody has improved it." No jokes
on the food's names, no mascot, no stadium, no stars. The regional ones say what is
on them, in the order it goes on, and claim nothing else.

## What the engine does not know

- **"Never ketchup"** on the Chicago is a sentence, not a rule: the engine has no
  way to forbid a combination, so that dish simply does not offer it.
- **A pair** is a size with its own price. Both come the same way; two different
  ones are two lines.
- **Allergens belong to the dish**, not to the choice. So each dish says "may
  contain" for whatever a choice could bring, and does not get shorter when a
  customer leaves it off.

## Review rounds

### Round 1: the mustard

The three weakest things:

1. **It looked like a ribbed hose.** The beads showed as rings and the highlight was
   one white wire. Beads closer together, a flatter crown, a reflection that breaks
   up, dents that catch the light, and a thickness that changes over a hand's width
   instead of at every bead.
2. **It crossed words.** "Follow the mustard." at 390, "Something next to it.",
   "Root Beer", the Bratwurst's text at 320. The stops were moved, a lane was kept
   free beside the text, headings got a width, and the measurement became a test.
3. **An upright tablet got a stretched phone.** It has its own first screen now, with
   the frank at a steeper angle and the heading as wide as the window.

### Round 2: the order

1. **The builder opened scrolled down**, with the picture above the window. A margin
   had escaped the board. It opens at the top, and the picture stays in sight while
   the toppings are chosen.
2. **Tracking looked unfinished.** At "Received" there was a short piece of mustard and
   a list. Grey dots now mark the steps to come, so the short piece reads as the
   beginning of something.
3. **The story page talked about pictures it did not show.** The casing, the bun and
   the mustard each have theirs now; the steel has the flat-top.

### Round 3: small windows and long orders

1. **At 320 the second button of the first screen was under the bar**, prices ran off
   the side of the sides and of the order. Short and narrow phones have their own
   sizes; a script now looks for anything the window cuts off.
2. **An order's lines were too narrow.** On a phone and a small laptop the names broke
   into three or four rows beside a large picture. The picture is smaller, names and
   prices start on one line.
3. **The order button lay on the total** on the tracking page at 1024. On pages that
   are one sheet it stands at the top, beside the links.

### Round 4: what the browser tests and other window heights found

1. **The page moved while pictures arrived.** Pictures below the window had no height
   until they were fetched, so a jump to a part of the menu could land beside it and
   the line lay on a dish's words for a moment. Every picture now keeps its place
   from the start, and the line follows a change of layout in the same frame.
2. **A delivery that was packed lost its mustard.** The engine has a step between the
   steel and the driver that the page did not know, so the line went back to nothing.
   There is a "Packed" step now.
3. **The first screen was only right at the usual heights.** At 820 × 900 and on a
   phone with the browser's own bars showing, the mustard touched the heading. The
   heading follows the height as well as the width; 26 window sizes were measured.
   Below them, smaller things: a visible focus that stays clear of the bar on a phone,
   and "Bun" is as wide as a thumb.

Last, from reading the order pages once more: a delivery said "ready around" when it
meant the time it reaches the door, so it says "there around"; the checkout button on
the order page now lines up with the column above it; at 700 pixels the price no
longer leaves its column.

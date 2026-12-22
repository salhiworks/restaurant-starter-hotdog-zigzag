# Making Zigzag Franks yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices, what is sold out, opening and ordering
  hours, closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them.
- **A dish to build** is an item with a choice group of at least two sausages.
  The website draws it from the bun up as the customer chooses. An option called
  what it is called in the demo (`src/lib/dishes.tsx`) is drawn; an option with
  any other name works the same and leaves the picture as it is.
- **What usually goes on** is marked in the menu itself, as the choices already
  selected. "One" and "A pair" order exactly that; "Change it" opens the rest.
- **Allergens** are set per item. An item should list everything its choices can
  bring too, as "may contain" when it depends on the choice. Mustard and celery
  (celery salt, celery seed, most sausage seasoning) both count.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. Anything in a bun looks best from straight above, lying level, cut out
  on a transparent background (PNG or WebP), a little over twice as wide as it is
  tall. Sides and drinks: from straight above too, cut out. The line runs under
  them. An item without a picture is set in words and the line passes beside it.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and color:* the name, where you are, and the color of the buttons (four
    choices, each checked against the white words on it). The mustard keeps its own.
  - *The first screen:* the heading, a line under it, the dish sold there and the
    picture. **Photograph it without mustard:** the website squeezes it on. If the
    dish is sold out or renamed, the button leads to the menu instead.
  - *Note at the top of the menu:* one line for news; off to begin with.
  - *The rest of the home page:* one to six dishes along the line with a sentence
    each, the dish to build, the sides, and two headings. A name that is not on the
    menu is left out and the line closes up.
  - *The page about the food:* heading, introduction, up to five parts, the
    flat-top.
  - *The visit page:* heading, text, how to get here, the picture. Hours and
    delivery areas come from your settings.
  - *Footer:* the last words, links, and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and shop picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg`.
- **The first picture:** `index.html` preloads the picture of the first screen
  (`hero`). If you change that picture, remove the line.

## The look

- **Colors and type** are CSS variables at the top of `src/styles.css`: the slate
  blue of the board, the ink, and white for everything that is decided or paid.
  Headings and dish names are Besley; everything read is Chivo. Both self-hosted.
- **The mustard:** its thickness is `--bead` on `.site`, set per width. Its
  colors are `SAUCES` in `src/lib/mustard.ts`, with brown mustard, ketchup, mayo
  and chipotle mayo beside it.
- **Where the line goes:** an empty `<Stop at="name">` in the page is a point of the
  route; `.stop--name` in `src/styles.css` places it. The line visits the stops in
  the order they stand on the page. `zig` on a stop makes it zigzag on the way
  there. Keep a clear lane for it beside the text.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's color** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).

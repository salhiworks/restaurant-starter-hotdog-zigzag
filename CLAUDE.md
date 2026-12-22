# Zigzag Franks — instructions for AI agents

A hot dog and sausage shop's ordering website ("The mustard line") built on
**@profitstudio/restaurant-engine**, pinned in `restaurant-engine.lock.json`.
Zigzag Franks on Linnet Avenue, Milwaukee, is fictional: every name, number,
address and picture here is made up for the demonstration. A restaurant that
uses this starter replaces them with its own (`CUSTOMIZE.md`).

Read `RESTAURANT_ENGINE.md` for the three modes and where things are, and
`CUSTOMIZE.md` for what you may change.

## Rules (do not break these)

1. **The engine decides; the website shows.** Menu, prices, sizes, choices,
   what is sold out, opening and ordering hours, delivery areas, taxes, totals
   and order status all come from the engine, and the database is the
   authority. Never type a price, a currency, an opening time or a status into
   the website's code, and never compute one to decide anything: show what the
   engine returns (`tests/business-data.test.mjs` checks this).
2. **The mode is chosen when the site is built, never in the browser.**
   `npm run dev` = preview, `npm run build:demo` = public demo, `npm run build`
   = production. There is no fallback from production to the demo, no "demo
   login" and no switch between modes in the page.
3. **No secrets in this website.** Only the Supabase project URL and its
   *publishable* key may be `VITE_` variables, and the Vite plugin refuses
   secret, service-role and personal access keys. Never ask anyone to paste a
   key into a chat: the restaurant puts the two values in
   `.env.production.local` (git-ignored) or in its host's build settings
   itself. Never read or print `.env` files. `npm run check:secrets` must pass
   before anything is committed or shared.
4. **The demo always says it is a demo, and nothing covers the website.**
   There is no banner, bar or floating toolbar in any mode. In the demo and the
   preview, the footer carries the engine's notice, the dashboard link and
   "Reset the demo"; checkout repeats the notice directly above "Place order"
   (the button is described by it); the order pages say "Demo order"; and the
   dashboard keeps its "Demo dashboard" line. You may translate these words;
   you may not remove or hide them. All of it sits behind
   `__RESTAURANT_MODE__`, so a production build contains none of it. When the
   demo is shown inside Profit Studio, its controls belong to Profit Studio's
   demo viewer, not to this site.
5. **The dashboard is the engine's, unchanged.** `/admin` renders
   `<RestaurantAdmin>` from `@profitstudio/restaurant-engine/admin`. Restyle
   the website as you like; do not fork, restyle or rearrange the dashboard.
   Its `accent` and `accentText` props in `src/site/Admin.tsx` are the
   supported brand colours.
6. **Tracking links are secrets.** A tracking link (`/track#t=…`) opens one
   customer's order: keep the token in the URL fragment, and out of
   analytics, logs and error reports.
7. **Upgrading the engine is its own step.** Change the exact version in
   `package.json` and in `restaurant-engine.lock.json` together, run
   `npm install`, `npm run verify-engine`, then the engine's setup check
   (`npx --no-install restaurant-engine plan`) before deploying.
8. **What the owner edits is declared once.** `src/content/schema.ts` lists
   every field the owner can change on the dashboard's Website page, with its
   default. Show those values through `useContent()` as text, never as HTML.
   Business data is never a content field. Field ids are a contract with
   values already published: add fields, never rename or reuse one
   (`tests/content.test.mjs` keeps the list).
9. **The design holds at every size.** No sideways scrolling from 320 px up,
   text contrast of at least 4.5:1, touch targets of at least 44 × 44 px, a
   visible focus ring (dark with a white edge), the skip link first, and motion
   that stops with reduced motion. Never put `rotate`, `translate` or `scale` in
   the same CSS rule as `transform`. Check with the collection's browser suite.
10. **The mustard never touches a word.** `src/site/Line.tsx` follows the empty
    `<Stop>` elements in the order they stand on the page; `src/styles.css` says
    where each stop lies at each width. If you move text or add a section, move or
    add its stops, then look at 320, 390, 700, 820, 1024, 1440 and 1920 px. The
    browser suite measures every word against every bead. Food may cover the line
    (it lies on top of it); text may not be covered, and may not lie on it.
11. **Yellow belongs to the mustard.** No yellow buttons, backgrounds, borders or
    headings, and no red beside it: that is what keeps this shop from looking like
    a chain. Text on yellow is not used anywhere (white on it is 1.7:1).
12. **The mustard is drawn, not a stroke.** `src/lib/mustard.ts` lays beads and
    lights them. Do not replace it with an SVG path, a gradient or a picture. It is
    decoration to a screen reader; whatever it shows is also written in words.
13. **A dish is joined to its drawing by name.** `src/lib/dishes.tsx` says which
    photographed layer and which sauce an option draws. A name it does not know is
    listed, priced and sold, and simply not drawn: keep it so.
14. **Allergens include what the choices bring.** Mustard and celery are both
    allergens and are in nearly everything here. A dish states what is always in it
    as "contains", and what one of its choices can bring as "may contain".
15. **The voice is short and plain.** No jokes on the food's names, no innuendo, no
    mascot, no stadium, no stars and stripes. Name a regional style only when you
    are certain what goes on it.

## Checks before you say "done"

```sh
npm run typecheck          # TypeScript
npm test                   # content, business data, fictional data, the three builds
npm run check:secrets      # no keys, .env files or home-directory paths
npm run verify-engine      # pinned engine, schema, plugin, imports
npm run build:demo         # the public demo and its safety check
```

In the Profit Studio collection this starter comes from, `npm run test:browser`
(at the collection's root) also runs it in real browsers: the demo journey,
the dashboard, the Website editor, four widths in Chrome and WebKit, and the
`.htaccess` on Apache.

A build that fails its safety check is fixed, never bypassed.

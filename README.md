# Zigzag Franks — The mustard line

**Live demo:** https://restaurant-demo-hotdog-zigzag.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a hot dog and sausage shop, built on the Profit Studio
Restaurant & Ordering Engine. One line of mustard is squeezed onto the frank on
the first screen, runs off its end and down the page, and turns at everything
worth ordering. The same mustard goes onto the one a customer builds, lies under
the total of an order, and is as long as the order is far along while it is
tracked. Menu, a builder that draws every bun, sausage, topping and sauce, pickup
and delivery, scheduled orders, checkout, live order tracking and the restaurant's
dashboard are included.

Zigzag Franks is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`). The mustard is not a picture: the website draws it.

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5910 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, `RESTAURANT_ENGINE.md` for how the three modes work, and
`DESIGN.md` for why it looks the way it does.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.

# Pictures in this starter

Every picture of food, the kitchen and the shop in this starter is an
**AI illustration**. They were generated for the fictional Zigzag Franks
on the Profit Studio owner's Higgsfield account (GPT Image 2.6) in
December 2026. None of them is a photograph of a real restaurant's food.
While the site runs as a demo or a preview, its footer says so. A live site
says so in one quiet footer line ("Illustrative food pictures made with AI.")
for as long as it still shows one of them; the line goes away by itself once
you have replaced them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The first screen, the flat-top and the shop:** replace them in the
  dashboard's Website Editor. The first-screen picture has no mustard on it: the
  website draws it on.
- **The layers of the builder:** files only (`public/photos/layer-*.png`).
  Photograph each bun, sausage and topping from straight above on the same canvas
  (1600 × 711), or leave them out: the choices work without them.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.png` | One long frank in its bun, nothing on it | The first screen; the story page |
| `dog-zigzag.png`, `dog-kraut.png`, `dog-chili.png`, `dog-onions.png`, `dog-chips.png` | Five house dogs | The menu, the item window, the home page |
| `dog-brat.png`, `dog-polish.png`, `dog-hotlink.png`, `dog-chicken.png`, `dog-plant.png` | Five other sausages | The menu, the item window, the home page |
| `dog-chicago.png`, `dog-coney.png`, `dog-newyork.png`, `dog-sonoran.png`, `dog-carolina.png`, `dog-seattle.png` | Six regional styles | The menu, the item window, the home page |
| `layer-bun.png`, `layer-bun-poppy.png`, `layer-bun-pretzel.png` | Three open buns | Building one: home page, item window, order, tracking |
| `layer-frank.png`, `layer-brat.png`, `layer-polish.png`, `layer-hotlink.png`, `layer-chicken.png`, `layer-plant.png` | Six sausages | The same; `layer-frank` also on the story page |
| `layer-onion.png`, `layer-griddled.png`, `layer-kraut.png`, `layer-relish.png`, `layer-tomato.png`, `layer-pickle.png`, `layer-sport.png`, `layer-jalapeno.png`, `layer-chili.png`, `layer-cheddar.png`, `layer-slaw.png`, `layer-chips.png` | Twelve toppings | The same |
| `side-fries.png`, `side-curds.png`, `side-slaw.png`, `side-potato.png`, `side-chili.png` | Five sides | The menu, the home page |
| `side-custard.png` | Two scoops of vanilla custard | The menu, the home page |
| `drink-rootbeer.png`, `drink-lemonade.png`, `drink-coffee.png`, `drink-float.png` | Three drinks and a float | The menu, the home page |
| `griddle.jpg` | The flat-top from above | The home page and the story page (Website Editor: "The flat-top") |
| `shop.jpg` | The corner shop in winter | The home page and the visit page (Website Editor: "The place") |
| `share.jpg` | The first screen | Link previews (`index.html`) |

Everything was pictured from straight above on the same blue-grey board, so that
it all lies on one table; the first frank was the reference for the others. Two to
four things were pictured at a time, then cut apart on this computer with their own
shadows. The mustard on the first screen, on the ones a customer builds, on the
line and in `share.jpg` is drawn by the website; the mustard on the finished menu
dishes is part of their pictures. The words in `share.jpg` are set by the website.
The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. No
picture contains writing.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds, for every picture whose original
  carried one, its signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Besley and Chivo, both under the SIL Open Font License, self-hosted from
the `@fontsource-variable` packages.

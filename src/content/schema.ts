// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const ZIGZAG_CONTENT = defineSiteContent({
  starterId: 'hotdog-zigzag',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and color',
      description: 'How the restaurant appears at the top, in the footer and in the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'The first words on every page.', default: 'Zigzag Franks', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Where you are', help: 'A street, a district or a landmark, in a few words.', default: 'Linnet Avenue, Milwaukee', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Color of the buttons', help: 'Everything a customer can press. The words on it are white and must stay readable. The mustard keeps its own color.',
          default: '#171c22', contrastWith: '#ffffff', minContrast: 6,
          options: ['#171c22', '#1c3d57', '#5b2413', '#33481f'],
        },
      ],
    },
    {
      id: 'hero',
      label: 'The first screen',
      description: 'The large picture with the mustard on it. The price and the button come from your menu.',
      fields: [
        { id: 'hero.title', kind: 'text', label: 'Heading', help: 'Three or four short words.', default: 'Follow the mustard.', maxLength: 32, required: true },
        { id: 'hero.sub', kind: 'text', label: 'Line under it', default: 'It goes to the menu.', maxLength: 60 },
        { id: 'hero.dish', kind: 'text', label: 'Dish sold here', help: 'Exactly as it is called on your menu. Leave empty to show only the button to the menu.', default: 'The Zigzag', maxLength: 80 },
        {
          id: 'hero.image', kind: 'image', label: 'The picture', help: 'One long sausage in its bun, from straight above, lying level across the middle, cut out with no background (PNG or WebP, twice as wide as tall). No mustard on it: the website adds it.', minWidth: 1600, aspectRatio: 2, altRequired: true,
          default: photo('photos/hero.png', 'A long natural-casing sausage with a blistered, glossy skin in a soft open bun, seen from straight above', 2688, 1344),
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note at the top of the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note without losing its words.', default: false },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'New: the Seattle. Cream cheese. We were surprised too.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'home',
      label: 'The rest of the home page',
      description: 'What the line passes on its way down. Prices and pictures come from your menu.',
      fields: [
        {
          id: 'home.dishes', kind: 'list', label: 'Dishes along the line', help: 'Three to six dishes from your menu, in the order the line reaches them.', itemLabel: 'Dish', min: 1, max: 6,
          fields: [
            { id: 'dish', kind: 'text', label: 'Dish', help: 'Exactly as it is called on your menu.', default: '', maxLength: 80, required: true },
            { id: 'says', kind: 'text', label: 'A line about it', help: 'Leave empty to show the description from the menu.', default: '', maxLength: 120 },
          ],
          default: [
            { dish: 'Kraut and Brown', says: 'Kraut, warm. Mustard, coarse. Nobody has improved it.' },
            { dish: 'Chicago', says: 'Seven things on it. Ketchup is not one of them.' },
            { dish: 'Bratwurst', says: 'Beer and onions first, then the steel. It comes on a hard roll.' },
            { dish: 'Chili Cheese', says: 'There’s one under there. Take a fork.' },
          ],
        },
        { id: 'home.build', kind: 'text', label: 'Dish to build', help: 'The dish a customer puts together on the home page. Leave empty to hide this part.', default: 'Build Your Own', maxLength: 80 },
        { id: 'home.buildTitle', kind: 'text', label: 'Heading over it', default: 'Or do it yourself.', maxLength: 44, required: true },
        { id: 'home.sidesTitle', kind: 'text', label: 'Heading over the sides', default: 'Something next to it.', maxLength: 44, required: true },
        {
          id: 'home.sides', kind: 'list', label: 'Sides', help: 'Names of dishes on your menu, three to five.', itemLabel: 'Dish', max: 5,
          fields: [{ id: 'dish', kind: 'text', label: 'Dish', default: '', maxLength: 80, required: true }],
          default: [{ dish: 'Fries' }, { dish: 'Cheese Curds' }, { dish: 'Slaw' }, { dish: 'Custard Cup' }, { dish: 'Root Beer' }],
        },
      ],
    },
    {
      id: 'story',
      label: 'The page about the food',
      description: 'The story page, also shown on the home page.',
      fields: [
        { id: 'story.title', kind: 'text', label: 'Heading', default: 'One line, end to end.', maxLength: 44, required: true },
        {
          id: 'story.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences.', maxLength: 360,
          default: 'The mustard goes on last, in one go, from one end to the other. If there’s a bite without any, we did it wrong.',
        },
        {
          id: 'story.parts', kind: 'list', label: 'Parts', help: 'Up to five.', itemLabel: 'Part', min: 1, max: 5,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 40, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 260 },
            { id: 'image', kind: 'image', label: 'Picture', help: 'Optional. A cut-out with no background looks best (PNG or WebP).', default: null, minWidth: 900, altRequired: true },
          ],
          default: [
            { title: 'The casing', text: 'Natural. It’s why it snaps. Beef and pork, ground coarse enough to tell.', image: photo('photos/layer-frank.png', 'One natural-casing sausage, browned, with nothing around it', 1600, 711) },
            { title: 'The steel', text: 'One flat-top. The franks stay on it until the skin blisters, and no longer.', image: null },
            { title: 'The bun', text: 'Soft, buttered, toasted on the inside. It’s there to hold things.', image: photo('photos/hero.png', 'The same sausage in a soft bun, toasted on the inside, with nothing on it yet', 2688, 1344) },
            { title: 'The mustard', text: 'Yellow in one bottle, coarse brown in the other. Ketchup is in the drawer. You can ask.', image: photo('photos/dog-zigzag.png', 'The sausage in its bun with chopped onion and one zigzag of yellow mustard', 1800, 800) },
          ],
        },
        {
          id: 'story.image', kind: 'image', label: 'The flat-top', help: 'Wide (about 16:9), close, from straight above.', minWidth: 1600, aspectRatio: 2688 / 1520, altRequired: true,
          default: photo('photos/griddle.jpg', 'A flat-top seen from above, covered with browned sausages and onions', 2400, 1357),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'The corner with the blue board.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the place. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'We never got around to painting the name on it. Come in anyway.\n\nThere are four stools. Most people stand. Picking up? Go to the end of the counter and say your name.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Street parking. Mind which side it is in winter.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The place', help: 'Wide (3:2): the front of the shop. Also shown on the home page.', minWidth: 1600, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/shop.jpg', 'A small cream-brick corner shop with a blank blue sign board and snow along the wall', 2048, 1365),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        { id: 'footer.end', kind: 'text', label: 'Where the line ends', help: 'The last words on every page.', default: 'That’s all the mustard.', maxLength: 40 },
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@zigzag-franks.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Mustard and celery are in every sausage here. Allergens are listed on every dish.', maxLength: 160 },
      ],
    },
  ],
});

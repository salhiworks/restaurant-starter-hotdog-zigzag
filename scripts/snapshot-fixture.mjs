#!/usr/bin/env node
// Builds Zigzag Franks' demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_zigzag_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-zigzag-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '55171';
process.env.RTE_HARNESS_POSTGREST_PORT = '55172';
process.env.RTE_HARNESS_AUTH_PORT = '55173';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@zigzag-franks.example', password: 'zigzag-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5910', gatewayPort: 55171, postgrestPort: 55172, authPort: 55173 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Zigzag Franks', phone: '+14145550142', email: 'hello@zigzag-franks.example',
      addressLine1: '2417 Linnet Avenue', locality: 'Milwaukee', region: 'WI', postcode: '53207', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Chicago',
      pickupEnabled: true, pickupPrepMinutes: 15, deliveryEnabled: true, deliveryPrepMinutes: 35,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // One rate on everything, for the demonstration. What is taxed, and at what rate, is the owner's to check.
      taxMode: 'exclusive', taxRatePpm: 79000, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Closed on Monday, late from Thursday to Saturday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(2, '11:00', '20:00'), P(3, '11:00', '20:00'), P(4, '11:00', '22:00'), P(5, '11:00', '22:00'), P(6, '11:00', '22:00'), P(7, '11:00', '18:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Bay View', fee: 299, minimum: 1500, freeOver: 4500, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Walker’s Point', fee: 399, minimum: 2000, active: true, postcodes: [{ postcode: '53204' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Third Ward & Yankee Hill', fee: 549, minimum: 2500, active: true, postcodes: [{ postcode: '53202' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Riverwest', fee: 699, minimum: 3500, active: false, postcodes: [{ postcode: '53212' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings with it. Every dish that offers it says "may contain", so a choice never
  // adds an allergen the page did not mention. Mustard and celery are allergens and both are in the
  // sausages' own seasoning, in the pickles and in most of the sauces, so they are stated everywhere.
  const BRINGS = {
    // buns
    'Soft bun': ['gluten', 'milk', 'eggs'],
    'Poppy seed bun': ['gluten', 'milk', 'eggs', 'sesame'],
    'Pretzel bun': ['gluten', 'milk'],
    'Hard roll': ['gluten'],
    'Gluten-free bun': ['eggs'],
    // sausages
    'Natural casing frank': ['mustard', 'celery'],
    'Bratwurst': ['mustard', 'celery', 'gluten'],
    'Polish': ['mustard', 'celery', 'sulphites'],
    'Hot link': ['mustard', 'celery', 'sulphites'],
    'Chicken and apple': ['mustard', 'celery', 'sulphites'],
    'Plant sausage': ['mustard', 'celery', 'soybeans', 'gluten'],
    // toppings
    'Griddled onions': ['milk'],
    'Sauerkraut': ['sulphites'],
    'Green relish': ['mustard', 'celery', 'sulphites'],
    'Dill pickle spear': ['mustard', 'sulphites'],
    'Sport peppers': ['sulphites'],
    'Pickled jalapeños': ['sulphites'],
    'Chili': ['gluten', 'celery', 'mustard'],
    'Cheddar': ['milk'],
    'Slaw': ['eggs', 'mustard', 'celery'],
    // sauces
    'Yellow mustard': ['mustard'],
    'Brown mustard': ['mustard', 'sulphites'],
    'Ketchup': ['celery'],
    'Mayo': ['eggs', 'mustard'],
    'Chipotle mayo': ['eggs', 'mustard', 'sulphites'],
    // sides that come with a dog (the fryer is shared with the curds)
    'Fries': ['gluten', 'milk'],
    'Cup of slaw': ['eggs', 'mustard', 'celery'],
    'Cup of chili': ['gluten', 'milk', 'celery', 'mustard'],
    'Cheese curds': ['gluten', 'milk'],
    // dessert and coffee
    'Hot fudge': ['milk', 'soybeans'],
    'Sour cherries': ['sulphites'],
    'Crushed pretzels': ['gluten'],
    'Cream': ['milk'],
    'Oat milk': ['gluten'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free', (added.includes('milk') || added.includes('eggs')) && 'vegan'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const bun = await group({ name: 'Bun', min: 1, max: 1, options: [o('Soft bun', 0, true), o('Poppy seed bun'), o('Pretzel bun', 125), o('Gluten-free bun', 175), o('No bun, in a tray')] });
  const roll = await group({ name: 'Roll', min: 1, max: 1, options: [o('Hard roll', 0, true), o('Soft bun'), o('Pretzel bun', 125), o('Gluten-free bun', 175), o('No bun, in a tray')] });
  const swap = await group({ name: 'Swap the bun', description: 'It comes in the right one. This is if you can’t have it.', min: 0, max: 1, options: [o('Gluten-free bun', 175), o('No bun, in a tray')] });
  const sausage = await group({ name: 'Sausage', min: 1, max: 1, options: [o('Natural casing frank', 0, true), o('Bratwurst', 150), o('Polish', 150), o('Hot link', 150), o('Chicken and apple', 150), o('Plant sausage', 100)] });
  const cooked = await group({ name: 'Cooked', min: 1, max: 1, options: [o('On the flat-top', 0, true), o('Charred hard'), o('Simmered, no color')] });
  const toppings = await group({ name: 'Toppings', description: 'Up to five. It gets hard to hold after that.', min: 0, max: 5, options: [o('Raw onion', 0, true), o('Griddled onions', 75), o('Sauerkraut', 75), o('Green relish'), o('Dill pickle spear', 50), o('Tomato', 50), o('Sport peppers', 50), o('Pickled jalapeños', 50), o('Chili', 175), o('Cheddar', 100), o('Slaw', 100), o('Potato chips', 50)] });
  const sauces = await group({ name: 'Sauce', description: 'Up to three lines.', min: 0, max: 3, options: [o('Yellow mustard', 0, true), o('Brown mustard'), o('Ketchup'), o('Mayo'), o('Chipotle mayo', 50)] });
  const extra = await group({ name: 'Add to it', min: 0, max: 3, options: [o('Griddled onions', 75), o('Sauerkraut', 75), o('Cheddar', 100), o('Chili', 175), o('Sport peppers', 50), o('Pickled jalapeños', 50)] });
  const side = await group({ name: 'And a side', description: 'Smaller than the ones on their own.', min: 0, max: 2, options: [o('Fries', 325), o('Cheese curds', 475), o('Cup of slaw', 250), o('Cup of chili', 395)] });
  const dip = await group({ name: 'To dip in', min: 0, max: 3, options: [o('Yellow mustard'), o('Brown mustard'), o('Ketchup'), o('Chipotle mayo', 50)] });
  const onChili = await group({ name: 'On top', min: 0, max: 3, options: [o('Cheddar', 0, true), o('Raw onion', 0, true), o('Pickled jalapeños', 50)] });
  const onCustard = await group({ name: 'On top', min: 0, max: 2, options: [o('Hot fudge', 100), o('Sour cherries', 100), o('Crushed pretzels', 75)] });
  const ice = await group({ name: 'Ice', min: 1, max: 1, options: [o('Ice', 0, true), o('Light ice'), o('No ice')] });
  const inCoffee = await group({ name: 'In it', min: 0, max: 2, options: [o('Cream'), o('Oat milk', 50), o('Sugar')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const own = await cat({ name: 'Build your own', description: 'Bun, sausage, what goes on it.' });
  const house = await cat({ name: 'House dogs', description: 'One frank, natural casing, beef and pork. What changes is the top.' });
  const links = await cat({ name: 'Other sausages', description: 'Coarser, hotter, lighter, or no meat at all.' });
  const styles = await cat({ name: 'From somewhere else', description: 'Made the way they make it there.' });
  const sides = await cat({ name: 'Sides', description: 'By the tray and by the cup.' });
  const custard = await cat({ name: 'Frozen custard', description: 'Vanilla. Made in the morning.' });
  const drinks = await cat({ name: 'Drinks', description: 'Cold, cold and hot.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, maxQuantity: 12, ...withOptions(i) } })).id; return ids[i.name]; };
  const many = (one, pair) => [v('One', one), v('A pair', pair)];

  await item({ categoryId: own, name: 'Build Your Own', description: 'Start with a frank, onion and yellow mustard. Change any of it.', variants: many(695, 1290), groupIds: [bun, sausage, cooked, toppings, sauces, side], ...A(['mustard', 'celery']) });

  await item({ categoryId: house, name: 'The Zigzag', description: 'Frank, raw onion, yellow mustard end to end.', variants: many(695, 1290), groupIds: [bun, cooked, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery']) });
  await item({ categoryId: house, name: 'Kraut and Brown', description: 'Warm sauerkraut, coarse brown mustard.', variants: many(775, 1450), groupIds: [bun, cooked, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: house, name: 'Chili Cheese', description: 'Beef chili without beans, cheddar, a little onion.', variants: many(895, 1690), groupIds: [bun, cooked, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery']) });
  await item({ categoryId: house, name: 'Fried Onion', description: 'Onions cooked in butter until they give up. Brown mustard.', variants: many(795, 1490), groupIds: [bun, cooked, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: house, name: 'Chip and Pickle', description: 'Dill pickle, yellow mustard, potato chips crushed on top.', variants: many(795, 1490), groupIds: [bun, cooked, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });

  await item({ categoryId: links, name: 'Bratwurst', description: 'Simmered in beer and onions, browned, on a hard roll. Kraut and coarse mustard.', variants: many(925, 1750), groupIds: [roll, extra, side], ...A(['gluten', 'milk', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: links, name: 'Polish', description: 'Smoked, garlicky, scored so the edges crisp. Griddled onions, sport peppers, yellow mustard.', variants: many(925, 1750), groupIds: [bun, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: links, name: 'Hot Link', description: 'Smoked with red chile. Jalapeños and chipotle mayo.', variants: many(925, 1750), groupIds: [bun, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']), dietaryTags: ['spicy'] });
  await item({ categoryId: links, name: 'Chicken and Apple', description: 'Chicken, sage, bits of apple. Slaw and brown mustard.', variants: many(925, 1750), groupIds: [bun, extra, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: links, name: 'Plant', description: 'Soy and wheat, browned on its own end of the steel. Relish, onion, yellow mustard.', variants: many(875, 1650), groupIds: [bun, extra, side], ...A(['gluten', 'milk', 'eggs', 'soybeans', 'mustard', 'celery', 'sulphites']) });

  await item({ categoryId: styles, name: 'Chicago', description: 'Poppy seed bun, yellow mustard, bright green relish, onion, tomato, dill pickle spear, sport peppers, celery salt. Never ketchup.', variants: many(895, 1690), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites'], ['sesame']) });
  await item({ categoryId: styles, name: 'Detroit Coney', description: 'Steamed bun, beef chili with no beans, yellow mustard, chopped onion.', variants: many(825, 1550), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery']) });
  await item({ categoryId: styles, name: 'New York', description: 'Sauerkraut, onions stewed in tomato, spicy brown mustard.', variants: many(825, 1550), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: styles, name: 'Sonoran', description: 'Wrapped in bacon, soft closed roll, pinto beans, tomato, onion, green salsa, mustard, mayo.', variants: many(995, 1890), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });
  await item({ categoryId: styles, name: 'Carolina', description: 'Mustard, chili, chopped slaw, onion.', variants: many(875, 1650), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery']) });
  await item({ categoryId: styles, name: 'Seattle', description: 'Smoked sausage, cream cheese on both sides of the bun, griddled onions, jalapeños.', variants: many(925, 1750), groupIds: [swap, side], ...A(['gluten', 'milk', 'eggs', 'mustard', 'celery', 'sulphites']) });

  const tray = (a, b) => [v('Small tray', a), v('Big tray', b)];
  const cup = (a, b) => [v('Cup', a), v('Bowl', b)];
  await item({ categoryId: sides, name: 'Fries', description: 'Cut here, skin on, fried twice.', variants: tray(450, 750), groupIds: [dip], ...A([], ['gluten', 'milk']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sides, name: 'Cheese Curds', description: 'White cheddar, thin beer batter. They squeak until they hit the oil.', variants: tray(775, 1290), groupIds: [dip], ...A(['gluten', 'milk']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sides, name: 'Slaw', description: 'Cabbage, carrot, celery seed, not much sugar.', variants: cup(375, 650), ...A(['eggs', 'mustard', 'celery']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sides, name: 'Potato Salad', description: 'Egg, celery, dill, yellow mustard.', variants: cup(425, 725), ...A(['eggs', 'mustard', 'celery', 'sulphites']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sides, name: 'Chili', description: 'Beef, dried chiles, no beans.', variants: cup(595, 950), groupIds: [onChili], ...A(['gluten', 'milk', 'mustard', 'celery']) });

  await item({ categoryId: custard, name: 'Custard Cup', description: 'Two scoops, vanilla.', variants: [v('One scoop', 395), v('Two scoops', 575)], groupIds: [onCustard], ...A(['milk', 'eggs']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: custard, name: 'Root Beer Float', description: 'A scoop of the custard, root beer around it.', price: 675, ...A(['milk', 'eggs']), dietaryTags: ['vegetarian'] });

  const pour = (a, b) => [v('16 oz', a), v('32 oz', b)];
  await item({ categoryId: drinks, name: 'Root Beer', description: 'On draft, in a cold mug.', variants: pour(350, 550), groupIds: [ice], ...A([]), dietaryTags: ['vegan'] });
  await item({ categoryId: drinks, name: 'Lemonade', description: 'Lemons, sugar, water.', variants: pour(395, 625), groupIds: [ice], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Coffee', description: 'Black, unless you say.', variants: [v('Mug', 275), v('To go, 16 oz', 325)], groupIds: [inCoffee], ...A([]), dietaryTags: ['vegan'] });

  // Today: the potato salad is finished and so is the big lemonade (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const bigLemonade = all().find((i) => i.id === ids['Lemonade']).variants.find((x) => x.name === '32 oz');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: bigLemonade.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Potato Salad'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const lemonade = all().find((i) => i.id === ids['Lemonade']);
  const iceGroup = adminMenu.modifierGroups.find((g) => g.id === ice);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: lemonade.id, quantity: 1, variantId: lemonade.variants[0].id, options: [iceGroup.options[0].id] }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+14145550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 58;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name.startsWith('Third') ? '53202' : '53204' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Potato Salad'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);

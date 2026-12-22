// Data for the living kingdom: furniture, rooms, greenhouse plants, hidden places, daily routines,
// friendships, visitors, festivals and the milestones in the observatory sky. No storage and no DOM here.
import { DECOR_ITEMS, BUILDINGS, REGIONS, levelOf, counts } from './catalog.js';

// ---------------------------------------------------------------- furniture for Pip's cottage
// fp footprint, wall: hangs on the wall, walk: flat on the floor, turn: 4 = real side and back views, vary: colour choices
const f = (name, a, t, o = {}) => ({ name, cat: 'room', cost: [a, t], fp: [1, 1], furn: true, ...o });
export const FURN = {
  f_bed: f('Patchwork Bed', 24, 3, { fp: [2, 2], cat: 'rest', act: 'sleep', vary: 4 }), f_bunk: f('Canopy Bed', 60, 6, { fp: [2, 2], cat: 'rest', act: 'sleep', vary: 4, light: 0, req: [{ leaves: 90 }] }), f_sofa: f('Mossy Sofa', 32, 3, { fp: [2, 1], cat: 'rest', act: 'sit', vary: 4, req: [{ leaves: 25 }] }), f_armchair: f('Reading Chair', 22, 2, { cat: 'rest', act: 'sit', vary: 4 }), f_chair: f('Wooden Chair', 10, 1, { cat: 'rest', act: 'sit', turn: 4 }), f_beanbag: f('Bean Bag', 14, 0, { cat: 'rest', act: 'sit', vary: 4, req: [{ leaves: 15 }] }),
  f_desk: f('Study Desk', 26, 3, { fp: [2, 1], cat: 'study', act: 'desk' }), f_shelf: f('Bookshelf', 28, 3, { fp: [2, 1], cat: 'study', act: 'read' }), f_tallshelf: f('Tall Bookcase', 20, 2, { cat: 'study', act: 'read', req: [{ sessions: 3 }] }), f_globe: f('Woodland Globe', 26, 2, { cat: 'study', act: 'spin', anim: 4, req: [{ bld: ['library', 1] }] }), f_easel: f('Painter Easel', 22, 2, { cat: 'study', act: 'paint', vary: 3, req: [{ subjects: 3 }] }), f_table: f('Oak Table', 20, 2, { fp: [2, 1], cat: 'study' }), f_tea: f('Tea Table', 18, 1, { cat: 'study', act: 'tea' }),
  f_lamp: f('Floor Lamp', 16, 1, { cat: 'light', light: 40, vary: 4 }), f_candle: f('Candle Stand', 10, 0, { cat: 'light', light: 26, anim: 2 }), f_stove: f('Iron Stove', 34, 4, { cat: 'light', light: 34, anim: 4, act: 'warm' }), f_hearth: f('Stone Hearth', 60, 8, { fp: [2, 1], cat: 'light', light: 52, anim: 4, act: 'warm', req: [{ bld: ['cottage', 2] }] }),
  f_fern: f('House Fern', 10, 0, { cat: 'plant', act: 'water' }), f_ivy: f('Tall Ficus', 16, 0, { cat: 'plant', act: 'water', req: [{ leaves: 40 }] }), f_cactus: f('Friendly Cactus', 12, 0, { cat: 'plant', act: 'water', req: [{ bld: ['greenhouse', 1] }] }),
  f_wardrobe: f('Oak Wardrobe', 30, 4, { fp: [2, 1], cat: 'home', act: 'dress' }), f_mirror: f('Tall Mirror', 24, 1, { cat: 'home', act: 'dress' }), f_chest: f('Blanket Chest', 16, 2, { cat: 'home', act: 'peek' }), f_clock: f('Grandfather Clock', 36, 4, { cat: 'home', anim: 4, act: 'tick', req: [{ minutes: 240 }] }), f_piano: f('Little Piano', 70, 8, { fp: [2, 1], cat: 'home', act: 'music', req: [{ leaves: 200 }] }), f_tank: f('Pond Tank', 48, 4, { fp: [2, 1], cat: 'home', act: 'peek', anim: 4, light: 18, req: [{ leaves: 150 }] }), f_basket: f('Yarn Basket', 10, 0, { cat: 'home', act: 'peek' }),
  f_rug: f('Woven Rug', 18, 0, { fp: [3, 2], cat: 'rugs', walk: true, vary: 4 }), f_round: f('Round Rug', 16, 0, { fp: [2, 2], cat: 'rugs', walk: true, vary: 4 }), f_leafmat: f('Leaf Mat', 12, 0, { fp: [2, 1], cat: 'rugs', walk: true, vary: 4, req: [{ leaves: 30 }] }),
  f_window: f('Woodland Window', 20, 2, { fp: [2, 2], cat: 'wall', wall: true }), f_picture: f('Little Painting', 12, 0, { cat: 'wall', wall: true, vary: 4 }), f_wide: f('Wide Landscape', 24, 1, { fp: [2, 1], cat: 'wall', wall: true, vary: 4, req: [{ regions: 1 }] }), f_wshelf: f('Wall Shelf', 14, 1, { fp: [2, 1], cat: 'wall', wall: true }), f_bunting: f('Bunting', 14, 0, { fp: [3, 1], cat: 'wall', wall: true, vary: 4 }), f_glow: f('Wall Fairy Lights', 26, 1, { fp: [3, 1], cat: 'wall', wall: true, light: 34, req: [{ leaves: 100 }] }), f_wmap: f('Pinned Map', 22, 1, { fp: [2, 1], cat: 'wall', wall: true, req: [{ bld: ['lodge', 1] }] }), f_wreath: f('Door Wreath', 12, 0, { cat: 'wall', wall: true, vary: 2 }), f_cuckoo: f('Cuckoo Clock', 26, 2, { cat: 'wall', wall: true, anim: 4, req: [{ bld: ['workshop', 1] }] }),
  // keepsakes: from friends, visitors and festivals
  f_snowglobe: f('Snow Globe', 0, 0, { cat: 'keep', keep: 'Snowlight Festival', anim: 4 }), f_frogband: f('Frog Music Box', 0, 0, { cat: 'keep', keep: 'A travelling musician', act: 'music' }), f_shelllamp: f('Shell Lamp', 0, 0, { cat: 'keep', keep: 'A travelling pedlar', light: 36 }), f_minecart: f('Crystal Cart', 0, 0, { cat: 'keep', keep: 'A travelling miner', light: 24 }), f_teddy: f('Pip Plush', 0, 0, { cat: 'keep', keep: 'Friendship with Clover' }), f_atlas: f('Giant Atlas', 0, 0, { cat: 'keep', keep: 'Friendship with Tamsin', act: 'read' }), f_quilt: f('Friendship Quilt', 0, 0, { fp: [2, 1], cat: 'keep', wall: true, keep: 'Friendship with Quill' }), f_model: f('Model Village', 0, 0, { fp: [2, 1], cat: 'keep', keep: 'Friendship with Bramble' }), f_kettle: f('Copper Samovar', 0, 0, { cat: 'keep', keep: 'Friendship with Juniper', act: 'tea' }), f_scales: f('Brass Scales', 0, 0, { cat: 'keep', keep: 'Friendship with Pocket' }), f_orrery: f('Desk Orrery', 0, 0, { cat: 'keep', keep: 'Friendship with Orla', anim: 4, act: 'spin' }),
};
export const FCATS = [['rest', 'Rest'], ['study', 'Study'], ['light', 'Light'], ['plant', 'Plants'], ['home', 'Home'], ['rugs', 'Rugs'], ['wall', 'Walls'], ['keep', 'Keepsakes']];
// what the first cottage is furnished with; everything can be moved
export const HOME_ITEMS = [{ id: 1, t: 'f_bed', x: 1, y: 3, v: 0 }, { id: 2, t: 'f_desk', x: 7, y: 3 }, { id: 3, t: 'f_wardrobe', x: 4, y: 3 }, { id: 4, t: 'f_rug', x: 4, y: 7, v: 0 }, { id: 5, t: 'f_window', x: 7, y: 0 }, { id: 6, t: 'f_picture', x: 2, y: 1, v: 0 }, { id: 7, t: 'f_fern', x: 9, y: 9 }, { id: 8, t: 'f_lamp', x: 9, y: 5, v: 0 }, { id: 9, t: 'f_chest', x: 1, y: 6 }];
export const LOOKS = { wall: [['Cream plaster', 0], ['Leaf paper', 20], ['Berry stripe', 24], ['Oak panels', 30], ['Night stars', 40]], floor: [['Oak boards', 0], ['Honey tiles', 24], ['Dark parquet', 30], ['Mossy stone', 34], ['Rose carpet', 30]] };

// ---------------------------------------------------------------- greenhouse
// Grown only with focus minutes. They wait as long as you like and never wilt.
export const GROW = {
  sunpea: ['Sunny Sweetpea', 'Climbs towards good news.', 25, 1], honeybell: ['Honey Bell', 'Bees leave thank-you notes.', 40, 1], rosepuff: ['Rose Puff', 'Soft enough to nap in.', 50, 1], stripeleaf: ['Tiger Leaf', 'Fierce, but only to look at.', 60, 1],
  moonlily: ['Moon Lily', 'Opens when the lamps are lit.', 75, 2], inkberry: ['Inkberry', 'Writes its own name.', 90, 2], cloudtuft: ['Cloud Tuft', 'Weighs nothing at all.', 100, 2], prismvine: ['Prism Vine', 'One of every colour.', 120, 3], cometflower: ['Comet Flower', 'Blooms with a tiny tail.', 140, 3], heartroot: ['Heartroot', 'Grows best beside friends.', 160, 3],
};
for (const id in GROW) FURN['f_pot_' + id] = f(`Potted ${GROW[id][0]}`, 0, 0, { cat: 'plant', pot: id, keep: 'Grown in your greenhouse', act: 'water' });
export const potCount = (lv) => [0, 3, 5, 6][lv];
export const growStage = (p) => (p.min >= p.need ? 3 : p.min >= p.need * 0.6 ? 2 : p.min >= p.need * 0.2 ? 1 : 0);

export const itemOf = (t) => DECOR_ITEMS[t] || FURN[t];
export const CRAFTS = Object.keys(DECOR_ITEMS).filter((k) => DECOR_ITEMS[k].craft);

// ---------------------------------------------------------------- hidden places in each biome
// The glade is reached by a secret path under the trees. The cave opens after more study.
export const CAVE_MIN = 40; // focus minutes after an area is discovered
export const SECRETS = {
  autumn: { glade: 'The Hollow Orchard', cave: 'Ember Cave', vista: ['Copper Lookout', 'Every tree from here is a different kind of orange.'], hint: 'The leaves blow in from a gap in the eastern trees.' },
  bamboo: { glade: 'Whispering Pool', cave: 'Drip Hollow', vista: ['Green Balcony', 'The whole grove leans the same way, like a crowd listening.'], hint: 'Some of the bamboo to the east is only pretending to be a wall.' },
  snow: { glade: 'The Warm Spring', cave: 'Frostlight Cave', vista: ['First Snow Bench', 'Chimneys, lanterns and not a single footprint.'], hint: 'Steam is drifting out from between the eastern pines.' },
  star: { glade: 'Fallen Star Garden', cave: 'Comet Cavern', vista: ['The Edge of the Sky', 'You can see where the night was sewn on.'], hint: 'A few stars have rolled away into the eastern trees.' },
  crystal: { glade: 'The Choir Chamber', cave: 'Heart of the Mountain', vista: ['Echo Ledge', 'Say something kind. It comes back.'], hint: 'There is a humming behind the eastern crystals.' },
};
export const VISTAS = { home: ['Treetop Lookout', 'The whole village, small enough to hold in two paws.'], ...Object.fromEntries(Object.entries(SECRETS).map(([k, v]) => [k, v.vista])) };
export const studiedSince = (s, t) => s.sessions.reduce((a, x) => a + (x.end >= t ? x.min : 0), 0);
export function caveOpen(s, region) { const t = s.village.regions[region]; if (!t) return { ok: false, have: 0 }; const have = studiedSince(s, t); return { ok: have >= CAVE_MIN, have: Math.min(CAVE_MIN, have) }; }

// ---------------------------------------------------------------- village life
// Places a villager can be: their own building, or an outdoor spot by decoration type.
export const ROUTINE = {
  quill: { dawn: ['home', 'path'], day: ['home', 'bench', 'studydesk', 'bookcart', 'path'], dusk: ['campfire', 'bench', 'teahouse'], night: ['home'] },
  bramble: { dawn: ['home'], day: ['home', 'crates', 'well', 'path', 'bridge'], dusk: ['campfire', 'teahouse'], night: ['home'] },
  clover: { dawn: ['garden', 'home'], day: ['garden', 'garden', 'home', 'beehive', 'path'], dusk: ['picnic', 'campfire', 'garden'], night: ['home'] },
  juniper: { dawn: ['water', 'home'], day: ['home', 'water', 'fountain', 'path'], dusk: ['home', 'campfire'], night: ['home', 'water'] },
  pocket: { dawn: ['market', 'path'], day: ['home', 'tree', 'path', 'fountain', 'mailbox'], dusk: ['campfire', 'tree', 'home'], night: ['home'] },
  tamsin: { dawn: ['path', 'water'], day: ['path', 'signpost', 'tree', 'home'], dusk: ['campfire', 'home'], night: ['campfire', 'home'] },
  orla: { dawn: ['home'], day: ['home'], dusk: ['telescope', 'home', 'campfire'], night: ['telescope', 'path', 'home', 'water'] },
};
export const MOOD = { home: 'work', path: 'stroll', bench: 'study', studydesk: 'study', bookcart: 'study', campfire: 'relax', teahouse: 'relax', picnic: 'relax', garden: 'garden', water: 'fish', well: 'idle', fountain: 'wave', tree: 'idle', telescope: 'wave', beehive: 'garden', crates: 'build', bridge: 'build', signpost: 'idle', mailbox: 'idle', market: 'relax' };
// Overheard when two of them meet and Pip is close by.
export const CHATS = [['quill', 'bramble', 'You returned it! With sawdust in it.', 'That is a bookmark.'], ['quill', 'clover', 'Do carrots like poetry?', 'They like the quiet bits.'], ['bramble', 'pocket', 'Twelve nails, please.', 'Twelve? In this economy?'], ['juniper', 'tamsin', 'You are back early.', 'I forgot the snacks.'], ['clover', 'juniper', 'Mint, or lemon balm?', 'Yes.'], ['orla', 'quill', 'I found a new star.', 'I will find it a shelf.'], ['pocket', 'tamsin', 'Where does that path go?', 'Eventually? Back here.'], ['bramble', 'clover', 'Your fence is level.', 'You checked twice, did you not.'], ['orla', 'juniper', 'Is it morning?', 'It is always tea.'], ['tamsin', 'orla', 'North is that way.', 'Up is that way.']];
export const SMALL = [['Lovely evening for it.', 'Always is.'], ['Did you see the ducks?', 'I heard the ducks.'], ['Good day so far?', 'One of the good ones.'], ['After you.', 'No, after you.']];
export const HEARTS = [0, 2, 5, 9, 14, 20]; // friendship points for each heart
export const heartsOf = (v, id) => HEARTS.filter((n) => (v.fr[id]?.p || 0) >= n).length - 1;
export const FRIEND = { // said once you know each other better, and what a good friend gives at three hearts
  quill: { gift: 'f_quilt', like: 'inkberry', lines: ['I saved you the quiet table. Nobody else knows it is the quiet table.', 'I write one line about every day here. Yours are my favourite pages.'] }, bramble: { gift: 'f_model', like: 'stripeleaf', lines: ['Hm. You are all right, you know.', 'I built the small one first. It has a tiny you in it.'] }, clover: { gift: 'f_teddy', like: 'sunpea', lines: ['I named a seedling after you. It is very determined.', 'Come and sit in the beans with me some time.'] }, juniper: { gift: 'f_kettle', like: 'honeybell', lines: ['I know how you take it now. You do not even have to say.', 'Some friends are a whole pot, not a cup.'] },
  pocket: { gift: 'f_scales', like: 'rosepuff', lines: ['For you? Friend price. It is the same price. But friendlier.', 'I did hide one acorn for you. I remember where, and everything.'] }, tamsin: { gift: 'f_atlas', like: 'cometflower', lines: ['I drew you on the map. You are the bit that says home.', 'Next time I get lost, come with me.'] }, orla: { gift: 'f_orrery', like: 'moonlily', lines: ['I named a star. I shall not say which. You will know.', 'You ask good questions. Keep the ones without answers.'] },
  maple: { gift: null, like: 'stripeleaf', lines: ['The oldest tree here asked about you. In its way.'] }, bao: { gift: null, like: 'prismvine', lines: ['I made you a rhythm. It goes tok, tok, friend.'] }, nimbus: { gift: null, like: 'cloudtuft', lines: ['There is always one extra bun. It has your name on it, in icing.'] }, vesper: { gift: null, like: 'moonlily', lines: ['I leave one lamp lit on the way home. That one is yours.'] }, glim: { gift: null, like: 'prismvine', lines: ['The crystals learned your name! Your name! Your name!'] },
};

// ---------------------------------------------------------------- visitors
// One arrives after every third focus session and waits happily until you say hello.
export const VISITORS = {
  rill: { name: 'Rill', kind: 'Frog', role: 'Travelling Musician', trait: 'Hums between sentences', lines: ['I play one song per village. Yours is in a major key.'], gifts: ['f_frogband', 'f_bunting', 'f_piano'] },
  fennel: { name: 'Old Fennel', kind: 'Tortoise', role: 'Slow Pedlar', trait: 'Never late, only thorough', lines: ['I set off last spring. Have I missed anything?'], gifts: ['f_shelllamp', 'f_rug', 'f_basket'] },
  dig: { name: 'Dig', kind: 'Mole', role: 'Crystal Miner', trait: 'Finds things by bumping into them', lines: ['Is this up? It is very bright for down.'], gifts: ['f_minecart', 'f_candle', 'f_tank'] },
};

// ---------------------------------------------------------------- festivals: one for each season
// They run all season and come back every year. Choosing the season in the sky menu brings them any time.
export const FESTS = {
  spring: { name: 'Blossom Fair', blurb: 'Garlands on the lamps and petals in everybody\'s tea.', gift: ['gear', 'blossomhat'], col: ['#f6a0b3', '#ffd3d3', '#c3de7e'] },
  summer: { name: 'Lantern Night', blurb: 'Paper boats with candles, all the way down the stream.', gift: ['decor', 'paperlantern'], col: ['#f9d05e', '#e57d4b', '#fff1ae'] },
  autumn: { name: 'Harvest Supper', blurb: 'One long table and far too much pumpkin.', gift: ['decor', 'harvestcart'], col: ['#e57d4b', '#e9a23b', '#c24d3f'] },
  winter: { name: 'Snowlight Festival', blurb: 'Everybody brings one light, and nobody goes home cold.', gift: ['furn', 'f_snowglobe'], col: ['#a7dfe5', '#ffffff', '#f9d05e'] },
};
export const FEST_MIN = 60; // focus minutes shared with a festival to earn its keepsake

// ---------------------------------------------------------------- the observatory sky
export const SKY = [
  ['The Reader', '#fff1ae', [['First page', 'Finish 1 focus session', 'sessions', 1], ['Ten chapters', 'Finish 10 sessions', 'sessions', 10], ['A full shelf', 'Finish 40 sessions', 'sessions', 40], ['The library of you', 'Finish 100 sessions', 'sessions', 100], ['Five hours', 'Study for 300 minutes', 'minutes', 300], ['Twenty hours', 'Study for 1,200 minutes', 'minutes', 1200]]],
  ['The Builder', '#f8b26b', [['A second roof', 'Have 2 buildings', 'buildings', 2], ['A real street', 'Have 5 buildings', 'buildings', 5], ['The whole village', 'Have all 10 buildings', 'buildings', 10], ['Finest work', 'Bring 3 buildings to level 3', 'maxed', 3], ['Every plot', 'Reach 480 Leaves', 'leaves', 480]]],
  ['The Wanderer', '#a7dfe5', [['Past the trees', 'Discover 1 new place', 'regions', 1], ['Three horizons', 'Discover 3 new places', 'regions', 3], ['The wide woodland', 'Discover all 5 places', 'regions', 5], ['Long view', 'Find 3 scenic viewpoints', 'vistas', 3], ['Lamp in hand', 'Explore 3 caves', 'caves', 3]]],
  ['The Friend', '#f6a0b3', [['Hello there', 'Meet 3 villagers', 'villagers', 3], ['Everybody', 'Meet 12 villagers', 'villagers', 12], ['Close company', 'Reach 3 hearts with somebody', 'besthearts', 3], ['Patient hands', 'Grow 3 greenhouse plants', 'grown', 3], ['Green thumb', 'Grow all 10 greenhouse plants', 'grown', 10]]],
];
export function skyCounts(s) { const v = s.village, c = counts(s); return { ...c, buildings: v.placed.filter((p) => BUILDINGS[p.t]).length, maxed: v.placed.filter((p) => BUILDINGS[p.t] && p.lv >= 3).length, vistas: Object.keys(v.vistas || {}).length, caves: Object.keys(REGIONS).filter((r) => v.found['cave_' + r]).length, besthearts: Math.max(0, ...Object.keys(v.fr || {}).map((k) => heartsOf(v, k))), grown: Object.keys(v.grown || {}).length }; }

// ---------------------------------------------------------------- rooms
// Fixed pieces of each building interior by level. Everything uses the same furniture art as the cottage.
const R = (id, x, y, o = {}) => ({ t: id, x, y, ...o });
export const ROOMS = {
  cottage: { name: "Pip's Cottage", wall: 'plaster', floor: 'boards', own: true, h: [12, 14, 16] },
  library: { name: 'Study Library', wall: 'panel', floor: 'parquet', h: [13, 15, 17], who: 'quill', at: [8, 6], items: (l) => [R('r_books', 0, 3, { n: 0 }), R('r_books', 3, 3, { n: 1 }), R('r_ledger', 6, 4), R('r_books', 8, 3, { n: 2 }), R('f_window', 1, 0), R('f_window', 8, 0), R('f_cuckoo', 5, 1), R('f_rug', 4, 7, { v: 1 }), R('f_desk', 1, 7), R('f_candle', 0, 7), R('f_armchair', 9, 9, { v: 1 }), R('f_lamp', 10, 8, { v: 1 }), ...(l > 1 ? [R('r_books', 0, 10, { n: 3 }), R('r_books', 8, 11, { n: 4 }), R('f_globe', 5, 10), R('f_fern', 3, 10)] : []), ...(l > 2 ? [R('f_hearth', 0, 13), R('f_sofa', 3, 13, { v: 1 }), R('r_books', 8, 14, { n: 5 }), R('f_round', 3, 14, { v: 1 })] : [])] },
  greenhouse: { name: 'Greenhouse', wall: 'glass', floor: 'flag', h: [13, 14, 16], who: 'clover', at: [5, 5], items: (l) => [...[[1, 5], [4, 7], [8, 5], [1, 9], [8, 9], [4, 10]].slice(0, potCount(l)).map(([x, y], i) => R('r_bed', x, y, { n: i })), R('r_vines', 0, 0), R('r_vines', 6, 0), R('r_bench', 4, 3), R('f_ivy', 0, 3), R('f_ivy', 10, 3), R('barrel', 9, 3), ...(l > 1 ? [R('f_fern', 0, 11), R('fountain', 4, 12)] : []), ...(l > 2 ? [R('beehive', 10, 12), R('f_cactus', 0, 13), R('lights', 7, 13)] : [])] },
  workshop: { name: 'Workshop', wall: 'log', floor: 'boards', h: [12, 13, 15], who: 'bramble', at: [8, 6], items: (l) => [R('r_tools', 1, 0), R('r_tools', 6, 0), R('r_work', 2, 4), R('r_plans', 6, 4), R('crates', 0, 3), R('barrel', 10, 3), R('r_logs', 0, 8), R('f_lamp', 9, 7, { v: 2 }), R('r_saw', 7, 8), ...(l > 1 ? [R('f_stove', 0, 5), R('crates', 9, 10), R('f_chest', 3, 10)] : []), ...(l > 2 ? [R('r_logs', 7, 12), R('r_work', 1, 12), R('weathervane', 5, 12)] : [])] },
  observatory: { name: 'Observatory', wall: 'night', floor: 'starfloor', h: [12, 14, 16], who: 'orla', at: [3, 7], dark: true, items: (l) => [R('r_scope', 4, 5), R('f_wmap', 1, 1), R('f_picture', 8, 1, { v: 3 }), R('f_tallshelf', 0, 3), R('f_tallshelf', 10, 3), R('f_desk', 8, 8), R('f_candle', 10, 8), R('f_candle', 0, 8), ...(l > 1 ? [R('f_orrery', 1, 10), R('f_shelf', 8, 11), R('starlamp', 0, 11)] : []), ...(l > 2 ? [R('starlamp', 10, 13), R('f_sofa', 4, 13, { v: 3 }), R('crystals', 0, 14)] : [])] },
  teahouse: { name: 'Teapot Tea House', wall: 'paper', floor: 'tatami', h: [12, 13, 15], who: 'juniper', at: [5, 5], items: (l) => [R('r_counter', 3, 3), R('f_window', 0, 0), R('f_window', 9, 0), R('f_wshelf', 4, 1), R('f_kettle', 7, 3), R('f_tea', 2, 7), R('r_cushion', 1, 7), R('r_cushion', 3, 7), R('f_tea', 8, 7), R('r_cushion', 7, 7), R('r_cushion', 9, 7), R('f_ivy', 0, 3), R('f_ivy', 10, 3), ...(l > 1 ? [R('f_tea', 2, 10), R('r_cushion', 1, 10), R('r_cushion', 3, 10), R('f_shelllamp', 9, 10)] : []), ...(l > 2 ? [R('f_hearth', 7, 12), R('f_glow', 4, 0), R('minipond', 1, 12)] : [])] },
  market: { name: 'Marketplace', wall: 'canvas', floor: 'cobbles', h: [12, 13, 14], who: 'pocket', at: [5, 5], items: (l) => [R('r_counter', 3, 6), R('f_scales', 6, 6), R('crates', 0, 3), R('barrel', 1, 3), R('r_stall', 7, 3, { v: 0 }), R('r_stall', 3, 3, { v: 1 }), R('f_basket', 10, 6), R('f_bunting', 1, 0, { v: 0 }), R('f_bunting', 7, 0, { v: 1 }), ...(l > 1 ? [R('r_stall', 0, 9, { v: 2 }), R('pumpkins', 9, 9), R('barrel', 10, 9)] : []), ...(l > 2 ? [R('r_stall', 7, 11, { v: 0 }), R('f_glow', 4, 1), R('goldlantern', 5, 11)] : [])] },
  lodge: { name: "Explorer's Lodge", wall: 'log', floor: 'boards', h: [12, 14, 16], who: 'tamsin', at: [7, 7], items: (l) => [R('r_maptable', 4, 6), R('f_wmap', 1, 1), R('f_wmap', 8, 1), R('f_hearth', 4, 3), R('f_atlas', 0, 3), R('crates', 10, 3), R('f_armchair', 1, 8, { v: 2 }), R('f_globe', 9, 8), ...(l > 1 ? [R('hammock', 7, 11), R('f_chest', 1, 11), R('f_wide', 5, 0, { v: 1 })] : []), ...(l > 2 ? [R('f_shelf', 0, 13), R('telescope', 10, 13), R('f_round', 4, 12, { v: 2 })] : [])] },
  treehouse: { name: 'Great Treehouse', wall: 'log', floor: 'round', h: [12, 13, 14], items: (l) => [R('r_look', 4, 0), R('hammock', 0, 5), R('f_beanbag', 8, 6, { v: 2 }), R('f_round', 4, 7, { v: 2 }), R('f_ivy', 0, 3), R('f_ivy', 10, 3), R('r_nest', 8, 3), ...(l > 1 ? [R('f_easel', 1, 9, { v: 1 }), R('f_basket', 9, 9)] : []), ...(l > 2 ? [R('f_glow', 0, 0), R('f_glow', 8, 0), R('f_shelf', 8, 11)] : [])] },
  windmill: { name: 'Windmill', wall: 'stonewall', floor: 'boards', h: [12, 13, 14], items: (l) => [R('r_gears', 4, 0), R('r_mill', 4, 5), R('r_sacks', 0, 3), R('r_sacks', 9, 3), R('barrel', 0, 7), R('f_lamp', 10, 6, { v: 0 }), ...(l > 1 ? [R('f_stove', 1, 9), R('f_tea', 8, 9), R('f_chair', 9, 9, { r: 1 })] : []), ...(l > 2 ? [R('r_sacks', 7, 11), R('f_window', 1, 0), R('f_window', 8, 0)] : [])] },
};
// Pieces that only appear inside buildings and what tapping them does.
export const FIXED = {
  r_books: { name: 'Your books', fp: [2, 1], act: 'books' }, r_ledger: { name: 'Study record', fp: [1, 1], act: 'ledger' }, r_bed: { name: 'Planter', fp: [2, 1], act: 'grow' }, r_vines: { name: 'Vines', fp: [5, 1], wall: true }, r_bench: { name: 'Potting bench', fp: [2, 1], act: 'pots' }, r_tools: { name: 'Tools', fp: [4, 2], wall: true }, r_work: { name: 'Workbench', fp: [3, 1], act: 'craft' }, r_plans: { name: 'Building plans', fp: [2, 1], act: 'plans' }, r_logs: { name: 'Timber', fp: [3, 1], act: 'logs' }, r_saw: { name: 'Saw bench', fp: [2, 1], act: 'saw' },
  r_scope: { name: 'Great telescope', fp: [3, 2], act: 'sky', light: 30 }, r_counter: { name: 'Counter', fp: [3, 1], act: 'counter' }, r_cushion: { name: 'Cushion', fp: [1, 1], act: 'cushion' }, r_stall: { name: 'Stall', fp: [3, 1], act: 'stall' }, r_maptable: { name: 'Map table', fp: [3, 2], act: 'map' }, r_look: { name: 'Lookout', fp: [3, 3], wall: true, act: 'lookout', light: 0 }, r_nest: { name: 'Nest boxes', fp: [2, 1], act: 'nest', anim: 4 }, r_gears: { name: 'Gears', fp: [3, 3], wall: true, anim: 8, act: 'gears' }, r_mill: { name: 'Millstone', fp: [3, 2], anim: 4, act: 'mill' }, r_sacks: { name: 'Flour', fp: [2, 1], act: 'sacks' },
  chest: { name: 'Old chest', fp: [2, 1], act: 'chest' }, cavelight: { name: 'Glowcaps', fp: [1, 1], light: 34, walk: true }, stoneseat: { name: 'Viewpoint', fp: [2, 1], act: 'vista' },
};
for (const k in FIXED) FIXED[k] = { cat: 'fixed', cost: [0, 0], fixed: true, ...FIXED[k] };
export const anyItem = (t) => DECOR_ITEMS[t] || FURN[t] || FIXED[t];
export const roomLevel = (s, id) => Math.max(1, levelOf(s, id));

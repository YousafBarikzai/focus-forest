// All game data and pure rules for Woodland Kingdom. Nothing here touches storage or the DOM,
// and nothing here can reduce Leaves: they are always counted from the session log.
import { dayKey, startOfDay } from './util.js';

const sumLeaves = (s) => s.sessions.reduce((t, x) => t + (x.leaves || 0), 0);
export const MAP_W = 46, MAP_H = 48;

// ---------------------------------------------------------------- buildings
// cost: [acorns, timber] per level. Study earns about 80 acorns and 5 timber per 25-minute session.
export const BUILDINGS = {
  cottage: { name: "Pip's Cottage", blurb: 'Home sweet home. Pip keeps a very full wardrobe upstairs.', cost: [[0, 0], [70, 5], [220, 18]], req: [[], [], [{ leaves: 120 }]], perk: ['+10 Acorns on your first session each day', '+20 Acorns on your first session each day', '+30 Acorns on your first session each day'], act: 'wardrobe' },
  library: { name: 'Study Library', blurb: 'Tall windows, quiet corners and a clock that is never in a hurry.', cost: [[60, 4], [160, 12], [420, 34]], req: [[{ sessions: 1 }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }, { leaves: 300 }]], perk: ['+5% Acorns from sessions of 25 minutes or more', '+10% Acorns from sessions of 25 minutes or more', '+15% Acorns from sessions of 25 minutes or more'], act: 'study' },
  greenhouse: { name: 'Greenhouse', blurb: 'Warm, bright and full of patient little seeds.', cost: [[90, 7], [200, 15], [450, 36]], req: [[{ leaves: 50 }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }]], perk: ['New plants can be discovered after sessions', 'Water plants can be discovered', 'Glowing plants can be discovered'], act: 'garden' },
  workshop: { name: 'Workshop', blurb: 'Smells of sawdust and good ideas. Better tools mean better buildings.', cost: [[90, 7], [210, 16], [460, 38]], req: [[{ sessions: 3 }], [{ leaves: 150 }], [{ leaves: 350 }]], perk: ['Unlocks level 2 buildings. +1 Timber per session', 'Unlocks level 3 buildings. +2 Timber per session', '+3 Timber per session'], act: 'build' },
  market: { name: 'Marketplace', blurb: 'Fair swaps and friendly gossip under striped awnings.', cost: [[90, 8], [190, 15], [400, 32]], req: [[{ leaves: 100 }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }]], perk: ['Swap 12 Acorns for 1 Timber, any time', 'Swap 11 Acorns for 1 Timber', 'Swap 10 Acorns for 1 Timber'], act: 'market' },
  teahouse: { name: 'Teapot Tea House', blurb: 'Yes, it is a giant teapot. Breaks taste better here.', cost: [[120, 10], [230, 18], [480, 38]], req: [[{ leaves: 130 }, { bld: ['cottage', 2] }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }]], perk: ['+6 Acorns for every finished break', '+10 Acorns for every finished break', '+14 Acorns for every finished break'], act: 'relax' },
  lodge: { name: "Explorer's Lodge", blurb: 'Maps on every wall. The door is always open to somewhere new.', cost: [[130, 12], [260, 22], [520, 42]], req: [[{ leaves: 90 }, { bld: ['workshop', 1] }], [{ regions: 1 }], [{ regions: 3 }]], perk: ['Expeditions to Autumn Hollow and Bamboo Grove', 'Expeditions to Snowfall Village and Starlight Valley', 'Expedition to Crystal Caverns'], act: 'map' },
  treehouse: { name: 'Great Treehouse', blurb: 'The best view in the woodland, if you do not mind the ladder.', cost: [[170, 16], [290, 24], [540, 44]], req: [[{ leaves: 180 }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }]], perk: ['Woodland birds visit the village', 'Red squirrels visit the village', 'Owlets visit the village'], act: 'relax' },
  windmill: { name: 'Windmill', blurb: 'Turns the breeze into flour, and good days into better ones.', cost: [[180, 18], [300, 26], [560, 46]], req: [[{ leaves: 240 }], [{ bld: ['workshop', 1] }], [{ bld: ['workshop', 2] }]], perk: ['+15 Acorns when you reach your daily goal', '+25 Acorns when you reach your daily goal', '+40 Acorns when you reach your daily goal'], act: 'relax' },
  observatory: { name: 'Observatory', blurb: 'For questions that are larger than the woodland.', cost: [[240, 22], [380, 34], [620, 52]], req: [[{ leaves: 320 }, { bld: ['library', 2] }], [{ bld: ['workshop', 2] }], [{ bld: ['workshop', 2] }, { leaves: 600 }]], perk: ['Rare treasures can be discovered after sessions', 'More rare treasures can be discovered', 'The rarest treasures can be discovered'], act: 'stars' },
};

// ---------------------------------------------------------------- placeables
// fp: footprint in tiles, walk: Pip can walk over it, act: what Pip does there, light: night glow radius
const d = (name, cat, a, t, o = {}) => ({ name, cat, cost: [a, t], fp: [1, 1], ...o });
export const DECOR_ITEMS = {
  // paths are painted by dragging
  dirt: d('Dirt Path', 'paths', 1, 0, { paint: 'path' }), cobble: d('Cobble Path', 'paths', 2, 0, { paint: 'path', req: [{ leaves: 10 }] }), plank: d('Plank Path', 'paths', 2, 0, { paint: 'path', req: [{ leaves: 40 }] }), stepping: d('Stepping Stones', 'paths', 2, 0, { paint: 'path', req: [{ leaves: 60 }] }), brick: d('Brick Path', 'paths', 3, 0, { paint: 'path', req: [{ leaves: 120 }] }), bridge: d('Wooden Bridge', 'paths', 6, 0, { paint: 'path', water: true, req: [{ quest: 'bridge' }] }),
  wood: d('Wooden Fence', 'fences', 2, 0, { paint: 'fence' }), picket: d('Picket Fence', 'fences', 3, 0, { paint: 'fence', req: [{ leaves: 30 }] }), hedge: d('Garden Hedge', 'fences', 4, 0, { paint: 'fence', req: [{ leaves: 80 }] }), stonewall: d('Stone Wall', 'fences', 4, 0, { paint: 'fence', req: [{ leaves: 150 }] }), gate: d('Flower Arch', 'fences', 14, 1, { walk: true }),
  daisies: d('Daisy Bed', 'garden', 8, 0, { act: 'garden' }), tulips: d('Tulip Bed', 'garden', 10, 0, { act: 'garden' }), poppies: d('Poppy Bed', 'garden', 10, 0, { act: 'garden', req: [{ leaves: 20 }] }), carrots: d('Carrot Patch', 'garden', 12, 0, { act: 'garden', req: [{ leaves: 25 }] }), lavenders: d('Lavender Bed', 'garden', 12, 0, { act: 'garden', req: [{ leaves: 50 }] }), sunflowers: d('Sunflower Bed', 'garden', 14, 0, { act: 'garden', req: [{ leaves: 75 }] }), herbs: d('Herb Pots', 'garden', 14, 0, { act: 'garden', req: [{ bld: ['greenhouse', 1] }] }), bluebells: d('Bluebell Bed', 'garden', 14, 0, { act: 'garden', req: [{ leaves: 100 }] }), pumpkins: d('Pumpkin Patch', 'garden', 16, 0, { act: 'garden', req: [{ leaves: 140 }] }), foxgloves: d('Foxglove Bed', 'garden', 18, 0, { act: 'garden', req: [{ bld: ['greenhouse', 2] }] }),
  t_oak: d('Oak Tree', 'nature', 12, 0), t_birch: d('Silver Birch', 'nature', 12, 0), bush: d('Leafy Bush', 'nature', 6, 0), rock: d('Boulder', 'nature', 5, 0), berrybush: d('Berry Bush', 'nature', 9, 0, { req: [{ leaves: 15 }] }), t_pine: d('Pine Tree', 'nature', 12, 0, { req: [{ leaves: 25 }] }), stump: d('Mossy Stump', 'nature', 8, 0, { act: 'relax', req: [{ leaves: 30 }] }), log: d('Fallen Log', 'nature', 10, 0, { fp: [2, 1], act: 'relax', req: [{ leaves: 45 }] }), mushrooms: d('Toadstool Ring', 'nature', 10, 0, { walk: true, req: [{ leaves: 55 }] }), t_apple: d('Apple Tree', 'nature', 18, 1, { req: [{ leaves: 70 }] }), t_willow: d('Weeping Willow', 'nature', 22, 1, { req: [{ leaves: 110 }] }), t_cherry: d('Blossom Tree', 'nature', 24, 1, { req: [{ leaves: 160 }] }), minipond: d('Lily Pool', 'nature', 40, 3, { fp: [2, 2], act: 'fish', anim: 2, req: [{ leaves: 125 }] }), t_maple: d('Ember Maple', 'nature', 24, 1, { req: [{ region: 'autumn' }] }), t_bamboo: d('Bamboo Stand', 'nature', 20, 1, { req: [{ region: 'bamboo' }] }), t_snowpine: d('Snow Pine', 'nature', 22, 1, { req: [{ region: 'snow' }] }), t_star: d('Starlight Tree', 'nature', 34, 2, { light: 26, req: [{ region: 'star' }] }), crystals: d('Crystal Cluster', 'nature', 36, 2, { light: 28, req: [{ region: 'crystal' }] }),
  signpost: d('Signpost', 'decor', 8, 1), barrel: d('Barrel', 'decor', 8, 1), mailbox: d('Mailbox', 'decor', 10, 1), campfire: d('Campfire', 'decor', 18, 2, { act: 'relax', anim: 4, light: 40, smoke: true }), crates: d('Crates', 'decor', 12, 1, { req: [{ bld: ['workshop', 1] }] }), picnic: d('Picnic Blanket', 'decor', 18, 0, { fp: [2, 1], walk: true, act: 'relax', req: [{ leaves: 35 }] }), studydesk: d('Outdoor Desk', 'decor', 26, 3, { fp: [2, 1], act: 'study', req: [{ bld: ['library', 1] }] }), bookcart: d('Book Cart', 'decor', 24, 2, { fp: [2, 1], act: 'study', req: [{ bld: ['library', 1] }] }), wheelbarrow: d('Flower Barrow', 'decor', 20, 2, { fp: [2, 1], act: 'garden', req: [{ bld: ['greenhouse', 1] }] }), well: d('Wishing Well', 'decor', 40, 4, { fp: [2, 1], req: [{ leaves: 65 }] }), beehive: d('Beehive', 'decor', 26, 2, { anim: 2, req: [{ leaves: 85 }] }), scarecrow: d('Scarecrow', 'decor', 24, 2, { req: [{ leaves: 95 }] }), swing: d('Garden Swing', 'decor', 32, 3, { fp: [2, 1], act: 'relax', anim: 4, req: [{ leaves: 115 }] }), banner: d('Leaf Banner', 'decor', 18, 1, { anim: 2, req: [{ leaves: 60 }] }), weathervane: d('Weathervane', 'decor', 22, 2, { anim: 2, req: [{ bld: ['workshop', 2] }] }), fountain: d('Fountain', 'decor', 90, 8, { fp: [2, 2], anim: 2, req: [{ leaves: 220 }] }), statue: d('Statue of Pip', 'decor', 120, 10, { fp: [2, 1], req: [{ leaves: 480 }] }),
  // the original decorations. The first copy of each is always free.
  lantern: d('Moss Lantern', 'decor', 16, 1, { light: 34, gift: 1 }), bench: d('Reading Bench', 'decor', 22, 2, { fp: [2, 1], act: 'study', gift: 1 }), birdbath: d('Songbird Bath', 'decor', 24, 1, { anim: 2, gift: 1 }), hammock: d('Rest Hammock', 'decor', 30, 2, { fp: [3, 1], act: 'sleep', gift: 1 }), chimes: d('Bamboo Chimes', 'decor', 20, 1, { anim: 2, gift: 1 }), lights: d('Fairy Lights', 'decor', 26, 2, { fp: [3, 1], walk: true, light: 42, gift: 1 }), telescope: d('Star Telescope', 'decor', 40, 3, { act: 'stars', gift: 1 }), jar: d('Firefly Jar', 'decor', 18, 0, { anim: 2, light: 24, gift: 1 }), goldlantern: d('Golden Lantern', 'decor', 40, 2, { light: 44, gift: 1 }),
  // treasures brought home from expeditions
  pumpkinlamp: d('Pumpkin Lantern', 'decor', 22, 1, { light: 28, find: 'autumn' }), bamboospout: d('Bamboo Fountain', 'decor', 30, 2, { anim: 2, find: 'bamboo' }), snowpip: d('Snow Pip', 'decor', 26, 0, { find: 'snow' }), starlamp: d('Fallen Star Lamp', 'decor', 44, 3, { anim: 2, light: 40, find: 'star' }),
};
export const CATS = [['build', 'Buildings'], ['paths', 'Paths'], ['fences', 'Fences'], ['garden', 'Gardens'], ['nature', 'Nature'], ['decor', 'Decor']];

// ---------------------------------------------------------------- wardrobe
const g = (id, slot, name, desc, req) => ({ id, slot, name, desc, req });
// The first five keep their original ids and rules, so nothing already unlocked is lost.
export const NEW_GEAR = [
  g('acorncap', 'head', 'Acorn Cap', 'It fell from the tallest oak and fits perfectly.', [{ sessions: 2 }]), g('straw', 'head', 'Straw Hat', 'Shade for long afternoons in the garden.', [{ bld: ['greenhouse', 1] }]), g('beret', 'head', 'Painter Beret', 'For days when ideas arrive in colour.', [{ subjects: 3 }]), g('mushroomcap', 'head', 'Toadstool Cap', 'Not poisonous. Pip checked twice.', [{ plants: 5 }]), g('leafhat', 'head', 'Hedge Hat', 'Excellent for hiding in shrubs.', [{ placed: 25 }]), g('wreath', 'head', 'Meadow Wreath', 'Woven from seven kinds of flower.', [{ plants: 8 }]), g('pumpkin', 'head', 'Pumpkin Top', 'Found in the heart of Autumn Hollow.', [{ find: 'pumpkin' }]), g('bobble', 'head', 'Bobble Hat', 'Knitted by somebody very patient in Snowfall Village.', [{ find: 'bobble' }]), g('wizard', 'head', 'Wizard Hat', 'Slightly too big, exactly right.', [{ bld: ['observatory', 1] }]), g('miner', 'head', 'Caver Helmet', 'The lamp still works.', [{ find: 'miner' }]), g('circlet', 'head', 'Star Circlet', 'A small star agreed to be worn.', [{ find: 'circlet' }]),
  g('shades', 'face', 'Shade Specs', 'For looking calm before exams.', [{ minutes: 300 }]), g('goggles', 'face', 'Workshop Goggles', 'Bramble insists on safety.', [{ bld: ['workshop', 2] }]), g('monocle', 'face', 'Curious Monocle', 'For reading the small print.', [{ bld: ['library', 2] }]), g('starry', 'face', 'Stargazer Frames', 'Everything looks a little further away.', [{ treasures: 4 }]),
  g('bowtie', 'neck', 'Bow Tie', 'Smart, but still ready for mud.', [{ villagers: 1 }]), g('bell', 'neck', 'Little Bell', 'Everybody knows when Pip is coming.', [{ quests: 2 }]), g('lei', 'neck', 'Flower Garland', 'A thank-you from the village.', [{ villagers: 4 }]), g('maplescarf', 'neck', 'Maple Scarf', 'The exact colours of October.', [{ region: 'autumn' }]), g('frostscarf', 'neck', 'Frost Scarf', 'Surprisingly warm.', [{ region: 'snow' }]), g('ribbon', 'neck', 'Twilight Ribbon', 'It never quite stops shimmering.', [{ region: 'star' }]),
  g('jumper', 'body', 'Autumn Jumper', 'Stripes, warmth and generous sleeves.', [{ leaves: 60 }]), g('dungarees', 'body', 'Garden Dungarees', 'One pocket for seeds, one for snacks.', [{ gardens: 5 }]), g('mossvest', 'body', 'Moss Waistcoat', 'Respectable woodland wear.', [{ quests: 1 }]), g('raincoat', 'body', 'Puddle Raincoat', 'Puddles are not a problem. Puddles are the point.', [{ breaks: 5 }]), g('explorer', 'body', 'Explorer Jacket', 'Eleven pockets, all of them full.', [{ bld: ['lodge', 1] }]), g('tearobe', 'body', 'Tea House Robe', 'For pouring slowly.', [{ bld: ['teahouse', 1] }]), g('gown', 'body', 'Scholar Gown', 'Earned one page at a time.', [{ minutes: 1000 }]), g('wizardrobe', 'body', 'Wizard Robe', 'Comes with a very small amount of magic.', [{ bld: ['observatory', 2] }]), g('parka', 'body', 'Snow Parka', 'Made for somewhere colder.', [{ region: 'snow' }]), g('startunic', 'body', 'Midnight Tunic', 'The stitching follows real constellations.', [{ find: 'startunic' }]),
  g('backpack', 'back', 'Trail Backpack', 'Packed for any adventure.', [{ quest: 'bridge' }]), g('leafcape', 'back', 'Leaf Cape', 'Rustles in a dignified way.', [{ leaves: 100 }]), g('quiver', 'back', 'Scroll Case', 'Notes from every subject.', [{ subjects: 4 }]), g('cloak', 'back', 'Wanderer Cloak', 'It has been further than most maps.', [{ regions: 2 }]), g('lanternpack', 'back', 'Lantern Pack', 'Light for the way home.', [{ find: 'lanternpack' }]), g('wings', 'back', 'Butterfly Wings', 'Purely decorative. Pip has tried.', [{ wildlife: 8 }]),
];
export const SLOTS = [['head', 'Hats'], ['body', 'Outfits'], ['neck', 'Neck'], ['face', 'Glasses'], ['back', 'Back']];

// ---------------------------------------------------------------- places beyond the woodland
export const REGIONS = {
  autumn: { name: 'Autumn Hollow', minutes: 60, lodge: 1, order: 0, blurb: 'Where the leaves are always turning and never quite finish.', col: '#e57d4b', villager: 'maple' },
  bamboo: { name: 'Bamboo Grove', minutes: 90, lodge: 1, order: 1, blurb: 'Tall, green and full of small wooden sounds.', col: '#5aa157', villager: 'bao' },
  snow: { name: 'Snowfall Village', minutes: 120, lodge: 2, order: 2, blurb: 'A quiet place under a soft and steady snow.', col: '#a7dfe5', villager: 'nimbus' },
  star: { name: 'Starlight Valley', minutes: 150, lodge: 2, order: 3, blurb: 'The sky came down one night and decided to stay.', col: '#7b5497', villager: 'vesper' },
  crystal: { name: 'Crystal Caverns', minutes: 180, lodge: 3, order: 4, blurb: 'Deep, bright and humming very gently.', col: '#68b5d3', villager: 'glim' },
};
// Hidden finds in each place: one of each sparkle spot, collected by walking Pip to it.
export const FINDS = {
  autumn: [{ id: 'emberfern', kind: 'plant' }, { id: 'foxcub', kind: 'wild' }, { id: 'pumpkinlamp', kind: 'decor' }, { id: 'pumpkin', kind: 'gear' }, { id: 'amber', kind: 'treasure' }],
  bamboo: [{ id: 'koi', kind: 'wild' }, { id: 'panda', kind: 'wild' }, { id: 'bamboospout', kind: 'decor' }, { id: 'lanternpack', kind: 'gear' }, { id: 'jade', kind: 'treasure' }],
  snow: [{ id: 'snowdrop', kind: 'plant' }, { id: 'frostlily', kind: 'plant' }, { id: 'snowbird', kind: 'wild' }, { id: 'snowpip', kind: 'decor' }, { id: 'bobble', kind: 'gear' }],
  star: [{ id: 'starbloom', kind: 'plant' }, { id: 'moonmoth', kind: 'wild' }, { id: 'starlamp', kind: 'decor' }, { id: 'startunic', kind: 'gear' }, { id: 'circlet', kind: 'gear' }],
  crystal: [{ id: 'cavebell', kind: 'plant' }, { id: 'gemsnail', kind: 'wild' }, { id: 'geode', kind: 'treasure' }, { id: 'miner', kind: 'gear' }, { id: 'oldcrown', kind: 'treasure' }],
};

// ---------------------------------------------------------------- collections
export const PLANT_INFO = { daisy: ['Meadow Daisy', 'Opens with the sun.'], clover: ['Lucky Clover', 'Four leaves, one wish.'], bluebell: ['Woodland Bluebell', 'Rings when nobody listens.'], fern: ['Curling Fern', 'Unrolls one thought at a time.'], tulip: ['Garden Tulip', 'Stands up very straight.'], poppy: ['Field Poppy', 'Bright, brief and brave.'], mushroom: ['Red Toadstool', 'Look, but do not lick.'], sunflower: ['Sunflower', 'Always facing the bright side.'], lavender: ['Lavender', 'Smells like a deep breath.', { bld: ['greenhouse', 1] }], foxglove: ['Foxglove', 'Foxes deny owning any gloves.', { bld: ['greenhouse', 1] }], waterlily: ['Water Lily', 'Floats through exams.', { bld: ['greenhouse', 2] }], glowcap: ['Glowcap', 'A night light that grows.', { bld: ['greenhouse', 3] }], emberfern: ['Ember Fern', 'Warm to the touch.', { region: 'autumn' }], snowdrop: ['Snowdrop', 'First to be brave.', { region: 'snow' }], frostlily: ['Frost Lily', 'Never melts.', { region: 'snow' }], starbloom: ['Starbloom', 'Flowers at midnight.', { region: 'star' }], cavebell: ['Cave Bell', 'Echoes softly.', { region: 'crystal' }] };
export const WILD_INFO = { butterfly: ['Pink Flutter', 'Never in a straight line.'], robin: ['Garden Robin', 'Sings at the worst moments.'], bunny: ['Meadow Bunny', 'Professional nibbler.'], hedgelet: ['Hedgelet', 'Shy, spiky and sweet.'], duck: ['Pond Duck', 'Has strong opinions on bread.'], frog: ['Lily Frog', 'Meditates loudly.'], dragonfly: ['Blue Dragonfly', 'Tiny, elegant helicopter.'], bluetit: ['Blue Tit', 'Travels in gossiping groups.', { bld: ['treehouse', 1] }], squirrelw: ['Red Squirrel', 'Forgets where the acorns are.', { bld: ['treehouse', 2] }], owlet: ['Owlet', 'Awake far too late.', { bld: ['treehouse', 3] }], foxcub: ['Fox Cub', 'Pounces on leaves.', { region: 'autumn' }], koi: ['Koi', 'Slow, golden and wise.', { region: 'bamboo' }], panda: ['Tiny Panda', 'A distant cousin, Pip insists.', { region: 'bamboo' }], snowbird: ['Snowbird', 'A snowball with wings.', { region: 'snow' }], moonmoth: ['Moon Moth', 'Follows quiet lights.', { region: 'star' }], gemsnail: ['Gem Snail', 'Rich, and in no hurry.', { region: 'crystal' }] };
export const TREASURE_INFO = { goldacorn: ['Golden Acorn', 'Far too pretty to plant.', { sessions: 5 }], feather: ['Story Feather', 'Writes a little by itself.', { sessions: 15 }], compass: ['Old Compass', 'Points to where you should be.', { bld: ['observatory', 1] }], musicbox: ['Music Box', 'Plays the song of the stream.', { bld: ['observatory', 1] }], moonshard: ['Moon Shard', 'Still a bit cold.', { bld: ['observatory', 2] }], starmap: ['Star Map', 'Somebody has drawn Pip on it.', { bld: ['observatory', 3] }], amber: ['Amber Beetle', 'A very old nap.', { region: 'autumn' }], jade: ['Jade Leaf', 'Carved in a single afternoon.', { region: 'bamboo' }], geode: ['Singing Geode', 'Hums in the key of blue.', { region: 'crystal' }], oldcrown: ['Forgotten Crown', 'It fits nobody and everybody.', { region: 'crystal' }] };

// ---------------------------------------------------------------- villagers
// quest kinds: sessions, minutes, long (one sitting), days, place (category), breaks, subject minutes
export const VILLAGERS = {
  quill: { name: 'Quill', kind: 'Hedgehog', role: 'Librarian', home: 'library', trait: 'Shy, precise, secretly funny', lines: ['Oh! Hello. I was just alphabetising the bookmarks.', 'A short chapter still counts as reading.', 'If a page feels hard, it is usually about to get interesting.', 'I shelved a book about hugs under "Reference". It felt right.'], quests: [{ t: 'A Quiet Chapter', d: 'Complete one session of 25 minutes or more.', k: 'long', n: 25, r: [30, 3] }, { t: 'Three Good Books', d: 'Finish 3 focus sessions.', k: 'sessions', n: 3, r: [50, 4] }] },
  bramble: { name: 'Bramble', kind: 'Badger', role: 'Builder', home: 'workshop', trait: 'Gruff voice, soft heart', lines: ['Measure twice. Nap once. Then measure again.', 'You bring the focus, I bring the hammer.', 'That fence is straight. Do not let the ground tell you otherwise.', 'Good foundations take time. Same with studying, I reckon.'], quests: [{ t: 'Solid Foundations', d: 'Study for 60 minutes in total.', k: 'minutes', n: 60, r: [40, 8] }, { t: 'Mark the Way', d: 'Lay 10 path tiles.', k: 'place', c: 'paths', n: 10, r: [30, 4] }] },
  clover: { name: 'Clover', kind: 'Rabbit', role: 'Gardener', home: 'greenhouse', trait: 'Cheerful, talks to seedlings', lines: ['Shhh, the tomatoes are concentrating.', 'You water a plant a little every day. Brains are the same!', 'I named all the carrots. That may have been a mistake.', 'Rest days are when roots grow.'], quests: [{ t: 'A Splash of Colour', d: 'Place 3 garden beds.', k: 'place', c: 'garden', n: 3, r: [40, 3] }, { t: 'Little and Often', d: 'Study on 2 different days.', k: 'days', n: 2, r: [50, 4] }] },
  juniper: { name: 'Juniper', kind: 'Otter', role: 'Tea Keeper', home: 'teahouse', trait: 'Calm, floats through life', lines: ['Kettle is on. There is always time for a proper break.', 'Drink some water. Tea counts. Mostly.', 'You looked busy, so I saved you the good cushion.', 'Nobody ever remembered more by being tired.'], quests: [{ t: 'Steep and Rest', d: 'Finish 2 breaks.', k: 'breaks', n: 2, r: [35, 3] }, { t: 'A Balanced Brew', d: 'Finish 4 focus sessions.', k: 'sessions', n: 4, r: [60, 5] }] },
  pocket: { name: 'Pocket', kind: 'Squirrel', role: 'Shopkeeper', home: 'market', trait: 'Fast talker, honest scales', lines: ['Fresh acorns! Well. Acorns!', 'I never forget where I put things. Has anybody seen my hat?', 'Fair swap, firm pawshake. That is the whole business plan.', 'Every minute you study is worth two acorns. Cannot argue with that rate.'], quests: [{ t: 'Stocking Up', d: 'Study for 75 minutes in total.', k: 'minutes', n: 75, r: [60, 5] }, { t: 'Dress the Street', d: 'Place 4 decorations.', k: 'place', c: 'decor', n: 4, r: [50, 4] }] },
  tamsin: { name: 'Tamsin', kind: 'Fox', role: 'Pathfinder', home: 'lodge', trait: 'Bold, restless, kind', lines: ['There is a hill beyond that hill. I have checked.', 'Pack light. Bring snacks. Take notes.', 'Getting lost is just exploring without the paperwork.', 'Every expedition starts with sitting down and focusing. Odd, but true.'], quests: [{ t: 'Trail Fit', d: 'Study for 90 minutes in total.', k: 'minutes', n: 90, r: [70, 6] }, { t: 'The Long Walk', d: 'Complete one session of 45 minutes or more.', k: 'long', n: 45, r: [60, 6] }] },
  orla: { name: 'Orla', kind: 'Owl', role: 'Astronomer', home: 'observatory', trait: 'Wise, easily distracted by the moon', lines: ['Look up. No, further.', 'The stars were also once a very messy cloud. Take heart.', 'I keep excellent hours. They are simply different hours.', 'A question is a telescope pointed inwards.'], quests: [{ t: 'Constellation', d: 'Study on 3 different days.', k: 'days', n: 3, r: [80, 7] }, { t: 'Deep Focus', d: 'Study for 120 minutes in total.', k: 'minutes', n: 120, r: [90, 8] }] },
  maple: { name: 'Maple', kind: 'Deer', role: 'Leaf Keeper', region: 'autumn', trait: 'Gentle, a little poetic', lines: ['Every leaf here fell on purpose.', 'You can let some things go and still be full.', 'Listen. That crunch is the sound of a good year.'], quests: [{ t: 'Turning Leaves', d: 'Finish 3 focus sessions.', k: 'sessions', n: 3, r: [60, 5] }] },
  bao: { name: 'Bao', kind: 'Tanuki', role: 'Grove Drummer', region: 'bamboo', trait: 'Playful, always tapping', lines: ['Tok. Tok-tok. Do you hear it? The grove is in a good mood.', 'Bend a little. Never break. That is all the bamboo ever told me.', 'I once studied for an hour by accident. It was lovely.'], quests: [{ t: 'Find the Rhythm', d: 'Study on 2 different days.', k: 'days', n: 2, r: [60, 5] }] },
  nimbus: { name: 'Nimbus', kind: 'Snow Hare', role: 'Snow Baker', region: 'snow', trait: 'Quiet, warm, smells of cinnamon', lines: ['Come in, come in. Well. We are outside. But come in anyway.', 'Slow dough makes the best bread.', 'Snow is only rain that took its time.'], quests: [{ t: 'Slow Dough', d: 'Complete one session of 30 minutes or more.', k: 'long', n: 30, r: [70, 6] }] },
  vesper: { name: 'Vesper', kind: 'Moth', role: 'Lamplighter', region: 'star', trait: 'Dreamy, drawn to bright ideas', lines: ['I light the stars that people forget.', 'You glow a little when you concentrate. Did you know?', 'The night is not empty. It is just listening.'], quests: [{ t: 'Light the Way', d: 'Study for 100 minutes in total.', k: 'minutes', n: 100, r: [90, 8] }] },
  glim: { name: 'Glim', kind: 'Bat', role: 'Crystal Tuner', region: 'crystal', trait: 'Energetic, echoes everything', lines: ['Hello! Hello! Sorry. Echo.', 'Each crystal has one note. Together they know a song.', 'Dark places are only waiting for somebody curious.'], quests: [{ t: 'Perfect Pitch', d: 'Finish 5 focus sessions.', k: 'sessions', n: 5, r: [100, 9] }] },
};

// ---------------------------------------------------------------- rules
export const TREES_HOME = ['oak', 'birch', 'pine'];
export function counts(s) { // everything the unlock rules can ask about
  const v = s.village || {}; const pl = v.placed || []; const fnd = v.found || {}; const has = (o) => Object.keys(o).filter((k) => fnd[k]).length;
  return { leaves: sumLeaves(s), sessions: s.sessions.length, minutes: s.sessions.reduce((t, x) => t + x.min, 0), subjects: new Set(s.sessions.map((x) => x.subject)).size, regions: Object.keys(v.regions || {}).length, villagers: Object.keys(v.met || {}).length, quests: (v.doneQuests || []).length, breaks: v.breaks || 0, placed: pl.filter((p) => !BUILDINGS[p.t]).length + Object.keys(v.path || {}).length + Object.keys(v.fence || {}).length, gardens: pl.filter((p) => DECOR_ITEMS[p.t]?.cat === 'garden').length, plants: has(PLANT_INFO), wildlife: has(WILD_INFO), treasures: has(TREASURE_INFO) };
}
export const levelOf = (s, id) => s.village?.placed?.find((p) => p.t === id)?.lv || 0;
export function met(r, s, c = counts(s)) {
  if (r.sessions === 1 && s.village?.practiced) return true;
  if (r.bld) return levelOf(s, r.bld[0]) >= r.bld[1]; if (r.region) return !!s.village?.regions?.[r.region]; if (r.quest) return !!s.village?.doneQuests?.includes(r.quest); if (r.find) return !!s.village?.found?.[r.find]; if (r.streak) return false;
  const k = Object.keys(r)[0]; return (c[k] || 0) >= r[k];
}
export const allMet = (req, s, c) => (req || []).every((r) => met(r, s, c));
export function reqText(r) {
  if (r.bld) return `${BUILDINGS[r.bld[0]].name} level ${r.bld[1]}`; if (r.region) return `Discover ${REGIONS[r.region].name}`; if (r.quest) return 'Finish "The First Bridge"'; if (r.find) return 'Hidden beyond the woodland'; const k = Object.keys(r)[0], n = r[k];
  return { leaves: `${n} lifetime Leaves`, sessions: `${n} focus session${n > 1 ? 's' : ''}`, minutes: `${n} minutes studied`, subjects: `Study ${n} different subjects`, regions: `Discover ${n} new place${n > 1 ? 's' : ''}`, villagers: `Meet ${n} villager${n > 1 ? 's' : ''}`, quests: `Finish ${n} quest${n > 1 ? 's' : ''}`, breaks: `Finish ${n} breaks`, placed: `Place ${n} things in your village`, gardens: `Plant ${n} garden beds`, plants: `Discover ${n} plants`, wildlife: `Discover ${n} animals`, treasures: `Discover ${n} treasures` }[k];
}
export const missing = (req, s) => { const c = counts(s); return (req || []).filter((r) => !met(r, s, c)); };

// ---------------------------------------------------------------- a brand new village
export function starterVillage() {
  return {
    v: 1, acorns: 0, timber: 0, nid: 20, placed: [
      { id: 1, t: 'cottage', x: 17, y: 13, lv: 1 }, { id: 2, t: 'signpost', x: 23, y: 18 }, { id: 3, t: 'campfire', x: 20, y: 21 }, { id: 4, t: 't_oak', x: 14, y: 14, v: 1 }, { id: 5, t: 't_birch', x: 25, y: 14, v: 0 }, { id: 6, t: 'bush', x: 22, y: 15, v: 0 }, { id: 7, t: 'daisies', x: 16, y: 16 }, { id: 8, t: 't_oak', x: 26, y: 23, v: 2 }, { id: 9, t: 'log', x: 17, y: 22 }, { id: 10, t: 'rock', x: 14, y: 21, v: 0 },
    ],
    path: { '19,16': 'dirt', '19,17': 'dirt', '19,18': 'dirt', '20,18': 'dirt', '20,19': 'dirt', '21,19': 'dirt', '22,19': 'dirt' }, fence: {}, bag: {}, met: {}, talk: {}, found: {}, regions: {}, expedition: null, quests: [], doneQuests: [], breaks: 0, blue: [], pip: { x: 20, y: 19 },
    opts: { season: 'auto', weather: 'auto', vol: { birds: 0.6, water: 0.5, wind: 0.4, rain: 0.6, night: 0.5 }, ambience: true, focusAmbience: false }, tut: 0, week: null, gift: false,
  };
}
// where already unlocked decorations are placed when an older save moves in
const HOMES = { lantern: [21, 17], bench: [23, 21], birdbath: [15, 18], hammock: [14, 24], chimes: [22, 13], lights: [19, 24], telescope: [25, 20], jar: [18, 19], goldlantern: [17, 17] };
export const RATE = { acorns: 2, timberEvery: 5 };
export function adoptVillage(s) { // turns an existing profile into a village without changing anything it already had
  if (s.village?.v) { const base = starterVillage(); s.village = { ...base, ...s.village, opts: { ...base.opts, ...(s.village.opts || {}), vol: { ...base.opts.vol, ...(s.village.opts?.vol || {}) } } }; return s; }
  const v = starterVillage(); const L = sumLeaves(s);
  if (L > 0) {
    v.acorns = L * RATE.acorns; v.timber = Math.floor(L / RATE.timberEvery); v.welcome = { leaves: L, acorns: v.acorns, timber: v.timber };
    for (const id of s.unlocked || []) if (HOMES[id]) { if ((s.hiddenDecor || []).includes(id)) v.bag[id] = 1; else v.placed.push({ id: v.nid++, t: id, x: HOMES[id][0], y: HOMES[id][1] }); }
  }
  s.village = v; return s;
}

// ---------------------------------------------------------------- what a session earns
export function sessionLoot(s, rec, { firstToday, goalHit }) {
  const lines = []; const base = rec.min * RATE.acorns; let acorns = base; lines.push([`${rec.min} focused minutes`, base]);
  if (rec.done && rec.min >= 5) { const b = Math.max(2, Math.round(base * 0.2)); acorns += b; lines.push(['Finished the session', b]); }
  if (firstToday) { const b = Math.max(1, levelOf(s, 'cottage')) * 10; acorns += b; lines.push(['First session today', b]); }
  const lib = levelOf(s, 'library'); if (lib && rec.min >= 25) { const b = Math.max(1, Math.round(base * 0.05 * lib)); acorns += b; lines.push(['Library bonus', b]); }
  const mill = levelOf(s, 'windmill'); if (mill && goalHit) { const b = [0, 15, 25, 40][mill]; acorns += b; lines.push(['Daily goal, windmill bonus', b]); }
  const timber = Math.floor(rec.min / RATE.timberEvery) + (rec.min >= 5 ? levelOf(s, 'workshop') : 0);
  return { acorns, timber, lines };
}

// Something new to discover after a session. Always new, always free, never a gamble.
export function nextDiscovery(s, seed = 0) {
  const pool = []; const c = counts(s); const f = s.village.found;
  for (const [kind, info] of [['plant', PLANT_INFO], ['wild', WILD_INFO], ['treasure', TREASURE_INFO]]) for (const id in info) { const r = info[id][2]; if (f[id] || (r && (r.region || !met(r, s, c)))) continue; pool.push({ kind, id }); }
  return pool.length ? pool[Math.abs(seed) % Math.min(pool.length, 4)] : null;
}

// ---------------------------------------------------------------- quests
export function questProgress(q, s) {
  if (q.k === 'place' || q.k === 'breaks') return Math.min(q.n, q.p || 0);
  const list = s.sessions.filter((x) => x.end >= q.start && (!q.subj || x.subject === q.subj)); let v = 0;
  if (q.k === 'sessions') v = list.filter((x) => x.min >= 5).length; else if (q.k === 'minutes') v = list.reduce((t, x) => t + x.min, 0); else if (q.k === 'long') v = list.reduce((m, x) => Math.max(m, x.min), 0); else if (q.k === 'days') v = new Set(list.map((x) => dayKey(x.start))).size;
  return Math.min(q.n, v);
}
export const questUnit = (q) => ({ sessions: 'sessions', minutes: 'min', long: 'min in one sitting', days: 'days', place: 'placed', breaks: 'breaks' }[q.k]);
export function weekStart(t = Date.now()) { const x = new Date(startOfDay(t)); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); }
export function ensureQuests(s, now = Date.now()) { // the standing quests are always there
  const v = s.village; const has = (id) => v.quests.some((q) => q.id === id) || v.doneQuests.includes(id);
  if (!has('bridge')) v.quests.push({ id: 'bridge', t: 'The First Bridge', d: 'Finish 3 focus sessions so Bramble can bridge the stream and open the far bank.', k: 'sessions', n: 3, start: 0, r: [30, 2], story: true });
  if (!v.quests.some((q) => q.id === 'weekly')) v.quests.push({ id: 'weekly', t: 'Weekly Wander', d: 'Reach your weekly goal to discover something new. If a week is busy, your progress simply carries on.', k: 'minutes', n: v.weeklyGoal || 120, start: now, r: [60, 5], weekly: true });
  return v.quests;
}
export function projectTarget(lv) { return lv === 1 ? 75 : 200; }

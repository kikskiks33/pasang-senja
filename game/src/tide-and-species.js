// Pasang Senja — the tide ledger data.
// Everything Sinta can catch, where it lives, and what the dock pays for it.
// Kept apart from drawing so the rules read like a fisherman's notebook.

export const SPOTS = [
  {
    id: 'roots', name: 'Mangrove Roots', key: 'A',
    blurb: 'Shady roots. Small, clever fish hide here.',
    depth: 'shallow', tint: '#1d5c50',
  },
  {
    id: 'channel', name: 'Lantern Channel', key: 'S',
    blurb: 'Deep channel by the lanterns. The good money swims here.',
    depth: 'deep', tint: '#14486e',
  },
  {
    id: 'tide', name: 'Open Tide', key: 'D',
    blurb: 'Open water. Big fish, strong runs, snapped lines.',
    depth: 'open', tint: '#0d3a63',
  },
];

// bait: which baits tempt it most. spot: where it is common.
// fight: how hard it runs (0 gentle .. 1 a proper argument).
export const SPECIES = [
  { id: 'mudskipper', name: 'Mudskipper', latin: 'the root-hopper', spot: 'roots',
    kg: [0.2, 0.7], shells: 6, fight: 0.15, bait: 'shrimp',
    body: '#9a7b4f', belly: '#d9c49a', fin: '#6e5636', shape: 'skipper',
    note: 'Hops between roots. More charm than dinner.' },
  { id: 'archer', name: 'Archerfish', latin: 'the sharpshooter', spot: 'roots',
    kg: [0.4, 1.1], shells: 11, fight: 0.3, bait: 'shrimp',
    body: '#c8ccd2', belly: '#f2f0e6', fin: '#3c4048', shape: 'archer',
    note: 'Spits at insects. Aimed at your bobber, probably.' },
  { id: 'snapper', name: 'Mangrove Snapper', latin: 'the red landlord', spot: 'roots',
    kg: [0.8, 2.4], shells: 18, fight: 0.5, bait: 'crab',
    body: '#b84a3a', belly: '#e8a58c', fin: '#7e2d22', shape: 'snapper',
    note: 'Owns these roots and charges rent in line.' },
  { id: 'threadfin', name: 'Threadfin', latin: 'the silver ribbon', spot: 'channel',
    kg: [0.6, 1.8], shells: 16, fight: 0.45, bait: 'lure',
    body: '#aebfd0', belly: '#eef3f6', fin: '#5d7d99', shape: 'threadfin',
    note: 'Tastes with its whiskers before it bites.' },
  { id: 'grouper', name: 'Lantern Grouper', latin: 'the dock grandfather', spot: 'channel',
    kg: [1.5, 4.2], shells: 30, fight: 0.65, bait: 'crab',
    body: '#7a5a3c', belly: '#c9a877', fin: '#4e3822', shape: 'grouper',
    note: 'Old, slow, and worth a week of lamp oil.' },
  { id: 'barramundi', name: 'Barramundi', latin: 'the silver jump', spot: 'channel',
    kg: [1.2, 3.6], shells: 34, fight: 0.8, bait: 'lure',
    body: '#93a8b8', belly: '#e6edf2', fin: '#4d6579', shape: 'barra',
    note: 'Jumps when hooked. Reel down, not up.' },
  { id: 'trevally', name: 'Golden Trevally', latin: 'the tide racer', spot: 'tide',
    kg: [1.0, 3.0], shells: 28, fight: 0.75, bait: 'lure',
    body: '#d9a83c', belly: '#f4dd9a', fin: '#8f6a1e', shape: 'trevally',
    note: 'Runs sideways like it owes the tide money.' },
  { id: 'queenfish', name: 'Queenfish', latin: 'her silver majesty', spot: 'tide',
    kg: [1.8, 5.0], shells: 46, fight: 0.9, bait: 'lure',
    body: '#b9c9d4', belly: '#f4f8fa', fin: '#6d8798', shape: 'queen',
    note: 'The catch the whole dock talks about.' },
  { id: 'catfish', name: 'Estuary Catfish', latin: 'the whiskered miser', spot: 'tide',
    kg: [1.4, 4.6], shells: 24, fight: 0.6, bait: 'crab',
    body: '#5d6b74', belly: '#b9c2c6', fin: '#39434a', shape: 'catfish',
    note: 'Never jumps. Just leans, and leans, and leans.' },
];

export const BAITS = [
  { id: 'shrimp', name: 'Shrimp', key: '1', blurb: 'Small fish love it. Fast bites.' },
  { id: 'crab', name: 'Mud Crab', key: '2', blurb: 'Slow bite, bigger mouths.' },
  { id: 'lure', name: 'Brass Lure', key: '3', blurb: 'Buy it once. Flashes for hunters.', price: 40 },
];

export const GEAR = [
  { id: 'rod', name: 'Bamboo Rod → Teak Rod', price: 55,
    blurb: 'Reels 35% faster, casts further.' },
  { id: 'line', name: 'Cotton Line → Silk Line', price: 45,
    blurb: 'Tension limit +45%. Fewer snaps.' },
  { id: 'lure', name: 'Brass Lure (bait 3)', price: 40,
    blurb: 'Unlocks lure fishing for hunters.' },
  { id: 'lantern', name: 'Second Lantern', price: 35,
    blurb: 'Fish bite sooner after dark falls.' },
];

// The evening in four moods. clock is minutes after 15:00.
export function tidePhase(clockMin) {
  if (clockMin < 70) return { name: 'Afternoon ebb', bite: 1.0, sky: 0 };
  if (clockMin < 150) return { name: 'Golden hour', bite: 1.35, sky: 1 };
  if (clockMin < 225) return { name: 'Sunset slack', bite: 1.6, sky: 2 };
  return { name: 'Lantern dark', bite: 1.15, sky: 3 };
}

export const DAY_MINUTES = 270; // 15:00 to 19:30
export const DAY_GOAL = 120;    // shells to keep the lantern lit all week

export function clockText(clockMin) {
  const total = 15 * 60 + Math.floor(clockMin);
  const h = Math.floor(total / 60), m = total % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// A tiny seeded rng so a screenshot seed always tells the same story,
// and so my headless tests can replay a whole evening.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Pick who is down there: spot first, bait second, tide third.
// A far cast reaches the deeper, better-paying water.
export function pickSpecies(rng, spotId, baitId, castPower, phase) {
  const weights = SPECIES.map((sp) => {
    let w = sp.spot === spotId ? 10 : 1.2;
    if (sp.bait === baitId) w *= 2.6;
    if (castPower > 0.72 && sp.kg[1] > 2.5) w *= 1.8;   // far water, big fish
    if (castPower < 0.35 && sp.kg[1] > 2.5) w *= 0.35; // short cast, small fry
    if (phase.sky >= 2 && sp.fight > 0.6) w *= 1.5;    // hunters wake at sunset
    return w;
  });
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(rng, species) {
  // Weight skews small; a trophy is a story, not a schedule.
  const t = Math.pow(rng(), 1.6);
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const shells = Math.max(2, Math.round(species.shells * (0.55 + kg / species.kg[1])));
  return { kg: Math.round(kg * 10) / 10, shells, trophy: t > 0.86 };
}

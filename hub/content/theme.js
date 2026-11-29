// Seasonal theme. Big Blue picks a new look every season; only the kangaroos stay.
// To re-theme: add a new entry and point `current` at it. Past seasons keep theirs
// for the Hall of Kangaroos.
export const seasons = {
  2026: {
    name: '2026',
    tagline: 'Home of the Kangaroo, Malukee and Good Wins. NE2K, NFIF and Only Kangaroos under one roof, with every trade, title and trash-talk receipt on record.',
    accent: '#C9A063', // New Era bronze
    accentSoft: '#EADBB8',
    glow: 'rgba(201,160,99,0.18)',
  },
};

export const current = seasons[2026];

export const leagues = {
  nfif: {
    slug: 'nfif',
    name: 'No Friends in Fantasy',
    short: 'NFIF',
    platform: 'Sleeper',
    format: 'Dynasty with IDP, 10 teams',
    sleeperId: '1312083874368458752',
    commissioner: 'Khader',
    status: 'live',
  },
  onlyKangaroos: {
    slug: 'only-kangaroos',
    name: 'Only Kangaroos',
    short: 'OK',
    platform: 'Yahoo',
    format: 'Guillotine, 18 teams',
    commissioner: 'Big Blue',
    status: 'soon',
  },
  ne2k: {
    slug: 'ne2k',
    name: 'NE2K',
    short: 'NE2K',
    platform: 'Yahoo',
    format: 'Redraft, the original',
    status: 'resting',
  },
};

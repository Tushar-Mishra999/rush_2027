// Central place for fest content. Update these as plans firm up.
const Y = '#F5D11B', B = '#4DB7FE', G = '#1ED760', C = '#F5F0E6', R = '#D11C4A';

export const site = {
  name: 'RUSH',
  volume: 'Vol. 12',
  theme: 'Comic Verse',
  college: 'IIM Ranchi',
  title: 'RUSH Vol. 12 · Comic Verse · IIM Ranchi',
  description: "RUSH Vol. 12: Comic Verse. IIM Ranchi's flagship annual fest.",
  tagline: "IIM Ranchi's flagship fest is back. Three days, fifteen events and a story you get to write yourself.",
  // Fest dates. The countdown runs to `start`, and shows "on now" until `end`.
  // Change all five together if the dates move. icsEnd is the day after the last day.
  dates: {
    label: '4-6 February 2027',
    start: '2027-02-04T00:00:00+05:30',
    end: '2027-02-07T00:00:00+05:30',
    icsStart: '20270204',
    icsEnd: '20270207',
  },
  // Paste the real addresses here. While a link is '#', tapping it shows a "coming soon" message.
  links: {
    register: '#',
    ambassador: '#',
  },
  contact: {
    email: 'rush@iimranchi.ac.in',
    phone: '+91 93526 30583',
    address: 'IIM Ranchi, Prabandhan Nagar, Nayasarai Road, Ranchi 835303, Jharkhand',
  },
  social: [
    { label: 'Instagram @rush_iimr', href: 'https://www.instagram.com/rush_iimr/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@IIMRanchi1' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/school/indian-institute-of-management-ranchi/' },
  ],
};

export const navLinks = [
  { href: '#origin', label: 'Origin' },
  { href: '#events', label: 'Events' },
  { href: '#archive', label: 'Archive' },
  { href: '#partners', label: 'Partners' },
  { href: '#qa', label: 'Q&A' },
  { href: '#cover', label: 'Your Cover' },
];

// Photo panels on the walls of the opening tunnel.
// `quad` is the panel outline as four x,y points in % of the wall; `box` is its bounding box.
const panel = (quad, rest) => {
  const pts = quad.split(' ').map((p) => p.split(',').map(Number));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { quad, box: [x, y, Math.max(...xs) - x, Math.max(...ys) - y], ...rest };
};
export const introWalls = {
  left: [
    panel('1,2 56,2 48,47 1,53', { photo: 'dj', tint: B }),
    panel('59,2 99,2 99,41 51,46.5', { photo: 'phone-lights', tint: R }),
    panel('1,56 40,51 47,98 1,98', { sticker: 'wow', tint: Y }),
    panel('43,50.6 99,44 99,98 50,98', { photo: 'futsal', tint: G }),
  ],
  right: [
    panel('1,2 42,2 50,45 1,40', { sticker: 'boom', tint: R }),
    panel('45,2 99,2 99,50 53,45.4', { photo: 'rock-singer', tint: Y }),
    panel('1,43 55,48.6 46,98 1,98', { photo: 'dance', tint: B }),
    panel('58,49 99,53 99,98 49,98', { photo: 'fashion', tint: R }),
  ],
  top: [
    panel('1,2 36,2 31,98 1,98', { photo: 'standup', tint: G }),
    panel('38,2 67,2 71,98 33,98', { sticker: 'hype', tint: B }),
    panel('69,2 99,2 99,98 73,98', { photo: 'singer-guitar', tint: Y }),
  ],
  floor: [
    panel('1,2 30,2 35,98 1,98', { photo: 'cricket', tint: Y }),
    panel('32,2 66,2 62,98 37,98', { photo: 'tt', tint: R }),
    panel('68,2 99,2 99,98 64,98', { photo: 'chess', tint: B }),
  ],
};

// Comic-wall panels in the Flashback section. Positions are % of the wall.
// `quad` is the panel outline as four x,y points (in % of the panel box).
export const wallPanels = [
  { box: [0.88, 1.56, 28.57, 37.61], quad: '0,0 100,0 90.53,95.87 0,100', photo: 'dj', alt: 'DJ at a past RUSH proshow' },
  { box: [27.62, 1.56, 26.71, 36.01], quad: '10.11,0 90.06,0 100,95.55 0,100', sticker: 'wow', bg: Y },
  { box: [52.56, 1.56, 22.87, 34.35], quad: '0,0 100,0 88.08,96.94 11.59,100', photo: 'phone-lights', alt: 'Crowd with phone lights' },
  { box: [73.59, 1.56, 25.53, 33.25], quad: '10.66,0 100,0 100,95.39 0,100', photo: 'standup', alt: 'Comedian on stage' },
  { box: [0.88, 39.6, 22.72, 29.03], quad: '0,3.86 82.3,0 100,100 0,95.31', photo: 'futsal', alt: 'Futsal match' },
  { box: [20.47, 38.05, 25.05, 31.67], quad: '0,4.75 100,0 84.31,100 16.11,96.76', photo: 'dance', alt: 'Dance team human pyramid with the flag' },
  { box: [42.48, 37.02, 23.08, 34.13], quad: '17.09,2.84 87.12,0 100,100 0,95.94', sticker: 'boom', bg: R },
  { box: [63.47, 35.77, 20.04, 36.24], quad: '0,3.32 100,0 80.97,100 14.88,97.81', photo: 'fashion', alt: 'Fashion show lineup' },
  { box: [80.58, 34.83, 18.55, 38.34], quad: '20.63,2.3 100,0 100,100 0,97.1', photo: 'tt', alt: 'Table tennis player' },
  { box: [0.88, 68.83, 12.61, 29.61], quad: '0,0 100,2.56 77.94,100 0,100', photo: 'chess', alt: 'Chess match' },
  { box: [11.59, 69.64, 27.75, 28.8], quad: '10.01,0 86.87,4.44 100,100 0,100', photo: 'rock-singer', alt: 'Singer performing' },
  { box: [36.61, 70.97, 17.8, 27.47], quad: '0,0 100,3.89 84.88,100 20.43,100', sticker: 'hype', bg: B },
  { box: [52.6, 72.1, 20.73, 26.35], quad: '12.95,0 82.64,3.29 100,100 0,100', photo: 'case-comp', alt: 'Case competition presentation' },
  { box: [70.64, 73.02, 16.83, 25.43], quad: '0,0 100,3.97 89.34,100 21.34,100', photo: 'singer-guitar', alt: 'Singer with guitar' },
  { box: [86.56, 74.08, 12.57, 24.37], quad: '14.24,0 100,2.65 100,100 0,100', sticker: 'whoosh', bg: G },
];

// Phrases on the second ticker tape.
export const tickerNotes = ['4-6 February 2027', 'Three days', 'Fifteen events', 'One verse', 'RUSH Vol. 12', 'IIM Ranchi', 'Proshow reveal soon'];

// "Choose your hero". Stats are out of 10 and just for fun; `events` should match names in `events` below.
export const heroes = [
  { name: 'The Strategist', photo: 'case-comp', sticker: 'wow', color: B, category: 'Academic', line: 'Three slides ahead of everyone else in the room.', stats: { Brains: 10, Nerve: 8, Sleep: 1 }, events: ['Quintessence (Case Comp)'] },
  { name: 'The Showstopper', photo: 'dance', sticker: 'hype', color: G, category: 'Cultural', line: 'The floor was fine until you got to it.', stats: { Rhythm: 10, Drama: 9, Sleep: 2 }, events: ['Syncsphere: Group Dance', 'Vogueverse: Fashion Show'] },
  { name: 'The Voice', photo: 'rock-singer', sticker: 'boom', color: R, category: 'Cultural', line: 'One mic, one spotlight and the whole crowd singing back.', stats: { Lungs: 10, Stage: 9, Sleep: 3 }, events: ['Pitchpulse: Solo Singing'] },
  { name: 'The Striker', photo: 'futsal-women', sticker: 'whoosh', color: Y, category: 'Sports', line: 'Small pitch. Quick feet. No brakes.', stats: { Speed: 10, Grit: 9, Sleep: 4 }, events: ['Futsal Men', 'Futsal Women', 'Throwball Men', 'Throwball Women'] },
  { name: 'The Ace', photo: 'tt', sticker: 'wow', color: B, category: 'Sports', line: 'You blinked. That was the point.', stats: { Reflex: 10, Focus: 9, Sleep: 5 }, events: ['TT Mixed', 'Volleyball Men', 'Volleyball Women', 'Chess Unisex'] },
  { name: 'The Big Hitter', photo: 'cricket', sticker: 'boom', color: G, category: 'Sports', line: 'If it lands inside the boundary, you meant it to.', stats: { Power: 10, Swagger: 9, Sleep: 6 }, events: ['Cricket Men', 'Basketball Men', 'Basketball Women'] },
];

// Options in the cover maker.
export const coverColors = [
  { value: B, label: 'Blue' }, { value: R, label: 'Red' }, { value: G, label: 'Green' }, { value: Y, label: 'Yellow' },
];
export const coverArt = [
  { src: 'masks', label: 'Theatre masks' }, { src: 'ball', label: 'Basketball' }, { src: 'champions', label: 'Champions burst' },
];

export const powerStats = [
  { label: 'EDITION', width: '100%', value: '12TH' },
  { label: 'EVENTS', width: '75%', value: '15' },
  { label: 'HOURS OF ACTION', width: '90%', value: '72' },
  { label: 'PRIZE POOL', classified: true, value: '???' },
];

export const eventCategories = ['All', 'Academic', 'Sports', 'Cultural'];
export const categoryColors = { All: '#fff', Academic: 'var(--c)', Sports: 'var(--y)', Cultural: 'var(--g)' };

// image: a photo under /assets/photos, or `icon` for a sticker under /assets.
export const events = [
  { name: 'Quintessence (Case Comp)', category: 'Academic', image: 'case-comp', tint: C, line: 'Got a strategy? Prove it.' },
  { name: 'Syncsphere: Group Dance', category: 'Cultural', image: 'dance', tint: G, line: 'Sync up. Bring the house down.' },
  { name: 'Vogueverse: Fashion Show', category: 'Cultural', image: 'fashion', tint: R, line: 'Walk it like it\u2019s your origin story.' },
  { name: 'Pitchpulse: Solo Singing', category: 'Cultural', image: 'solo-singer', tint: Y, line: 'One mic. Your moment.' },
  { name: 'Volleyball Men', category: 'Sports', image: 'volleyball-net', tint: B, line: 'Spike first, ask later.' },
  { name: 'Volleyball Women', category: 'Sports', image: 'volleyball-day', tint: Y, line: 'Serve it. Own the court.' },
  { name: 'TT Mixed', category: 'Sports', image: 'tt', tint: G, line: 'Fast hands. Faster reflexes.' },
  { name: 'Futsal Men', category: 'Sports', image: 'futsal', tint: R, line: 'Small pitch. Big drama.' },
  { name: 'Futsal Women', category: 'Sports', image: 'futsal-women', tint: B, line: 'Small pitch. Big drama.' },
  { name: 'Throwball Men', category: 'Sports', image: 'volleyball-men', tint: Y, line: 'Throw hard. Catch harder.' },
  { name: 'Throwball Women', category: 'Sports', image: 'throwball-women', tint: G, line: 'Throw hard. Catch harder.' },
  { name: 'Chess Unisex', category: 'Sports', image: 'chess', tint: C, line: 'Every move is a plot twist.' },
  { name: 'Basketball Men', category: 'Sports', icon: 'ball', tint: B, line: 'Nothing but net.' },
  { name: 'Basketball Women', category: 'Sports', icon: 'ball', tint: R, line: 'Nothing but net.' },
  { name: 'Cricket Men', category: 'Sports', image: 'cricket', tint: Y, line: 'Hit it out of the verse.' },
].map((e, i) => ({ ...e, number: String(i + 1).padStart(2, '0'), teamSize: 'TBA', prize: 'TBA' }));

export const archive = [
  { year: '2015', color: 'var(--r)', text: "RUSH debuts as IIM Ranchi's sports and cultural fest. AGON, the management fest, launches the same year." },
  { year: '2021', color: '#1a7fc4', text: 'AGON and RUSH team up for a virtual edition.' },
  { year: '2022', color: '#0f8a3e', text: 'The first Rush-a-thon mixes sport with social impact.' },
  { year: '2025', color: 'var(--r)', text: 'The Soul Carnival marks ten years of RUSH.' },
  { year: '2026', color: '#1a7fc4', text: 'RUSH 11.0: Rendering the Future.' },
  { year: '2027', color: 'var(--y)', text: 'Vol. 12, Comic Verse. This chapter is yours.', now: true },
];

export const partnerStats = [
  { value: '50+', label: 'B-schools', bg: 'var(--b)' },
  { value: '250+', label: 'Past sponsors', bg: 'var(--y)' },
  { value: '2000+', label: 'Footfall a year', bg: 'var(--g)' },
  { value: '34K+', label: 'LinkedIn' },
  { value: '500K+', label: 'Page views, 2024' },
  { value: '15+', label: 'Artists hosted' },
];

export const pastSponsors = [
  'Jharkhand Tourism', 'BPCL', 'Aprilia & Vespa', 'Central Bank of India', 'Chetak', 'Honda', 'Jawed Habib', 'LG',
  'Olives n Figs', 'OM Logistics', 'Prabhat Khabar', 'Royal Enfield', 'Skilled Sapien', 'Spykar', 'StockEdge',
  'The Times of India', 'Triumph', 'UltraTech', 'Unstop', 'Zippy Rabbit',
];

export const faqs = [
  { q: 'What is RUSH Vol. 12?', a: "IIM Ranchi's flagship annual fest, with competitions, performances and nights to remember, open to students from colleges across India." },
  { q: 'When is it?', a: '4-6 February 2027.' },
  { q: 'Who can take part?', a: 'UG and PG students from any recognised college or university in India.' },
  { q: 'How do I register?', a: 'Hit Register at the top of the page. Every event has its own page with rules and team size.' },
  { q: 'Is there a registration fee?', a: 'Fee details will be announced soon.' },
  { q: 'Will accommodation be provided?', a: 'Yes, limited accommodation for outstation participants, based on prior registration and availability.' },
  { q: 'Where is it held?', a: 'On the IIM Ranchi campus and selected venues in Ranchi. Exact details go to registered participants.' },
  { q: 'Do I get a certificate?', a: 'Everyone gets an e-certificate. Winners get merit certificates and prizes.' },
  { q: 'How do I reach the team?', a: 'Mail rush@iimranchi.ac.in, call +91 93526 30583, or DM @rush_iimr on Instagram.' },
];

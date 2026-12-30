// Structured résumé data for Priyam XP (the on-screen CV and the About Me window).
// Email and LinkedIn are NOT stored here: apps read them from ctx.site settings
// (contactEmail, linkedin) so the admin panel stays the single source for contact details.

export const resume = {
  name: 'Priyam Parekh',
  nickname: 'PPMacha',
  tagline: 'Creative Direction | PR & Communications | Content & Social Media | Brand Storytelling',
  location: 'Mumbai, India',

  summary:
    "I turn cultural rabbit holes into campaign ideas. Currently a Creative Strategist at Schbang. Helped grow VALORANT India's " +
    'community by 100K+ followers, drove 50M+ views across pages and brought 10+ on-ground events to life, leading an ' +
    '8-member team across the entire event content lifecycle. Into gaming, culture, unconventional ideas and making things ' +
    'happen beyond the screen.',

  // the numbers a reader should leave with (a strip under the summary)
  stats: [
    { n: '100K+', l: 'VALORANT India community growth' },
    { n: '50M+', l: 'views driven across pages' },
    { n: '10+', l: 'on-ground events brought to life' },
    { n: '8', l: 'team members led end-to-end' },
  ],

  experience: [
    {
      title: 'Creative Strategist',
      org: 'Schbang',
      location: 'Mumbai, India',
      dates: 'Present',
      bullets: [
        'Turn cultural rabbit holes into campaign ideas across gaming, culture, and brand storytelling.',
        "Helped grow VALORANT India's community by 100K+ followers and drove 50M+ views across pages.",
        'Brought 10+ on-ground events to life, leading an 8-member team across the entire event content lifecycle.',
      ],
    },
  ],

  ventures: [],

  projects: [
    {
      title: 'Shanghai Ke Lafde // VALORANT Champions 2026',
      org: 'VALORANT India & South Asia',
      location: 'India',
      dates: '2026',
      bullets: ['VALORANT Champions 2026 campaign film for VALORANT India & South Asia.'],
    },
  ],

  earlier: [],

  education: [],

  skills: [
    { label: 'Creative Direction & Strategy', items: ['creative direction', 'creative strategy', 'campaign ideation', 'brand storytelling', 'gaming & esports culture'] },
    { label: 'Content & Social Media', items: ['PR & communications', 'content & social media', 'community growth', 'short-form & campaign video'] },
    { label: 'Events & Leadership', items: ['on-ground events', 'event content lifecycle', 'team leadership', 'cross-functional execution'] },
  ],
  // kept for older callers
  tools: [],
  languages: ['English'],
  interests: ['Gaming', 'Culture', 'Unconventional ideas'],

  // Short highlight cards (About Me window)
  highlights: [
    { key: 'su', title: 'Creative Strategist, Schbang', text: 'Turns cultural rabbit holes into campaign ideas across gaming, culture, and brand storytelling.' },
    { key: 'research', title: '100K+ community growth', text: "Helped grow VALORANT India's community by 100K+ followers and drove 50M+ views across pages." },
    { key: 'sharpz', title: '10+ on-ground events', text: 'Brought 10+ on-ground events to life, leading an 8-member team across the entire event content lifecycle.' },
  ],

  // Chips for the About Me window
  chips: ['Creative Direction', 'Creative Strategy', 'PR & Communications', 'Content & Social Media', 'Brand Storytelling', 'Gaming & Esports Culture', 'Campaign Ideation', 'On-Ground Events', 'Team Leadership'],
};

export default resume;

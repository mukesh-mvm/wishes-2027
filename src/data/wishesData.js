export const WISH_CATEGORIES = [
  'All',
  'Happiness',
  'Success',
  'Love',
  'Health',
  'New Beginnings',
];

export const NEW_YEAR_WISHES = [
  {
    id: 'hap-1',
    category: 'Happiness',
    title: 'Radiant Everyday Joy',
    message:
      'May 2027 fill your calendar with spontaneous laughter, golden mornings, and the quiet comfort of realizing life is even better than you imagined.',
    tag: 'Pure Joy',
    gradient: 'from-amber-400/20 via-yellow-300/10 to-transparent',
    accent: 'text-amber-300',
    glow: 'rgba(251, 191, 36, 0.25)',
    borderHover: 'hover:border-amber-300/45',
  },
  {
    id: 'suc-1',
    category: 'Success',
    title: 'Breakthroughs & Milestones',
    message:
      'Here is to turning bold drafts into standing ovations. May every late-night dream you carried through 2026 bloom into unforgettable success in 2027.',
    tag: 'Peak Growth',
    gradient: 'from-sky-400/20 via-blue-500/10 to-transparent',
    accent: 'text-sky-300',
    glow: 'rgba(56, 189, 248, 0.25)',
    borderHover: 'hover:border-sky-300/45',
  },
  {
    id: 'lov-1',
    category: 'Love',
    title: 'Deep & Unshakeable Bonds',
    message:
      'May your heart stay warm with loyal friendships, honest conversations, and love that feels like coming home—wherever 2027 takes you.',
    tag: 'Heartfelt',
    gradient: 'from-fuchsia-400/20 via-rose-400/10 to-transparent',
    accent: 'text-fuchsia-300',
    glow: 'rgba(232, 121, 249, 0.24)',
    borderHover: 'hover:border-fuchsia-300/45',
  },
  {
    id: 'hea-1',
    category: 'Health',
    title: 'Energy, Peace & Vitality',
    message:
      'Wishing you restful sleep, vibrant energy, a calm mind, and a body that carries you effortlessly into every adventure 2027 has waiting.',
    tag: 'Wellbeing',
    gradient: 'from-emerald-400/20 via-teal-300/10 to-transparent',
    accent: 'text-emerald-300',
    glow: 'rgba(52, 211, 153, 0.24)',
    borderHover: 'hover:border-emerald-300/45',
  },
  {
    id: 'beg-1',
    category: 'New Beginnings',
    title: 'A Fearless Blank Canvas',
    message:
      'Twelve fresh chapters and 365 sunlit chances. Leave every heavy weight in 2026 and step boldly into the brightest version of your story yet.',
    tag: 'Fresh Start',
    gradient: 'from-violet-400/20 via-indigo-400/10 to-transparent',
    accent: 'text-violet-300',
    glow: 'rgba(167, 139, 250, 0.26)',
    borderHover: 'hover:border-violet-300/45',
  },
  {
    id: 'hap-2',
    category: 'Happiness',
    title: 'Magic in Small Moments',
    message:
      'May 2027 surprise you with unexpected kindness, music that gives you chills, flights to places you have always pinned, and people who cheer the loudest for you.',
    tag: 'Wonder',
    gradient: 'from-slate-200/20 via-amber-200/10 to-transparent',
    accent: 'text-amber-200',
    glow: 'rgba(253, 230, 138, 0.22)',
    borderHover: 'hover:border-amber-200/45',
  },
  {
    id: 'suc-2',
    category: 'Success',
    title: 'Abundance Without Burnout',
    message:
      'May your ambition stay paired with clarity, your hard work attract effortless opportunities, and every win leave you proud, rested, and inspired.',
    tag: 'Smart Wins',
    gradient: 'from-cyan-400/20 via-sky-300/10 to-transparent',
    accent: 'text-cyan-300',
    glow: 'rgba(34, 211, 238, 0.24)',
    borderHover: 'hover:border-cyan-300/45',
  },
  {
    id: 'lov-2',
    category: 'Love',
    title: 'Grace for Yourself & Others',
    message:
      'In 2027, may you love deeply, forgive gently, celebrate your own progress loudly, and never shrink your light for any room.',
    tag: 'Soul Glow',
    gradient: 'from-rose-400/20 via-purple-400/10 to-transparent',
    accent: 'text-rose-300',
    glow: 'rgba(251, 113, 133, 0.24)',
    borderHover: 'hover:border-rose-300/45',
  },
  {
    id: 'beg-2',
    category: 'New Beginnings',
    title: 'Courage to Outgrow Old Limits',
    message:
      'Cheers to the brave leaps, the first drafts, and the quiet promises you keep to yourself. 2027 is ready to meet the fearless person you have become.',
    tag: 'Next Chapter',
    gradient: 'from-indigo-400/20 via-blue-400/10 to-transparent',
    accent: 'text-indigo-300',
    glow: 'rgba(129, 140, 248, 0.25)',
    borderHover: 'hover:border-indigo-300/45',
  },
];

export const RELATIONSHIP_TONES = [
  {
    id: 'universal',
    label: 'Universal',
    message:
      'Wishing you a sparkling year filled with boundless joy, extraordinary breakthroughs, radiant health, and unforgettable memories at every turn.',
  },
  {
    id: 'friend',
    label: 'Friend',
    message:
      'Thank you for making 2026 brighter just by being in it! May 2027 bring us wild adventures, louder laughs, and every win we have been manifesting.',
  },
  {
    id: 'family',
    label: 'Family',
    message:
      'No matter where life leads us, you are my favorite place to return to. Wishing our home endless warmth, laughter, peace, and blessings throughout 2027.',
  },
  {
    id: 'love',
    label: 'Love',
    message:
      'Every year gets sweeter because I get to share it with you. Here is to slow mornings, hand-in-hand adventures, and falling in love with 2027 together.',
  },
  {
    id: 'colleague',
    label: 'Colleague',
    message:
      'Grateful to have collaborated with someone as brilliant as you in 2026. Wishing you inspiring projects, landmark achievements, and well-earned balance in 2027!',
  },
];

export const CARD_THEMES = [
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    swatch: 'from-amber-300 via-yellow-500 to-slate-900',
    bgClass: 'from-[#161224] via-[#090d1f] to-[#04060f]',
    borderClass: 'border-amber-300/35',
    badgeClass: 'bg-amber-400/15 text-amber-200 border-amber-300/30',
    accentText: 'text-amber-300',
    orbOne: 'bg-amber-400/25',
    orbTwo: 'bg-indigo-500/20',
    canvas: {
      bgTop: '#161124',
      bgMid: '#090d1f',
      bgBot: '#04060f',
      accent1: '#fbbf24',
      accent2: '#fef3c7',
      accent3: '#818cf8',
      glow: 'rgba(251, 191, 36, 0.35)',
    },
  },
  {
    id: 'neon-aurora',
    name: 'Neon Aurora',
    swatch: 'from-sky-300 via-blue-500 to-purple-700',
    bgClass: 'from-[#07182c] via-[#0a0e26] to-[#120624]',
    borderClass: 'border-sky-300/35',
    badgeClass: 'bg-sky-400/15 text-sky-200 border-sky-300/30',
    accentText: 'text-sky-300',
    orbOne: 'bg-sky-400/25',
    orbTwo: 'bg-purple-500/25',
    canvas: {
      bgTop: '#071b30',
      bgMid: '#090d24',
      bgBot: '#130726',
      accent1: '#38bdf8',
      accent2: '#e0f2fe',
      accent3: '#a855f7',
      glow: 'rgba(56, 189, 248, 0.35)',
    },
  },
  {
    id: 'royal-amethyst',
    name: 'Royal Amethyst',
    swatch: 'from-fuchsia-300 via-purple-500 to-indigo-950',
    bgClass: 'from-[#1f0d33] via-[#0e0924] to-[#05040f]',
    borderClass: 'border-purple-300/35',
    badgeClass: 'bg-purple-400/15 text-purple-200 border-purple-300/30',
    accentText: 'text-purple-300',
    orbOne: 'bg-fuchsia-400/22',
    orbTwo: 'bg-amber-400/18',
    canvas: {
      bgTop: '#240f3b',
      bgMid: '#100a26',
      bgBot: '#05040f',
      accent1: '#c084fc',
      accent2: '#f5d0fe',
      accent3: '#fbbf24',
      glow: 'rgba(192, 132, 252, 0.35)',
    },
  },
  {
    id: 'frosted-silver',
    name: 'Frosted Silver',
    swatch: 'from-white via-slate-300 to-slate-800',
    bgClass: 'from-[#182032] via-[#0c111e] to-[#05070d]',
    borderClass: 'border-slate-200/35',
    badgeClass: 'bg-slate-200/15 text-slate-100 border-slate-200/30',
    accentText: 'text-slate-100',
    orbOne: 'bg-slate-100/20',
    orbTwo: 'bg-sky-300/20',
    canvas: {
      bgTop: '#1d2638',
      bgMid: '#0d1322',
      bgBot: '#05070d',
      accent1: '#e2e8f0',
      accent2: '#ffffff',
      accent3: '#7dd3fc',
      glow: 'rgba(226, 232, 240, 0.3)',
    },
  },
];

export const YEAR_PILLARS = [
  {
    title: 'Bold Ambitions',
    subtitle: 'Dream louder. Build smarter.',
    description:
      'Every idea you hesitated to start finds its momentum in 2027. Take the leap—your future self is already cheering.',
    color: 'from-amber-400/20 to-amber-500/5',
    iconColor: 'text-amber-300',
  },
  {
    title: 'Radiant Wellbeing',
    subtitle: 'Calm mind. Unstoppable energy.',
    description:
      'Protect your peace like a luxury asset. Rest deeply, move joyfully, and let clarity guide every decision.',
    color: 'from-sky-400/20 to-sky-500/5',
    iconColor: 'text-sky-300',
  },
  {
    title: 'Unbreakable Bonds',
    subtitle: 'Deeper love. Richer laughter.',
    description:
      'Invest in the people who celebrate your light, tell you the truth with kindness, and turn ordinary nights into stories.',
    color: 'from-purple-400/20 to-purple-500/5',
    iconColor: 'text-purple-300',
  },
  {
    title: 'Signature Moments',
    subtitle: 'Collect wonder, not worry.',
    description:
      'Book the ticket, take the photo, toast the small wins, and savor the present while building something unforgettable.',
    color: 'from-slate-200/20 to-slate-400/5',
    iconColor: 'text-slate-200',
  },
];

export const WORDS_OF_THE_YEAR = [
  {
    word: 'Fearless',
    affirmation: 'In 2027, I choose courage over comfort and trust the doors that open when I knock.',
    gradient: 'from-amber-300 to-orange-400',
  },
  {
    word: 'Abundance',
    affirmation: 'Everything meant for me arrives in perfect timing—opportunities, joy, love, and peace.',
    gradient: 'from-emerald-300 to-cyan-400',
  },
  {
    word: 'Serenity',
    affirmation: 'My peace is non-negotiable. I move through 2027 grounded, clear, and deeply present.',
    gradient: 'from-sky-300 to-indigo-400',
  },
  {
    word: 'Breakthrough',
    affirmation: 'Years of quiet consistency ignite in 2027, transforming persistence into unmistakable triumph.',
    gradient: 'from-violet-300 to-fuchsia-400',
  },
  {
    word: 'Radiance',
    affirmation: 'I walk into every room with warmth, authenticity, and the unmistakable glow of self-belief.',
    gradient: 'from-yellow-200 to-amber-400',
  },
  {
    word: 'Legacy',
    affirmation: 'I build things that endure—meaningful work, lasting friendships, and memories worth retelling.',
    gradient: 'from-slate-100 to-sky-300',
  },
];

export const SURPRISE_BLESSINGS = [
  {
    headline: 'A Golden Plot Twist Awaits',
    text: 'Before the first quarter of 2027 ends, a conversation you almost skipped will spark one of the happiest chapters of your year.',
    luckyColor: 'Champagne Gold',
    vibe: 'Serendipity',
  },
  {
    headline: 'Your Quiet Effort Pays Off',
    text: 'The seeds you planted in 2026 were never wasted. In 2027, people will suddenly call your patience an "overnight success."',
    luckyColor: 'Neon Sapphire',
    vibe: 'Momentum',
  },
  {
    headline: 'Passport to Wonder',
    text: 'A spontaneous trip, new city skyline, or late-night road drive is written into your 2027 story. Say yes when the moment shines.',
    luckyColor: 'Aurora Violet',
    vibe: 'Adventure',
  },
  {
    headline: 'Peace That Stays',
    text: 'You will finally stop carrying what was never yours to hold—making room for effortless sleep, lighter mornings, and deep laughter.',
    luckyColor: 'Moonlight Silver',
    vibe: 'Renewal',
  },
  {
    headline: 'Unmistakable Belonging',
    text: 'This is the year your circle grows wiser, warmer, and closer. You will feel genuinely seen without having to explain yourself.',
    luckyColor: 'Rose Quartz',
    vibe: 'Connection',
  },
  {
    headline: 'The Bold Leap Rewarded',
    text: 'That daring idea sitting in your notes app? 2027 is the green light. Start messy, start excited, and watch the universe meet you halfway.',
    luckyColor: 'Electric Amber',
    vibe: 'Breakthrough',
  },
];

export const MOTIVATIONAL_QUOTES = [
  {
    quote: 'Write it on your heart that every day is the best day in the year.',
    author: 'Ralph Waldo Emerson',
  },
  {
    quote: 'Tomorrow is the first blank page of a 365-page book. Write a good one.',
    author: 'Brad Paisley',
  },
  {
    quote: 'Cheers to a new year and another chance for us to get it right.',
    author: 'Oprah Winfrey',
  },
  {
    quote: 'And now we welcome the new year. Full of things that have never been.',
    author: 'Rainer Maria Rilke',
  },
  {
    quote: 'Do not wait for the perfect moment. Take the moment and make it unforgettable.',
    author: 'Zoey Sayward',
  },
  {
    quote: 'You are never too old to set another goal or to dream a new dream.',
    author: 'C.S. Lewis',
  },
  {
    quote: 'What the new year brings to you will depend a great deal on what you bring to the new year.',
    author: 'Vern McLellan',
  },
  {
    quote: 'Step into 2027 with the energy of someone who already knows how brightly this story unfolds.',
    author: 'Midnight Reflections',
  },
  {
    quote: 'Be at war with your vices, at peace with your neighbors, and let every new year find you a better person.',
    author: 'Benjamin Franklin',
  },
  {
    quote: 'Your future is created by what you do today, not tomorrow. Make today luminous.',
    author: 'Robert Kiyosaki',
  },
  {
    quote: 'No matter how hard the past, you can always begin again.',
    author: 'Jack Kornfield',
  },
  {
    quote: 'In the depth of winter, I finally learned that within me there lay an invincible summer.',
    author: 'Albert Camus',
  },
];

export const site = {
  name: 'NameDocs',
  tagline: 'The world’s documentation for names',
  description:
    'Discover names, meanings, origins, pronunciations and cultures from around the world.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

// Static browse entry points used on the home page until DB-backed sections land.
// Phase 3/9 swap these for live queries; the shape stays the same.
export const browseTiles: { title: string; description: string; href: string }[] = [
  { title: 'Continents', description: 'Browse names by continent', href: '/continents' },
  { title: 'Countries', description: 'Names grouped by country', href: '/countries' },
  { title: 'Languages', description: 'Explore names by language', href: '/languages' },
  {
    title: 'Language families',
    description: 'Trace names through language families',
    href: '/language-families',
  },
  { title: 'Meanings', description: 'Find names by what they mean', href: '/categories' },
  { title: 'Articles', description: 'Naming traditions & culture', href: '/articles' },
];

export const popularLanguages: string[] = [
  'Yoruba',
  'Igbo',
  'Hausa',
  'Swahili',
  'Zulu',
  'Xhosa',
  'Arabic',
  'Hebrew',
  'English',
  'French',
  'Japanese',
  'Hindi',
];

export const homeFaqs: { question: string; answer: string }[] = [
  {
    question: 'What is NameDocs?',
    answer:
      'NameDocs is a global knowledge graph of names - a searchable encyclopedia of meanings, origins, pronunciations and naming cultures from around the world.',
  },
  {
    question: 'How are names organised?',
    answer:
      'Every name is linked to its language, country, region, continent, language family, genders, meaning categories and related names, so you can reach it from many entry points.',
  },
  {
    question: 'Can I save names I like?',
    answer:
      'Yes. Create a free account to save names to your collection and revisit them anytime.',
  },
  {
    question: 'Can I add my own name?',
    answer:
      'Yes. Create a free account, then click “Add a name” to contribute a name with its meaning, language and origin - it goes live immediately, so the next person searching will find it. If the language isn’t listed yet, you can add that too, and you can post anonymously if you prefer.',
  },
];

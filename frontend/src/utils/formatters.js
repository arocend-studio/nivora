export const DEFAULT_PAIRS = [
  {
    id: 'legal',
    name: 'Legal & Formal',
    shortLabel: 'Legal Pair',
    description: 'Banking, Govt IDs, Property deeds, Tax & Official filings',
    email: '',
    phone: '',
    tone: 'legal',
  },
  {
    id: 'casual',
    name: 'Casual & Personal',
    shortLabel: 'Casual Pair',
    description: 'Social media, GitHub, LinkedIn, Games, Promos & Subscriptions',
    email: '',
    phone: '',
    tone: 'casual',
  },
];

export const VAULT_CATEGORIES = [
  'All',
  'Banking',
  'Government',
  'Property',
  'Developer',
  'Social',
  'Business',
  'Subscription',
];

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

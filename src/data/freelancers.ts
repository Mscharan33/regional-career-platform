export type Language =
  | 'Telugu'
  | 'Tamil'
  | 'Hindi'
  | 'Kannada'
  | 'Malayalam'
  | 'Bengali'
  | 'Marathi'
  | 'English';

export type FreelancerCategory =
  | 'Graphic Designers'
  | 'Video Editors'
  | 'Web Developers'
  | 'Content Writers'
  | 'Digital Marketers'
  | 'UI/UX Designers'
  | 'Translators'
  | 'Social Media Managers';

export interface Freelancer {
  id: string;
  name: string;
  avatarColor: string; // tailwind gradient
  initials: string;
  language: Language;
  category: FreelancerCategory;
  skills: string[];
  location: string;
  experience: string;
  pricing: string; // display string
  rate: number; // numeric hourly for sorting
  rating: number;
  projects: number;
  bio: string;
}

export const languages: Language[] = [
  'Telugu',
  'Tamil',
  'Hindi',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Marathi',
  'English',
];

export const freelancerCategories: FreelancerCategory[] = [
  'Graphic Designers',
  'Video Editors',
  'Web Developers',
  'Content Writers',
  'Digital Marketers',
  'UI/UX Designers',
  'Translators',
  'Social Media Managers',
];

export const freelancers: Freelancer[] = [
  {
    id: 'f1',
    name: 'Ananya Reddy',
    initials: 'AR',
    avatarColor: 'from-violet-500 to-sky-500',
    language: 'Telugu',
    category: 'UI/UX Designers',
    skills: ['Figma', 'Design Systems', 'Prototyping'],
    location: 'Hyderabad, Telangana',
    experience: '4 yrs',
    pricing: '₹1,200 / hr',
    rate: 1200,
    rating: 4.9,
    projects: 38,
    bio: 'Product designer helping early-stage SaaS startups ship clean, usable interfaces in Telugu and English.',
  },
  {
    id: 'f2',
    name: 'Karthik Subramanian',
    initials: 'KS',
    avatarColor: 'from-emerald-500 to-teal-500',
    language: 'Tamil',
    category: 'Web Developers',
    skills: ['React', 'Node.js', 'AWS'],
    location: 'Coimbatore, Tamil Nadu',
    experience: '6 yrs',
    pricing: '₹1,800 / hr',
    rate: 1800,
    rating: 5.0,
    projects: 52,
    bio: 'Full-stack engineer building performant web apps and APIs for regional e-commerce brands.',
  },
  {
    id: 'f3',
    name: 'Priya Sharma',
    initials: 'PS',
    avatarColor: 'from-rose-500 to-orange-500',
    language: 'Hindi',
    category: 'Content Writers',
    skills: ['SEO', 'Copywriting', 'Blogging'],
    location: 'Jaipur, Rajasthan',
    experience: '3 yrs',
    pricing: '₹700 / hr',
    rate: 700,
    rating: 4.8,
    projects: 74,
    bio: 'Bilingual content writer crafting brand stories, blogs, and ad copy in Hindi and English.',
  },
  {
    id: 'f4',
    name: 'Arjun Nair',
    initials: 'AN',
    avatarColor: 'from-sky-500 to-indigo-500',
    language: 'Malayalam',
    category: 'Video Editors',
    skills: ['Premiere Pro', 'After Effects', 'Motion'],
    location: 'Kochi, Kerala',
    experience: '5 yrs',
    pricing: '₹1,500 / hr',
    rate: 1500,
    rating: 4.9,
    projects: 61,
    bio: 'Cinematic editor for YouTube creators and regional brands. Fast turnaround, native Malayalam speaker.',
  },
  {
    id: 'f5',
    name: 'Meera Iyer',
    initials: 'MI',
    avatarColor: 'from-amber-500 to-pink-500',
    language: 'Kannada',
    category: 'Graphic Designers',
    skills: ['Illustrator', 'Branding', 'Print'],
    location: 'Bengaluru, Karnataka',
    experience: '2 yrs',
    pricing: '₹900 / hr',
    rate: 900,
    rating: 4.7,
    projects: 29,
    bio: 'Visual designer specialising in logos, packaging, and social creatives for Kannada small businesses.',
  },
  {
    id: 'f6',
    name: 'Rohan Das',
    initials: 'RD',
    avatarColor: 'from-violet-600 to-fuchsia-500',
    language: 'Bengali',
    category: 'Digital Marketers',
    skills: ['Meta Ads', 'Google Ads', 'Analytics'],
    location: 'Kolkata, West Bengal',
    experience: '7 yrs',
    pricing: '₹2,000 / hr',
    rate: 2000,
    rating: 5.0,
    projects: 88,
    bio: 'Growth marketer running profitable paid campaigns for D2C brands across East India.',
  },
  {
    id: 'f7',
    name: 'Sneha Patil',
    initials: 'SP',
    avatarColor: 'from-teal-500 to-cyan-500',
    language: 'Marathi',
    category: 'Social Media Managers',
    skills: ['Content Strategy', 'Reels', 'Community'],
    location: 'Pune, Maharashtra',
    experience: '3 yrs',
    pricing: '₹800 / hr',
    rate: 800,
    rating: 4.8,
    projects: 41,
    bio: 'Social media manager growing Instagram presence for Marathi creators and local restaurants.',
  },
  {
    id: 'f8',
    name: 'David Thomas',
    initials: 'DT',
    avatarColor: 'from-blue-500 to-violet-500',
    language: 'English',
    category: 'Translators',
    skills: ['EN ↔ Regional', 'Subtitling', 'Legal'],
    location: 'Remote',
    experience: '5 yrs',
    pricing: '₹1,100 / hr',
    rate: 1100,
    rating: 4.9,
    projects: 120,
    bio: 'Certified translator handling English-to-regional language conversion for legal and media clients.',
  },
  {
    id: 'f9',
    name: 'Lakshmi Venkat',
    initials: 'LV',
    avatarColor: 'from-rose-500 to-red-600',
    language: 'Telugu',
    category: 'Translators',
    skills: ['EN ↔ Telugu', 'Subtitling', 'Literary'],
    location: 'Vijayawada, Andhra Pradesh',
    experience: '4 yrs',
    pricing: '₹750 / hr',
    rate: 750,
    rating: 4.7,
    projects: 67,
    bio: 'Literary and subtitle translator preserving nuance between English and Telugu.',
  },
  {
    id: 'f10',
    name: 'Imran Khan',
    initials: 'IK',
    avatarColor: 'from-slate-500 to-zinc-600',
    language: 'Hindi',
    category: 'Web Developers',
    skills: ['Next.js', 'Tailwind', 'Supabase'],
    location: 'Remote',
    experience: '3 yrs',
    pricing: '₹1,400 / hr',
    rate: 1400,
    rating: 4.8,
    projects: 33,
    bio: 'Builds marketing sites and dashboards fast. Comfortable working in Hindi or English.',
  },
  {
    id: 'f11',
    name: 'Divya Menon',
    initials: 'DM',
    avatarColor: 'from-emerald-500 to-green-600',
    language: 'Malayalam',
    category: 'Content Writers',
    skills: ['Technical Writing', 'Docs', 'SEO'],
    location: 'Thiruvananthapuram, Kerala',
    experience: '4 yrs',
    pricing: '₹950 / hr',
    rate: 950,
    rating: 4.9,
    projects: 58,
    bio: 'Technical writer for SaaS docs and developer tutorials. Native Malayalam, fluent English.',
  },
  {
    id: 'f12',
    name: 'Sai Teja',
    initials: 'ST',
    avatarColor: 'from-orange-500 to-amber-500',
    language: 'Tamil',
    category: 'Graphic Designers',
    skills: ['Photoshop', 'Social Creatives', 'Carousels'],
    location: 'Madurai, Tamil Nadu',
    experience: '2 yrs',
    pricing: '₹600 / hr',
    rate: 600,
    rating: 4.6,
    projects: 22,
    bio: 'Affordable social-media designer for Tamil small businesses and creators.',
  },
];

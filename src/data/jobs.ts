export type JobCategory =
  | 'Freshers'
  | 'Startup Opportunities'
  | 'Entry-Level Tech Roles'
  | 'Internships'
  | 'Remote Jobs'
  | 'Non-IT Opportunities'
  | 'Product-Based Companies'
  | 'Experienced Professionals';

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';

export interface Job {
  id: string;
  company: string;
  logo: string; // initials
  logoColor: string; // tailwind gradient classes
  title: string;
  location: string;
  salary: string;
  experience: string; // e.g. "0-2 yrs"
  expYears: number; // max years for filtering
  employment: EmploymentType;
  workMode: WorkMode;
  category: JobCategory;
  description: string;
  tags: string[];
  posted: string;
}

export const jobCategories: JobCategory[] = [
  'Freshers',
  'Startup Opportunities',
  'Entry-Level Tech Roles',
  'Internships',
  'Remote Jobs',
  'Non-IT Opportunities',
  'Product-Based Companies',
  'Experienced Professionals',
];

export const jobs: Job[] = [
  {
    id: 'j1',
    company: 'Nimbus Labs',
    logo: 'NL',
    logoColor: 'from-violet-500 to-sky-500',
    title: 'Frontend Engineer (React)',
    location: 'Bengaluru, India',
    salary: '₹8–12 LPA',
    experience: '0–2 yrs',
    expYears: 2,
    employment: 'Full-time',
    workMode: 'Hybrid',
    category: 'Startup Opportunities',
    description:
      'Join a 12-person space-tech startup building satellite telemetry dashboards. You will own the React + TypeScript frontend and collaborate directly with the founding team.',
    tags: ['React', 'TypeScript', 'Tailwind', 'Figma'],
    posted: '2d ago',
  },
  {
    id: 'j2',
    company: 'Verdant Foods',
    logo: 'VF',
    logoColor: 'from-emerald-500 to-teal-500',
    title: 'Operations Associate',
    location: 'Hyderabad, India',
    salary: '₹4–6 LPA',
    experience: '0–1 yrs',
    expYears: 1,
    employment: 'Full-time',
    workMode: 'On-site',
    category: 'Non-IT Opportunities',
    description:
      'Help a D2C sustainable-food brand manage supply chain and vendor relationships. Great for freshers curious about operations and growth.',
    tags: ['Operations', 'Excel', 'Logistics'],
    posted: '5d ago',
  },
  {
    id: 'j3',
    company: 'Lumen AI',
    logo: 'LA',
    logoColor: 'from-violet-600 to-fuchsia-500',
    title: 'Machine Learning Intern',
    location: 'Remote',
    salary: '₹30k / month',
    experience: '0–0 yrs',
    expYears: 0,
    employment: 'Internship',
    workMode: 'Remote',
    category: 'Internships',
    description:
      '3-month research internship on retrieval-augmented generation. Publish a co-authored internal report and ship a working prototype.',
    tags: ['Python', 'PyTorch', 'LLMs', 'RAG'],
    posted: '1d ago',
  },
  {
    id: 'j4',
    company: 'Northstar Pay',
    logo: 'NP',
    logoColor: 'from-sky-500 to-indigo-500',
    title: 'Backend Engineer (Node.js)',
    location: 'Mumbai, India',
    salary: '₹14–20 LPA',
    experience: '3–5 yrs',
    expYears: 5,
    employment: 'Full-time',
    workMode: 'Hybrid',
    category: 'Experienced Professionals',
    description:
      'Scale a fintech payments platform processing 2M+ transactions daily. Own microservices, reliability, and audit compliance.',
    tags: ['Node.js', 'PostgreSQL', 'AWS', 'Kafka'],
    posted: '3d ago',
  },
  {
    id: 'j5',
    company: 'Crayon Studio',
    logo: 'CS',
    logoColor: 'from-rose-500 to-orange-500',
    title: 'Junior UI/UX Designer',
    location: 'Pune, India',
    salary: '₹5–7 LPA',
    experience: '1–2 yrs',
    expYears: 2,
    employment: 'Full-time',
    workMode: 'On-site',
    category: 'Entry-Level Tech Roles',
    description:
      'Design delightful product experiences for early-stage SaaS clients. Portfolio of shipped web apps required.',
    tags: ['Figma', 'Prototyping', 'Design Systems'],
    posted: '6d ago',
  },
  {
    id: 'j6',
    company: 'Atlas Health',
    logo: 'AH',
    logoColor: 'from-teal-500 to-cyan-500',
    title: 'Full-Stack Developer',
    location: 'Remote (India)',
    salary: '₹10–16 LPA',
    experience: '2–4 yrs',
    expYears: 4,
    employment: 'Full-time',
    workMode: 'Remote',
    category: 'Remote Jobs',
    description:
      'Build clinician-facing tools for a Series-B health-tech company. React + Django stack, async-first culture.',
    tags: ['React', 'Django', 'PostgreSQL', 'GCP'],
    posted: '4d ago',
  },
  {
    id: 'j7',
    company: 'Quanta',
    logo: 'Q',
    logoColor: 'from-violet-500 to-blue-600',
    title: 'Product Engineer',
    location: 'Bengaluru, India',
    salary: '₹18–28 LPA',
    experience: '4–7 yrs',
    expYears: 7,
    employment: 'Full-time',
    workMode: 'Hybrid',
    category: 'Product-Based Companies',
    description:
      'Own end-to-end features for a developer-tooling product used by 40k engineers. High ownership, fast shipping.',
    tags: ['TypeScript', 'Go', 'Postgres', 'Product'],
    posted: '1d ago',
  },
  {
    id: 'j8',
    company: 'Bloom Education',
    logo: 'BE',
    logoColor: 'from-amber-500 to-pink-500',
    title: 'Campus Recruitee — Tech',
    location: 'Chennai, India',
    salary: '₹6–8 LPA',
    experience: '0–1 yrs',
    expYears: 1,
    employment: 'Full-time',
    workMode: 'On-site',
    category: 'Freshers',
    description:
      '2026 campus hiring program for an ed-tech scale-up. Rotational onboarding across web, data, and product teams.',
    tags: ['JavaScript', 'SQL', 'Aptitude'],
    posted: '7d ago',
  },
  {
    id: 'j9',
    company: 'Mesa Manufacturing',
    logo: 'MM',
    logoColor: 'from-slate-500 to-zinc-600',
    title: 'Quality Analyst',
    location: 'Ahmedabad, India',
    salary: '₹3.5–5 LPA',
    experience: '0–2 yrs',
    expYears: 2,
    employment: 'Full-time',
    workMode: 'On-site',
    category: 'Non-IT Opportunities',
    description:
      'Ensure production-line quality for an auto-components exporter. ISO documentation and root-cause analysis.',
    tags: ['QA', 'ISO 9001', 'Reporting'],
    posted: '8d ago',
  },
  {
    id: 'j10',
    company: 'Driftwave',
    logo: 'DW',
    logoColor: 'from-blue-500 to-violet-500',
    title: 'Junior DevOps Engineer',
    location: 'Remote (India)',
    salary: '₹7–10 LPA',
    experience: '1–3 yrs',
    expYears: 3,
    employment: 'Contract',
    workMode: 'Remote',
    category: 'Entry-Level Tech Roles',
    description:
      'Automate CI/CD for a remote-first developer-tools startup. Terraform, GitHub Actions, and observability stack.',
    tags: ['Docker', 'Terraform', 'AWS', 'CI/CD'],
    posted: '2d ago',
  },
  {
    id: 'j11',
    company: 'Kavi Books',
    logo: 'KB',
    logoColor: 'from-rose-500 to-red-600',
    title: 'Content Editor (Regional)',
    location: 'Kolkata, India',
    salary: '₹4–6 LPA',
    experience: '1–3 yrs',
    expYears: 3,
    employment: 'Full-time',
    workMode: 'Hybrid',
    category: 'Non-IT Opportunities',
    description:
      'Curate and edit Bengali and Hindi children’s books for a respected publishing house. Native fluency required.',
    tags: ['Editing', 'Bengali', 'Hindi', 'Publishing'],
    posted: '5d ago',
  },
  {
    id: 'j12',
    company: 'Loop Robotics',
    logo: 'LR',
    logoColor: 'from-cyan-500 to-blue-600',
    title: 'Robotics Software Intern',
    location: 'Bengaluru, India',
    salary: '₹25k / month',
    experience: '0–0 yrs',
    expYears: 0,
    employment: 'Internship',
    workMode: 'On-site',
    category: 'Internships',
    description:
      '6-month internship writing ROS 2 nodes for warehouse robots. Mentored by a senior robotics engineer.',
    tags: ['Python', 'ROS 2', 'C++', 'Linux'],
    posted: '3d ago',
  },
];

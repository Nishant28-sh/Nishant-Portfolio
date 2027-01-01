export type ProjectCategory = 'All' | 'Full Stack' | 'Real-Time' | 'Frontend' | 'Events';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>[];
  description: string;
  architecture: string;
  image: string;
  fallbackImage?: string;
  github?: string;
  live?: string;
  featured: boolean;
  flagship?: boolean;
  year: string;
  tech: string[];
  features: string[];
  highlights: { label: string; value: string }[];
}

export interface ExperienceItem {
  title: string;
  company: string;
  type: string;
  date: string;
  duration: string;
  points: string[];
  skills: string[];
}

export interface AchievementItem {
  title: string;
  desc: string;
  year: string;
  kind: 'trophy' | 'medal' | 'finalist' | 'lead';
}

export const profile = {
  name: 'Nishant Sharma',
  shortName: 'Nishant',
  role: 'Software Development Engineer · Full Stack Developer',
  headline: 'Building fast, resilient web products from API to interface.',
  location: 'Haryana, India',
  university: 'K.R. Mangalam University, Haryana',
  degree: 'B.Tech in Computer Science & Engineering (2023 – 2027)',
  email: 'nishant.dev.tech@gmail.com',
  phone: '+91-8708639550',
  phoneHref: 'tel:+918708639550',
  resumeUrl: '/Nishant_Software_Developer_Resume.pdf',
  avatarWebp: '/profile-avatar.webp',
  avatarFallback: '/profile image.jpg',
  availability: 'Seeking Entry-Level SDE / Full Stack Roles · 2027',
  socials: {
    linkedin: 'https://www.linkedin.com/in/nishant-sharma-24b089285/',
    github: 'https://github.com/Nishant28-sh/',
    twitter: 'https://x.com/er_Nishant_sh',
    instagram: 'https://www.instagram.com/er_nishant_sharma_/',
  },
};

export const projects: ProjectItem[] = [
  {
    id: 'ideas-4',
    index: '01',
    title: 'IDEAS 4.0',
    subtitle: 'University Project Exhibition Platform',
    category: ['Full Stack', 'Events'],
    year: '2026',
    flagship: true,
    description:
      'Developed a university exhibition platform serving 4,000+ users, featuring QR-based stall profiles, project discovery, fair Bayesian leaderboard ranking, and Excel reporting.',
    architecture:
      'React.js frontend backed by Node.js, Express.js, and MongoDB Atlas REST APIs with QR-code stall routing, Bayesian weighted rating aggregation for 86 projects, and Excel export pipelines deployed on Render.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1400&h=875&fit=crop&auto=format&q=85',
    github: 'https://github.com/Nishant28-sh/Ideas4.0',
    live: 'https://ideasfeedback.krmangalam.edu.in/',
    featured: true,
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'REST APIs', 'QR Codes', 'Render'],
    features: [
      'Served 4,000+ users with QR-based stall profiles and project information',
      'Implemented a Bayesian weighted leaderboard to fairly rank 86 registered projects despite varying review counts',
      'Built visitor rating & feedback collection flows with Excel data exports for exhibition reporting',
    ],
    highlights: [
      { label: 'Users Served', value: '4,000+' },
      { label: 'Projects Ranked', value: '86' },
      { label: 'Algorithm', value: 'Bayesian' },
    ],
  },
  {
    id: 'enclave-portal',
    index: '02',
    title: 'Enclave Portal',
    subtitle: 'Society Management Platform',
    category: ['Full Stack'],
    year: '2026',
    description:
      'Architected a society management platform supporting 500+ residents and admins with RBAC, JWT + Zod security, rate limiting, Cloudinary uploads, Groq AI assistant, and Dockerized setup.',
    architecture:
      'Secured Node.js/Express REST APIs with JWT, Zod validation, 5 req/min rate limiting (-40% invalid attempts), Morgan/Winston logging (-30% detection time), Cloudinary CDN, Groq AI assistant, and Docker.',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=750&fit=crop&auto=format&q=80',
    github: 'https://github.com/Nishant28-sh/enclave-portal',
    live: 'https://enclave-portal-omega.vercel.app/',
    featured: true,
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Zod', 'Cloudinary', 'Docker'],
    features: [
      'Supports 500+ residents and administrators with role-based access control (RBAC)',
      'JWT, Zod validation & 5 req/min rate limiting reduced invalid/unauthorized attempts by 40%',
      'Cloudinary uploads (-50% upload time) & Morgan/Winston logging (-30% issue-detection time)',
      'Groq AI assistant (-45% manual admin response time) & Docker setup (20 min → under 5 min)',
    ],
    highlights: [
      { label: 'Residents', value: '500+' },
      { label: 'AI Assist', value: '-45% Time' },
      { label: 'Security', value: '-40% Abuse' },
    ],
  },
  {
    id: 'tradetogether',
    index: '03',
    title: 'TradeTogether',
    subtitle: 'Real-Time Peer-to-Peer Barter Platform',
    category: ['Full Stack', 'Real-Time'],
    year: '2025',
    description:
      'Built a MERN-based barter platform with real-time Socket.io chat supporting 200+ concurrent users, JWT + Google OAuth authentication, and optimized APIs deployed at 99%+ uptime.',
    architecture:
      'React frontend paired with Node.js/Express REST APIs (-30% latency), MongoDB Atlas, Socket.io bi-directional rooms (-35% negotiation turnaround), and JWT + Google OAuth (+25% sign-in completion).',
    image: '/tradetogether-preview.webp',
    fallbackImage: '/Tradetogether_img.png',
    github: 'https://github.com/Nishant28-sh/TradeTogether',
    live: 'https://tradetogether-frontend.onrender.com/',
    featured: true,
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Socket.io', 'JWT', 'Google OAuth', 'Render'],
    features: [
      'Real-time Socket.io chat supporting 200+ concurrent users (-35% negotiation turnaround)',
      'JWT & Google OAuth authentication improving sign-in completion by 25%',
      'Optimized REST APIs (-30% response time) on Render & MongoDB Atlas with 99%+ uptime',
    ],
    highlights: [
      { label: 'Concurrent', value: '200+ Users' },
      { label: 'API Speed', value: '-30% Latency' },
      { label: 'Uptime', value: '99%+' },
    ],
  },
  {
    id: 'intellithon-26',
    index: '04',
    title: 'Intellithon 26',
    subtitle: 'Inter-University Hackathon Website',
    category: ['Frontend', 'Events'],
    year: '2026',
    description:
      'Built a responsive hackathon platform supporting 300+ participant registrations with a 90+ Lighthouse score and automated CI/CD deployments in under 2 minutes.',
    architecture:
      'Component-driven React.js frontend hosted on Vercel with automated CI/CD pipelines (<2 min deploys), responsive event tracks, and 99.9% uptime.',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&h=625&fit=crop&auto=format&q=80',
    github: 'https://github.com/Nishant28-sh/Intellithon-26',
    live: 'https://intellithon-26.vercel.app/',
    featured: true,
    tech: ['React.js', 'JavaScript', 'CSS', 'Vercel', 'CI/CD'],
    features: [
      'Responsive hackathon platform supporting 300+ participant registrations',
      'Achieved a 90+ Lighthouse performance score across devices',
      'Configured CI/CD deployment in under 2 minutes with 99.9% uptime',
    ],
    highlights: [
      { label: 'Registrations', value: '300+' },
      { label: 'Lighthouse', value: '90+' },
      { label: 'Uptime', value: '99.9%' },
    ],
  },
  {
    id: 'jobnest',
    index: '05',
    title: 'JobNest',
    subtitle: 'Role-Based Recruitment & Job Portal',
    category: ['Full Stack'],
    year: '2025',
    description:
      'A scalable job portal connecting recruiters and candidates with JWT-based role authorization, structured job pipelines, and streamlined application tracking.',
    architecture:
      'Layered REST API with middleware-enforced RBAC guards separating recruiter dashboards from applicant workflows, paired with normalized MongoDB collections.',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1000&h=625&fit=crop&auto=format&q=80',
    github: 'https://github.com/Nishant28-sh/JobNest',
    live: 'https://jobnest-1-2y4x.onrender.com/',
    featured: false,
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    features: [
      'Role-based access control using JWT for recruiters & students',
      'End-to-end job posting, discovery, and application workflows',
      'Protected API routes designed for enterprise-style separation',
    ],
    highlights: [
      { label: 'Security', value: 'JWT RBAC' },
      { label: 'Roles', value: 'Multi-Tenant' },
      { label: 'API Style', value: 'RESTful' },
    ],
  },
  {
    id: 'flowtrack',
    index: '06',
    title: 'FlowTrack',
    subtitle: 'Workflow & Project Tracking Workspace',
    category: ['Full Stack', 'Frontend'],
    year: '2026',
    description:
      'A workflow and project tracking application built to streamline task management, visualize sprint progress, and keep collaborative teams aligned.',
    architecture:
      'Typed React + TypeScript UI deployed on Vercel with modular state flows, responsive board views, and zero-jank client transitions.',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1000&h=625&fit=crop&auto=format&q=80',
    github: 'https://github.com/Nishant28-sh/FlowTrack-',
    live: 'https://flow-track-red.vercel.app/',
    featured: false,
    tech: ['React.js', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    features: [
      'Intuitive task management and real-time progress monitoring',
      'Visual workflow boards built for fast team coordination',
      'Edge-deployed on Vercel for crisp global load performance',
    ],
    highlights: [
      { label: 'Language', value: 'TypeScript' },
      { label: 'Deploy', value: 'Vercel Edge' },
      { label: 'Focus', value: 'Productivity' },
    ],
  },
  {
    id: 'portfolio-v2',
    index: '07',
    title: 'Developer Portfolio',
    subtitle: 'Performance-First 2027 Edition',
    category: ['Frontend'],
    year: '2027',
    description:
      'This very site — re-engineered with route & viewport lazy loading, WebP asset compression, a keyboard Command Palette (⌘K), bento layouts, and clean motion choreography.',
    architecture:
      'Vite + React + TypeScript with manual vendor chunking, IntersectionObserver-gated React.lazy sections, progressive lazy image decoding, and structured SEO metadata.',
    image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1000&h=625&fit=crop&auto=format&q=80',
    github: 'https://github.com/Nishant28-sh/Nishant-Portfolio',
    live: 'https://www.nishantsharmaa.in',
    featured: false,
    tech: ['React.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    features: [
      'Viewport-gated lazy loading & manual Vite vendor chunk splitting',
      'Interactive ⌘K Command Palette for instant keyboard navigation',
      'SEO-ready with JSON-LD schema, sitemap.xml, and robots.txt',
    ],
    highlights: [
      { label: 'Assets', value: 'WebP <50KB' },
      { label: 'Loading', value: 'Lazy + Split' },
      { label: 'Shortcuts', value: '⌘K Ready' },
    ],
  },
];

export const experiences: ExperienceItem[] = [
  {
    title: 'Business Website Developer',
    company: 'SK Termite Solutions',
    type: 'Freelance · Client Project',
    date: 'Present',
    duration: 'Ongoing',
    points: [
      'Developing a responsive business website using React.js, Vite, and Tailwind CSS with focus on performance, navigation clarity, and Vercel deployment.',
    ],
    skills: ['React.js', 'Vite', 'Tailwind CSS', 'Vercel'],
  },
  {
    title: 'Full Stack Developer Intern',
    company: 'Corizo',
    type: 'Internship',
    date: 'Jul 2025 – Aug 2025',
    duration: '2 months',
    points: [
      'Developed REST APIs and reusable UI components; refined database queries and core application logic.',
    ],
    skills: ['React.js', 'Node.js', 'REST APIs', 'MongoDB'],
  },
  {
    title: 'IBM Full Stack Virtual Intern',
    company: 'Edunet Foundation (NASSCOM)',
    type: 'Virtual Internship',
    date: 'Jun 2025 – Jul 2025',
    duration: '1 month',
    points: [
      'Developed and debugged full-stack modules through the IBM curriculum and used Git for team version control.',
    ],
    skills: ['Full Stack', 'Git', 'Debugging', 'Deployment'],
  },
];

export const achievements: AchievementItem[] = [
  {
    title: 'Winner — Geekathon 2024',
    desc: 'Secured 1st place competing against 200+ participants with a rapid full-stack solution.',
    year: '2024',
    kind: 'trophy',
  },
  {
    title: 'Top Performer — Corizo',
    desc: 'Recognized in the 4-Week Challenge "Carnival of Champions" for shipping quality features.',
    year: '2025',
    kind: 'medal',
  },
  {
    title: "Top 10 Finalist — Hack O'Clock",
    desc: 'Finished in the top 10 finalist teams out of competitive collegiate engineering squads.',
    year: '2025',
    kind: 'finalist',
  },
  {
    title: "Lead — INTELLITHON'26",
    desc: 'Led planning, sponsorship, and team management for the inter-university hackathon; also organized AI Summit 2025 & Deep Data Hack 2025.',
    year: '2025–26',
    kind: 'lead',
  },
];

export const certifications = [
  {
    title: 'Full Stack Web Development',
    issuer: 'IBM · NASSCOM FutureSkills',
  },
  {
    title: 'Full Stack Development Internship',
    issuer: 'Corizo',
  },
  {
    title: 'Frontend Developer Program',
    issuer: 'Infosys Springboard',
  },
];

export interface SkillCategoryGroup {
  id: string;
  number: string;
  title: string;
  filterGroup: 'Core Stack' | 'Backend & Auth' | 'Cloud & DevOps' | 'Architecture & Tools';
  tagline: string;
  accent: string;
  items: {
    name: string;
    detail?: string;
  }[];
}

export const skillCategories: SkillCategoryGroup[] = [
  {
    id: 'languages',
    number: '01',
    title: 'Languages',
    filterGroup: 'Core Stack',
    tagline: 'Strongly typed & expressive across client, server, and systems.',
    accent: '#FBBF24',
    items: [
      { name: 'Java' },
      { name: 'JavaScript' },
      { name: 'TypeScript' },
      { name: 'HTML5' },
      { name: 'CSS3' },
    ],
  },
  {
    id: 'frontend',
    number: '02',
    title: 'Frontend',
    filterGroup: 'Core Stack',
    tagline: 'Accessible, fluid interfaces engineered for mobile & desktop.',
    accent: '#38BDF8',
    items: [
      { name: 'React.js' },
      { name: 'Tailwind CSS' },
      { name: 'Responsive Web Design' },
    ],
  },
  {
    id: 'frameworks',
    number: '03',
    title: 'Frameworks',
    filterGroup: 'Core Stack',
    tagline: 'Battle-tested runtimes for UI, APIs, and bi-directional sockets.',
    accent: '#A78BFA',
    items: [
      { name: 'Express.js' },
      { name: 'React.js' },
      { name: 'Socket.io' },
    ],
  },
  {
    id: 'backend',
    number: '04',
    title: 'Backend',
    filterGroup: 'Backend & Auth',
    tagline: 'Clean server layers focused on throughput, clarity & reliability.',
    accent: '#34D399',
    items: [
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'REST APIs' },
      { name: 'MVC Architecture' },
      { name: 'API Optimization' },
    ],
  },
  {
    id: 'databases',
    number: '05',
    title: 'Databases',
    filterGroup: 'Backend & Auth',
    tagline: 'Document, relational, and managed BaaS persistence layers.',
    accent: '#4ADE80',
    items: [
      { name: 'MongoDB' },
      { name: 'SQL' },
      { name: 'Supabase' },
    ],
  },
  {
    id: 'authentication',
    number: '06',
    title: 'Authentication',
    filterGroup: 'Backend & Auth',
    tagline: 'Defense-in-depth identity, access control & schema validation.',
    accent: '#F472B6',
    items: [
      { name: 'JWT' },
      { name: 'Google OAuth' },
      { name: 'RBAC' },
      { name: 'Zod Validation' },
    ],
  },
  {
    id: 'devops',
    number: '07',
    title: 'DevOps',
    filterGroup: 'Cloud & DevOps',
    tagline: 'Containerized builds and automated CI/CD release workflows.',
    accent: '#60A5FA',
    items: [
      { name: 'Docker' },
      { name: 'CI/CD' },
      { name: 'GitHub Actions' },
      { name: 'Git' },
    ],
  },
  {
    id: 'cloud-deployment',
    number: '08',
    title: 'Cloud & Deployment',
    filterGroup: 'Cloud & DevOps',
    tagline: 'Zero-downtime shipping, managed data clusters & media CDNs.',
    accent: '#FB923C',
    items: [
      { name: 'Vercel' },
      { name: 'Render' },
      { name: 'Netlify' },
      { name: 'MongoDB Atlas' },
      { name: 'Cloudinary' },
    ],
  },
  {
    id: 'architecture',
    number: '09',
    title: 'Architecture',
    filterGroup: 'Architecture & Tools',
    tagline: 'Designing decoupled, resilient APIs built to scale cleanly.',
    accent: '#F59E0B',
    items: [
      { name: 'Microservices-oriented design' },
      { name: 'Clean Architecture' },
      { name: 'Rate Limiting' },
      { name: 'Scalable APIs' },
    ],
  },
  {
    id: 'tools',
    number: '10',
    title: 'Tools',
    filterGroup: 'Architecture & Tools',
    tagline: 'API debugging, structured logging & modern query workflows.',
    accent: '#94A3B8',
    items: [
      { name: 'Postman' },
      { name: 'VS Code' },
      { name: 'Morgan' },
      { name: 'Winston' },
      { name: 'GraphQL' },
    ],
  },
];

export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Wins' },
  { id: 'contact', label: 'Contact' },
];

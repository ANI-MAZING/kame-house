import type { Destination } from "./portfolio";

/** Portfolio copy from the supplied resume and personal introduction; original PDF stays outside public/. */
export const sectionNotes: Record<Destination, { title: string; subtitle: string; theme: string }> = {
  home: { title: "The adventure begins", subtitle: "Kame House · Base camp", theme: "moss" },
  about: { title: "About me", subtitle: "Goku’s Childhood Home · The origin story", theme: "rose" },
  projects: { title: "Selected quests", subtitle: "Capsule Corp · Things I build", theme: "moss" },
  experience: { title: "The journey so far", subtitle: "World Tournament · Experience", theme: "ochre" },
  skills: { title: "Skills & abilities", subtitle: "Dende’s Lookout · The developer’s toolkit", theme: "lavender" },
  journal: { title: "Field notes", subtitle: "Time Chamber · Ideas in progress", theme: "ochre" },
  contact: { title: "Let’s build something", subtitle: "Capsule Spaceship · Open a conversation", theme: "rose" },
};

export const aboutDescription = "I’m Aniruddha, a developer building full-stack web products with React, TypeScript, and applied AI. My work spans resume-to-portfolio tools, invoicing SaaS, and developer profiles, with a focus on clear interfaces and dependable systems.";
export const homeProfile = {
  title: "Creative Developer",
  summary: [
    "I’m Aniruddha Gharat — a Creative Developer building products from zero to scale, with a focus on clean UI and reliable full-stack systems.",
    "Passionate about exploring applied AI, blockchain, and new technologies — turning ideas into thoughtful, usable products.",
  ],
  featured: [
    { name: "Orange", href: "https://orangeformac.site", milestone: "Mac file converter · 100+ users" },
    { name: "SendMyBill", href: "https://aniruddhagharat.me/project/sendmybill", milestone: null },
    { name: "GoGym", href: "https://aniruddhagharat.me/project/gogym", milestone: null },
  ],
  builderNote: "Scaling Hyperlane Studio with 5+ clients, alongside 10+ hackathons and 3+ wins.",
  availability: ["Full-time", "Freelance", "Internship"],
};
export const developerSummary = "Aniruddha Gharat builds full-stack web products with React, TypeScript, and applied AI. His products include Orange, a Mac file converter with 100+ users, plus Folio, SendMyBill, GoGym, and Lynk. He worked as a Frontend Engineer Intern at Studio Manasi Doshi and as a Google Student Ambassador, leading workshops on Gemini, LLMs, and RAG. His background includes engineering at VESIT, University of Mumbai, and a second-place finish at the AO Learn hackathon.";
export const interests = ["Full-stack web", "Applied AI", "Developer tools"];
export const education = {
  degree: "Bachelor of Engineering",
  school: "Vivekanand Education Society’s Institute of Technology (VESIT)",
  university: "University of Mumbai",
  location: "Mumbai, India",
  dates: "2022–2026",
};
export const contact = {
  email: "aniruddha.pixels@gmail.com",
  github: "https://github.com/ANI-MAZING",
  linkedin: "https://www.linkedin.com/in/aniruddha-gharat-2024741b4/",
  twitter: "https://x.com/Anirudhgharat",
  website: "https://aniruddhagharat.me/",
};

export { projects } from "./project-catalog";

export const skillCategories = ["All", "Web", "Backend", "Cloud", "AI", "Tools"] as const;
export const skills = [
  { id: "next", name: "Next.js", mark: "N", group: "Web", color: "ink", description: "Responsive landing pages and internal client-management dashboards built with Next.js and TypeScript.", focus: "Frontend applications", related: ["App interfaces", "Accessible components"] },
  { id: "react", name: "React 19", mark: "react", group: "Web", color: "lavender", description: "Interactive full-stack products, live editors, and reusable component-driven interfaces.", focus: "Interface development", related: ["Zustand", "React Hook Form"] },
  { id: "typescript", name: "TypeScript", mark: "TS", group: "Web", color: "blue", description: "Typed interfaces and validated server functions across Folio, SendMyBill, and Lynk.", focus: "Typed applications", related: ["JavaScript ES6+", "HTML5", "CSS3"] },
  { id: "tanstack", name: "TanStack", mark: "T", group: "Web", color: "moss", description: "Full-stack application foundations and server-rendered public pages for Folio and Lynk.", focus: "Full-stack web", related: ["Start", "Router", "Query"] },
  { id: "tailwind", name: "Tailwind CSS", mark: "TW", group: "Web", color: "blue", description: "Utility-based styling and accessible interface primitives for modern web products.", focus: "UI styling", related: ["shadcn/ui", "Radix UI", "Vite"] },
  { id: "node", name: "Node.js", mark: "JS", group: "Backend", color: "moss", description: "Backend services, REST APIs, authentication, and database-backed application logic.", focus: "Backend services", related: ["Express", "REST", "JWT", "Prisma"] },
  { id: "postgres", name: "PostgreSQL", mark: "PG", group: "Backend", color: "blue", description: "Relational data, row-level security, versioned migrations, indexing, and query optimization.", focus: "Relational databases", related: ["SQL", "RLS", "Migrations"] },
  { id: "mongo", name: "MongoDB", mark: "leaf", group: "Backend", color: "moss", description: "User, profile, and portfolio models with GridFS storage for resume PDFs and avatars in Folio.", focus: "Document databases", related: ["Mongoose", "GridFS"] },
  { id: "supabase", name: "Supabase", mark: "SB", group: "Backend", color: "moss", description: "Authentication and PostgreSQL-backed products, including per-user data isolation in SendMyBill.", focus: "Data & authentication", related: ["PostgreSQL", "Auth", "RLS"] },
  { id: "python", name: "Python", mark: "Py", group: "Backend", color: "ochre", description: "A general-purpose language in my programming toolkit, alongside TypeScript, JavaScript, and SQL.", focus: "Programming languages", related: ["Python"] },
  { id: "gemini", name: "Gemini API", mark: "spark", group: "AI", color: "rose", description: "Schema-constrained resume parsing in Folio, with validated outputs and a model fallback chain.", focus: "Applied AI", related: ["Zod", "Schema validation", "Model fallbacks"] },
  { id: "ai-sdk", name: "Vercel AI SDK", mark: "AI", group: "AI", color: "lavender", description: "A toolkit for integrating AI models into web applications and product experiences.", focus: "AI integration", related: ["Vercel AI SDK"] },
  { id: "aws", name: "AWS App Runner", mark: "aws", group: "Cloud", color: "ochre", description: "Application hosting and deployment with AWS App Runner.", focus: "Application deployment", related: ["AWS App Runner"] },
  { id: "docker", name: "Docker", mark: "box", group: "Cloud", color: "lavender", description: "Containers and consistent application environments in the development toolkit.", focus: "Containers", related: ["Docker"] },
  { id: "vercel", name: "Vercel", mark: "V", group: "Cloud", color: "ink", description: "Web application hosting and deployments for modern frontend and full-stack projects.", focus: "Web hosting", related: ["Vercel"] },
  { id: "cloudinary", name: "Cloudinary", mark: "cloud", group: "Cloud", color: "blue", description: "CDN-backed image delivery and optimization that reduced image payloads by 35% during my frontend internship.", focus: "Media delivery", related: ["Image optimization", "CDN"] },
  { id: "git", name: "Git & CI", mark: "branch", group: "Tools", color: "ochre", description: "Version control and automated pull-request checks covering types, linting, unit tests, and production builds.", focus: "Developer workflow", related: ["Git", "GitHub Actions", "Vitest"] },
  { id: "figma", name: "Figma & motion", mark: "Fi", group: "Tools", color: "rose", description: "Translating Figma designs into responsive interfaces with GSAP animations and a consistent visual language.", focus: "Design implementation", related: ["Figma", "GSAP", "Motion"] },
] as const;

export const experience = [
  { id: "01", role: "Frontend Engineer Intern", company: "Studio Manasi Doshi", location: "Mumbai, India", dates: "Jul 2025 – Sep 2025",
    description: "Built responsive landing pages and internal client-management dashboards with Next.js and TypeScript.",
    highlights: ["Implemented Figma designs with GSAP animations running at 60fps.", "Created a reusable, accessible component library for consistent interfaces and faster delivery.", "Reduced dashboard load latency by 40% and image payloads by 35% through database optimization and Cloudinary."],
    tags: ["Next.js", "TypeScript", "GSAP", "Figma", "Cloudinary", "PostgreSQL"] },
  { id: "02", role: "Google Student Ambassador", company: "Google Gemini & generative AI program", location: null, dates: "Aug 2025 – Nov 2025",
    description: "Led workshops for students and professionals on AI-native tools, large language models, and Retrieval-Augmented Generation.",
    highlights: ["Mentored attendees on building with Gemini."], tags: ["Gemini", "Generative AI", "RAG", "Workshops"] },
];

export const awards = [
  { title: "2nd Place · AO Learn", description: "A decentralized interface for training and deploying ML models on Arweave/AO; a hackathon with 30+ teams.", href: "https://aolearn_arlink.ar.io/" },
  { title: "Finalist · Amaravati Quantum Valley", description: "Finalist among 200+ teams. Participated in 10+ hackathons overall.", href: null },
];

/** Milestone notes from the supplied events and Orange release details; no dates invented. */
export const journal = [
  { id: "01", title: "Shipping Orange for Mac", category: "Product", image: "/images/projects/orange-hero.png", excerpt: "From a drag-and-convert idea to a native Mac app used by 100+ people.", body: "Built and shipped Orange as a menu-bar file converter: drag a file, press a trigger key, and release over a format on the radial wheel. Conversion stays on the device, using native macOS frameworks and optional ffmpeg or LibreOffice helpers. Releases v1.0.0 and v1.0.1 added DMG distribution, Sparkle updates, XCTest conversion checks, and macOS CI.", href: "https://orangeformac.site", linkLabel: "Explore Orange" },
  { id: "02", title: "Launching Hyperlane Studio", category: "Business", image: "/images/journal/event-1.png", excerpt: "A product-first development studio for startups, SaaS, and AI products.", body: "Founded Hyperlane Studio to bring design and development together, building websites and scalable digital products with a focus on clarity and conversion. The journey now includes work with 5+ clients, from UX decisions through deployment.", href: "https://www.hyperlanestudio.in", linkLabel: "Visit the studio" },
  { id: "03", title: "Reaching the AQVH finals", category: "Education", image: "/images/journal/event-2.jpeg", excerpt: "Our team advanced to the Amaravati Quantum Valley Hackathon finals among 200+ competing groups.", body: "Built QKD Xplore, an educational virtual lab that makes Quantum Key Distribution easier to understand through 3D animations and real-time protocol simulations. I worked on the product design, interactive visualizations, and development, helping turn an abstract quantum concept into an approachable learning experience.", href: "https://qkd-xplore.onrender.com/", linkLabel: "Explore QKD Xplore" },
  { id: "04", title: "Mentoring with Google GenAI", category: "Volunteering", image: "/images/journal/event-3.jpg", excerpt: "Helping students and colleagues explore Gemini and generative AI through hands-on workshops.", body: "Volunteered as a mentor during the Google Student Ambassador program, guiding students and colleagues on using Gemini and generative AI tools. The workshops covered AI-native tools, large language models, and Retrieval-Augmented Generation, with a focus on helping attendees start building.", href: null, linkLabel: null },
];

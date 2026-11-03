import type { Destination } from "./portfolio";

/** Replace these sample entries and links with your own content. */
export const sectionNotes: Record<Destination, { title: string; subtitle: string; theme: string }> = {
  home: { title: "The adventure begins", subtitle: "Kame House · Base camp", theme: "moss" },
  about: { title: "About me", subtitle: "Goku’s Childhood Home · The origin story", theme: "rose" },
  projects: { title: "Selected quests", subtitle: "Capsule Corp · Things I build", theme: "moss" },
  experience: { title: "The journey so far", subtitle: "World Tournament · Experience", theme: "ochre" },
  skills: { title: "Skills & abilities", subtitle: "Dende’s Lookout · The developer’s toolkit", theme: "lavender" },
  journal: { title: "Field notes", subtitle: "Time Chamber · Ideas in progress", theme: "ochre" },
  contact: { title: "Let’s build something", subtitle: "Capsule Spaceship · Open a conversation", theme: "rose" },
};

export const aboutDescription = "I’m a developer building thoughtful web experiences, cloud systems, and applied AI tools. I enjoy turning complex ideas into useful interfaces—and learning something new with every build.";

export const contact = {
  email: "hello@example.com",
  github: "https://example.com",
  linkedin: "https://example.com",
};

export const projects = [
  { id: "01", title: "Cloud Console", kind: "cloud", description: "A workspace for bringing cloud resources, workflows, and useful insights into one clear view.", tags: ["Next.js", "TypeScript", "AWS"], href: "https://example.com" },
  { id: "02", title: "AI Research Studio", kind: "spark", description: "An experimental interface for exploring ideas, organizing knowledge, and working with AI.", tags: ["React", "Applied AI", "Python"], href: "https://example.com" },
  { id: "03", title: "Realtime Workspace", kind: "code", description: "A collaborative product concept with a considered interface and responsive interactions.", tags: ["TypeScript", "React", "Cloud"], href: "https://example.com" },
] as const;

export const skills = [
  { id: "next", name: "Next.js", mark: "N", group: "Web", color: "ink", description: "Full-stack web experiences, from thoughtful interfaces to server-rendered pages.", focus: "Full-stack web" },
  { id: "typescript", name: "TypeScript", mark: "TS", group: "Web", color: "blue", description: "Clear types and dependable interfaces that make growing codebases easier to work with.", focus: "Typed applications" },
  { id: "react", name: "React", mark: "react", group: "Web", color: "lavender", description: "Reusable components, interactive interfaces, and thoughtful application state.", focus: "Interface development" },
  { id: "node", name: "Node.js", mark: "JS", group: "Web", color: "moss", description: "JavaScript services, APIs, and the tooling behind modern web applications.", focus: "Backend services" },
  { id: "aws", name: "AWS", mark: "aws", group: "Cloud", color: "ochre", description: "Building blocks for hosting applications, storing data, and connecting services.", focus: "Cloud infrastructure" },
  { id: "cloud", name: "Cloud systems", mark: "cloud", group: "Cloud", color: "blue", description: "Designing how applications are deployed, connected, observed, and scaled.", focus: "Systems & deployment" },
  { id: "docker", name: "Docker", mark: "box", group: "Cloud", color: "lavender", description: "Consistent application environments and portable services through containers.", focus: "Containers" },
  { id: "ai", name: "Applied AI", mark: "spark", group: "AI", color: "rose", description: "Useful AI features built around real workflows, clear interfaces, and evaluation.", focus: "AI-powered products" },
  { id: "python", name: "Python", mark: "Py", group: "AI", color: "moss", description: "Prototyping, automation, and connecting data with practical AI workflows.", focus: "Automation & experiments" },
  { id: "git", name: "Git", mark: "branch", group: "Web", color: "ochre", description: "Small, reviewable changes and collaborative development with version control.", focus: "Developer workflow" },
] as const;

export const experience = [
  { id: "01", role: "Your latest role", company: "Company or team", dates: "Start — Present", description: "A short overview of your role, the problems you worked on, and the impact you made.", tags: ["Responsibilities", "Key technologies"] },
  { id: "02", role: "An earlier chapter", company: "Company or project", dates: "Start — End", description: "Add a meaningful milestone, a collaboration, or a project that helped shape your journey.", tags: ["Collaboration", "What you learned"] },
  { id: "03", role: "Where it started", company: "Learning or education", dates: "Your dates", description: "A place for education, an internship, independent work, or your first steps into development.", tags: ["Foundations", "Exploration"] },
];

export const journal = [
  { id: "01", title: "Notes from the cloud", category: "Cloud & systems", excerpt: "A space for observations from building and connecting things on the web.", body: "Your notes, diagrams, and lessons can live here. Replace this sample with a short article or a link to your writing." },
  { id: "02", title: "Shipping with intent", category: "Design & development", excerpt: "Small decisions, thoughtful interfaces, and the details that make a product feel right.", body: "Use this entry for a project reflection, a useful pattern, or something you learned while bringing an idea to life." },
  { id: "03", title: "Applied AI, thoughtfully", category: "Experiments", excerpt: "Exploring where AI can make a workflow simpler, clearer, or more useful.", body: "A place for experiments, discoveries, and open questions. Add your own write-up and supporting links when ready." },
];

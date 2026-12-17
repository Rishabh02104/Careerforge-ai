export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Remote";
  salary: string;
  matchScore: number;
  logo: string;
  color: string;
  description: string;
  requiredSkills: string[];
  yourSkills: string[];
  missingSkills: string[];
  experience: string;
  category: string;
  applyUrl: string;
}

const JOBS: Omit<Job, "yourSkills" | "missingSkills" | "matchScore">[] = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "Stripe",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$140K - $180K",
    logo: "💳",
    color: "#635bff",
    description: "Join Stripe's frontend team to build the financial infrastructure of the internet. You'll work on highly scalable React applications used by millions of businesses worldwide.",
    requiredSkills: ["React", "TypeScript", "GraphQL", "Node.js", "CSS-in-JS"],
    experience: "4+ years",
    category: "Frontend",
    applyUrl: "https://stripe.com/jobs",
  },
  {
    id: "2",
    title: "Full Stack Engineer",
    company: "Vercel",
    location: "Remote",
    type: "Remote",
    salary: "$130K - $170K",
    logo: "▲",
    color: "#ffffff",
    description: "Build the tools that millions of developers use to deploy and scale their applications. Work on Next.js, edge computing, and developer experience at scale.",
    requiredSkills: ["Next.js", "TypeScript", "React", "Go", "Rust"],
    experience: "3+ years",
    category: "Full Stack",
    applyUrl: "https://vercel.com/careers",
  },
  {
    id: "3",
    title: "Software Engineer II",
    company: "Anthropic",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$160K - $220K",
    logo: "🤖",
    color: "#d97706",
    description: "Help build safe and beneficial AI systems. Work on Claude's capabilities, safety research tooling, and the infrastructure powering next-generation AI.",
    requiredSkills: ["Python", "TypeScript", "React", "ML Basics", "Distributed Systems"],
    experience: "3+ years",
    category: "AI/ML",
    applyUrl: "https://anthropic.com/careers",
  },
  {
    id: "4",
    title: "React Developer",
    company: "Linear",
    location: "Remote",
    type: "Remote",
    salary: "$120K - $160K",
    logo: "📐",
    color: "#5e6ad2",
    description: "Join Linear to build the next generation of project management tools. Work on a fast, keyboard-first product that engineering teams love.",
    requiredSkills: ["React", "TypeScript", "CSS", "Performance Optimization"],
    experience: "2+ years",
    category: "Frontend",
    applyUrl: "https://linear.app/careers",
  },
  {
    id: "5",
    title: "Backend Engineer",
    company: "PlanetScale",
    location: "Remote",
    type: "Remote",
    salary: "$130K - $170K",
    logo: "🪐",
    color: "#f43f5e",
    description: "Build the database platform that powers the next generation of applications. Work on distributed database systems, developer tooling, and API design.",
    requiredSkills: ["Go", "MySQL", "Kubernetes", "Distributed Systems", "gRPC"],
    experience: "4+ years",
    category: "Backend",
    applyUrl: "https://planetscale.com/careers",
  },
  {
    id: "6",
    title: "Product Engineer",
    company: "Raycast",
    location: "Remote",
    type: "Remote",
    salary: "$110K - $150K",
    logo: "⚡",
    color: "#ff6363",
    description: "Build Raycast extensions and the core product experience. Shape how developers interact with their tools through a fast, extensible launcher.",
    requiredSkills: ["React", "TypeScript", "Swift", "macOS APIs"],
    experience: "2+ years",
    category: "Full Stack",
    applyUrl: "https://raycast.com/careers",
  },
  {
    id: "7",
    title: "Frontend Engineer",
    company: "Figma",
    location: "New York, NY",
    type: "Full-time",
    salary: "$145K - $190K",
    logo: "🎨",
    color: "#a259ff",
    description: "Build the design tool used by millions of designers and developers. Work on complex rendering, real-time collaboration, and plugin systems.",
    requiredSkills: ["TypeScript", "React", "WebGL", "Canvas API", "WebSockets"],
    experience: "3+ years",
    category: "Frontend",
    applyUrl: "https://figma.com/careers",
  },
  {
    id: "8",
    title: "Software Engineer",
    company: "Supabase",
    location: "Remote",
    type: "Remote",
    salary: "$120K - $160K",
    logo: "⚡",
    color: "#3ecf8e",
    description: "Build the open-source Firebase alternative. Work on PostgreSQL tooling, real-time subscriptions, edge functions, and developer experience.",
    requiredSkills: ["TypeScript", "React", "PostgreSQL", "Go", "Deno"],
    experience: "2+ years",
    category: "Full Stack",
    applyUrl: "https://supabase.com/careers",
  },
];


const requirements = [...new Set(JOBS.flatMap(job => job.requiredSkills))];

export function findSkills(text: string) {
  return requirements.filter(skill =>
    new RegExp("\\b" + skill.replaceAll(".", "\\.") + "\\b", skill === "Go" ? "" : "i").test(text)
  );
}

export function matchJobs(skills: string[]): Job[] {
  return JOBS.map(job => {
    const yourSkills = job.requiredSkills.filter(skill => skills.includes(skill));
    const missingSkills = job.requiredSkills.filter(skill => !skills.includes(skill));
    return {...job, yourSkills, missingSkills, matchScore: Math.round(100 * yourSkills.length / job.requiredSkills.length)};
  });
}

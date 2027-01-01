export type GenreId =
  | "fde" | "agentic" | "ai" | "data" | "devops" | "security" | "science" | "backend" | "frontend" | "salesforce";

/** A tech job. `name` is its field, `word` the short form, `trend` the reported demand with where it was read. */
export type Genre = {
  id: GenreId;
  job: string;
  name: string;
  word: string;
  does: string;
  trend: string;
  source: [name: string, url: string];
  tint: string;
  dot: string;
};

export type Video = { id: string; title: string; channel: string; about: string; genre?: GenreId };

// The ten jobs, ordered by the growth each source reports. Read on 1 January 2027: check the numbers again when they age.
export const genres: Genre[] = [
  {
    id: "fde",
    job: "Forward deployed engineer",
    name: "Forward deployed",
    word: "FDE",
    does: "Builds beside the customer until the product works.",
    trend: "Job posts up more than 60-fold since January 2025.",
    source: ["Revelio Labs", "https://www.reveliolabs.com/news/tech/forward-deployed-engineer-jobs-salary"],
    tint: "#ffdec4",
    dot: "#f87920",
  },
  {
    id: "agentic",
    job: "Agentic AI engineer",
    name: "Agentic AI",
    word: "Agentic AI",
    does: "Builds AI that plans, uses tools and finishes a task.",
    trend: "Demand in India up 260% in 2026.",
    source: ["CIEL HR, in Business Today", "https://www.businesstoday.in/jobs/story/ai-job-shift-agentic-ai-engineers-emerge-as-the-hottest-tech-hire-demand-up-260-percent-553968-2026-09-08"],
    tint: "#fde0ec",
    dot: "#d6458b",
  },
  {
    id: "ai",
    job: "AI engineer",
    name: "AI",
    word: "AI",
    does: "Turns language models into features people can use.",
    trend: "Job posts up 157% since January 2025.",
    source: ["Revelio Labs", "https://www.reveliolabs.com/news/tech/forward-deployed-engineer-jobs-salary"],
    tint: "#eadbfa",
    dot: "#9c63d5",
  },
  {
    id: "data",
    job: "Data engineer",
    name: "Data engineering",
    word: "Data",
    does: "Builds the pipelines every report depends on.",
    trend: "Hiring up 32% in a year at global tech centres in India.",
    source: ["foundit, June 2026", "https://www.foundit.in/career-advice/wp-content/uploads/2026/07/foundit-Insights-Tracker-June26-Trends-2.pdf"],
    tint: "#eee0da",
    dot: "#a5694f",
  },
  {
    id: "devops",
    job: "Cloud and DevOps engineer",
    name: "Cloud and DevOps",
    word: "DevOps",
    does: "Gets code to production and keeps it running.",
    trend: "DevOps hiring up 29% in a year at global tech centres in India.",
    source: ["foundit, June 2026", "https://www.foundit.in/career-advice/wp-content/uploads/2026/07/foundit-Insights-Tracker-June26-Trends-2.pdf"],
    tint: "#ffe4af",
    dot: "#e9a126",
  },
  {
    id: "security",
    job: "Cybersecurity engineer",
    name: "Security",
    word: "Security",
    does: "Finds the way in before an attacker does.",
    trend: "Hiring up 27% in a year at global tech centres in India.",
    source: ["foundit, June 2026", "https://www.foundit.in/career-advice/wp-content/uploads/2026/07/foundit-Insights-Tracker-June26-Trends-2.pdf"],
    tint: "#fde2df",
    dot: "#e0483e",
  },
  {
    id: "science",
    job: "Data scientist",
    name: "Data science",
    word: "ML",
    does: "Uses statistics and code to answer business questions.",
    trend: "US jobs expected to grow 35% by 2035.",
    source: ["US Bureau of Labor Statistics", "https://www.bls.gov/ooh/math/data-scientists.htm"],
    tint: "#dfe3fd",
    dot: "#5b6bd6",
  },
  {
    id: "backend",
    job: "Backend developer",
    name: "Backend",
    word: "Backend",
    does: "Writes the servers, APIs and databases behind an app.",
    trend: "US software developer and tester jobs expected to grow 10% by 2035.",
    source: ["US Bureau of Labor Statistics", "https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm"],
    tint: "#d0f4d8",
    dot: "#13af37",
  },
  {
    id: "frontend",
    job: "Frontend developer",
    name: "Frontend",
    word: "Frontend",
    does: "Builds the part of the app that people see and touch.",
    trend: "US web developer and designer jobs expected to grow 5% by 2035.",
    source: ["US Bureau of Labor Statistics", "https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm"],
    tint: "#e6f3fe",
    dot: "#0075de",
  },
  {
    id: "salesforce",
    job: "Salesforce developer",
    name: "Salesforce",
    word: "Salesforce",
    does: "Shapes Salesforce around how a company sells.",
    trend: "Java, Salesforce and Agile are nearly a third of IT roles in India.",
    source: ["Randstad, in Greater Kashmir", "https://www.greaterkashmir.com/latest-news/demand-for-ai-governance-cybersecurity-roles-in-india-shows-a-notable-surge-report/"],
    tint: "#d0efed",
    dot: "#259b93",
  },
];

// shortcut: picked by hand, replace with the YouTube Data API once there is a key
// Each row: YouTube id, short title, channel, one line about it.
const picks: Record<GenreId, [string, string, string, string][]> = {
  frontend: [
    ["8aGhZQkoFbQ", "What the heck is the event loop anyway?", "JSConf", "Philip Roberts shows how JavaScript runs one thing at a time and still feels busy."],
    ["SqcY0GlETPk", "React tutorial for beginners", "Programming with Mosh", "Components, props and state from an empty project."],
    ["Tn6-PIqc4UM", "React in 100 seconds", "Fireship", "The idea behind React, in less time than npm install."],
    ["30LWjhZzg50", "Learn TypeScript", "freeCodeCamp.org", "A full course on adding types to the JavaScript you already write."],
    ["rg7Fvvl3taU", "Learn CSS grid the easy way", "Kevin Powell", "Grid explained by building a real layout."],
    ["PkZNo7MFNFg", "Learn JavaScript", "freeCodeCamp.org", "The language from the first variable, in one sitting."],
    ["OXGznpKZ_sA", "CSS for beginners", "freeCodeCamp.org", "A full course from selectors to finished layouts."],
  ],
  backend: [
    ["i53Gi_K3o7I", "20 system design concepts in 10 minutes", "NeetCode", "The words every system design interview expects, explained fast."],
    ["Oe421EPjeBE", "Node.js and Express.js", "freeCodeCamp.org", "A full course on writing servers in JavaScript."],
    ["SccSCuHhOw0", "Learn Express in 35 minutes", "Web Dev Simplified", "Routes, middleware and rendering without the detours."],
    ["HXV3zeQKqGY", "SQL full course", "freeCodeCamp.org", "Tables, joins and queries for people who have never written one."],
    ["W2Z7fbCLSTw", "7 database paradigms", "Fireship", "Key-value, document, graph and the rest, and when each one fits."],
    ["qw--VYLpxG4", "Learn PostgreSQL", "freeCodeCamp.org", "A beginner course on the database most teams end up using."],
    ["ztHopE5Wnpc", "Database design", "freeCodeCamp.org", "How to plan tables and relationships before you create them."],
  ],
  salesforce: [
    ["ULtAw8EAUoM", "Apex for beginners: programming concepts", "Proper Salesforce Tutorials", "Start here if you have never written Apex."],
    ["7hbaoMtp4pU", "LWC master class, episode 1", "Coding With The Force", "What Lightning Web Components are and when to use them."],
    ["oXFzSHAlxe8", "Your first Apex program", "CRM Tutorials Library", "Write it, save it and run it, step by step."],
    ["F0PHdBzoIdU", "Aloha! Apex, part 1", "SFDC Stop", "The opening part of a friendly Apex series."],
    ["4stK151g6Cc", "Learn Apex in 10 minutes", "CodeIsha Training Centre", "A short beginner lesson with one simple example."],
    ["rzdMEiNhMNc", "Lightning Web Components crash course", "asat", "A single-video tour of LWC."],
  ],
  ai: [
    ["kCc8FmEb1nY", "Let’s build GPT: from scratch, in code", "Andrej Karpathy", "Write a working transformer line by line and watch it learn to talk like Shakespeare."],
    ["wjZofJX0v4M", "Transformers, the tech behind LLMs", "3Blue1Brown", "What happens inside a language model, drawn out."],
    ["zjkBMFhNj_g", "Intro to large language models", "Andrej Karpathy", "A one-hour talk for people who have not trained one."],
    ["eMlx5fFNoYc", "Attention in transformers, step by step", "3Blue1Brown", "Queries, keys and values, one picture at a time."],
    ["7xTGNNLPyMI", "Deep dive into LLMs like ChatGPT", "Andrej Karpathy", "How models like ChatGPT are made and how to think about them."],
    ["aircAruvnKk", "But what is a neural network?", "3Blue1Brown", "The classic first chapter on deep learning."],
    ["LCEmiRjPEtQ", "Software is changing (again)", "Y Combinator", "Andrej Karpathy on writing software in the era of AI."],
    ["VMj-3S1tku0", "Neural networks and backpropagation", "Andrej Karpathy", "Build micrograd and see where gradients come from."],
  ],
  fde: [
    ["j4AJfWmg9dE", "What does an FDE actually do?", "Kris Diallo", "The day-to-day work behind the title."],
    ["Byv311hdoHE", "The dirty secret of forward deployed engineering", "AI Engineer", "Natalie Meurer of Sierra on what the job has become."],
    ["zN0jOR7Bwx0", "The Palantir FDE model", "JODA", "Kevin Bai on why he thinks FDEs win enterprise customers."],
    ["AD-EmZ3v6-g", "How forward deployed engineering is done", "AI LABS", "The role explained through the work itself."],
    ["WfCa3aE6DQs", "What is a forward deployed engineer?", "Coursera", "A short introduction to the role."],
    ["5G46l8GLaEE", "FDEs explained for beginners", "The Data and AI Guy", "What the role is, without assuming you have heard of it."],
    ["UiO735D6Z4E", "FDE skills and technical roadmap", "santosh dataclass", "What to learn if you want this job."],
  ],
  devops: [
    ["3c-iBn73dDE", "Docker in 3 hours", "TechWorld with Nana", "A full beginner course on containers."],
    ["gAkwW2tuIqE", "Docker in 7 easy steps", "Fireship", "Put a Node app in a container, start to finish."],
    ["X48VuDVv0do", "Kubernetes in 4 hours", "TechWorld with Nana", "A full beginner course on running containers at scale."],
    ["scEDHsr3APg", "CI/CD in 100 seconds", "Fireship", "Why every push should test and ship itself."],
    ["R8_veQiYBjI", "GitHub Actions basics", "TechWorld with Nana", "Core concepts and a CI/CD pipeline with Docker."],
    ["RGOj5yH7evk", "Git and GitHub crash course", "freeCodeCamp.org", "Commits, branches and pull requests for beginners."],
    ["l5k1ai_GBDE", "Terraform in 15 minutes", "TechWorld with Nana", "What infrastructure as code means and how Terraform does it."],
    ["PziYflu8cB8", "Kubernetes in 100 seconds", "Fireship", "The short version of the long story."],
  ],
  agentic: [
    ["FwOTs4UxQS4", "AI agents, clearly explained", "Jeff Su", "What makes an agent different from a chatbot, without the jargon."],
    ["F8NKVhkZZWI", "What are AI agents?", "IBM Technology", "The idea and its parts, on a whiteboard."],
    ["D7_ipDqhtwk", "How we build effective agents", "AI Engineer", "Barry Zhang of Anthropic on when to build an agent and when not to."],
    ["7j_NE6Pjv-E", "Model Context Protocol, clearly explained", "Greg Isenberg", "What MCP is and why it matters for agents that use tools."],
    ["LP5OCa20Zpg", "Tips for building AI agents", "Anthropic", "Advice from people who build them for a living."],
    ["8kMaTybvDUw", "12-factor agents", "AI Engineer", "Dex Horthy of HumanLayer on patterns for LLM apps you can rely on."],
    ["jGg_1h0qzaM", "LangGraph for beginners", "freeCodeCamp.org", "A full course on building agents in Python."],
  ],
  data: [
    ["qWru-b6m030", "How data engineering works", "AltexSoft", "What the job is and where it sits in a company."],
    ["PHsC_t0j1dU", "Data engineering for beginners", "freeCodeCamp.org", "A full first course on the job."],
    ["kGT4PcTEPP8", "What is a data pipeline?", "ByteByteGo", "How data travels from where it is made to where it is used."],
    ["v_uodKAywXA", "Learn Apache Spark in 10 minutes", "Darshil Parmar", "A step-by-step start with Spark."],
    ["5peQThvQmQk", "Learn Apache Airflow in 10 minutes", "Darshil Parmar", "Schedule and watch over your pipelines."],
    ["uvb00oaa3k8", "Kafka in 100 seconds", "Fireship", "Event streaming, in less time than a coffee."],
    ["_C8kWso4ne4", "PySpark tutorial", "freeCodeCamp.org", "Spark from Python, from the beginning."],
  ],
  security: [
    ["inWWhr5tnEA", "What is cyber security?", "Simplilearn", "The field in seven minutes."],
    ["jq_LZ1RFPfU", "Security architecture: five principles", "IBM Technology", "Five rules to follow, and one to avoid."],
    ["ciNHn38EyRc", "Running an SQL injection attack", "Computerphile", "Watch a classic attack happen, then learn why it works."],
    ["KiEptGbnEBc", "How to pass the Security+ exam", "Professor Messer", "How to prepare for SY0-701, a common first certificate."],
    ["fNzpcB7ODxQ", "Ethical hacking in 12 hours", "The Cyber Mentors", "A full course on attacking systems with permission."],
    ["2_lswM1S264", "Web app penetration testing", "freeCodeCamp.org", "A beginner course on testing websites for holes."],
    ["3Kq1MIfTWCE", "Network penetration testing", "freeCodeCamp.org", "A full beginner course, recorded in 2019."],
  ],
  science: [
    ["Gv9_4yMHFhI", "A gentle introduction to machine learning", "StatQuest with Josh Starmer", "The main ideas, before any maths."],
    ["ua-CiDNNj30", "Learn data science", "freeCodeCamp.org", "A full course for people starting from zero."],
    ["LHBE6Q9XlzI", "Python for data science", "freeCodeCamp.org", "Python, pandas, NumPy and Matplotlib."],
    ["xxpc-HPKN28", "Statistics: a full university course", "freeCodeCamp.org", "The maths a data scientist leans on."],
    ["eMOA1pPVUc4", "Real data science tasks with pandas", "Keith Galli", "Answer practical questions from real-world data."],
    ["i_LwzRVP7bg", "Machine learning for everybody", "freeCodeCamp.org", "A full course that starts at the beginning."],
    ["E0Hmnixke2g", "Every ML algorithm in 17 minutes", "Infinite Codes", "A quick map of the main algorithms."],
  ],
};

export const videos: Video[] = genres.flatMap((g) =>
  picks[g.id].map(([id, title, channel, about]) => ({ id, title, channel, about, genre: g.id })),
);

export const findVideo = (id: string) => videos.find((v) => v.id === id);
/** Undefined only for a video from outside the catalog whose title names no job. */
export const genreOf = (video: Video) => genres.find((g) => g.id === video.genre);
export const inGenre = (id: GenreId) => videos.filter((v) => v.genre === id);

/** One video to start each job with. */
export const topTen = genres.map((g) => inGenre(g.id)[0]);

export function search(query: string): Video[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return videos.filter((v) => {
    const { job, name, word } = genreOf(v)!;
    const text = `${v.title} ${v.channel} ${v.about} ${job} ${name} ${word}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export const poster = (id: string, size: "card" | "wide" = "card") =>
  `https://i.ytimg.com/vi/${id}/${size === "card" ? "hqdefault" : "maxresdefault"}.jpg`;

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  filterGroup: "Cloud & Edge" | "AI & DevTools" | "Fintech";
  stack: string;
  year: string;
  image: string;
  tiltDeg: number;
  clipColor: "#269aed" | "#fd5d5c" | "#fac900" | "#84cc16";
  clipPosition: "top-center" | "top-left" | "top-right";
  summary: string;
  architecture: string[];
  metrics: { label: string; value: string }[];
}

export interface StatNote {
  value: string;
  label: string;
  sublabel: string;
  tiltDeg: number;
  foldColor: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  bgColor: string;
  badgeColor: string;
  icon: "globe" | "spark" | "cloud" | "layers" | "cpu";
}

export interface ReviewItem {
  quote: string;
  author: string;
  role: string;
  tag: string;
  bgColor: string;
  tiltDeg: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const STATS_NOTES: StatNote[] = [
  {
    value: "8+",
    label: "Years Shipping",
    sublabel: "Production web & cloud builds",
    tiltDeg: -3,
    foldColor: "#e0fd72",
  },
  {
    value: "12+",
    label: "AI & Data Systems",
    sublabel: "Custom LLM & agent pipelines",
    tiltDeg: 2.5,
    foldColor: "#bbdafe",
  },
  {
    value: "40+",
    label: "Shipped Launches",
    sublabel: "Startups to enterprise teams",
    tiltDeg: -2,
    foldColor: "#f3ea9a",
  },
  {
    value: "99.9%",
    label: "Uptime Focus",
    sublabel: "Observable, resilient codebases",
    tiltDeg: 3,
    foldColor: "#c7f8d9",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "pulsecloud",
    title: "PulseCloud",
    category: "Cloud Platform",
    filterGroup: "Cloud & Edge",
    stack: "Next.js",
    year: "2026",
    image: "/images/project-pulsecloud.jpg",
    tiltDeg: -2.4,
    clipColor: "#269aed",
    clipPosition: "top-center",
    summary:
      "Multi-region telemetry and cloud orchestration console engineered for SaaS infrastructure teams needing sub-second visibility.",
    architecture: [
      "Next.js App Router dashboard with streaming React Server Components",
      "Go ingestion workers handling 120k telemetry events per second",
      "Zero-downtime deployment pipelines with automated canary rollbacks",
    ],
    metrics: [
      { label: "Query Latency", value: "38ms" },
      { label: "Uptime SLA", value: "99.98%" },
      { label: "Active Tenants", value: "14.2k" },
    ],
  },
  {
    id: "kinetix",
    title: "Kinetix AI",
    category: "AI Copilot",
    filterGroup: "AI & DevTools",
    stack: "TypeScript",
    year: "2026",
    image: "/images/project-kinetix.jpg",
    tiltDeg: 1.8,
    clipColor: "#fd5d5c",
    clipPosition: "top-center",
    summary:
      "Visual workflow studio for building, evaluating, and shipping production LLM agent graphs with live dataset tracing.",
    architecture: [
      "Node-graph runtime built in TypeScript with deterministic replay",
      "Python evaluation workers running automated regression suites",
      "Streaming token inspector with prompt-version diffing",
    ],
    metrics: [
      { label: "Eval Speedup", value: "4.6x" },
      { label: "Daily Runs", value: "280k" },
      { label: "Model Latency", value: "-42%" },
    ],
  },
  {
    id: "nodekit",
    title: "NodeKit",
    category: "DevTools SDK",
    filterGroup: "AI & DevTools",
    stack: "Rust",
    year: "2026",
    image: "/images/project-nodekit.jpg",
    tiltDeg: -2.2,
    clipColor: "#fac900",
    clipPosition: "top-center",
    summary:
      "Open-source hardware prototyping SDK and visual pinout toolkit bridging embedded Wi-Fi/BLE boards with browser dashboards.",
    architecture: [
      "Rust core compiled to WebAssembly for zero-install browser flashing",
      "WebSerial & WebBluetooth live telemetry bridge",
      "Interactive schematic & modular port mapper UI",
    ],
    metrics: [
      { label: "Flash Time", value: "1.9s" },
      { label: "Bundle Size", value: "44KB" },
      { label: "GitHub Stars", value: "6.4k" },
    ],
  },
  {
    id: "gridos",
    title: "GridOS",
    category: "Edge Telemetry",
    filterGroup: "Cloud & Edge",
    stack: "React",
    year: "2026",
    image: "/images/project-gridos.jpg",
    tiltDeg: 2.3,
    clipColor: "#84cc16",
    clipPosition: "top-center",
    summary:
      "Fleet control software and companion OS interface for distributed edge-compute nodes running real-time vision workloads.",
    architecture: [
      "Real-time WebSocket mesh topology view in React + Canvas 2D",
      "Encrypted WireGuard node provisioning & OTA firmware updates",
      "Automated thermal and bandwidth anomaly alerting",
    ],
    metrics: [
      { label: "Nodes Managed", value: "8,500+" },
      { label: "OTA Success", value: "99.7%" },
      { label: "Sync Overhead", value: "<2MB" },
    ],
  },
  {
    id: "orbitpay",
    title: "OrbitPay",
    category: "Fintech API",
    filterGroup: "Fintech",
    stack: "Node.js",
    year: "2026",
    image: "/images/project-orbitpay.jpg",
    tiltDeg: -1.9,
    clipColor: "#269aed",
    clipPosition: "top-center",
    summary:
      "Low-latency contactless payment gateway and hardware terminal SDK supporting instant multi-currency settlement.",
    architecture: [
      "Idempotent Node.js & Postgres double-entry ledger engine",
      "Hardware-attested NFC token verification pipeline",
      "Developer-first webhook debugger and sandbox simulator",
    ],
    metrics: [
      { label: "Auth Time", value: "110ms" },
      { label: "Throughput", value: "3.2k TPS" },
      { label: "Integration", value: "15 mins" },
    ],
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "fullstack",
    title: "Full-Stack Web Apps",
    description:
      "Production React, Next.js, and TypeScript platforms engineered for speed, SEO, and clean maintainability.",
    bgColor: "#fbe7e3",
    badgeColor: "#fd5d5c",
    icon: "globe",
  },
  {
    id: "ai-engineering",
    title: "AI & LLM Engineering",
    description:
      "Custom RAG pipelines, tool-calling agents, eval harnesses, and streaming copilots built for real workloads.",
    bgColor: "#bbdafe",
    badgeColor: "#269aed",
    icon: "spark",
  },
  {
    id: "cloud-devops",
    title: "Cloud & Infrastructure",
    description:
      "Scalable APIs, serverless workers, Postgres data layers, CI/CD, and observability baked in from day one.",
    bgColor: "#f3ea9a",
    badgeColor: "#b09729",
    icon: "cloud",
  },
  {
    id: "design-systems",
    title: "Product Design Systems",
    description:
      "Tokenized Tailwind & component libraries that keep engineering teams shipping cohesive interfaces fast.",
    bgColor: "#c7f8d9",
    badgeColor: "#34c75a",
    icon: "layers",
  },
  {
    id: "interactive-edge",
    title: "Interactive & Edge Builds",
    description:
      "Playful tactile micro-interactions, Canvas 2D visualizations, and WebAssembly/hardware companion apps.",
    bgColor: "#e2dcfd",
    badgeColor: "#658db2",
    icon: "cpu",
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    quote:
      "dev.78 took our cloud console from slow prototypes to a rock-solid Next.js platform in six weeks—and made it genuinely fun to use.",
    author: "Ayesha K.",
    role: "CTO, PulseCloud",
    tag: "Cloud Platform",
    bgColor: "#ffffff",
    tiltDeg: -2,
  },
  {
    quote:
      "Rare mix of systems-level engineering rigor and playful product craft. Our AI workflow studio cut latency by 42% before launch.",
    author: "Daniel R.",
    role: "Founder, Kinetix AI",
    tag: "AI Engineering",
    bgColor: "#f3ea9a",
    tiltDeg: 1.5,
  },
  {
    quote:
      "Every milestone landed with clean TypeScript, automated tests, and zero drama. Easily the sharpest technical partner we have worked with.",
    author: "Sarah M.",
    role: "VP Product, OrbitPay",
    tag: "Fintech API",
    bgColor: "#e5f2fa",
    tiltDeg: -1.5,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "What kind of software does dev.78 build?",
    answer:
      "We build full-stack web applications, AI-powered products, developer tools, cloud backends, and high-craft interactive frontends using React, Next.js, TypeScript, Node.js, Go, and Python.",
  },
  {
    question: "How fast can we go from kickoff to a working v1?",
    answer:
      "Most focused MVPs and product rebuilds ship an interactive staging build within 2 weeks and reach production launch in 4 to 8 weeks with weekly demos.",
  },
  {
    question: "Do you handle both UI engineering and backend architecture?",
    answer:
      "Yes. Every engagement covers database schema design, APIs, authentication, cloud deployment, and pixel-accurate responsive UI—no handoff gaps.",
  },
  {
    question: "Can you plug into our existing engineering team?",
    answer:
      "Absolutely. We regularly embed with internal product and platform teams via GitHub PRs, Linear/Jira sprints, and shared design-token libraries.",
  },
  {
    question: "How do we get started with dev.78?",
    answer:
      "Send us a quick note about what you are shipping, your target timeline, and stack preferences. We will reply within 24 hours with a concrete technical plan.",
  },
];

// Everything the home page says that isn't a case study.
// The case studies themselves live in lib/contentMapper.ts.

export const EMAIL = "jeff.chow93@gmail.com";
export const LINKEDIN = "https://linkedin.com/in/jeffzchow";

export const HEADLINE = "I find the product hiding inside a messy customer problem.";

export type Reader = "recruiter" | "product-leader" | "designer" | "engineer" | "founder";

/** Who is reading. A reader never changes the facts: it reorders the four stories and adds one line to each. */
export const readers: { id: Reader; name: string; order: string[] }[] = [
  { id: "recruiter", name: "a recruiter", order: ["salient", "globality", "productbot", "meed"] },
  { id: "product-leader", name: "a product leader", order: ["salient", "meed", "productbot", "globality"] },
  { id: "designer", name: "a designer", order: ["meed", "globality", "salient", "productbot"] },
  { id: "engineer", name: "an engineer", order: ["salient", "productbot", "globality", "meed"] },
  { id: "founder", name: "a founder", order: ["salient", "productbot", "meed", "globality"] },
];

/** How long they have. `key` is what appears in a shared link, e.g. #recruiter-30s. */
export const stops = [
  { key: "3s", name: "3 seconds", short: "3 sec", mark: "3s", gives: "Just the headline." },
  { key: "30s", name: "30 seconds", short: "30 sec", mark: "30s", gives: "Four products: the real problem I found, and what changed." },
  { key: "3min", name: "3 minutes", short: "3 min", mark: "3m", gives: "Adds how I work, who I am and my earlier projects." },
  { key: "all", name: "all of it", short: "all of it", mark: "all", gives: "Everything, with the full story behind each product." },
];

export interface Story {
  id: string;
  project: string; // id in lib/contentMapper.ts
  company: string;
  /** The judgment: what the problem looked like, and what it turned out to be. */
  looked: string;
  was: string;
  /** What changed. Three at most, strongest first. */
  results: { from?: string; to: string; what: string }[];
  /** The old way and the new way, drawn to scale. Lengths are a percentage of the longest the old way took. */
  time: { task: string; before: string; after: string; scale: { before: number; upTo?: number; after: number } | "off-the-page" };
}

export const stories: Story[] = [
  {
    id: "salient",
    project: "salient-enterprise-ai",
    company: "Salient",
    looked: "Every customer needs a custom setup.",
    was: "Most of the setup repeats.",
    results: [
      { from: "2", to: "7", what: "live enterprise customers" },
      { from: "60%", to: "95%+", what: "AI performance" },
      { from: "Weeks or months", to: "hours", what: "of setup before a pilot" },
    ],
    time: { task: "Setting up a new enterprise customer", before: "Weeks or months", after: "Hours", scale: "off-the-page" },
  },
  {
    id: "globality",
    project: "globality-insights",
    company: "Globality",
    looked: "They need a new tool.",
    was: "They need their old spreadsheets automated.",
    results: [
      { from: "5", to: "40", what: "NPS" },
      { to: "4x", what: "vendors processed per cycle" },
      { from: "10+ hours", to: "<30 min", what: "per decision" },
    ],
    time: { task: "Understanding a vendor’s proposal", before: "10+ hours", after: "Under 30 minutes", scale: { before: 100, after: 5 } },
  },
  {
    id: "meed",
    project: "meed-receipt-scanning",
    company: "Meed Loyalty",
    looked: "Staff need a faster screen.",
    was: "Staff shouldn’t be in the flow at all.",
    results: [
      { from: "3", to: "15", what: "restaurants" },
      { to: "78%", what: "adoption, against a 20% target" },
      { from: "3 min", to: "10 sec", what: "to earn points" },
    ],
    time: { task: "Getting your loyalty points at lunch", before: "3 minutes", after: "10 seconds", scale: { before: 100, after: 5.6 } },
  },
  {
    id: "productbot",
    project: "productbot-dashboard",
    company: "Productbot AI",
    looked: "They need more charts.",
    was: "They need confidence in their data.",
    results: [
      { to: "100%", what: "of beta customers committed to buy" },
      { from: "70%", to: "85%", what: "AI accuracy" },
      { to: "6 weeks", what: "early to beta" },
    ],
    time: {
      task: "Sorting a week of customer feedback",
      before: "8–12 hours",
      after: "3 hours",
      scale: { before: 66.7, upTo: 100, after: 25 },
    },
  },
];

/** Everything else, newest first. */
export const earlier: { project: string; result: string }[] = [
  { project: "engineering-velocity-automation", result: "75% fewer status meetings" },
  { project: "automated-qa-pipeline", result: "60–70% less manual checking" },
  { project: "productbot-okrs", result: "90% of the CEO’s product-decision time back" },
  { project: "artifactlabs-museum", result: "4 weeks to 48 hours" },
  { project: "joystick-growth", result: "0 to 476 players in 8 weeks" },
  { project: "visa-fraud", result: "75% accuracy in testing, and a patent filed" },
  { project: "visa-developer", result: "10 hours to 3 hours" },
  { project: "starterspath-tenant-passport", result: "40% faster applications" },
  { project: "starterspath-rfid-inventory", result: "80+ hours of counting a month, automated" },
  { project: "obscura-mgm", result: "25,000+ people in the first week" },
];

export const about = [
  "I started as a designer and engineer at Obscura Digital, building large interactive installations. The feedback there was immediate. Someone walked up to a ten-foot screen, and either they understood it or they walked away. I’ve built products that way ever since.",
  "I care about how a workflow feels end to end: where people hesitate, what they need to know to make a decision, and whether a complex task ends up feeling simple. I don’t treat design as polish after the product decision. The experience is the product strategy.",
  "That’s also why I build. A rough working version in a customer’s hands teaches a team more than another week of debate, so I prototype, write front-end code and ship alongside design and engineering. Across Visa, Globality and early-stage AI startups, the pattern is the same: find the manual, frustrating part of someone’s job and turn it into something that works without them thinking about it.",
];

export const principles = [
  ["Start with the workflow, not the feature.", "Understand what someone is trying to get done and where it breaks down."],
  ["Be customer-led, not request-led.", "A request is evidence. The job is finding the problem underneath it."],
  ["Prototype before debating.", "Put something real in front of people early, and build it with the team."],
];

/** Shown to anyone with three minutes, because it's the clearest example of judgment. The rest need more time. */
export const bestDecision = {
  q: "What’s the best product decision you’ve ever made?",
  a: "Walking away. At Meed Loyalty, we launched a gamified rewards system that got <5% engagement. Instead of doubling down, I killed it and pivoted to a partnership program that drove 20% retention increase. The best product managers know when to stop building.",
};

export const questions = [
  {
    q: "What’s something you believe that most PMs don’t?",
    a: "The best PMs are resourceful, not merely well-resourced.\n\nSometimes leverage comes from code. Sometimes it comes from a sharper decision, a smaller scope, or a better operating system for the team. At Productbot AI, clearer priorities helped us ship beta six weeks earlier. The common thread is not doing everything yourself—it’s creating enough clarity for the whole team to move.",
  },
  {
    q: "What’s your superpower as a PM?",
    a: "I’m good at finding the product hiding inside a messy customer problem. I get close enough to the workflow to understand what actually matters, prototype quickly enough to test the idea, and then turn repeated customer needs into something scalable. My technical fluency helps—but the real advantage is shortening the distance between signal, decision, and action.",
  },
  {
    q: "How do you decide what not to build in AI?",
    a: "I ask whether the underlying problem will remain durable as the technology changes. While working on Salient’s compliance product line, coaching looked like an obvious adjacency to interaction analysis—but the human coaching workflow may change as AI agents take on more servicing work. That pushed my thinking toward durable capabilities such as audit intelligence, policy controls, evidence, and remediation workflows that remain valuable regardless of who handles the interaction.",
  },
  {
    q: "What changes when a product goes from 0→1 to 1→10?",
    a: "At 0→1, speed of learning wins. At 1→10, the job becomes pattern recognition: separating what is truly customer-specific from what should become configuration, workflow, or platform capability. The goal is to preserve customer intimacy without turning every new account into a new engineering project.",
  },
];

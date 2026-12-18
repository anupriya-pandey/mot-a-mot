import type { Article, Contact, PastSuggestion } from "@/lib/types";

/**
 * Demo profile — presented as the signed-in user in Profile / Your workspace.
 * Underlying sample data still mirrors the MBA recruiting persona from the brief.
 */
export const userProfile = {
  name: "Alex Rivera",
  preferredName: "Alex",
  program: "MBA · Class of 2027",
  school: "Graduate School of Business",
  headline: "Exploring utilities, renewables, and tech strategy roles",
  focus: ["utilities", "renewables", "tech strategy"],
  bookTake:
    "The Grid Reset felt too theoretical overall, but the grid-cost chapter was genuinely useful for how operators think about transitions.",
  background: [
    "Pre-MBA: two years in energy analytics at a regional utility.",
    "Recruiting focus this term: strategy seats that still touch the physical grid.",
    "Comfortable drafting short, personal follow-ups — hates generic “just checking in” notes.",
  ],
  preferences: [
    "Never auto-send. Always review drafts.",
    "Prefer one concrete hook over three vague ones.",
    "Articles only with publisher + date, and only after I’ve opened them.",
  ],
};

/** @deprecated use userProfile — kept for suggest engine naming */
export const student = {
  name: userProfile.preferredName,
  program: "MBA",
  focus: userProfile.focus,
  bookTake: userProfile.bookTake,
};

export const contacts: Contact[] = [
  {
    id: "priya-shah",
    name: "Priya Shah",
    role: "Strategy Director",
    company: "NorthGrid Utilities",
    interests: ["utilities", "renewables", "energy transition"],
    lastTouch: "2026-11-28",
    notes:
      "Coffee + voice note after the alumni panel. Priya asked about my take on utility vs renewables strategy paths. She recommended The Grid Reset and offered to intro me to her renewables PMO lead after I share notes.",
    openCommitments: [
      "Send Priya my notes comparing the tech-strategy offer vs staying closer to utilities/renewables.",
    ],
    recommendations: [
      "The Grid Reset — she said the grid-cost chapter is the part that matters for operators.",
    ],
  },
  {
    id: "marcus-chen",
    name: "Marcus Chen",
    role: "Partner, Tech Strategy",
    company: "Helix Advisory",
    interests: ["tech strategy", "digital transformation", "utilities tech"],
    lastTouch: "2026-12-02",
    notes:
      "Phone screen for the tech-strategy offer. Marcus wants a short note on how I'd choose between a pure tech-strategy seat and a utilities-facing role. He mentioned shared interest in how AI shows up in grid ops — no article shared yet.",
    openCommitments: [
      "Follow up with a short note on the tech-strategy offer choice (utilities-facing vs pure tech strategy).",
    ],
    recommendations: [],
  },
  {
    id: "elena-rossi",
    name: "Elena Rossi",
    role: "Head of Corporate Development",
    company: "Solara Renewables",
    interests: ["renewables", "M&A", "storage"],
    lastTouch: "2026-10-14",
    notes:
      "Brief hallway chat at the energy club mixer. She mentioned storage M&A and asked if I follow European offshore wind policy — thin notes, no commitment.",
    openCommitments: [],
    recommendations: [],
    thinContext: true,
  },
  {
    id: "jordan-blake",
    name: "Jordan Blake",
    role: "Recruiter",
    company: "Helix Advisory",
    interests: ["campus recruiting"],
    lastTouch: "2026-09-20",
    notes:
      "Logistics email only — interview scheduling. No personal hook captured.",
    openCommitments: [],
    recommendations: [],
    thinContext: true,
  },
];

export const articles: Article[] = [
  {
    id: "art-grid-costs",
    title: "Why grid upgrade costs are reshaping utility strategy in 2026",
    publisher: "Energy Policy Weekly",
    date: "2026-12-05",
    topics: ["utilities", "renewables", "grid"],
    summary:
      "Operators are delaying some renewables interconnection until cost allocation rules stabilize; useful framing for utility vs renewables trade-offs.",
    insight:
      "The clearest takeaway: grid-cost allocation is now a strategy variable, not just an engineering one — which is exactly the tension Priya named between utility and renewables paths.",
    url: "https://example.com/energy-policy-weekly/grid-upgrade-costs-2026",
  },
  {
    id: "art-storage-ma",
    title: "Storage M&A heats up as developers hunt for firm capacity",
    publisher: "Renewables Deal Desk",
    date: "2026-11-22",
    topics: ["renewables", "storage", "M&A"],
    summary:
      "Corporate development teams are bundling storage with late-stage wind/solar assets; promotional tone from a deal advisory newsletter.",
    insight:
      "One useful angle: storage is being bought as firm capacity insurance, not as a standalone bet — worth flagging carefully since this source is promotional.",
    promotional: true,
    url: "https://example.com/renewables-deal-desk/storage-ma",
  },
  {
    id: "art-ai-grid",
    title: "AI in grid operations: pilot fatigue and what still works",
    publisher: "Utility Tech Review",
    date: "2026-11-30",
    topics: ["utilities", "tech strategy", "AI"],
    summary:
      "Pragmatic look at where AI helps dispatch and where pilots stall — relevant to Helix-style tech strategy conversations.",
    insight:
      "The piece’s honest line: AI helps most where dispatch data is already clean — a grounded talking point for Marcus without overselling pilots.",
    url: "https://example.com/utility-tech-review/ai-grid-ops",
  },
];

export const pastSuggestions: PastSuggestion[] = [
  {
    id: "past-1",
    contactId: "priya-shah",
    kind: "shared_topic",
    fingerprint: "generic-networking-checkin",
    usedAt: "2026-11-29",
  },
];

export const knowledgeDocs = [
  {
    id: "notes",
    title: "Your conversation notes",
    role: "Primary contact and context notes",
    status: "attached" as const,
  },
  {
    id: "articles",
    title: "Article shortlist",
    role: "Curated shareable articles with publisher + date",
    status: "attached" as const,
  },
  {
    id: "log",
    title: "Past suggestions log",
    role: "Avoid repeating prior suggestions",
    status: "attached" as const,
  },
];

export const starterPrompts = [
  {
    id: "coffee-priya",
    label: "Coffee with Priya — what can I send her?",
    contactId: "priya-shah",
    intent: "reconnect" as const,
  },
  {
    id: "commitment-marcus",
    label: "I promised Marcus notes on the offer choice",
    contactId: "marcus-chen",
    intent: "reconnect" as const,
  },
  {
    id: "draft-book",
    label: "Draft a short note using my book take",
    contactId: "priya-shah",
    intent: "draft" as const,
  },
  {
    id: "find-article",
    label: "Find a shareable article for utilities / renewables",
    contactId: "priya-shah",
    intent: "article" as const,
  },
];

export const seedIntakeNotes = [
  {
    id: "seed-priya",
    source: "typed" as const,
    contactHint: "priya-shah",
    text: "Coffee with Priya after the alumni panel. She asked how I’m weighing utility vs renewables strategy paths, recommended The Grid Reset (grid-cost chapter), and offered an intro to her renewables PMO lead once I share my notes.",
    createdAt: "2026-11-28T18:20:00Z",
  },
];

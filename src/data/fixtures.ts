import type { Article, Contact, PastSuggestion } from "@/lib/types";

/** Alex — MBA student recruiting / networking persona from the product brief. */
export const student = {
  name: "Alex",
  program: "MBA",
  focus: ["utilities", "renewables", "tech strategy"],
  bookTake:
    "The book felt too theoretical overall, but the grid-cost chapter was genuinely useful for utility transitions.",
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
    url: "https://example.com/utility-tech-review/ai-grid-ops",
  },
];

/** Prior suggestions already shown — quality gate drops repeats. */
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
    title: "Alex’s notes on three recent conversations",
    role: "Primary contact and context notes",
    status: "attached" as const,
  },
  {
    id: "articles",
    title: "Article shortlist from news search",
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

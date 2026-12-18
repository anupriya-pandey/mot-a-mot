export type ReasonKind =
  | "open_commitment"
  | "recommendation"
  | "shared_topic"
  | "contact_background"
  | "article";

export type Contact = {
  id: string;
  name: string;
  role: string;
  company: string;
  interests: string[];
  lastTouch: string;
  notes: string;
  openCommitments: string[];
  recommendations: string[];
  thinContext?: boolean;
};

export type Article = {
  id: string;
  title: string;
  publisher: string;
  date: string;
  topics: string[];
  summary: string;
  promotional?: boolean;
  url: string;
  insight?: string;
};

export type PastSuggestion = {
  id: string;
  contactId: string;
  kind: ReasonKind;
  fingerprint: string;
  usedAt: string;
};

export type ReconnectReason = {
  id: string;
  kind: ReasonKind;
  why: string;
  basedOn: string;
  suggestedTiming: string;
  articleId?: string;
  limitedContext?: boolean;
};

export type DraftResult = {
  subject?: string;
  body: string;
  timingNote: string;
  disclaimer: string;
};

export type UserNote = {
  id: string;
  source: "typed" | "scan" | "voice";
  contactHint?: string;
  text: string;
  createdAt: string;
  imageName?: string;
};

export type WorkspaceTab = "notes" | "followups" | "profile";

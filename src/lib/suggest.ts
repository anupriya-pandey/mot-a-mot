import { articles, pastSuggestions, userProfile } from "@/data/fixtures";
import type {
  Article,
  Contact,
  DraftResult,
  PastSuggestion,
  ReconnectReason,
  ReasonKind,
} from "@/lib/types";

function fingerprint(kind: ReasonKind, detail: string): string {
  return `${kind}:${detail.toLowerCase().replace(/\s+/g, " ").slice(0, 80)}`;
}

function alreadyUsed(
  contactId: string,
  kind: ReasonKind,
  detail: string,
  log: PastSuggestion[],
): boolean {
  const fp = fingerprint(kind, detail);
  return log.some(
    (p) => p.contactId === contactId && p.fingerprint === fp,
  );
}

function articleFits(contact: Contact, article: Article, extraNotes?: string): boolean {
  const bag = new Set(
    [
      ...contact.interests,
      ...contact.notes.toLowerCase().split(/\W+/),
      ...(extraNotes ?? "").toLowerCase().split(/\W+/),
    ].map((t) => t.toLowerCase()),
  );
  return article.topics.some((t) => bag.has(t.toLowerCase()));
}

function firstName(contact: Contact): string {
  return contact.name.split(" ")[0];
}

function clip(text: string, n = 160): string {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length > n ? `${t.slice(0, n).trim()}…` : t;
}

/**
 * Suggest up to three reconnect reasons. Warm, human, MBA-networking tone.
 * Drops irrelevant, repeated, or invented hooks silently.
 */
export function suggestReasons(
  contact: Contact,
  opts?: {
    preferArticle?: boolean;
    log?: PastSuggestion[];
    userNotes?: string;
  },
): {
  reasons: ReconnectReason[];
  status: "ok" | "limited" | "none";
  hookQuestion?: string;
} {
  const log = opts?.log ?? pastSuggestions;
  const userNotes = opts?.userNotes?.trim() ?? "";
  const mergedNotes = [contact.notes, userNotes].filter(Boolean).join(" ");
  const candidates: ReconnectReason[] = [];
  const who = firstName(contact);

  for (const commitment of contact.openCommitments) {
    if (alreadyUsed(contact.id, "open_commitment", commitment, log)) continue;
    candidates.push({
      id: `${contact.id}-commitment-${candidates.length}`,
      kind: "open_commitment",
      why: `${who} is still waiting on something you offered — following through feels thoughtful, not transactional.`,
      basedOn: commitment,
      suggestedTiming: "In the next couple of days, while the thread is still warm",
    });
  }

  for (const rec of contact.recommendations) {
    if (alreadyUsed(contact.id, "recommendation", rec, log)) continue;
    candidates.push({
      id: `${contact.id}-rec-${candidates.length}`,
      kind: "recommendation",
      why: `${who} put a specific recommendation in your hands. Coming back with your honest take shows you valued their time.`,
      basedOn: rec,
      suggestedTiming: "This week, once you’ve spent a little time with what they suggested",
    });
  }

  const topicMatch = contact.interests.find((i) =>
    userProfile.focus.some((f) => f.toLowerCase() === i.toLowerCase()),
  );
  if (topicMatch) {
    const detail = `Shared focus on ${topicMatch}`;
    if (!alreadyUsed(contact.id, "shared_topic", detail, log)) {
      candidates.push({
        id: `${contact.id}-topic-${candidates.length}`,
        kind: "shared_topic",
        why: `You and ${who} already share a live topic that connects to your recruiting path — a short, specific note lands better than a broad check-in.`,
        basedOn: `${detail}. From your notes: ${clip(mergedNotes || contact.notes)}`,
        suggestedTiming: "When you have one concrete observation — not a generic hello",
        limitedContext: contact.thinContext,
      });
    }
  }

  if (mergedNotes.length > 40 && !contact.thinContext) {
    const detail = clip(mergedNotes, 100);
    if (!alreadyUsed(contact.id, "contact_background", detail, log)) {
      candidates.push({
        id: `${contact.id}-bg-${candidates.length}`,
        kind: "contact_background",
        why: `There’s a real detail from your conversation with ${who} worth acknowledging — it keeps the relationship personal.`,
        basedOn: clip(mergedNotes, 220),
        suggestedTiming: "Next business day if you have something new to add",
      });
    }
  }

  const fittingArticles = articles.filter((a) =>
    articleFits(contact, a, userNotes),
  );
  for (const article of fittingArticles) {
    if (alreadyUsed(contact.id, "article", article.id, log)) continue;
    candidates.push({
      id: `${contact.id}-art-${article.id}`,
      kind: "article",
      why: `A recent piece could gently extend your conversation with ${who} — only after you’ve opened it yourself.`,
      basedOn: `${article.title} — ${article.publisher}, ${article.date}${
        article.promotional ? " (promotional — say so if you share it)" : ""
      }. ${article.summary}`,
      suggestedTiming: "After a short skim, when you have one insight of your own",
      articleId: article.id,
    });
  }

  let ranked = candidates;
  if (opts?.preferArticle) {
    ranked = [
      ...candidates.filter((c) => c.kind === "article"),
      ...candidates.filter((c) => c.kind !== "article"),
    ];
  } else {
    const order: ReasonKind[] = [
      "open_commitment",
      "recommendation",
      "contact_background",
      "shared_topic",
      "article",
    ];
    ranked = [...candidates].sort(
      (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
    );
  }

  const reasons = ranked.slice(0, 3);

  if (reasons.length === 0) {
    return {
      reasons: [],
      status: "none",
      hookQuestion: contact.thinContext
        ? `What else do you remember from talking with ${who}? One personal detail can unlock a warmer follow-up.`
        : `What’s changed since you last spoke with ${who}? Capture it in your notes first.`,
    };
  }

  if (contact.thinContext || reasons.every((r) => r.limitedContext)) {
    return {
      reasons: reasons.map((r) => ({ ...r, limitedContext: true })),
      status: "limited",
      hookQuestion: `Based on limited context, this may feel generic — what else do you remember about ${who}?`,
    };
  }

  return { reasons, status: "ok" };
}

export function getArticle(id?: string): Article | undefined {
  if (!id) return undefined;
  return articles.find((a) => a.id === id);
}

export function draftMessage(
  contact: Contact,
  reason: ReconnectReason,
  opts?: { useBookTake?: boolean; userNotes?: string; insight?: string },
): DraftResult {
  const who = firstName(contact);
  const article = getArticle(reason.articleId);
  const sign = userProfile.preferredName;

  let body = "";

  if (reason.kind === "open_commitment") {
    body = `Hi ${who},\n\nI’ve been thinking about our conversation and wanted to close the loop on what I promised.\n\n${
      opts?.useBookTake ? `${userProfile.bookTake}\n\n` : ""
    }I’ve been weighing a utilities/renewables-facing path against a pure tech-strategy seat, and your framing helped. Would you have 15 minutes next week?\n\nWarmly,\n${sign}`;
  } else if (reason.kind === "recommendation") {
    body = `Hi ${who},\n\nThank you again for recommending The Grid Reset — I finally sat with it.\n\n${userProfile.bookTake}\n\nCurious whether that grid-cost lens still matches what you’re seeing at ${contact.company}.\n\nWarmly,\n${sign}`;
  } else if (reason.kind === "article" && article) {
    const insightLine = opts?.insight
      ? `\n\nOne thing that stuck with me: ${opts.insight}`
      : "";
    body = `Hi ${who},\n\nI came across a piece that made me think of our conversation on ${contact.interests[0] ?? "strategy"}: “${article.title}” (${article.publisher}, ${article.date}).${
      article.promotional
        ? " Flagging that it’s from a deal newsletter, so take the tone with a grain of salt."
        : ""
    }${insightLine}\n\nNo pressure to read — just thought it might resonate. Happy to compare notes if useful.\n\nWarmly,\n${sign}`;
  } else {
    const noteHint = opts?.userNotes?.trim()
      ? `\n\nI’ve been sitting with something from our last chat: ${clip(opts.userNotes, 120)}`
      : "";
    body = `Hi ${who},\n\nI’ve been thinking back to our conversation${
      contact.interests[0] ? ` about ${contact.interests[0]}` : ""
    }.${noteHint}${
      opts?.useBookTake ? `\n\n${userProfile.bookTake}` : ""
    }\n\nIf you have a moment sometime soon, I’d love your take.\n\nWarmly,\n${sign}`;
  }

  return {
    body,
    timingNote: reason.suggestedTiming,
    disclaimer:
      "Draft only — you review and send. Thread never sends messages for you.",
  };
}

/** Option B: honest “this week is hectic” deferral draft. */
export function draftHecticDeferral(contact: Contact): DraftResult {
  const who = firstName(contact);
  return {
    body: `Hi ${who},\n\nI hope you’re doing well. I wanted to say I’ve been meaning to follow up properly, but this week has been hectic on my end.\n\nI’ll come back to you next week with a more thoughtful note — didn’t want silence to feel like I disappeared.\n\nWarmly,\n${userProfile.preferredName}`,
    timingNote: "Send now if you need breathing room; follow up next week as promised",
    disclaimer:
      "A warm deferral — honest about capacity, still keeps the thread alive. You send it.",
  };
}

/** Option A helper: insight after a short skim (grounded in article fixture). */
export function skimInsight(article: Article): string {
  return (
    article.insight ??
    `After a short skim: ${article.summary} (${article.publisher}, ${article.date}).`
  );
}

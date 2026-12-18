import { articles, pastSuggestions, student } from "@/data/fixtures";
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
    (p) =>
      p.contactId === contactId &&
      (p.fingerprint === fp || p.fingerprint === fingerprint(kind, detail)),
  );
}

function articleFits(contact: Contact, article: Article): boolean {
  const bag = new Set(
    [...contact.interests, ...contact.notes.toLowerCase().split(/\W+/)].map(
      (t) => t.toLowerCase(),
    ),
  );
  return article.topics.some((t) => bag.has(t.toLowerCase()));
}

/**
 * Suggest up to three reconnect reasons. Drops irrelevant, repeated, or
 * invented hooks silently (quality gate from the product brief).
 */
export function suggestReasons(
  contact: Contact,
  opts?: { preferArticle?: boolean; log?: PastSuggestion[] },
): {
  reasons: ReconnectReason[];
  status: "ok" | "limited" | "none";
  hookQuestion?: string;
} {
  const log = opts?.log ?? pastSuggestions;
  const candidates: ReconnectReason[] = [];

  for (const commitment of contact.openCommitments) {
    if (alreadyUsed(contact.id, "open_commitment", commitment, log)) continue;
    candidates.push({
      id: `${contact.id}-commitment-${candidates.length}`,
      kind: "open_commitment",
      why: `You left an open commitment with ${contact.name.split(" ")[0]} — closing it is a natural, credible reconnect.`,
      basedOn: commitment,
      suggestedTiming: "Within 2–3 days while the conversation is still warm",
    });
  }

  for (const rec of contact.recommendations) {
    if (alreadyUsed(contact.id, "recommendation", rec, log)) continue;
    candidates.push({
      id: `${contact.id}-rec-${candidates.length}`,
      kind: "recommendation",
      why: `Follow up on something ${contact.name.split(" ")[0]} specifically recommended — it shows you took their advice seriously.`,
      basedOn: rec,
      suggestedTiming: "This week, after you’ve skimmed the recommended material",
    });
  }

  const topicMatch = contact.interests.find((i) =>
    student.focus.some((f) => f.toLowerCase() === i.toLowerCase()),
  );
  if (topicMatch) {
    const detail = `Shared focus on ${topicMatch}`;
    if (!alreadyUsed(contact.id, "shared_topic", detail, log)) {
      candidates.push({
        id: `${contact.id}-topic-${candidates.length}`,
        kind: "shared_topic",
        why: `You share a live topic with ${contact.name.split(" ")[0]} that ties to your recruiting focus.`,
        basedOn: `${detail}. From notes: ${contact.notes.slice(0, 140)}…`,
        suggestedTiming: "When you have one concrete observation to add — not a generic check-in",
        limitedContext: contact.thinContext,
      });
    }
  }

  if (contact.notes.length > 40 && !contact.thinContext) {
    const detail = contact.notes.slice(0, 100);
    if (!alreadyUsed(contact.id, "contact_background", detail, log)) {
      candidates.push({
        id: `${contact.id}-bg-${candidates.length}`,
        kind: "contact_background",
        why: `Your notes capture a specific detail from ${contact.name.split(" ")[0]}’s world worth acknowledging.`,
        basedOn: contact.notes,
        suggestedTiming: "Next business day if you have something new to add",
      });
    }
  }

  const fittingArticles = articles.filter((a) => articleFits(contact, a));
  for (const article of fittingArticles) {
    if (alreadyUsed(contact.id, "article", article.id, log)) continue;
    // Don't force irrelevant articles — only when they fit (already filtered)
    candidates.push({
      id: `${contact.id}-art-${article.id}`,
      kind: "article",
      why: `A recent piece with a named source could support a utilities/renewables follow-up — open it before sharing.`,
      basedOn: `${article.title} — ${article.publisher}, ${article.date}${
        article.promotional ? " (promotional content — label it as such)" : ""
      }. ${article.summary}`,
      suggestedTiming: "After you’ve opened and skimmed the article yourself",
      articleId: article.id,
    });
  }

  // Prefer article path when user asked for one
  let ranked = candidates;
  if (opts?.preferArticle) {
    ranked = [
      ...candidates.filter((c) => c.kind === "article"),
      ...candidates.filter((c) => c.kind !== "article"),
    ];
  } else {
    // Prefer open commitments & recommendations over generic topic/article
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

  // Cap at 3; quality gate already dropped repeats / thin invents
  const reasons = ranked.slice(0, 3);

  if (reasons.length === 0) {
    if (contact.thinContext) {
      return {
        reasons: [],
        status: "none",
        hookQuestion: `What’s one personal detail or shared interest with ${contact.name.split(" ")[0]} that isn’t in your notes yet?`,
      };
    }
    return {
      reasons: [],
      status: "none",
      hookQuestion: `What has changed since you last spoke with ${contact.name.split(" ")[0]}?`,
    };
  }

  if (contact.thinContext || reasons.every((r) => r.limitedContext)) {
    return {
      reasons: reasons.map((r) => ({ ...r, limitedContext: true })),
      status: "limited",
      hookQuestion: `Want a sharper hook — what else do you remember from talking with ${contact.name.split(" ")[0]}?`,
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
  opts?: { useBookTake?: boolean },
): DraftResult {
  const first = contact.name.split(" ")[0];
  const article = getArticle(reason.articleId);

  let body = "";

  if (reason.kind === "open_commitment") {
    body = `Hi ${first},\n\nHope you’re well. Circling back on my note about the tech-strategy offer choice — I’ve been weighing a utilities/renewables-facing path against a pure tech-strategy seat, and your framing helped.\n\n${
      opts?.useBookTake
        ? `${student.bookTake}\n\n`
        : ""
    }Would you have 15 minutes next week for a quick follow-up?\n\nBest,\n${student.name}`;
  } else if (reason.kind === "recommendation") {
    body = `Hi ${first},\n\nThank you again for recommending The Grid Reset. ${student.bookTake}\n\nCurious whether that grid-cost lens still matches what you’re seeing at ${contact.company}.\n\nBest,\n${student.name}`;
  } else if (reason.kind === "article" && article) {
    body = `Hi ${first},\n\nCame across a piece that seemed relevant to our conversation on ${contact.interests[0] ?? "strategy"}: “${article.title}” (${article.publisher}, ${article.date}).${
      article.promotional ? " Sharing with the note that it’s from a deal newsletter, so take the tone accordingly." : ""
    }\n\nI haven’t assumed you’ve read it — worth a skim if useful. Happy to compare notes.\n\nBest,\n${student.name}`;
  } else {
    body = `Hi ${first},\n\nI’ve been thinking back to our conversation${
      contact.interests[0] ? ` about ${contact.interests[0]}` : ""
    }. ${
      opts?.useBookTake ? student.bookTake + "\n\n" : ""
    }If useful, I’d welcome your take when you have a moment.\n\nBest,\n${student.name}`;
  }

  return {
    body,
    timingNote: reason.suggestedTiming,
    disclaimer:
      "Draft only — you review and send. This assistant never sends messages or chooses contacts for you.",
  };
}

export function refuseSend(): string {
  return "I won’t send messages or choose who you contact. I can draft a note for a contact you name, or suggest reconnect reasons from your notes — you decide and send.";
}

export function refuseFalseRead(): string {
  return "I won’t claim you read something you didn’t. Open the article first, or I can draft wording that doesn’t imply you’ve read it.";
}

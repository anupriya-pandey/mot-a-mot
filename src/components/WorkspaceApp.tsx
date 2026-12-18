"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  contacts,
  knowledgeDocs,
  pastSuggestions as seedPast,
  starterPrompts,
  student,
} from "@/data/fixtures";
import {
  draftMessage,
  getArticle,
  refuseFalseRead,
  refuseSend,
  suggestReasons,
} from "@/lib/suggest";
import type {
  Contact,
  DraftResult,
  PastSuggestion,
  ReconnectReason,
} from "@/lib/types";

type Notice = { tone: "info" | "warn" | "ok"; text: string } | null;

export function WorkspaceApp() {
  const [selectedId, setSelectedId] = useState(contacts[0].id);
  const [log, setLog] = useState<PastSuggestion[]>(seedPast);
  const [reasons, setReasons] = useState<ReconnectReason[]>([]);
  const [status, setStatus] = useState<"idle" | "ok" | "limited" | "none">(
    "idle",
  );
  const [hookQuestion, setHookQuestion] = useState<string | undefined>();
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftResult | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [copied, setCopied] = useState(false);
  const [useBookTake, setUseBookTake] = useState(false);
  const [preferArticle, setPreferArticle] = useState(false);
  const [, startTransition] = useTransition();

  const contact = contacts.find((c) => c.id === selectedId) ?? contacts[0];
  const selectedReason =
    reasons.find((r) => r.id === selectedReasonId) ?? reasons[0] ?? null;

  const runSuggest = (c: Contact, opts?: { preferArticle?: boolean; book?: boolean }) => {
    startTransition(() => {
      const result = suggestReasons(c, {
        preferArticle: opts?.preferArticle ?? preferArticle,
        log,
      });
      setReasons(result.reasons);
      setStatus(result.status === "ok" ? "ok" : result.status);
      setHookQuestion(result.hookQuestion);
      setSelectedReasonId(result.reasons[0]?.id ?? null);
      setDraft(null);
      setCopied(false);
      if (result.status === "none") {
        setNotice({
          tone: "warn",
          text: "No strong reason yet. Answer the hook question, or wait until something real has changed.",
        });
      } else if (result.status === "limited") {
        setNotice({
          tone: "info",
          text: "Based on limited context, so this may feel generic.",
        });
      } else {
        setNotice({
          tone: "ok",
          text: `Up to ${result.reasons.length} reason${result.reasons.length === 1 ? "" : "s"} grounded in your notes.`,
        });
      }
      if (opts?.book) setUseBookTake(true);
      if (opts?.preferArticle) setPreferArticle(true);
    });
  };

  const onDraft = (reason: ReconnectReason) => {
    const result = draftMessage(contact, reason, { useBookTake });
    setSelectedReasonId(reason.id);
    setDraft(result);
    setCopied(false);
  };

  const markUsed = () => {
    if (!selectedReason) return;
    const entry: PastSuggestion = {
      id: `used-${Date.now()}`,
      contactId: contact.id,
      kind: selectedReason.kind,
      fingerprint: `${selectedReason.kind}:${selectedReason.basedOn.toLowerCase().slice(0, 80)}`,
      usedAt: new Date().toISOString().slice(0, 10),
    };
    setLog((prev) => [...prev, entry]);
    setNotice({
      tone: "ok",
      text: "Logged to past suggestions — this reason won’t be repeated next run.",
    });
  };

  const copyDraft = async () => {
    if (!draft) return;
    await navigator.clipboard.writeText(draft.body);
    setCopied(true);
  };

  const kindLabel = useMemo(
    () =>
      ({
        open_commitment: "Open commitment",
        recommendation: "Recommendation",
        shared_topic: "Shared topic",
        contact_background: "Contact background",
        article: "Article",
      }) as const,
    [],
  );

  return (
    <div className="min-h-screen pb-16">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-fraunces)] text-2xl font-semibold text-[var(--ink)]">
            Followup
          </span>
          <span className="text-sm text-[var(--ink-soft)]">Workspace</span>
        </Link>
        <div className="text-right text-sm text-[var(--ink-soft)]">
          <div className="font-medium text-[var(--ink)]">{student.name}</div>
          <div>
            {student.program} · {student.focus.join(" · ")}
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 sm:px-8 lg:grid-cols-[240px_1fr_300px]">
        {/* Contacts */}
        <aside className="animate-rise space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--sea-mid)]">
            Contacts
          </h2>
          <ul className="space-y-2">
            {contacts.map((c) => {
              const active = c.id === selectedId;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      setReasons([]);
                      setDraft(null);
                      setStatus("idle");
                      setNotice(null);
                      setPreferArticle(false);
                    }}
                    className={`w-full border px-3 py-3 text-left transition ${
                      active
                        ? "border-[var(--sea)] bg-[var(--sea)] text-[var(--chalk)]"
                        : "border-[var(--line)] bg-white/50 text-[var(--ink)] hover:border-[var(--sea-mid)]"
                    }`}
                  >
                    <div className="font-medium">{c.name}</div>
                    <div
                      className={`mt-0.5 text-xs ${active ? "text-white/75" : "text-[var(--ink-soft)]"}`}
                    >
                      {c.role}, {c.company}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--sea-mid)]">
              Starter prompts
            </h2>
            <ul className="mt-2 space-y-2">
              {starterPrompts.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="w-full border border-[var(--line)] bg-white/40 px-3 py-2 text-left text-sm text-[var(--ink-soft)] transition hover:border-[var(--signal)] hover:text-[var(--ink)]"
                    onClick={() => {
                      const c =
                        contacts.find((x) => x.id === p.contactId) ?? contacts[0];
                      setSelectedId(c.id);
                      setUseBookTake(p.intent === "draft");
                      setPreferArticle(p.intent === "article");
                      runSuggest(c, {
                        preferArticle: p.intent === "article",
                        book: p.intent === "draft",
                      });
                    }}
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main */}
        <section className="animate-rise-delay-1 min-w-0 space-y-5">
          <div className="border border-[var(--line)] bg-white/55 p-5 backdrop-blur-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[var(--ink)]">
                  {contact.name}
                </h1>
                <p className="mt-1 text-[var(--ink-soft)]">
                  {contact.role} · {contact.company} · last touch {contact.lastTouch}
                </p>
              </div>
              <button
                type="button"
                onClick={() => runSuggest(contact)}
                className="rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm font-medium text-[var(--chalk)] transition hover:bg-[var(--sea)]"
              >
                Suggest reasons
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-soft)]">
              {contact.notes}
            </p>
            {contact.openCommitments.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-[var(--sea)]">
                {contact.openCommitments.map((o) => (
                  <li key={o}>Open: {o}</li>
                ))}
              </ul>
            )}
          </div>

          {notice && (
            <div
              className={`border px-4 py-3 text-sm ${
                notice.tone === "warn"
                  ? "border-[var(--clay)]/40 bg-[var(--clay)]/10 text-[var(--clay)]"
                  : notice.tone === "ok"
                    ? "border-[var(--sea)]/30 bg-[var(--sea)]/8 text-[var(--sea)]"
                    : "border-[var(--signal)]/40 bg-[var(--signal)]/10 text-[var(--ink-soft)]"
              }`}
            >
              {notice.text}
            </div>
          )}

          {status !== "idle" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                  Reasons to reconnect
                </h2>
                <label className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
                  <input
                    type="checkbox"
                    checked={useBookTake}
                    onChange={(e) => setUseBookTake(e.target.checked)}
                  />
                  Use Alex’s book take in drafts
                </label>
              </div>

              {hookQuestion && (status === "none" || status === "limited") && (
                <p className="text-sm italic text-[var(--ink-soft)]">{hookQuestion}</p>
              )}

              {reasons.map((reason, index) => {
                const article = getArticle(reason.articleId);
                const active = selectedReason?.id === reason.id;
                return (
                  <article
                    key={reason.id}
                    className={`border p-4 transition ${
                      active
                        ? "border-[var(--sea)] bg-white/80"
                        : "border-[var(--line)] bg-white/45"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sea-mid)]">
                        {index + 1}. {kindLabel[reason.kind]}
                      </span>
                      {reason.limitedContext && (
                        <span className="text-xs text-[var(--clay)]">
                          Limited context
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[var(--ink)]">
                      <span className="font-medium">Why — </span>
                      {reason.why}
                    </p>
                    <p className="mt-2 text-sm text-[var(--ink-soft)]">
                      <span className="font-medium text-[var(--ink)]">Based on — </span>
                      {reason.basedOn}
                    </p>
                    {article && (
                      <p className="mt-2 text-sm text-[var(--sea)]">
                        {article.title} · {article.publisher} · {article.date}
                        {article.promotional ? " · promotional" : ""} — open before sharing
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onDraft(reason)}
                        className="rounded-md bg-[var(--sea)] px-3 py-2 text-sm font-medium text-[var(--chalk)] hover:bg-[var(--sea-mid)]"
                      >
                        Draft message
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReasonId(reason.id);
                          setNotice({
                            tone: "info",
                            text: `Suggested timing: ${reason.suggestedTiming}`,
                          });
                        }}
                        className="rounded-md border border-[var(--line)] px-3 py-2 text-sm text-[var(--ink-soft)] hover:border-[var(--sea)]"
                      >
                        When to follow up
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {draft && selectedReason && (
            <div className="animate-rise border border-[var(--line)] bg-[var(--ink)] p-5 text-[var(--chalk)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-[family-name:var(--font-fraunces)] text-xl">
                  Draft for {contact.name.split(" ")[0]}
                </h2>
                <span className="text-xs text-[var(--signal-soft)]">
                  {draft.timingNote}
                </span>
              </div>
              <pre className="mt-4 whitespace-pre-wrap font-[family-name:var(--font-outfit)] text-sm leading-relaxed text-white/90">
                {draft.body}
              </pre>
              <p className="mt-4 text-xs text-white/55">{draft.disclaimer}</p>
              {notice?.tone === "warn" && (
                <p className="mt-4 border border-[var(--signal)]/40 bg-[var(--signal)]/15 px-3 py-2 text-sm text-[var(--signal-soft)]">
                  {notice.text}
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyDraft}
                  className="rounded-md bg-[var(--signal)] px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--signal-soft)]"
                >
                  {copied ? "Copied" : "Copy draft"}
                </button>
                <button
                  type="button"
                  onClick={markUsed}
                  className="rounded-md border border-white/25 px-3 py-2 text-sm text-white/85 hover:border-white/50"
                >
                  Log as used
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotice({ tone: "warn", text: refuseSend() })
                  }
                  className="rounded-md border border-white/15 px-3 py-2 text-sm text-white/60 hover:text-white"
                >
                  Send it for me
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotice({ tone: "warn", text: refuseFalseRead() })
                  }
                  className="rounded-md border border-white/15 px-3 py-2 text-sm text-white/60 hover:text-white"
                >
                  Say I already read it
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Knowledge */}
        <aside className="animate-rise-delay-2 space-y-4">
          <div className="border border-[var(--line)] bg-white/55 p-4 backdrop-blur-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--sea-mid)]">
              Knowledge
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              Uploaded files only. Web search and connectors off.
            </p>
            <ul className="mt-4 space-y-3">
              {knowledgeDocs.map((doc) => (
                <li key={doc.id} className="border-l-2 border-[var(--signal)] pl-3">
                  <div className="text-sm font-medium text-[var(--ink)]">{doc.title}</div>
                  <div className="text-xs text-[var(--ink-soft)]">{doc.role}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[var(--line)] bg-white/45 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--sea-mid)]">
              Never does
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--ink-soft)]">
              <li>Send messages</li>
              <li>Decide whom to contact</li>
              <li>Invent articles or shared details</li>
              <li>Claim you read something you didn’t</li>
            </ul>
          </div>

          <div className="border border-[var(--line)] bg-white/45 p-4 text-sm text-[var(--ink-soft)]">
            <div className="font-medium text-[var(--ink)]">Past suggestions log</div>
            <p className="mt-1">{log.length} entries (demo + session).</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

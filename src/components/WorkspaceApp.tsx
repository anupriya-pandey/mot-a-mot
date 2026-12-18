"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  contacts,
  knowledgeDocs,
  pastSuggestions as seedPast,
  seedIntakeNotes,
  starterPrompts,
  userProfile,
} from "@/data/fixtures";
import { NoteIntake } from "@/components/NoteIntake";
import {
  draftHecticDeferral,
  draftMessage,
  getArticle,
  skimInsight,
  suggestReasons,
} from "@/lib/suggest";
import type {
  Contact,
  DraftResult,
  PastSuggestion,
  ReconnectReason,
  UserNote,
  WorkspaceTab,
} from "@/lib/types";

type Notice = { tone: "info" | "warn" | "ok"; text: string } | null;

export function WorkspaceApp() {
  const [tab, setTab] = useState<WorkspaceTab>("notes");
  const [userNotes, setUserNotes] = useState<UserNote[]>(seedIntakeNotes);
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
  const [notReadOpen, setNotReadOpen] = useState(false);
  const [skimInsightText, setSkimInsightText] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const contact = contacts.find((c) => c.id === selectedId) ?? contacts[0];
  const selectedReason =
    reasons.find((r) => r.id === selectedReasonId) ?? reasons[0] ?? null;
  const notesBlob = userNotes.map((n) => n.text).join("\n\n");
  const hasNotes = userNotes.length > 0;

  const enrichContact = (c: Contact): Contact => {
    const extras = userNotes
      .filter(
        (n) =>
          !n.contactHint ||
          n.contactHint === c.id ||
          n.text.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()),
      )
      .map((n) => n.text);
    if (!extras.length) return c;
    return {
      ...c,
      notes: [c.notes, ...extras].join(" "),
      thinContext: false,
    };
  };

  const runSuggest = (
    c: Contact,
    opts?: { preferArticle?: boolean; book?: boolean },
  ) => {
    if (!hasNotes) {
      setTab("notes");
      setNotice({
        tone: "warn",
        text: "Add a note first — Thread needs something real before suggesting a follow-up.",
      });
      return;
    }
    startTransition(() => {
      const enriched = enrichContact(c);
      const result = suggestReasons(enriched, {
        preferArticle: opts?.preferArticle ?? preferArticle,
        log,
        userNotes: notesBlob,
      });
      setReasons(result.reasons);
      setStatus(result.status === "ok" ? "ok" : result.status);
      setHookQuestion(result.hookQuestion);
      setSelectedReasonId(result.reasons[0]?.id ?? null);
      setDraft(null);
      setCopied(false);
      setNotReadOpen(false);
      setSkimInsightText(null);
      if (result.status === "none") {
        setNotice({
          tone: "warn",
          text: "No strong reason yet. Capture one more detail in your notes.",
        });
      } else if (result.status === "limited") {
        setNotice({
          tone: "info",
          text: "Based on limited context, so this may feel generic.",
        });
      } else {
        setNotice({
          tone: "ok",
          text: `${result.reasons.length} warm reason${result.reasons.length === 1 ? "" : "s"} grounded in your notes.`,
        });
      }
      if (opts?.book) setUseBookTake(true);
      if (opts?.preferArticle) setPreferArticle(true);
      setTab("followups");
    });
  };

  const onDraft = (reason: ReconnectReason, insight?: string) => {
    const result = draftMessage(enrichContact(contact), reason, {
      useBookTake,
      userNotes: notesBlob,
      insight,
    });
    setSelectedReasonId(reason.id);
    setDraft(result);
    setCopied(false);
    setNotReadOpen(false);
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
      text: "Logged — we won’t suggest this same angle again.",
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
        contact_background: "From your notes",
        article: "Article",
      }) as const,
    [],
  );

  const tabs: { id: WorkspaceTab; label: string }[] = [
    { id: "notes", label: "Notes" },
    { id: "followups", label: "Follow-ups" },
    { id: "profile", label: "Profile" },
  ];

  return (
    <div className="min-h-screen pb-20">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-fraunces)] text-2xl font-semibold text-[var(--ink)]">
            Thread
          </span>
          <span className="text-sm text-[var(--ink-soft)]">Your workspace</span>
        </Link>
        <div className="text-right text-sm text-[var(--ink-soft)]">
          <div className="font-semibold text-[var(--ink)]">{userProfile.name}</div>
          <div>{userProfile.headline}</div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap gap-2 border-b border-[var(--line)] pb-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "text-[var(--ink-soft)] hover:bg-white/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {notice && tab !== "notes" && (
          <div
            className={`mt-4 border px-4 py-3 text-sm ${
              notice.tone === "warn"
                ? "border-[var(--ember)]/35 bg-[var(--ember)]/10 text-[var(--ember-deep)]"
                : notice.tone === "ok"
                  ? "border-[var(--moss)]/35 bg-[var(--moss)]/10 text-[var(--moss)]"
                  : "border-[var(--honey)]/45 bg-[var(--honey)]/15 text-[var(--ink-soft)]"
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="mt-6">
          {tab === "notes" && (
            <NoteIntake
              notes={userNotes}
              onAdd={(n) => {
                setUserNotes((prev) => [n, ...prev]);
                setNotice({
                  tone: "ok",
                  text: "Note saved. When you’re ready, continue to follow-ups.",
                });
              }}
              onContinue={() => {
                if (!hasNotes && !notesBlob) return;
                setTab("followups");
              }}
            />
          )}

          {tab === "profile" && (
            <div className="animate-rise panel max-w-3xl p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--moss)]">
                Profile
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[var(--ink)]">
                {userProfile.name}
              </h1>
              <p className="mt-1 text-[var(--ink-soft)]">
                {userProfile.program} · {userProfile.school}
              </p>
              <p className="mt-4 text-lg text-[var(--ink)]">{userProfile.headline}</p>

              <h2 className="mt-8 font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                Background
              </h2>
              <ul className="mt-3 space-y-2 text-[var(--ink-soft)]">
                {userProfile.background.map((line) => (
                  <li key={line} className="border-l-2 border-[var(--honey)] pl-3">
                    {line}
                  </li>
                ))}
              </ul>

              <h2 className="mt-8 font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                Focus
              </h2>
              <p className="mt-2 text-[var(--ink-soft)]">
                {userProfile.focus.join(" · ")}
              </p>

              <h2 className="mt-8 font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                Your book take
              </h2>
              <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">
                {userProfile.bookTake}
              </p>

              <h2 className="mt-8 font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                How you like to follow up
              </h2>
              <ul className="mt-3 space-y-2 text-[var(--ink-soft)]">
                {userProfile.preferences.map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </div>
          )}

          {tab === "followups" && (
            <div className="animate-rise grid gap-6 lg:grid-cols-[230px_1fr_280px]">
              <aside className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--moss)]">
                  People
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
                            setNotReadOpen(false);
                            setSkimInsightText(null);
                          }}
                          className={`w-full px-3 py-3 text-left transition ${
                            active
                              ? "bg-[var(--ink)] text-[var(--paper)]"
                              : "panel text-[var(--ink)] hover:border-[var(--ember)]"
                          }`}
                        >
                          <div className="font-semibold">{c.name}</div>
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

                <div className="pt-3">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--moss)]">
                    Starters
                  </h2>
                  <ul className="mt-2 space-y-2">
                    {starterPrompts.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          className="panel w-full px-3 py-2 text-left text-sm text-[var(--ink-soft)] hover:border-[var(--honey)] hover:text-[var(--ink)]"
                          onClick={() => {
                            const c =
                              contacts.find((x) => x.id === p.contactId) ??
                              contacts[0];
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

              <section className="min-w-0 space-y-5">
                {!hasNotes && (
                  <div className="panel border-[var(--ember)]/30 p-5">
                    <h2 className="font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                      Notes come first
                    </h2>
                    <p className="mt-2 text-[var(--ink-soft)]">
                      Capture something from the conversation before asking Thread for
                      follow-up ideas — otherwise suggestions stay thin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("notes")}
                      className="btn-primary mt-4 px-4 py-2 text-sm"
                    >
                      Go to notes
                    </button>
                  </div>
                )}

                <div className="panel p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[var(--ink)]">
                        {contact.name}
                      </h1>
                      <p className="mt-1 text-[var(--ink-soft)]">
                        {contact.role} · {contact.company} · last touch{" "}
                        {contact.lastTouch}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => runSuggest(contact)}
                      className="btn-primary px-4 py-2.5 text-sm"
                    >
                      Suggest reasons
                    </button>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--ink-soft)]">
                    {enrichContact(contact).notes}
                  </p>
                </div>

                {status !== "idle" && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
                        Reasons to reconnect
                      </h2>
                      <label className="flex items-center gap-2 text-xs text-[var(--ink-soft)]">
                        <input
                          type="checkbox"
                          checked={useBookTake}
                          onChange={(e) => setUseBookTake(e.target.checked)}
                        />
                        Weave in my book take
                      </label>
                    </div>

                    {hookQuestion && (status === "none" || status === "limited") && (
                      <p className="text-sm italic text-[var(--ink-soft)]">
                        {hookQuestion}
                      </p>
                    )}

                    {reasons.map((reason, index) => {
                      const article = getArticle(reason.articleId);
                      const active = selectedReason?.id === reason.id;
                      return (
                        <article
                          key={reason.id}
                          className={`panel p-4 transition ${
                            active ? "border-[var(--ember)]" : ""
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--moss)]">
                              {index + 1}. {kindLabel[reason.kind]}
                            </span>
                            {reason.limitedContext && (
                              <span className="text-xs text-[var(--ember-deep)]">
                                Limited context
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-[var(--ink)]">
                            <span className="font-semibold">Why — </span>
                            {reason.why}
                          </p>
                          <p className="mt-2 text-sm text-[var(--ink-soft)]">
                            <span className="font-semibold text-[var(--ink)]">
                              Based on —{" "}
                            </span>
                            {reason.basedOn}
                          </p>
                          {article && (
                            <p className="mt-2 text-sm text-[var(--moss)]">
                              {article.title} · {article.publisher} · {article.date}
                              {article.promotional ? " · promotional" : ""} — open
                              before sharing
                            </p>
                          )}
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onDraft(reason)}
                              className="rounded-full bg-[var(--ember)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--ember-deep)]"
                            >
                              Draft message
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setNotice({
                                  tone: "info",
                                  text: `Suggested timing: ${reason.suggestedTiming}`,
                                })
                              }
                              className="btn-soft px-3 py-2 text-sm font-semibold"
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
                  <div className="animate-rise bg-[var(--ink)] p-5 text-[var(--paper)] sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-[family-name:var(--font-fraunces)] text-xl">
                        Draft for {contact.name.split(" ")[0]}
                      </h2>
                      <span className="text-xs text-[var(--honey-soft)]">
                        {draft.timingNote}
                      </span>
                    </div>
                    <pre className="mt-4 whitespace-pre-wrap font-[family-name:var(--font-nunito)] text-sm leading-relaxed text-white/90">
                      {draft.body}
                    </pre>
                    <p className="mt-4 text-xs text-white/55">{draft.disclaimer}</p>

                    {skimInsightText && (
                      <div className="mt-4 border border-[var(--honey)]/35 bg-white/5 px-3 py-3 text-sm text-[var(--honey-soft)]">
                        <div className="font-semibold text-[var(--honey)]">
                          After ~10 minutes
                        </div>
                        <p className="mt-1">{skimInsightText}</p>
                      </div>
                    )}

                    {notReadOpen && (
                      <div className="mt-4 space-y-3 border border-white/15 bg-white/5 p-4">
                        <p className="text-sm text-white/85">
                          No problem — you haven’t read it yet. Pick a warm next step:
                        </p>
                        <button
                          type="button"
                          className="block w-full rounded-full bg-[var(--honey)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--ink)] hover:bg-[var(--honey-soft)]"
                          onClick={() => {
                            const article = getArticle(selectedReason.articleId);
                            if (!article) {
                              setNotice({
                                tone: "info",
                                text: "This reason isn’t tied to an article — draft a personal note instead.",
                              });
                              setNotReadOpen(false);
                              return;
                            }
                            const insight = skimInsight(article);
                            setSkimInsightText(insight);
                            onDraft(selectedReason, insight);
                            setNotice({
                              tone: "ok",
                              text: "Here’s one insight from a short skim — woven into your draft.",
                            });
                          }}
                        >
                          a. Read ~10 mins and give me 1 insight
                        </button>
                        <button
                          type="button"
                          className="block w-full rounded-full border border-white/25 px-4 py-2.5 text-left text-sm font-semibold text-white hover:border-white/50"
                          onClick={() => {
                            setDraft(draftHecticDeferral(contact));
                            setSkimInsightText(null);
                            setNotReadOpen(false);
                            setCopied(false);
                            setNotice({
                              tone: "ok",
                              text: "Honest deferral ready — keeps the relationship warm without faking a read.",
                            });
                          }}
                        >
                          b. Draft: this week is hectic — I’ll come back next week
                        </button>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={copyDraft}
                        className="rounded-full bg-[var(--honey)] px-3 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--honey-soft)]"
                      >
                        {copied ? "Copied" : "Copy draft"}
                      </button>
                      <button
                        type="button"
                        onClick={markUsed}
                        className="rounded-full border border-white/25 px-3 py-2 text-sm text-white/85 hover:border-white/50"
                      >
                        Log as used
                      </button>
                      {selectedReason.kind === "article" && (
                        <button
                          type="button"
                          onClick={() => setNotReadOpen((v) => !v)}
                          className="rounded-full border border-white/20 px-3 py-2 text-sm text-white/80 hover:text-white"
                        >
                          I have not read it
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>

              <aside className="space-y-4">
                <div className="panel p-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--moss)]">
                    Knowledge
                  </h2>
                  <p className="mt-2 text-sm text-[var(--ink-soft)]">
                    Your notes plus the article shortlist. Web search stays off.
                  </p>
                  <ul className="mt-4 space-y-3">
                    {knowledgeDocs.map((doc) => (
                      <li
                        key={doc.id}
                        className="border-l-2 border-[var(--honey)] pl-3"
                      >
                        <div className="text-sm font-semibold text-[var(--ink)]">
                          {doc.title}
                        </div>
                        <div className="text-xs text-[var(--ink-soft)]">{doc.role}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="panel p-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--moss)]">
                    Never does
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--ink-soft)]">
                    <li>Send messages for you</li>
                    <li>Decide whom to contact</li>
                    <li>Invent articles or shared details</li>
                    <li>Claim you read something you didn’t</li>
                  </ul>
                </div>

                <div className="panel p-4 text-sm text-[var(--ink-soft)]">
                  <div className="font-semibold text-[var(--ink)]">Your notes</div>
                  <p className="mt-1">
                    {userNotes.length} saved · grounding every suggestion
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

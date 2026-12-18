import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="relative mx-auto grid min-h-[calc(100vh-5.5rem)] w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <section className="relative z-10">
          <p className="animate-rise text-sm font-semibold uppercase tracking-[0.2em] text-[var(--ember)]">
            Relationship follow-ups
          </p>
          <h1 className="animate-rise-delay-1 mt-3 font-[family-name:var(--font-fraunces)] text-[clamp(3rem,7vw,5rem)] leading-[0.98] tracking-tight text-[var(--ink)]">
            Thread
          </h1>
          <div className="brand-underline mt-3 h-[3px] w-32 rounded-full bg-[var(--honey)]" />
          <p className="animate-rise-delay-2 mt-6 max-w-md text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl">
            Capture what you heard. Find a genuine reason to reconnect. Draft the note — you send it.
          </p>
          <div className="animate-rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <Link href="/workspace/" className="btn-primary px-6 py-3 text-base">
              Open your workspace
            </Link>
            <a href="#how" className="btn-soft px-6 py-3 text-base">
              How it feels
            </a>
          </div>
          <p className="mt-6 max-w-sm text-sm text-[var(--ink-soft)]/85">
            Notes first. Warm drafts. Never auto-sends.
          </p>
        </section>

        <section
          aria-hidden
          className="relative hidden min-h-[28rem] overflow-hidden lg:block"
        >
          <div className="hero-orb absolute -right-6 top-4 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(243,213,154,0.7),rgba(212,106,76,0.35)_48%,transparent_72%)]" />
          <div className="absolute inset-x-6 bottom-8 top-14 bg-[linear-gradient(150deg,rgba(42,24,16,0.94),rgba(181,79,54,0.88))] p-8 text-[var(--paper)] shadow-[0_28px_70px_rgba(42,24,16,0.28)]">
            <p className="font-[family-name:var(--font-fraunces)] text-2xl leading-snug">
              Start with your notes.
              <br />
              Follow up like yourself.
            </p>
            <ul className="mt-8 space-y-4 text-sm leading-relaxed text-white/82">
              <li className="border-l-2 border-[var(--honey)] pl-3">
                Scan, type, or speak what you remember
              </li>
              <li className="border-l-2 border-[var(--honey-soft)] pl-3">
                Up to three warm reasons — Why + Based on
              </li>
              <li className="border-l-2 border-white/35 pl-3">
                Drafts you copy and send — Thread stops there
              </li>
            </ul>
          </div>
        </section>
      </main>

      <section id="how" className="border-t border-[var(--line)] bg-white/35 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
          {[
            {
              title: "Capture",
              body: "Bring the conversation in — typed notes, a photo of handwriting, or a quick voice note.",
            },
            {
              title: "Reconnect",
              body: "Get up to three human reasons to reach out, grounded in what you actually said and heard.",
            },
            {
              title: "You send",
              body: "Warm drafts and honest deferrals when you’re busy. Thread never claims you read what you didn’t.",
            },
          ].map((item) => (
            <div key={item.title}>
              <h2 className="font-[family-name:var(--font-fraunces)] text-2xl text-[var(--ink)]">
                {item.title}
              </h2>
              <p className="mt-3 leading-relaxed text-[var(--ink-soft)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-[var(--ink-soft)] sm:px-8">
        <span>Your workspace keeps the relationship personal.</span>
        <Link href="/workspace/" className="font-semibold text-[var(--ember-deep)] hover:underline">
          Enter your workspace →
        </Link>
      </footer>
    </div>
  );
}

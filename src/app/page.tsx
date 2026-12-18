import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="relative mx-auto grid min-h-[calc(100vh-5.5rem)] w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <section className="relative z-10">
          <p className="animate-rise text-sm font-medium uppercase tracking-[0.18em] text-[var(--sea-mid)]">
            For MBA recruiting
          </p>
          <h1 className="animate-rise-delay-1 mt-4 font-[family-name:var(--font-fraunces)] text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.05] tracking-tight text-[var(--ink)]">
            Followup
          </h1>
          <div className="brand-underline mt-3 h-[3px] w-28 bg-[var(--signal)]" />
          <p className="animate-rise-delay-2 mt-6 max-w-md text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl">
            Real reasons to reconnect — and drafts you send yourself.
          </p>
          <div className="animate-rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/workspace"
              className="rounded-md bg-[var(--ink)] px-5 py-3 text-base font-medium text-[var(--chalk)] transition hover:bg-[var(--sea)]"
            >
              Open Alex’s workspace
            </Link>
            <a
              href="#how"
              className="rounded-md border border-[var(--line)] bg-white/40 px-5 py-3 text-base text-[var(--ink-soft)] backdrop-blur transition hover:border-[var(--sea-mid)] hover:text-[var(--sea)]"
            >
              How it works
            </a>
          </div>
          <p className="mt-6 max-w-sm text-sm text-[var(--ink-soft)]/80">
            Never sends. Never invents articles. You always review.
          </p>
        </section>

        <section
          aria-hidden
          className="relative hidden min-h-[28rem] overflow-hidden rounded-none lg:block"
        >
          <div className="hero-orb absolute -right-8 top-6 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(232,212,138,0.55),rgba(47,111,120,0.35)_45%,transparent_70%)] blur-[2px]" />
          <div className="absolute inset-x-6 bottom-8 top-16 border border-white/50 bg-[linear-gradient(145deg,rgba(28,77,86,0.92),rgba(18,32,42,0.88))] p-8 text-[var(--chalk)] shadow-[0_30px_80px_rgba(18,32,42,0.25)]">
            <p className="font-[family-name:var(--font-fraunces)] text-2xl leading-snug">
              Up to three reasons.
              <br />
              One honest draft.
            </p>
            <ul className="mt-8 space-y-4 text-sm leading-relaxed text-white/80">
              <li className="border-l-2 border-[var(--signal)] pl-3">
                Why + Based on — grounded in your notes
              </li>
              <li className="border-l-2 border-[var(--signal-soft)] pl-3">
                Articles only with publisher and date
              </li>
              <li className="border-l-2 border-white/35 pl-3">
                You copy, edit, and send — the assistant stops at the draft
              </li>
            </ul>
          </div>
        </section>
      </main>

      <section id="how" className="border-t border-[var(--line)] bg-white/35 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
          {[
            {
              title: "Suggest",
              body: "Up to three reconnect reasons from open commitments, recommendations, shared topics, or a sourced article.",
            },
            {
              title: "Draft",
              body: "A message built around your view — with timing guidance. Never presented as final or sent.",
            },
            {
              title: "You send",
              body: "Quality gates drop weak or repeated ideas. Thin notes get a hook question, not a fake personalization.",
            },
          ].map((item) => (
            <div key={item.title}>
              <h2 className="font-[family-name:var(--font-fraunces)] text-2xl text-[var(--ink)]">
                {item.title}
              </h2>
              <p className="mt-3 text-[var(--ink-soft)] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl items-center justify-between px-5 py-8 text-sm text-[var(--ink-soft)] sm:px-8">
        <span>Demo workspace uses Alex’s MBA recruiting fixtures.</span>
        <Link href="/workspace" className="text-[var(--sea)] hover:underline">
          Enter workspace →
        </Link>
      </footer>
    </div>
  );
}

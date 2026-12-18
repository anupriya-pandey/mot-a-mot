import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="group flex items-baseline gap-2">
        <span className="font-[family-name:var(--font-fraunces)] text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[1.75rem]">
          Thread
        </span>
        <span className="hidden text-sm text-[var(--ink-soft)] sm:inline">
          stay close, thoughtfully
        </span>
      </Link>
      <nav className="flex items-center gap-3 text-sm">
        <Link
          href="/workspace/"
          className="text-[var(--ink-soft)] transition hover:text-[var(--ember-deep)]"
        >
          Your workspace
        </Link>
        <Link
          href="/workspace/"
          className="btn-primary px-4 py-2 text-[var(--paper)]"
        >
          Open Thread
        </Link>
      </nav>
    </header>
  );
}

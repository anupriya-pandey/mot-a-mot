import Link from "next/link";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="group flex items-baseline gap-2">
        <span
          className="font-[family-name:var(--font-fraunces)] text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[1.7rem]"
        >
          Followup
        </span>
        {!compact && (
          <span className="hidden text-sm text-[var(--ink-soft)] sm:inline">
            Relationship Intelligence
          </span>
        )}
      </Link>
      <nav className="flex items-center gap-4 text-sm text-[var(--ink-soft)]">
        <Link href="/workspace" className="transition hover:text-[var(--sea)]">
          Workspace
        </Link>
        <Link
          href="/workspace"
          className="rounded-md bg-[var(--sea)] px-3.5 py-2 font-medium text-[var(--chalk)] transition hover:bg-[var(--sea-mid)]"
        >
          Open demo
        </Link>
      </nav>
    </header>
  );
}

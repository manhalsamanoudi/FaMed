import Link from "next/link";

const TABS = [
  { href: "/admin", label: "Zugangscodes" },
  { href: "/admin/report", label: "Teilnehmer-Report" },
] as const;

/** Umschalter zwischen den Verwaltungsseiten. */
export function AdminTabs({ aktiv }: { aktiv: (typeof TABS)[number]["href"] }) {
  return (
    <nav aria-label="Verwaltung" className="flex flex-wrap gap-2 text-sm">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === aktiv ? "page" : undefined}
          className={`btn min-h-8 px-4 py-1 ${t.href === aktiv ? "btn-primary" : "btn-secondary font-normal"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

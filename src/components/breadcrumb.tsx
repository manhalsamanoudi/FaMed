import Link from "next/link";
import { IconChevronRight } from "./icons";

/** Brotkrumen-Navigation wie in Microsoft-Anwendungen: Startseite › Station › Fall. */
export function Breadcrumb({ teile }: { teile: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Navigationspfad">
      <ol className="flex flex-wrap items-center gap-1 text-[13px] text-muted">
        {teile.map((t, i) => (
          <li key={t.label} className="flex items-center gap-1">
            {i > 0 && <IconChevronRight className="h-3.5 w-3.5" />}
            {t.href ? (
              <Link href={t.href} className="rounded-[8px] px-1.5 py-0.5 transition-colors hover:bg-subtle hover:text-foreground">
                {t.label}
              </Link>
            ) : (
              <span aria-current="page" className="px-1.5 py-0.5 font-semibold text-foreground">
                {t.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

"use client";

/** Suchfeld mit Lupe, Löschen-Knopf (auch Escape) und Trefferzahl. */
export function Suchfeld({
  wert,
  onChange,
  label,
  platzhalter,
  treffer,
}: {
  wert: string;
  onChange: (v: string) => void;
  label: string;
  platzhalter: string;
  /** null = keine Suche aktiv */
  treffer: number | null;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:max-w-sm">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute h-4 w-4 text-muted"
          style={{ left: 12, top: "50%", transform: "translateY(-50%)" }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          role="searchbox"
          enterKeyHint="search"
          value={wert}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onChange("")}
          placeholder={platzhalter}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
          className="input w-full"
          style={{ paddingLeft: 36, paddingRight: 36 }}
        />
        {wert && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Suche leeren"
            className="absolute flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-foreground"
            style={{ right: 8, top: "50%", transform: "translateY(-50%)" }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>
      {treffer !== null && (
        <span className="text-sm text-muted" role="status">
          {treffer === 1 ? "1 Treffer" : `${treffer} Treffer`}
        </span>
      )}
    </div>
  );
}

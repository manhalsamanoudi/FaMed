/**
 * Gemeinsamer Hintergrund für Seitenköpfe (Unterseiten, Station, Übung):
 * Kartenfläche mit zwei Farbflecken und Punktraster, auf den Bereich beschnitten.
 * Mit einer tone-*-Klasse färbt sich der obere Fleck im Ton der Station.
 */
export function KopfFlaeche({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={`relative overflow-hidden border-b border-border bg-card ${className}`}>
      <span aria-hidden className="blob blob-tone -right-16 -top-28 h-80 w-80" />
      <span aria-hidden className="blob blob-2 -bottom-36 left-1/3 h-72 w-72" />
      <div
        aria-hidden
        className="bg-dots pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(90deg,transparent,black_55%,transparent)]"
      />
      <div className="relative">{children}</div>
    </section>
  );
}

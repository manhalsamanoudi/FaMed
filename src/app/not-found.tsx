import Link from "next/link";

export const metadata = { title: "Seite nicht gefunden" };

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-16">
      <p className="text-sm font-semibold text-muted">Fehler 404</p>
      <h1 className="text-3xl font-extrabold">Diese Seite gibt es nicht.</h1>
      <p className="text-muted">
        Vielleicht hat sich die Adresse geändert oder es hat sich ein Tippfehler eingeschlichen.
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        <Link href="/pruefungssituationen" className="btn btn-primary btn-lg">
          Zu den Prüfungssituationen
        </Link>
        <Link href="/" className="btn btn-secondary btn-lg">
          Zur Startseite
        </Link>
      </div>
    </main>
  );
}

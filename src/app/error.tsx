"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Statt der englischen Standardseite bei unerwarteten Fehlern. */
export default function Fehler({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-16">
      <h1 className="text-3xl font-extrabold">Da ist etwas schiefgelaufen.</h1>
      <p className="text-muted">
        Bitte versuchen Sie es noch einmal. Hilft das nicht, laden Sie die Seite neu.
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="btn btn-primary btn-lg">
          Erneut versuchen
        </button>
        <Link href="/pruefungssituationen" className="btn btn-secondary btn-lg">
          Zu den Prüfungssituationen
        </Link>
      </div>
    </main>
  );
}

"use client";

/** Letzte Rückfallebene (Fehler im Grundgerüst der Seite): schlicht, ohne eigene Stile. */
export default function GlobalerFehler({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="de">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1rem", maxWidth: "40rem", margin: "0 auto" }}>
        <title>Fehler – FitFürFaMed</title>
        <h1 style={{ fontSize: "1.75rem" }}>Da ist etwas schiefgelaufen.</h1>
        <p>Bitte versuchen Sie es noch einmal oder laden Sie die Seite neu.</p>
        <button
          type="button"
          onClick={() => retry()}
          style={{ marginTop: "1rem", padding: "0.75rem 1.25rem", fontSize: "1rem", cursor: "pointer" }}
        >
          Erneut versuchen
        </button>
      </body>
    </html>
  );
}

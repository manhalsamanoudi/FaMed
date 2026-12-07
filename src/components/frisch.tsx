"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/**
 * Next.js hält zuletzt besuchte Seiten versteckt mit ihrem Zustand fest (React Activity).
 * Hier soll jede Seite beim Wiederkommen frisch beginnen – keine halb gelaufene Aufgabe, kein alter Brief.
 * Sobald die Seite versteckt wird, bekommt der Inhalt einen neuen Schlüssel und wird neu aufgebaut.
 */
export function Frisch({ children }: { children: ReactNode }) {
  const [besuch, setBesuch] = useState(0);
  useLayoutEffect(() => () => setBesuch((n) => n + 1), []);
  return <Fragment key={besuch}>{children}</Fragment>;
}

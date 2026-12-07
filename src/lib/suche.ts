/** Für die Suche vereinfachen: klein, ohne Akzente (Yılmaz → yilmaz, Müller → muller), ß → ss. */
export function normalisiere(text: string): string {
  return text
    .toLocaleLowerCase("de-DE")
    .replace(/ß/g, "ss")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/**
 * Passt ein Eintrag zur Suche? Jedes Suchwort muss in einem der Felder vorkommen –
 * „ahmad molar“ findet Dr. Ahmad mit Code Molar-1234-Krone. Leere Suche passt immer.
 */
export function passtZurSuche(suche: string, ...felder: (string | null | undefined)[]): boolean {
  const woerter = normalisiere(suche).split(/\s+/).filter(Boolean);
  if (woerter.length === 0) return true;
  const text = felder.filter(Boolean).map((f) => normalisiere(f!)).join(" ");
  return woerter.every((w) => text.includes(w));
}

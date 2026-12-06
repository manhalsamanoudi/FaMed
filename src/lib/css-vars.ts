import type { CSSProperties } from "react";

/**
 * Setzt CSS-Variablen typsicher als style, z. B. cssVars({ delay: "0.2s" }) → { "--delay": "0.2s" }.
 * Erspart die verstreuten `as React.CSSProperties`-Umwandlungen.
 */
export function cssVars(vars: Record<string, string | number>, rest: CSSProperties = {}): CSSProperties {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(vars)) out[`--${k}`] = v;
  return { ...rest, ...out } as CSSProperties;
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LOGGED_OUT_EVENT, formatDateTime } from "@/lib/access/client-events";
import {
  INAKTIV_MS,
  WARNUNG_MS,
  beobachteAktivitaet,
  letzteAktivitaet,
  merkeAktivitaet,
} from "@/lib/access/inaktivitaet";
import { LogoMark, MARKE, Wordmark } from "./brand";
import { IconSettings, IconSignOut } from "./icons";

type SessionInfo = { rolle: "nutzer"; name: string; ablauf: string } | { rolle: "master" } | { rolle: "offen" };

const CHECK_INTERVAL_MS = 60_000;

const LEISTEN_KNOPF =
  "flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 font-medium text-muted transition-colors hover:bg-subtle hover:text-foreground";

const NAV = [
  { href: "/pruefungssituationen", label: "Prüfungssituationen", kurz: "Aufgaben", auch: ["/station", "/training"] },
  { href: "/gesamtpruefung", label: "Gesamtprüfung", kurz: "Prüfung", auch: [] },
  { href: "/drills", label: "Drills", kurz: "Drills", auch: [] },
  { href: "/so-funktionierts", label: "So funktioniert’s", kurz: "Ablauf", auch: [] },
  { href: "/bewertung", label: "Bewertung", kurz: "Bewertung", auch: [] },
];

function istAktiv(pfad: string, n: (typeof NAV)[number]) {
  return [n.href, ...n.auch].some((p) => pfad === p || pfad.startsWith(`${p}/`));
}

/** Hauptnavigation – breit mit vollen Namen, auf dem Handy als Pillenzeile mit Kurznamen. */
function NavLinks({ pfad, kompakt }: { pfad: string; kompakt: boolean }) {
  return NAV.map((n) => {
    const aktiv = istAktiv(pfad, n);
    const stil = kompakt
      ? `min-w-0 truncate rounded-full px-2 py-1.5 text-center text-[13px] font-semibold transition-colors ${
          aktiv ? "bg-accent text-accent-foreground" : "text-muted hover:bg-subtle"
        }`
      : `relative rounded-[10px] px-3 py-2 text-[14px] font-medium transition-colors ${
          aktiv ? "bg-accent-soft text-accent-text" : "text-muted hover:bg-subtle hover:text-foreground"
        }`;
    return (
      <Link key={n.href} href={n.href} aria-current={aktiv ? "page" : undefined} className={stil}>
        {kompakt ? n.kurz : n.label}
      </Link>
    );
  });
}

/** Kopfzeile: glasig, bleibt beim Scrollen oben; auf dem Handy mit eigener Navigationszeile. */
export function AppBar({ children, ohneNavigation = false }: { children?: React.ReactNode; ohneNavigation?: boolean }) {
  const pfad = usePathname();
  return (
    <header className="glass sticky top-0 z-40 border-b border-border/80">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-[10px] py-1"
          aria-label={`${MARKE} – Startseite`}
        >
          <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
          <span className="flex flex-col">
            <Wordmark className="text-[18px] leading-5" />
            <span className="text-[11px] font-medium leading-4 text-muted">Prüfungstraining Zahnmedizin</span>
          </span>
        </Link>
        {!ohneNavigation && (
          <nav aria-label="Hauptnavigation" className="hidden flex-1 items-center gap-1 md:flex">
            <NavLinks pfad={pfad} kompakt={false} />
          </nav>
        )}
        {children}
      </div>
      {!ohneNavigation && (
        <nav aria-label="Hauptnavigation" className="border-t border-border/80 md:hidden">
          <div className="mx-auto flex w-full max-w-6xl justify-between gap-0.5 px-2 py-1.5">
            <NavLinks pfad={pfad} kompakt />
          </div>
        </nav>
      )}
    </header>
  );
}

/**
 * Kopfzeile mit Marke und Anmeldestatus. Prüft regelmäßig, ob die Sitzung noch gilt –
 * so wird ein Gerät auch ohne Klick abgemeldet, wenn der Code woanders benutzt wurde.
 */
export function SessionBar() {
  const pathname = usePathname();
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const onLoginPage = pathname.startsWith("/zugang");

  // Vollständig neu laden statt weich navigieren: So bleibt nichts vom Konto im Browser zurück
  // (vorgeladene Seiten, versteckt gehaltene Seitenzustände) – wichtig, wenn danach jemand anderes
  // am selben Gerät arbeitet.
  const goToLogin = useCallback((grund: string) => {
    setInfo(null);
    window.location.replace(`/zugang?grund=${encodeURIComponent(grund)}`);
  }, []);

  const check = useCallback(async () => {
    try {
      const res = await fetch("/api/sitzung", { cache: "no-store" });
      if (res.status === 401) {
        const data = (await res.json().catch(() => ({}))) as { grund?: string };
        goToLogin(data.grund ?? "keine-anmeldung");
        return;
      }
      if (res.ok) setInfo((await res.json()) as SessionInfo);
    } catch {
      // Netzwerkfehler: beim nächsten Mal erneut prüfen
    }
  }, [goToLogin]);

  useEffect(() => {
    if (onLoginPage) return;
    const first = setTimeout(() => void check(), 0);
    const interval = setInterval(() => void check(), CHECK_INTERVAL_MS);
    const onFocus = () => void check();
    const onLoggedOut = (e: Event) => goToLogin(String((e as CustomEvent).detail));
    window.addEventListener("focus", onFocus);
    window.addEventListener(LOGGED_OUT_EVENT, onLoggedOut);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(LOGGED_OUT_EVENT, onLoggedOut);
    };
  }, [onLoginPage, check, goToLogin]);

  const logout = useCallback(
    async (grund = "abgemeldet") => {
      await fetch("/api/zugang", { method: "DELETE" }).catch(() => undefined);
      goToLogin(grund);
    },
    [goToLogin],
  );

  // Persönliche Codes: nach 15 Minuten ohne Eingabe abmelden, eine Minute vorher warnen. Master nie.
  const [restSekunden, setRestSekunden] = useState<number | null>(null);
  const ueberwachen = !onLoginPage && info?.rolle === "nutzer";
  useEffect(() => {
    if (!ueberwachen) return;
    if (letzteAktivitaet() === null) merkeAktivitaet();
    const aufraeumen = beobachteAktivitaet();
    const pruefe = () => {
      const still = Date.now() - (letzteAktivitaet() ?? Date.now());
      if (still >= INAKTIV_MS) {
        setRestSekunden(null);
        void logout("inaktiv");
      } else {
        setRestSekunden(still >= INAKTIV_MS - WARNUNG_MS ? Math.ceil((INAKTIV_MS - still) / 1000) : null);
      }
    };
    pruefe();
    const t = setInterval(pruefe, 1_000);
    // Nach Ruhezustand sofort prüfen, nicht erst beim nächsten Takt.
    document.addEventListener("visibilitychange", pruefe);
    return () => {
      aufraeumen();
      clearInterval(t);
      document.removeEventListener("visibilitychange", pruefe);
      setRestSekunden(null);
    };
  }, [ueberwachen, logout]);

  const showSession = !onLoginPage && info && info.rolle !== "offen";

  return (
    <>
      <AppBar ohneNavigation={onLoginPage}>
        {showSession && (
          <div className="flex flex-wrap items-center gap-x-1 text-[13px]">
            <span className="mr-1 flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-muted">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping-ring absolute inset-0 rounded-full bg-success" />
                <span className="relative h-2 w-2 rounded-full bg-success" />
              </span>
              {info.rolle === "master" ? (
                <>
                  Angemeldet mit <strong className="font-semibold text-foreground">Master-Code</strong>
                </>
              ) : (
                <>
                  <strong className="font-semibold text-foreground">{info.name}</strong>
                  <span className="hidden sm:inline">· gültig bis {formatDateTime(info.ablauf)}</span>
                </>
              )}
            </span>
            {info.rolle === "master" && (
              <Link href="/admin" className={LEISTEN_KNOPF}>
                <IconSettings className="h-4 w-4" />
                Verwaltung
              </Link>
            )}
            <button type="button" onClick={() => void logout()} className={LEISTEN_KNOPF}>
              <IconSignOut className="h-4 w-4" />
              Abmelden
            </button>
          </div>
        )}
      </AppBar>
      {restSekunden !== null && (
        <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4" role="alert">
          <div className="card flex flex-wrap items-center gap-3 border-l-4 border-l-warning p-4 shadow-lg">
            <p>
              Keine Aktivität – Sie werden in <strong className="tabular-nums">{restSekunden} Sekunden</strong>{" "}
              abgemeldet.
            </p>
            <button
              type="button"
              onClick={() => {
                merkeAktivitaet();
                setRestSekunden(null);
              }}
              className="btn btn-primary"
            >
              Angemeldet bleiben
            </button>
          </div>
        </div>
      )}
    </>
  );
}

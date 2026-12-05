"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LOGGED_OUT_EVENT, formatDateTime } from "@/lib/access/client-events";
import { IconSettings, IconSignOut, IconTooth } from "./icons";

type SessionInfo =
  | { rolle: "nutzer"; name: string; ablauf: string }
  | { rolle: "master" }
  | { rolle: "offen" };

const CHECK_INTERVAL_MS = 60_000;

const LEISTEN_KNOPF =
  "flex items-center gap-1.5 rounded-[4px] px-2 py-1.5 text-white hover:bg-white/15 focus-visible:outline-white";

/** Blaue App-Leiste wie in Microsoft-365-Anwendungen. */
export function AppBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="bg-appbar text-white">
      <div className="mx-auto flex min-h-12 w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-[4px] py-1 focus-visible:outline-white"
          aria-label="FaMed Zahnmedizin – Startseite"
        >
          <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-white text-[#0f6cbd]">
            <IconTooth className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[16px] font-semibold leading-5">FaMed Zahnmedizin</span>
          <span aria-hidden className="hidden h-4 w-px bg-white/50 sm:block" />
          <span className="hidden leading-5 text-white/90 sm:block">Prüfungstraining</span>
        </Link>
        {children}
      </div>
    </header>
  );
}

/**
 * Kopfzeile mit Marke und Anmeldestatus. Prüft regelmäßig, ob die Sitzung noch gilt –
 * so wird ein Gerät auch ohne Klick abgemeldet, wenn der Code woanders benutzt wurde.
 */
export function SessionBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const onLoginPage = pathname.startsWith("/zugang");

  const goToLogin = useCallback(
    (grund: string) => {
      setInfo(null);
      router.replace(`/zugang?grund=${encodeURIComponent(grund)}`);
    },
    [router],
  );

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

  async function logout() {
    await fetch("/api/zugang", { method: "DELETE" }).catch(() => undefined);
    goToLogin("abgemeldet");
  }

  const showSession = !onLoginPage && info && info.rolle !== "offen";

  return (
    <AppBar>
      {showSession && (
        <div className="flex flex-wrap items-center gap-x-1 text-[13px]">
          <span className="mr-2 text-white/90">
            {info.rolle === "master" ? (
              <>
                Angemeldet mit <strong className="font-semibold text-white">Master-Code</strong>
              </>
            ) : (
              <>
                <strong className="font-semibold text-white">{info.name}</strong> · gültig bis{" "}
                {formatDateTime(info.ablauf)}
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
  );
}

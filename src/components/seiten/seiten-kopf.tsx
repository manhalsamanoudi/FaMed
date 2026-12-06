/** Kopfbereich einer Unterseite: kleine Überschrift, Titel, Einleitung – einheitlich für alle Seiten. */
export function SeitenKopf({
  eyebrow,
  icon: Icon,
  titel,
  children,
}: {
  eyebrow: string;
  icon: (p: { className?: string }) => React.ReactNode;
  titel: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-card">
      <span className="blob -right-16 -top-24 h-72 w-72" style={{ background: "var(--glow-1)" }} />
      <span
        className="blob -bottom-32 left-1/3 h-64 w-64"
        style={{ background: "var(--glow-2)", animationDelay: "-8s" }}
      />
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(90deg,transparent,black_55%,transparent)]" />
      <div className="animate-fade-up relative mx-auto w-full max-w-6xl px-4 pb-10 pt-10 sm:pb-12 sm:pt-12">
        <p className="eyebrow">
          <Icon className="h-4 w-4" /> {eyebrow}
        </p>
        <h1 className="mt-2 max-w-3xl text-[32px] font-extrabold leading-10 sm:text-[42px] sm:leading-[50px]">{titel}</h1>
        {children && <div className="mt-3 max-w-2xl text-[16px] leading-7 text-muted">{children}</div>}
      </div>
    </section>
  );
}

/** Zwischenüberschrift innerhalb einer Seite. */
export function Abschnittstitel({ titel, text }: { titel: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-[22px] font-bold leading-8 sm:text-[26px]">{titel}</h2>
      {text && <p className="mt-1.5 text-[15px] leading-6 text-muted">{text}</p>}
    </div>
  );
}

import { KopfFlaeche } from "../kopf-flaeche";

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
    <KopfFlaeche>
      <div className="animate-fade-up mx-auto w-full max-w-6xl px-4 pb-10 pt-10 sm:pb-12 sm:pt-12">
        <p className="eyebrow">
          <Icon className="h-4 w-4" /> {eyebrow}
        </p>
        <h1 className="mt-2 max-w-3xl text-[32px] font-extrabold leading-10 sm:text-[42px] sm:leading-[50px]">{titel}</h1>
        {children && <div className="mt-3 max-w-2xl text-[16px] leading-7 text-muted">{children}</div>}
      </div>
    </KopfFlaeche>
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

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCase, listCases } from "@/content/cases";
import { STATIONS, toPublicCase } from "@/lib/cases/schema";
import { LetterRunner } from "@/components/letter-runner";
import { StationRunner } from "@/components/station-runner";

/** Alle Fälle sind zur Build-Zeit bekannt → Seiten werden statisch vorgerendert. */
export async function generateStaticParams() {
  return listCases().map((c) => ({ caseId: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/training/[caseId]">) {
  const c = getCase((await params).caseId);
  return { title: c ? `${c.title} · ${STATIONS[c.stationType].label}` : "Seite nicht gefunden" };
}

export default function TrainingPage({ params }: PageProps<"/training/[caseId]">) {
  return (
    <Suspense fallback={<p className="p-6 text-muted">Fall wird geladen …</p>}>
      {params.then(({ caseId }) => (
        <CaseStation caseId={caseId} />
      ))}
    </Suspense>
  );
}

function CaseStation({ caseId }: { caseId: string }) {
  const c = getCase(caseId);
  if (!c) notFound();
  // Nur der öffentliche Teil (ohne Rollenkarte, Rubrik, Beispiele, Skript) geht an den Browser.
  const data = toPublicCase(c);
  return c.stationType === "arztbrief" ? <LetterRunner caseData={data} /> : <StationRunner caseData={data} />;
}

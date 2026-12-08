import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DrillRunner } from "@/components/drills/drill-runner";
import { DRILL_IDS, DRILL_KATALOG, istDrillId } from "@/lib/drills/katalog";

export async function generateStaticParams() {
  return DRILL_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/drills/[id]">) {
  const { id } = await params;
  return { title: istDrillId(id) ? `Drill: ${DRILL_KATALOG[id].titel}` : "Drill" };
}

export default function DrillSeite({ params }: PageProps<"/drills/[id]">) {
  return (
    <Suspense fallback={<p className="p-6 text-muted">Drill wird geladen …</p>}>
      {params.then(({ id }) => {
        if (!istDrillId(id)) notFound();
        return <DrillRunner drillId={id} />;
      })}
    </Suspense>
  );
}

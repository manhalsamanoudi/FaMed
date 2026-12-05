import { Suspense } from "react";
import { AccessForm } from "@/components/access-form";
import { IconTooth } from "@/components/icons";

export const metadata = { title: "Zugang" };

export default function ZugangPage() {
  return (
    <main className="flex w-full flex-1 items-start justify-center px-4 py-10 sm:items-center sm:py-16">
      <div className="card w-full max-w-[440px] p-8 sm:p-11">
        <div className="flex items-center gap-2 text-accent-text">
          <IconTooth className="h-6 w-6" />
          <span className="text-[15px] font-semibold text-foreground">FaMed Zahnmedizin</span>
        </div>
        <h1 className="mt-5 text-[24px] font-semibold leading-8">Anmelden</h1>
        <p className="mt-1 text-muted">Geben Sie den Zugangscode ein, den Sie erhalten haben.</p>
        <Suspense fallback={null}>
          <AccessForm />
        </Suspense>
      </div>
    </main>
  );
}

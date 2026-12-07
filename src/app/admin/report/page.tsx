import { AdminTabs } from "@/components/admin-tabs";
import { TeilnehmerReport } from "@/components/teilnehmer-report";

export const metadata = { title: "Teilnehmer-Report" };

export default function ReportPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <AdminTabs aktiv="/admin/report" />
      <h1 className="mt-6 text-[28px] font-semibold leading-9">Teilnehmer-Report</h1>
      <p className="mt-1 text-muted">
        Was jede Person geübt hat, wie sie abgeschnitten hat und wie sie sich entwickelt. Gespeichert
        werden nur Punkte und Hinweise – keine Briefe, Gesprächstexte oder Aufnahmen.
      </p>
      <div className="mt-8">
        <TeilnehmerReport />
      </div>
    </main>
  );
}

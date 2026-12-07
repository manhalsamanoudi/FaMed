import { AdminPanel } from "@/components/admin-panel";
import { AdminTabs } from "@/components/admin-tabs";

export const metadata = { title: "Verwaltung" };

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <AdminTabs aktiv="/admin" />
      <h1 className="mt-6 text-[28px] font-semibold leading-9">Zugangscodes verwalten</h1>
      <p className="mt-1 text-muted">
        Codes erstellen und per WhatsApp weitergeben. Jeder Code gilt ab der ersten Anmeldung für die
        gewählte Laufzeit und immer nur auf einem Gerät.
      </p>
      <div className="mt-8">
        <AdminPanel />
      </div>
    </main>
  );
}

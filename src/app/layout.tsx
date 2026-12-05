import type { Metadata } from "next";
import { Suspense } from "react";
import { AppBar, SessionBar } from "@/components/session-bar";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FaMed Zahnmedizin – Prüfungstraining",
    template: "%s – FaMed Zahnmedizin",
  },
  description:
    "Realistisches Training für die FaMed Zahnmedizin: Anamnesegespräch, Aufklärungsgespräch, Patientenvorstellung und Arztbrief mit KI-Gesprächspartnern und Auswertung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<AppBar />}>
          <SessionBar />
        </Suspense>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

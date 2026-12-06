import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { AppBar, SessionBar } from "@/components/session-bar";
import { SiteFooter } from "@/components/site-footer";
import { MARKE } from "@/lib/marke";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"], // latin-ext für Namen wie Yılmaz, Ayşe
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${MARKE} – Prüfungstraining Zahnmedizin`,
    template: `%s – ${MARKE}`,
  },
  description:
    `${MARKE}: realistisches Training für die FaMed Zahnmedizin – Anamnesegespräch, Aufklärungsgespräch, Patientenvorstellung und Arztbrief mit KI-Gesprächspartnern und Auswertung.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${jakarta.variable} h-full antialiased`}>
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

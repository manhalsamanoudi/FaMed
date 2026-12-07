import { Frisch } from "@/components/frisch";

/** Jede Seite beginnt beim Wiederkommen frisch (siehe Frisch). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <Frisch>{children}</Frisch>;
}

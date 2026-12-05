import type { StationType } from "@/lib/cases/schema";
import { IconChatInfo, IconDocumentEdit, IconPeople, IconPersonChat } from "./icons";

/** Ein festes Icon je Prüfungssituation. */
export const STATION_ICON: Record<StationType, (p: { className?: string }) => React.ReactNode> = {
  anamnese: IconPersonChat,
  aufklaerung: IconChatInfo,
  vorstellung: IconPeople,
  arztbrief: IconDocumentEdit,
};

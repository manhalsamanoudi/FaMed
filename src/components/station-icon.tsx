import type { StationType } from "@/lib/cases/schema";
import { IconChatInfo, IconDocumentEdit, IconPeople, IconPersonChat } from "./icons";

/** Ein festes Icon je Prüfungssituation. */
export const STATION_ICON: Record<StationType, (p: { className?: string }) => React.ReactNode> = {
  anamnese: IconPersonChat,
  aufklaerung: IconChatInfo,
  vorstellung: IconPeople,
  arztbrief: IconDocumentEdit,
};

/** Fester Farbton je Prüfungssituation (Klassen aus globals.css). */
export const STATION_TONE: Record<StationType, string> = {
  anamnese: "tone-blue",
  aufklaerung: "tone-teal",
  vorstellung: "tone-violet",
  arztbrief: "tone-amber",
};

import { FORMATIONS, isFormationName } from "./formations";
import type { SlotSnapshot } from "./types";

const HEX = /^#[0-9a-fA-F]{6}$/;

export interface LineupInput {
  formation: string;
  title: string | null;
  slots: SlotSnapshot[];
}

/**
 * Validates a POST /api/lineups body. Enforces exactly one GK and a full XI;
 * otherwise people can build whatever they want — arguments are the point.
 */
export function validateLineup(body: unknown): { ok: true; value: LineupInput } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Corps invalide" };
  const b = body as Record<string, unknown>;

  if (typeof b.formation !== "string" || !isFormationName(b.formation)) {
    return { ok: false, error: "Formation inconnue" };
  }
  const formation = FORMATIONS[b.formation];

  let title: string | null = null;
  if (b.title != null) {
    if (typeof b.title !== "string") return { ok: false, error: "Titre invalide" };
    title = b.title.trim().slice(0, 80) || null;
  }

  if (!Array.isArray(b.slots) || b.slots.length !== 11) {
    return { ok: false, error: "Il faut exactement 11 joueurs" };
  }

  const seen = new Set<number>();
  const slots: SlotSnapshot[] = [];
  for (const raw of b.slots) {
    if (typeof raw !== "object" || raw === null) return { ok: false, error: "Slot invalide" };
    const s = raw as Record<string, unknown>;
    const idx = s.slot;
    if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx > 10 || seen.has(idx)) {
      return { ok: false, error: "Index de slot invalide" };
    }
    seen.add(idx);
    const role = formation[idx].role;
    if (s.role !== role) return { ok: false, error: "Rôle incohérent avec la formation" };
    if (typeof s.surname !== "string" || !s.surname.trim() || s.surname.length > 40) {
      return { ok: false, error: "Nom de joueur invalide" };
    }
    let number: number | null = null;
    if (s.number != null) {
      if (typeof s.number !== "number" || !Number.isInteger(s.number) || s.number < 1 || s.number > 99) {
        return { ok: false, error: "Numéro invalide" };
      }
      number = s.number;
    }
    if (typeof s.club_code !== "string" || !s.club_code || s.club_code.length > 5) {
      return { ok: false, error: "Code club invalide" };
    }
    if (typeof s.colour_primary !== "string" || !HEX.test(s.colour_primary)) {
      return { ok: false, error: "Couleur invalide" };
    }
    if (typeof s.colour_secondary !== "string" || !HEX.test(s.colour_secondary)) {
      return { ok: false, error: "Couleur invalide" };
    }
    slots.push({
      slot: idx,
      role,
      surname: s.surname.trim(),
      number,
      club_code: s.club_code,
      colour_primary: s.colour_primary,
      colour_secondary: s.colour_secondary,
    });
  }

  const gkCount = slots.filter((s) => s.role === "GK").length;
  if (gkCount !== 1) return { ok: false, error: "Il faut exactement un gardien" };

  slots.sort((a, b2) => a.slot - b2.slot);
  return { ok: true, value: { formation: b.formation, title, slots } };
}

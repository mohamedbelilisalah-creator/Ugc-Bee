export type Role = "GK" | "DF" | "MF" | "FW";

export interface FormationSlot {
  role: Role;
  /** Percentage coordinates on the pitch container (0–100). */
  x: number;
  y: number;
}

export interface Club {
  slug: string;
  name_fr: string;
  name_ar: string;
  short_code: string;
  colour_primary: string;
  colour_secondary: string;
  crest_url?: string | null;
}

/** A player as served to the builder: joined with club colours. */
export interface PlayerWithClub {
  id: number | string;
  surname_fr: string;
  name_fr: string;
  name_ar: string | null;
  number: number | null;
  position: Role;
  club_slug: string;
  club_code: string;
  club_name: string;
  colour_primary: string;
  colour_secondary: string;
}

/**
 * Frozen snapshot stored inside `lineups.slots`. No foreign keys — a lineup
 * shared in October must render identically in March (see brief §2/§4).
 */
export interface SlotSnapshot {
  slot: number;
  role: Role;
  surname: string;
  number: number | null;
  club_code: string;
  colour_primary: string;
  colour_secondary: string;
}

export interface Lineup {
  slug: string;
  formation: string;
  title: string | null;
  slots: SlotSnapshot[];
  created_at: string;
  view_count: number;
}

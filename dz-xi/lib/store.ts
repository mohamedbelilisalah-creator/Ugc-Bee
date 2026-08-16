import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { customAlphabet } from "nanoid";
import { parseCsv } from "./csv";
import type { Club, Lineup, PlayerWithClub, Role, SlotSnapshot } from "./types";

/**
 * Data layer. With Supabase env vars set it talks to Postgres; without them it
 * falls back to the CSV seed files and an in-memory lineup store so the whole
 * loop (build → save → /xi/[slug] → OG image) is testable locally.
 * The in-memory store is DEV ONLY — lineups do not survive a restart.
 */

const nanoid = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  10
);

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

let _client: SupabaseClient | null = null;
function supabase(): SupabaseClient {
  if (!_client) {
    _client = createClient(SUPABASE_URL!, SUPABASE_KEY!, {
      auth: { persistSession: false },
    });
  }
  return _client;
}

// ---------- Local CSV fallback ----------

interface LocalData {
  clubs: Club[];
  players: PlayerWithClub[];
}

let _local: LocalData | null = null;

function loadLocal(): LocalData {
  if (_local) return _local;
  const dataDir = path.join(process.cwd(), "data");
  const clubRows = parseCsv(fs.readFileSync(path.join(dataDir, "clubs.csv"), "utf8"));
  const clubs: Club[] = clubRows.map((r) => ({
    slug: r.club_slug,
    name_fr: r.name_fr,
    name_ar: r.name_ar,
    short_code: r.short_code,
    colour_primary: r.colour_primary,
    colour_secondary: r.colour_secondary,
  }));
  const bySlug = new Map(clubs.map((c) => [c.slug, c]));
  const squadRows = parseCsv(fs.readFileSync(path.join(dataDir, "squads.csv"), "utf8"));
  const players: PlayerWithClub[] = squadRows
    .filter((r) => r.active !== "false")
    .map((r, i) => {
      const club = bySlug.get(r.club_slug);
      if (!club) throw new Error(`squads.csv: unknown club_slug '${r.club_slug}'`);
      return {
        id: `local-${i}`,
        surname_fr: r.surname_fr,
        name_fr: r.name_fr,
        name_ar: r.name_ar || null,
        number: r.number ? Number(r.number) : null,
        position: r.position as Role,
        club_slug: club.slug,
        club_code: club.short_code,
        club_name: club.name_fr,
        colour_primary: club.colour_primary,
        colour_secondary: club.colour_secondary,
      };
    });
  _local = { clubs, players };
  return _local;
}

const globalLineups = globalThis as unknown as {
  __dzxiLineups?: Map<string, Lineup>;
};
function localLineups(): Map<string, Lineup> {
  globalLineups.__dzxiLineups ??= new Map();
  return globalLineups.__dzxiLineups;
}

// ---------- Public API ----------

export async function getClubs(): Promise<Club[]> {
  if (!hasSupabase) return loadLocal().clubs;
  const { data, error } = await supabase()
    .from("clubs")
    .select("slug,name_fr,name_ar,short_code,colour_primary,colour_secondary,crest_url")
    .order("name_fr");
  if (error) throw error;
  return data as Club[];
}

interface PlayerRow {
  id: number;
  surname_fr: string;
  name_fr: string;
  name_ar: string | null;
  number: number | null;
  position: Role;
  clubs: {
    slug: string;
    short_code: string;
    name_fr: string;
    colour_primary: string;
    colour_secondary: string;
  } | null;
}

export async function getPlayers(): Promise<PlayerWithClub[]> {
  if (!hasSupabase) return loadLocal().players;
  const { data, error } = await supabase()
    .from("players")
    .select(
      "id,surname_fr,name_fr,name_ar,number,position,clubs(slug,short_code,name_fr,colour_primary,colour_secondary)"
    )
    .eq("active", true)
    .order("surname_fr");
  if (error) throw error;
  return (data as unknown as PlayerRow[])
    .filter((p) => p.clubs)
    .map((p) => ({
      id: p.id,
      surname_fr: p.surname_fr,
      name_fr: p.name_fr,
      name_ar: p.name_ar,
      number: p.number,
      position: p.position,
      club_slug: p.clubs!.slug,
      club_code: p.clubs!.short_code,
      club_name: p.clubs!.name_fr,
      colour_primary: p.clubs!.colour_primary,
      colour_secondary: p.clubs!.colour_secondary,
    }));
}

export async function createLineup(input: {
  formation: string;
  title: string | null;
  slots: SlotSnapshot[];
}): Promise<string> {
  const slug = nanoid();
  if (!hasSupabase) {
    localLineups().set(slug, {
      slug,
      formation: input.formation,
      title: input.title,
      slots: input.slots,
      created_at: new Date().toISOString(),
      view_count: 0,
    });
    return slug;
  }
  const { error } = await supabase().from("lineups").insert({
    slug,
    formation: input.formation,
    title: input.title,
    slots: input.slots,
  });
  if (error) throw error;
  return slug;
}

export async function getLineup(slug: string): Promise<Lineup | null> {
  if (!hasSupabase) return localLineups().get(slug) ?? null;
  const { data, error } = await supabase()
    .from("lineups")
    .select("slug,formation,title,slots,created_at,view_count")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as Lineup) ?? null;
}

/** Fire-and-forget; failures must never break the page. */
export async function incrementViews(slug: string): Promise<void> {
  try {
    if (!hasSupabase) {
      const l = localLineups().get(slug);
      if (l) l.view_count += 1;
      return;
    }
    await supabase().rpc("increment_lineup_views", { p_slug: slug });
  } catch {
    // ignore
  }
}

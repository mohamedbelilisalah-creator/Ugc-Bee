/**
 * Idempotent seed: upserts data/clubs.csv and data/squads.csv into Supabase.
 * Safe to re-run after each mercato (brief §5).
 *
 * Usage:  npm run seed   (reads .env / .env.local via dotenv)
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { parseCsv } from "../lib/csv";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Copy .env.example to .env.local and fill in your Supabase project keys."
  );
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const dataDir = path.join(process.cwd(), "data");

async function main() {
  // --- clubs ---
  const clubRows = parseCsv(fs.readFileSync(path.join(dataDir, "clubs.csv"), "utf8"));
  const clubs = clubRows.map((r) => ({
    slug: r.club_slug,
    name_fr: r.name_fr,
    name_ar: r.name_ar,
    short_code: r.short_code,
    colour_primary: r.colour_primary,
    colour_secondary: r.colour_secondary,
  }));
  const { error: clubErr } = await supabase
    .from("clubs")
    .upsert(clubs, { onConflict: "slug" });
  if (clubErr) throw clubErr;
  console.log(`✓ ${clubs.length} clubs upserted`);

  // --- resolve club ids ---
  const { data: clubIds, error: idErr } = await supabase.from("clubs").select("id,slug");
  if (idErr) throw idErr;
  const idBySlug = new Map(clubIds!.map((c) => [c.slug, c.id]));

  // --- players ---
  const squadRows = parseCsv(fs.readFileSync(path.join(dataDir, "squads.csv"), "utf8"));
  const players = squadRows.map((r) => {
    const club_id = idBySlug.get(r.club_slug);
    if (!club_id) throw new Error(`squads.csv: unknown club_slug '${r.club_slug}'`);
    return {
      club_id,
      surname_fr: r.surname_fr,
      name_fr: r.name_fr,
      name_ar: r.name_ar || null,
      number: r.number ? Number(r.number) : null,
      position: r.position,
      active: r.active !== "false",
    };
  });
  const { error: playerErr } = await supabase
    .from("players")
    .upsert(players, { onConflict: "club_id,name_fr,surname_fr" });
  if (playerErr) throw playerErr;
  console.log(`✓ ${players.length} players upserted`);

  // Players present in the DB but removed from the CSV are NOT deleted —
  // soft-delete by setting active=false in the CSV instead (brief §2).
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

"use client";

import { useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { Club, PlayerWithClub, Role } from "@/lib/types";

const POSITIONS: (Role | "TOUS")[] = ["TOUS", "GK", "DF", "MF", "FW"];

/** Accent-insensitive lowercase for Latin search. */
function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function PlayerCard({
  player,
  onPick,
  placed,
}: {
  player: PlayerWithClub;
  onPick: (p: PlayerWithClub) => void;
  placed: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `player-${player.id}`,
    data: { player },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onPick(player)}
      {...listeners}
      {...attributes}
      className={`flex w-full items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-2 text-left transition hover:bg-white/10 ${
        placed ? "opacity-40" : ""
      } ${isDragging ? "z-50 opacity-80" : ""}`}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
          : undefined
      }
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
        style={{ backgroundColor: player.colour_primary, color: player.colour_secondary }}
      >
        {player.number ?? player.position}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{player.surname_fr}</span>
        <span className="block truncate text-xs text-white/50">
          {player.name_fr} · {player.club_code} · {player.position}
        </span>
      </span>
    </button>
  );
}

export default function PlayerDrawer({
  open,
  onClose,
  clubs,
  players,
  placedIds,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  clubs: Club[];
  players: PlayerWithClub[];
  placedIds: Set<string | number>;
  onPick: (p: PlayerWithClub) => void;
}) {
  const [clubFilter, setClubFilter] = useState<string>("");
  const [posFilter, setPosFilter] = useState<Role | "TOUS">("TOUS");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim();
    const qn = norm(q);
    return players.filter((p) => {
      if (clubFilter && p.club_slug !== clubFilter) return false;
      if (posFilter !== "TOUS" && p.position !== posFilter) return false;
      if (!q) return true;
      // Match Latin input against surname/name and Arabic input against name_ar.
      return (
        norm(p.surname_fr).includes(qn) ||
        norm(p.name_fr).includes(qn) ||
        (p.name_ar ?? "").includes(q)
      );
    });
  }, [players, clubFilter, posFilter, query]);

  return (
    <>
      {/* mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-x-0 bottom-0 z-40 flex max-h-[75dvh] flex-col rounded-t-2xl border-t border-white/10 bg-neutral-900 transition-transform md:static md:z-auto md:max-h-none md:translate-y-0 md:rounded-xl md:border ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-3 pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-white/70">
            Joueurs
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-sm text-white/60 hover:bg-white/10 md:hidden"
          >
            Fermer
          </button>
        </div>
        <div className="flex flex-col gap-2 px-3 pb-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (latin ou عربية)…"
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/40 focus:border-emerald-400"
          />
          <select
            value={clubFilter}
            onChange={(e) => setClubFilter(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-emerald-400"
          >
            <option value="">Tous les clubs</option>
            {clubs.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name_fr}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            {POSITIONS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPosFilter(p)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold transition ${
                  posFilter === p
                    ? "bg-emerald-500 text-black"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 space-y-1.5 overflow-y-auto p-3 pt-1 md:max-h-[60dvh]">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-white/40">
              Aucun joueur — le fichier data/squads.csv est un jeu de départ à compléter.
            </p>
          ) : (
            filtered.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                onPick={onPick}
                placed={placedIds.has(p.id)}
              />
            ))
          )}
        </div>
      </aside>
    </>
  );
}

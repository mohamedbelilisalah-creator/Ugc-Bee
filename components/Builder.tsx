"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { FORMATIONS, FORMATION_NAMES, type FormationName } from "@/lib/formations";
import type { Club, PlayerWithClub, SlotSnapshot } from "@/lib/types";
import Pitch from "./Pitch";
import PlayerDrawer from "./PlayerDrawer";

function toSnapshot(p: PlayerWithClub, slot: number, role: SlotSnapshot["role"]): SlotSnapshot {
  return {
    slot,
    role,
    surname: p.surname_fr,
    number: p.number,
    club_code: p.club_code,
    colour_primary: p.colour_primary,
    colour_secondary: p.colour_secondary,
  };
}

/**
 * Tap-to-select → tap-to-place is the primary interaction (mobile Safari drag
 * is unreliable in a scrolling page — brief §7). Drag via dnd-kit is a
 * desktop enhancement on top.
 */
export default function Builder({
  clubs,
  players,
}: {
  clubs: Club[];
  players: PlayerWithClub[];
}) {
  const router = useRouter();
  const [formation, setFormation] = useState<FormationName>("4-3-3");
  const [slots, setSlots] = useState<(SlotSnapshot | null)[]>(Array(11).fill(null));
  // Map slot index → player id, to grey out placed players in the drawer.
  const [slotPlayerIds, setSlotPlayerIds] = useState<(string | number | null)[]>(
    Array(11).fill(null)
  );
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const placedIds = useMemo(
    () => new Set(slotPlayerIds.filter((id): id is string | number => id != null)),
    [slotPlayerIds]
  );
  const filledCount = slots.filter(Boolean).length;

  function placePlayer(p: PlayerWithClub, slotIndex: number) {
    const role = FORMATIONS[formation][slotIndex].role;
    setSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = toSnapshot(p, slotIndex, role);
      return next;
    });
    setSlotPlayerIds((prev) => {
      const next = prev.map((id) => (id === p.id ? null : id)); // no duplicates
      next[slotIndex] = p.id;
      return next;
    });
    // A player may have been evicted from another slot above; clear its snapshot.
    setSlots((prev) =>
      prev.map((s, i) => {
        if (i === slotIndex) return s;
        return slotPlayerIds[i] === p.id ? null : s;
      })
    );
  }

  function handleSlotTap(index: number) {
    if (slots[index] && selectedSlot !== index) {
      // Tapping a filled slot selects it; tapping it again removes the player.
      setSelectedSlot(index);
      setDrawerOpen(true);
      return;
    }
    if (slots[index] && selectedSlot === index) {
      setSlots((prev) => prev.map((s, i) => (i === index ? null : s)));
      setSlotPlayerIds((prev) => prev.map((id, i) => (i === index ? null : id)));
      setSelectedSlot(null);
      return;
    }
    setSelectedSlot(index);
    setDrawerOpen(true);
  }

  function handlePick(p: PlayerWithClub) {
    // If a slot is selected, place there; otherwise first free role-matching slot.
    let target = selectedSlot;
    if (target == null) {
      const layout = FORMATIONS[formation];
      target = layout.findIndex((s, i) => s.role === p.position && !slots[i]);
      if (target === -1) target = slots.findIndex((s) => !s);
      if (target === -1) return;
    }
    placePlayer(p, target);
    setSelectedSlot(null);
    setDrawerOpen(false);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const m = /^slot-(\d+)$/.exec(String(over.id));
    if (!m) return;
    const slotIndex = Number(m[1]);
    const player = (active.data.current as { player?: PlayerWithClub } | undefined)?.player;
    if (player) placePlayer(player, slotIndex);
  }

  function switchFormation(next: FormationName) {
    if (next === formation) return;
    // Keep placed players where roles allow (brief phase 4): match by role, in order.
    const oldLayout = FORMATIONS[formation];
    const newLayout = FORMATIONS[next];
    const placed = slots
      .map((s, i) => (s ? { snap: s, playerId: slotPlayerIds[i], role: oldLayout[i].role } : null))
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const nextSlots: (SlotSnapshot | null)[] = Array(11).fill(null);
    const nextIds: (string | number | null)[] = Array(11).fill(null);
    const remaining = [...placed];
    newLayout.forEach((slot, i) => {
      const idx = remaining.findIndex((p) => p.role === slot.role);
      if (idx !== -1) {
        const [p] = remaining.splice(idx, 1);
        nextSlots[i] = { ...p.snap, slot: i, role: slot.role };
        nextIds[i] = p.playerId;
      }
    });
    // Leftovers (e.g. 3 FW → 4-4-2) fill any remaining empty slot.
    remaining.forEach((p) => {
      const i = nextSlots.findIndex((s) => s === null);
      if (i !== -1) {
        nextSlots[i] = { ...p.snap, slot: i, role: newLayout[i].role };
        nextIds[i] = p.playerId;
      }
    });

    setFormation(next);
    setSlots(nextSlots);
    setSlotPlayerIds(nextIds);
    setSelectedSlot(null);
  }

  async function handleShare() {
    if (filledCount !== 11) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/lineups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formation,
          title: title.trim() || null,
          slots: slots.filter((s): s is SlotSnapshot => s !== null),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur serveur");
      router.push(`/xi/${json.slug}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
      setSaving(false);
    }
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="mx-auto grid w-full max-w-5xl gap-4 p-4 md:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {FORMATION_NAMES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => switchFormation(f)}
                className={`rounded-lg px-3 py-1.5 text-sm font-bold transition ${
                  formation === f
                    ? "bg-emerald-500 text-black"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <Pitch
            formation={formation}
            slots={slots}
            selectedSlot={selectedSlot}
            onSlotTap={handleSlotTap}
            interactive
          />

          <p className="text-center text-xs text-white/40">
            Touche une case pour choisir un joueur · touche deux fois pour retirer
          </p>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="Titre (optionnel) — ex. « Mon XI de la saison »"
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/40 focus:border-emerald-400"
          />

          <button
            type="button"
            onClick={handleShare}
            disabled={filledCount !== 11 || saving}
            className="rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-black transition enabled:hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving
              ? "Enregistrement…"
              : filledCount === 11
                ? "Partager mon XI"
                : `Partager (${filledCount}/11 placés)`}
          </button>
          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          <button
            type="button"
            onClick={() => {
              setSelectedSlot(null);
              setDrawerOpen(true);
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/80 md:hidden"
          >
            Choisir un joueur
          </button>
        </div>

        <div className={drawerOpen ? "" : "hidden md:block"}>
          <PlayerDrawer
            open={drawerOpen}
            onClose={() => {
              setDrawerOpen(false);
              setSelectedSlot(null);
            }}
            clubs={clubs}
            players={players}
            placedIds={placedIds}
            onPick={handlePick}
          />
        </div>
      </div>
    </DndContext>
  );
}

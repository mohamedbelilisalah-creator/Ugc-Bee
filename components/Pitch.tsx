"use client";

import { useDroppable } from "@dnd-kit/core";
import { FORMATIONS, type FormationName } from "@/lib/formations";
import type { SlotSnapshot } from "@/lib/types";
import Jersey from "./Jersey";

function PitchLines() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="0.5" fill="none">
        <rect x="2" y="2" width="96" height="136" rx="1" />
        <line x1="2" y1="70" x2="98" y2="70" />
        <circle cx="50" cy="70" r="11" />
        <rect x="24" y="118" width="52" height="20" />
        <rect x="38" y="130" width="24" height="8" />
        <rect x="24" y="2" width="52" height="20" />
        <rect x="38" y="2" width="24" height="8" />
      </g>
    </svg>
  );
}

function Slot({
  index,
  role,
  x,
  y,
  snapshot,
  selected,
  onTap,
  interactive,
}: {
  index: number;
  role: string;
  x: number;
  y: number;
  snapshot: SlotSnapshot | null;
  selected: boolean;
  onTap?: (index: number) => void;
  interactive: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot-${index}`,
    disabled: !interactive,
  });

  const content = snapshot ? (
    <Jersey
      primary={snapshot.colour_primary}
      secondary={snapshot.colour_secondary}
      number={snapshot.number}
      surname={snapshot.surname}
    />
  ) : (
    <span
      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed text-xs font-bold sm:h-12 sm:w-12 ${
        selected
          ? "border-amber-300 bg-amber-300/20 text-amber-200"
          : "border-white/40 bg-white/5 text-white/60"
      }`}
    >
      {role}
    </span>
  );

  return (
    <div
      ref={setNodeRef}
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {interactive ? (
        <button
          type="button"
          onClick={() => onTap?.(index)}
          className={`rounded-lg p-0.5 transition ${
            selected ? "ring-2 ring-amber-300" : ""
          } ${isOver ? "scale-110" : ""}`}
          aria-label={snapshot ? `${role} : ${snapshot.surname}` : `Placer un ${role}`}
        >
          {content}
        </button>
      ) : (
        content
      )}
    </div>
  );
}

export default function Pitch({
  formation,
  slots,
  selectedSlot = null,
  onSlotTap,
  interactive = false,
}: {
  formation: FormationName;
  slots: (SlotSnapshot | null)[];
  selectedSlot?: number | null;
  onSlotTap?: (index: number) => void;
  interactive?: boolean;
}) {
  const layout = FORMATIONS[formation];
  return (
    <div className="relative mx-auto aspect-[5/7] w-full max-w-md overflow-hidden rounded-xl bg-[linear-gradient(180deg,#0d3b24_0%,#0a2e1c_100%)] shadow-lg">
      {/* subtle mowing stripes */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 12.5%, transparent 12.5% 25%)",
        }}
      />
      <PitchLines />
      {layout.map((s, i) => (
        <Slot
          key={i}
          index={i}
          role={s.role}
          x={s.x}
          y={s.y}
          snapshot={slots[i] ?? null}
          selected={selectedSlot === i}
          onTap={onSlotTap}
          interactive={interactive}
        />
      ))}
    </div>
  );
}

import type { FormationSlot } from "./types";

/**
 * Fixed v1 set (brief §7). Percentage coordinates so the pitch scales from a
 * 360px phone to desktop. y grows towards our own goal (GK at the bottom).
 */
export const FORMATIONS = {
  "4-3-3": [
    { role: "GK", x: 50, y: 92 },
    { role: "DF", x: 15, y: 74 },
    { role: "DF", x: 38, y: 76 },
    { role: "DF", x: 62, y: 76 },
    { role: "DF", x: 85, y: 74 },
    { role: "MF", x: 28, y: 55 },
    { role: "MF", x: 50, y: 60 },
    { role: "MF", x: 72, y: 55 },
    { role: "FW", x: 18, y: 32 },
    { role: "FW", x: 50, y: 26 },
    { role: "FW", x: 82, y: 32 },
  ],
  "4-4-2": [
    { role: "GK", x: 50, y: 92 },
    { role: "DF", x: 15, y: 74 },
    { role: "DF", x: 38, y: 76 },
    { role: "DF", x: 62, y: 76 },
    { role: "DF", x: 85, y: 74 },
    { role: "MF", x: 15, y: 52 },
    { role: "MF", x: 38, y: 56 },
    { role: "MF", x: 62, y: 56 },
    { role: "MF", x: 85, y: 52 },
    { role: "FW", x: 38, y: 30 },
    { role: "FW", x: 62, y: 30 },
  ],
  "4-2-3-1": [
    { role: "GK", x: 50, y: 92 },
    { role: "DF", x: 15, y: 74 },
    { role: "DF", x: 38, y: 76 },
    { role: "DF", x: 62, y: 76 },
    { role: "DF", x: 85, y: 74 },
    { role: "MF", x: 38, y: 60 },
    { role: "MF", x: 62, y: 60 },
    { role: "MF", x: 20, y: 42 },
    { role: "MF", x: 50, y: 40 },
    { role: "MF", x: 80, y: 42 },
    { role: "FW", x: 50, y: 24 },
  ],
  "3-5-2": [
    { role: "GK", x: 50, y: 92 },
    { role: "DF", x: 25, y: 76 },
    { role: "DF", x: 50, y: 78 },
    { role: "DF", x: 75, y: 76 },
    { role: "MF", x: 10, y: 50 },
    { role: "MF", x: 30, y: 58 },
    { role: "MF", x: 50, y: 52 },
    { role: "MF", x: 70, y: 58 },
    { role: "MF", x: 90, y: 50 },
    { role: "FW", x: 38, y: 28 },
    { role: "FW", x: 62, y: 28 },
  ],
} satisfies Record<string, FormationSlot[]>;

export type FormationName = keyof typeof FORMATIONS;

export const FORMATION_NAMES = Object.keys(FORMATIONS) as FormationName[];

export function isFormationName(value: string): value is FormationName {
  return value in FORMATIONS;
}

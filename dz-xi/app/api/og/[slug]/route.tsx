import { ImageResponse } from "next/og";
import { getLineup } from "@/lib/store";
import { FORMATIONS, isFormationName } from "@/lib/formations";

export const runtime = "nodejs";

const WIDTH = 1200;
const HEIGHT = 630;

/**
 * The share card IS the product (brief §1). 1200×630, generated at request
 * time, cached immutably — lineups are frozen snapshots so the image never
 * needs to change.
 *
 * The builder pitch is portrait; here we rotate to landscape: GK on the left,
 * attack pointing right. landscape_x = 100 - y, landscape_y = x.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const lineup = await getLineup(slug);

  if (!lineup) {
    return new Response("Not found", { status: 404 });
  }

  const formation = isFormationName(lineup.formation) ? lineup.formation : "4-3-3";
  const layout = FORMATIONS[formation];

  // Pitch drawing area inside the card.
  const PITCH_X = 40;
  const PITCH_Y = 96;
  const PITCH_W = WIDTH - 80;
  const PITCH_H = HEIGHT - 160;

  const jerseys = lineup.slots
    .filter((s) => s.slot >= 0 && s.slot < 11)
    .map((s) => {
      const pos = layout[s.slot];
      const lx = (100 - pos.y) / 100; // 0 = own goal (left)
      const ly = pos.x / 100;
      return {
        ...s,
        left: PITCH_X + lx * PITCH_W,
        top: PITCH_Y + ly * PITCH_H,
      };
    });

  const stripes = Array.from({ length: 8 }, (_, i) => i);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#07200f",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* subtle mowing stripes */}
        {stripes.map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (WIDTH / 8) * i,
              top: 0,
              width: WIDTH / 8,
              height: HEIGHT,
              backgroundColor: i % 2 === 0 ? "rgba(255,255,255,0.025)" : "transparent",
            }}
          />
        ))}

        {/* pitch lines */}
        <div
          style={{
            position: "absolute",
            left: PITCH_X,
            top: PITCH_Y,
            width: PITCH_W,
            height: PITCH_H,
            border: "3px solid rgba(255,255,255,0.16)",
            borderRadius: 8,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: PITCH_X + PITCH_W / 2 - 1,
            top: PITCH_Y,
            width: 3,
            height: PITCH_H,
            backgroundColor: "rgba(255,255,255,0.16)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: PITCH_X + PITCH_W / 2 - 60,
            top: PITCH_Y + PITCH_H / 2 - 60,
            width: 120,
            height: 120,
            border: "3px solid rgba(255,255,255,0.16)",
            borderRadius: 999,
            display: "flex",
          }}
        />
        {/* penalty boxes */}
        <div
          style={{
            position: "absolute",
            left: PITCH_X,
            top: PITCH_Y + PITCH_H / 2 - 90,
            width: 110,
            height: 180,
            border: "3px solid rgba(255,255,255,0.16)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: PITCH_X + PITCH_W - 110,
            top: PITCH_Y + PITCH_H / 2 - 90,
            width: 110,
            height: 180,
            border: "3px solid rgba(255,255,255,0.16)",
            display: "flex",
          }}
        />

        {/* header: title + formation */}
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 26,
            display: "flex",
            alignItems: "baseline",
            gap: 16,
          }}
        >
          <span style={{ color: "#ffffff", fontSize: 34, fontWeight: 700 }}>
            {lineup.title ?? "Mon XI de Ligue 1 Mobilis"}
          </span>
          <span style={{ color: "#34d399", fontSize: 26, fontWeight: 700 }}>
            {lineup.formation}
          </span>
        </div>

        {/* jerseys */}
        {jerseys.map((j) => (
          <div
            key={j.slot}
            style={{
              position: "absolute",
              left: j.left - 50,
              top: j.top - 44,
              width: 100,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 58,
                height: 54,
                backgroundColor: j.colour_primary,
                border: `3px solid ${j.colour_secondary}`,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: j.colour_secondary,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {j.number != null ? String(j.number) : j.role}
            </div>
            <div
              style={{
                marginTop: 4,
                backgroundColor: "rgba(0,0,0,0.65)",
                color: "#ffffff",
                fontSize: 17,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 6,
                display: "flex",
              }}
            >
              {j.surname}
            </div>
          </div>
        ))}

        {/* wordmark — what makes reshares traceable */}
        <div
          style={{
            position: "absolute",
            right: 40,
            bottom: 22,
            display: "flex",
            alignItems: "baseline",
            gap: 6,
          }}
        >
          <span style={{ color: "#ffffff", fontSize: 28, fontWeight: 800 }}>DZ</span>
          <span style={{ color: "#34d399", fontSize: 28, fontWeight: 800 }}>XI</span>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        "Cache-Control": "public, immutable, no-transform, max-age=31536000",
      },
    }
  );
}

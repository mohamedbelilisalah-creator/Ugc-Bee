/**
 * Kit-coloured jersey with squad number + surname. No player photos, ever
 * (brief §2) — this SVG is the house style.
 */
export default function Jersey({
  primary,
  secondary,
  number,
  surname,
  size = 56,
}: {
  primary: string;
  secondary: string;
  number: number | null;
  surname: string;
  size?: number;
}) {
  return (
    <div className="flex flex-col items-center" style={{ width: size * 1.6 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
      >
        <path
          d="M22 6 L32 11 L42 6 L56 14 L51 26 L45 23 L45 56 Q32 60 19 56 L19 23 L13 26 L8 14 Z"
          fill={primary}
          stroke={secondary}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M22 6 L32 11 L42 6 L38 12 L26 12 Z" fill={secondary} opacity="0.9" />
        {number != null && (
          <text
            x="32"
            y="42"
            textAnchor="middle"
            fontSize="20"
            fontWeight="700"
            fill={secondary}
            fontFamily="system-ui, sans-serif"
          >
            {number}
          </text>
        )}
      </svg>
      <span className="mt-0.5 max-w-full truncate rounded bg-black/60 px-1.5 py-px text-[10px] font-semibold leading-tight text-white sm:text-xs">
        {surname}
      </span>
    </div>
  );
}

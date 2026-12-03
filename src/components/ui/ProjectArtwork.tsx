import { cn } from "@/lib/utils";
import type { ArtworkPattern, ArtworkTheme } from "@/types";

const palettes: Record<
  ArtworkTheme,
  { bg: string; ink: string; cream: string; accent: string }
> = {
  clay: { bg: "#d94f2b", ink: "#1b1410", cream: "#f6ead7", accent: "#f2b544" },
  moss: { bg: "#2e4a39", ink: "#111b14", cream: "#efe9d8", accent: "#c7d36f" },
  sky: { bg: "#b7d3e2", ink: "#12232e", cream: "#f8f2e7", accent: "#e8663d" },
  sun: { bg: "#efc64e", ink: "#241c0e", cream: "#fbf3df", accent: "#d94f2b" },
  ink: { bg: "#181713", ink: "#efe9da", cream: "#efe9da", accent: "#d7f26b" },
  rose: { bg: "#d98c8c", ink: "#2a1414", cream: "#f8e8e1", accent: "#762b2b" },
};

type ProjectArtworkProps = {
  art: { theme: ArtworkTheme; pattern: ArtworkPattern; glyph: string };
  index?: number;
  year?: number;
  className?: string;
};

export function ProjectArtwork({
  art,
  index = 1,
  year = 2026,
  className,
}: ProjectArtworkProps) {
  const palette = palettes[art.theme];
  const uid = `art-${art.theme}-${art.pattern}-${index}`;
  const glyphStyle = {
    fontFamily: "var(--font-display)",
    fontWeight: 500,
  } as const;

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden",
        className,
      )}
      style={{ backgroundColor: palette.bg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
      >
        <defs>
          <pattern
            id={`${uid}-stripes`}
            width="34"
            height="34"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <rect width="34" height="34" fill={palette.bg} />
            <rect width="12" height="34" fill={palette.cream} opacity="0.2" />
          </pattern>
          <pattern
            id={`${uid}-grid`}
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke={palette.ink}
              strokeWidth="1"
              opacity="0.28"
            />
          </pattern>
          <pattern
            id={`${uid}-dots`}
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="2" fill={palette.ink} opacity="0.28" />
          </pattern>
        </defs>

        <rect width="800" height="600" fill={palette.bg} />

        {art.pattern === "orbit" ? (
          <g>
            <circle cx="400" cy="300" r="250" fill={`url(#${uid}-dots)`} />
            <circle
              cx="400"
              cy="300"
              r="215"
              fill="none"
              stroke={palette.ink}
              strokeWidth="1.5"
              opacity="0.4"
            />
            <ellipse
              cx="400"
              cy="300"
              rx="300"
              ry="120"
              fill="none"
              stroke={palette.ink}
              strokeWidth="1.5"
              opacity="0.32"
              transform="rotate(-24 400 300)"
            />
            <circle cx="638" cy="170" r="38" fill={palette.accent} />
            <circle cx="158" cy="452" r="16" fill={palette.cream} />
            <path
              d="M 90 120 L 210 120 M 150 60 L 150 180"
              stroke={palette.ink}
              strokeWidth="2"
              opacity="0.4"
            />
          </g>
        ) : null}

        {art.pattern === "grid" ? (
          <g>
            <rect width="800" height="600" fill={`url(#${uid}-grid)`} />
            <rect x="64" y="72" width="250" height="170" fill={palette.accent} />
            <circle cx="636" cy="452" r="118" fill={palette.cream} />
            <rect
              x="420"
              y="82"
              width="180"
              height="250"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2"
            />
            <path
              d="M 80 520 C 260 400 420 560 720 360"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2"
              opacity="0.5"
            />
          </g>
        ) : null}

        {art.pattern === "stripes" ? (
          <g>
            <rect width="800" height="600" fill={`url(#${uid}-stripes)`} />
            <circle cx="400" cy="300" r="202" fill={palette.cream} />
            <rect
              x="0"
              y="420"
              width="800"
              height="14"
              fill={palette.accent}
            />
            <path
              d="M 140 300 L 660 300"
              stroke={palette.ink}
              strokeWidth="2"
              opacity="0.35"
            />
          </g>
        ) : null}

        {art.pattern === "blocks" ? (
          <g>
            <rect x="72" y="82" width="310" height="220" fill={palette.cream} />
            <rect
              x="430"
              y="170"
              width="300"
              height="300"
              fill={palette.accent}
            />
            <rect
              x="238"
              y="336"
              width="330"
              height="196"
              fill="none"
              stroke={palette.ink}
              strokeWidth="2"
            />
            <circle cx="642" cy="112" r="26" fill={palette.ink} opacity="0.8" />
          </g>
        ) : null}

        {art.pattern === "wave" ? (
          <g>
            <path
              d="M -40 380 C 120 250 240 510 400 380 C 560 250 680 510 840 380 L 840 640 L -40 640 Z"
              fill={palette.cream}
              opacity="0.9"
            />
            <path
              d="M -40 460 C 120 330 240 590 400 460 C 560 330 680 590 840 460"
              fill="none"
              stroke={palette.ink}
              strokeWidth="3"
            />
            <path
              d="M -40 300 C 120 170 240 430 400 300 C 560 170 680 430 840 300"
              fill="none"
              stroke={palette.ink}
              strokeWidth="1.5"
              opacity="0.5"
            />
            <circle cx="640" cy="150" r="46" fill={palette.accent} />
          </g>
        ) : null}

        {art.pattern === "type" ? (
          <g>
            <rect width="800" height="600" fill={palette.cream} opacity="0.08" />
            <text
              x="400"
              y="430"
              textAnchor="middle"
              fontSize="520"
              fill="none"
              stroke={palette.cream}
              strokeWidth="2"
              opacity="0.42"
              style={glyphStyle}
            >
              {art.glyph}
            </text>
            <path
              d="M 70 140 L 730 140 M 70 470 L 730 470"
              stroke={palette.ink}
              strokeWidth="1.5"
              opacity="0.5"
            />
            <circle cx="682" cy="508" r="34" fill={palette.accent} />
          </g>
        ) : null}

        <text
          x="410"
          y="312"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="300"
          fill={palette.accent}
          opacity="0.9"
          style={glyphStyle}
          transform="translate(9 10)"
        >
          {art.glyph}
        </text>
        <text
          x="400"
          y="300"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="300"
          fill={palette.ink}
          style={glyphStyle}
        >
          {art.glyph}
        </text>
      </svg>

      <div
        className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-[9px] uppercase tracking-[0.18em]"
        style={{ color: palette.ink }}
      >
        <span>YA / {String(index).padStart(2, "0")}</span>
        <span>{year}</span>
      </div>
    </div>
  );
}

"use client";

import React, { useMemo } from "react";
import type { WeatherCondition } from "./WeatherIcon3D";

export type TimePhase = "morning" | "day" | "evening" | "night";

interface DashboardWeatherSceneProps {
  phase: TimePhase;
  condition: WeatherCondition;
  isRaining: boolean;
}

const PALETTES: Record<
  TimePhase,
  {
    skyClear: string;
    skyRain: string;
    mountainFar: string;
    mountainMid: string;
    forestRidge: string;
    waterTop: string;
    waterBottom: string;
    rippleStroke: string;
    sunColor: string;
    sunGlow: string;
    cloudColor: string;
    birdColor: string;
    hullColor: string;
    sailLeft: string;
    sailRight: string;
    flagColor: string;
    scrim: string;
    isDark: boolean;
  }
> = {
  morning: {
    skyClear: "linear-gradient(108deg, #EFF5EE 0%, #D4E8E5 42%, #9BC4C9 76%, #6B94A2 100%)",
    skyRain: "linear-gradient(108deg, #E7EFEC 0%, #C7D7D8 40%, #8CA3AE 74%, #576E7A 100%)",
    mountainFar: "#9DB5BA",
    mountainMid: "#6D8F8D",
    forestRidge: "#3B625D",
    waterTop: "#7DA7AC",
    waterBottom: "#2F5E62",
    rippleStroke: "rgba(255, 255, 255, 0.28)",
    sunColor: "#FFE28A",
    sunGlow: "rgba(255, 226, 138, 0.42)",
    cloudColor: "rgba(255, 255, 255, 0.68)",
    birdColor: "#2C4D46",
    hullColor: "#1D4D42",
    sailLeft: "#FFFDF6",
    sailRight: "#F6C97E",
    flagColor: "#C85A32",
    scrim: "linear-gradient(90deg, rgba(242, 247, 242, 0.90) 0%, rgba(232, 242, 238, 0.62) 34%, rgba(232, 242, 238, 0) 62%)",
    isDark: false,
  },
  day: {
    skyClear: "linear-gradient(108deg, #EAF3EC 0%, #C9E2E6 38%, #83B8C8 74%, #4B839B 100%)",
    skyRain: "linear-gradient(108deg, #E5EDE9 0%, #C3D3D4 36%, #839AA6 68%, #3B5464 100%)",
    mountainFar: "#8BA5AC",
    mountainMid: "#5D7F80",
    forestRidge: "#2D524F",
    waterTop: "#6F979F",
    waterBottom: "#234F5B",
    rippleStroke: "rgba(255, 255, 255, 0.26)",
    sunColor: "#FFE066",
    sunGlow: "rgba(255, 224, 102, 0.38)",
    cloudColor: "rgba(255, 255, 255, 0.72)",
    birdColor: "#1F3F38",
    hullColor: "#18463B",
    sailLeft: "#FFFDF7",
    sailRight: "#F5C277",
    flagColor: "#D15E38",
    scrim: "linear-gradient(90deg, rgba(236, 244, 239, 0.92) 0%, rgba(226, 238, 235, 0.56) 33%, rgba(226, 238, 235, 0) 60%)",
    isDark: false,
  },
  evening: {
    skyClear: "linear-gradient(108deg, #F6EFE6 0%, #EED0B5 38%, #C98D7A 72%, #525978 100%)",
    skyRain: "linear-gradient(108deg, #EAE8E6 0%, #C7C6CC 38%, #7F8293 72%, #3B4254 100%)",
    mountainFar: "#9D8B8E",
    mountainMid: "#66636E",
    forestRidge: "#364446",
    waterTop: "#898891",
    waterBottom: "#293E47",
    rippleStroke: "rgba(255, 232, 200, 0.26)",
    sunColor: "#FFB562",
    sunGlow: "rgba(255, 160, 90, 0.45)",
    cloudColor: "rgba(255, 235, 215, 0.62)",
    birdColor: "#2C2935",
    hullColor: "#2A241E",
    sailLeft: "#FFEED4",
    sailRight: "#F3A960",
    flagColor: "#C85032",
    scrim: "linear-gradient(90deg, rgba(248, 242, 233, 0.92) 0%, rgba(244, 228, 212, 0.56) 33%, rgba(244, 228, 212, 0) 60%)",
    isDark: false,
  },
  night: {
    skyClear: "linear-gradient(108deg, #0D1D22 0%, #143235 42%, #193D47 74%, #0C1F2B 100%)",
    skyRain: "linear-gradient(108deg, #0B151B 0%, #13252C 42%, #1A2D38 74%, #0D1922 100%)",
    mountainFar: "#1F3B42",
    mountainMid: "#152E31",
    forestRidge: "#0D2120",
    waterTop: "#1C434B",
    waterBottom: "#0A1E24",
    rippleStroke: "rgba(200, 230, 235, 0.2)",
    sunColor: "#F6F1D5",
    sunGlow: "rgba(246, 241, 213, 0.28)",
    cloudColor: "rgba(150, 180, 195, 0.22)",
    birdColor: "rgba(215, 232, 230, 0.55)",
    hullColor: "#142622",
    sailLeft: "#DDE6EA",
    sailRight: "#C9A86C",
    flagColor: "#D16944",
    scrim: "linear-gradient(90deg, rgba(10, 24, 26, 0.85) 0%, rgba(12, 28, 30, 0.48) 38%, rgba(12, 28, 30, 0) 68%)",
    isDark: true,
  },
};

const STARS = [
  { x: 260, y: 26, r: 1.3, d: "0s" },
  { x: 390, y: 18, r: 1.5, d: "0.7s" },
  { x: 520, y: 38, r: 1.1, d: "1.3s" },
  { x: 640, y: 24, r: 1.6, d: "0.4s" },
  { x: 760, y: 46, r: 1.2, d: "1.6s" },
  { x: 870, y: 20, r: 1.5, d: "0.9s" },
  { x: 960, y: 50, r: 1.1, d: "0.2s" },
  { x: 1080, y: 28, r: 1.4, d: "1.9s" },
  { x: 460, y: 60, r: 1.0, d: "1.1s" },
  { x: 700, y: 62, r: 1.2, d: "2.1s" },
];

const RAIN_FRONT = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 31 + (i % 5) * 9) % 1240,
  y: (i * 19) % 180,
  len: 18 + (i % 4) * 6,
  dur: 0.72 + (i % 5) * 0.1,
  delay: (i % 9) * 0.11,
}));

const RAIN_BACK = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 45 + 17) % 1240,
  y: (i * 29) % 180,
  len: 12 + (i % 3) * 4,
  dur: 1.05 + (i % 4) * 0.14,
  delay: (i % 6) * 0.16,
}));

const WATER_RIPPLES = [
  { cx: 430, cy: 204, rx: 14, ry: 2.5, d: "0s" },
  { cx: 590, cy: 212, rx: 11, ry: 2.2, d: "0.8s" },
  { cx: 745, cy: 206, rx: 16, ry: 2.8, d: "1.5s" },
  { cx: 880, cy: 218, rx: 12, ry: 2.4, d: "0.4s" },
  { cx: 650, cy: 224, rx: 18, ry: 3.0, d: "1.1s" },
];

export const DashboardWeatherScene: React.FC<DashboardWeatherSceneProps> = ({
  phase,
  condition,
  isRaining,
}) => {
  const palette = PALETTES[phase];
  const uid = React.useId().replace(/:/g, "");

  const sunPos = useMemo(() => {
    if (phase === "morning") return { x: 640, y: 74 };
    if (phase === "day") return { x: 660, y: 50 };
    if (phase === "evening") return { x: 690, y: 92 };
    return { x: 710, y: 48 };
  }, [phase]);

  // Subtle jagged pine-tree treeline silhouette matching the serene lake forest look
  const forestPath =
    "M0,180 L380,180 L405,172 L420,176 L432,164 L444,174 L455,160 L468,172 L480,158 L492,168 L508,154 L522,166 L535,148 L548,162 L560,150 L574,162 L586,144 L600,158 L612,146 L626,158 L640,140 L654,154 L668,136 L682,150 L696,134 L710,148 L724,132 L738,144 L752,126 L768,140 L784,122 L800,136 L816,120 L832,134 L848,118 L864,132 L880,120 L896,134 L912,122 L928,136 L944,124 L960,138 L978,126 L996,140 L1014,128 L1032,140 L1050,126 L1068,138 L1088,124 L1106,136 L1126,122 L1146,134 L1168,124 L1186,132 L1200,128 L1200,180 Z";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: isRaining ? palette.skyRain : palette.skyClear }}
    >
      <svg
        viewBox="0 0 1200 240"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id={`water-${uid}`} x1="0" y1="176" x2="0" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.waterTop} stopOpacity="0.62" />
            <stop offset="100%" stopColor={palette.waterBottom} stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={`mist-${uid}`} x1="0" y1="115" x2="0" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.isDark ? "#19363A" : "#DCE7E6"} stopOpacity="0" />
            <stop offset="100%" stopColor={palette.isDark ? "#19363A" : "#DCE7E6"} stopOpacity="0.58" />
          </linearGradient>
          <linearGradient id={`storm-${uid}`} x1="0" y1="0" x2="0" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.isDark ? "#0A141C" : "#445864"} stopOpacity="0.62" />
            <stop offset="100%" stopColor={palette.isDark ? "#0A141C" : "#445864"} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Moody overcast rain band at top when raining */}
        {isRaining && <rect x="0" y="0" width="1200" height="105" fill={`url(#storm-${uid})`} />}

        {/* Twinkling stars on clear nights */}
        {phase === "night" &&
          !isRaining &&
          STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#FFFDF5"
              className="scene-star"
              style={{ animationDelay: s.d }}
            />
          ))}

        {/* Sun / Crescent Moon */}
        {(!isRaining || phase === "night") && (
          <g opacity={isRaining ? 0.35 : 1}>
            <circle
              cx={sunPos.x}
              cy={sunPos.y}
              r={phase === "night" ? 38 : 54}
              fill={palette.sunGlow}
              className="scene-sun-glow"
            />
            {phase === "night" ? (
              <path
                d={`M ${sunPos.x + 8} ${sunPos.y - 18} A 18 18 0 1 0 ${sunPos.x + 8} ${sunPos.y + 18} A 14.5 14.5 0 1 1 ${sunPos.x + 8} ${sunPos.y - 18} Z`}
                fill={palette.sunColor}
              />
            ) : (
              <circle cx={sunPos.x} cy={sunPos.y} r={22} fill={palette.sunColor} />
            )}
          </g>
        )}

        {/* Back layer soft atmospheric rain */}
        {isRaining && (
          <g stroke="rgba(220, 236, 246, 0.28)" strokeWidth="1" strokeLinecap="round">
            {RAIN_BACK.map((d, idx) => (
              <line
                key={idx}
                x1={d.x}
                y1={d.y}
                x2={d.x - 6}
                y2={d.y + d.len}
                className="scene-rain-drop"
                style={{ animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }}
              />
            ))}
          </g>
        )}

        {/* Soft drifting clouds */}
        <g className="scene-cloud-slow" fill={palette.cloudColor} opacity={isRaining ? 0.55 : 0.72}>
          <path d="M260 64 Q282 40 318 46 Q338 22 378 36 Q412 32 424 58 Q444 62 436 78 L248 78 Q242 66 260 64 Z" />
          <path d="M720 48 Q744 26 782 34 Q808 12 850 28 Q882 26 894 50 Q916 54 908 68 L708 68 Q702 52 720 48 Z" />
        </g>

        {/* Flying birds flock (when calm / not raining) */}
        {!isRaining && (
          <g className="scene-birds" stroke={palette.birdColor} strokeWidth="2" fill="none" strokeLinecap="round">
            <g transform="translate(650, 74)" className="scene-bird-flap">
              <path d="M-8 2 Q-4 -4 0 0 Q4 -4 8 2" />
            </g>
            <g transform="translate(674, 62)" className="scene-bird-flap" style={{ animationDelay: "0.35s" }}>
              <path d="M-6 2 Q-3 -3 0 0 Q3 -3 6 2" />
            </g>
            <g transform="translate(694, 78)" className="scene-bird-flap" style={{ animationDelay: "0.7s" }}>
              <path d="M-7 2 Q-3.5 -3.5 0 0 Q3.5 -3.5 7 2" />
            </g>
          </g>
        )}

        {/* Far misty mountain range */}
        <path
          d="M210 180 L365 98 Q420 74 468 94 L560 128 Q610 100 660 120 L775 76 Q818 58 865 82 L980 132 L1120 88 L1200 112 L1200 180 Z"
          fill={palette.mountainFar}
          opacity={isRaining ? 0.56 : 0.48}
        />

        {/* Soft valley mist */}
        <rect x="0" y="115" width="1200" height="65" fill={`url(#mist-${uid})`} />

        {/* Mid mountain slope */}
        <path
          d="M320 180 Q445 112 565 138 Q680 96 805 126 Q915 86 1055 118 Q1135 98 1200 116 L1200 180 Z"
          fill={palette.mountainMid}
          opacity={isRaining ? 0.72 : 0.65}
        />

        {/* Pine forest ridgeline */}
        <path d={forestPath} fill={palette.forestRidge} opacity={isRaining ? 0.85 : 0.82} />

        {/* Calm reflective lake / sea surface */}
        <rect x="0" y="176" width="1200" height="64" fill={`url(#water-${uid})`} />

        {/* Subtle horizontal shimmering water lines */}
        <g stroke={palette.rippleStroke} strokeWidth="1.2" strokeLinecap="round" className="scene-wave-slow">
          <line x1="280" y1="186" x2="395" y2="186" />
          <line x1="505" y1="192" x2="640" y2="192" />
          <line x1="720" y1="188" x2="860" y2="188" />
          <line x1="420" y1="205" x2="545" y2="205" />
          <line x1="880" y1="202" x2="1020" y2="202" />
          <line x1="600" y1="219" x2="770" y2="219" />
          <line x1="340" y1="226" x2="470" y2="226" />
        </g>

        {/* Raindrop concentric ripples on lake surface */}
        {isRaining && (
          <g fill="none" stroke="rgba(255, 255, 255, 0.42)" strokeWidth="1.1">
            {WATER_RIPPLES.map((r, i) => (
              <ellipse
                key={i}
                cx={r.cx}
                cy={r.cy}
                rx={r.rx}
                ry={r.ry}
                className="scene-ripple-ring"
                style={{ animationDelay: r.d }}
              />
            ))}
          </g>
        )}

        {/* Graceful animated sailboat with reflection */}
        <g className="scene-boat-sail">
          <g className="scene-boat-bob">
            {/* Soft water reflection */}
            <g opacity="0.24" transform="translate(0, 38) scale(1, -0.55)">
              <path d="M-24 6 L26 6 L18 16 L-18 16 Z" fill="#FFFFFF" />
              <path d="M1 -30 L21 3 L1 3 Z" fill={palette.sailLeft} />
              <path d="M-1 -23 L-17 3 L-1 3 Z" fill={palette.sailRight} />
            </g>

            {/* Water line highlight under hull */}
            <line x1="-26" y1="18" x2="28" y2="18" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Hull */}
            <path d="M-24 6 L27 6 L19 16.5 L-18 16.5 Z" fill={palette.hullColor} />
            {/* Hull gold trim */}
            <path d="M-21 10 L23 10" stroke="#E5B66E" strokeWidth="1.6" strokeLinecap="round" />
            {/* Mast */}
            <line x1="0" y1="6" x2="0" y2="-33" stroke={palette.hullColor} strokeWidth="1.9" />
            {/* Main white sail */}
            <path d="M2 -30 L22 3 L2 3 Z" fill={palette.sailLeft} />
            {/* Front warm-gold sail */}
            <path d="M-2 -24 L-18 3 L-2 3 Z" fill={palette.sailRight} />
            {/* Pennant flag */}
            <path d="M0 -33 L10 -30 L0 -27 Z" fill={palette.flagColor} />

            {/* Night glowing cabin lantern */}
            {phase === "night" && (
              <>
                <circle cx="13" cy="4" r="7" fill="rgba(255, 209, 102, 0.35)" />
                <circle cx="13" cy="4" r="2.2" fill="#FFD166" />
              </>
            )}
          </g>
        </g>

        {/* Foreground crisp animated rain streaks */}
        {isRaining && (
          <g stroke="rgba(235, 245, 252, 0.58)" strokeWidth="1.45" strokeLinecap="round">
            {RAIN_FRONT.map((d, idx) => (
              <line
                key={idx}
                x1={d.x}
                y1={d.y}
                x2={d.x - 8}
                y2={d.y + d.len}
                className="scene-rain-drop"
                style={{ animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }}
              />
            ))}
          </g>
        )}

        {/* Subtle lightning flash tint during thunderstorm */}
        {condition === "thunder" && (
          <rect x="0" y="0" width="1200" height="240" fill="rgba(255,255,255,0.22)" className="scene-lightning" />
        )}
      </svg>

      {/* Readability left scrim so title & CTA always pop cleanly */}
      <div className="absolute inset-0" style={{ background: palette.scrim }} />
    </div>
  );
};

"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Cloud, CloudRain, CloudLightning, Sun, Sunset, Moon, Sunrise } from "lucide-react";

type TimePhase = "morning" | "day" | "evening" | "night";

interface WeatherState {
  tempC: number | null;
  weatherCode: number | null;
  isRaining: boolean;
  isCloudy: boolean;
  isThunder: boolean;
  label: string;
}

interface BranchCoords {
  city: string;
  lat: number;
  lon: number;
}

const CITY_COORDS: Record<string, BranchCoords> = {
  all: { city: "Purwokerto", lat: -7.4244, lon: 109.2302 },
  purwokerto: { city: "Purwokerto", lat: -7.4244, lon: 109.2302 },
  purbalingga: { city: "Purbalingga", lat: -7.3881, lon: 109.3639 },
  cilacap: { city: "Cilacap", lat: -7.7279, lon: 109.0059 },
  wonosobo: { city: "Wonosobo", lat: -7.3614, lon: 109.9001 },
  lunar_tegal: { city: "Tegal", lat: -6.8694, lon: 109.1402 },
};

function getTimePhase(hour: number): TimePhase {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 15) return "day";
  if (hour >= 15 && hour < 18) return "evening";
  return "night";
}

function describeWeatherCode(code: number, phase: TimePhase): string {
  if (code >= 95) return "Badai Petir";
  if (code >= 80) return "Hujan Deras";
  if (code >= 61) return "Hujan";
  if (code >= 51) return "Gerimis";
  if (code >= 45) return "Berkabut";
  if (code >= 3) return "Berawan";
  if (code >= 1) return "Cerah Berawan";
  if (phase === "night") return "Malam Cerah";
  if (phase === "evening") return "Sore Cerah";
  if (phase === "morning") return "Pagi Cerah";
  return "Cerah";
}

function getWibClock(date: Date): { hour: number; timeStr: string } {
  try {
    const parts = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const h = parseInt(parts.find((p) => p.type === "hour")?.value || "12", 10);
    const m = parts.find((p) => p.type === "minute")?.value || "00";
    return { hour: h === 24 ? 0 : h, timeStr: `${String(h === 24 ? 0 : h).padStart(2, "0")}:${m} WIB` };
  } catch {
    return {
      hour: date.getHours(),
      timeStr: `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")} WIB`,
    };
  }
}

const SKY_STYLES: Record<
  TimePhase,
  {
    bg: string;
    rainBg: string;
    sunColor: string;
    sunGlow: string;
    cloudFill: string;
    rainCloudFill: string;
    waveBack: string;
    waveMid: string;
    waveFront: string;
    birdColor: string;
    hullColor: string;
    sailColor: string;
    isDark: boolean;
    phaseLabel: string;
  }
> = {
  morning: {
    bg: "linear-gradient(180deg, #B8DFF5 0%, #DFF1FA 52%, #FDF2DC 100%)",
    rainBg: "linear-gradient(180deg, #9BB2C4 0%, #C0D0DC 55%, #D8E1E6 100%)",
    sunColor: "#FFD97D",
    sunGlow: "rgba(255, 217, 125, 0.45)",
    cloudFill: "rgba(255, 255, 255, 0.9)",
    rainCloudFill: "rgba(120, 140, 158, 0.72)",
    waveBack: "rgba(38, 128, 124, 0.30)",
    waveMid: "rgba(26, 108, 96, 0.40)",
    waveFront: "rgba(18, 71, 52, 0.55)",
    birdColor: "#1E4D3E",
    hullColor: "#5C3A21",
    sailColor: "#FFFDF7",
    isDark: false,
    phaseLabel: "Pagi",
  },
  day: {
    bg: "linear-gradient(180deg, #87CEEE 0%, #C6EAFB 56%, #EEF7F3 100%)",
    rainBg: "linear-gradient(180deg, #7C95A9 0%, #A9BCCB 58%, #CFDADE 100%)",
    sunColor: "#FFE066",
    sunGlow: "rgba(255, 224, 102, 0.5)",
    cloudFill: "rgba(255, 255, 255, 0.92)",
    rainCloudFill: "rgba(96, 118, 136, 0.78)",
    waveBack: "rgba(30, 130, 145, 0.30)",
    waveMid: "rgba(22, 108, 106, 0.42)",
    waveFront: "rgba(18, 71, 52, 0.56)",
    birdColor: "#183C30",
    hullColor: "#6B3F22",
    sailColor: "#FFFFFF",
    isDark: false,
    phaseLabel: "Siang",
  },
  evening: {
    bg: "linear-gradient(180deg, #7D89B8 0%, #E7A283 48%, #F8D49B 100%)",
    rainBg: "linear-gradient(180deg, #5F6B83 0%, #8C92A4 55%, #B8B5B8 100%)",
    sunColor: "#FFB347",
    sunGlow: "rgba(255, 145, 77, 0.52)",
    cloudFill: "rgba(255, 232, 214, 0.85)",
    rainCloudFill: "rgba(86, 94, 112, 0.78)",
    waveBack: "rgba(155, 92, 72, 0.32)",
    waveMid: "rgba(68, 82, 92, 0.44)",
    waveFront: "rgba(18, 56, 48, 0.62)",
    birdColor: "#2C2838",
    hullColor: "#402414",
    sailColor: "#FFEBD2",
    isDark: false,
    phaseLabel: "Sore",
  },
  night: {
    bg: "linear-gradient(180deg, #0D1B2A 0%, #132C33 58%, #124734 100%)",
    rainBg: "linear-gradient(180deg, #0C1520 0%, #1A2836 58%, #213734 100%)",
    sunColor: "#F6F1D5",
    sunGlow: "rgba(246, 241, 213, 0.32)",
    cloudFill: "rgba(160, 185, 200, 0.25)",
    rainCloudFill: "rgba(68, 82, 96, 0.58)",
    waveBack: "rgba(20, 90, 82, 0.35)",
    waveMid: "rgba(14, 62, 54, 0.52)",
    waveFront: "rgba(8, 36, 30, 0.74)",
    birdColor: "rgba(220, 235, 230, 0.65)",
    hullColor: "#2C1E14",
    sailColor: "#DCE4E8",
    isDark: true,
    phaseLabel: "Malam",
  },
};

const STARS = [
  { x: 110, y: 24, r: 1.4, d: "0s" },
  { x: 240, y: 42, r: 1.2, d: "0.7s" },
  { x: 380, y: 18, r: 1.6, d: "1.4s" },
  { x: 520, y: 38, r: 1.1, d: "0.3s" },
  { x: 640, y: 26, r: 1.5, d: "1.8s" },
  { x: 760, y: 48, r: 1.2, d: "0.9s" },
  { x: 880, y: 20, r: 1.7, d: "0.5s" },
  { x: 960, y: 44, r: 1.1, d: "1.2s" },
  { x: 1080, y: 30, r: 1.5, d: "2.1s" },
  { x: 1160, y: 52, r: 1.2, d: "0.4s" },
  { x: 310, y: 66, r: 1.0, d: "1.6s" },
  { x: 700, y: 68, r: 1.3, d: "0.2s" },
  { x: 990, y: 74, r: 1.1, d: "1.9s" },
];

const RAIN_DROPS = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 46 + (i % 3) * 14) % 1200,
  y: (i * 23) % 110,
  len: 14 + (i % 4) * 4,
  dur: 0.75 + (i % 5) * 0.12,
  delay: (i % 7) * 0.14,
}));

export function WeatherStatusBadge({ branchKey = "all" }: { branchKey?: string }) {
  const [clock, setClock] = useState<{ hour: number; timeStr: string }>(() => getWibClock(new Date()));
  const [weather, setWeather] = useState<WeatherState>({
    tempC: null,
    weatherCode: null,
    isRaining: false,
    isCloudy: false,
    isThunder: false,
    label: "Cerah",
  });

  useEffect(() => {
    const updateClock = () => setClock(getWibClock(new Date()));
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  const coords = CITY_COORDS[branchKey] || CITY_COORDS.all;
  const phase = getTimePhase(clock.hour);

  useEffect(() => {
    let active = true;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code&timezone=Asia%2FJakarta`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.current) return;
        const code = Number(data.current.weather_code ?? 0);
        const temp = Math.round(Number(data.current.temperature_2m ?? 0));
        setWeather({
          tempC: Number.isFinite(temp) ? temp : null,
          weatherCode: code,
          isRaining: code >= 51,
          isCloudy: code >= 2,
          isThunder: code >= 95,
          label: describeWeatherCode(code, phase),
        });
      })
      .catch(() => {
        if (!active) return;
        setWeather((prev) => ({ ...prev, label: describeWeatherCode(0, phase) }));
      });
    return () => {
      active = false;
    };
  }, [coords.lat, coords.lon, phase]);

  const Icon = weather.isThunder
    ? CloudLightning
    : weather.isRaining
    ? CloudRain
    : weather.isCloudy
    ? Cloud
    : phase === "night"
    ? Moon
    : phase === "evening"
    ? Sunset
    : phase === "morning"
    ? Sunrise
    : Sun;

  const isDarkScene = SKY_STYLES[phase].isDark;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap backdrop-blur-md border transition-colors ${
        isDarkScene
          ? "bg-white/12 text-emerald-50 border-white/20"
          : "bg-white/75 text-[#183C30] border-[#124734]/15"
      }`}
      title={`Cuaca live ${coords.city}`}
    >
      <Icon
        className={`w-3.5 h-3.5 shrink-0 ${
          weather.isRaining
            ? "text-sky-600 dark:text-sky-300"
            : isDarkScene
            ? "text-amber-200"
            : "text-amber-500"
        }`}
      />
      <span>{coords.city}</span>
      <span className="opacity-50">·</span>
      <span>{weather.label}</span>
      {weather.tempC !== null && (
        <>
          <span className="opacity-50">·</span>
          <span className="tabular-nums">{weather.tempC}°C</span>
        </>
      )}
      <span className="opacity-50 hidden sm:inline">·</span>
      <span className="tabular-nums hidden sm:inline opacity-85">{clock.timeStr}</span>
    </span>
  );
}

export function DashboardWeatherScene({
  branchKey = "all",
  onSceneTone,
}: {
  branchKey?: string;
  onSceneTone?: (isDark: boolean) => void;
}) {
  const [clock, setClock] = useState<{ hour: number; timeStr: string }>(() => getWibClock(new Date()));
  const [isRaining, setIsRaining] = useState(false);

  useEffect(() => {
    const updateClock = () => setClock(getWibClock(new Date()));
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  const coords = CITY_COORDS[branchKey] || CITY_COORDS.all;
  const phase = getTimePhase(clock.hour);
  const style = SKY_STYLES[phase];

  useEffect(() => {
    onSceneTone?.(style.isDark);
  }, [style.isDark, onSceneTone]);

  useEffect(() => {
    let active = true;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=weather_code&timezone=Asia%2FJakarta`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.current) return;
        const code = Number(data.current.weather_code ?? 0);
        setIsRaining(code >= 51);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [coords.lat, coords.lon]);

  const sunPos = useMemo(() => {
    if (phase === "morning") return { x: 960, y: 74 };
    if (phase === "day") return { x: 920, y: 46 };
    if (phase === "evening") return { x: 980, y: 96 };
    return { x: 990, y: 46 };
  }, [phase]);

  const cloudColor = isRaining ? style.rainCloudFill : style.cloudFill;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: isRaining ? style.rainBg : style.bg }}
    >
      <svg
        viewBox="0 0 1200 200"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full"
      >
        {/* Night twinkling stars */}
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

        {/* Sun or Crescent Moon */}
        <g>
          <circle
            cx={sunPos.x}
            cy={sunPos.y}
            r={phase === "night" ? 42 : 52}
            fill={style.sunGlow}
            className="scene-sun-glow"
          />
          {phase === "night" ? (
            <path
              d={`M ${sunPos.x + 8} ${sunPos.y - 20} A 20 20 0 1 0 ${sunPos.x + 8} ${sunPos.y + 20} A 16 16 0 1 1 ${sunPos.x + 8} ${sunPos.y - 20} Z`}
              fill={style.sunColor}
            />
          ) : (
            <circle cx={sunPos.x} cy={sunPos.y} r={phase === "evening" ? 26 : 22} fill={style.sunColor} />
          )}
        </g>

        {/* Drifting clouds */}
        <g className="scene-cloud-slow" fill={cloudColor}>
          <path d="M120 62 Q132 42 156 48 Q168 32 194 42 Q216 40 222 58 Q236 62 230 74 L112 74 Q108 64 120 62 Z" />
          <path d="M740 50 Q754 32 778 38 Q792 22 818 32 Q842 30 850 48 Q864 52 858 64 L732 64 Q728 52 740 50 Z" />
        </g>
        <g className="scene-cloud-fast" fill={cloudColor} opacity={isRaining ? 0.92 : 0.72}>
          <path d="M460 72 Q472 56 492 60 Q506 46 528 54 Q546 52 552 68 Q562 72 558 82 L454 82 Q450 74 460 72 Z" />
          <path d="M1020 76 Q1032 62 1052 66 Q1064 52 1086 60 Q1104 58 1110 72 Q1120 76 1116 86 L1014 86 Q1010 78 1020 76 Z" />
        </g>

        {/* Flying birds flock */}
        <g className="scene-birds" stroke={style.birdColor} strokeWidth="2" fill="none" strokeLinecap="round">
          <g transform="translate(680, 56)" className="scene-bird-flap">
            <path d="M-8 2 Q-4 -4 0 0 Q4 -4 8 2" />
          </g>
          <g transform="translate(706, 44)" className="scene-bird-flap" style={{ animationDelay: "0.35s" }}>
            <path d="M-6 2 Q-3 -3 0 0 Q3 -3 6 2" />
          </g>
          <g transform="translate(724, 62)" className="scene-bird-flap" style={{ animationDelay: "0.65s" }}>
            <path d="M-7 2 Q-3.5 -3.5 0 0 Q3.5 -3.5 7 2" />
          </g>
        </g>

        {/* Distant rolling island hills on right */}
        <path
          d="M720 158 Q810 128 900 144 Q980 124 1070 142 Q1140 130 1200 148 L1200 200 L720 200 Z"
          fill={style.isDark ? "rgba(14, 48, 38, 0.72)" : "rgba(18, 71, 52, 0.16)"}
        />

        {/* Animated back wave */}
        <g className="scene-wave-slow">
          <path
            d="M-100 154 Q25 144 150 154 T400 154 T650 154 T900 154 T1150 154 T1400 154 L1400 210 L-100 210 Z"
            fill={style.waveBack}
          />
        </g>

        {/* Animated sailing boat */}
        <g className="scene-boat-sail">
          <g className="scene-boat-bob" transform="translate(880, 144)">
            {/* Subtle reflection */}
            <ellipse cx="0" cy="21" rx="28" ry="3.5" fill="rgba(255,255,255,0.18)" />
            {/* Hull */}
            <path d="M-26 6 L28 6 L19 17 L-19 17 Z" fill={style.hullColor} />
            {/* Hull stripe */}
            <path d="M-22 10 L24 10" stroke="#C88A35" strokeWidth="1.6" />
            {/* Mast */}
            <line x1="0" y1="6" x2="0" y2="-32" stroke={style.hullColor} strokeWidth="2" />
            {/* Main sail */}
            <path d="M2 -29 L23 3 L2 3 Z" fill={style.sailColor} />
            {/* Front jib sail */}
            <path d="M-2 -22 L-19 3 L-2 3 Z" fill={style.sailColor} opacity="0.88" />
            {/* Tiny emerald pennant flag */}
            <path d="M0 -32 L9 -29 L0 -26 Z" fill="#C88A35" />
            {/* Warm lantern glow at night */}
            {phase === "night" && (
              <>
                <circle cx="14" cy="4" r="5" fill="rgba(255, 200, 90, 0.35)" />
                <circle cx="14" cy="4" r="2" fill="#FFD166" />
              </>
            )}
          </g>
        </g>

        {/* Animated mid & front waves */}
        <g className="scene-wave-mid">
          <path
            d="M-120 166 Q10 156 140 166 T400 166 T660 166 T920 166 T1180 166 T1440 166 L1440 215 L-120 215 Z"
            fill={style.waveMid}
          />
        </g>
        <g className="scene-wave-fast">
          <path
            d="M-140 180 Q0 172 140 180 T420 180 T700 180 T980 180 T1260 180 L1260 220 L-140 220 Z"
            fill={style.waveFront}
          />
        </g>

        {/* Animated Rain Streaks when raining */}
        {isRaining && (
          <g stroke="rgba(220, 240, 255, 0.65)" strokeWidth="1.4" strokeLinecap="round">
            {RAIN_DROPS.map((d, idx) => (
              <line
                key={idx}
                x1={d.x}
                y1={d.y}
                x2={d.x - 5}
                y2={d.y + d.len}
                className="scene-rain-drop"
                style={{
                  animationDuration: `${d.dur}s`,
                  animationDelay: `${d.delay}s`,
                }}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Soft readability scrim on the left so text stays razor crisp */}
      <div
        className="absolute inset-0"
        style={{
          background: style.isDark
            ? "linear-gradient(90deg, rgba(10, 24, 20, 0.78) 0%, rgba(10, 24, 20, 0.52) 48%, rgba(10, 24, 20, 0.08) 100%)"
            : "linear-gradient(90deg, rgba(255, 253, 248, 0.88) 0%, rgba(255, 253, 248, 0.62) 45%, rgba(255, 253, 248, 0.06) 100%)",
        }}
      />
    </div>
  );
}

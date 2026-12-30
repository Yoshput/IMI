"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Droplets,
  Wind,
  ChevronRight,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet,
  CloudRain,
  Sun,
} from "lucide-react";
import { DashboardWeatherScene, TimePhase } from "./DashboardWeatherScene";
import { WeatherIcon3D, WeatherCondition } from "./WeatherIcon3D";
import type { BranchWeatherEntry, WeatherReading } from "@/app/api/weather/route";

interface PerformanceHeaderProps {
  periodLabel?: string;
  publishTargetAchieved?: boolean;
  totalPostsPublished?: number;
  targetQuotaTotal?: number;
  wowGrowthText?: string;
  provenanceDate?: string;
  provenanceLabel?: string;
  contextSubtitle?: string;
  branchTitle?: string;
  branchKey?: string;
}

function getWibDateInfo(date: Date): {
  hour: number;
  dateLabel: string;
  timeLabel: string;
  greeting: string;
  phase: TimePhase;
} {
  try {
    const parts = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const rawH = parseInt(parts.find((p) => p.type === "hour")?.value || "12", 10);
    const hour = rawH === 24 ? 0 : rawH;
    const min = parts.find((p) => p.type === "minute")?.value || "00";
    const dateLabel = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);

    let phase: TimePhase = "day";
    let greeting = "Selamat siang";
    if (hour >= 5 && hour < 11) {
      phase = "morning";
      greeting = "Selamat pagi";
    } else if (hour >= 11 && hour < 15) {
      phase = "day";
      greeting = "Selamat siang";
    } else if (hour >= 15 && hour < 18) {
      phase = "evening";
      greeting = "Selamat sore";
    } else {
      phase = "night";
      greeting = "Selamat malam";
    }

    return {
      hour,
      dateLabel,
      timeLabel: `${String(hour).padStart(2, "0")}.${min}`,
      greeting,
      phase,
    };
  } catch {
    return {
      hour: 12,
      dateLabel: "Rabu, 30 Desember 2026",
      timeLabel: "12.00",
      greeting: "Selamat siang",
      phase: "day",
    };
  }
}

export const PerformanceHeader: React.FC<PerformanceHeaderProps> = ({
  periodLabel = "Siklus 17 · 8-14 Desember 2026",
  publishTargetAchieved = true,
  totalPostsPublished = 17,
  targetQuotaTotal = 14,
  wowGrowthText = "Target Kuota 121.4% (17/14 Konten)",
  branchTitle,
  branchKey = "all",
}) => {
  const [dateInfo, setDateInfo] = useState(() => getWibDateInfo(new Date()));
  const [preferredSource, setPreferredSource] = useState<"open-meteo" | "bmkg">("open-meteo");
  const [scenePreview, setScenePreview] = useState<"live" | "morning" | "day" | "evening" | "rain" | "night">("live");
  const [branchesWeather, setBranchesWeather] = useState<BranchWeatherEntry[]>([]);
  const [focusedBranchId, setFocusedBranchId] = useState<string | null>(null);
  const [hasAnyRain, setHasAnyRain] = useState<boolean>(false);
  const [rainingCities, setRainingCities] = useState<string[]>([]);

  useEffect(() => {
    const id = setInterval(() => setDateInfo(getWibDateInfo(new Date())), 30000);
    return () => clearInterval(id);
  }, []);

  // Reset manual card focus when global branch filter changes
  useEffect(() => {
    setFocusedBranchId(null);
  }, [branchKey]);

  // Fetch live weather for ALL 5 branches (Purwokerto, Purbalingga, Cilacap, Wonosobo, Lunar Tegal)
  useEffect(() => {
    let active = true;
    fetch(`/api/weather?branch=${encodeURIComponent(branchKey)}&source=${preferredSource}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        const list: BranchWeatherEntry[] = Array.isArray(data.branches) ? data.branches : [];
        setBranchesWeather(list);
        setHasAnyRain(Boolean(data.hasAnyRain));
        setRainingCities(Array.isArray(data.rainingCities) ? data.rainingCities : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [branchKey, preferredSource]);

  const handleToggleSource = useCallback(() => {
    setPreferredSource((prev) => (prev === "open-meteo" ? "bmkg" : "open-meteo"));
  }, []);

  const handleCyclePreview = useCallback(() => {
    const order: Array<"live" | "morning" | "day" | "evening" | "rain" | "night"> = [
      "live",
      "morning",
      "day",
      "evening",
      "rain",
      "night",
    ];
    setScenePreview((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  // Pick the active featured branch for detailed display:
  // 1) User clicked a specific branch pill in the 5-branch card
  // 2) Global single-branch filter is active
  // 3) Default ("all"): first item in prioritized list (RAINING branches are ALWAYS sorted first!)
  const featuredEntry: BranchWeatherEntry | null =
    (focusedBranchId && branchesWeather.find((b) => b.branchId === focusedBranchId)) ||
    (branchKey !== "all" && branchesWeather.find((b) => b.branchId === branchKey)) ||
    branchesWeather[0] ||
    null;

  const featuredWeather: WeatherReading | null = featuredEntry?.primary || null;

  const effectivePhase: TimePhase =
    scenePreview === "live"
      ? dateInfo.phase
      : scenePreview === "rain"
      ? dateInfo.phase
      : scenePreview;

  const isNight = effectivePhase === "night";

  // Boss rule: when monitoring all 5 branches in Live mode, if ANY branch is raining -> hero switches to RAIN theme!
  const isRaining =
    scenePreview === "live"
      ? focusedBranchId || branchKey !== "all"
        ? featuredWeather?.isRaining ?? false
        : hasAnyRain
      : scenePreview === "rain";

  const activeCondition: WeatherCondition =
    scenePreview === "live"
      ? isRaining
        ? featuredWeather?.isThunder
          ? "thunder"
          : featuredWeather?.condition === "drizzle"
          ? "drizzle"
          : "rain"
        : featuredWeather?.condition || "partly_cloudy"
      : scenePreview === "rain"
      ? "rain"
      : "clear";

  const cleanPeriod = periodLabel.replace(/—|–/g, "-").replace(/\(Rapat.*?\)/i, "").trim();

  const previewTag: Record<typeof scenePreview, string> = {
    live: "Live",
    morning: "Pagi Cerah",
    day: "Siang Cerah",
    evening: "Sore Sunset",
    rain: "Hujan",
    night: "Malam",
  };

  return (
    <section
      data-tour="date-range"
      className="relative rounded-[24px] border border-[#124734]/15 dark:border-white/10 shadow-[0_16px_42px_-14px_rgba(18,71,52,0.22)] mb-6 overflow-hidden min-h-[236px] md:min-h-[252px] flex"
    >
      {/* Living 3D-shaded Optik I See You Flagship HQ, Traffic, Umbrellas & Weather Scene */}
      <DashboardWeatherScene
        phase={effectivePhase}
        condition={activeCondition}
        isRaining={isRaining}
        windKmh={featuredWeather?.windKmh ?? 6}
      />

      {/* Content Grid: Left (Buttons + Date ABOVE Greeting) | Right (5-Branch Live Weather Monitor Card) */}
      <div className="relative z-10 w-full p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* LEFT COLUMN */}
        <div className="flex flex-col items-start gap-3 min-w-0 max-w-xl">
          {/* TOP BAR (ABOVE GREETING): Date + Buka Rekap Sheet + Output + Siklus */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/content?tab=meeting"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border transition-colors ${
                isNight
                  ? "bg-white/15 text-emerald-50 border-white/20 hover:bg-white/20"
                  : "bg-white/85 text-[#183C30] border-[#124734]/15 hover:bg-white"
              }`}
              title={cleanPeriod}
            >
              <Calendar className={`w-3.5 h-3.5 shrink-0 ${isNight ? "text-amber-200" : "text-[#124734]"}`} />
              <span>{dateInfo.dateLabel}</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            </Link>

            <Link
              href="/spreadsheet"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold shadow-sm transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
              <span>Buka Rekap Sheet</span>
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md ${
                publishTargetAchieved
                  ? isNight
                    ? "bg-emerald-950/65 text-emerald-100 border-emerald-400/30"
                    : "bg-white/85 text-[#124734] border-[#124734]/15"
                  : "bg-amber-50/90 text-amber-800 border-amber-300"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {totalPostsPublished}/{targetQuotaTotal} Post {publishTargetAchieved ? "Terpenuhi" : "Berjalan"}
              </span>
            </span>

            {wowGrowthText && (
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md ${
                  isNight
                    ? "bg-emerald-500/20 text-emerald-100 border-emerald-300/30"
                    : "bg-white/80 text-[#184B39] border-[#124734]/15"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>{cleanPeriod}</span>
              </span>
            )}
          </div>

          {/* MAIN GREETING (BELOW BUTTONS & DATE) */}
          <div className="pt-1">
            <h1
              className={`text-2xl sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.12] ${
                isNight ? "text-white drop-shadow-sm" : "text-[#143B2E]"
              }`}
            >
              {branchTitle
                ? `${dateInfo.greeting}, ${branchTitle.replace("Optik I See You ", "")}`
                : `${dateInfo.greeting}, Tim IMI`}
            </h1>
          </div>

          {/* OPERATIONAL WEATHER IMPACT ALERT (Explains store walk-in traffic at a glance) */}
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium backdrop-blur-md border ${
              hasAnyRain
                ? isNight
                  ? "bg-sky-950/65 text-sky-100 border-sky-400/30"
                  : "bg-sky-50/90 text-sky-950 border-sky-200"
                : isNight
                ? "bg-emerald-950/55 text-emerald-100 border-emerald-400/25"
                : "bg-white/80 text-[#244A3D] border-[#124734]/15"
            }`}
          >
            {hasAnyRain ? (
              <>
                <CloudRain className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 shrink-0" />
                <span>
                  <strong>Hujan di {rainingCities.length}/5 cabang</strong> ({rainingCities.join(", ")}) · Pantau potensi traffic walk-in melambat
                </span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Cuaca 5 cabang (termasuk Lunar Tegal) terpantau kondusif untuk traffic toko</span>
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: 5-BRANCH LIVE WEATHER MONITOR CARD (Rain Prioritized First) */}
        <div
          className={`w-full lg:w-[324px] shrink-0 rounded-[22px] p-4 backdrop-blur-xl border shadow-[0_14px_36px_-10px_rgba(18,45,40,0.26)] transition-colors ${
            isNight
              ? "bg-[#10242A]/85 border-white/20 text-emerald-50"
              : "bg-[#FBF9F4]/95 border-white text-[#183C30]"
          }`}
        >
          {/* Card Header: Featured Branch + Rain Count Badge */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                hasAnyRain
                  ? isNight
                    ? "bg-sky-500/25 text-sky-200"
                    : "bg-sky-100 text-sky-800"
                  : isNight
                  ? "bg-emerald-500/20 text-emerald-200"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  hasAnyRain ? "bg-sky-500 animate-pulse" : "bg-emerald-500"
                }`}
              />
              {hasAnyRain ? `${rainingCities.length}/5 Cabang Hujan` : "5 Cabang Cerah/Aman"}
            </span>

            <div className="flex items-center gap-1 text-xs font-semibold">
              <MapPin className={`w-3.5 h-3.5 shrink-0 ${isNight ? "text-emerald-300" : "text-[#3B5A50]"}`} />
              <span>{featuredEntry?.label || "Purwokerto"}</span>
            </div>
          </div>

          {/* Featured Branch Primary Reading (Click 3D Icon to preview themes) */}
          <div className="flex items-center justify-between gap-3 pb-2.5">
            <button
              type="button"
              onClick={handleCyclePreview}
              className="rounded-xl p-0.5 hover:scale-105 active:scale-95 transition-transform cursor-pointer focus:outline-none"
              title="Klik ikon cuaca 3D untuk pratinjau suasana (Live / Pagi / Siang / Sore / Hujan / Malam)"
              aria-label="Pratinjau suasana cuaca"
            >
              <WeatherIcon3D condition={activeCondition} isNight={isNight} size={56} />
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-[26px] font-bold leading-none tracking-tight tabular-nums">
                  {featuredWeather ? `${featuredWeather.tempC.toFixed(1)}°C` : "--°C"}
                </span>
                <span
                  className={`text-[11px] font-semibold truncate ${
                    featuredWeather?.isRaining
                      ? isNight
                        ? "text-sky-300"
                        : "text-sky-700"
                      : isNight
                      ? "text-emerald-100/80"
                      : "text-[#4D635B]"
                  }`}
                >
                  {scenePreview === "live"
                    ? featuredWeather?.description || "Memuat..."
                    : `Pratinjau · ${previewTag[scenePreview]}`}
                </span>
              </div>

              {/* Compact Humidity & Wind Row */}
              <div className="flex items-center gap-3 mt-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Droplets className={`w-3.5 h-3.5 ${isNight ? "text-sky-300" : "text-sky-600"}`} />
                  <span className="font-semibold">{featuredWeather ? `${featuredWeather.humidity}%` : "--"}</span>
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Wind className={`w-3.5 h-3.5 ${isNight ? "text-emerald-200" : "text-[#2D4A3F]"}`} />
                  <span className="font-semibold">{featuredWeather ? `${featuredWeather.windKmh.toFixed(1)} km/j` : "--"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Hairline divider */}
          <div className={`h-px w-full mb-2.5 ${isNight ? "bg-white/15" : "bg-[#124734]/10"}`} />

          {/* 5-BRANCH LIVE WEATHER LIST (Sorted: Raining branches ALWAYS at top!) */}
          <div className="grid grid-cols-1 gap-1 mb-2.5">
            {branchesWeather.length > 0 ? (
              branchesWeather.map((b) => {
                const isSelected = featuredEntry?.branchId === b.branchId;
                const rainRow = b.primary.isRaining;
                return (
                  <button
                    key={b.branchId}
                    type="button"
                    onClick={() => setFocusedBranchId(b.branchId)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1 rounded-xl text-[11px] transition-all cursor-pointer text-left border ${
                      isSelected
                        ? rainRow
                          ? isNight
                            ? "bg-sky-500/25 border-sky-400/40 text-white"
                            : "bg-sky-50 border-sky-300 text-sky-950"
                          : isNight
                          ? "bg-emerald-500/20 border-emerald-400/40 text-white"
                          : "bg-emerald-50/90 border-emerald-300 text-[#124734]"
                        : rainRow
                        ? isNight
                          ? "bg-sky-950/40 border-sky-500/20 text-sky-100 hover:bg-sky-900/40"
                          : "bg-sky-50/50 border-sky-200/70 text-[#183C30] hover:bg-sky-50"
                        : isNight
                        ? "bg-white/5 border-transparent text-emerald-100/80 hover:bg-white/10"
                        : "bg-white/60 border-transparent text-[#2D3A34] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <WeatherIcon3D condition={b.primary.condition} isNight={isNight} size={20} />
                      <span className="font-bold truncate">{b.label}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                          rainRow
                            ? isNight
                              ? "bg-sky-500/30 text-sky-200"
                              : "bg-sky-100 text-sky-800"
                            : isNight
                            ? "text-emerald-100/70"
                            : "text-[#5C6B64]"
                        }`}
                      >
                        {b.primary.description}
                      </span>
                      <span className="font-bold tabular-nums w-10 text-right">
                        {b.primary.tempC.toFixed(0)}°C
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-[11px] opacity-65 py-2 text-center">
                Memuat cuaca 5 cabang (termasuk Lunar Tegal)...
              </div>
            )}
          </div>

          {/* Footer: Clickable Source Switcher (Open-Meteo <-> BMKG) + Live WIB Clock */}
          <div className="flex items-center justify-between text-[10px]">
            <button
              type="button"
              onClick={handleToggleSource}
              className={`font-semibold transition-colors cursor-pointer hover:underline underline-offset-2 ${
                isNight ? "text-emerald-100/75 hover:text-white" : "text-[#5C6B64] hover:text-[#124734]"
              }`}
              title="Klik untuk ganti sumber data cuaca (Open-Meteo / BMKG)"
            >
              {featuredWeather ? featuredWeather.sourceLabel : "Open-Meteo"} · {featuredWeather?.observedAt || dateInfo.timeLabel}
            </button>
            <span className={`tabular-nums opacity-70 ${isNight ? "text-emerald-100" : "text-[#5C6B64]"}`}>
              {dateInfo.timeLabel} WIB
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

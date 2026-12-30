"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Droplets,
  Wind,
  ChevronRight,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet,
  CloudRain,
  Sun,
  Radio,
  Compass,
} from "lucide-react";
import { DashboardWeatherScene, TimePhase } from "./DashboardWeatherScene";
import { WeatherIcon3D, WeatherCondition } from "./WeatherIcon3D";
import type {
  BranchWeatherEntry,
  WeatherReading,
} from "@/app/api/weather/route";

interface PerformanceHeaderProps {
  cycleNumber: number;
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
  onWeatherLoaded?: (branches: BranchWeatherEntry[]) => void;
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
    const rawH = parseInt(
      parts.find((p) => p.type === "hour")?.value || "12",
      10,
    );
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
  cycleNumber,
  periodLabel = "",
  publishTargetAchieved,
  totalPostsPublished,
  targetQuotaTotal = 14,
  branchTitle,
  branchKey = "all",
  onWeatherLoaded,
}) => {
  const [dateInfo, setDateInfo] = useState(() => getWibDateInfo(new Date(0)));
  // Default to BMKG + Live Nowcast fusion (exact store kelurahan + real rainfall mm verification!)
  const [preferredSource, setPreferredSource] = useState<
    "bmkg-nowcast" | "bmkg" | "open-meteo"
  >("bmkg-nowcast");
  const [scenePreview, setScenePreview] = useState<
    "live" | "morning" | "day" | "evening" | "rain" | "night"
  >("live");
  const [weatherReady, setWeatherReady] = useState(false);
  const [branchesWeather, setBranchesWeather] = useState<BranchWeatherEntry[]>(
    [],
  );
  const [focusedBranchId, setFocusedBranchId] = useState<string | null>(null);
  const [hasAnyRain, setHasAnyRain] = useState<boolean>(false);
  const [rainingCities, setRainingCities] = useState<string[]>([]);

  useEffect(() => {
    setDateInfo(getWibDateInfo(new Date()));
    const id = setInterval(
      () => setDateInfo(getWibDateInfo(new Date())),
      30000,
    );
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setFocusedBranchId(null);
  }, [branchKey]);

  // Fetch live BMKG + Open-Meteo weather for ALL 5 branches
  useEffect(() => {
    let active = true;
    const update = () =>
      fetch(`/api/weather?branch=all&source=${preferredSource}`)
        .then((r) => r.json())
        .then((data) => {
          if (!active || !data?.ok) return;
          const list: BranchWeatherEntry[] = Array.isArray(data.branches)
            ? data.branches
            : [];
          setWeatherReady(true);
          setBranchesWeather(list);
          setHasAnyRain(Boolean(data.hasAnyRain));
          setRainingCities(
            Array.isArray(data.rainingCities) ? data.rainingCities : [],
          );
          onWeatherLoaded?.(list);
        })
        .catch(() => {
          if (active) {
            setWeatherReady(true);
            setBranchesWeather([]);
            setHasAnyRain(false);
            onWeatherLoaded?.([]);
          }
        });
    void update();
    const timer = setInterval(update, 900000);
    return () => {
      clearInterval(timer);
      active = false;
    };
  }, [preferredSource, onWeatherLoaded]);

  const handleToggleSource = useCallback(() => {
    const order: Array<"bmkg-nowcast" | "bmkg" | "open-meteo"> = [
      "bmkg-nowcast",
      "bmkg",
      "open-meteo",
    ];
    setPreferredSource(
      (prev) => order[(order.indexOf(prev) + 1) % order.length],
    );
  }, []);

  const handleCyclePreview = useCallback(() => {
    const order: Array<
      "live" | "morning" | "day" | "evening" | "rain" | "night"
    > = ["live", "morning", "day", "evening", "rain", "night"];
    setScenePreview((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const featuredEntry: BranchWeatherEntry | null =
    (focusedBranchId &&
      branchesWeather.find((b) => b.branchId === focusedBranchId)) ||
    (branchKey !== "all" &&
      branchesWeather.find((b) => b.branchId === branchKey)) ||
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

  // Rain priority: if ANY of the 5 branches is raining (in All view), switch hero scene to Rain!
  const isRaining =
    scenePreview === "live" ? hasAnyRain : scenePreview === "rain";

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

  const cleanPeriod = periodLabel
    .replace(/\u2014|\u2013/g, "-")
    .replace(/\(Rapat.*?\)/i, "")
    .trim();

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
      className="relative rounded-[24px] border border-[#124734]/15 dark:border-white/10 shadow-[0_16px_42px_-14px_rgba(18,71,52,0.22)] mb-6 overflow-hidden min-h-[250px] md:min-h-[268px] flex"
    >
      {/* Full Panoramic Living 3D Cityscape (Unobstructed Right Side!) */}
      <DashboardWeatherScene
        phase={effectivePhase}
        condition={activeCondition}
        isRaining={isRaining}
        windKmh={featuredWeather?.windKmh ?? 6}
      />

      {/* Content Layout: Top Action Row -> Greeting -> Horizontal 5-Branch Weather Pills Below Greeting; Right Side Open! */}
      <div className="relative z-10 min-w-0 w-full p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* ROW 1 (ABOVE GREETING): Date + Action Buttons + Source Toggle */}
        <div className="flex flex-wrap items-center gap-2 xl:max-w-[61%]">
          <Link
            href="/content?tab=meeting"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border transition-colors ${
              isNight
                ? "bg-[#10242A]/90 text-emerald-50 border-white/20 hover:bg-white/20"
                : "bg-white/90 text-[#183C30] border-[#124734]/15 hover:bg-white"
            }`}
            title={cleanPeriod}
          >
            <Calendar
              className={`w-3.5 h-3.5 shrink-0 ${isNight ? "text-amber-200" : "text-[#124734]"}`}
            />
            <span>{dateInfo.dateLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <Link
            href={`/spreadsheet?cycle=${cycleNumber}`}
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
                  : "bg-white/90 text-[#124734] border-[#124734]/15"
                : "bg-amber-50/90 text-amber-800 border-amber-300"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {totalPostsPublished == null
                ? "Belum ada laporan"
                : `${totalPostsPublished}/${targetQuotaTotal} Reels · ${publishTargetAchieved ? "Terpenuhi" : "Berjalan"}`}
            </span>
          </span>

          {periodLabel && (
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md ${
                isNight
                  ? "bg-[#10242A]/90 text-emerald-100 border-emerald-300/30"
                  : "bg-white/85 text-[#184B39] border-[#124734]/15"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>{cleanPeriod}</span>
            </span>
          )}

          <a
            href="#peta-3d-cabang"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md transition-colors ${
              isNight
                ? "bg-amber-500/20 text-amber-200 border-amber-400/30 hover:bg-amber-500/30"
                : "bg-amber-50/95 text-amber-900 border-amber-300/80 hover:bg-amber-100"
            }`}
            title="Lompat ke Peta 3D Live Jaringan 5 Cabang"
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Peta 3D Cabang</span>
          </a>
        </div>

        {/* ROW 2: GREETING + OPERATIONAL TRAFFIC/WEATHER SUMMARY */}
        <div className="max-w-xl space-y-2">
          <h1
            className={`w-fit rounded-xl px-2 py-1 -ml-2 text-2xl sm:text-[34px] font-bold tracking-[-0.025em] leading-[1.12] ${
              isNight
                ? "text-white bg-[#10242A]/75"
                : "bg-white/90 text-[#143B2E]"
            }`}
          >
            {branchTitle
              ? `${dateInfo.greeting}, ${branchTitle.replace("Optik I See You ", "")}`
              : `${dateInfo.greeting}, Tim IMI`}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium backdrop-blur-md border ${
                hasAnyRain
                  ? isNight
                    ? "bg-sky-950/70 text-sky-100 border-sky-400/30"
                    : "bg-sky-50/90 text-sky-950 border-sky-200"
                  : isNight
                    ? "bg-emerald-950/60 text-emerald-100 border-emerald-400/25"
                    : "bg-white/85 text-[#244A3D] border-[#124734]/15"
              }`}
            >
              {hasAnyRain ? (
                <>
                  <CloudRain className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 shrink-0" />
                  <span>
                    <strong>Hujan di {rainingCities.length}/5 cabang</strong> (
                    {rainingCities.join(", ")})
                  </span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>
                    {branchesWeather.length
                      ? `Tanpa hujan di ${branchesWeather.length} cabang terpantau`
                      : "Cuaca belum tersedia"}
                  </span>
                </>
              )}
            </span>

            {/* Live Source & Mood Preview Controls */}
            <button
              type="button"
              onClick={handleToggleSource}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold backdrop-blur-md border transition-colors cursor-pointer ${
                isNight
                  ? "bg-[#10242A]/90 text-emerald-100 border-white/20 hover:bg-white/25"
                  : "bg-white/85 text-[#183C30] border-[#124734]/15 hover:bg-white"
              }`}
              title="Klik untuk ganti sumber cuaca: BMKG + Live (Kalibrasi Curah Hujan) / BMKG Murni / Open-Meteo"
            >
              <Radio className="w-3 h-3 text-emerald-600 dark:text-emerald-300" />
              <span>
                {featuredWeather?.sourceLabel || "BMKG + Live"} ·{" "}
                {dateInfo.timeLabel} WIB
              </span>
            </button>

            <button
              type="button"
              onClick={handleCyclePreview}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold backdrop-blur-md border transition-colors cursor-pointer ${
                isNight
                  ? "bg-[#10242A]/90 text-emerald-100 border-white/15 hover:bg-white/20"
                  : "bg-white/75 text-[#2D4A3F] border-[#124734]/15 hover:bg-white"
              }`}
              title="Pratinjau suasana animasi (Live / Pagi / Siang / Sore / Hujan / Malam)"
            >
              <span>Mode: {previewTag[scenePreview]}</span>
            </button>
          </div>
        </div>

        {/* ROW 3 (BELOW GREETING): 5-BRANCH HORIZONTAL LIVE WEATHER PILLS (Rain First, Left-to-Right!) */}
        <div className="mt-24 sm:mt-12 lg:mt-0 w-full overflow-x-auto pb-0.5 -mx-0.5 px-0.5">
          <div className="flex items-stretch gap-2 min-w-max">
            {branchesWeather.length > 0 ? (
              branchesWeather.map((b) => {
                const isSelected = featuredEntry?.branchId === b.branchId;
                const rainRow = b.primary.isRaining;
                return (
                  <button
                    key={b.branchId}
                    type="button"
                    onClick={() =>
                      setFocusedBranchId((prev) =>
                        prev === b.branchId ? null : b.branchId,
                      )
                    }
                    className={`group flex items-center gap-1.5 px-2 py-2 rounded-2xl backdrop-blur-xl border text-left transition-all cursor-pointer shadow-xs ${
                      isSelected
                        ? rainRow
                          ? isNight
                            ? "bg-sky-900/80 border-sky-300/60 text-white shadow-md"
                            : "bg-[#FBF9F4]/95 border-sky-400 text-sky-950 ring-2 ring-sky-300/50 shadow-md"
                          : isNight
                            ? "bg-[#10242A]/90 border-emerald-400/60 text-white shadow-md"
                            : "bg-[#FBF9F4]/95 border-[#124734]/40 text-[#143B2E] ring-2 ring-[#124734]/15 shadow-md"
                        : rainRow
                          ? isNight
                            ? "bg-sky-950/75 border-sky-400/35 text-sky-50 hover:bg-sky-900/80"
                            : "bg-[#FBF9F4]/90 border-sky-300/80 text-[#183C30] hover:bg-white"
                          : isNight
                            ? "bg-[#10242A]/75 border-white/15 text-emerald-50 hover:bg-[#10242A]/90"
                            : "bg-[#FBF9F4]/90 border-white/90 text-[#183C30] hover:bg-white"
                    }`}
                    title={`${b.label} - ${b.streetRef} (${b.kelurahan}) · ${b.primary.sourceLabel} · Curah hujan ${b.primary.precipitationMm ?? "N/A"} mm · Kelembapan ${b.primary.humidity}% · Angin ${b.primary.windKmh} km/j`}
                  >
                    <WeatherIcon3D
                      condition={b.primary.condition}
                      isNight={isNight}
                      size={26}
                    />
                    <div className="leading-tight">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold whitespace-nowrap">
                          {b.label}
                        </span>
                        <span className="text-xs font-extrabold tabular-nums">
                          {b.primary.tempC.toFixed(0)}°C
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                        <span
                          className={`font-semibold whitespace-nowrap ${
                            rainRow
                              ? isNight
                                ? "text-sky-300"
                                : "text-sky-700"
                              : isNight
                                ? "text-emerald-200/80"
                                : "text-[#4D635B]"
                          }`}
                        >
                          {b.primary.description}
                        </span>
                        <span className="opacity-70 inline-flex items-center gap-0.5 tabular-nums">
                          <Droplets className="w-2.5 h-2.5" />
                          {b.primary.humidity}%
                        </span>
                        <span className="opacity-70 hidden 2xl:inline-flex items-center gap-0.5 tabular-nums">
                          <Wind className="w-2.5 h-2.5" />
                          {b.primary.windKmh.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div
                className={`px-3.5 py-2 rounded-2xl backdrop-blur-md border text-xs font-medium ${
                  isNight
                    ? "bg-[#10242A]/80 border-white/15 text-emerald-100"
                    : "bg-[#FBF9F4]/90 border-white text-[#2D4A3F]"
                }`}
              >
                {weatherReady
                  ? "Sumber cuaca tidak merespons. Pembaruan otomatis setiap 15 menit."
                  : "Memuat cuaca cabang..."}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

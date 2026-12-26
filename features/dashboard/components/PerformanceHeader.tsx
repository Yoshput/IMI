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
} from "lucide-react";
import { DashboardWeatherScene, TimePhase } from "./DashboardWeatherScene";
import { WeatherIcon3D, WeatherCondition } from "./WeatherIcon3D";
import type { WeatherReading } from "@/app/api/weather/route";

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

function getWibDateInfo(date: Date): { hour: number; dateLabel: string; timeLabel: string; greeting: string; phase: TimePhase } {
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
      dateLabel: "Kamis, 24 Desember 2026",
      timeLabel: "12.00",
      greeting: "Selamat siang",
      phase: "day",
    };
  }
}

const CITY_NAMES: Record<string, string> = {
  all: "Purwokerto",
  purwokerto: "Purwokerto",
  purbalingga: "Purbalingga",
  cilacap: "Cilacap",
  wonosobo: "Wonosobo",
  lunar_tegal: "Tegal",
};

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
  const [weather, setWeather] = useState<WeatherReading | null>(null);
  const [availableSources, setAvailableSources] = useState<{
    openMeteo: WeatherReading | null;
    bmkg: WeatherReading | null;
  }>({ openMeteo: null, bmkg: null });

  // Refresh live WIB clock every 30s
  useEffect(() => {
    const id = setInterval(() => setDateInfo(getWibDateInfo(new Date())), 30000);
    return () => clearInterval(id);
  }, []);

  // Fetch cached live weather from internal /api/weather (Open-Meteo + BMKG)
  useEffect(() => {
    let active = true;
    fetch(`/api/weather?branch=${encodeURIComponent(branchKey)}&source=${preferredSource}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        setAvailableSources({
          openMeteo: data.sources?.openMeteo || null,
          bmkg: data.sources?.bmkg || null,
        });
        const chosen =
          preferredSource === "bmkg"
            ? data.sources?.bmkg || data.primary
            : data.sources?.openMeteo || data.primary;
        if (chosen) setWeather(chosen);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [branchKey, preferredSource]);

  const handleToggleSource = useCallback(() => {
    setPreferredSource((prev) => {
      const next = prev === "open-meteo" ? "bmkg" : "open-meteo";
      const candidate = next === "bmkg" ? availableSources.bmkg : availableSources.openMeteo;
      if (candidate) setWeather(candidate);
      return next;
    });
  }, [availableSources]);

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

  const effectivePhase: TimePhase =
    scenePreview === "live"
      ? dateInfo.phase
      : scenePreview === "rain"
      ? dateInfo.phase
      : scenePreview;

  const isNight = effectivePhase === "night";
  const isRaining =
    scenePreview === "live"
      ? weather?.isRaining ?? false
      : scenePreview === "rain";
  const activeCondition: WeatherCondition =
    scenePreview === "live"
      ? weather?.condition || "partly_cloudy"
      : scenePreview === "rain"
      ? "rain"
      : "clear";
  const cityLabel = weather?.city || CITY_NAMES[branchKey] || "Purwokerto";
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
      className="relative rounded-[24px] border border-[#124734]/15 dark:border-white/10 shadow-[0_14px_40px_-14px_rgba(18,71,52,0.2)] mb-6 overflow-hidden min-h-[208px] md:min-h-[224px] flex"
    >
      {/* Living animated mountain, forest, cottage, lighthouse, balloon, birds, boats, lake & rain */}
      <DashboardWeatherScene
        phase={effectivePhase}
        condition={activeCondition}
        isRaining={isRaining}
        windKmh={weather?.windKmh ?? 6}
      />

      {/* Content grid: Left Greeting + Actions | Right Frosted Weather Card */}
      <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* LEFT: Date Pill, Warm Greeting, CTA & Status Pills */}
        <div className="flex flex-col items-start gap-3.5 min-w-0 max-w-xl">
          {/* Live WIB Date Pill */}
          <Link
            href="/content?tab=meeting"
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border transition-colors ${
              isNight
                ? "bg-white/15 text-emerald-50 border-white/20 hover:bg-white/20"
                : "bg-white/80 text-[#183C30] border-[#124734]/15 hover:bg-white/95"
            }`}
            title={cleanPeriod}
          >
            <Calendar className={`w-3.5 h-3.5 shrink-0 ${isNight ? "text-amber-200" : "text-[#124734]"}`} />
            <span>{dateInfo.dateLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </Link>

          {/* Main Greeting / Title */}
          <div>
            <h1
              className={`text-2xl sm:text-[34px] font-bold tracking-[-0.025em] leading-[1.12] ${
                isNight ? "text-white drop-shadow-sm" : "text-[#143B2E]"
              }`}
            >
              {branchTitle ? `${dateInfo.greeting}, ${branchTitle.replace("Optik I See You ", "")}` : `${dateInfo.greeting}, Tim IMI`}
            </h1>
          </div>

          {/* Primary Action + Concise Output Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Link
              href="/spreadsheet"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold shadow-sm transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
              <span>Buka Rekap Sheet</span>
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md ${
                publishTargetAchieved
                  ? isNight
                    ? "bg-emerald-950/60 text-emerald-100 border-emerald-400/30"
                    : "bg-white/80 text-[#124734] border-[#124734]/15"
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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border backdrop-blur-md hidden sm:inline-flex ${
                  isNight
                    ? "bg-emerald-500/20 text-emerald-100 border-emerald-300/30"
                    : "bg-white/75 text-[#184B39] border-[#124734]/15"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>{cleanPeriod}</span>
              </span>
            )}
          </div>
        </div>

        {/* RIGHT: Frosted Cream Live Weather Card (BMKG + Open-Meteo) — valid Tailwind v3 opacity */}
        <div
          className={`w-full md:w-[272px] shrink-0 rounded-[22px] p-4 sm:p-5 backdrop-blur-xl border shadow-[0_14px_34px_-10px_rgba(18,45,40,0.24)] transition-colors ${
            isNight
              ? "bg-[#10242A]/85 border-white/20 text-emerald-50"
              : "bg-[#FBF9F4]/95 border-white text-[#183C30]"
          }`}
        >
          {/* Card top: City selector label */}
          <div className="flex items-center justify-end gap-1 text-xs font-semibold mb-2">
            <MapPin className={`w-3.5 h-3.5 shrink-0 ${isNight ? "text-emerald-300" : "text-[#3B5A50]"}`} />
            <span>{cityLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </div>

          {/* Center: Glossy 3D Weather Icon (click to preview moods) + Temp & Condition */}
          <div className="flex items-center justify-between gap-3 pb-3.5">
            <button
              type="button"
              onClick={handleCyclePreview}
              className="rounded-xl p-0.5 hover:scale-105 active:scale-95 transition-transform cursor-pointer focus:outline-none"
              title="Klik ikon cuaca untuk pratinjau suasana (Live / Pagi / Siang / Sore / Hujan / Malam)"
              aria-label="Pratinjau suasana cuaca"
            >
              <WeatherIcon3D condition={activeCondition} isNight={isNight} size={60} />
            </button>
            <div className="flex-1 text-left min-w-0">
              <div className="text-[28px] font-bold leading-none tracking-tight tabular-nums">
                {weather ? `${weather.tempC.toFixed(1)}°C` : "--°C"}
              </div>
              <div
                className={`text-xs font-medium mt-1 truncate ${
                  isNight ? "text-emerald-100/80" : "text-[#4D635B]"
                }`}
              >
                {scenePreview === "live"
                  ? weather
                    ? weather.description
                    : "Memuat cuaca..."
                  : `Pratinjau · ${previewTag[scenePreview]}`}
              </div>
            </div>
          </div>

          {/* Hairline divider */}
          <div
            className={`h-px w-full mb-3 ${
              isNight ? "bg-white/15" : "bg-[#124734]/10"
            }`}
          />

          {/* Bottom 2-col metrics: Humidity & Wind */}
          <div className="grid grid-cols-2 gap-3 text-xs mb-3">
            <div className="flex items-center gap-2">
              <Droplets className={`w-4 h-4 shrink-0 ${isNight ? "text-sky-300" : "text-[#3B82B6]"}`} />
              <div className="leading-tight">
                <div className="font-bold tabular-nums">
                  {weather ? `${weather.humidity}%` : "--"}
                </div>
                <div className={`text-[10px] ${isNight ? "text-emerald-100/65" : "text-[#5C6B64]"}`}>
                  Kelembapan
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wind className={`w-4 h-4 shrink-0 ${isNight ? "text-emerald-200" : "text-[#2D4A3F]"}`} />
              <div className="leading-tight">
                <div className="font-bold tabular-nums whitespace-nowrap">
                  {weather ? `${weather.windKmh.toFixed(1)} km/j` : "--"}
                </div>
                <div className={`text-[10px] ${isNight ? "text-emerald-100/65" : "text-[#5C6B64]"}`}>
                  Angin
                </div>
              </div>
            </div>
          </div>

          {/* Subtle clickable source switcher (Open-Meteo <-> BMKG) */}
          <div className="flex items-center justify-between text-[10px]">
            <button
              type="button"
              onClick={handleToggleSource}
              className={`font-medium transition-colors cursor-pointer hover:underline underline-offset-2 ${
                isNight ? "text-emerald-100/70 hover:text-white" : "text-[#5C6B64] hover:text-[#124734]"
              }`}
              title="Klik untuk ganti sumber data cuaca (Open-Meteo / BMKG)"
            >
              {weather ? weather.sourceLabel : "Open-Meteo"} · {weather?.observedAt || dateInfo.timeLabel}
            </button>
            <span className={`tabular-nums opacity-65 ${isNight ? "text-emerald-100" : "text-[#5C6B64]"}`}>
              {dateInfo.timeLabel} WIB
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

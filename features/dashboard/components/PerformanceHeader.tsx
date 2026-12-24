"use client";

import React, { useState, useCallback } from "react";
import { ProvenanceBadge } from "@/components/shared/ProvenanceBadge";
import { Calendar, CheckCircle2, TrendingUp } from "lucide-react";
import { DashboardWeatherScene, WeatherStatusBadge } from "./DashboardWeatherScene";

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

export const PerformanceHeader: React.FC<PerformanceHeaderProps> = ({
  periodLabel = "Siklus 17 · 8-14 Desember 2026 · Rapat 15 Desember",
  publishTargetAchieved = true,
  totalPostsPublished = 17,
  targetQuotaTotal = 14,
  wowGrowthText = "Target Kuota 121.4% (17/14 Konten)",
  provenanceDate = "14 Desember 2026",
  provenanceLabel = "Data sinkronisasi Google Sheets 5 Cabang terverifikasi per 14 Desember 2026",
  branchTitle,
  branchKey = "all",
}) => {
  const [isNightScene, setIsNightScene] = useState(false);
  const handleSceneTone = useCallback((isDark: boolean) => {
    setIsNightScene(isDark);
  }, []);

  const cleanPeriod = periodLabel.replace(/—|–/g, "-");
  const cleanTitle = branchTitle ? `Marketing Performance - ${branchTitle}` : "Marketing Performance";

  return (
    <div
      data-tour="date-range"
      className="relative rounded-2xl border border-border/80 px-5 sm:px-7 py-6 sm:py-8 shadow-[0_8px_28px_-10px_rgba(18,71,52,0.14)] mb-6 overflow-hidden min-h-[156px] sm:min-h-[176px] flex flex-col justify-between"
    >
      {/* Living animated sky, sun/moon, clouds, birds, sailboat, waves & rain */}
      <DashboardWeatherScene branchKey={branchKey} onSceneTone={handleSceneTone} />

      {/* Top row: Live weather & provenance badges */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
        <WeatherStatusBadge branchKey={branchKey} />
        <ProvenanceBadge
          source="sheets_sync"
          date={provenanceDate}
          sourceLabel={provenanceLabel}
          isDemo={false}
          className={
            isNightScene
              ? "!bg-white/15 !text-emerald-50 !border-white/25 backdrop-blur-md [&>span:last-child]:!text-emerald-100/80"
              : "!bg-white/80 backdrop-blur-md !border-[#124734]/15"
          }
        />
      </div>

      {/* Main row: Title + Period (no crowded eyebrow text above title) */}
      <div className="relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1
            className={`text-2xl sm:text-3xl font-bold tracking-tight leading-tight ${
              isNightScene ? "text-white drop-shadow-sm" : "text-[#14362B]"
            }`}
          >
            {cleanTitle}
          </h1>
          <div
            className={`flex items-center gap-2 mt-1.5 text-xs sm:text-sm ${
              isNightScene ? "text-emerald-100/90" : "text-[#2D4A3F]"
            }`}
          >
            <Calendar className={`w-4 h-4 shrink-0 ${isNightScene ? "text-amber-200" : "text-[#124734]"}`} />
            <span className="font-medium">{cleanPeriod}</span>
          </div>
        </div>

        {/* Clean single-line status pills */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border backdrop-blur-md ${
              publishTargetAchieved
                ? isNightScene
                  ? "bg-emerald-950/65 text-emerald-100 border-emerald-400/30"
                  : "bg-white/85 text-[#124734] border-[#124734]/20"
                : "bg-amber-50/90 text-amber-800 border-amber-300"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              Output {totalPostsPublished}/{targetQuotaTotal} Post{" "}
              {publishTargetAchieved ? "Terpenuhi" : "Berjalan"}
            </span>
          </div>
          {wowGrowthText && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border backdrop-blur-md ${
                isNightScene
                  ? "bg-emerald-500/25 text-emerald-100 border-emerald-300/35"
                  : "bg-emerald-50/90 text-emerald-800 border-emerald-200"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>{wowGrowthText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

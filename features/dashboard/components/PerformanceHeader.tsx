import React from "react";
import { ProvenanceBadge } from "@/components/shared/ProvenanceBadge";
import { Calendar, CheckCircle2, TrendingUp } from "lucide-react";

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
}

export const PerformanceHeader: React.FC<PerformanceHeaderProps> = ({
  periodLabel = "Siklus 17 · 8–14 Desember 2026 · Rapat 15 Desember",
  publishTargetAchieved = true,
  totalPostsPublished = 17,
  targetQuotaTotal = 14,
  wowGrowthText = "Target Kuota 121.4% (17/14 Konten)",
  provenanceDate = "14 Desember 2026",
  provenanceLabel = "Data sinkronisasi Google Sheets 5 Cabang terverifikasi per 14 Desember 2026",
  contextSubtitle = "Optik I See You (PWT · PBG · CLP · WNS) · Lunar Eyewear Tegal · Konsolidasi Intelligence Mingguan",
  branchTitle,
}) => {
  return (
    <div
      data-tour="date-range"
      className="relative rounded-2xl bg-surface border border-border/80 px-5 sm:px-7 py-5 sm:py-6 shadow-[0_2px_16px_-4px_rgba(18,71,52,0.06)] mb-6 overflow-hidden"
    >
      {/* Subtle luxury accent line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#124734] via-[#228C66] to-[#C88A35]" />

      {/* Top row: Eyebrow + Provenance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground-muted">
          {contextSubtitle}
        </span>
        <ProvenanceBadge
          source="sheets_sync"
          date={provenanceDate}
          sourceLabel={provenanceLabel}
          isDemo={false}
        />
      </div>

      {/* Main row: Title + Period on left, concise status pills on right */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
            {branchTitle ? `Marketing Performance — ${branchTitle}` : "Marketing Performance"}
          </h1>
          <div className="flex items-center gap-2 mt-1.5 text-sm text-foreground-secondary">
            <Calendar className="w-4 h-4 text-brand shrink-0" />
            <span className="font-medium">{periodLabel}</span>
          </div>
        </div>

        {/* Clean single-line operational pills */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
              publishTargetAchieved
                ? "bg-brand-light text-brand border-brand/20"
                : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/50"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              Output {totalPostsPublished}/{targetQuotaTotal} Post{" "}
              {publishTargetAchieved ? "Terpenuhi" : "Berjalan"}
            </span>
          </div>
          {wowGrowthText && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/50 text-xs font-semibold whitespace-nowrap">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>{wowGrowthText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

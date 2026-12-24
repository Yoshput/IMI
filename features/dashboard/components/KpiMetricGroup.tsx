import React from "react";
import { MetricRecord } from "@/types";
import { formatNumber, formatPercent } from "@/lib/utils";
import { TrendingUp, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { ProvenanceBadge } from "@/components/shared/ProvenanceBadge";
import { ACTIVE_MEETING_CYCLE } from "@/lib/cadence-config";

interface KpiMetricGroupProps {
  metrics: MetricRecord[];
  cycleTitle?: string;
  comparisonTitle?: string;
  targetQuota?: number;
  totalPublished?: number;
}

function DeltaPill({ value, label }: { value: number; label?: string }) {
  const isPositive = value > 0;
  const isNegative = value < 0;

  return (
    <div
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border ${
        isPositive
          ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
          : isNegative
          ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60"
          : "bg-surface-secondary text-foreground-secondary border-border"
      }`}
    >
      {isPositive ? (
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
      ) : isNegative ? (
        <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Minus className="w-3.5 h-3.5 shrink-0" />
      )}
      <span className="tabular-nums">{formatPercent(value)}</span>
      {label && <span className="font-normal opacity-80 ml-0.5">{label}</span>}
    </div>
  );
}

export const KpiMetricGroup: React.FC<KpiMetricGroupProps> = ({
  metrics,
  cycleTitle = `Metrik Kunci & Provenance · ${ACTIVE_MEETING_CYCLE.shortLabel.replace(/–|—/g, "-")}`,
  comparisonTitle = `Komparasi vs Siklus ${ACTIVE_MEETING_CYCLE.cycleNumber - 1} · Cutoff ${ACTIVE_MEETING_CYCLE.endDate}`,
  targetQuota = 14,
  totalPublished,
}) => {
  // Find key metrics
  const reachMetric = metrics.find((m) => m.key === "weekly_reach") || metrics[1];
  const saveRateMetric =
    metrics.find((m) => m.key === "story_production" || m.key === "save_rate") ||
    metrics[2] ||
    metrics[4];
  const followersMetric = metrics.find((m) => m.key === "followers") || metrics[0];
  const engagementMetric =
    metrics.find((m) => m.key === "engagement" || m.key === "dm_inquiries") ||
    metrics[3] ||
    metrics[2];

  const prevCycleLabel = `vs Siklus ${ACTIVE_MEETING_CYCLE.cycleNumber - 1}`;

  return (
    <div data-tour="kpi-metrics" className="space-y-4 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-0.5">
        <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground-secondary">
          {cycleTitle}
        </h2>
        <span className="text-[11px] font-medium text-foreground-muted">
          {comparisonTitle}
        </span>
      </div>

      {/* Asymmetrical Grid: Prime Metrics Dominate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Primary Hero Metric: Weekly Output / Reach (7 cols) */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-surface border border-border/80 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] hover:border-brand/30 transition-colors flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-foreground-muted uppercase tracking-[0.08em] block">
                {reachMetric.label}
              </span>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground tabular-nums leading-none">
                  {formatNumber(reachMetric.value)}
                </span>
                <span className="text-sm text-foreground-muted font-medium">
                  {reachMetric.unit}
                </span>
              </div>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold whitespace-nowrap shrink-0 ${
                (totalPublished ?? reachMetric.value) >= targetQuota
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                  : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>
                {(totalPublished ?? reachMetric.value) >= targetQuota
                  ? `Target ${targetQuota} Terpenuhi`
                  : `Progress ${totalPublished ?? reachMetric.value}/${targetQuota}`}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <p className="text-foreground-secondary leading-relaxed">
              {reachMetric.notes}
            </p>
            <ProvenanceBadge
              source={reachMetric.source}
              date={reachMetric.date}
              isDemo={reachMetric.isDemo}
            />
          </div>
        </div>

        {/* Secondary Focus Metric: Story / Quota Output (5 cols) */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-surface border border-border/80 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] hover:border-brand/30 transition-colors flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-foreground-muted uppercase tracking-[0.08em] block">
                {saveRateMetric.label}
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-brand tabular-nums leading-none">
                  {formatNumber(saveRateMetric.value)}
                </span>
                <span className="text-sm text-foreground-muted font-medium">
                  {saveRateMetric.unit || "konten terverifikasi"}
                </span>
              </div>
            </div>
            <DeltaPill value={saveRateMetric.deltaPercent ?? 0} />
          </div>

          <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <p className="text-foreground-secondary leading-relaxed">
              {saveRateMetric.notes}
            </p>
            <ProvenanceBadge
              source={saveRateMetric.source}
              date={saveRateMetric.date}
              isDemo={saveRateMetric.isDemo}
            />
          </div>
        </div>

        {/* Supplementary Row: Followers */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-surface border border-border/80 shadow-[0_2px_10px_-4px_rgba(18,71,52,0.05)] hover:border-brand/30 transition-colors flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-foreground-muted uppercase tracking-[0.08em] truncate">
              {followersMetric.label}
            </span>
            <DeltaPill value={followersMetric.deltaPercent ?? 0} label={prevCycleLabel} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground tabular-nums">
              {formatNumber(followersMetric.value)}
            </span>
            <span className="text-xs text-foreground-muted font-medium">akun pengikut</span>
          </div>
          <div className="pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-foreground-secondary">
            <span className="truncate">{followersMetric.notes}</span>
            <ProvenanceBadge
              source={followersMetric.source}
              date={followersMetric.date}
              isDemo={followersMetric.isDemo}
            />
          </div>
        </div>

        {/* Supplementary Row: Engagement / DM */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-surface border border-border/80 shadow-[0_2px_10px_-4px_rgba(18,71,52,0.05)] hover:border-brand/30 transition-colors flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-foreground-muted uppercase tracking-[0.08em] truncate">
              {engagementMetric.label}
            </span>
            <DeltaPill value={engagementMetric.deltaPercent ?? 0} label={prevCycleLabel} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground tabular-nums">
              {formatNumber(engagementMetric.value)}
            </span>
            <span className="text-xs text-foreground-muted font-medium">{engagementMetric.unit}</span>
          </div>
          <div className="pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-foreground-secondary">
            <span className="truncate">{engagementMetric.notes}</span>
            <ProvenanceBadge
              source={engagementMetric.source}
              date={engagementMetric.date}
              isDemo={engagementMetric.isDemo}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

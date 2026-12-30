"use client";

import React, { useState, useMemo } from "react";
import { Trophy, ExternalLink, Eye, Heart, BarChart3 } from "lucide-react";
import type { CycleSnapshot, PillarStat } from "@/lib/dashboard-snapshot";

interface ContentPillarLeaderboardProps {
  cycles: Record<number, CycleSnapshot>;
  combinedPillars: PillarStat[];
  activeCycleNumber: number;
}

const PILLAR_COLORS = [
  "bg-[#124734] dark:bg-emerald-500",
  "bg-emerald-600 dark:bg-emerald-400",
  "bg-amber-600 dark:bg-amber-400",
  "bg-teal-600 dark:bg-teal-400",
  "bg-slate-600 dark:bg-slate-400",
];

export const ContentPillarLeaderboard: React.FC<
  ContentPillarLeaderboardProps
> = ({ cycles, combinedPillars, activeCycleNumber }) => {
  const [scope, setScope] = useState<"combined" | "active">("active");

  const activeSnap = cycles[activeCycleNumber];
  const pillars =
    scope === "combined" ? combinedPillars : activeSnap?.pillars || [];
  const maxViews = Math.max(1, ...pillars.map((p) => p.avgViews));

  const topReels = useMemo(() => {
    const source = activeSnap?.topReels?.length ? activeSnap.topReels : [];
    return source.slice(0, 5);
  }, [activeSnap]);

  return (
    <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] flex flex-col justify-between gap-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
            <h3 className="text-lg font-semibold text-foreground">
              Pilar konten dan Reels
            </h3>
          </div>
          <p className="text-[11px] text-foreground-secondary mt-0.5">
            Google Sheets · Semua cabang · Berdasarkan tanggal unggah
          </p>
        </div>

        <div className="flex flex-wrap gap-1 bg-surface-secondary p-0.5 rounded-lg border border-border/70">
          <button
            type="button"
            onClick={() => setScope("combined")}
            className={`px-2.5 py-1 rounded-md text-[10px] font-semibold cursor-pointer ${
              scope === "combined"
                ? "bg-[#124734] text-white"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            S{activeCycleNumber - 2} - S{activeCycleNumber}
          </button>
          <button
            type="button"
            onClick={() => setScope("active")}
            className={`px-2.5 py-1 rounded-md text-[10px] font-semibold cursor-pointer ${
              scope === "active"
                ? "bg-[#124734] text-white"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            Siklus {activeCycleNumber}
          </button>
        </div>
      </div>

      {/* Pillar Bar Chart */}
      <div className="space-y-2.5">
        {pillars.slice(0, 5).map((p, idx) => (
          <div key={p.pillar} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground break-words flex flex-wrap items-center gap-1.5">
                <BarChart3 className="w-3 h-3 text-foreground-muted shrink-0" />
                {p.pillar}
                <span className="text-[10px] text-foreground-muted font-normal">
                  ({p.count} video)
                </span>
              </span>
              <span className="text-[11px] text-foreground-secondary tabular-nums whitespace-nowrap">
                {p.totalViews > 0 ? (
                  <>
                    <strong>{p.avgViews.toLocaleString("id-ID")}</strong>{" "}
                    rata-rata tayangan · {p.avgEr.toFixed(1)}% suka/tayangan
                  </>
                ) : (
                  "Tayangan belum tersedia"
                )}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-secondary overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  PILLAR_COLORS[idx % PILLAR_COLORS.length]
                }`}
                style={{
                  width: `${Math.max(0, Math.round((p.avgViews / maxViews) * 100))}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Top Viral Reels List */}
      <div className="pt-3 border-t border-border/70 space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-foreground-muted block mb-1">
          Top Reels{" "}
          {activeSnap ? `Siklus ${activeSnap.cycleNumber}` : "Belum tersedia"}
        </span>
        {!topReels.length && (
          <p className="text-sm">Belum ada tayangan tercatat.</p>
        )}
        {topReels.map((r, idx) => (
          <div
            key={`${r.sheetKey}-${r.title}-${idx}`}
            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-secondary/60 border border-border/50 text-xs"
          >
            <div className="min-w-0 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#124734]/10 text-[#124734] dark:bg-emerald-500/20 dark:text-emerald-300 font-bold text-[10px] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-foreground truncate">
                  {r.title}
                </div>
                <div className="text-[10px] text-foreground-muted truncate">
                  {r.pic} · {r.pillar}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0 text-[10px] text-foreground-secondary tabular-nums">
              <span className="inline-flex items-center gap-0.5 font-bold text-foreground">
                <Eye className="w-3 h-3 text-foreground-muted" />
                {r.viewers.toLocaleString("id-ID")}
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5">
                <Heart className="w-3 h-3 text-rose-500" />
                {r.likes.toLocaleString("id-ID")}
              </span>
              {r.reelsLink && (
                <a
                  href={r.reelsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand hover:underline"
                  title="Buka Reels Instagram"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

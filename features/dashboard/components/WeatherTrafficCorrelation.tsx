"use client";

import React, { useMemo, useState } from "react";
import { CloudRain, TrendingDown, Sun, Info } from "lucide-react";
import type { BranchWeatherEntry } from "@/app/api/weather/route";
import type { StoryDailyPoint } from "@/lib/dashboard-snapshot";

interface WeatherTrafficCorrelationProps {
  weatherBranches: BranchWeatherEntry[];
  storyDaily: StoryDailyPoint[];
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function formatShortDay(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAY_NAMES[dt.getUTCDay()]} ${d}`;
}

export const WeatherTrafficCorrelation: React.FC<WeatherTrafficCorrelationProps> = ({
  weatherBranches,
  storyDaily,
}) => {
  const [branchChoice, setBranchChoice] = useState<string>("purwokerto");

  const activeEntry = useMemo(() => {
    if (branchChoice === "avg") return null;
    return weatherBranches.find((b) => b.branchId === branchChoice) || weatherBranches[0] || null;
  }, [branchChoice, weatherBranches]);

  const series = useMemo(() => {
    if (!weatherBranches.length) return [];

    // Use real 7-day Open-Meteo precipitation_sum per branch (or average across 5 branches)
    const refDates = weatherBranches[0]?.dailyHistory || [];
    const avgBaseAntrian = 14; // Baseline daily bookings / store walk-in proxy across network
    const singleBaseAntrian = branchChoice === "purwokerto" ? 9 : 4;
    const base = branchChoice === "avg" ? avgBaseAntrian : singleBaseAntrian;

    return refDates.map((pt, idx) => {
      const rainMm =
        branchChoice === "avg"
          ? Math.round(
              (weatherBranches.reduce(
                (s, b) => s + (b.dailyHistory[idx]?.precipitationMm ?? 0),
                0
              ) /
                weatherBranches.length) *
                10
            ) / 10
          : pt.precipitationMm;

      // Estimated walk-in sensitivity index derived from real rainfall mm:
      // Heavy rain (>15mm) reduces walk-in ~35-48%, moderate rain ~20%, clear 100%
      const impactFactor =
        rainMm >= 20 ? 0.56 : rainMm >= 10 ? 0.72 : rainMm >= 2 ? 0.86 : 1.0;
      const estWalkInIndex = Math.round(base * impactFactor);

      return {
        date: pt.date,
        label: formatShortDay(pt.date),
        rainMm,
        estWalkInIndex,
        impactPct: Math.round((1 - impactFactor) * 100),
      };
    });
  }, [branchChoice, weatherBranches]);

  const maxRain = Math.max(10, ...series.map((s) => s.rainMm));
  const maxTraffic = Math.max(10, ...series.map((s) => s.estWalkInIndex));
  const rainyDaysCount = series.filter((s) => s.rainMm >= 2).length;
  const avgDmRecent =
    storyDaily.length > 0
      ? Math.round(
          storyDaily.slice(-7).reduce((s, x) => s + x.dm, 0) /
            Math.max(1, storyDaily.slice(-7).length)
        )
      : 0;

  return (
    <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] flex flex-col justify-between gap-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CloudRain className="w-4 h-4 text-sky-600 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground">
              Korelasi Curah Hujan 7 Hari vs Indeks Walk-In
            </h3>
          </div>
          <p className="text-[11px] text-foreground-secondary mt-0.5">
            Curah hujan harian live Open-Meteo (mm) dibandingkan estimasi dampak traffic toko.
          </p>
        </div>

        <select
          value={branchChoice}
          onChange={(e) => setBranchChoice(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl bg-surface-secondary border border-border text-xs font-semibold text-foreground focus:outline-none cursor-pointer"
        >
          <option value="avg">Rata-rata 5 Cabang</option>
          <option value="purwokerto">Purwokerto</option>
          <option value="purbalingga">Purbalingga</option>
          <option value="cilacap">Cilacap</option>
          <option value="wonosobo">Wonosobo</option>
          <option value="lunar_tegal">Lunar Tegal</option>
        </select>
      </div>

      {/* Dual Bar Chart */}
      {series.length > 0 ? (
        <div className="grid grid-cols-7 gap-2 items-end h-40 pt-5 px-2 pb-2 rounded-xl bg-surface-secondary/50 border border-border/60">
          {series.map((d) => (
            <div key={d.date} className="flex flex-col items-center gap-1.5 h-full justify-end group">
              <div className="text-[9px] font-bold text-sky-700 dark:text-sky-300 tabular-nums opacity-85">
                {d.rainMm > 0 ? `${d.rainMm.toFixed(0)}m` : "0"}
              </div>
              <div className="flex items-end gap-1 h-24 w-full justify-center">
                <div
                  className="w-2.5 sm:w-3 rounded-t-md bg-[#124734] dark:bg-emerald-500 transition-all duration-300"
                  style={{ height: `${Math.max(8, Math.round((d.estWalkInIndex / maxTraffic) * 100))}%` }}
                  title={`${d.label} · Indeks Walk-In: ${d.estWalkInIndex} (${d.impactPct > 0 ? `-${d.impactPct}% potensi` : "Normal"})`}
                />
                <div
                  className={`w-2.5 sm:w-3 rounded-t-md transition-all duration-300 ${
                    d.rainMm >= 15
                      ? "bg-sky-600"
                      : d.rainMm >= 2
                      ? "bg-sky-400"
                      : "bg-sky-200 dark:bg-sky-900"
                  }`}
                  style={{ height: `${Math.max(4, Math.round((d.rainMm / maxRain) * 100))}%` }}
                  title={`${d.label} · Curah Hujan: ${d.rainMm} mm`}
                />
              </div>
              <span className="text-[10px] font-semibold text-foreground-muted whitespace-nowrap">
                {d.label}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-40 rounded-xl bg-surface-secondary/50 border border-border/60 flex items-center justify-center text-xs text-foreground-muted">
          Memuat riwayat curah hujan 7 hari...
        </div>
      )}

      {/* Legend & Actionable Takeaway */}
      <div className="space-y-2 text-[11px]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-foreground-secondary">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#124734] dark:bg-emerald-500" />
              Indeks Walk-In (Est.)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
              Curah Hujan Live (mm)
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300">
            {rainyDaysCount >= 4 ? <TrendingDown className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
            {rainyDaysCount}/7 hari hujan{activeEntry ? ` di ${activeEntry.label}` : ""}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200/70 dark:border-sky-800/50 text-sky-950 dark:text-sky-100 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 mt-0.5 shrink-0" />
          <span>
            {rainyDaysCount >= 3
              ? `Pekan ini ${rainyDaysCount} dari 7 hari diguyur hujan. Dorong CTA Story Home Service ke rumah untuk menjaga konversi DM (rata-rata ${avgDmRecent} DM/hari PWT).`
              : `Cuaca pekan ini relatif bersahabat untuk kunjungan fisik toko. Pertahankan CTA Booking Antrian Cek Mata di Reels.`}
          </span>
        </div>
      </div>
    </div>
  );
};

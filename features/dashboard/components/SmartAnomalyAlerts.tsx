"use client";

import React, { useState, useMemo } from "react";
import {
  CloudRain,
  AlertTriangle,
  Clock,
  Copy,
  Check,
  ExternalLink,
  X,
  TrendingUp,
} from "lucide-react";
import type { BranchWeatherEntry } from "@/app/api/weather/route";
import type { BranchMapStats } from "@/lib/dashboard-snapshot";

interface SmartAnomalyAlertsProps {
  weatherBranches: BranchWeatherEntry[];
  branchStats: BranchMapStats[];
  unevaluatedReelsCount: number;
  onLogAction?: (action: string, detail: string) => void;
}

export const SmartAnomalyAlerts: React.FC<SmartAnomalyAlertsProps> = ({
  weatherBranches,
  branchStats,
  unevaluatedReelsCount,
  onLogAction,
}) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [showPromoCopy, setShowPromoCopy] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const rainingBranches = useMemo(
    () => weatherBranches.filter((b) => b.primary.isRaining),
    [weatherBranches]
  );

  const laggedPics = useMemo(
    () => branchStats.filter((b) => !b.isPicUpToDate && b.daysBehind >= 3),
    [branchStats]
  );

  const behindQuota = useMemo(
    () => branchStats.filter((b) => b.reelsCount < b.targetQuota),
    [branchStats]
  );

  const storyPromoCopy = useMemo(() => {
    const cities =
      rainingBranches.length > 0
        ? rainingBranches.map((b) => b.label).join(", ")
        : "Purwokerto & sekitarnya";
    return `Lagi hujan di ${cities} & mager keluar? Tenang, tim Optik I See You siap datang langsung cek mata & bawa koleksi frame favorit ke rumah/kantor kamu!\n\n- Gratis konsultasi & cek minus/silinder\n- Pilihan frame lengkap + lensa bluechromic\n- Jadwal fleksibel hari ini\n\nTap link bio atau balas Story ini untuk booking Home Service sekarang!`;
  }, [rainingBranches]);

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText(storyPromoCopy).catch(() => {});
    setCopiedPromo(true);
    onLogAction?.("Copy Story Hujan", "Menyalin draft copy promo Home Service hari hujan");
    setTimeout(() => setCopiedPromo(false), 2200);
  };

  const alerts: Array<{
    id: string;
    tone: "sky" | "amber" | "rose";
    icon: React.ReactNode;
    title: string;
    detail: string;
    action?: React.ReactNode;
  }> = [];

  if (rainingBranches.length > 0) {
    alerts.push({
      id: "rain-promo",
      tone: "sky",
      icon: <CloudRain className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />,
      title: `Hujan aktif di ${rainingBranches.length}/5 cabang (${rainingBranches.map((b) => b.label).join(", ")})`,
      detail:
        "Rekomendasi otomatis: aktifkan Story Promo Home Service Cek Mata Gratis ke rumah agar traffic penjualan tetap jalan saat walk-in melambat.",
      action: (
        <button
          type="button"
          onClick={() => setShowPromoCopy((s) => !s)}
          className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer"
        >
          {showPromoCopy ? "Tutup Copy" : "Buat Copy Story"}
        </button>
      ),
    });
  }

  if (unevaluatedReelsCount > 0) {
    alerts.push({
      id: "h3-eval",
      tone: "amber",
      icon: <Clock className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />,
      title: `${unevaluatedReelsCount} Reels belum lengkap evaluasi H+3`,
      detail: "Lengkapi input views & likes agar perhitungan leaderboard pilar & reward tim konten selalu akurat.",
    });
  }

  if (behindQuota.length > 0) {
    alerts.push({
      id: "quota-gap",
      tone: "rose",
      icon: <TrendingUp className="w-4 h-4 text-rose-600 dark:text-rose-300 shrink-0" />,
      title: `${behindQuota.length} cabang di bawah target kuota Reels siklus pilihan`,
      detail: behindQuota
        .map((b) => `${b.label} (${b.reelsCount}/${b.targetQuota}, PIC ${b.pic})`)
        .join(" · "),
    });
  }

  if (laggedPics.length > 0 && alerts.length < 3) {
    alerts.push({
      id: "lag-pic",
      tone: "amber",
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />,
      title: `${laggedPics.length} cabang perlu pemeriksaan laporan`,
      detail: laggedPics.map((b) => `${b.pic} (${b.lastRecordedDate?b.daysBehind+" hari":"belum ada laporan"})`).join(" · "),
    });
  }

  const visibleAlerts = alerts.filter((a) => !dismissedIds.includes(a.id));
  if (visibleAlerts.length === 0) return null;

  return (
    <div className="space-y-2.5 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {visibleAlerts.map((a) => (
          <div
            key={a.id}
            className={`relative rounded-xl border p-3.5 text-xs flex flex-col justify-between gap-2.5 ${
              a.tone === "sky"
                ? "bg-sky-50/85 dark:bg-sky-950/35 border-sky-200 dark:border-sky-800/60 text-sky-950 dark:text-sky-50"
                : a.tone === "rose"
                ? "bg-rose-50/85 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-50"
                : "bg-amber-50/85 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-50"
            }`}
          >
            <button
              type="button"
              onClick={() => setDismissedIds((d) => [...d, a.id])}
              className="absolute top-2.5 right-2.5 p-1 rounded-full opacity-50 hover:opacity-100 cursor-pointer"
              aria-label="Tutup peringatan"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-start gap-2.5 pr-5">
              <div className="mt-0.5">{a.icon}</div>
              <div>
                <div className="font-bold leading-snug">{a.title}</div>
                <p className="text-[11px] opacity-85 mt-1 leading-relaxed">{a.detail}</p>
              </div>
            </div>
            {a.action && <div className="pl-6">{a.action}</div>}
          </div>
        ))}
      </div>

      {/* Expandable Story Promo Copy Box */}
      {showPromoCopy && (
        <div className="rounded-xl bg-surface border border-sky-300/80 dark:border-sky-700/60 p-4 shadow-sm space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-foreground">
              Draft Copy Story Promo Home Service (Siap Posting)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPromo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#124734] text-white font-semibold cursor-pointer"
              >
                {copiedPromo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPromo ? "Tersalin!" : "Salin Teks"}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(storyPromoCopy)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold hover:bg-emerald-100"
              >
                <span>Kirim ke Grup Tim</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <pre className="whitespace-pre-wrap font-sans bg-surface-secondary/70 border border-border/60 rounded-lg p-3 text-[11px] text-foreground-secondary leading-relaxed">
            {storyPromoCopy}
          </pre>
        </div>
      )}
    </div>
  );
};

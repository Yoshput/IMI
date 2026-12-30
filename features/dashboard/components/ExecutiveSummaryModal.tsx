"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Printer,
  ChevronLeft,
  ChevronRight,
  Presentation,
  FileText,
} from "lucide-react";
import type {
  BranchMapStats,
  CycleSnapshot,
  PillarStat,
} from "@/lib/dashboard-snapshot";
import type { BranchWeatherEntry } from "@/app/api/weather/route";
import type { EvaluationCycle } from "@/lib/cadence-config";

interface MeetingDeckModalProps {
  open: boolean;
  onClose: () => void;
  cycle: EvaluationCycle;
  cycleSnapshot?: CycleSnapshot;
  branchStats: BranchMapStats[];
  weatherBranches: BranchWeatherEntry[];
  pillars: PillarStat[];
}

export const MeetingDeckModal: React.FC<MeetingDeckModalProps> = ({
  open,
  onClose,
  cycle,
  cycleSnapshot,
  branchStats,
  weatherBranches,
  pillars,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    const rainList = weatherBranches.filter((w) => w.primary.isRaining);
    const completePics = (cycleSnapshot?.picTracker || []).filter(
      (b) => b.isUpToDate,
    );
    const pendingPics = (cycleSnapshot?.picTracker || []).filter(
      (b) => !b.isUpToDate,
    );
    const topReels = cycleSnapshot?.topReels?.slice(0, 3) || [];
    const topPillar = pillars[0];

    return [
      {
        tag: "Slide 1 / 5 · Ringkasan Eksekutif",
        title: `Performa Konsolidasi 5 Cabang`,
        subtitle: cycle.label,
        stats: [
          {
            label: "Total Reels Terbit",
            value: `${cycleSnapshot?.totalReels ?? 0} / 14`,
            note: `${Math.round(((cycleSnapshot?.totalReels ?? 0) / 14) * 1000) / 10}% dari kuota minimal`,
          },
          {
            label: "Story Akun Pusat (Nuha)",
            value: `${cycleSnapshot?.storyDaily.length ? cycleSnapshot.totalStories : "N/A"} Story`,
            note: `Akun utama @iseeyou.glasses`,
          },
          {
            label: "DM Konsultasi Masuk",
            value: `${cycleSnapshot?.storyDaily.length ? cycleSnapshot.totalDm : "N/A"} DM`,
            note: "Prospek frame, lensa & antrian",
          },
        ],
      },
      {
        tag: "Slide 2 / 5 · Kepatuhan 6 PIC",
        title: "Audit Input Google Sheets Harian",
        subtitle:
          "Status ketertiban rekap harian 5 cabang (termasuk Lunar Tegal)",
        stats: [
          {
            label: "Sudah Up-to-date",
            value: `${completePics.length} PIC`,
            note: completePics.map((p) => p.pic).join(", ") || "Belum ada",
          },
          {
            label: "Perlu Follow-up",
            value: `${pendingPics.length} PIC`,
            note:
              pendingPics
                .map(
                  (p) =>
                    `${p.pic} (${p.latestDate ? p.daysBehind + " hari" : "belum ada laporan"})`,
                )
                .join(", ") || "Semua lengkap!",
          },
          {
            label: "Pending Evaluasi H+3",
            value: `${cycleSnapshot?.unevaluatedCount ?? 0} Video`,
            note: "Wajib dilengkapi views & likes",
          },
        ],
      },
      {
        tag: "Slide 3 / 5 · Top Konten & Pilar",
        title: "Reels Terbaik & Pilar Paling Efektif",
        subtitle: topPillar
          ? `Pilar terkuat: ${topPillar.pillar} (avg ${topPillar.avgViews.toLocaleString("id-ID")} views)`
          : "Evaluasi performa kreatif minggu ini",
        stats: topReels.length
          ? topReels.map((r, i) => ({
              label: `#${i + 1} ${r.pic} (${r.pillar})`,
              value: `${r.viewers.toLocaleString("id-ID")} views`,
              note: r.title,
            }))
          : [
              {
                label: "Data Reels",
                value: "-",
                note: "Belum ada reels dievaluasi pada siklus ini",
              },
            ],
      },
      {
        tag: "Slide 4 / 5 · Cuaca 5 Cabang & Traffic",
        title: "Cuaca terkini di luar periode laporan",
        subtitle:
          rainList.length > 0
            ? `Hujan terdeteksi di ${rainList.length}/5 cabang: ${rainList.map((r) => r.label).join(", ")}`
            : "Tidak ada laporan hujan dari sumber yang tersedia",
        stats: branchStats.slice(0, 3).map((b) => {
          const bw = weatherBranches.find(
            (w) => w.branchId === b.branchId,
          )?.primary;
          return {
            label: `${b.label} (${b.pic})`,
            value: bw
              ? `${bw.tempC.toFixed(0)}°C · ${bw.description}`
              : "Belum tersedia",
            note: `Reels ${b.reelsCount}/${b.targetQuota} · ${b.followers ? b.followers.toLocaleString("id-ID") : "N/A"} IG`,
          };
        }),
      },
      {
        tag: "Slide 5 / 5 · Action Plan Pekan Depan",
        title: "Prioritas Eksekusi Siklus Berikutnya",
        subtitle: `Target rapat evaluasi selanjutnya: ${cycle.meetingTarget || "Selasa"}`,
        stats: [
          {
            label: "Fokus Kejar Kuota",
            value:
              branchStats
                .filter((b) => b.reelsCount < b.targetQuota)
                .map((b) => b.label)
                .join(", ") || "Semua Tercapai",
            note: "Upload prime time 19.00 WIB",
          },
          {
            label: "Strategi Hari Hujan",
            value:
              rainList.length > 0
                ? "Aktifkan Home Service"
                : "Dorong Walk-In & AR",
            note: "Story promo cek mata di rumah",
          },
          {
            label: "Cutoff Laporan",
            value: "Senin 23:59 WIB",
            note: "Reminder otomatis pukul 18.30 WIB",
          },
        ],
      },
    ];
  }, [cycle, cycleSnapshot, branchStats, weatherBranches, pillars]);

  useEffect(() => {
    if (!open) return;
    setSlideIdx(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight")
        setSlideIdx((s) => Math.min(slides.length - 1, s + 1));
      if (e.key === "ArrowLeft") setSlideIdx((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, slides.length]);

  if (!open) return null;
  const slide = slides[slideIdx];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mode Presentasi Rapat Mingguan IMI"
      className="fixed inset-0 z-[99996] bg-gradient-to-br from-[#0A1F18] via-[#0F2F24] to-[#081914] text-white flex flex-col justify-between p-5 sm:p-10"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/imi-icon.png"
            alt="IMI"
            className="w-8 h-8 rounded-lg bg-white p-0.5 object-contain"
          />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-300 block">
              {slide.tag}
            </span>
            <span className="text-[11px] text-emerald-100/70">
              Optik I See You &amp; Lunar Eyewear · Executive Deck
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
          title="Tutup Mode Rapat (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="max-w-5xl mx-auto w-full space-y-6 my-auto py-6">
        <div className="space-y-2">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            {slide.title}
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/80 max-w-2xl">
            {slide.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {slide.stats.map((st) => (
            <div
              key={st.label}
              className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 sm:p-6"
            >
              <div className="text-xs font-semibold text-emerald-200">
                {st.label}
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight">
                {st.value}
              </div>
              <div className="text-xs text-emerald-100/80 mt-2 leading-relaxed line-clamp-2">
                {st.note}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlideIdx(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === slideIdx
                  ? "w-7 bg-emerald-400"
                  : "w-2 bg-white/25 hover:bg-white/40"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] text-emerald-100/60 mr-2">
            Panah ← / → · Esc keluar
          </span>
          <button
            type="button"
            onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
            disabled={slideIdx === 0}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setSlideIdx((s) => Math.min(slides.length - 1, s + 1))
            }
            disabled={slideIdx === slides.length - 1}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0A1F18] disabled:opacity-40 text-xs font-bold cursor-pointer"
          >
            <span>Berikutnya</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface ExecutiveSummaryModalProps {
  open: boolean;
  onClose: () => void;
  cycle: EvaluationCycle;
  cycleSnapshot?: CycleSnapshot;
  branchStats: BranchMapStats[];
  weatherBranches: BranchWeatherEntry[];
  onLogAction?: (action: string, detail: string) => void;
}

export const ExecutiveSummaryModal: React.FC<ExecutiveSummaryModalProps> = ({
  open,
  onClose,
  cycle,
  cycleSnapshot,
  branchStats,
  weatherBranches,
  onLogAction,
}) => {
  const [copied, setCopied] = useState(false);

  const summaryText = useMemo(() => {
    const rainList = weatherBranches
      .filter((w) => w.primary.isRaining)
      .map((w) => `${w.label} (${w.primary.description})`);
    const pendingList = (cycleSnapshot?.picTracker || [])
      .filter((p) => !p.isUpToDate)
      .map(
        (p) =>
          `${p.pic} (${p.sheetKey}, ${p.latestDate || "belum ada laporan"})`,
      );
    const topReel = cycleSnapshot?.topReels?.[0];
    const totalReels = cycleSnapshot?.totalReels ?? 0;
    const pct = ((totalReels / 14) * 100).toFixed(1);

    return `*RINGKASAN EKSEKUTIF IMI - OPTIK I SEE YOU & LUNAR*
Periode: ${cycle.shortLabel}

*1. Output Produksi Konten*
- Reels Terverifikasi: ${totalReels}/14 (${pct}% kuota)
- Story Akun Pusat (Nuha): ${cycleSnapshot?.storyDaily.length ? cycleSnapshot.totalStories : "N/A"} story
- DM Konsultasi Masuk: ${cycleSnapshot?.storyDaily.length ? cycleSnapshot.totalDm : "N/A"} DM
${topReel ? `- Reels teratas: "${topReel.title}" (${topReel.pic}, ${topReel.viewers.toLocaleString("id-ID")} views)` : ""}

*2. Kepatuhan Google Sheets PIC*
${pendingList.length > 0 ? `- Perlu update: ${pendingList.join("; ")}` : "- Seluruh PIC 5 cabang lengkap & up-to-date!"}

*3. Cuaca terkini (di luar periode laporan)*
- ${rainList.length > 0 ? `Hujan di: ${rainList.join(", ")} (rekomendasi dorong Story Promo Home Service)` : "Tidak ada laporan hujan dari sumber yang tersedia"}

Dashboard Live: https://radar.optikiseeyou.com/dashboard?branch=all`;
  }, [cycle, cycleSnapshot, weatherBranches]);

  if (!open) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(summaryText).catch(() => {});
    setCopied(true);
    onLogAction?.("Salin Ringkasan Direksi", cycle.shortLabel);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[99995] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-surface border border-border shadow-2xl p-5 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-brand">
              <FileText className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Ringkasan Kilat Direksi
              </span>
            </div>
            <h3 className="text-lg font-bold text-foreground mt-0.5">
              Laporan WhatsApp &amp; PDF ({cycle.shortLabel})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-foreground-muted hover:text-foreground hover:bg-surface-secondary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed bg-surface-secondary/70 border border-border/70 rounded-xl p-4 text-foreground max-h-80 overflow-y-auto">
          {summaryText}
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
          <button
            type="button"
            onClick={() => {
              onLogAction?.("Cetak Ringkasan PDF", cycle.shortLabel);
              window.print();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-secondary border border-border text-xs font-semibold text-foreground hover:bg-white cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / PDF</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? "Tersalin!" : "Salin Pesan WA"}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(summaryText)}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => onLogAction?.("Buka WA Direksi", cycle.shortLabel)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
            >
              <span>Kirim WA</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

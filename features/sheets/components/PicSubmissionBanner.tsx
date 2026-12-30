"use client";

import React, { useState, useMemo } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  X,
} from "lucide-react";
import Link from "next/link";
import { PicDetailModal, PicTrackerItem } from "./PicDetailModal";
import { useBranch } from "@/context/BranchContext";

interface PicStatus extends PicTrackerItem {}

interface PicSubmissionBannerProps {
  picTracker?: PicStatus[];
  lastSync?: string;
  cycle:number;
  onRefresh:()=>Promise<void>;
  onLogAction?: (action: string, detail: string) => void;
}

export const PicSubmissionBanner: React.FC<PicSubmissionBannerProps> = ({
  picTracker = [],
  lastSync = "",
  onRefresh,cycle,
  onLogAction,
}) => {
  const { selectedBranchId, selectedBranchMeta, matchesCurrentBranch } = useBranch();
  const currentTracker=picTracker, currentSyncTime=lastSync;
  const [sheetsData, setSheetsData] = useState<any>(null);
  const [selectedPic, setSelectedPic] = useState<PicStatus | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // #2 Auto-Reminder WA Pending state
  const [showWaPanel, setShowWaPanel] = useState(false);
  const [selectedReminderKeys, setSelectedReminderKeys] = useState<string[]>([]);
  const [copiedWa, setCopiedWa] = useState(false);

  React.useEffect(() => {
    if(!selectedPic||sheetsData)return;
    const controller=new AbortController();
    fetch("/api/sync-sheets?view=pic&cycle="+cycle,{signal:controller.signal})
      .then(r=>r.json()).then(res=>{if(res.success)setSheetsData(res.data);})
      .catch(()=>{if(!controller.signal.aborted)setSyncMessage("Detail belum tersedia.")});
    return ()=>controller.abort();
  },[cycle,selectedPic,sheetsData]);

  const visibleTracker = useMemo(() => {
    if (selectedBranchId === "all") return currentTracker;
    return currentTracker.filter((p) => matchesCurrentBranch(p.branch));
  }, [currentTracker, selectedBranchId, matchesCurrentBranch]);

  const pendingPics = useMemo(
    () => visibleTracker.filter((p) => !p.isUpToDate),
    [visibleTracker]
  );
  const completedCount = visibleTracker.length - pendingPics.length;

  React.useEffect(() => {
    setSelectedReminderKeys(pendingPics.map((p) => p.sheetKey));
  }, [pendingPics]);

  const waReminderText = useMemo(() => {
    const chosen = pendingPics.filter((p) => selectedReminderKeys.includes(p.sheetKey));
    const lines = chosen
      .map((p) => {
        const lastDate = p.latestDate || p.lastSheetDate || "";
        const info = lastDate
          ? `terakhir ${lastDate}${p.daysBehind ? ` · tertunda ${p.daysBehind} hari` : ""}`
          : "belum ada data";
        return `- ${p.pic} (${p.branch.replace(" (Second Brand)", "")}, tab "${p.sheetKey}", ${info})`;
      })
      .join("\n");
    return `Halo Tim PIC Optik I See You & Lunar Eyewear,\n\nMengingatkan untuk segera memperbarui laporan harian Google Sheets untuk Siklus ${cycle}:\n${lines || "- Seluruh PIC sudah lengkap!"}\n\nLink Rekap: https://radar.optikiseeyou.com/spreadsheet\nTerima kasih atas kerja samanya!`;
  }, [pendingPics, selectedReminderKeys, cycle]);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      await onRefresh();
      setSheetsData(null);
      setSyncMessage("Rekap diperbarui.");
      onLogAction?.("Sinkron Google Sheets","Rekap diperbarui");
    } catch (err: any) {
      setSyncMessage(`Error: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyWa = () => {
    navigator.clipboard?.writeText(waReminderText).catch(() => {});
    setCopiedWa(true);
    onLogAction?.(
      "Reminder WA PIC Pending",
      `Menyalin reminder untuk ${selectedReminderKeys.length} PIC`
    );
    setTimeout(() => setCopiedWa(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-3.5 border-b border-border/60">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              pendingPics.length > 0
                ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
            }`}
          >
            {pendingPics.length > 0 ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-foreground">
                Siklus {cycle} · Laporan {selectedBranchId === "all" ? "6 PIC Cabang" : `PIC ${selectedBranchMeta.city}`}
              </h3>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border whitespace-nowrap ${
                  pendingPics.length > 0
                    ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                    : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                }`}
              >
                {completedCount}/{visibleTracker.length} Up-to-date
              </span>
            </div>
            <p className="text-xs text-foreground-secondary mt-0.5">
              {pendingPics.length > 0 ? (
                <span>
                  Ada <strong className="text-amber-700 dark:text-amber-300 font-semibold">{pendingPics.length} PIC</strong> yang belum
                  memperbarui laporan Google Sheet sampai tanggal terbaru.
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                  {selectedBranchId === "all"
                    ? "Laporan PIC tersedia hingga satu hari sebelum batas evaluasi."
                    : `Seluruh PIC cabang ${selectedBranchMeta.city} telah tuntas mengisi laporan!`}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Sync, Auto-Reminder WA & Link */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {pendingPics.length > 0 && (
            <button
              type="button"
              onClick={() => setShowWaPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
              title="Susun & kirim reminder WhatsApp 1-klik untuk PIC yang masih pending"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Reminder WA ({pendingPics.length})</span>
            </button>
          )}

          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#124734] hover:bg-[#0E3829] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            title="Tarik data live terbaru dari Google Sheets"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-white ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan Sheet"}</span>
          </button>

          <Link
            href="/spreadsheet"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-secondary/70 border border-border text-foreground font-semibold text-xs hover:bg-surface-secondary hover:text-brand transition-all active:scale-95 whitespace-nowrap"
          >
            <span>Rekap Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Expandable #2 Auto-Reminder WhatsApp 1-Klik Panel */}
      {showWaPanel && pendingPics.length > 0 && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Pilih PIC Pending untuk Reminder WhatsApp
            </span>
            <button
              type="button"
              onClick={() => setShowWaPanel(false)}
              className="p-1 rounded-full hover:bg-amber-200/50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pendingPics.map((p) => {
              const checked = selectedReminderKeys.includes(p.sheetKey);
              return (
                <button
                  key={p.sheetKey}
                  type="button"
                  onClick={() =>
                    setSelectedReminderKeys((prev) =>
                      prev.includes(p.sheetKey)
                        ? prev.filter((k) => k !== p.sheetKey)
                        : [...prev, p.sheetKey]
                    )
                  }
                  className={`px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                    checked
                      ? "bg-amber-500 text-white border-amber-600"
                      : "bg-white dark:bg-surface text-foreground-secondary border-border"
                  }`}
                >
                  {checked ? "✓ " : "+ "}
                  {p.pic} ({(p.latestDate || p.lastSheetDate || "").slice(5) || "—"})
                </button>
              );
            })}
          </div>
          <pre className="whitespace-pre-wrap font-sans bg-surface border border-border/70 rounded-xl p-3 text-[11px] text-foreground-secondary max-h-32 overflow-y-auto">
            {waReminderText}
          </pre>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyWa}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#124734] text-white font-semibold cursor-pointer"
            >
              {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedWa ? "Tersalin!" : "Salin Pesan"}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(waReminderText)}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => onLogAction?.("Kirim WA Reminder PIC", `${selectedReminderKeys.length} PIC pending`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold hover:bg-emerald-100"
            >
              <span>Buka WhatsApp</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {syncMessage && (
        <div className="p-2.5 rounded-xl bg-brand-light text-brand text-xs font-medium border border-brand/20">
          {syncMessage}
        </div>
      )}

      {/* PIC Status Pills Bar Header info */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-foreground-muted flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brand" />
          <span>Klik kartu PIC untuk audit data lengkap, riwayat konten, dan chat WhatsApp</span>
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground-muted hidden sm:inline">
          {currentSyncTime ? `Sync: ${currentSyncTime.slice(0, 10)}` : "Live Drill-down"}
        </span>
      </div>

      {/* PIC Status Cards */}
      <div
        className={`grid gap-2.5 ${
          visibleTracker.length === 1
            ? "grid-cols-1 max-w-xs"
            : visibleTracker.length === 2
            ? "grid-cols-2 max-w-md"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
        }`}
      >
        {visibleTracker.map((p) => (
          <button
            key={p.sheetKey}
            type="button"
            onClick={() => setSelectedPic(p)}
            className={`group relative overflow-hidden p-3 rounded-xl border text-xs flex flex-col justify-between text-left transition-all cursor-pointer hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 ${
              p.isUpToDate
                ? "bg-surface border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-400 text-foreground"
                : "bg-surface border-amber-200/90 dark:border-amber-800/50 hover:border-amber-400 text-foreground"
            }`}
          >
            <span
              className={`absolute top-0 left-0 right-0 h-[2.5px] ${
                p.isUpToDate ? "bg-emerald-500" : "bg-amber-400 dark:bg-amber-500"
              }`}
            />
            <div className="flex items-start justify-between gap-1.5 w-full pt-0.5">
              <span className="font-bold text-xs truncate text-foreground group-hover:text-brand transition-colors">
                {p.pic}
              </span>
              <span
                className={`w-2 h-2 rounded-full mt-1 shrink-0 ${
                  p.isUpToDate ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </div>
            <span className="text-[11px] text-foreground-muted block mt-0.5 truncate w-full">
              {p.branch.replace(" (Second Brand)", "")}
            </span>
            <div className="pt-2 mt-2 border-t border-border/60 flex items-center justify-between text-[10px] w-full gap-1">
              <span
                className="text-foreground-muted font-medium tabular-nums"
                title={
                  !p.latestDate && p.lastSheetDate
                    ? `Belum mengisi Siklus ${cycle}; data terakhir di Sheet: ${p.lastSheetDate}`
                    : p.latestDate
                      ? `Laporan terakhir: ${p.latestDate}`
                      : "Belum ada laporan tercatat"
                }
              >
                {(p.latestDate || p.lastSheetDate || "").slice(5) || "—"}
              </span>
              <span
                className={`font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                  p.isUpToDate
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                }`}
              >
                {p.isUpToDate
                  ? "Lengkap"
                  : p.daysBehind && p.daysBehind > 0
                    ? `Pending · ${p.daysBehind}h`
                    : "Pending"}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Drill-down Modal for Selected PIC */}
      {selectedPic && (
        <PicDetailModal
          pic={selectedPic}
          nuhaStory={sheetsData?.nuhaStory || []}
          branchReels={sheetsData?.branchReels?.[selectedPic.sheetKey] || []}
          onClose={() => setSelectedPic(null)}
        />
      )}
    </div>
  );
};

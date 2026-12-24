"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, Clock, Users, ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import realSheetsData from "@/lib/real-sheets-data.json";
import { PicDetailModal, PicTrackerItem } from "./PicDetailModal";
import { useBranch } from "@/context/BranchContext";

interface PicStatus extends PicTrackerItem {}

interface PicSubmissionBannerProps {
  picTracker?: PicStatus[];
  lastSync?: string;
  onRefresh?: () => void;
}

export const PicSubmissionBanner: React.FC<PicSubmissionBannerProps> = ({
  picTracker = realSheetsData.picTracker as PicStatus[],
  lastSync = realSheetsData.syncTimestamp,
  onRefresh,
}) => {
  const { selectedBranchId, selectedBranchMeta, matchesCurrentBranch } = useBranch();
  const [currentTracker, setCurrentTracker] = useState<PicStatus[]>(picTracker);
  const [currentSyncTime, setCurrentSyncTime] = useState<string>(lastSync);
  const [sheetsData, setSheetsData] = useState<any>(realSheetsData);
  const [selectedPic, setSelectedPic] = useState<PicStatus | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    fetch("/api/sync-sheets")
      .then((res) => res.json())
      .then((res) => {
        if (isMounted && res.success && res.data) {
          setSheetsData(res.data);
          if (res.data.picTracker) setCurrentTracker(res.data.picTracker);
          if (res.data.syncTimestamp) setCurrentSyncTime(res.data.syncTimestamp);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const visibleTracker = React.useMemo(() => {
    if (selectedBranchId === "all") return currentTracker;
    return currentTracker.filter((p) => matchesCurrentBranch(p.branch));
  }, [currentTracker, selectedBranchId, matchesCurrentBranch]);

  const pendingPics = visibleTracker.filter((p) => !p.isUpToDate);
  const completedCount = visibleTracker.length - pendingPics.length;

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync-sheets", { method: "POST" });
      const data = await res.json();
      if (data.success && data.data) {
        setSyncMessage("Spreadsheet berhasil disinkronkan langsung dari Google Sheets!");
        if (data.data.picTracker) setCurrentTracker(data.data.picTracker);
        if (data.data.syncTimestamp) setCurrentSyncTime(data.data.syncTimestamp);
        if (onRefresh) onRefresh();
        setTimeout(() => setSyncMessage(null), 3000);
      } else {
        setSyncMessage(`Gagal sinkron: ${data.error}`);
      }
    } catch (err: any) {
      setSyncMessage(`Error: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-[0_2px_12px_-4px_rgba(18,71,52,0.06)] mb-8 space-y-4">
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
                Status Laporan {selectedBranchId === "all" ? "6 PIC Cabang" : `PIC ${selectedBranchMeta.city}`}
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
                    ? "Seluruh 6 PIC cabang telah tuntas mengisi laporan konten & story terbaru!"
                    : `Seluruh PIC cabang ${selectedBranchMeta.city} telah tuntas mengisi laporan!`
                  }
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Sync Button & Link */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
          Live Drill-down
        </span>
      </div>

      {/* PIC Status Cards — refined light & dark mode contrast */}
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
            {/* Top accent bar */}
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
              <span className="text-foreground-muted font-medium tabular-nums">
                {p.latestDate.slice(5)}
              </span>
              <span
                className={`font-bold px-1.5 py-0.5 rounded-md ${
                  p.isUpToDate
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                }`}
              >
                {p.isUpToDate ? "Lengkap" : "Pending"}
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

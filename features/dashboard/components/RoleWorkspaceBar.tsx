"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Presentation,
  FileText,
  History,
  UserCheck,
  X,
} from "lucide-react";
import type { EvaluationCycle } from "@/lib/cadence-config";

export type WorkspaceRoleKey = "direksi" | "pic" | "kreator" | "auditor";

export interface AuditLogEntry {
  id: string;
  time: string;
  role: string;
  action: string;
  detail: string;
}

interface RoleWorkspaceBarProps {
  selectableCycles: EvaluationCycle[];
  selectedCycleNumber: number;
  onSelectCycle: (num: number) => void;
  availableDataCycles: number[];
  activeRole: WorkspaceRoleKey;
  onChangeRole: (role: WorkspaceRoleKey) => void;
  onOpenMeetingDeck: () => void;
  onOpenSummary: () => void;
  auditLogs: AuditLogEntry[];
}

const ROLE_LABELS: Record<WorkspaceRoleKey, { short: string; focus: string }> =
  {
    direksi: {
      short: "Direksi",
      focus: "Fokus: Konsolidasi 5 cabang, cuaca vs traffic & laporan cepat.",
    },
    pic: {
      short: "PIC Cabang",
      focus:
        "Fokus: Sisa kuota Reels cabang, status Sheets harian & evaluasi H+3.",
    },
    kreator: {
      short: "Kreator",
      focus:
        "Fokus: Top viral Reels, performa pilar & draft konten hari hujan.",
    },
    auditor: {
      short: "Auditor",
      focus:
        "Fokus: Audit kepatuhan tanggal PIC, provenance data & log aktivitas.",
    },
  };

export const RoleWorkspaceBar: React.FC<RoleWorkspaceBarProps> = ({
  selectableCycles,
  selectedCycleNumber,
  onSelectCycle,
  availableDataCycles,
  activeRole,
  onChangeRole,
  onOpenMeetingDeck,
  onOpenSummary,
  auditLogs,
}) => {
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);

  useEffect(() => {
    if (!showAuditDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAuditDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAuditDrawer]);

  const hasArchiveData = availableDataCycles.includes(selectedCycleNumber);

  return (
    <>
      <div className="rounded-2xl bg-surface border border-border px-4 py-3 shadow-[0_2px_10px_-4px_rgba(18,71,52,0.05)] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Left: Role Switcher + Contextual Focus Line */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-foreground-muted uppercase tracking-wider shrink-0">
            <UserCheck className="w-3.5 h-3.5 text-brand" />
            Peran:
          </span>
          <div className="inline-flex flex-wrap items-center gap-1 bg-surface-secondary p-0.5 rounded-xl border border-border">
            {(Object.keys(ROLE_LABELS) as WorkspaceRoleKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onChangeRole(key)}
                aria-pressed={activeRole === key}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeRole === key
                    ? "bg-[#124734] text-white shadow-2xs"
                    : "text-foreground-secondary hover:text-foreground"
                }`}
              >
                {ROLE_LABELS[key].short}
              </button>
            ))}
          </div>
          <span className="hidden 2xl:inline text-[11px] text-foreground-muted truncate">
            {ROLE_LABELS[activeRole].focus}
          </span>
        </div>

        {/* Right: Auto-Cycle Picker + Meeting Deck + WA Summary + Audit Log */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex max-w-full items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-secondary border border-border">
            <Calendar className="w-3.5 h-3.5 text-brand shrink-0" />
            <select
              value={selectedCycleNumber}
              onChange={(e) => onSelectCycle(Number(e.target.value))}
              className="min-w-0 bg-transparent text-xs font-bold text-foreground focus:outline-none cursor-pointer"
              aria-label="Pilih Siklus Evaluasi"
            >
              {selectableCycles.map((c) => (
                <option
                  key={c.id}
                  value={c.cycleNumber}
                  className="text-black bg-white"
                >
                  {c.shortLabel}
                  {availableDataCycles.includes(c.cycleNumber)
                    ? " · Data Siap"
                    : " · Auto"}
                </option>
              ))}
            </select>
          </div>
          {!hasArchiveData && (
            <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
              Siklus terjadwal (sync belum ada)
            </span>
          )}

          <button
            type="button"
            disabled={!hasArchiveData}
            onClick={onOpenMeetingDeck}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Mode Rapat</span>
          </button>

          <button
            type="button"
            disabled={!hasArchiveData}
            onClick={onOpenSummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>WA Direksi</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAuditDrawer(true)}
            className="inline-flex max-w-full items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-secondary border border-border text-xs font-semibold text-foreground-secondary hover:text-foreground cursor-pointer whitespace-nowrap"
            title="Lihat Log Aktivitas & Audit Trail"
          >
            <History className="w-3.5 h-3.5" />
            <span className="tabular-nums">{auditLogs.length}</span>
          </button>
        </div>
      </div>

      {/* Audit Trail Slide-over Drawer */}
      {showAuditDrawer && (
        <div
          className="fixed inset-0 z-[99995] bg-black/45 backdrop-blur-xs flex justify-end"
          onClick={() => setShowAuditDrawer(false)}
        >
          <div
            className="w-full max-w-sm bg-surface border-l border-border h-full p-5 flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <History className="w-4 h-4 text-brand" />
                  Audit Trail Aktivitas Workspace
                </h3>
                <p className="text-[11px] text-foreground-muted mt-0.5">
                  Catatan aksi sesi lokal untuk peran aktif (
                  {ROLE_LABELS[activeRole].short})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditDrawer(false)}
                className="p-1.5 rounded-full hover:bg-surface-secondary text-foreground-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {auditLogs.length > 0 ? (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-surface-secondary/70 border border-border/60 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-foreground-muted">
                      <span className="font-bold text-brand uppercase">
                        {log.role}
                      </span>
                      <span className="tabular-nums">{log.time}</span>
                    </div>
                    <div className="font-semibold text-foreground">
                      {log.action}
                    </div>
                    <div className="text-[11px] text-foreground-secondary">
                      {log.detail}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-xs text-foreground-muted py-10">
                  Belum ada aktivitas tercatat di sesi ini.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

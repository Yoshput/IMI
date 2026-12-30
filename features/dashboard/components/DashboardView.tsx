"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { PerformanceHeader } from "./PerformanceHeader";
import { KpiMetricGroup } from "./KpiMetricGroup";
import {
  RoleWorkspaceBar,
  WorkspaceRoleKey,
  AuditLogEntry,
} from "./RoleWorkspaceBar";
import { SmartAnomalyAlerts } from "./SmartAnomalyAlerts";
import type { DailyTraffic } from "@/lib/dashboard-traffic";
import { PicSubmissionBanner } from "@/features/sheets/components/PicSubmissionBanner";

import { useBranch } from "@/context/BranchContext";
import {
  computeCycleByNumber,
  getSelectableCycles,
} from "@/lib/cadence-config";
import type { DashboardServerSnapshot } from "@/lib/dashboard-snapshot";
import type { BranchWeatherEntry } from "@/app/api/weather/route";

// #9 Bundle Lazy-Load Optimization for heavy interactive & below-the-fold widgets
const WidgetSkeleton = ({ height = "h-64" }: { height?: string }) => (
  <div
    className={`${height} w-full rounded-2xl skeleton border border-border/60 mb-6`}
  />
);

const BranchMap3D = dynamic(
  () => import("./BranchMap3D").then((m) => m.BranchMap3D),
  {
    ssr: false,
    loading: () => <WidgetSkeleton height="h-[420px]" />,
  },
);

const WeatherTrafficCorrelation = dynamic(
  () =>
    import("./WeatherTrafficCorrelation").then(
      (m) => m.WeatherTrafficCorrelation,
    ),
  { ssr: false, loading: () => <WidgetSkeleton height="h-72" /> },
);

const ContentPillarLeaderboard = dynamic(
  () =>
    import("./ContentPillarLeaderboard").then(
      (m) => m.ContentPillarLeaderboard,
    ),
  { ssr: false, loading: () => <WidgetSkeleton height="h-72" /> },
);

const WebPhotoboothAndQueueResume = dynamic(
  () =>
    import("./WebPhotoboothAndQueueResume").then(
      (m) => m.WebPhotoboothAndQueueResume,
    ),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> },
);

const BranchResumeCard = dynamic(
  () => import("./BranchResumeCard").then((m) => m.BranchResumeCard),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> },
);

const GscClickReport = dynamic(
  () =>
    import("@/features/analytics/components/GscClickReport").then(
      (m) => m.GscClickReport,
    ),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> },
);

const BranchLocationsShowcase = dynamic(
  () =>
    import("./BranchLocationsShowcase").then((m) => m.BranchLocationsShowcase),
  { ssr: false, loading: () => <WidgetSkeleton height="h-64" /> },
);

const MeetingDeckModal = dynamic(
  () => import("./ExecutiveSummaryModal").then((m) => m.MeetingDeckModal),
  { ssr: false },
);

const ExecutiveSummaryModal = dynamic(
  () => import("./ExecutiveSummaryModal").then((m) => m.ExecutiveSummaryModal),
  { ssr: false },
);

function mapSavedRole(raw: string | null): WorkspaceRoleKey {
  const s = (raw || "").toLowerCase();
  if (s.includes("pic")) return "pic";
  if (s.includes("kreator") || s.includes("konten")) return "kreator";
  if (s.includes("auditor") || s.includes("keuangan")) return "auditor";
  return "direksi";
}

interface DashboardViewProps {
  snapshot: DashboardServerSnapshot;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  snapshot: initial,
}) => {
  const [snapshot, setSnapshot] = useState(initial);
  const [syncStatus, setStatus] = useState("Memuat pembaruan Sheets...");
  const [choice, choose] = useState<number | null>(null);
  const selectedCycleNumber = choice ?? snapshot.latest;
  const [traffic, setTraffic] = useState<{
    cycle: number;
    daily: DailyTraffic[];
  }>();
  const [reload, refresh] = useState(0);
  const daily = traffic?.cycle === selectedCycleNumber ? traffic.daily : [];
  const hasCycle = Boolean(snapshot.cycles[selectedCycleNumber]);
  const [settled, setSettled] = useState(false);
  const sync = useCallback(async (manual = false, signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/sync-sheets?view=dashboard", {
        method: manual ? "POST" : "GET",
        signal,
      });
      const { data, source, success } = await response.json();
      if (!success || !data?.availableDataCycles?.length) throw new Error();
      setSnapshot(data);
      setStatus(
        source === "stale_fallback"
          ? "Sinkronisasi gagal. Menampilkan arsip."
          : source === "cache"
            ? "Cache Sheets"
            : "Google Sheets",
      );
    } catch {
      if (!signal?.aborted)
        setStatus("Pembaruan gagal. Menampilkan snapshot terakhir.");
      if (manual) throw new Error("Sinkronisasi gagal");
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void sync(false, controller.signal).finally(() => {
      if (!controller.signal.aborted) setSettled(true);
    });
    return () => controller.abort();
  }, [sync]);
  useEffect(() => {
    const controller = new AbortController();
    if (!settled || !hasCycle) return;
    fetch("/api/track-event?cycle=" + selectedCycleNumber, {
      signal: controller.signal,
      cache: reload ? "reload" : "default",
    })
      .then((r) => r.json())
      .then((r) => {
        if (!controller.signal.aborted)
          setTraffic({ cycle: selectedCycleNumber, daily: r.daily || [] });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setTraffic({ cycle: selectedCycleNumber, daily: [] });
      });
    return () => controller.abort();
  }, [selectedCycleNumber, reload, settled, hasCycle]);
  const { selectedBranchId } = useBranch();

  // Shared live 5-branch weather state populated once by PerformanceHeader (zero duplicate fetches!)
  const [weatherBranches, setWeatherBranches] = useState<BranchWeatherEntry[]>(
    [],
  );

  // #5 Auto-Cycle Calendar state
  const selectableCycles = useMemo(() => getSelectableCycles(14), []);

  // #4 Fullscreen Meeting Deck & #7 WA Direksi Summary modals
  const [meetingDeckOpen, setMeetingDeckOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // #10 Role-Based View & Local Audit Trail
  const [activeRole, setActiveRole] = useState<WorkspaceRoleKey>("direksi");
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const logAction = useCallback(
    (action: string, detail: string) => {
      const now = new Date();
      const time = now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const entry: AuditLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time,
        role: activeRole,
        action,
        detail,
      };
      setAuditLogs((prev) => {
        const next = [entry, ...prev].slice(0, 30);
        try {
          localStorage.setItem("isy_audit_log", JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [activeRole],
  );

  // Hydrate saved role & audit log from localStorage
  useEffect(() => {
    try {
      const savedRole = localStorage.getItem("isy_workspace_role");
      if (savedRole) setActiveRole(mapSavedRole(savedRole));
      const savedLogs = localStorage.getItem("isy_audit_log");
      if (savedLogs) {
        const parsed = JSON.parse(savedLogs);
        if (Array.isArray(parsed)) setAuditLogs(parsed.slice(0, 30));
      }
    } catch {}
  }, []);

  const handleWeatherLoaded = useCallback((branches: BranchWeatherEntry[]) => {
    setWeatherBranches(branches);
  }, []);

  const activeCycle = useMemo(
    () => computeCycleByNumber(selectedCycleNumber),
    [selectedCycleNumber],
  );
  const activeSnap = snapshot.cycles[selectedCycleNumber];
  const stats = activeSnap?.branchMapStats ?? [];
  const branch = stats.find((b) => b.branchId === selectedBranchId);
  const quota = branch?.targetQuota ?? 14;
  const count = branch?.reelsCount ?? activeSnap?.totalReels;
  const widgets = activeSnap
    ? {
        kpi: (
          <KpiMetricGroup
            cycle={activeSnap}
            previous={snapshot.cycles[selectedCycleNumber - 1]}
            id={selectedBranchId}
          />
        ),
        alerts: (
          <SmartAnomalyAlerts
            key={selectedCycleNumber}
            weatherBranches={weatherBranches}
            branchStats={stats}
            unevaluatedReelsCount={activeSnap.unevaluatedCount}
            onLogAction={logAction}
          />
        ),
        pic: (
          <PicSubmissionBanner
            key={selectedCycleNumber}
            cycle={selectedCycleNumber}
            picTracker={activeSnap.picTracker}
            lastSync={snapshot.syncTimestamp}
            onRefresh={() => sync(true)}
            onLogAction={logAction}
          />
        ),
        map: (
          <div id="peta-3d-cabang" className="scroll-mt-20">
            <BranchMap3D
              cycleNumber={selectedCycleNumber}
              branchStats={stats}
              weatherBranches={weatherBranches}
              onLogAction={logAction}
            />
          </div>
        ),
        insights: (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <ContentPillarLeaderboard
              key={selectedCycleNumber}
              cycles={snapshot.cycles}
              combinedPillars={activeSnap.combinedPillars}
              activeCycleNumber={selectedCycleNumber}
            />
            <WeatherTrafficCorrelation
              weatherBranches={weatherBranches}
              storyDaily={activeSnap.storyDaily}
              daily={daily}
              cycle={selectedCycleNumber}
            />
          </div>
        ),
        branches: <BranchResumeCard cycle={activeSnap} daily={daily} />,
        traffic: (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <WebPhotoboothAndQueueResume
              key={selectedCycleNumber}
              cycle={selectedCycleNumber}
              daily={daily}
              refresh={() => refresh((v) => v + 1)}
            />
            {settled && <GscClickReport cycle={selectedCycleNumber} />}
          </div>
        ),
      }
    : null;
  const order: Record<WorkspaceRoleKey, (keyof NonNullable<typeof widgets>)[]> =
    {
      direksi: [
        "kpi",
        "pic",
        "map",
        "alerts",
        "branches",
        "insights",
        "traffic",
      ],
      pic: ["pic", "branches", "alerts", "kpi", "map", "insights", "traffic"],
      kreator: [
        "insights",
        "alerts",
        "kpi",
        "pic",
        "branches",
        "map",
        "traffic",
      ],
      auditor: [
        "pic",
        "alerts",
        "branches",
        "traffic",
        "kpi",
        "insights",
        "map",
      ],
    };
  return (
    <div className="imi-dashboard flex flex-col gap-5 sm:gap-6 min-w-0">
      <PerformanceHeader
        cycleNumber={selectedCycleNumber}
        periodLabel={activeCycle.shortLabel}
        publishTargetAchieved={count != null && count >= quota}
        totalPostsPublished={count}
        targetQuotaTotal={quota}
        branchTitle={branch?.label}
        branchKey={selectedBranchId}
        onWeatherLoaded={handleWeatherLoaded}
      />
      <div>
        <RoleWorkspaceBar
          selectableCycles={selectableCycles}
          selectedCycleNumber={selectedCycleNumber}
          onSelectCycle={(num) => {
            choose(num);
            logAction("Ganti Siklus", `Berpindah ke Siklus ${num}`);
          }}
          availableDataCycles={snapshot.availableDataCycles}
          activeRole={activeRole}
          onChangeRole={(role) => {
            setActiveRole(role);
            try {
              localStorage.setItem("isy_workspace_role", role);
            } catch {}
            logAction("Ganti Peran", `Tampilan dialihkan ke mode ${role}`);
          }}
          onOpenMeetingDeck={() => {
            setMeetingDeckOpen(true);
            logAction("Buka Mode Rapat", activeCycle.shortLabel);
          }}
          onOpenSummary={() => {
            setSummaryOpen(true);
            logAction("Buka Ringkasan WA", activeCycle.shortLabel);
          }}
          auditLogs={auditLogs}
        />

        <p
          role="status"
          className="mt-2 px-1 text-xs text-foreground-secondary"
        >
          {activeSnap?.cutoff && activeSnap.cutoff < activeSnap.endDate
            ? "Siklus berjalan · "
            : ""}
          {syncStatus} · {snapshot.syncTimestamp.slice(0, 10)} ·{" "}
          {activeCycle.startDate} - {activeCycle.endDate}
        </p>
        {activeSnap &&
          activeSnap.cutoff < activeSnap.endDate &&
          activeSnap.storyDaily.length === 0 &&
          snapshot.cycles[selectedCycleNumber - 1] && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
              <span>
                <strong>Siklus {selectedCycleNumber} baru berjalan</strong> ({activeCycle.startDate} s/d {activeSnap.cutoff}). Sebagian laporan PIC &amp; Story/DM belum diinput di Google Sheets.
              </span>
              <button
                type="button"
                onClick={() => {
                  choose(selectedCycleNumber - 1);
                  logAction(
                    "Ganti Siklus",
                    `Beralih ke Siklus ${selectedCycleNumber - 1} (data lengkap)`,
                  );
                }}
                className="shrink-0 rounded-lg bg-[#124734] px-3 py-1 font-semibold text-white hover:bg-[#0E3829] cursor-pointer"
              >
                Lihat Siklus {selectedCycleNumber - 1} (Lengkap)
              </button>
            </div>
          )}
      </div>
      {widgets ? (
        order[activeRole].map((key) => (
          <React.Fragment key={key}>{widgets[key]}</React.Fragment>
        ))
      ) : (
        <section
          id="peta-3d-cabang"
          className="p-6 rounded-container border border-border bg-surface"
        >
          <h2 className="font-semibold">
            Belum ada laporan untuk Siklus {selectedCycleNumber}
          </h2>
          <button
            className="underline mt-2 text-sm"
            onClick={() => choose(snapshot.latest)}
          >
            Lihat siklus terakhir dengan data
          </button>
        </section>
      )}
      <BranchLocationsShowcase />
      {activeSnap && meetingDeckOpen && (
        <MeetingDeckModal
          open
          onClose={() => setMeetingDeckOpen(false)}
          cycle={activeCycle}
          cycleSnapshot={activeSnap}
          branchStats={stats}
          weatherBranches={weatherBranches}
          pillars={activeSnap.pillars}
        />
      )}
      {activeSnap && summaryOpen && (
        <ExecutiveSummaryModal
          open
          onClose={() => setSummaryOpen(false)}
          cycle={activeCycle}
          cycleSnapshot={activeSnap}
          branchStats={stats}
          weatherBranches={weatherBranches}
          onLogAction={logAction}
        />
      )}
    </div>
  );
};

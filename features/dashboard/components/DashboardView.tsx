"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { PerformanceHeader } from "./PerformanceHeader";
import { KpiMetricGroup } from "./KpiMetricGroup";
import { RoleWorkspaceBar, WorkspaceRoleKey, AuditLogEntry } from "./RoleWorkspaceBar";
import { SmartAnomalyAlerts } from "./SmartAnomalyAlerts";
import { StateRenderer } from "@/components/shared/StateRenderer";
import { PicSubmissionBanner } from "@/features/sheets/components/PicSubmissionBanner";
import { DevStateSwitcher } from "@/components/shared/DevStateSwitcher";
import { useBranch } from "@/context/BranchContext";
import {
  computeCycleByNumber,
  getSelectableCycles,
} from "@/lib/cadence-config";
import type { DashboardServerSnapshot } from "@/lib/dashboard-snapshot";
import type { BranchWeatherEntry } from "@/app/api/weather/route";

// #9 Bundle Lazy-Load Optimization for heavy interactive & below-the-fold widgets
const WidgetSkeleton = ({ height = "h-64" }: { height?: string }) => (
  <div className={`${height} w-full rounded-2xl skeleton border border-border/60 mb-6`} />
);

const BranchMap3D = dynamic(() => import("./BranchMap3D").then((m) => m.BranchMap3D), {
  ssr: false,
  loading: () => <WidgetSkeleton height="h-[420px]" />,
});

const WeatherTrafficCorrelation = dynamic(
  () => import("./WeatherTrafficCorrelation").then((m) => m.WeatherTrafficCorrelation),
  { ssr: false, loading: () => <WidgetSkeleton height="h-72" /> }
);

const ContentPillarLeaderboard = dynamic(
  () => import("./ContentPillarLeaderboard").then((m) => m.ContentPillarLeaderboard),
  { ssr: false, loading: () => <WidgetSkeleton height="h-72" /> }
);

const WebPhotoboothAndQueueResume = dynamic(
  () => import("./WebPhotoboothAndQueueResume").then((m) => m.WebPhotoboothAndQueueResume),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> }
);

const BranchResumeCard = dynamic(
  () => import("./BranchResumeCard").then((m) => m.BranchResumeCard),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> }
);

const AntrianTrackingCard = dynamic(
  () => import("./AntrianTrackingCard").then((m) => m.AntrianTrackingCard),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> }
);

const GscClickReport = dynamic(
  () => import("@/features/analytics/components/GscClickReport").then((m) => m.GscClickReport),
  { ssr: false, loading: () => <WidgetSkeleton height="h-56" /> }
);

const BranchLocationsShowcase = dynamic(
  () => import("./BranchLocationsShowcase").then((m) => m.BranchLocationsShowcase),
  { ssr: false, loading: () => <WidgetSkeleton height="h-64" /> }
);

const PriorityAttention = dynamic(
  () => import("./PriorityAttention").then((m) => m.PriorityAttention),
  { ssr: false, loading: () => <WidgetSkeleton height="h-44" /> }
);

const MeetingDeckModal = dynamic(
  () => import("./ExecutiveSummaryModal").then((m) => m.MeetingDeckModal),
  { ssr: false }
);

const ExecutiveSummaryModal = dynamic(
  () => import("./ExecutiveSummaryModal").then((m) => m.ExecutiveSummaryModal),
  { ssr: false }
);

interface BranchSpec {
  key: "PWT" | "PBG" | "CLP" | "WNS" | "TGL";
  sheetKey: string;
  title: string;
  picLabel: string;
  igHandle: string;
  targetQuota: number;
}

const BRANCH_SPECS: Record<string, BranchSpec> = {
  purwokerto: {
    key: "PWT",
    sheetKey: "Rekap PWT",
    title: "Optik I See You Purwokerto",
    picLabel: "Ilya (Reels) & Nuha (Story)",
    igHandle: "@iseeyou.glasses",
    targetQuota: 4,
  },
  purbalingga: {
    key: "PBG",
    sheetKey: "Rekap PBG",
    title: "Optik I See You Purbalingga",
    picLabel: "Dinda (Reels & TikTok)",
    igHandle: "@iseeyou.purbalingga",
    targetQuota: 3,
  },
  cilacap: {
    key: "CLP",
    sheetKey: "Rekap CLP",
    title: "Optik I See You Cilacap",
    picLabel: "Intan (Reels & TikTok)",
    igHandle: "@iseeyou.cilacap",
    targetQuota: 2,
  },
  wonosobo: {
    key: "WNS",
    sheetKey: "Rekap WNS",
    title: "Optik I See You Wonosobo",
    picLabel: "Izza (Reels & TikTok)",
    igHandle: "@iseeyou.wonosobo",
    targetQuota: 2,
  },
  lunar_tegal: {
    key: "TGL",
    sheetKey: "Rekap TGL",
    title: "Lunar Eyewear Tegal",
    picLabel: "Amanda (Reels & TikTok)",
    igHandle: "@lunareyewear.co",
    targetQuota: 3,
  },
};

function calcDelta(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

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

export const DashboardView: React.FC<DashboardViewProps> = ({ snapshot }) => {
  const [viewState, setViewState] = useState<"success" | "loading" | "empty" | "error">("success");
  const { selectedBranchId } = useBranch();

  // Shared live 5-branch weather state populated once by PerformanceHeader (zero duplicate fetches!)
  const [weatherBranches, setWeatherBranches] = useState<BranchWeatherEntry[]>([]);

  // #5 Auto-Cycle Calendar state
  const selectableCycles = useMemo(() => getSelectableCycles(14), []);
  const [selectedCycleNumber, setSelectedCycleNumber] = useState<number>(17);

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
    [activeRole]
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
    [selectedCycleNumber]
  );
  const activeSnap =
    snapshot.cycles[selectedCycleNumber] || snapshot.cycles[17];
  const prevSnap =
    snapshot.cycles[selectedCycleNumber - 1] || snapshot.cycles[16];

  const branchDashboardData = useMemo(() => {
    const spec = BRANCH_SPECS[selectedBranchId];

    // If viewing ALL branches on the latest snapshot cycle (17)
    if (!spec) {
      if (selectedCycleNumber === 17 || !snapshot.cycles[selectedCycleNumber]) {
        const reelsMetric = snapshot.headlineMetrics.find((m) => m.key === "weekly_reach");
        const published = reelsMetric?.value ?? activeSnap?.totalReels ?? 17;
        const quota = 14;
        const pct = ((published / quota) * 100).toFixed(1);
        return {
          branchTitle: undefined,
          contextSubtitle:
            "Optik I See You (PWT · PBG · CLP · WNS) · Lunar Eyewear Tegal · Konsolidasi Intelligence Mingguan",
          totalPublished: published,
          targetQuota: quota,
          achieved: published >= quota,
          growthText: `Target Kuota ${pct}% (${published}/${quota} Konten)`,
          metrics: snapshot.headlineMetrics,
        };
      }

      // Dynamic archived cycle ALL branches (e.g. Cycle 16, 15, 14)
      const pub = activeSnap.totalReels;
      const prevPub = prevSnap?.totalReels || 14;
      const quota = 14;
      const pct = Math.round((pub / quota) * 1000) / 10;
      const prevPct = Math.round((prevPub / quota) * 1000) / 10;

      return {
        branchTitle: undefined,
        contextSubtitle: `Konsolidasi 5 Cabang · Arsip ${activeCycle.shortLabel}`,
        totalPublished: pub,
        targetQuota: quota,
        achieved: pub >= quota,
        growthText: `Target Kuota ${pct.toFixed(1)}% (${pub}/${quota} Konten)`,
        metrics: [
          snapshot.headlineMetrics[0],
          {
            id: `m-reach-c${activeSnap.cycleNumber}`,
            key: "weekly_reach",
            label: `Produksi Reels Terverifikasi (Siklus ${activeSnap.cycleNumber})`,
            value: pub,
            unit: "video reels",
            previousValue: prevPub,
            deltaPercent: calcDelta(pub, prevPub),
            date: activeSnap.endDate,
            source: "sheets_sync" as const,
            sourceLabel: `Google Sheets (${activeSnap.startDate} s/d ${activeSnap.endDate})`,
            isDemo: false,
            notes: `${pub} video Reels aktif pada ${activeCycle.shortLabel}.`,
          },
          {
            id: `m-story-c${activeSnap.cycleNumber}`,
            key: "story_production",
            label: `Produksi Story PWT (Nuha)`,
            value: activeSnap.totalStories,
            unit: "story IG",
            previousValue: prevSnap?.totalStories || 0,
            deltaPercent: calcDelta(activeSnap.totalStories, prevSnap?.totalStories || 0),
            date: activeSnap.endDate,
            source: "sheets_sync" as const,
            sourceLabel: `Rekap Story PWT (${activeCycle.shortLabel})`,
            isDemo: false,
            notes: `${activeSnap.totalStories} story tercatat di akun utama Purwokerto.`,
          },
          {
            id: `m-dm-c${activeSnap.cycleNumber}`,
            key: "engagement",
            label: "Pesan DM Konsultasi Masuk",
            value: activeSnap.totalDm,
            unit: "pesan DM",
            previousValue: prevSnap?.totalDm || 0,
            deltaPercent: calcDelta(activeSnap.totalDm, prevSnap?.totalDm || 0),
            date: activeSnap.endDate,
            source: "sheets_sync" as const,
            sourceLabel: `Rekap DM Masuk (${activeCycle.shortLabel})`,
            isDemo: false,
            notes: `${activeSnap.totalDm} DM konsultasi masuk pada periode ini.`,
          },
          {
            id: `m-quota-c${activeSnap.cycleNumber}`,
            key: "save_rate",
            label: "Pencapaian Target Output Kuota",
            value: pct,
            unit: "% dari target",
            previousValue: prevPct,
            deltaPercent: calcDelta(pct, prevPct),
            date: activeSnap.endDate,
            source: "sheets_sync" as const,
            sourceLabel: `Evaluasi ${activeCycle.shortLabel}`,
            isDemo: false,
            notes: `${pub} dari target minimal ${quota} video/minggu.`,
          },
        ],
      };
    }

    // Individual branch view synced dynamically to selected cycle snapshot
    const cur = activeSnap?.bySheetKey[spec.sheetKey] || { count: 0, views: 0, likes: 0, evaluated: 0 };
    const prev = prevSnap?.bySheetKey[spec.sheetKey] || { count: 0, views: 0, likes: 0, evaluated: 0 };

    const branchFollowers = snapshot.spreadsheetFollowersByBranch[spec.key];
    const followersCount = Number(branchFollowers?.followers) || 0;
    const lastDate = String(branchFollowers?.lastRecordedDate || activeSnap?.endDate || "");
    const picItem = snapshot.picTracker.find((p) => p.sheetKey === spec.sheetKey);
    const latestSheetDate = picItem?.latestDate || lastDate;

    const quotaPct = spec.targetQuota > 0 ? Math.round((cur.count / spec.targetQuota) * 1000) / 10 : 0;
    const prevQuotaPct = spec.targetQuota > 0 ? Math.round((prev.count / spec.targetQuota) * 1000) / 10 : 0;

    const isPwt = spec.key === "PWT";
    const storiesCur = isPwt ? activeSnap?.totalStories || 0 : cur.evaluated;
    const storiesPrev = isPwt ? prevSnap?.totalStories || 0 : prev.evaluated;
    const engagementCur = isPwt ? activeSnap?.totalDm || 0 : cur.likes;
    const engagementPrev = isPwt ? prevSnap?.totalDm || 0 : prev.likes;

    return {
      branchTitle: spec.title,
      contextSubtitle: `${spec.title} · PIC: ${spec.picLabel}`,
      totalPublished: cur.count,
      targetQuota: spec.targetQuota,
      achieved: cur.count >= spec.targetQuota,
      growthText: `Target Kuota ${quotaPct.toFixed(1)}% (${cur.count}/${spec.targetQuota} Konten)`,
      metrics: [
        {
          id: `m-followers-${spec.key.toLowerCase()}`,
          key: "followers",
          label: `Followers IG ${spec.title.replace("Optik I See You ", "")}`,
          value: followersCount,
          unit: "akun IG",
          previousValue: followersCount,
          deltaPercent: 0,
          date: lastDate,
          source: "sheets_sync" as const,
          sourceLabel: `Rekap Harian Google Sheets ${spec.key} (${lastDate})`,
          isDemo: false,
          notes: `Akun resmi ${spec.igHandle} · update sheet terakhir ${latestSheetDate}.`,
        },
        {
          id: `m-reach-${spec.key.toLowerCase()}`,
          key: "weekly_reach",
          label: `Produksi Reels ${spec.key} (${spec.picLabel.split(" ")[0]})`,
          value: cur.count,
          unit: "video reels",
          previousValue: prev.count,
          deltaPercent: calcDelta(cur.count, prev.count),
          date: latestSheetDate,
          source: "sheets_sync" as const,
          sourceLabel: `Google Sheets ${spec.sheetKey} (${activeCycle.shortLabel})`,
          isDemo: false,
          notes: `${cur.count} video Reels terbit di ${activeCycle.shortLabel} (sebelumnya: ${prev.count}). Target ${spec.targetQuota}/minggu.`,
        },
        {
          id: `m-story-${spec.key.toLowerCase()}`,
          key: "story_production",
          label: isPwt ? "Produksi Story PWT (Nuha)" : `Evaluasi H+3 ${spec.key}`,
          value: storiesCur,
          unit: isPwt ? "story IG" : "reels dievaluasi",
          previousValue: storiesPrev,
          deltaPercent: calcDelta(storiesCur, storiesPrev),
          date: latestSheetDate,
          source: "sheets_sync" as const,
          sourceLabel: isPwt
            ? `Rekap Story PWT (${activeCycle.shortLabel})`
            : `Audit H+3 ${spec.sheetKey} (${activeCycle.shortLabel})`,
          isDemo: false,
          notes: isPwt
            ? `${storiesCur} story terdata di akun pusat.`
            : `${cur.evaluated} dari ${cur.count} video Reels selesai evaluasi H+3.`,
        },
        {
          id: `m-engagement-${spec.key.toLowerCase()}`,
          key: "engagement",
          label: isPwt ? "Pesan DM Konsultasi PWT" : `Likes Reels ${spec.key}`,
          value: engagementCur,
          unit: isPwt ? "pesan DM" : "likes tercatat",
          previousValue: engagementPrev,
          deltaPercent: calcDelta(engagementCur, engagementPrev),
          date: latestSheetDate,
          source: "sheets_sync" as const,
          sourceLabel: `Google Sheets ${spec.sheetKey} (${activeCycle.shortLabel})`,
          isDemo: false,
          notes: isPwt
            ? `${engagementCur} DM masuk via Story PWT.`
            : `${cur.views.toLocaleString("id-ID")} views & ${cur.likes.toLocaleString("id-ID")} likes terdata.`,
        },
        {
          id: `m-quota-${spec.key.toLowerCase()}`,
          key: "save_rate",
          label: `Pencapaian Kuota ${spec.key}`,
          value: quotaPct,
          unit: "% target reels",
          previousValue: prevQuotaPct,
          deltaPercent: calcDelta(quotaPct, prevQuotaPct),
          date: latestSheetDate,
          source: "sheets_sync" as const,
          sourceLabel: `Evaluasi ${activeCycle.shortLabel} ${spec.key}`,
          isDemo: false,
          notes: `${cur.count} dari target ${spec.targetQuota} video Reels mingguan.`,
        },
      ],
    };
  }, [selectedBranchId, selectedCycleNumber, snapshot, activeCycle, activeSnap, prevSnap]);

  return (
    <div className="space-y-6">
      <DevStateSwitcher
        moduleName="Dashboard"
        currentState={viewState}
        onStateChange={setViewState}
      />

      <StateRenderer
        status={viewState}
        onRetry={() => setViewState("success")}
        emptyTitle="Tidak Ada Data Evaluasi Mingguan"
        emptyDescription="Silakan catat metrik postingan atau impor laporan mingguan melalui modul Analytics."
        emptyActionLabel="Buka Modul Analytics"
        onEmptyAction={() => (window.location.href = "/analytics")}
      >
        {/* Panoramic Living Cityscape Hero + 5-Branch Live Weather Bar */}
        <PerformanceHeader
          periodLabel={activeCycle.label}
          publishTargetAchieved={branchDashboardData.achieved}
          totalPostsPublished={branchDashboardData.totalPublished}
          targetQuotaTotal={branchDashboardData.targetQuota}
          wowGrowthText={branchDashboardData.growthText}
          branchTitle={branchDashboardData.branchTitle}
          branchKey={selectedBranchId}
          contextSubtitle={branchDashboardData.contextSubtitle}
          provenanceDate={activeSnap?.endDate || "14 Desember 2026"}
          provenanceLabel={`Data sinkronisasi Google Sheets 5 Cabang terverifikasi per ${activeSnap?.endDate || "14 Des 2026"}`}
          onWeatherLoaded={handleWeatherLoaded}
        />

        {/* #5 Auto-Cycle Picker, #4 Mode Rapat, #7 WA Direksi, #10 Role Switcher & Audit Trail */}
        <RoleWorkspaceBar
          selectableCycles={selectableCycles}
          selectedCycleNumber={selectedCycleNumber}
          onSelectCycle={(num) => {
            setSelectedCycleNumber(num);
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

        {/* #6 Smart Operational Anomaly Alerts + Promo Hujan Home Service Copy */}
        <SmartAnomalyAlerts
          weatherBranches={weatherBranches}
          branchStats={snapshot.branchMapStats}
          unevaluatedReelsCount={activeSnap?.unevaluatedCount ?? 0}
          onLogAction={logAction}
        />

        {/* #2 Real-time Google Sheets PIC Submission Alert Banner + 1-Click WA Reminder */}
        <PicSubmissionBanner
          picTracker={snapshot.picTracker}
          lastSync={snapshot.syncTimestamp}
          onLogAction={logAction}
        />

        {/* Headline KPIs — Dynamic per Branch & per Cycle */}
        <KpiMetricGroup
          metrics={branchDashboardData.metrics}
          targetQuota={branchDashboardData.targetQuota}
          totalPublished={branchDashboardData.totalPublished}
          cycleTitle={
            selectedBranchId === "all"
              ? `Metrik Kunci & Provenance · ${activeCycle.shortLabel}`
              : `Metrik Cabang & Provenance · ${branchDashboardData.branchTitle} · ${activeCycle.shortLabel}`
          }
          comparisonTitle={`Komparasi vs Siklus ${activeSnap?.cycleNumber ? activeSnap.cycleNumber - 1 : 16} · Cutoff ${activeSnap?.endDate || "2026-12-14"}`}
        />

        {/* #3 Interactive 3D Terrain Map (Gunung Slamet, Barlingmascakeb & Tegal) */}
        <div id="peta-3d-cabang" className="scroll-mt-20">
          <BranchMap3D
            branchStats={snapshot.branchMapStats}
            weatherBranches={weatherBranches}
            onLogAction={logAction}
          />
        </div>

        {/* #1 Weather-vs-Traffic Correlation & #8 Content Pillar Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          <WeatherTrafficCorrelation
            weatherBranches={weatherBranches}
            storyDaily={snapshot.storyDaily}
          />
          <ContentPillarLeaderboard
            cycles={snapshot.cycles}
            combinedPillars={snapshot.combinedPillars}
            activeCycleNumber={selectedCycleNumber}
          />
        </div>

        {/* Below-the-fold lazy-loaded operational modules */}
        <WebPhotoboothAndQueueResume />
        <BranchResumeCard />
        <AntrianTrackingCard />
        <GscClickReport />
        <BranchLocationsShowcase />
        <PriorityAttention issues={snapshot.priorityIssues} />

        {/* #4 Fullscreen Executive Meeting Deck Modal */}
        <MeetingDeckModal
          open={meetingDeckOpen}
          onClose={() => setMeetingDeckOpen(false)}
          cycle={activeCycle}
          cycleSnapshot={activeSnap}
          branchStats={snapshot.branchMapStats}
          weatherBranches={weatherBranches}
          pillars={snapshot.combinedPillars}
        />

        {/* #7 One-Click WA Direksi & PDF Summary Modal */}
        <ExecutiveSummaryModal
          open={summaryOpen}
          onClose={() => setSummaryOpen(false)}
          cycle={activeCycle}
          cycleSnapshot={activeSnap}
          branchStats={snapshot.branchMapStats}
          weatherBranches={weatherBranches}
          onLogAction={logAction}
        />
      </StateRenderer>
    </div>
  );
};

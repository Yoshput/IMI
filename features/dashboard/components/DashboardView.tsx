"use client";

import React, { useState, useMemo } from "react";
import { PerformanceHeader } from "./PerformanceHeader";
import { KpiMetricGroup } from "./KpiMetricGroup";
import { PriorityAttention } from "./PriorityAttention";
import { BranchLocationsShowcase } from "./BranchLocationsShowcase";
import { BranchResumeCard } from "./BranchResumeCard";
import { AntrianTrackingCard } from "./AntrianTrackingCard";
import { WebPhotoboothAndQueueResume } from "./WebPhotoboothAndQueueResume";
import { GscClickReport } from "@/features/analytics/components/GscClickReport";
import { ACTUAL_HEADLINE_METRICS, ACTUAL_PRIORITY_ISSUES } from "@/lib/actual-marketing-data";
import realSheetsData from "@/lib/real-sheets-data.json";
import { StateRenderer } from "@/components/shared/StateRenderer";
import { PicSubmissionBanner } from "@/features/sheets/components/PicSubmissionBanner";
import { DevStateSwitcher } from "@/components/shared/DevStateSwitcher";
import { useBranch } from "@/context/BranchContext";
import { ACTIVE_MEETING_CYCLE } from "@/lib/cadence-config";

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

function aggregateReelsForPeriod(reels: any[], sheetKey: string, start: string, end: string) {
  let count = 0;
  let views = 0;
  let likes = 0;
  let evaluated = 0;
  for (const r of reels || []) {
    if (r?.sheetKey !== sheetKey) continue;
    const ud = String(r.uploadDate || r.date || "").slice(0, 10);
    if (ud >= start && ud <= end) {
      count += 1;
      views += Number(r.viewers) || 0;
      likes += Number(r.likes) || 0;
      if (r.isEvaluated) evaluated += 1;
    }
  }
  return { count, views, likes, evaluated };
}

export const DashboardView: React.FC = () => {
  const [viewState, setViewState] = useState<"success" | "loading" | "empty" | "error">("success");
  const { selectedBranchId } = useBranch();

  const branchDashboardData = useMemo(() => {
    const execRecap = (realSheetsData as any)?.executiveRecap || {};
    const c17 = execRecap?.periods?.cycle17 || {};
    const c16 = execRecap?.periods?.cycle16 || {};
    const spFollowers = execRecap?.spreadsheetFollowersByBranch || {};
    const picTracker: any[] = (realSheetsData as any)?.picTracker || [];

    const spec = BRANCH_SPECS[selectedBranchId];

    if (!spec) {
      const reelsMetric = ACTUAL_HEADLINE_METRICS.find((m) => m.key === "weekly_reach");
      const published = reelsMetric?.value ?? 17;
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
        metrics: ACTUAL_HEADLINE_METRICS,
      };
    }

    const c17Start = c17.startDate || ACTIVE_MEETING_CYCLE.startDate;
    const c17End = c17.endDate || ACTIVE_MEETING_CYCLE.endDate;
    const c16Start = c16.startDate || "2026-12-01";
    const c16End = c16.endDate || "2026-12-07";

    const cur = aggregateReelsForPeriod(c17.allWeeklyReels || [], spec.sheetKey, c17Start, c17End);
    const prev = aggregateReelsForPeriod(c16.allWeeklyReels || [], spec.sheetKey, c16Start, c16End);

    const branchFollowers = spFollowers[spec.key] || {};
    const followersCount = Number(branchFollowers.followers) || 0;
    const lastDate = String(branchFollowers.lastRecordedDate || c17End);
    const picItem = picTracker.find((p) => p.sheetKey === spec.sheetKey);
    const latestSheetDate = picItem?.latestDate || lastDate;

    const quotaPct = spec.targetQuota > 0 ? Math.round((cur.count / spec.targetQuota) * 1000) / 10 : 0;
    const prevQuotaPct = spec.targetQuota > 0 ? Math.round((prev.count / spec.targetQuota) * 1000) / 10 : 0;

    // For Purwokerto, include Nuha's story output directly from Siklus 17
    const isPwt = spec.key === "PWT";
    const storiesCur = isPwt ? Number(c17.totalStoriesUploaded) || 0 : cur.evaluated;
    const storiesPrev = isPwt ? Number(c16.totalStoriesUploaded) || 0 : prev.evaluated;

    const engagementCur = isPwt ? Number(c17.totalDmInquiries) || 0 : cur.likes;
    const engagementPrev = isPwt ? Number(c16.totalDmInquiries) || 0 : prev.likes;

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
          sourceLabel: `Google Sheets ${spec.sheetKey} (${c17Start} s/d ${c17End})`,
          isDemo: false,
          notes: `${cur.count} video Reels terbit di Siklus 17 (Siklus 16: ${prev.count} video). Target kuota ${spec.targetQuota}/minggu.`,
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
            ? `Rekap Story PWT (${c17Start} s/d ${c17End})`
            : `Audit H+3 ${spec.sheetKey} (${c17Start} s/d ${c17End})`,
          isDemo: false,
          notes: isPwt
            ? `${storiesCur} story terdata pada Siklus 17 (Siklus 16: ${storiesPrev} story) di akun pusat.`
            : `${cur.evaluated} dari ${cur.count} video Reels Siklus 17 sudah selesai evaluasi H+3.`,
        },
        {
          id: `m-engagement-${spec.key.toLowerCase()}`,
          key: "engagement",
          label: isPwt ? "Pesan DM Konsultasi PWT" : `Likes Reels ${spec.key} (Siklus 17)`,
          value: engagementCur,
          unit: isPwt ? "pesan DM" : "likes tercatat",
          previousValue: engagementPrev,
          deltaPercent: calcDelta(engagementCur, engagementPrev),
          date: latestSheetDate,
          source: "sheets_sync" as const,
          sourceLabel: `Google Sheets ${spec.sheetKey} (Siklus 17)`,
          isDemo: false,
          notes: isPwt
            ? `${engagementCur} DM masuk via Story PWT (Siklus 16: ${engagementPrev} DM).`
            : `${cur.views.toLocaleString("id-ID")} views & ${cur.likes.toLocaleString("id-ID")} likes terdata di Siklus 17.`,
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
          sourceLabel: `Evaluasi Siklus 17 ${spec.key}`,
          isDemo: false,
          notes: `${cur.count} dari target ${spec.targetQuota} video Reels mingguan.`,
        },
      ],
    };
  }, [selectedBranchId]);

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
        <PerformanceHeader
          periodLabel="Siklus 17 · 8-14 Desember 2026 (Rapat Evaluasi Selasa, 15 Desember 2026)"
          publishTargetAchieved={branchDashboardData.achieved}
          totalPostsPublished={branchDashboardData.totalPublished}
          targetQuotaTotal={branchDashboardData.targetQuota}
          wowGrowthText={branchDashboardData.growthText}
          branchTitle={branchDashboardData.branchTitle}
          branchKey={selectedBranchId}
          contextSubtitle={branchDashboardData.contextSubtitle}
          provenanceDate="14 Desember 2026"
          provenanceLabel="Data sinkronisasi Google Sheets 5 Cabang terverifikasi per 14 Desember 2026"
        />

        {/* Real-time Google Sheets PIC Submission Alert Banner */}
        <PicSubmissionBanner />

        {/* Headline KPIs — Dynamic Siklus 17 for ALL and every individual branch */}
        <KpiMetricGroup
          metrics={branchDashboardData.metrics}
          targetQuota={branchDashboardData.targetQuota}
          totalPublished={branchDashboardData.totalPublished}
          cycleTitle={
            selectedBranchId === "all"
              ? "Metrik Kunci & Provenance · Siklus 17 (8-14 Des 2026)"
              : `Metrik Cabang & Provenance · ${branchDashboardData.branchTitle} · Siklus 17`
          }
          comparisonTitle="Komparasi vs Siklus 16 (1-7 Des 2026) · Cutoff 2026-12-14"
        />

        {/* Resume Kunjungan Web Photobooth & Nomor Antrian Online */}
        <WebPhotoboothAndQueueResume />

        {/* Resume Report per Cabang (5 Cabang: PWT, CLP, PBG, WNS, TGL) */}
        <BranchResumeCard />

        {/* Tracking Klik "Antrian Cek Mata" optikiseeyou.com */}
        <AntrianTrackingCard />

        {/* Google Search Console - Click Report optikiseeyou.com */}
        <GscClickReport />

        {/* Jaringan Cabang & Foto Lokasi Nyata */}
        <BranchLocationsShowcase />

        {/* Peluang & Perhatian Strategis */}
        <PriorityAttention issues={ACTUAL_PRIORITY_ISSUES} />
      </StateRenderer>
    </div>
  );
};

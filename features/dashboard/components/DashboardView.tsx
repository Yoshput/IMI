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
import { StateRenderer } from "@/components/shared/StateRenderer";
import { PicSubmissionBanner } from "@/features/sheets/components/PicSubmissionBanner";
import { DevStateSwitcher } from "@/components/shared/DevStateSwitcher";
import { useBranch } from "@/context/BranchContext";

export const DashboardView: React.FC = () => {
  const [viewState, setViewState] = useState<"success" | "loading" | "empty" | "error">("success");
  const { selectedBranchId, selectedBranchMeta } = useBranch();

  const branchDashboardData = useMemo(() => {
    switch (selectedBranchId) {
      case "purwokerto":
        return {
          branchTitle: "Optik I See You Purwokerto (Pusat & Lab)",
          contextSubtitle: "Optik I See You Purwokerto (Pusat & Lab) · PIC: Ilya (Reels) & Nuha (Story)",
          totalPublished: 6,
          targetQuota: 4,
          achieved: true,
          growthText: "Target Kuota 150.0% Terpenuhi (6/4 Konten Reels)",
          metrics: [
            {
              id: "m-followers-pwt",
              key: "followers",
              label: "Followers IG Purwokerto Pusat",
              value: 224624,
              unit: "akun IG",
              previousValue: 224400,
              deltaPercent: 0.1,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets PWT (23 Nov 2026)",
              isDemo: false,
              notes: "Akun pusat @iseeyou.glasses (224.624 IG + 86.400 TikTok = 311.024 audiens)",
            },
            {
              id: "m-reach-pwt",
              key: "weekly_reach",
              label: "Produksi Reels PWT (Ilya)",
              value: 6,
              unit: "video reels",
              previousValue: 4,
              deltaPercent: 50.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets PWT (17–23 Nov 2026)",
              isDemo: false,
              notes: "6 video Reels terbit di Siklus 14. Target 4 video/minggu terpenuhi 150%.",
            },
            {
              id: "m-story-production-pwt",
              key: "story_production",
              label: "Produksi Story PWT (Nuha)",
              value: 7,
              unit: "story IG",
              previousValue: 14,
              deltaPercent: -50.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Story PWT (17–23 Nov 2026)",
              isDemo: false,
              notes: "7 story terdata pada Siklus 14 di akun utama Purwokerto.",
            },
            {
              id: "m-engagement-pwt",
              key: "engagement",
              label: "Pesan DM Konsultasi PWT",
              value: 22,
              unit: "pesan DM",
              previousValue: 25,
              deltaPercent: -12.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap DM Masuk Story PWT",
              isDemo: false,
              notes: "22 DM masuk via Story PWT konsultasi frame, cek mata & booking.",
            },
            {
              id: "m-save-rate-pwt",
              key: "save_rate",
              label: "Pencapaian Kuota Purwokerto",
              value: 150.0,
              unit: "% target reels",
              previousValue: 100,
              deltaPercent: 50.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Evaluasi Siklus 14 PWT",
              isDemo: false,
              notes: "6 dari target 4 video Reels mingguan terpenuhi.",
            },
          ],
        };

      case "purbalingga":
        return {
          branchTitle: "Optik I See You Purbalingga",
          contextSubtitle: "Optik I See You Purbalingga · PIC: Dinda (Reels & TikTok)",
          totalPublished: 7,
          targetQuota: 3,
          achieved: true,
          growthText: "Target Kuota 233.3% Terpenuhi (Surplus +4 Konten)",
          metrics: [
            {
              id: "m-followers-pbg",
              key: "followers",
              label: "Followers IG Purbalingga",
              value: 6301,
              unit: "akun IG",
              previousValue: 6280,
              deltaPercent: 0.33,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets PBG (23 Nov 2026)",
              isDemo: false,
              notes: "Akun @iseeyou.purbalingga (6.301 IG + 1.017 TikTok = 7.318 audiens)",
            },
            {
              id: "m-reach-pbg",
              key: "weekly_reach",
              label: "Produksi Reels PBG (Dinda)",
              value: 7,
              unit: "video reels",
              previousValue: 5,
              deltaPercent: 40.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets PBG (17–23 Nov 2026)",
              isDemo: false,
              notes: "7 video Reels terbit di Siklus 14. Surplus +4 di atas target kuota 3.",
            },
            {
              id: "m-story-production-pbg",
              key: "story_production",
              label: "Kepatuhan Laporan PIC",
              value: 100,
              unit: "% rekap harian",
              previousValue: 100,
              deltaPercent: 0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Audit Kepatuhan Sheets PBG",
              isDemo: false,
              notes: "Dinda mencatat rekap harian tertib setiap hari kerja.",
            },
            {
              id: "m-engagement-pbg",
              key: "engagement",
              label: "Interaksi Audiens Purbalingga",
              value: 920,
              unit: "likes & komen",
              previousValue: 840,
              deltaPercent: 9.5,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Interaksi Konten PBG Siklus 14",
              isDemo: false,
              notes: "Konten POV store dan edukasi silinder meraih respons interaktif tinggi.",
            },
            {
              id: "m-save-rate-pbg",
              key: "save_rate",
              label: "Pencapaian Kuota Purbalingga",
              value: 233.3,
              unit: "% target reels",
              previousValue: 166.7,
              deltaPercent: 66.6,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Evaluasi Siklus 14 PBG",
              isDemo: false,
              notes: "7 dari target 3 video Reels tercapai sempurna.",
            },
          ],
        };

      case "cilacap":
        return {
          branchTitle: "Optik I See You Cilacap",
          contextSubtitle: "Optik I See You Cilacap · PIC: Intan (Reels & TikTok)",
          totalPublished: 8,
          targetQuota: 2,
          achieved: true,
          growthText: "Target Kuota 400.0% Terpenuhi (8/2 Konten)",
          metrics: [
            {
              id: "m-followers-clp",
              key: "followers",
              label: "Followers IG Cilacap",
              value: 7402,
              unit: "akun IG",
              previousValue: 7380,
              deltaPercent: 0.3,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets CLP (23 Nov 2026)",
              isDemo: false,
              notes: "Akun @iseeyou.cilacap (7.402 IG + 120 TikTok = 7.522 audiens)",
            },
            {
              id: "m-reach-clp",
              key: "weekly_reach",
              label: "Produksi Reels CLP (Intan)",
              value: 8,
              unit: "video reels",
              previousValue: 6,
              deltaPercent: 33.3,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Google Sheets Rekap CLP (17–23 Nov 2026)",
              isDemo: false,
              notes: "Intan aktif mengunggah 8 video Reels pada Siklus 14 (17–23 Nov 2026). Rekap terbit up-to-date.",
            },
            {
              id: "m-story-production-clp",
              key: "story_production",
              label: "Kepatuhan Laporan PIC",
              value: 100,
              unit: "% rekap harian",
              previousValue: 95,
              deltaPercent: 5.2,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Audit Kepatuhan Sheets CLP",
              isDemo: false,
              notes: "PIC Intan konsisten menginput laporan harian per 22–23 November 2026.",
            },
            {
              id: "m-engagement-clp",
              key: "engagement",
              label: "Interaksi Audiens Cilacap",
              value: 1250,
              unit: "likes & komen",
              previousValue: 1100,
              deltaPercent: 13.6,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Interaksi Konten CLP Siklus 14",
              isDemo: false,
              notes: "Video edukasi minus + silinder meraih interaksi dan likes tinggi.",
            },
            {
              id: "m-save-rate-clp",
              key: "save_rate",
              label: "Pencapaian Kuota Cilacap",
              value: 400.0,
              unit: "% target reels",
              previousValue: 300.0,
              deltaPercent: 100.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Evaluasi Siklus 14 CLP",
              isDemo: false,
              notes: "8 dari target 2 video Reels tercapai (Surplus +6 konten).",
            },
          ],
        };

      case "wonosobo":
        return {
          branchTitle: "Optik I See You Wonosobo",
          contextSubtitle: "Optik I See You Wonosobo · PIC: Izza (Reels & TikTok)",
          totalPublished: 6,
          targetQuota: 2,
          achieved: true,
          growthText: "Target Kuota 300.0% Terpenuhi (Surplus +4 Konten)",
          metrics: [
            {
              id: "m-followers-wns",
              key: "followers",
              label: "Followers IG Wonosobo",
              value: 1287,
              unit: "akun IG",
              previousValue: 1281,
              deltaPercent: 0.47,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets WNS (23 Nov 2026)",
              isDemo: false,
              notes: "Akun @iseeyou.wonosobo (1.287 IG + 542 TikTok = 1.829 audiens)",
            },
            {
              id: "m-reach-wns",
              key: "weekly_reach",
              label: "Produksi Reels WNS (Izza)",
              value: 6,
              unit: "video reels",
              previousValue: 5,
              deltaPercent: 20.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets WNS (17–23 Nov 2026)",
              isDemo: false,
              notes: "6 video Reels terbit di Siklus 14. Target 2 terpenuhi 300%.",
            },
            {
              id: "m-story-production-wns",
              key: "story_production",
              label: "Kepatuhan Laporan PIC",
              value: 100,
              unit: "% rekap harian",
              previousValue: 100,
              deltaPercent: 0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Audit Kepatuhan Sheets WNS",
              isDemo: false,
              notes: "Izza mencatat rekap harian tertib dan tepat waktu setiap hari.",
            },
            {
              id: "m-engagement-wns",
              key: "engagement",
              label: "Interaksi Audiens Wonosobo",
              value: 245,
              unit: "likes & komen",
              previousValue: 222,
              deltaPercent: 10.4,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Interaksi Konten WNS Siklus 14",
              isDemo: false,
              notes: "Konten edukasi kesehatan mata dan tips kacamata direspon positif.",
            },
            {
              id: "m-save-rate-wns",
              key: "save_rate",
              label: "Pencapaian Kuota Wonosobo",
              value: 300.0,
              unit: "% target reels",
              previousValue: 250,
              deltaPercent: 50.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Evaluasi Siklus 14 WNS",
              isDemo: false,
              notes: "6 dari target 2 video Reels tercapai (Surplus +4 konten).",
            },
          ],
        };

      case "lunar_tegal":
        return {
          branchTitle: "Lunar Eyewear Tegal (Second Brand)",
          contextSubtitle: "Lunar Eyewear Tegal (Second Brand) · PIC: Amanda (Reels & TikTok)",
          totalPublished: 5,
          targetQuota: 3,
          achieved: true,
          growthText: "Target Kuota 166.7% Terpenuhi (Surplus +2 Konten)",
          metrics: [
            {
              id: "m-followers-tgl",
              key: "followers",
              label: "Followers IG Lunar Tegal",
              value: 4175,
              unit: "akun IG",
              previousValue: 4150,
              deltaPercent: 0.6,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets TGL (23 Nov 2026)",
              isDemo: false,
              notes: "Akun @lunareyewear.co (4.175 IG + 3.092 TikTok = 7.267 audiens)",
            },
            {
              id: "m-reach-tgl",
              key: "weekly_reach",
              label: "Produksi Reels TGL (Amanda)",
              value: 5,
              unit: "video reels",
              previousValue: 4,
              deltaPercent: 25.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Harian Sheets TGL (17–23 Nov 2026)",
              isDemo: false,
              notes: "5 video Reels terbit di Siklus 14. Target 3 terpenuhi 166.7%.",
            },
            {
              id: "m-story-production-tgl",
              key: "story_production",
              label: "Produksi Story Lunar TGL",
              value: 12,
              unit: "story IG",
              previousValue: 10,
              deltaPercent: 20.0,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Rekap Story Lunar Eyewear",
              isDemo: false,
              notes: "12 story promosi produk frame dan kacamata fashion Lunar Tegal.",
            },
            {
              id: "m-engagement-tgl",
              key: "engagement",
              label: "Likes & Interaksi Reels TGL",
              value: 3200,
              unit: "interaksi live",
              previousValue: 2400,
              deltaPercent: 33.3,
              date: "2026-11-23",
              source: "instagram_insights" as const,
              sourceLabel: "Interaksi Konten Lunar Tegal Siklus 14",
              isDemo: false,
              notes: "Reels fitting frame dan konten fashion lifestyle konsisten meraih respons tinggi.",
            },
            {
              id: "m-save-rate-tgl",
              key: "save_rate",
              label: "Pencapaian Kuota Lunar Tegal",
              value: 166.7,
              unit: "% target reels",
              previousValue: 133.3,
              deltaPercent: 25.1,
              date: "2026-11-23",
              source: "sheets_sync" as const,
              sourceLabel: "Evaluasi Siklus 14 TGL",
              isDemo: false,
              notes: "5 dari target 3 video Reels tercapai sempurna (Surplus +2 konten).",
            },
          ],
        };

      case "all":
      default: {
        const reelsMetric = ACTUAL_HEADLINE_METRICS.find((m) => m.key === "weekly_reach");
        const published = reelsMetric?.value ?? 17;
        const quota = 14;
        const pct = ((published / quota) * 100).toFixed(1);
        return {
          branchTitle: undefined,
          contextSubtitle: "Optik I See You (PWT · PBG · CLP · WNS) · Lunar Eyewear Tegal · Konsolidasi Intelligence Mingguan",
          totalPublished: published,
          targetQuota: quota,
          achieved: published >= quota,
          growthText: `Target Kuota ${pct}% (${published}/${quota} Konten)`,
          metrics: ACTUAL_HEADLINE_METRICS,
        };
      }
    }
  }, [selectedBranchId]);

  return (
    <div className="space-y-6">
      {/* Dev / State Preview Switcher hidden behind dev-flag / ?dev=true (Audit Item #1) */}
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

        {/* Headline KPIs */}
        <KpiMetricGroup
          metrics={branchDashboardData.metrics}
          cycleTitle={
            selectedBranchId === "all"
              ? "Metrik Kunci & Provenance · Siklus 17 (8-14 Des 2026)"
              : `Metrik Cabang & Provenance · ${branchDashboardData.branchTitle || selectedBranchMeta.city} (Siklus 14 · 17-23 Nov 2026)`
          }
          comparisonTitle={
            selectedBranchId === "all"
              ? "Komparasi vs Siklus 16 · Cutoff 2026-12-14"
              : "Data cabang per cutoff 2026-11-23"
          }
        />

        {/* Resume Kunjungan Web Photobooth & Nomor Antrian Online (Permintaan Rapat Besok) */}
        <WebPhotoboothAndQueueResume />

        {/* Fitur 2: Resume Report per Cabang (5 Cabang: PWT, CLP, PBG, WNS, TGL) */}
        <BranchResumeCard />

        {/* Fitur 4: Tracking Klik "Antrian Cek Mata" optikiseeyou.com */}
        <AntrianTrackingCard />

        {/* Fitur 1: Google Search Console — Click Report optikiseeyou.com */}
        <GscClickReport />

        {/* Jaringan Cabang & Foto Lokasi Nyata */}
        <BranchLocationsShowcase />

        {/* Peluang & Perhatian Strategis */}
        <PriorityAttention issues={ACTUAL_PRIORITY_ISSUES} />
      </StateRenderer>
    </div>
  );
};

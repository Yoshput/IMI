"use client";

import dynamic from "next/dynamic";
import React, { useState } from "react";
import type { WeeklyReport } from "@/types";
import { ReportSectionNav } from "./ReportSectionNav";
import { ReportEditorialDocument } from "./ReportEditorialDocument";
import { ReportConfigPanel } from "./ReportConfigPanel";
import { StateRenderer } from "@/components/shared/StateRenderer";
const MonthlyWebPerformanceReport=dynamic(()=>import("./MonthlyWebPerformanceReport").then(m=>m.MonthlyWebPerformanceReport),{ssr:false,loading:()=><div className="p-6">Memuat laporan...</div>});
const MonthlyCcDesignReportView=dynamic(()=>import("@/features/content/components/MonthlyCcDesignReportView").then(m=>m.MonthlyCcDesignReportView),{ssr:false,loading:()=><div className="p-6">Memuat laporan...</div>});
import { FileText, Globe, Presentation, Layers } from "lucide-react";

import { DevStateSwitcher } from "@/components/shared/DevStateSwitcher";

export const ReportBuilderView: React.FC<{report:WeeklyReport}> = ({report}) => {
  const [viewState, setViewState] = useState<"success" | "loading" | "empty" | "error">("success");
  const [activeSection, setActiveSection] = useState("sec-summary");
  const [showAiLayer, setShowAiLayer] = useState(true);
  const [selectedStakeholder, setSelectedStakeholder] = useState("all");
  const [reportStatus, setReportStatus] = useState<"draft" | "reviewed" | "final">("reviewed");
  const [activeReportTab, setActiveReportTab] = useState<"weekly" | "monthly_web" | "monthly_cc">("weekly");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab === "web" || tab === "performa" || tab === "monthly-web") {
        setActiveReportTab("monthly_web");
      } else if (tab === "cc" || tab === "desain" || tab === "konten" || tab === "monthly-cc") {
        setActiveReportTab("monthly_cc");
      }
    }
  }, []);

  const handleSelectSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Dev / State Preview Switcher hidden behind dev-flag / ?dev=true (Audit Item #1) */}
      <DevStateSwitcher
        moduleName="Reports"
        currentState={viewState}
        onStateChange={setViewState}
      />

      {/* Page Header */}
      <div className="border-b border-border pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-caption font-medium uppercase tracking-wider text-foreground-secondary mb-1">
            <span>Report Builder Workspace (DESIGN.md §23)</span>
            <span>·</span>
            <span>Editorial Document</span>
          </div>
          <h1 className="heading-page text-foreground">
            {activeReportTab === "weekly"
              ? "Laporan Mingguan Manajemen"
              : activeReportTab === "monthly_web"
              ? "Laporan Bulanan Web & Virtual Try-On"
              : "Laporan Bulanan Tim Desain & Konten"}
          </h1>
          <p className="text-sm text-foreground-secondary mt-1">
            {activeReportTab === "weekly"
              ? "Penyusunan dokumen evaluasi siap saji untuk Owner, Management, HRD, dan Finance tanpa rakit slide manual."
              : activeReportTab === "monthly_web"
              ? "Rekapitulasi trafik web photobooth optikiseeyou.com, performa virtual try-on frame, dan pendaftaran antrian cek mata online (Sinkron Cloudflare R2)."
              : "Monitoring produktivitas tim desain grafis dan konten kreator (output feed, reels, story, and status pengerjaan)."}
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-surface-secondary rounded-control border border-border">
          <button
            onClick={() => setActiveReportTab("weekly")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all ${
              activeReportTab === "weekly"
                ? "bg-surface text-foreground shadow-subtle border border-border"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-brand" />
            <span>Mingguan Manajemen</span>
          </button>
          <button
            onClick={() => setActiveReportTab("monthly_web")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all ${
              activeReportTab === "monthly_web"
                ? "bg-surface text-foreground shadow-subtle border border-border"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>Web & Try-On (R2)</span>
          </button>
          <button
            onClick={() => setActiveReportTab("monthly_cc")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all ${
              activeReportTab === "monthly_cc"
                ? "bg-surface text-foreground shadow-subtle border border-border"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-600" />
            <span>Desain & Konten</span>
          </button>
        </div>
      </div>

      <StateRenderer
        status={viewState}
        onRetry={() => setViewState("success")}
        emptyTitle="Belum Ada Laporan Dibuat"
        emptyDescription="Kumpulkan data minggu ini untuk menghasilkan draft evaluasi mingguan secara otomatis."
        emptyActionLabel="Generate Laporan Baru"
        onEmptyAction={() => setViewState("success")}
      >
        {activeReportTab === "monthly_web" ? (
          <MonthlyWebPerformanceReport />
        ) : activeReportTab === "monthly_cc" ? (
          <MonthlyCcDesignReportView />
        ) : (
          /* 3-Column Editorial Layout (DESIGN.md §23) */
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Left: Section Navigation */}
            <ReportSectionNav
              activeSection={activeSection}
              onSelectSection={handleSelectSection}
            />

            {/* Center: Editorial Document */}
            <ReportEditorialDocument
              report={report}
              showAiLayer={showAiLayer}
              selectedStakeholder={selectedStakeholder}
              reportStatus={reportStatus}
            />

            {/* Right: Configuration Panel */}
            <ReportConfigPanel
              report={report}
              showAiLayer={showAiLayer}
              onToggleAiLayer={setShowAiLayer}
              selectedStakeholder={selectedStakeholder}
              onSelectStakeholder={setSelectedStakeholder}
              reportStatus={reportStatus}
              onChangeStatus={setReportStatus}
            />
          </div>
        )}
      </StateRenderer>
    </div>
  );
};

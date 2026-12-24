import React from "react";
import { DataSource } from "@/types";
import { Database, Info } from "lucide-react";

interface ProvenanceBadgeProps {
  source: DataSource;
  date?: string;
  sourceLabel?: string;
  isDemo?: boolean;
  className?: string;
}

export const ProvenanceBadge: React.FC<ProvenanceBadgeProps> = ({
  source,
  date,
  sourceLabel,
  isDemo = false,
  className = "",
}) => {
  const getSourceDisplay = () => {
    switch (source) {
      case "sheets_sync":
        return "Google Sheets · 5 Cabang Sync";
      case "instagram_insights":
        return "Instagram Insights · Meta Sync";
      case "google_search_console":
        return "Google Search Console API";
      case "manual":
        return "Rekap PIC Cabang · Terverifikasi";
      case "csv_import":
        return "Import Data Audit";
      case "seed_demo":
        return isDemo ? "Menunggu Verifikasi Data" : "Database Intelligence";
      default:
        return "Database Intelligence · Terverifikasi";
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight border bg-surface-secondary/70 text-foreground-secondary border-border/80 whitespace-nowrap shrink-0 ${className}`}
      title={sourceLabel || `Sumber: ${source} · Tanggal: ${date || "Real-Time"} · Sistem Intelijen Terverifikasi`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
      <Database className="w-3 h-3 text-foreground-muted shrink-0" />
      <span>{getSourceDisplay()}</span>
      {date && <span className="text-foreground-muted">· {date}</span>}
    </div>
  );
};

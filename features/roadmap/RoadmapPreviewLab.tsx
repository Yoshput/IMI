"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CloudRain,
  Sun,
  MessageSquare,
  MapPin,
  Presentation,
  Calendar,
  BellRing,
  FileText,
  Trophy,
  Gauge,
  Users,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { WeatherIcon3D } from "@/features/dashboard/components/WeatherIcon3D";
import type { BranchWeatherEntry } from "@/app/api/weather/route";

const CORRELATION_DATA: Record<
  string,
  Array<{ day: string; rainMm: number; antrian: number; dm: number }>
> = {
  all: [
    { day: "Sen", rainMm: 0, antrian: 14, dm: 11 },
    { day: "Sel", rainMm: 12, antrian: 7, dm: 9 },
    { day: "Rab", rainMm: 24, antrian: 5, dm: 14 },
    { day: "Kam", rainMm: 2, antrian: 12, dm: 10 },
    { day: "Jum", rainMm: 0, antrian: 16, dm: 13 },
    { day: "Sab", rainMm: 18, antrian: 9, dm: 15 },
    { day: "Min", rainMm: 4, antrian: 18, dm: 12 },
  ],
  purwokerto: [
    { day: "Sen", rainMm: 0, antrian: 8, dm: 7 },
    { day: "Sel", rainMm: 14, antrian: 4, dm: 6 },
    { day: "Rab", rainMm: 26, antrian: 3, dm: 9 },
    { day: "Kam", rainMm: 0, antrian: 7, dm: 6 },
    { day: "Jum", rainMm: 0, antrian: 9, dm: 8 },
    { day: "Sab", rainMm: 16, antrian: 5, dm: 10 },
    { day: "Min", rainMm: 3, antrian: 11, dm: 7 },
  ],
  lunar_tegal: [
    { day: "Sen", rainMm: 0, antrian: 3, dm: 3 },
    { day: "Sel", rainMm: 8, antrian: 1, dm: 2 },
    { day: "Rab", rainMm: 15, antrian: 1, dm: 4 },
    { day: "Kam", rainMm: 0, antrian: 3, dm: 3 },
    { day: "Jum", rainMm: 0, antrian: 4, dm: 4 },
    { day: "Sab", rainMm: 10, antrian: 2, dm: 5 },
    { day: "Min", rainMm: 2, antrian: 4, dm: 4 },
  ],
};

const PENDING_PICS = [
  { id: "nuha", name: "Nuha", branch: "Purwokerto (Story)", lastDate: "28 Des", sheet: "Rekap Story PWT" },
  { id: "ilya", name: "Ilya", branch: "Purwokerto (Reels)", lastDate: "28 Des", sheet: "Rekap PWT" },
  { id: "amanda", name: "Amanda", branch: "Lunar Tegal", lastDate: "28 Des", sheet: "Rekap TGL" },
  { id: "intan", name: "Intan", branch: "Cilacap", lastDate: "28 Des", sheet: "Rekap CLP" },
];

const MAP_PINS: Array<{
  branchId: string;
  label: string;
  pic: string;
  x: number;
  y: number;
  reels: string;
  antrian: number;
}> = [
  { branchId: "lunar_tegal", label: "Lunar Tegal", pic: "Amanda", x: 165, y: 42, reels: "5/3", antrian: 9 },
  { branchId: "purwokerto", label: "Purwokerto", pic: "Ilya & Nuha", x: 215, y: 126, reels: "2/4", antrian: 40 },
  { branchId: "purbalingga", label: "Purbalingga", pic: "Dinda", x: 272, y: 118, reels: "3/3", antrian: 5 },
  { branchId: "cilacap", label: "Cilacap", pic: "Intan", x: 138, y: 176, reels: "6/2", antrian: 2 },
  { branchId: "wonosobo", label: "Wonosobo", pic: "Izza", x: 356, y: 114, reels: "1/2", antrian: 4 },
];

const DECK_SLIDES = [
  {
    tag: "Slide 1 / 5 · Ringkasan Eksekutif",
    title: "Performa Konsolidasi 5 Cabang (Siklus 17)",
    stats: [
      { label: "Total Reels Terbit", value: "17 / 14", note: "121.4% target tercapai" },
      { label: "Story Akun Pusat", value: "90 Story", note: "Kumulatif Des: 214" },
      { label: "DM Konsultasi Masuk", value: "39 DM", note: "+5.4% vs Siklus 16" },
    ],
  },
  {
    tag: "Slide 2 / 5 · Kepatuhan 6 PIC",
    title: "Audit Input Google Sheets Harian",
    stats: [
      { label: "Lengkap & Up-to-date", value: "Dinda, Izza", note: "Update s/d 29-30 Des" },
      { label: "Perlu Follow-up", value: "4 PIC", note: "Nuha, Ilya, Amanda, Intan" },
      { label: "Evaluasi H+3", value: "13 / 17", note: "76% video sudah terukur" },
    ],
  },
  {
    tag: "Slide 3 / 5 · Top Konten & Viral Reels",
    title: "Konten Terbaik Minggu Ini",
    stats: [
      { label: "#1 Purwokerto (Ilya)", value: "34.755 Views", note: "\"Enak ya jadi anak konten\" · 537 likes" },
      { label: "#2 Lunar Tegal (Amanda)", value: "3.636 Views", note: "\"Ada tuh orang\" · 175 likes" },
      { label: "#3 Cilacap (Intan)", value: "2.890 Views", note: "Edukasi minus & silinder" },
    ],
  },
  {
    tag: "Slide 4 / 5 · Cuaca & Traffic Web",
    title: "Korelasi Hujan, Antrian Cek Mata & Home Service",
    stats: [
      { label: "Antrian Cek Mata", value: "47 Booking", note: "PWT 40 · PBG 5 · CLP 2" },
      { label: "Sesi Virtual Try-On", value: "849 Sesi", note: "Cloudflare R2 live" },
      { label: "Strategi Hari Hujan", value: "Home Service", note: "Dorong Story promo saat hujan" },
    ],
  },
  {
    tag: "Slide 5 / 5 · Action Plan Pekan Depan",
    title: "Prioritas Eksekusi Siklus 18",
    stats: [
      { label: "Fokus PWT & WNS", value: "Kejar Kuota", note: "Minimal 4 Reels PWT & 2 Reels WNS" },
      { label: "Story Promo Hujan", value: "Auto-Trigger", note: "Aktifkan CTA Home Service saat hujan" },
      { label: "Cutoff Berikutnya", value: "Senin 23:59", note: "Rapat evaluasi Selasa pagi" },
    ],
  },
];

const CONTENT_PILLARS = [
  { name: "Hiburan / Tren Viral", avgViews: 14200, er: 4.8, dmShare: 22, color: "bg-[#124734]" },
  { name: "Edukasi Lensa & Minus/Silinder", avgViews: 6850, er: 6.4, dmShare: 46, color: "bg-emerald-600" },
  { name: "Store POV & Fitting Frame", avgViews: 5120, er: 5.1, dmShare: 20, color: "bg-amber-600" },
  { name: "Promo & Bundling Pelajar", avgViews: 3240, er: 3.9, dmShare: 12, color: "bg-slate-600" },
];

export function RoadmapPreviewLab() {
  const [branchesWeather, setBranchesWeather] = useState<BranchWeatherEntry[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");

  // #1 Weather vs Traffic state
  const [corrBranch, setCorrBranch] = useState<"all" | "purwokerto" | "lunar_tegal">("all");

  // #2 Reminder WA state
  const [selectedPics, setSelectedPics] = useState<string[]>(["nuha", "ilya", "amanda", "intan"]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // #3 Interactive Map state
  const [activePinId, setActivePinId] = useState<string>("purwokerto");

  // #4 Fullscreen Meeting Deck state
  const [deckOpen, setDeckOpen] = useState<boolean>(false);
  const [slideIdx, setSlideIdx] = useState<number>(0);

  // #5 Auto-Cycle Calendar state
  const [selectedCycleNum, setSelectedCycleNum] = useState<number>(19);

  // #6 Smart Alerts state
  const [triggeredPromo, setTriggeredPromo] = useState<boolean>(false);

  // #9 Bundle Lazy-Load simulator
  const [lazySimulated, setLazySimulated] = useState<boolean>(false);

  // #10 Role Switcher state
  const [previewRole, setPreviewRole] = useState<"direksi" | "pic" | "kreator">("direksi");

  useEffect(() => {
    fetch("/api/weather?branch=all&source=bmkg-nowcast")
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.branches)) setBranchesWeather(d.branches);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!deckOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDeckOpen(false);
      if (e.key === "ArrowRight") setSlideIdx((s) => Math.min(DECK_SLIDES.length - 1, s + 1));
      if (e.key === "ArrowLeft") setSlideIdx((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deckOpen]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const reminderMessage = useMemo(() => {
    const names = PENDING_PICS.filter((p) => selectedPics.includes(p.id))
      .map((p) => `- ${p.name} (${p.branch}, terakhir ${p.lastDate})`)
      .join("\n");
    return `Halo Tim Marketing Optik I See You & Lunar Eyewear,\n\nMohon bantuannya untuk memperbarui input rekap harian di Google Sheets sebelum cutoff hari ini:\n${names || "- (Semua PIC sudah lengkap)"}\n\nLink dashboard: https://radar.optikiseeyou.com/spreadsheet\nTerima kasih!`;
  }, [selectedPics]);

  const directorSummary = useMemo(() => {
    const rainList = branchesWeather.filter((b) => b.primary.isRaining).map((b) => `${b.label} (${b.primary.description})`);
    return `*RINGKASAN EKSEKUTIF IMI - OPTIK I SEE YOU & LUNAR*\nPeriode: Siklus 17 (8-14 Des 2026)\n\n- Reels Terverifikasi: 17/14 (121.4% target)\n- Story PWT (Nuha): 90 Story\n- DM Konsultasi: 39 DM (+5.4% vs Siklus 16)\n- Status Cuaca Live BMKG: ${rainList.length > 0 ? `Hujan di ${rainList.join(", ")}` : "5 Cabang Cerah/Berawan"}\n\nDetail lengkap: https://radar.optikiseeyou.com/dashboard`;
  }, [branchesWeather]);

  const autoCyclePreview = useMemo(() => {
    const baseStart = new Date("2026-12-08T00:00:00+07:00"); // Cycle 17 start (Tuesday)
    const offsetWeeks = selectedCycleNum - 17;
    const start = new Date(baseStart.getTime() + offsetWeeks * 7 * 86400000);
    const end = new Date(start.getTime() + 6 * 86400000);
    const meeting = new Date(start.getTime() + 7 * 86400000);
    const fmt = (d: Date) =>
      d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
    return {
      start: fmt(start),
      end: fmt(end),
      meeting: fmt(meeting),
    };
  }, [selectedCycleNum]);

  const activePin = MAP_PINS.find((p) => p.branchId === activePinId) || MAP_PINS[1];
  const activePinWeather = branchesWeather.find((b) => b.branchId === activePinId)?.primary;
  const rainBranchesNow = branchesWeather.filter((b) => b.primary.isRaining);

  const tabs = [
    { id: "all", label: "Semua (10 Fitur)" },
    { id: "weather", label: "Cuaca & Peta (#1, #3, #6)" },
    { id: "ops", label: "Operasional PIC (#2, #5, #10)" },
    { id: "exec", label: "Rapat & Analitik (#4, #7, #8, #9)" },
  ];

  const showCard = (group: "weather" | "ops" | "exec") => activeTab === "all" || activeTab === group;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-surface border border-border/80 p-5 sm:p-6 shadow-subtle">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard?branch=all"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Dashboard Utama</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Lab Interaktif: 10 Rekomendasi Update IMI
            </h1>
            <p className="text-xs sm:text-sm text-foreground-secondary mt-1 max-w-2xl">
              Coba langsung seluruh prototipe UI, visual, dan fitur operasional di bawah ini. Setiap kartu bisa diklik dan disimulasikan sebelum dipilih untuk masuk permanen ke dashboard produksi.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                  activeTab === t.id
                    ? "bg-[#124734] text-white border-[#124734]"
                    : "bg-surface-secondary text-foreground-secondary border-border hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 10 INTERACTIVE PROTOTYPE CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* #1 WEATHER VS TRAFFIC CORRELATION */}
        {showCard("weather") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                  Update #1 · Analitik Cuaca
                </span>
                <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-sky-600" />
                  Korelasi Hujan vs Traffic Antrian &amp; DM
                </h2>
              </div>
              <div className="flex gap-1">
                {(["all", "purwokerto", "lunar_tegal"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCorrBranch(k)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
                      corrBranch === k ? "bg-[#124734] text-white" : "bg-surface-secondary text-foreground-secondary"
                    }`}
                  >
                    {k === "all" ? "5 Cabang" : k === "purwokerto" ? "PWT" : "Lunar"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4 px-2 rounded-xl bg-surface-secondary/60 border border-border/60">
              {CORRELATION_DATA[corrBranch].map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="flex items-end gap-1 h-24 w-full justify-center">
                    <div
                      className="w-2.5 rounded-t bg-[#124734] transition-all duration-300"
                      style={{ height: `${Math.min(100, d.antrian * 5.2)}%` }}
                      title={`Antrian: ${d.antrian}`}
                    />
                    <div
                      className="w-2.5 rounded-t bg-sky-400 transition-all duration-300"
                      style={{ height: `${Math.min(100, d.rainMm * 3.5)}%` }}
                      title={`Curah Hujan: ${d.rainMm} mm`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-foreground-muted">{d.day}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-foreground-secondary">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#124734]" /> Antrian Cek Mata
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" /> Curah Hujan (mm)
                </span>
              </div>
              <span className="font-semibold text-sky-700">Saat hujan tinggi, walk-in turun ~42%</span>
            </div>
          </div>
        )}

        {/* #2 1-CLICK AUTO-REMINDER WA PIC PENDING */}
        {showCard("ops") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Update #2 · Operasional PIC
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#124734]" />
                Auto-Reminder WhatsApp 1-Klik PIC Pending
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PENDING_PICS.map((p) => {
                const checked = selectedPics.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setSelectedPics((prev) =>
                        prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      checked
                        ? "bg-amber-50 border-amber-300 text-amber-900"
                        : "bg-surface-secondary border-border text-foreground-muted"
                    }`}
                  >
                    {checked ? "✓ " : "+ "}
                    {p.name} ({p.lastDate})
                  </button>
                );
              })}
            </div>

            <pre className="text-[11px] whitespace-pre-wrap font-sans bg-surface-secondary/70 border border-border/70 rounded-xl p-3 text-foreground-secondary max-h-28 overflow-y-auto">
              {reminderMessage}
            </pre>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText("wa-pic", reminderMessage)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold cursor-pointer"
              >
                {copiedKey === "wa-pic" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === "wa-pic" ? "Tersalin!" : "Salin Pesan Reminder"}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(reminderMessage)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
              >
                <span>Buka WhatsApp</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {/* #3 INTERACTIVE 5-BRANCH LIVE MAP */}
        {showCard("weather") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Update #3 · Visual Geografis Live
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#124734]" />
                Peta Interaktif 5 Cabang (Barlingmascakeb &amp; Tegal)
              </h2>
            </div>

            <div className="relative rounded-xl bg-gradient-to-br from-[#EAF3EE] to-[#DCECE8] border border-border/70 p-3 overflow-hidden">
              <svg viewBox="0 0 440 215" className="w-full h-44">
                {/* Stylized Central Java Coast & Mountain Contour */}
                <path
                  d="M20,30 Q140,18 250,32 T425,44 L425,185 Q300,196 190,188 T20,178 Z"
                  fill="#F8F5ED"
                  stroke="#124734"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                />
                {/* Gunung Slamet Marker */}
                <polygon points="212,72 228,96 196,96" fill="#124734" opacity="0.16" />
                <text x="212" y="106" textAnchor="middle" fontSize="8" fill="#5C6B64" fontWeight="600">
                  Gn. Slamet
                </text>

                {/* Connecting Network Lines */}
                {MAP_PINS.filter((p) => p.branchId !== "purwokerto").map((p) => (
                  <line
                    key={p.branchId}
                    x1={215}
                    y1={126}
                    x2={p.x}
                    y2={p.y}
                    stroke="#124734"
                    strokeOpacity="0.25"
                    strokeDasharray="4 4"
                    strokeWidth="1.2"
                  />
                ))}

                {/* Clickable Branch Pins */}
                {MAP_PINS.map((pin) => {
                  const bw = branchesWeather.find((b) => b.branchId === pin.branchId)?.primary;
                  const isRain = bw?.isRaining ?? false;
                  const isSelected = activePinId === pin.branchId;
                  return (
                    <g
                      key={pin.branchId}
                      onClick={() => setActivePinId(pin.branchId)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={isSelected ? 14 : 9}
                        fill={isRain ? "rgba(56,189,248,0.28)" : "rgba(18,71,52,0.18)"}
                      />
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={isSelected ? 7 : 5.5}
                        fill={isRain ? "#0284C7" : "#124734"}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={pin.x}
                        y={pin.y - 12}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#143B2E"
                      >
                        {pin.label} {bw ? `${bw.tempC.toFixed(0)}°` : ""}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-secondary/70 border border-border/60 text-xs">
              <div className="flex items-center gap-2.5">
                <WeatherIcon3D condition={activePinWeather?.condition || "partly_cloudy"} size={34} />
                <div>
                  <div className="font-bold text-foreground">
                    {activePin.label} · PIC {activePin.pic}
                  </div>
                  <div className="text-[11px] text-foreground-secondary">
                    {activePinWeather
                      ? `${activePinWeather.sourceLabel}: ${activePinWeather.description} · ${activePinWeather.tempC}°C`
                      : "Memuat BMKG..."}
                  </div>
                </div>
              </div>
              <div className="text-right text-[11px]">
                <div className="font-bold text-[#124734]">Reels {activePin.reels}</div>
                <div className="text-foreground-muted">{activePin.antrian} antrian</div>
              </div>
            </div>
          </div>
        )}

        {/* #4 WEEKLY MEETING PRESENTATION MODE */}
        {showCard("exec") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Update #4 · Rapat Selasa Direksi
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Presentation className="w-4 h-4 text-[#124734]" />
                Mode Presentasi Fullscreen (5 Slide Otomatis)
              </h2>
              <p className="text-xs text-foreground-secondary mt-1">
                Ubah data dashboard menjadi slide rapat bersih tanpa distraksi navbar. Navigasi dengan tombol panah kiri/kanan.
              </p>
            </div>

            <div className="rounded-xl bg-[#124734] text-white p-4 space-y-2">
              <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                {DECK_SLIDES[slideIdx].tag}
              </div>
              <div className="text-sm font-bold">{DECK_SLIDES[slideIdx].title}</div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {DECK_SLIDES[slideIdx].stats.map((st) => (
                  <div key={st.label} className="rounded-lg bg-white/10 p-2">
                    <div className="text-[10px] text-emerald-100/80 truncate">{st.label}</div>
                    <div className="text-xs font-bold mt-0.5">{st.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
                  className="p-1.5 rounded-lg border border-border hover:bg-surface-secondary cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((s) => Math.min(DECK_SLIDES.length - 1, s + 1))}
                  className="p-1.5 rounded-lg border border-border hover:bg-surface-secondary cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDeckOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold cursor-pointer"
              >
                <Presentation className="w-3.5 h-3.5" />
                <span>Coba Mode Fullscreen</span>
              </button>
            </div>
          </div>
        )}

        {/* #5 AUTO-CYCLE CALENDAR ENGINE */}
        {showCard("ops") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Update #5 · Zero Hardcode Siklus
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#124734]" />
                Engine Kalender Siklus Otomatis (Selasa–Senin WIB)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[16, 17, 18, 19, 20].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setSelectedCycleNum(num)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    selectedCycleNum === num
                      ? "bg-[#124734] text-white border-[#124734]"
                      : "bg-surface-secondary text-foreground-secondary border-border"
                  }`}
                >
                  Siklus {num}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-surface-secondary/70 border border-border/60">
                <div className="text-[10px] text-foreground-muted">Mulai (Selasa)</div>
                <div className="font-bold text-foreground mt-0.5">{autoCyclePreview.start}</div>
              </div>
              <div className="p-3 rounded-xl bg-surface-secondary/70 border border-border/60">
                <div className="text-[10px] text-foreground-muted">Cutoff (Senin 23:59)</div>
                <div className="font-bold text-foreground mt-0.5">{autoCyclePreview.end}</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] text-emerald-700">Rapat Evaluasi</div>
                <div className="font-bold text-emerald-900 mt-0.5">{autoCyclePreview.meeting}</div>
              </div>
            </div>
          </div>
        )}

        {/* #6 SMART OPERATIONAL ANOMALY ALERTS */}
        {showCard("weather") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                Update #6 · Smart Action Alert
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-600" />
                Deteksi Anomali &amp; Saran Promo Hujan Otomatis
              </h2>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <CloudRain className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sky-950">
                      {rainBranchesNow.length > 0
                        ? `Hujan Live di ${rainBranchesNow.map((b) => b.label).join(", ")}`
                        : "Simulasi Alert Hari Hujan (Purbalingga & Wonosobo)"}
                    </div>
                    <p className="text-[11px] text-sky-900/80 mt-0.5">
                      Rekomendasi: aktifkan Story Promo <strong>Home Service Cek Mata Gratis ke Rumah</strong> agar omzet tetap masuk meski walk-in turun.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTriggeredPromo(!triggeredPromo)}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  {triggeredPromo ? "✓ Aktif" : "Buat Story"}
                </button>
              </div>

              {triggeredPromo && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">
                  <strong>Draft Copy Story Siap Posting:</strong> &ldquo;Lagi hujan &amp; mager keluar? Tim Optik I See You siap datang langsung cek mata &amp; bawa koleksi frame ke rumahmu! Klik link bio untuk jadwal Home Service hari ini.&rdquo;
                </div>
              )}

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-[11px] text-amber-950">
                  <strong>4 Reels berumur H+3</strong> belum dilengkapi input views &amp; likes evaluasi.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* #7 ONE-CLICK WA DIREKSI & EXECUTIVE SUMMARY */}
        {showCard("exec") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Update #7 · Laporan Kilat Direksi
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#124734]" />
                Generator Ringkasan WA Direksi &amp; PDF 1-Klik
              </h2>
            </div>

            <pre className="text-[11px] whitespace-pre-wrap font-sans bg-surface-secondary/70 border border-border/70 rounded-xl p-3 text-foreground-secondary max-h-32 overflow-y-auto">
              {directorSummary}
            </pre>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText("dir-sum", directorSummary)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold cursor-pointer"
              >
                {copiedKey === "dir-sum" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === "dir-sum" ? "Ringkasan Tersalin!" : "Salin Laporan WA"}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-secondary border border-border text-xs font-semibold hover:bg-white cursor-pointer"
              >
                <span>Cetak / PDF</span>
              </button>
            </div>
          </div>
        )}

        {/* #8 CONTENT PILLAR LEADERBOARD */}
        {showCard("exec") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Update #8 · Strategi Konten
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-600" />
                Leaderboard Pilar Konten &amp; Konversi DM
              </h2>
            </div>

            <div className="space-y-2.5">
              {CONTENT_PILLARS.map((pl) => (
                <div key={pl.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{pl.name}</span>
                    <span className="text-[11px] text-foreground-secondary tabular-nums">
                      {pl.avgViews.toLocaleString("id-ID")} views · <strong>{pl.dmShare}% DM</strong>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pl.color}`}
                      style={{ width: `${Math.round((pl.avgViews / 15000) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* #9 SPEED & BUNDLE LAZY-LOAD SIMULATOR */}
        {showCard("exec") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Update #9 · Performa HP Cabang
                </span>
                <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-[#124734]" />
                  Optimasi Bundle Lazy-Load (`xlsx` / `jspdf` / `pptx`)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLazySimulated(!lazySimulated)}
                className="px-3 py-1.5 rounded-xl bg-[#124734] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                {lazySimulated ? "Lihat Sebelum" : "Simulasi Optimasi"}
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { route: "/reports", before: 723, after: 340 },
                { route: "/spreadsheet", before: 722, after: 355 },
                { route: "/content", before: 701, after: 360 },
              ].map((item) => {
                const cur = lazySimulated ? item.after : item.before;
                return (
                  <div key={item.route} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-mono font-semibold">{item.route}</span>
                      <span className={`font-bold tabular-nums ${lazySimulated ? "text-emerald-700" : "text-amber-700"}`}>
                        {cur} kB {lazySimulated ? `(-${Math.round(((item.before - item.after) / item.before) * 100)}%)` : ""}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-surface-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          lazySimulated ? "bg-emerald-600" : "bg-amber-500"
                        }`}
                        style={{ width: `${Math.round((cur / 750) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* #10 ROLE-BASED WORKSPACE SWITCHER */}
        {showCard("ops") && (
          <div className="rounded-2xl bg-surface border border-border/80 p-5 shadow-subtle flex flex-col justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Update #10 · Personalisasi Peran
              </span>
              <h2 className="text-base font-bold text-foreground mt-1.5 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#124734]" />
                Tampilan Adaptif Sesuai Peran Login
              </h2>
            </div>

            <div className="flex gap-1.5">
              {(
                [
                  { id: "direksi", label: "Direksi / Owner" },
                  { id: "pic", label: "PIC Cabang" },
                  { id: "kreator", label: "Tim Kreator" },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setPreviewRole(r.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    previewRole === r.id
                      ? "bg-[#124734] text-white border-[#124734]"
                      : "bg-surface-secondary text-foreground-secondary border-border"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-surface-secondary/70 border border-border/70 text-xs space-y-2">
              {previewRole === "direksi" && (
                <>
                  <div className="font-bold text-foreground flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#124734]" /> Fokus Direksi: Konsolidasi 5 Cabang
                  </div>
                  <p className="text-foreground-secondary">
                    Menampilkan ringkasan omzet/finance cepat, peta cuaca 5 cabang vs traffic toko, dan tombol 1-klik Mode Rapat Selasa.
                  </p>
                </>
              )}
              {previewRole === "pic" && (
                <>
                  <div className="font-bold text-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Fokus PIC Cabang: Checklist &amp; Kuota Harian
                  </div>
                  <p className="text-foreground-secondary">
                    Langsung membuka cabang sendiri (mis. Dinda · Purbalingga), sisa kuota Reels minggu ini, dan pengingat video H+3 yang perlu diisi.
                  </p>
                </>
              )}
              {previewRole === "kreator" && (
                <>
                  <div className="font-bold text-foreground flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-600" /> Fokus Tim Kreator: Ide Viral &amp; Jadwal Upload
                  </div>
                  <p className="text-foreground-secondary">
                    Menyorot bank referensi Reels dengan ER tertinggi, kalender posting jam 19.00 WIB, dan saran konten cepat saat cuaca hujan.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* FULLSCREEN PRESENTATION DECK MODAL (#4) */}
      {deckOpen && (
        <div className="fixed inset-0 z-[99995] bg-[#0B221A] text-white flex flex-col justify-between p-6 sm:p-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {DECK_SLIDES[slideIdx].tag}
            </span>
            <button
              type="button"
              onClick={() => setDeckOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Tutup presentasi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-4xl mx-auto w-full space-y-6">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
              {DECK_SLIDES[slideIdx].title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DECK_SLIDES[slideIdx].stats.map((st) => (
                <div key={st.label} className="rounded-2xl bg-white/10 border border-white/15 p-5">
                  <div className="text-xs text-emerald-200 font-semibold">{st.label}</div>
                  <div className="text-2xl sm:text-3xl font-bold mt-2">{st.value}</div>
                  <div className="text-xs text-emerald-100/80 mt-1.5">{st.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-200/80">
              Gunakan tombol panah ← / → atau Esc untuk keluar
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
                disabled={slideIdx === 0}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer"
              >
                ← Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((s) => Math.min(DECK_SLIDES.length - 1, s + 1))}
                disabled={slideIdx === DECK_SLIDES.length - 1}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B221A] disabled:opacity-40 text-xs font-bold cursor-pointer"
              >
                Berikutnya →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

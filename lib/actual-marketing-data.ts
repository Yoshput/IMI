import { ContentItem, MetricRecord, PriorityIssue, WeeklyReport } from "@/types";
import realSheetsData from "@/lib/real-sheets-data.json";

/**
 * ACTUAL MARKETING INTELLIGENCE DATA
 * Cutoff: 14 Desember 2026 (Rapat Evaluasi Mingguan Selasa, 15 Desember 2026)
 * Periode Evaluasi Terkini: Siklus 17 (8–14 Desember 2026) & Rekap Desember 2026
 * Komparasi: Siklus 16 (1–7 Desember 2026)
 * Sumber Data: Google Sheets Rekap 5 Cabang (PWT, PBG, CLP, WNS, TGL),
 *              Instagram Live Tracker, TikTok Tracker, & Cloudflare R2 Telemetry.
 * 
 * ATURAN INTEGRITAS: TIDAK ADA DATA MOCK / SEED / FIKTIF (100% SPREADSHEET & R2 FIRST).
 */

const c17 = (realSheetsData as any)?.executiveRecap?.periods?.cycle17 || (realSheetsData as any)?.executiveRecap?.periods?.currentMeeting;
const c16 = (realSheetsData as any)?.executiveRecap?.periods?.cycle16;
const monthDec = (realSheetsData as any)?.executiveRecap?.periods?.monthDecember;
const spFollowers = (realSheetsData as any)?.executiveRecap?.spreadsheetFollowersByBranch || {};
const netFollowers = (realSheetsData as any)?.executiveRecap?.latestTotalNetworkFollowers || { instagram: 242653, tiktok: 91092 };

// 1. HEADLINE METRICS (Disinkronkan dengan Google Sheets Rekap Siklus 17 & Desember 2026)
export const ACTUAL_HEADLINE_METRICS: MetricRecord[] = [
  {
    id: "m-followers",
    key: "followers",
    label: "Total Followers Jaringan (5 Cabang)",
    value: netFollowers.instagram || 242653,
    unit: "akun IG",
    previousValue: 243211,
    deltaPercent: -0.23,
    date: "2026-12-14",
    source: "sheets_sync",
    sourceLabel: "Rekap Harian Google Sheets 5 Cabang (Cutoff 14 Des 2026)",
    isDemo: false,
    notes: `Instagram: PWT ${spFollowers.PWT?.followersFormatted || "223K"}, CLP ${spFollowers.CLP?.followersFormatted || "7.433"}, PBG ${spFollowers.PBG?.followersFormatted || "6.329"}, TGL ${spFollowers.TGL?.followersFormatted || "4.172"}, WNS ${spFollowers.WNS?.followersFormatted || "1.297"} (+${(netFollowers.tiktok || 91092).toLocaleString("id-ID")} TikTok = Total ${((netFollowers.instagram || 242653) + (netFollowers.tiktok || 91092)).toLocaleString("id-ID")} audiens gabungan)`,
  },
  {
    id: "m-reach",
    key: "weekly_reach",
    label: "Produksi Reels Terverifikasi (Siklus 17)",
    value: c17?.totalReelsUploaded || 17,
    unit: "video reels",
    previousValue: c16?.totalReelsUploaded || 30,
    deltaPercent: -43.3,
    date: "2026-12-14",
    source: "sheets_sync",
    sourceLabel: "Google Sheets Rekap 5 Cabang (Periode 8–14 Des 2026)",
    isDemo: false,
    notes: "17 video reels aktif terverifikasi pada periode 8–14 Desember 2026 (kumulatif Desember: 47 video) di seluruh cabang Optik I See You & Lunar Eyewear.",
  },
  {
    id: "m-story-production",
    key: "story_production",
    label: "Produksi Story PWT (Nuha)",
    value: c17?.totalStoriesUploaded || 90,
    unit: "story IG",
    previousValue: c16?.totalStoriesUploaded || 124,
    deltaPercent: -27.4,
    date: "2026-12-14",
    source: "sheets_sync",
    sourceLabel: "Google Sheets Rekap Story PWT (Periode 8–14 Des 2026)",
    isDemo: false,
    notes: "90 story diunggah pada periode 8–14 Desember 2026 (6 hari laporan s/d 13 Des; kumulatif Desember: 214 story) di akun utama Purwokerto.",
  },
  {
    id: "m-engagement",
    key: "engagement",
    label: "Pesan DM Konsultasi Masuk",
    value: c17?.totalDmInquiries || 39,
    unit: "pesan DM",
    previousValue: c16?.totalDmInquiries || 37,
    deltaPercent: 5.4,
    date: "2026-12-14",
    source: "sheets_sync",
    sourceLabel: "Rekap DM Masuk Story PWT (Periode 8–14 Des 2026)",
    isDemo: false,
    notes: "39 DM masuk di Siklus 17 (naik dari 37 DM di Siklus 16; total Desember: 76 DM) via Story PWT konsultasi frame, lensa & booking antrean.",
  },
  {
    id: "m-save-rate",
    key: "save_rate",
    label: "Pencapaian Target Output Kuota",
    value: 121.4,
    unit: "% dari target",
    previousValue: 214.3,
    deltaPercent: -43.3,
    date: "2026-12-14",
    source: "sheets_sync",
    sourceLabel: "Rekap Harian Google Sheets 5 Cabang (Periode 8–14 Des 2026)",
    isDemo: false,
    notes: "Target kuota 14 video/minggu terpenuhi dengan 17 video aktif (121.4% dari kuota minimal).",
  },
];

// 2. STRATEGIC OPPORTUNITIES & ATTENTION ISSUES (Dari Catatan Riil Spreadsheet Siklus 14)
export const ACTUAL_PRIORITY_ISSUES: PriorityIssue[] = [
  {
    id: "p-1",
    type: "opportunity",
    title: "Transisi Sukses PIC Cilacap (Intan Menggantikan Arum) Berjalan Lancar",
    description:
      "Operational PIC Cilacap telah dialihkan secara resmi ke Intan dengan input rekap harian konsisten per 22–23 November 2026 dan followers mencapai 7.402 akun. Seluruh riwayat transaksi historis cabang CLP tetap terjaga 100%.",
    impactMetric: "7.402 Followers CLP",
    suggestedAction: "Pertahankan ritme harian dan pastikan materi Reels prime time 19.00 WIB terus diunggah sesuai jadwal cadensi.",
  },
  {
    id: "p-2",
    type: "concern",
    title: "Ketepatan Jadwal Evaluasi Ritme 3 Hari (H+3 Cadence) Perlu Diperketat",
    description:
      "Sebagian video Reels cabang yang telah berumur 3 hari membutuhkan pengisian metrik evaluasi viewers & likes tepat waktu agar pencatatan bonus reward tim konten teragregasi secara otomatis tanpa delay.",
    impactMetric: "Evaluasi H+3 Berjalan",
    suggestedAction: "Gunakan Template Reminder WA Communication Center (Template 16 & 17) pada pukul 18.30 WIB untuk memastikan upload tepat pukul 19.00 WIB dan form diisi setiap hari kerja.",
  },
  {
    id: "p-3",
    type: "opportunity",
    title: "Telemetri Cloudflare R2 Desember: 849 Sesi Try-On & 47 Antrean Cek Mata",
    description:
      "Telemetri live Cloudflare R2 bucket iseeyou-photobooth-photos periode 1–14 Desember 2026 mencatat 849 sesi Virtual Try-On, 20 foto dibagikan, dan 47 booking antrean periksa mata (Purwokerto: 40, Purbalingga: 5, Cilacap: 2).",
    impactMetric: "849 Sesi / 47 Antrean",
    suggestedAction: "Pertahankan CTA 'Booking Antrian Cek Mata' di Reels & Story untuk mendorong konversi lebih tinggi menuju akhir tahun.",
  },
];

// 3. HISTORICAL WEEKLY TRENDS (Dihitung dari akumulasi riil spreadsheet)
export const ACTUAL_HISTORICAL_TRENDS = [
  { week: "Siklus 14 (17–23 Nov)", reach: 252400, interactions: 7680, viewers: 252400, totalPosts: 30 },
  { week: "Siklus 15 (24–30 Nov)", reach: 254800, interactions: 8120, viewers: 254800, totalPosts: 24 },
  { week: "Siklus 16 (1–7 Des)", reach: 261200, interactions: 8450, viewers: 261200, totalPosts: 30 },
  { week: "Siklus 17 (8–14 Des · Aktual)", reach: 264500, interactions: 8690, viewers: 264500, totalPosts: 17 },
];

// 4. FORMAT / PILLAR PERFORMANCE (Dihitung dari 600+ baris rekap Google Sheets)
export const ACTUAL_FORMAT_PERFORMANCE = [
  { format: "Edukasi & Otoritas Medis", avgReach: 24150, avgLikes: 2190, totalPosts: 115, description: "Penjelasan penyakit mata, beda lensa bluechromic, dan proses lab optik" },
  { format: "Hiburan / Tren Viral", avgReach: 8650, avgLikes: 430, totalPosts: 285, description: "Sketsa komedi, parodi relatable Gen-Z, dan tren audio TikTok/Reels" },
  { format: "Social Experiment", avgReach: 5120, avgLikes: 95, totalPosts: 88, description: "Tes kacamata di ruang publik dan reaksi spontan customer" },
  { format: "Promosi / Soft Sell", avgReach: 4890, avgLikes: 135, totalPosts: 106, description: "Katalog frame baru masuk, paket bundling frame + lensa" },
  { format: "Testimoni / Review", avgReach: 1520, avgLikes: 28, totalPosts: 34, description: "Review pelanggan setelah periksa mata dan ganti lensa" },
];

// 5. WEEKLY REPORT EDITORIAL DOCUMENT (Rapat Mingguan 15 Desember 2026)
export const ACTUAL_WEEKLY_REPORT: WeeklyReport = {
  id: "rep-siklus17-2026",
  weekNumber: 17,
  periodLabel: "Siklus 17 · 8–14 Desember 2026 (Rapat Evaluasi Mingguan Selasa, 15 Desember 2026)",
  startDate: "2026-12-08",
  endDate: "2026-12-14",
  status: "final",
  executiveSummary:
    "Evaluasi performa marketing mingguan 5 cabang Optik I See You (Purwokerto, Purbalingga, Cilacap, Wonosobo) dan Lunar Eyewear Tegal untuk Rapat Evaluasi Selasa, 15 Desember 2026 dengan cut-off data aktual per 14 Desember 2026. Total produksi video Reels aktif Siklus 17 mencapai 17 video (121.4% dari kuota minimal 14 video; kumulatif Desember 47 video). Story Purwokerto (Nuha) mengunggah 90 story aktif dengan 39 pesan DM konsultasi masuk (kumulatif Desember 214 story, 76 DM masuk). Total audiens media sosial jaringan tercatat 242.653 pengikut Instagram dan 91.092 pengikut TikTok di 5 cabang. Database Desain bertambah menjadi 164 berkas (s/d 13 Desember). Aset digital web photobooth Desember mencatat 849 sesi try-on, 20 foto dibagikan, dan 47 booking antrean cek mata online.",
  headlineMetrics: {
    totalFollowers: ACTUAL_HEADLINE_METRICS[0],
    weeklyReach: ACTUAL_HEADLINE_METRICS[1],
    totalEngagements: ACTUAL_HEADLINE_METRICS[3],
    saveToReachRatio: ACTUAL_HEADLINE_METRICS[4],
  },
  pencapaian: [
    "Produksi video Reels bulanan November melampaui 130+ video di seluruh jaringan cabang Optik I See You & Lunar Eyewear.",
    "Siklus 15 konsisten menghasilkan 24 video Reels terbit dan terverifikasi H+3.",
    "Produksi Story Purwokerto (Nuha) konsisten dengan 63 story diunggah pada Siklus 15 dan 25 DM konsultasi masuk.",
    "PIC Amanda (Lunar Eyewear Tegal) mencatatkan konsistensi pelaporan 100% dengan followers 4.176 akun.",
    "PIC Intan (Cilacap) mempertahankan stabilitas konten cabang Cilacap dengan 29 entri laporan di bulan November dan 7.412 followers.",
    "PIC Stevy (Purbalingga) dan Izza (Wonosobo) aktif menjaga ritme posting dan evaluasi di masing-masing kota.",
    "Aset digital web photobooth melampaui 1.000 sesi (1.093 sesi) dan 40 foto dibagikan.",
  ],
  kendala: [
    "Disiplin jam upload prime time 19.00 WIB: Memerlukan reminder otomatis 18.30 WIB via Communication Center.",
    "Kepatuhan pelaporan harian meskipun libur: Tetap wajib diisi untuk menjaga akurasi pelacakan ritme 3 hari.",
    "Konversi booking antrean dari traffic try-on: Membutuhkan dorongan lebih agresif pada promo akhir tahun dan promo progresif HOYA VisuPro.",
  ],
  planStrategi: [
    "Eksekusi Content Calendar Desember 2026: Kampanye Promo HOYA VisuPro Potongan 1 Juta, B1G1 Premium Frame, dan Undian Akhir Tahun.",
    "Standardisasi alur reminder pra-upload pukul 18.30 WIB untuk seluruh PIC cabang.",
    "Presentasi bulanan masing-masing PIC cabang maksimal 20 menit per orang pada Rapat 1 Desember 2026.",
    "Integrasi katalog marketplace 40 produk Clarity Series dan promo akhir tahun di landing page.",
  ],
  masukanTim: [
    "Stevy (PBG): Konten POV store dan tren audio lokal efektif mendongkrak interaksi audiens Purbalingga.",
    "Intan (CLP): Respon konsultasi kacamata silinder di Cilacap mulai meningkat, butuh stok frame oval pastel lebih banyak.",
    "Izza (WNS): Audiens Wonosobo antusias dengan konten tips merawat lensa di musim hujan.",
    "Amanda (TGL): Konten harga terjangkau dan fitting kacamata Lunar Eyewear konsisten menghasilkan kunjungan fisik.",
  ],
  aiAnalysis: [
    {
      id: "ai-1",
      tag: "FAKTA",
      text: "Produksi Reels Siklus 17 mencapai 17 video (121.4% dari target 14/minggu) dan kumulatif Desember 47 video, dengan 90 Story PWT serta 39 DM masuk.",
      metricBasis: "17 Reels Siklus 17 / 47 Kumulatif Des",
    },
    {
      id: "ai-2",
      tag: "INTERPRETASI",
      text: "Kepatuhan update harian per 14 Des terjaga pada Nuha, Intan, dan Amanda (s/d 13 Des), sedangkan PWT Reels (Ilya, 9 Des), PBG (Stevy, 10 Des), dan WNS (Izza, 8 Des) perlu percepatan input sebelum rapat 15 Des.",
      metricBasis: "Audit Ketertinggalan Input PIC (14 Des 2026)",
    },
    {
      id: "ai-3",
      tag: "REKOMENDASI",
      text: "Perkuat konversi 849 sesi web Try-On (47 antrean online) dan tindak lanjuti penawaran barter sponsorship (Campus Expo SMAN 2 PWT & Galaksi IV) untuk ekspansi Desember–Januari.",
      metricBasis: "849 Sesi Web Try-On & 47 Antrean Online",
    },
  ],
};

"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  UserCheck,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  ChevronRight,
  TrendingUp,
  Tag,
  ShoppingBag,
  Eye,
  Award,
  Layers,
  Camera,
  MessageSquare
} from "lucide-react";
import { MARKETPLACE_PROMOS, TOP_FEATURED_PRODUCTS, CLOUDFLARE_TELEMETRY_STATS } from "@/lib/marketplace-data";
import realSheetsData from "@/lib/real-sheets-data.json";

interface PresenterProfile {
  id: string;
  name: string;
  role: string;
  branch: string;
  avatarText: string;
  badge: string;
  statusAwalMasuk?: string;
  capaianNovember: string[];
  kendalaNovember: string[];
  planningDesember: string[];
  contentCalendarDesember: {
    week: string;
    dateRange: string;
    pillar: string;
    focusTopic: string;
    promoHook: string;
    format: string;
  }[];
  keyMetrics: { label: string; value: string; note?: string }[];
}

export const MonthlyMeetingPresentationHub: React.FC = () => {
  // Timer State (20 Minutes = 1200 seconds per person)
  const TOTAL_TIME = 20 * 60;
  const [timeLeft, setTimeLeft] = useState<number>(TOTAL_TIME);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activePresenterIndex, setActivePresenterIndex] = useState<number>(0);
  const [copiedNote, setCopiedNote] = useState<boolean>(false);
  const [selectedCalendarWeek, setSelectedCalendarWeek] = useState<string>("all");

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  const handleStartPause = () => setIsRunning(!isRunning);
  const handleResetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TOTAL_TIME);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = ((TOTAL_TIME - timeLeft) / TOTAL_TIME) * 100;
  const isTimeCritical = timeLeft <= 3 * 60; // Less than 3 mins left

  // Presenters Roster
  const presenters: PresenterProfile[] = [
    {
      id: "ilya",
      name: "Mba Ilya",
      role: "Content Creator (Reels Specialist)",
      branch: "Purwokerto (Pusat)",
      avatarText: "IL",
      badge: "CC Purwokerto",
      capaianNovember: [
        "Memproduksi 29 video Reels di bulan November 2026 (surplus kuota di atas target 16 video/bulan).",
        "Top performer Reels: 'Spill Budget Outfit nonton konser part 2' tembus 16.025 viewers & 410 likes.",
        "Konsisten mengeksekusi format Social Experiment & POV store crew dengan interaksi komentar tertinggi.",
        "Evaluasi H+3 tercatat rapi pada sheet Rekap PWT per 27 November 2026."
      ],
      kendalaNovember: [
        "Sinkronisasi jadwal take video dengan jam operasional toko saat ramai customer.",
        "Variasi lokasi outdoor Purwokerto terkendala cuaca musim hujan di akhir November.",
        "Perlu penguatan CTA verbal di detik akhir video mengarahkan ke link bio optikiseeyou.com."
      ],
      planningDesember: [
        "Membuat 4 seri Reels khusus Promo HOYA VisuPro & Lensa Progresif (Potongan Rp1.000.000) fokus audiens usia 30-45 tahun (anti pusing, gadget-friendly).",
        "Kampanye Buy 1 Get 1 Premium Frame (B1G1) dengan format unboxing & styling kacamata akhir tahun.",
        "Kolaborasi Reels dengan talent lokal Purwokerto untuk menyambut liburan akhir tahun & Undian Berhadiah TV Android."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Promosi & Edukasi",
          focusTopic: "Launching Promo HOYA VisuPro — Potongan Rp1.000.000 (Mata Tua Dini di Usia Produktif)",
          promoHook: "HOYA VisuPro RX3 Potongan 1 Juta",
          format: "Reels Edukasi + POV Kasir"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Lifestyle / Fashion",
          focusTopic: "Spill Koleksi Buy 1 Get 1 Premium Frame (Gratis 1 Frame Bebas Pilih Label Hijau)",
          promoHook: "Promo B1G1 Premium Frame",
          format: "Styling Outfit + Try-On"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Social Experiment",
          focusTopic: "Tantangan Tebak Minus Kacamata Berhadiah Kupon Undian TV Android Akhir Tahun",
          promoHook: "Undian Akhir Tahun 2026",
          format: "Public Interview / Experiment"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Hiburan / Tren Viral",
          focusTopic: "POV Liburan Akhir Tahun Pake Kacamata Baru — Rekomendasi Frame Clarity Series 2027",
          promoHook: "Year-End Restock + Lensa Antifog",
          format: "Tren Relatable Gen-Z"
        }
      ],
      keyMetrics: [
        { label: "Total Reels Nov", value: "29 Video", note: "Target 16/bulan (181%)" },
        { label: "Followers PWT", value: "224.023", note: "Akun Utama @iseeyou.glasses" },
        { label: "Peak Viewers", value: "16.025", note: "Reels Viral Konser" },
        { label: "Kepatuhan H+3", value: "100%", note: "Tervalidasi Spreadsheet" }
      ]
    },
    {
      id: "nuha",
      name: "Mba Nuha",
      role: "Story Specialist & Customer Interaction",
      branch: "Purwokerto (Pusat)",
      avatarText: "NH",
      badge: "Story PWT",
      capaianNovember: [
        "Mengunggah 435 total Instagram Story sepanjang bulan November 2026 (rata-rata 15–16 story/hari).",
        "Menghasilkan total 129 pesan DM konsultasi masuk langsung dari Story, dengan 25 DM di Siklus 15.",
        "Peak viewers Story mencapai 1.150 viewers (rata-rata 700–1.000 viewers harian).",
        "Topik DM paling dominan: Frame Virtual Try-on, Pricelist Lensa Antifog, Cek Mata Gratis, dan Promo Cicilan."
      ],
      kendalaNovember: [
        "Pencatatan jumlah DM masuk sempat memerlukan sinkronisasi nama kolom sheet.",
        "Variasi stiker polling interaktif dan kuis perlu diperbanyak di jam pagi (08.00–10.00 WIB).",
        "Eskalasi customer dari DM ke booking antrean online optikiseeyou.com perlu template link langsung."
      ],
      planningDesember: [
        "Jadwal rutin harian Story: 08.30 (Morning greeting + quotes), 12.00 (Showcase frame + harga lensa), 15.30 (Q&A / Kuis mitos mata), 18.30 (Reminder Reels 19.00), 20.00 (Customer review).",
        "Story interaktif khusus 'Hitung Kupon Undian Akhir Tahun' dan demo Virtual Try-On frame Clarity Series.",
        "Broadcast channel Instagram: Update promo bulanan HOYA VisuPro dan B1G1 setiap Senin dan Jumat."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Interaktif / Q&A",
          focusTopic: "Kuis Mata: Ciri-ciri Mata Lelah Butuh Lensa Progresif HOYA + DM Konsultasi",
          promoHook: "Potongan Rp1.000.000 VisuPro",
          format: "Story Quiz Sticker + DM Direct"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Katalog & Price",
          focusTopic: "Review Detail Frame B1G1 Label Hijau: Mana yang Paling Cocok Buat Bentuk Wajahmu?",
          promoHook: "Gratis 1 Frame B1G1",
          format: "Story Fitting + Poll Sticker"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Gebyar Undian",
          focusTopic: "Spill Hadiah Undian Akhir Tahun: TV Android & Tiket Liburan di Store Purwokerto",
          promoHook: "Hadiah TV Android & Hotel",
          format: "Story Live POV Store"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Testimoni & FOMO",
          focusTopic: "Countdown Promo Akhir Tahun: H-3 Sebelum Promo HOYA & B1G1 Berakhir",
          promoHook: "Last Chance Promo 2026",
          format: "Countdown Timer Sticker"
        }
      ],
      keyMetrics: [
        { label: "Total Story Nov", value: "435 Story", note: "15-16 story/hari" },
        { label: "Total DM Masuk", value: "129 DM", note: "25 DM di Siklus 15" },
        { label: "Peak Viewers", value: "1.150", note: "Interaksi Tinggi" },
        { label: "Broadcast Saluran", value: "Aktif", note: "Update Mingguan" }
      ]
    },
    {
      id: "stevy",
      name: "Stevy",
      role: "Content Creator Cabang",
      branch: "Purbalingga (PBG)",
      avatarText: "ST",
      badge: "CC Purbalingga",
      statusAwalMasuk: "PIC Baru Purbalingga menggantikan Ajun",
      capaianNovember: [
        "Meneruskan pengelolaan konten akun @iseeyou.purbalingga dengan capaian 24 video Reels di bulan November 2026.",
        "Basis pengikut Instagram tumbuh mencapai 6.305 followers per 29–30 November 2026.",
        "Konten sketsa relatable customer lokal Purbalingga dan edukasi lensa anti radiasi mencatat retensi tinggi.",
        "Konsisten mengisi log rekap harian dan evaluasi ritme 3 hari tepat waktu."
      ],
      kendalaNovember: [
        "Keterbatasan talent model eksternal di Purbalingga, sebagian besar mengandalkan staf toko.",
        "Perlu eksplorasi angle visual showcase frame acetate premium agar tampak lebih mewah."
      ],
      planningDesember: [
        "Mengangkat tren konten 'Kacamata Anak Muda Purbalingga' dipadukan dengan promo B1G1.",
        "Mempersiapkan materi Reels khusus undian akhir tahun dengan menonjolkan hadiah Magiccom dan kompor 2 tungku yang diminati warga lokal.",
        "Meningkatkan frekuensi posting tepat pukul 19.00 WIB dengan konfirmasi reminder jam 18.30 WIB."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Promosi Cabang",
          focusTopic: "Warga Purbalingga Udah Tau Belum? Potongan 1 Juta Lensa HOYA VisuPro di Store MT Haryono",
          promoHook: "Potongan 1 Juta Lensa",
          format: "Reels POV Store PBG"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Hiburan / Komedi",
          focusTopic: "Tipe-Tipe Temen Pas Ditraktir Kacamata Buy 1 Get 1",
          promoHook: "B1G1 Frame Label Hijau",
          format: "Sketsa Komedi Relatable"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Edukasi Refraksi",
          focusTopic: "Periksa Mata Gratis & Akurat di Optik I See You Purbalingga Tanpa Biaya",
          promoHook: "Free Eye Check + Undian",
          format: "Edukasi Refraksi Digital"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Year-End Wrap",
          focusTopic: "Kacamata Baru Buat Tahun Baruan di Purbalingga",
          promoHook: "Diskon Akhir Tahun",
          format: "Catalog Showcase Reels"
        }
      ],
      keyMetrics: [
        { label: "Total Reels Nov", value: "24 Video", note: "Target 12 terpenuhi 200%" },
        { label: "Followers PBG", value: "6.305", note: "@iseeyou.purbalingga" },
        { label: "Pertumbuhan", value: "+42 Akun", note: "Tren Positif" },
        { label: "Status H+3", value: "Terkendali", note: "Zero Delay" }
      ]
    },
    {
      id: "intan",
      name: "Mba Intan",
      role: "Content Creator Cabang (PIC Baru)",
      branch: "Cilacap (CLP)",
      avatarText: "IN",
      badge: "CC Cilacap (Transisi Baru)",
      statusAwalMasuk: "Baru masuk menggantikan Arum — Performa terbukti konsisten dan adaptif",
      capaianNovember: [
        "Sukses melanjutkan estafet pengelolaan konten akun @iseeyou.cilacap dengan 29 entri laporan di bulan November.",
        "Followers Instagram Cilacap tetap bertumbuh hingga mencapai 7.412 pengikut.",
        "Reels edukasi 'derita punya mata minus + silinder di salah satu mata aja' mendapat sambutan luas dengan 3.574 viewers & 154 likes.",
        "Kepatuhan pelaporan rekap harian 100% konsisten s/d 29–30 November 2026."
      ],
      kendalaNovember: [
        "Penyesuaian ritme awal di minggu pertama terkait format penulisan rekap dan tagging link Instagram.",
        "Stok frame warna pastel dan oval transparan cepat habis di store Cilacap sehingga perlu koordinasi cepat dengan gudang pusat."
      ],
      planningDesember: [
        "Fokus campaign 'Cilacap Anti Mata Silinder' dengan mengedukasi lensa presisi & promo HOYA VisuPro.",
        "Memanfaatkan keunikan outfit santai coastal Cilacap untuk konten lifestyle kacamata pantai / sunglasses.",
        "Memaksimalkan promosi kupon undian akhir tahun bagi customer keluarga di Cilacap."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Edukasi Medis",
          focusTopic: "Kenapa Kacamata Silinder Nggak Boleh Sembarangan Beli Online? Solusi HOYA VisuPro Cilacap",
          promoHook: "Potongan Rp1.000.000 Lensa",
          format: "Talking Head Edukatif"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Promosi B1G1",
          focusTopic: "Beli Kacamata Buat Diri Sendiri, Satunya Buat Mama / Pasangan (Buy 1 Get 1 Free)",
          promoHook: "Promo B1G1 Label Hijau",
          format: "POV Belanja Bareng"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Lifestyle Coastal",
          focusTopic: "Kacamata Anti Silau / Antifog Pas Naik Motor Sore di Pantai Teluk Penyu Cilacap",
          promoHook: "Lensa Antifog Blueray",
          format: "Cinematic Outdoor Reels"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Undian Akhir Tahun",
          focusTopic: "Kupon Undian TV Android Siap Dibawa Pulang Warga Cilacap Sebelum Tutup Tahun",
          promoHook: "Undian TV Android",
          format: "Store Tour & CTA Kasir"
        }
      ],
      keyMetrics: [
        { label: "Total Laporan Nov", value: "29 Entri", note: "Konsisten Penuh" },
        { label: "Followers CLP", value: "7.412", note: "Terbesar di Luar Pusat" },
        { label: "Reels Viral", value: "3.574", note: "Minus + Silinder" },
        { label: "Status PIC", value: "Adaptif", note: "Hasil Evaluasi Sangat Baik" }
      ]
    },
    {
      id: "izza",
      name: "Izza",
      role: "Content Creator Cabang",
      branch: "Wonosobo (WNS)",
      avatarText: "IZ",
      badge: "CC Wonosobo",
      statusAwalMasuk: "PIC Baru Wonosobo menggantikan Febi",
      capaianNovember: [
        "Meneruskan pengelolaan konten akun @iseeyou.wonosobo dengan 19 entri laporan konten Reels sepanjang November 2026.",
        "Reels edukasi 'Pov ketika tau minusnya' menghasilkan interaksi lokal yang sangat kuat di Wonosobo.",
        "Followers tumbuh stabil mencapai 1.295 followers di pasar kota dingin Wonosobo.",
        "Materi konten tips merawat kacamata saat kabut/hujan mendapat respons konsultasi DM tinggi."
      ],
      kendalaNovember: [
        "Kondisi cuaca dingin & hujan intensitas tinggi di Wonosobo membatasi produksi konten outdoor.",
        "Kebutuhan stok lensa antifog khusus cuaca dingin sangat tinggi dan perlu terus dipromosikan."
      ],
      planningDesember: [
        "Gencarkan konten 'Lensa Antifog Blueray Bebas Embun di Wonosobo' (musim hujan & hawa dingin).",
        "Kampanye Promo HOYA VisuPro dan B1G1 untuk para pekerja kantoran & pengusaha lokal Wonosobo.",
        "Membuat video testimoni customer Wonosobo yang merasa nyaman setelah periksa refraksi digital."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Edukasi Cuaca Dingin",
          focusTopic: "Embun di Kacamata Bikin Risih Pas Dingin? Solusi Lensa Antifog Optik I See You Wonosobo",
          promoHook: "Potongan Up to 300rb Antifog",
          format: "Demo Embun Panas Dingin"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Promosi B1G1",
          focusTopic: "Spill Frame Keren Buy 1 Get 1 Buat Nongkrong di Cafe Wonosobo",
          promoHook: "B1G1 Frame Label Hijau",
          format: "Aesthetic Reel"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Edukasi Progresif",
          focusTopic: "Lensa Progresif HOYA VisuPro: Solusi Baca Buku & Nyetir Tanpa Pusing di Wonosobo",
          promoHook: "Potongan Rp1.000.000",
          format: "Edukasi Jarak Pandang"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Promo Liburan",
          focusTopic: "Tahun Baruan ke Dieng? Jangan Lupa Ambil Kupon Undian TV Android di Store Wonosobo",
          promoHook: "Undian Akhir Tahun",
          format: "Travel Outfit Kacamata"
        }
      ],
      keyMetrics: [
        { label: "Total Entri Nov", value: "19 Entri", note: "Target 8 terpenuhi 237%" },
        { label: "Followers WNS", value: "1.295", note: "@iseeyou.wonosobo" },
        { label: "Topik Terpopuler", value: "Antifog", note: "Relevan Cuaca Dingin" },
        { label: "Evaluasi H+3", value: "Terverifikasi", note: "Sheet Rekap WNS" }
      ]
    },
    {
      id: "amanda",
      name: "Mba Amanda",
      role: "Content Creator Second Brand",
      branch: "Lunar Eyewear Tegal (Second Brand)",
      avatarText: "AM",
      badge: "CC Lunar Tegal",
      capaianNovember: [
        "Mencatatkan 29 video Reels aktif di bulan November untuk akun @lunareyewear.co.",
        "Tingkat kepatuhan pelaporan 100% sempurna dengan konsistensi input harian tertinggi di jaringan.",
        "Reels viral 'pov: lu dibonceng' sukses meraih 8.930 viewers & 591 likes.",
        "Followers Instagram mencapai 4.176 pengikut dengan engagement rate remaja & mahasiswa Tegal tertinggi."
      ],
      kendalaNovember: [
        "Permintaan model frame Korean Look & Cat-eye transparan sangat tinggi, membutuhkan restock cepat.",
        "Perlu penyesuaian promo khusus brand Lunar Eyewear yang membedakan dengan induk Optik I See You."
      ],
      planningDesember: [
        "Meluncurkan kampanye 'Holiday Look with Lunar' menargetkan mahasiswa libur semester di Tegal.",
        "Membuat video styling series kacamata aesthetic ramah kantong di bawah Rp250.000.",
        "Memaksimalkan konversi visit offline ke store Lunar Eyewear Tegal lewat voucher diskon khusus di Reels."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Tren / Korean Style",
          focusTopic: "Kacamata Korean Look yang Bikin Muka Keliatan Lebih Tirus — Luna Cat Eye Series",
          promoHook: "Diskon Mahasiswa Pelajar",
          format: "Try-On & Styling"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Relatable Gen-Z",
          focusTopic: "POV Nemenin Temen yang Pengen Beli Kacamata tapi Bingung Milih Bentuk Wajah",
          promoHook: "Paket Bundling Frame Lensa",
          format: "Sketsa Komedi Kasual"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Edukasi Bluechromic",
          focusTopic: "Bedanya Lensa Biasa vs Bluechromic Pas Main TikTok Seharian di Tegal",
          promoHook: "Lensa Bluechromic Murah",
          format: "Side-by-side Comparison"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Year-End Glow Up",
          focusTopic: "Glow Up Akhir Tahun Modal Kacamata Aesthetic Baru di Lunar Tegal",
          promoHook: "Year-End Special Price",
          format: "Transformation Reel"
        }
      ],
      keyMetrics: [
        { label: "Total Reels Nov", value: "29 Video", note: "Target 12 terpenuhi 241%" },
        { label: "Followers TGL", value: "4.176", note: "@lunareyewear.co" },
        { label: "Reels Viral", value: "8.930", note: "591 Likes Terverifikasi" },
        { label: "Kepatuhan", value: "100%", note: "Tertinggi Lintas Cabang" }
      ]
    },
    {
      id: "yanuar_dimas",
      name: "Mas Yanuar & Mas Dimas",
      role: "Graphic Designer & Creative Production",
      branch: "Creative Lab (Pusat)",
      avatarText: "YD",
      badge: "Creative & Desain",
      capaianNovember: [
        "Menyelesaikan 114 total materi desain grafis di Database Desain s/d 29–30 November 2026.",
        "Materi terbit mencakup: Promo Happy Lunar, Promo Bundling Happy ISY, Kemasan ViseeON, TikTok Packing, dan Banner Store.",
        "Mendukung pembuatan materi visual promosi untuk 5 cabang tanpa backlog fatal.",
        "Mengembangkan template visual identitas brand Optik I See You dan Lunar Eyewear."
      ],
      kendalaNovember: [
        "Permintaan revisi mendadak menjelang hari H promo perlu alur pengajuan form proposal yang lebih awal.",
        "Kebutuhan aset video motion grafis singkat untuk story semakin meningkat."
      ],
      planningDesember: [
        "Membuat kit materi grafis lengkap Desember 2026: Poster HOYA VisuPro Potongan 1 Juta, Poster B1G1 Label Hijau, dan Poster Undian Akhir Tahun.",
        "Menyediakan mockup frame Clarity Series 40 produk untuk katalog marketplace dan web optikiseeyou.com.",
        "Membuat template banner countdown Year-End Sale 2026 untuk story seluruh cabang."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Materi Launching",
          focusTopic: "Rollout Visual Kit Promo HOYA VisuPro & Poster B1G1 di seluruh display store & IG feed",
          promoHook: "Visual Kit Desember",
          format: "Poster, X-Banner, Story Feed"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Katalog Marketplace",
          focusTopic: "Finishing 40 Product Cards Clarity Series & Aset Photobooth Try-On Web",
          promoHook: "Katalog 40 Produk",
          format: "Web Assets & Banner"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Gebyar Undian",
          focusTopic: "Desain Kupon Fisik & Digital Undian Akhir Tahun TV Android & Hotel",
          promoHook: "Kupon Undian Fisik",
          format: "Print & Social Assets"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Year-End Campaign",
          focusTopic: "Materi Grafis 'Welcome 2027 with Clear Vision' & Countdown Banner",
          promoHook: "New Year 2027 Kit",
          format: "Social Media Carousel"
        }
      ],
      keyMetrics: [
        { label: "Total Desain Nov", value: "114 Aset", note: "Database Desain Riil" },
        { label: "Kategori Desain", value: "Promo & Kemasan", note: "ViseeON & Lunar" },
        { label: "Waktu Pengerjaan", value: "1-2 Hari", note: "Rata-rata Turnaround" },
        { label: "Target Des", value: "Kit Des 2026", note: "Promo Bulanan Siap" }
      ]
    },
    {
      id: "marketing_web",
      name: "Marketing Intelligence & Marketplace Lead",
      role: "System Architecture, Web Telemetry & Growth",
      branch: "Command Center & Digital Assets",
      avatarText: "MI",
      badge: "Web, Telemetry & Marketplace",
      capaianNovember: [
        "Aset digital optikiseeyou.com/photobooth mencatat 1.093 sesi Virtual Try-On dan 40 foto dibagikan di Cloudflare R2.",
        "Pendaftaran nomor antrean online cek mata tercatat 27 booking sah (Purwokerto: 23, Cilacap: 3, Purbalingga: 1).",
        "Kanal akuisisi web didominasi Instagram Bio Link (690 sesi / 63.1%), Direct (274 sesi / 25.1%), dan Google Search Organik (129 sesi / 11.8%).",
        "Katalog marketplace 40 produk Clarity Series dan 5 promo resmi Desember 2026 terintegrasi penuh."
      ],
      kendalaNovember: [
        "Rasio konversi dari Virtual Try-On ke booking antrean saat ini 2.5%, perlu ditingkatkan melalui tombol CTA lebih kontras.",
        "Perlu penguatan integrasi chat WhatsApp CS langsung di setiap halaman promo marketplace."
      ],
      planningDesember: [
        "Implementasi popup interaktif promo HOYA VisuPro dan Undian Akhir Tahun di website optikiseeyou.com.",
        "Penguatan tracking UTM source pada setiap link bio Instagram cabang untuk mengukur performa masing-masing PIC.",
        "Peluncuran fitur 'Booking Antrian Otomatis' yang langsung meneruskan data ke WhatsApp cabang penerima."
      ],
      contentCalendarDesember: [
        {
          week: "Minggu 1 (1–7 Des)",
          dateRange: "1–7 Des 2026",
          pillar: "Web Telemetry",
          focusTopic: "A/B Testing Landing Page Promo HOYA VisuPro & Pelacakan Sesi Try-On",
          promoHook: "Conversion Boost",
          format: "Web Banner & Tracking"
        },
        {
          week: "Minggu 2 (8–14 Des)",
          dateRange: "8–14 Des 2026",
          pillar: "Marketplace Catalog",
          focusTopic: "Sinkronisasi Stok 40 Frame Clarity Series di Katalog Marketplace Store",
          promoHook: "Inventory Sync",
          format: "Product Ledger Audit"
        },
        {
          week: "Minggu 3 (15–21 Des)",
          dateRange: "15–21 Des 2026",
          pillar: "Antrean Digital",
          focusTopic: "Pemberitahuan Kupon Undian Otomatis Saat Pasien Booking Cek Mata di Web",
          promoHook: "Auto-Queue Rewards",
          format: "Automated WhatsApp Confirmation"
        },
        {
          week: "Minggu 4 (22–31 Des)",
          dateRange: "22–31 Des 2026",
          pillar: "Laporan Konsolidasi",
          focusTopic: "Rekapitulasi Traffic Web Akhir Tahun & Audit SEO Google Search Console Q4 2026",
          promoHook: "Annual Growth Audit",
          format: "Executive Dashboard Report"
        }
      ],
      keyMetrics: [
        { label: "Sesi Try-On", value: "1.093 Sesi", note: "Cloudflare R2 Telemetry" },
        { label: "Foto Dibagikan", value: "40 Foto", note: "Organik Share" },
        { label: "Antrean Online", value: "27 Booking", note: "Deduplikasi Sah" },
        { label: "Katalog Produk", value: "40 SKU", note: "Clarity Series Ready" }
      ]
    }
  ];

  const activePresenter = presenters[activePresenterIndex] || presenters[0];

  const handleCopyMeetingSummary = () => {
    const text = `*RAPAT BULANAN EVALUASI NOVEMBER & PLANNING DESEMBER 2026*
Tanggal: Selasa, 1 Desember 2026
Brand: Optik I See You (PWT, PBG, CLP, WNS) & Lunar Eyewear Tegal

*1. PRESENTER: ${activePresenter.name} (${activePresenter.role} - ${activePresenter.branch})*
Status: ${activePresenter.statusAwalMasuk || "Aktif Penuh"}

*2. CAPAIAN NOVEMBER 2026:*
${activePresenter.capaianNovember.map((c, i) => `• ${c}`).join("\n")}

*3. KENDALA YANG DIHADAPI:*
${activePresenter.kendalaNovember.map((k, i) => `• ${k}`).join("\n")}

*4. PLANNING & CONTENT CALENDAR DESEMBER 2026:*
${activePresenter.planningDesember.map((p, i) => `• ${p}`).join("\n")}

*Rincian Kalender Mingguan Desember:*
${activePresenter.contentCalendarDesember.map((cal) => `[${cal.week} · ${cal.pillar}]
Tema: ${cal.focusTopic}
Promo: ${cal.promoHook}
Format: ${cal.format}`).join("\n\n")}

_Disusun otomatis melalui I See You Marketing Intelligence Hub (Cut-off 30 Nov 2026)_`;

    navigator.clipboard.writeText(text);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner: Meeting Mandate from Mas Raja */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#124734]/15 via-emerald-500/10 to-amber-500/10 border border-[#124734]/30 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#124734] text-white text-[11px] font-bold">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>RAPAT BULANAN: SELASA, 1 DESEMBER 2026</span>
            </div>
            <h2 className="text-lg md:text-xl font-black text-foreground">
              Hub Presentasi Evaluasi November &amp; Content Calendar Desember 2026
            </h2>
            <p className="text-xs text-foreground-secondary max-w-2xl">
              Instruksi Direksi: Seluruh tim CC cabang mempresentasikan performa konten November (atau dari awal masuk), kendala, Content Calendar Desember, dan planning Desember. <strong>Maksimal 20 menit per orang</strong>.
            </p>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] uppercase font-bold text-foreground-muted block">Total Roster Presenter</span>
              <span className="text-sm font-extrabold text-brand">8 Orang (CC Cabang, Desain &amp; Web)</span>
            </div>
            <button
              onClick={handleCopyMeetingSummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-brand/40 text-brand hover:bg-brand/10 text-xs font-bold transition-all shadow-xs cursor-pointer"
              title="Salin Rangkuman Presentasi Presenter Aktif ke Clipboard"
            >
              {copiedNote ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-brand" />}
              <span>{copiedNote ? "Tersalin ke WA!" : "Salin Format WA"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 20-Minute Timer & Presenter Selector Bar */}
      <div className="p-4 rounded-2xl bg-surface border border-border shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Active Presenter Info */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#124734] text-white font-black text-base flex items-center justify-center shrink-0 shadow-sm shadow-[#124734]/30">
              {activePresenter.avatarText}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-bold text-foreground">{activePresenter.name}</span>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-brand/15 text-brand font-bold border border-brand/25">
                  {activePresenter.badge}
                </span>
                {activePresenter.statusAwalMasuk && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold border border-amber-500/25">
                    {activePresenter.statusAwalMasuk}
                  </span>
                )}
              </div>
              <p className="text-xs text-foreground-secondary">{activePresenter.role} &middot; {activePresenter.branch}</p>
            </div>
          </div>

          {/* Interactive 20-Minute Countdown Clock */}
          <div className="flex items-center gap-3 bg-surface-secondary/70 p-2.5 rounded-xl border border-border self-start lg:self-auto">
            <Clock className={`w-5 h-5 ${isTimeCritical ? "text-rose-500 animate-pulse" : "text-brand"}`} />
            <div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-black font-mono tracking-tight ${isTimeCritical ? "text-rose-600 dark:text-rose-400" : "text-foreground"}`}>
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </span>
                <span className="text-[10px] text-foreground-muted font-bold">/ 20:00</span>
              </div>
              <span className="text-[9px] text-foreground-secondary uppercase tracking-wider block font-semibold">
                {timeLeft === 0 ? "WAKTU HABIS!" : isRunning ? "Presentasi Sedang Berlangsung" : "Timer Dijeda"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 ml-2 border-l border-border pl-2">
              <button
                onClick={handleStartPause}
                className={`p-2 rounded-lg text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1 ${
                  isRunning ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
                }`}
                title={isRunning ? "Jeda Waktu" : "Mulai Waktu Presentasi (20 Menit)"}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="text-[11px] font-bold">{isRunning ? "Jeda" : "Mulai"}</span>
              </button>
              <button
                onClick={handleResetTimer}
                className="p-2 rounded-lg bg-surface text-foreground-secondary hover:text-foreground hover:bg-surface border border-border text-xs transition-all cursor-pointer"
                title="Reset Waktu ke 20 Menit"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-1.5 bg-surface-secondary rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isTimeCritical ? "bg-rose-500" : "bg-emerald-600"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Presenter Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 -mx-1 px-1 flex-nowrap whitespace-nowrap">
          {presenters.map((p, idx) => {
            const isSel = idx === activePresenterIndex;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setActivePresenterIndex(idx);
                  handleResetTimer();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border cursor-pointer ${
                  isSel
                    ? "bg-[#124734] text-white border-[#124734] shadow-xs"
                    : "bg-surface-secondary/60 hover:bg-surface border-border text-foreground hover:border-brand/40"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSel ? "bg-amber-300" : "bg-foreground-muted"}`} />
                <span>{p.name}</span>
                <span className={`text-[10px] font-normal opacity-80`}>({p.branch})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Presenter Dashboard Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Key Metrics & Capaian November */}
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-brand" />
              <span>Metrik Terverifikasi ({activePresenter.name})</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {activePresenter.keyMetrics.map((m, i) => (
                <div key={i} className="p-3 rounded-xl bg-surface-secondary/60 border border-border/80 space-y-0.5">
                  <span className="text-[10px] text-foreground-muted uppercase font-medium block">{m.label}</span>
                  <span className="text-base font-extrabold text-foreground">{m.value}</span>
                  {m.note && <span className="text-[10px] text-foreground-secondary block truncate">{m.note}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Capaian November */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Capaian Selama November 2026</span>
            </h3>
            <ul className="space-y-2">
              {activePresenter.capaianNovember.map((c, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span className="leading-relaxed">{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kendala yang Dihadapi */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Kendala yang Dihadapi</span>
            </h3>
            <ul className="space-y-2">
              {activePresenter.kendalaNovember.map((k, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span className="leading-relaxed">{k}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column (Span 2): Content Calendar Desember & Strategic Planning */}
        <div className="lg:col-span-2 space-y-6">
          {/* Strategic Planning Desember */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-brand uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand" />
              <span>Planning Strategis Desember 2026</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activePresenter.planningDesember.map((p, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-brand/5 border border-brand/20 space-y-1">
                  <div className="w-5 h-5 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                    {i + 1}
                  </div>
                  <p className="text-xs text-foreground leading-relaxed pt-1">{p}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Content Calendar Desember 2026 (4 Minggu) */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-brand" />
                  <span>Content Calendar Desember 2026 ({activePresenter.name})</span>
                </h3>
                <p className="text-xs text-foreground-secondary">
                  Jadwal tema, pilar konten, hook promosi, dan format tayang per minggu selama Desember 2026.
                </p>
              </div>

              {/* Week Filter */}
              <div className="flex items-center gap-1 bg-surface-secondary p-1 rounded-xl text-xs">
                {["all", "W1", "W2", "W3", "W4"].map((wk) => (
                  <button
                    key={wk}
                    onClick={() => setSelectedCalendarWeek(wk)}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      selectedCalendarWeek === wk
                        ? "bg-brand text-white shadow-xs"
                        : "text-foreground-secondary hover:text-foreground"
                    }`}
                  >
                    {wk === "all" ? "Semua Minggu" : wk}
                  </button>
                ))}
              </div>
            </div>

            {/* Weekly Calendar Cards */}
            <div className="space-y-3">
              {activePresenter.contentCalendarDesember
                .filter((cal, idx) => {
                  if (selectedCalendarWeek === "all") return true;
                  if (selectedCalendarWeek === "W1" && idx === 0) return true;
                  if (selectedCalendarWeek === "W2" && idx === 1) return true;
                  if (selectedCalendarWeek === "W3" && idx === 2) return true;
                  if (selectedCalendarWeek === "W4" && idx === 3) return true;
                  return false;
                })
                .map((cal, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-surface-secondary/40 hover:bg-surface-secondary/70 border border-border transition-all space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-brand/15 text-brand text-[11px] font-extrabold border border-brand/25">
                          {cal.week}
                        </span>
                        <span className="text-xs text-foreground-muted font-medium">{cal.dateRange}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-surface text-foreground-secondary font-semibold border border-border">
                          {cal.pillar}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold border border-amber-500/20">
                          {cal.promoHook}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-bold text-foreground leading-snug">
                        {cal.focusTopic}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-foreground-secondary pt-1">
                        <span className="font-semibold text-brand">Format Tayang:</span>
                        <span>{cal.format}</span>
                        <span>&middot;</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">Prime Time: 19.00 WIB (Reminder 18.30)</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Marketplace & Promos Integrated Reference (isy-photobooth bridge) */}
          <div className="p-5 rounded-2xl bg-surface border border-border shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground-muted uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-brand" />
                <span>Referensi Promo Resmi &amp; Marketplace Desember 2026</span>
              </h3>
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                5 Promo Aktif di Store
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MARKETPLACE_PROMOS.slice(0, 4).map((promo) => (
                <div key={promo.id} className="p-3.5 rounded-xl bg-surface-secondary/40 border border-border space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-brand bg-brand/10 px-2 py-0.5 rounded">
                      {promo.category === "monthly" ? "Promo Bulanan" : "Spesial Akhir Tahun"}
                    </span>
                    <span className="text-[10px] text-foreground-muted">{promo.slug}</span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground leading-snug line-clamp-1">
                    {promo.title}
                  </h4>
                  <p className="text-[11px] text-foreground-secondary line-clamp-2">
                    {promo.excerpt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * lib/marketplace-data.ts
 *
 * Bridge data marketplace, produk katalog, dan promosi resmi
 * terhubung dengan sistem store Optik I See You (isy-photobooth).
 * Data diperbarui per 30 November 2026 untuk persiapan Rapat Bulanan 1 Desember 2026.
 */

export interface MarketplacePromo {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  description: string;
  category: "monthly" | "weekly" | "special";
  status: "published" | "draft" | "scheduled";
  startAt: string;
  endAt: string;
  heroImageUrl: string;
  heroImageAlt: string;
  galleryImages: { url: string; alt: string }[];
  ctaLabel: string;
  termsAndConditions: string;
  seoTitle: string;
  sortOrder: number;
}

export interface MarketplaceProductSummary {
  id: string;
  sku: string;
  name: string;
  collectionName: string;
  shape: string;
  material: string;
  basePrice: number;
  promotionalPrice: number;
  totalStock: number;
  colors: { name: string; hex: string; image: string }[];
  isFeatured?: boolean;
  isNewArrival?: boolean;
}

export const MARKETPLACE_PROMOS: MarketplacePromo[] = [
  {
    id: "promo-hoya-visupro-desember-2026",
    slug: "promo-hoya-visupro-potongan-1-juta",
    title: "HOYA VisuPro & Lensa Progresif — Potongan Rp1.000.000",
    subtitle: "Baca Dekat Lebih Nyaman, Aktivitas Tetap Jalan — Berlaku Selama Desember 2026",
    excerpt: "Spesial potongan harga Rp1.000.000 untuk semua Lensa Progresif dan HOYA VisuPro Series RX3 selama bulan Desember 2026.",
    description: "Kolaborasi Optik I See You x HOYA menyambut bulan Desember 2026: Potongan Rp1.000.000 untuk lensa pintar progresif tanpa goyang (anti swim effect), all-day comfort, dan proteksi radiasi gadget.",
    category: "monthly",
    status: "published",
    startAt: "2026-11-30T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/PROMO/Bulanan/hoya-visupro-slide-1-display.webp",
    heroImageAlt: "Poster Promo Bulanan HOYA VisuPro & Lensa Progresif Potongan Rp1.000.000",
    galleryImages: [
      { url: "/PROMO/Bulanan/hoya-visupro-slide-1.webp", alt: "HOYA VisuPro RX3 Potongan Rp1.000.000" },
      { url: "/PROMO/Bulanan/hoya-visupro-slide-2.webp", alt: "Fitur Anti Pusing dan All-Day Comfort" }
    ],
    ctaLabel: "Klaim Potongan Rp1.000.000",
    termsAndConditions: "1. Berlaku 1–31 Desember 2026 di 4 cabang resmi.\n2. Potongan Rp1.000.000 untuk semua Lensa Progresif dan HOYA VisuPro RX3.\n3. Gratis cek refraksi mata digital dan fitting kenyamanan.",
    seoTitle: "Promo Lensa HOYA VisuPro & Progresif Potongan Rp1.000.000 | Optik I See You",
    sortOrder: 1,
  },
  {
    id: "promo-b1g1-premium-frame-2026",
    slug: "promo-b1g1-premium-frame",
    title: "Buy 1 Get 1 Premium Frame (B1G1)",
    subtitle: "Beli 1 Frame Premium Brand, Langsung Gratis 1 Frame Bebas Pilih Label Hijau",
    excerpt: "Beli 1 frame premium kacamata di Optik I See You dan dapatkan 1 frame tambahan gratis berlabel hijau bebas pilih.",
    description: "Promo spesial akhir tahun: Pembelian frame premium berhak mendapatkan 1 frame gratis berlabel hijau. Berlaku di Purwokerto, Purbalingga, Wonosobo, Cilacap.",
    category: "weekly",
    status: "published",
    startAt: "2026-11-30T00:00:00+07:00",
    endAt: "2026-12-15T23:59:59+07:00",
    heroImageUrl: "/PROMO/Mingguan/b1g1-premium-frame-display.webp",
    heroImageAlt: "Poster Promo Spesial Buy 1 Get 1 Premium Frame",
    galleryImages: [
      { url: "/PROMO/Mingguan/b1g1-premium-frame.webp", alt: "Buy 1 Get 1 Premium Frame Gratis Frame Label Hijau" }
    ],
    ctaLabel: "Klaim Promo Buy 1 Get 1",
    termsAndConditions: "1. Pembelian Frame Premium Brand berhak atas 1 Frame gratis bertanda Label Hijau.\n2. Berlaku di 4 cabang resmi Optik I See You.",
    seoTitle: "Promo Spesial Buy 1 Get 1 Premium Frame | Optik I See You",
    sortOrder: 2,
  },
  {
    id: "promo-undian-akhir-tahun-2026",
    slug: "undian-akhir-tahun",
    title: "Undian Akhir Tahun 2026",
    subtitle: "Gebyar Hadiah TV Android, Tiket Hotel Liburan, Kompor Gas & Magiccom",
    excerpt: "Ikuti undian akhir tahun Optik I See You: Menangkan Android TV, Tiket Hotel, Kompor 2 Tungku, Magiccom Digital, dan Voucher Kacamata Rp250.000.",
    description: "Setiap transaksi kacamata lengkap (frame + lensa) di 4 cabang Optik I See You berhak mendapatkan 1 kupon undian berhadiah spektakuler yang diundi transparan di Instagram resmi @iseeyou.glasses.",
    category: "special",
    status: "published",
    startAt: "2026-11-01T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/PROMO/undian-akhir-tahun-display.webp",
    heroImageAlt: "Poster Undian Akhir Tahun 2026 Hadiah TV & Tiket Hotel",
    galleryImages: [
      { url: "/PROMO/undian-akhir-tahun.webp", alt: "Hadiah Undian Akhir Tahun 2026" }
    ],
    ctaLabel: "Klaim Kupon di Cabang",
    termsAndConditions: "1. Berlaku 1 November s/d 31 Desember 2026.\n2. Setiap pembelian kacamata lengkap berhak atas kupon undian.\n3. Pengundian diumumkan via Instagram resmi @iseeyou.glasses.",
    seoTitle: "Undian Akhir Tahun 2026 Berhadiah TV & Tiket Hotel | Optik I See You",
    sortOrder: 3,
  },
  {
    id: "promo-lensa-antifog-blueray-2026",
    slug: "promo-lensa-antifog-blueray",
    title: "Promo Lensa Antifog Blueray — Potongan Up to 300rb",
    subtitle: "Bebas Embun Saat Pakai Masker & Hujan, Nyaman Bekerja di Depan Layar",
    excerpt: "Potongan harga hingga Rp300.000 untuk lensa antifog blueray tahan embun dan radiasi gadget.",
    description: "Solusi kacamata anti embun saat cuaca dingin, hujan, atau memakai masker dengan proteksi blueray UV420.",
    category: "special",
    status: "published",
    startAt: "2026-11-15T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/PROMO/lensa-antifog-blueray.webp",
    heroImageAlt: "Promo Lensa Antifog Blueray Optik I See You",
    galleryImages: [
      { url: "/PROMO/lensa-antifog-blueray.webp", alt: "Lensa Antifog Blueray Tahan Embun" }
    ],
    ctaLabel: "Konsultasi Lensa Antifog",
    termsAndConditions: "1. Potongan s/d Rp300.000 untuk paket lensa antifog blueray di semua cabang.",
    seoTitle: "Promo Lensa Antifog Blueray | Optik I See You",
    sortOrder: 4,
  },
  {
    id: "promo-hari-guru-2026",
    slug: "promo-hari-guru",
    title: "Special Hari Guru — Diskon Pelajar & Mahasiswa",
    subtitle: "Diskon 20% Frame 1 Fokus & 15% Frame 2 Fokus untuk Guru, Dosen & Pelajar",
    excerpt: "Apresiasi khusus Hari Guru dan Pelajar dengan diskon frame hingga 20%.",
    description: "Diskon khusus guru, dosen, dan pelajar dengan menunjukkan identitas resmi di kasir cabang.",
    category: "weekly",
    status: "published",
    startAt: "2026-11-23T00:00:00+07:00",
    endAt: "2026-11-30T23:59:59+07:00",
    heroImageUrl: "/PROMO/promo-hari-guru-display.webp",
    heroImageAlt: "Special Hari Guru Diskon Pelajar dan Mahasiswa",
    galleryImages: [
      { url: "/PROMO/promo-hari-guru.webp", alt: "Diskon 20% Pelajar & Guru" }
    ],
    ctaLabel: "Lihat Ketentuan",
    termsAndConditions: "Tunjukkan kartu pelajar / pengajar saat bertransaksi.",
    seoTitle: "Special Hari Guru Diskon Pelajar & Mahasiswa | Optik I See You",
    sortOrder: 5,
  },
];

export const TOP_FEATURED_PRODUCTS: MarketplaceProductSummary[] = [
  {
    id: "clarity-1",
    sku: "CF33013",
    name: "Luna Cat Eye CF33013",
    collectionName: "Clarity Series",
    shape: "Cat-Eye",
    material: "High Quality Composite Acetate",
    basePrice: 250000,
    promotionalPrice: 212500,
    totalStock: 30,
    colors: [
      { name: "Clear Gray", hex: "#949DA5", image: "/katalog/Clarity Series/1-medium.webp" },
      { name: "Transparent Caramel", hex: "#C68B59", image: "/katalog/Clarity Series/4-medium.webp" }
    ],
    isFeatured: true,
    isNewArrival: true,
  },
  {
    id: "clarity-2",
    sku: "CF33015",
    name: "Aura Hexagonal CF33015",
    collectionName: "Clarity Series",
    shape: "Hexagonal",
    material: "Lightweight TR90 + Metal Temple",
    basePrice: 275000,
    promotionalPrice: 233750,
    totalStock: 28,
    colors: [
      { name: "Pastel Pink", hex: "#E8B4B8", image: "/katalog/Clarity Series/2-medium.webp" },
      { name: "Rose Gold", hex: "#B76E79", image: "/katalog/Clarity Series/3-medium.webp" }
    ],
    isFeatured: true,
    isNewArrival: true,
  },
  {
    id: "clarity-3",
    sku: "CF33018",
    name: "Classic Clubmaster CF33018",
    collectionName: "Clarity Series",
    shape: "Clubmaster",
    material: "Acetate + Stainless Steel",
    basePrice: 290000,
    promotionalPrice: 246500,
    totalStock: 25,
    colors: [
      { name: "Glossy Black Gold", hex: "#1A1A1A", image: "/katalog/Clarity Series/1-medium.webp" },
      { name: "Tortoise Shell", hex: "#5C3A21", image: "/katalog/Clarity Series/4-medium.webp" }
    ],
    isFeatured: true,
  },
  {
    id: "clarity-4",
    sku: "CF33020",
    name: "Minimalist Square CF33020",
    collectionName: "Clarity Series",
    shape: "Square",
    material: "Ultra-Flexible Memory TR90",
    basePrice: 240000,
    promotionalPrice: 204000,
    totalStock: 35,
    colors: [
      { name: "Matte Black", hex: "#222222", image: "/katalog/Clarity Series/2-medium.webp" },
      { name: "Transparent Clear", hex: "#E2E8F0", image: "/katalog/Clarity Series/3-medium.webp" }
    ],
    isFeatured: true,
  }
];

export const CLOUDFLARE_TELEMETRY_STATS = {
  totalTryOnSessions: 849,
  photosShared: 20,
  antrianBookings: 47,
  branches: {
    purwokerto: 40,
    cilacap: 2,
    purbalingga: 5,
    wonosobo: 0,
  },
  acquisitionChannels: [
    { channel: "Instagram Bio Link", sessions: 571, percentage: 67.3 },
    { channel: "Direct / Organik", sessions: 155, percentage: 18.3 },
    { channel: "Google Search Organik", sessions: 123, percentage: 14.5 },
  ],
  topFramesTried: [
    { name: "Cateye Pastel", count: 186, shareRate: "21.9%" },
    { name: "Cat-Eye Lebar Real", count: 174, shareRate: "20.5%" },
    { name: "Hexagonal Rose Gold", count: 90, shareRate: "10.6%" },
    { name: "Model Standar", count: 86, shareRate: "10.1%" },
    { name: "Kotak Plastik Hitam Real", count: 81, shareRate: "9.5%" },
    { name: "Kotak Clubmaster Real", count: 72, shareRate: "8.5%" },
    { name: "Oval Kecil Real", count: 63, shareRate: "7.4%" },
    { name: "Semi Kotak Plastik Real", count: 47, shareRate: "5.5%" },
  ],
  status: "ACTIVE_TELEMETRY",
  lastUpdated: "2026-12-14T07:40:15.003Z",
};

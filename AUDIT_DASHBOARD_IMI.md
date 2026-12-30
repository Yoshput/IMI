# Audit dashboard IMI

30 Desember 2026 · Verifikasi lokal pada build produksi Next.js 15.5.25 · Pembanding Git `7390695`

## Hasil build

| Route | First Load JS awal | Hasil | Penurunan |
| --- | ---: | ---: | ---: |
| /dashboard | 154 kB | 141 kB | 8,4% |
| /reports | 723 kB | 159 kB | 78,0% |
| /spreadsheet | 723 kB | 111 kB | 84,6% |
| /content | 701 kB | 130 kB | 81,5% |

Ukuran ini mengukur JavaScript awal menurut Next.js. Tile, font, data API, dan modul yang dimuat setelah interaksi dihitung terpisah. Spreadsheet tetap mengambil data detail setelah login. Dashboard hanya menerima ringkasan Sheets dan mengambil detail PIC saat diminta.

## Keputusan data

- Siklus terbaru mengikuti baris Sheets yang tersedia sampai tanggal WIB hari ini. Arsip bawaan berakhir di Siklus 17. Sinkronisasi saat pengujian memuat Siklus 20 yang masih berjalan. Perbandingan siklus berjalan dengan satu minggu penuh bersifat sementara.
- Hitungan Reels mengikuti aturan tab rekap tiga hari. Video harus punya judul dan tautan `/reel/`, dihitung per cabang berdasarkan tanggal unggah dan shortcode unik. Baris libur, tautan foto, entri tanpa tautan, dan duplikasi tidak dihitung. Hasilnya bisa berbeda dari angka lama di `executiveRecap`. Status PIC dihitung dari tanggal laporan sampai batas siklus dengan toleransi satu hari. Pengikut memakai catatan terakhir yang tersedia sampai batas itu.
- Cuaca terkini dipisahkan dari periode evaluasi. Tabel tujuh hari memakai tanggal yang sama untuk hujan Open-Meteo, Story pusat dan booking R2. Hari ini mencakup prakiraan. Indeks sensitivitas merupakan estimasi. Rerata harian dibandingkan hanya jika kedua kelompok memiliki data. Angka tersebut tidak membuktikan hubungan sebab akibat.
- Sesi try-on memakai tanggal modifikasi berkas R2 sebagai proksi. Booking memakai waktu pencatatan WIB setelah deduplikasi. Data tanpa cakupan ditandai N/A. Google Search Console memakai rentang tanggal terpilih dengan zona pelaporan Google. Tampilan Analytics lama tetap memisahkan estimasi.
- Alamat Lunar dari `features/aftersales/components/CustomerDetailModal.tsx` berada di Tegal Timur. [Respons BMKG untuk 33.76.01.1001](https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=33.76.01.1001) menunjukkan Pesurungan Kidul, Tegal Barat. Koordinat dari brief dipertahankan sebagai acuan kota. Rute memakai nama dan alamat toko. Belum ada pin etalase terkonfirmasi atau foto toko Lunar dalam aset yang diperiksa.

## Perubahan per file

### Peta dan dashboard

Nama komponen berikut berada di `features/dashboard/components/`.

| Berkas | Perubahan |
| --- | --- |
| BranchMap3D.tsx | MapLibre dinamis, OpenFreeMap, DEM Terrarium AWS, gedung, koneksi HQ, status hujan, kamera, inspektur dan daftar cadangan. |
| PerformanceHeader.tsx | Satu sumber cuaca bersama, prioritas hujan, tanggal WIB, akses spreadsheet sesuai siklus. |
| DashboardWeatherScene.tsx | Perubahan ukuran kanvas, ruang untuk toko pada ponsel, dan pengurangan gerak. |
| DashboardView.tsx | Pengaturan urutan berdasarkan peran, satu snapshot Sheets, data R2 bersama dan kondisi siklus kosong. |
| RoleWorkspaceBar.tsx | Pilihan peran dan siklus responsif, kontrol laporan dinonaktifkan jika belum ada data. |
| KpiMetricGroup.tsx | Angka utama dan selisih berdasarkan cabang serta siklus sebelumnya. |
| BranchResumeCard.tsx | Rekap lima cabang, tautan profil, kuota, dan booking. |
| SmartAnomalyAlerts.tsx | Peringatan sesuai periode dan keterangan laporan kosong. |
| ExecutiveSummaryModal.tsx | Data rapat dan WA dari periode terpilih, pemeriksaan enam PIC, cuaca terkini terpisah. |
| ContentPillarLeaderboard.tsx | Siklus aktif atau tiga siklus berurutan, peringkat dan rasio suka terhadap tayangan. |
| WeatherTrafficCorrelation.tsx | Pencocokan berdasarkan tanggal, kelompok hari hujan dan kering, indeks estimasi terpisah. |
| WebPhotoboothAndQueueResume.tsx | Rekap sesi dan booking, salin, ekspor PDF dan PPT per siklus, akses laporan bulanan. |
| AntrianTrackingCard.tsx | Rincian harian agregat. Simulasi, kode embed, dan data pribadi tidak ditampilkan di kartu. |
| BranchLocationsShowcase.tsx | Lima lokasi dengan alamat, PIC, dan keterangan foto yang tersedia. |

### Server, akses dan navigasi

| Berkas | Perubahan |
| --- | --- |
| `lib/branch-locations.ts` | Acuan tetap lima toko untuk cuaca dan peta. |
| `app/api/weather/route.ts` | Validasi pembacaan, pemilahan hujan, prakiraan BMKG, tanpa cuaca rekaan saat kedua penyedia gagal. |
| `lib/dashboard-snapshot.ts` | Agregat siklus, peringkat, PIC, Story dan pengikut dari baris harian. |
| `app/api/sync-sheets/route.ts` | Proyeksi landing, dashboard dan detail PIC, cache sementara terpisah dari arsip, akses terbatas dan penggabungan sinkronisasi paralel. |
| `lib/dashboard-traffic.ts` | Pengambilan R2 lintas bulan, paginasi dan agregasi harian. |
| `lib/cloudflare-r2.ts` | Penghapusan kunci akses bawaan. |
| `app/api/track-event/route.ts` | GET internal per siklus, POST pencatatan tetap terpisah. |
| `app/api/gsc/route.ts` | Search Analytics API dengan kredensial server dan keadaan belum dikonfigurasi. |
| `lib/auth.ts` | Kata sandi dari environment, sesi bertanda tangan dengan kedaluwarsa delapan jam. |
| `app/api/auth-guard/route.ts` | Validasi konfigurasi dan respons sesi tanpa cache. |
| `components/shared/WorkspaceAccessGate.tsx` | Verifikasi cookie dan muat ulang setelah login. Preferensi cabang hanya untuk navigasi. |
| `components/shared/SensitiveGate.tsx` | Muat ulang data server setelah membuka laporan. |
| `app/dashboard/page.tsx` dan `app/reports/page.tsx` | Pemeriksaan sesi sebelum pengiriman data server. |
| `app/layout.tsx` dan `app/globals.css` | Poppins dan Playfair Display via next/font, gaya marker dan fokus keyboard. |
| `app/roadmap-preview/page.tsx` | Pengalihan ke dashboard. |
| `components/shared/AppNav.tsx` dan `components/shared/CommandPalette.tsx` | Breakpoint navigasi dan nilai opacity Tailwind. |
| `lib/cadence-config.ts` | Pembersihan referensi PIC lama. |
| `.env.example` | Daftar konfigurasi server tanpa nilai rahasia. |
| `package.json` dan `package-lock.json` | MapLibre, Google Auth, cakupan lint dan tes dashboard. |
| `lib/__tests__/run-dashboard-tests.ts` | Pemeriksaan agregat, tanggal, PIC dan arsip sebaris dengan snapshot. |

### Halaman terkait

| Berkas | Perubahan |
| --- | --- |
| `app/spreadsheet/page.tsx` dan `features/sheets/components/SpreadsheetHubView.tsx` | Data diambil setelah autentikasi dan kode tab dimuat saat dibuka. |
| `features/sheets/components/ThreeDayCadenceRecap.tsx` | Sinkronisasi periode dari URL, siklus berjalan, sumber cache Instagram dari respons Sheets. |
| `features/sheets/components/PicSubmissionBanner.tsx` | Status, pengingat WA, sinkronisasi manual dan detail berdasarkan siklus. |
| `features/analytics/components/GscClickReport.tsx` | Laporan siklus dan penanda estimasi pada tampilan lama. |
| `features/content/components/ContentView.tsx` | Konten awal dari API dan pemuatan sesuai tab. |
| `features/reports/components/ReportBuilderView.tsx` | Data mingguan dari server dan laporan bulanan dinamis. |
| `features/landing/components/LandingView.tsx` | Proyeksi data publik dan pencegahan fetch saat redirect. |
| `CommunicationCenterView.tsx`, `CompetitorRadarView.tsx`, `ReportEditorialDocument.tsx` | Perbaikan karakter JSX. |
| `KolRadarView.tsx`, `MerchantProposalDocument.tsx`, `SponsorProposalDocument.tsx`, `SocialBladeTracker.tsx`, `SocialBladeView.tsx` | Penanganan gambar melalui Next Image. |
| `VenueCompareView.tsx` | Pembaruan pilihan awal tanpa dependensi hook yang hilang. |

## Verifikasi dan batasan

- `npm run test` lulus untuk Venue, Spreadsheet/Cadence dan Dashboard. `npm run typecheck`, `npm run lint`, `npm run build` serta `git diff --check` lulus.
- Chrome lokal pada 360, 390, 768, 1024, 1280 dan 1440 px. Lebar dokumen sesuai viewport. Lima fase suasana, mode gelap, fallback tanpa WebGL, empat peran, pergantian siklus, siklus kosong, login dan redirect diuji. Label peta pada posisi awal tidak bertumpuk di 360 dan 1440 px.
- Tinjauan visual lulus untuk warna, tipografi, hierarki, panel, ikon, teks, pengurangan gerak dan responsivitas pada sampel yang diuji. Pemeriksaan aksesibilitas terbatas pada tampilan, kontrol, fokus dan reduced motion. Belum ada audit pembaca layar atau perangkat fisik.
- Pengujian memakai Chrome headless dengan SwiftShader. Driver mencatat peringatan kinerja ReadPixels saat pengambilan gambar. Permintaan tile yang sudah di luar viewport dapat dibatalkan saat kamera berpindah. Tidak ditemukan error hidrasi pada skenario uji.
- Belum dilakukan deployment, uji akun GSC produksi, pengiriman WA, uji ekspor di aplikasi Office, atau audit keamanan menyeluruh untuk semua route lama.

## Persiapan Hostinger

1. Atur `AUTH_SECRET` baru, `WORKSPACE_ACCESS_PASSWORD`, `FINANCE_ACCESS_PASSWORD` dan `REPORTS_ACCESS_PASSWORD` di lingkungan server. Login membutuhkan konfigurasi tersebut. Sesi lama perlu login ulang. Alias lama dimigrasikan hanya ke `.env.local` yang diabaikan Git. Biarkan alias kosong di produksi.
2. Rotasi akses R2 dan kata sandi yang pernah masuk riwayat Git. Masukkan konfigurasi R2 sesuai `.env.example`. Jangan mempublikasikan kredensial server.
3. Konfigurasikan `GSC_CLIENT_EMAIL`, `GSC_PRIVATE_KEY` dan `GSC_SITE_URL` serta berikan akses baca pada properti Google. Bila memakai webhook Sheets, samakan `SYNC_SECRET` dan kirim lewat header Authorization Bearer.
4. Pastikan proses Node dapat menulis ke direktori sementara dan mengakses penyedia data. Cache sementara bisa hilang saat restart. Arsip Git tetap dipakai jika sinkronisasi gagal. Verifikasi domain dan login setelah deployment.

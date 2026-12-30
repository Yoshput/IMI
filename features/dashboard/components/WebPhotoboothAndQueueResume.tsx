import { useState } from "react";
import type { DailyTraffic } from "@/lib/dashboard-traffic";
import { AntrianTrackingCard } from "./AntrianTrackingCard";

export function WebPhotoboothAndQueueResume({
  daily,
  cycle,
  refresh,
}: {
  daily: DailyTraffic[];
  cycle: number;
  refresh: () => void;
}) {
  const [notice, setNotice] = useState("");
  const total = (key: "sessions" | "bookings") =>
    daily.some((d) => d[key] != null)
      ? daily.reduce((n, d) => n + (d[key] ?? 0), 0).toLocaleString("id-ID")
      : "N/A";
  const recap = `Siklus ${cycle} · R2 · Sesi try-on ${total("sessions")} · Booking ${total("bookings")}`;
  async function download(pdf: boolean) {
    try {
      const rows = [
        ["Tanggal WIB", "Sesi try-on", "Booking"],
        ...daily.map((d) => [
          d.date,
          String(d.sessions ?? "N/A"),
          String(d.bookings ?? "N/A"),
        ]),
      ];
      if (pdf) {
        const { jsPDF } = await import("jspdf");
        const doc = new jsPDF();
        doc.text(recap, 15, 20);
        rows.forEach((r, i) =>
          r.forEach((cell, j) => doc.text(cell, 15 + j * 60, 40 + i * 10)),
        );
        doc.save("web-" + cycle + ".pdf");
      } else {
        const { default: Slides } = await import("pptxgenjs");
        const doc = new Slides(),
          slide = doc.addSlide();
        slide.addText(recap, { x: 0.4, y: 0.3, w: 9, fontSize: 16 });
        slide.addTable(
          rows.map((row) => row.map((text) => ({ text }))),
          { x: 0.4, y: 0.7, w: 9, fontSize: 13 },
        );
        await doc.writeFile({ fileName: "web-" + cycle + ".pptx" });
      }
    } catch {
      setNotice("Ekspor gagal. Coba lagi.");
    }
  }
  return (
    <section className="rounded-container border border-border bg-surface p-5">
      <h2 className="font-semibold text-lg">Photobooth dan antrean</h2>
      <p className="text-xs text-foreground-secondary">
        Cloudflare R2 · Siklus {cycle} ·{" "}
        {daily.filter((d) => d.sessions !== null || d.bookings !== null).length}
        /7 hari tersedia
      </p>
      <div className="grid grid-cols-2 gap-3 py-4 text-sm">
        {["sessions", "bookings"].map((k, i) => (
          <div key={k}>
            {i ? "Booking unik" : "Sesi try-on"}
            <strong className="block text-2xl">
              {total(i ? "bookings" : "sessions")}
            </strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 text-xs underline">
        <button onClick={refresh}>Muat ulang</button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(recap);
              setNotice("Rekap disalin");
            } catch {
              setNotice("Tidak bisa menyalin rekap");
            }
          }}
        >
          Salin rekap
        </button>
        <button onClick={() => download(true)}>PDF</button>
        <button onClick={() => download(false)}>PPT</button>
        <a href="/reports">Laporan bulanan</a>
      </div>
      <span role="status" className="text-xs">
        {notice}
      </span>
      <AntrianTrackingCard daily={daily} />
    </section>
  );
}

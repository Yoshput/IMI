import type { DailyTraffic } from "@/lib/dashboard-traffic";
export function AntrianTrackingCard({ daily }: { daily: DailyTraffic[] }) {
  return (
    <details className="mt-4 border-t border-border pt-3 text-sm">
      <summary className="cursor-pointer font-medium">
        Rincian sesi dan antrean harian
      </summary>
      <table className="mt-3 w-full text-xs text-right tabular-nums">
        <thead>
          <tr>
            <th className="text-left">Tanggal WIB</th>
            <th>Sesi</th>
            <th>Booking unik</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((d) => (
            <tr key={d.date} className="border-t border-border">
              <td className="text-left py-2">{d.date}</td>
              <td>{d.sessions ?? "N/A"}</td>
              <td>{d.bookings ?? "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-foreground-secondary">
        Sesi dihitung dari berkas try-on menurut waktu modifikasi terakhir.
        Booking dihitung setelah deduplikasi, berdasarkan waktu pencatatan.
      </p>
    </details>
  );
}

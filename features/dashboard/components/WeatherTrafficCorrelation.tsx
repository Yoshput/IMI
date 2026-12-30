import { useState } from "react";
import type { BranchWeatherEntry } from "@/app/api/weather/route";
import type { StoryDailyPoint } from "@/lib/dashboard-snapshot";
import type { DailyTraffic } from "@/lib/dashboard-traffic";
import { ALL_BRANCH_LOCATIONS as stores } from "@/lib/branch-locations";

export function WeatherTrafficCorrelation({
  weatherBranches,
  storyDaily,
  daily,
  cycle,
}: {
  weatherBranches: BranchWeatherEntry[];
  storyDaily: StoryDailyPoint[];
  daily: DailyTraffic[];
  cycle: number;
}) {
  const [id, select] = useState("purwokerto");
  const series = (
    weatherBranches.find((b) => b.branchId === id)?.dailyHistory || []
  ).map((p) => {
    const web = daily.find((d) => d.date === p.date);
    const story =
      id === "purwokerto" ? storyDaily.find((d) => d.date === p.date) : null;
    const rain = p.precipitationMm;
    return {
      date: p.date,
      rain,
      bookings: web?.bookings == null ? null : (web.branches[id] ?? 0),
      stories: story?.stories,
      sensitivity: rain >= 20 ? 56 : rain >= 10 ? 72 : rain >= 2 ? 86 : 100,
    };
  });
  const overlap = series.filter(
    (d) => d.bookings != null || d.stories != null,
  ).length;
  // Compare observed daily averages only where both weather groups have matching records.
  function compare(key: "bookings" | "stories") {
    const valid = series.filter((d) => d[key] != null);
    const wet = valid.filter((d) => d.rain >= 1);
    const dry = valid.filter((d) => d.rain < 1);
    const avg = (rows: typeof valid) =>
      (
        rows.reduce((sum, d) => sum + (d[key] ?? 0), 0) / rows.length
      ).toLocaleString("id-ID", { maximumFractionDigits: 1 });
    if (!wet.length || !dry.length) return null;
    return (
      <p className="text-xs mt-2">
        {key === "bookings" ? "Booking" : "Story"} per hari · {avg(wet)} saat
        hujan ≥1 mm ({wet.length} hari) dan {avg(dry)} di bawah 1 mm (
        {dry.length} hari).
      </p>
    );
  }
  const max = Math.max(1, ...series.map((d) => d.rain));
  return (
    <section className="rounded-container border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-semibold">Hujan dan aktivitas</h2>
        <select
          className="text-xs rounded-lg bg-surface-secondary p-2"
          value={id}
          onChange={(e) => select(e.target.value)}
          aria-label="Cabang cuaca"
        >
          {stores.map((s) => (
            <option key={s.code} value={s.branchId}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-foreground-secondary mt-2">
        Open-Meteo · 7 hari terakhir termasuk prakiraan hari ini
      </p>
      {series.length ? (
        <>
          <table className="text-xs text-right tabular-nums w-full my-3">
            <thead>
              <tr>
                <th className="text-left">Tgl</th>
                <th>mm</th>
                <th>Booking</th>
                {id === "purwokerto" && <th>Story</th>}
                <th>Indeks</th>
              </tr>
            </thead>
            <tbody>
              {series.map((d) => (
                <tr key={d.date} className="border-t border-border">
                  <td className="text-left py-3">
                    {d.date.slice(5).split("-").reverse().join("/")}
                  </td>
                  <td className="relative">
                    <span
                      className="absolute bottom-1 right-0 h-1 rounded bg-sky-500"
                      style={{ width: (d.rain / max) * 100 + "%" }}
                    />
                    {d.rain}
                  </td>
                  <td>{d.bookings ?? "N/A"}</td>
                  {id === "purwokerto" && <td>{d.stories ?? "N/A"}</td>}
                  <td>{d.sensitivity}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs leading-relaxed">
            Siklus {cycle} ·{" "}
            {overlap
              ? overlap + " hari beririsan dengan data aktual."
              : "Belum ada tanggal dengan data aktivitas yang beririsan."}{" "}
            Booking dari R2, Story dari Sheets Purwokerto. N/A berarti data
            tidak tersedia.
          </p>
          {compare("bookings")}
          {compare("stories")}
          <p className="text-xs text-foreground-secondary mt-2">
            Indeks sensitivitas adalah estimasi, bukan jumlah pengunjung. Skor
            100, 86, 72 dan 56 untuk hujan di bawah 2, mulai 2, 10 dan 20 mm.
          </p>
        </>
      ) : (
        <p className="text-sm mt-4">
          Riwayat hujan belum tersedia untuk cabang ini.
        </p>
      )}
    </section>
  );
}

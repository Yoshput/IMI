import type { CycleSnapshot } from "@/lib/dashboard-snapshot";
import type { DailyTraffic } from "@/lib/dashboard-traffic";
import { useBranch } from "@/context/BranchContext";

export function BranchResumeCard({
  cycle,
  daily,
}: {
  cycle: CycleSnapshot;
  daily: DailyTraffic[];
}) {
  const { selectedBranchId, setSelectedBranchId } = useBranch();
  return (
    <section
      data-tour="campaign-table"
      className="rounded-container border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
        <h2 className="text-lg font-semibold">
          Kinerja cabang · Siklus {cycle.cycleNumber}
        </h2>
        <button
          className="text-xs underline"
          onClick={() => setSelectedBranchId("all")}
        >
          Semua cabang
        </button>
      </div>
      {cycle.branchMapStats.map((b) => {
        const bookings = daily.some((d) => d.bookings !== null)
          ? daily.reduce((sum, d) => sum + (d.branches[b.branchId] ?? 0), 0)
          : null;
        return (
          <div
            key={b.code}
            className={
              "grid grid-cols-2 items-center sm:grid-cols-[2fr_repeat(4,1fr)] gap-3 border-t border-border py-3 text-sm " +
              (selectedBranchId === b.branchId ? "bg-surface-secondary" : "")
            }
          >
            <div className="col-span-2 sm:col-span-1">
              <button
                className="font-semibold hover:underline"
                onClick={() => setSelectedBranchId(b.branchId)}
              >
                {b.label}
              </button>
              <a
                href={"https://www.instagram.com/" + b.igHandle.slice(1) + "/"}
                target="_blank"
                rel="noreferrer"
                className="block text-xs text-foreground-secondary hover:underline"
              >
                {b.igHandle}
              </a>
            </div>
            {[
              ["Reels", b.reelsCount + " / " + b.targetQuota],
              [
                "Tayangan",
                b.views
                  ? b.views.toLocaleString("id-ID")
                  : b.reelsCount > 0
                    ? "Menunggu H+3"
                    : "—",
              ],
              ["Dievaluasi", b.evaluated],
              ["Booking", bookings ?? "—"],
            ].map(([label, v]) => (
              <div key={label} className="tabular-nums font-semibold">
                <span className="block text-xs font-normal text-foreground-secondary">
                  {label}
                </span>
                {v}
              </div>
            ))}
          </div>
        );
      })}
      <p className="text-xs text-foreground-secondary">
        Reels unik dengan tautan /reel/ di Sheets dan booking R2 berdasarkan
        waktu pencatatan WIB. Tayangan hanya mencakup angka yang tercatat.
      </p>
    </section>
  );
}

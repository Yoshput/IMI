import type { CycleSnapshot } from "@/lib/dashboard-snapshot";

function metrics(c: CycleSnapshot, id: string) {
  const rows = c.branchMapStats.filter(
    (b) => id === "all" || b.branchId === id,
  );
  const followers = rows.every((b) => b.followers > 0)
    ? rows.reduce((sum, b) => sum + b.followers, 0)
    : null;
  const branch = rows[0];
  const pwt = id === "all" || id === "purwokerto";
  return [
    ["Reels terbit", rows.reduce((s, b) => s + b.reelsCount, 0)],
    ["Pengikut Instagram", followers],
    pwt
      ? ["Story Purwokerto", c.storyDaily.length ? c.totalStories : null]
      : ["Reels dievaluasi", branch.evaluated],
    pwt
      ? ["DM Purwokerto", c.storyDaily.length ? c.totalDm : null]
      : ["Likes tercatat", branch.likes],
  ] as const;
}
export function KpiMetricGroup({
  cycle,
  previous,
  id,
}: {
  cycle: CycleSnapshot;
  previous?: CycleSnapshot;
  id: string;
}) {
  const before = previous && metrics(previous, id);
  const scope = cycle.branchMapStats.find((b) => b.branchId === id);
  const quota = scope?.targetQuota ?? 14;
  const isRunning = cycle.cutoff < cycle.endDate;
  return (
    <section data-tour="kpi-metrics" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="text-lg font-semibold">
          {scope?.label ?? "Kinerja jaringan"} · Siklus {cycle.cycleNumber}
        </h2>
        <span className="text-xs text-foreground-secondary">
          Google Sheets · {cycle.startDate} - {cycle.cutoff}
        </span>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-px bg-surface-secondary border border-border overflow-hidden rounded-container">
        {metrics(cycle, id).map(([label, v], i) => {
          const old = before?.[i][1];
          const diff =
            typeof old === "number" && typeof v === "number" ? v - old : null;
          const isMissingStory =
            v === null &&
            (label === "Story Purwokerto" || label === "DM Purwokerto");
          return (
            <div
              key={label}
              className={
                "min-w-0 p-3 sm:p-5 " +
                (i ? "bg-surface" : "bg-[#124734] text-white")
              }
            >
              <div className="text-xs font-medium">{label}</div>
              <div className="mt-2 text-[clamp(1.35rem,3vw,2.4rem)] font-semibold tracking-tight tabular-nums">
                {v !== null
                  ? v.toLocaleString("id-ID")
                  : isMissingStory
                    ? "0"
                    : "—"}
                {!i && (
                  <span className="text-base font-medium text-emerald-100">
                    {" "}
                    / {quota}
                  </span>
                )}
              </div>
              <p
                className={
                  "mt-1 text-xs " +
                  (!i ? "text-emerald-100" : "text-foreground-secondary")
                }
              >
                {diff !== null
                  ? (diff > 0 ? "+" : "") +
                    diff.toLocaleString("id-ID") +
                    " vs Siklus " +
                    (cycle.cycleNumber - 1)
                  : isMissingStory
                    ? isRunning
                      ? `Belum masuk di Siklus ${cycle.cycleNumber}`
                      : "Belum ada laporan Story"
                    : "Tanpa pembanding"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

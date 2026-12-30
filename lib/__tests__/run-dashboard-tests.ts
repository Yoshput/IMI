import assert from "node:assert/strict";
import { getDashboardServerSnapshot } from "../dashboard-snapshot";
import { ALL_BRANCH_LOCATIONS } from "../branch-locations";
import history from "../real-sheets-data.json";

const before = JSON.stringify(history);
const dashboard = getDashboardServerSnapshot(history);
assert.equal(
  JSON.stringify(history),
  before,
  "Historical rows must be read only",
);
assert.equal(ALL_BRANCH_LOCATIONS.length, 5);
assert.equal(new Set(ALL_BRANCH_LOCATIONS.map((s) => s.bmkgAdm4)).size, 5);
for (const n of [14, 15, 16, 17]) {
  const cycle = dashboard.cycles[n];
  assert.equal(cycle.branchMapStats.length, 5);
  assert.equal(cycle.picTracker.length, 6);
  assert.ok(
    cycle.picTracker.every(
      (p) =>
        !p.latestDate ||
        (p.latestDate >= cycle.startDate && p.latestDate <= cycle.endDate),
    ),
  );
  assert.ok(
    cycle.storyDaily.every(
      (s) => s.date >= cycle.startDate && s.date <= cycle.endDate,
    ),
  );
  assert.ok(
    cycle.topReels.every(
      (r) =>
        r.uploadDate >= cycle.startDate &&
        r.uploadDate <= cycle.endDate &&
        r.reelsLink.includes("/reel/"),
    ),
  );
  assert.equal(
    cycle.totalReels,
    cycle.branchMapStats.reduce((n, b) => n + b.reelsCount, 0),
  );
  assert.equal(
    cycle.totalReels,
    cycle.pillars.reduce((n, p) => n + p.count, 0),
  );
  assert.ok(cycle.branchMapStats.every((b) => b.followerDate <= cycle.endDate));
  assert.equal(
    cycle.branchMapStats.find((b) => b.code === "PBG")?.pic,
    "Dinda",
  );
}
assert.equal(dashboard.cycles[16].totalStories, 124);
assert.equal(dashboard.cycles[17].totalDm, 39);
assert.equal(dashboard.cycles[dashboard.latest + 1], undefined);
assert.ok(!JSON.stringify(dashboard).includes("formPengajuan"));
console.log(
  "Dashboard snapshot OK",
  dashboard.availableDataCycles,
  "bytes",
  Buffer.byteLength(JSON.stringify(dashboard)),
);

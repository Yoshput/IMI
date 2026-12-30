import realSheetsData from "@/lib/real-sheets-data.json";
import { ACTUAL_HEADLINE_METRICS, ACTUAL_PRIORITY_ISSUES } from "@/lib/actual-marketing-data";
import type { MetricRecord, PriorityIssue } from "@/types";
import type { PicTrackerItem } from "@/features/sheets/components/PicDetailModal";

export interface SlimReelItem {
  branch: string;
  sheetKey: string;
  pic: string;
  date: string;
  uploadDate: string;
  title: string;
  pillar: string;
  viewers: number;
  likes: number;
  reelsLink: string;
  tiktokLink: string;
  isEvaluated: boolean;
}

export interface PillarStat {
  pillar: string;
  count: number;
  totalViews: number;
  totalLikes: number;
  avgViews: number;
  avgLikes: number;
  avgEr: number;
}

export interface BranchMapStats {
  branchId: string;
  code: string;
  sheetKey: string;
  label: string;
  pic: string;
  igHandle: string;
  followers: number;
  reelsCount: number;
  targetQuota: number;
  views: number;
  likes: number;
  evaluated: number;
  lastRecordedDate: string;
  isPicUpToDate: boolean;
  daysBehind: number;
}

export interface CycleSnapshot {
  cycleNumber: number;
  id: string;
  startDate: string;
  endDate: string;
  totalReels: number;
  totalStories: number;
  totalDm: number;
  reels: SlimReelItem[];
  bySheetKey: Record<
    string,
    { count: number; views: number; likes: number; evaluated: number }
  >;
  unevaluatedCount: number;
  pillars: PillarStat[];
  topReels: SlimReelItem[];
}

export interface StoryDailyPoint {
  date: string;
  stories: number;
  dm: number;
  maxViewers: number;
}

export interface DashboardServerSnapshot {
  syncTimestamp: string;
  sourceUrl: string;
  headlineMetrics: MetricRecord[];
  priorityIssues: PriorityIssue[];
  picTracker: PicTrackerItem[];
  spreadsheetFollowersByBranch: Record<
    string,
    { branchName?: string; city?: string; followers: number; lastRecordedDate?: string; pic?: string }
  >;
  networkTotals: { instagram: number; tiktok: number };
  cycles: Record<number, CycleSnapshot>;
  availableDataCycles: number[];
  branchMapStats: BranchMapStats[];
  storyDaily: StoryDailyPoint[];
  combinedPillars: PillarStat[];
}

const BRANCH_META = [
  {
    branchId: "purwokerto",
    code: "PWT",
    sheetKey: "Rekap PWT",
    label: "Purwokerto",
    pic: "Ilya & Nuha",
    igHandle: "@iseeyou.glasses",
    targetQuota: 4,
  },
  {
    branchId: "purbalingga",
    code: "PBG",
    sheetKey: "Rekap PBG",
    label: "Purbalingga",
    pic: "Dinda",
    igHandle: "@iseeyou.purbalingga",
    targetQuota: 3,
  },
  {
    branchId: "cilacap",
    code: "CLP",
    sheetKey: "Rekap CLP",
    label: "Cilacap",
    pic: "Intan",
    igHandle: "@iseeyou.cilacap",
    targetQuota: 2,
  },
  {
    branchId: "wonosobo",
    code: "WNS",
    sheetKey: "Rekap WNS",
    label: "Wonosobo",
    pic: "Izza",
    igHandle: "@iseeyou.wonosobo",
    targetQuota: 2,
  },
  {
    branchId: "lunar_tegal",
    code: "TGL",
    sheetKey: "Rekap TGL",
    label: "Lunar Tegal",
    pic: "Amanda",
    igHandle: "@lunareyewear.co",
    targetQuota: 3,
  },
];

function computePillars(reels: SlimReelItem[]): PillarStat[] {
  const map = new Map<
    string,
    { count: number; totalViews: number; totalLikes: number; evalCount: number }
  >();
  for (const r of reels) {
    const key = (r.pillar || "Lainnya").trim() || "Lainnya";
    const entry = map.get(key) || { count: 0, totalViews: 0, totalLikes: 0, evalCount: 0 };
    entry.count += 1;
    entry.totalViews += r.viewers;
    entry.totalLikes += r.likes;
    if (r.viewers > 0) entry.evalCount += 1;
    map.set(key, entry);
  }
  return Array.from(map.entries())
    .map(([pillar, v]) => {
      const denom = v.evalCount || v.count || 1;
      const avgViews = Math.round(v.totalViews / denom);
      const avgLikes = Math.round(v.totalLikes / denom);
      const avgEr =
        v.totalViews > 0 ? Math.round((v.totalLikes / v.totalViews) * 10000) / 100 : 0;
      return {
        pillar,
        count: v.count,
        totalViews: v.totalViews,
        totalLikes: v.totalLikes,
        avgViews,
        avgLikes,
        avgEr,
      };
    })
    .sort((a, b) => b.totalViews - a.totalViews || b.count - a.count);
}

function slimReel(r: any): SlimReelItem {
  return {
    branch: String(r?.branch || ""),
    sheetKey: String(r?.sheetKey || ""),
    pic: String(r?.pic || ""),
    date: String(r?.date || "").slice(0, 10),
    uploadDate: String(r?.uploadDate || r?.date || "").slice(0, 10),
    title: String(r?.title || r?.reelsTitle || r?.secondTitle || "Tanpa Judul").slice(0, 120),
    pillar: String(r?.pillar || r?.contentPillar || "Lainnya"),
    viewers: Number(r?.viewers) || 0,
    likes: Number(r?.likes) || 0,
    reelsLink: String(r?.reelsLink || ""),
    tiktokLink: String(r?.tiktokLink || ""),
    isEvaluated: Boolean(r?.isEvaluated),
  };
}

function buildCycleSnapshot(cycleNum: number, periodObj: any): CycleSnapshot {
  const startDate = String(periodObj?.startDate || "");
  const endDate = String(periodObj?.endDate || "");
  const rawReels: any[] = Array.isArray(periodObj?.allWeeklyReels) ? periodObj.allWeeklyReels : [];
  const slimmed = rawReels.map(slimReel);

  const bySheetKey: CycleSnapshot["bySheetKey"] = {};
  let unevaluatedCount = 0;

  for (const r of slimmed) {
    const ud = r.uploadDate || r.date;
    if (startDate && endDate && (ud < startDate || ud > endDate)) continue;
    const prev = bySheetKey[r.sheetKey] || { count: 0, views: 0, likes: 0, evaluated: 0 };
    prev.count += 1;
    prev.views += r.viewers;
    prev.likes += r.likes;
    if (r.isEvaluated) prev.evaluated += 1;
    else unevaluatedCount += 1;
    bySheetKey[r.sheetKey] = prev;
  }

  const topReels = [...slimmed]
    .sort((a, b) => b.viewers - a.viewers || b.likes - a.likes)
    .slice(0, 6);

  return {
    cycleNumber: cycleNum,
    id: `cycle-${cycleNum}`,
    startDate,
    endDate,
    totalReels: Number(periodObj?.totalReelsUploaded) || Object.values(bySheetKey).reduce((s, x) => s + x.count, 0),
    totalStories: Number(periodObj?.totalStoriesUploaded) || 0,
    totalDm: Number(periodObj?.totalDmInquiries) || 0,
    reels: slimmed.slice(0, 40),
    bySheetKey,
    unevaluatedCount,
    pillars: computePillars(slimmed),
    topReels,
  };
}

/**
 * Computes a compact (~20 KB) server-side snapshot of the 3.32 MB real-sheets-data.json
 * so the browser NEVER downloads the multi-megabyte raw spreadsheet JSON on /dashboard!
 */
export function getDashboardServerSnapshot(): DashboardServerSnapshot {
  const raw: any = realSheetsData;
  const execRecap = raw?.executiveRecap || {};
  const periods = execRecap?.periods || {};
  const spFollowers = execRecap?.spreadsheetFollowersByBranch || {};
  const picTracker: PicTrackerItem[] = Array.isArray(raw?.picTracker) ? raw.picTracker : [];

  const cycles: Record<number, CycleSnapshot> = {};
  const availableDataCycles: number[] = [];
  for (const num of [14, 15, 16, 17]) {
    const pObj = periods[`cycle${num}`];
    if (pObj) {
      cycles[num] = buildCycleSnapshot(num, pObj);
      availableDataCycles.push(num);
    }
  }

  // Combine reels across cycles 15-17 for richer content pillar leaderboard
  const combinedReels: SlimReelItem[] = [15, 16, 17].flatMap((n) => cycles[n]?.reels || []);
  const combinedPillars = computePillars(combinedReels);

  const c17 = cycles[17];
  const branchMapStats: BranchMapStats[] = BRANCH_META.map((meta) => {
    const f = spFollowers[meta.code] || {};
    const agg = c17?.bySheetKey[meta.sheetKey] || { count: 0, views: 0, likes: 0, evaluated: 0 };
    const picEntry = picTracker.find((p) => p.sheetKey === meta.sheetKey);
    return {
      branchId: meta.branchId,
      code: meta.code,
      sheetKey: meta.sheetKey,
      label: meta.label,
      pic: meta.pic,
      igHandle: meta.igHandle,
      followers: Number(f.followers) || 0,
      reelsCount: agg.count,
      targetQuota: meta.targetQuota,
      views: agg.views,
      likes: agg.likes,
      evaluated: agg.evaluated,
      lastRecordedDate: String(picEntry?.latestDate || f.lastRecordedDate || c17?.endDate || ""),
      isPicUpToDate: Boolean(picEntry?.isUpToDate),
      daysBehind: Number(picEntry?.daysBehind) || 0,
    };
  });

  // Extract last 14 daily story points for weather/traffic trend context
  const rawStories: any[] = Array.isArray(raw?.storyData) ? raw.storyData : [];
  const storyDaily: StoryDailyPoint[] = rawStories
    .slice(-14)
    .map((s) => ({
      date: String(s?.reportDate || s?.timestamp || "").slice(0, 10),
      stories: Number(s?.storiesUploaded) || 0,
      dm: Number(s?.dmInquiries) || 0,
      maxViewers: Number(s?.maxViewers) || 0,
    }))
    .filter((s) => Boolean(s.date));

  return {
    syncTimestamp: String(raw?.syncTimestamp || ""),
    sourceUrl: String(raw?.sourceUrl || ""),
    headlineMetrics: ACTUAL_HEADLINE_METRICS,
    priorityIssues: ACTUAL_PRIORITY_ISSUES,
    picTracker,
    spreadsheetFollowersByBranch: spFollowers,
    networkTotals: execRecap?.latestTotalNetworkFollowers || {
      instagram: 242653,
      tiktok: 91092,
    },
    cycles,
    availableDataCycles,
    branchMapStats,
    storyDaily,
    combinedPillars,
  };
}

import { extractCanonicalShortcode } from "./instagram-utils";
import realSheetsData from "@/lib/real-sheets-data.json";
import {
  computeCycleByNumber,
  getCalendarCycleNumber,
  getWibToday,
} from "./cadence-config";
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
  tiktok: number | null;
  followerDate: string;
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
  branchMapStats: BranchMapStats[];
  picTracker: PicTrackerItem[];
  storyDaily: StoryDailyPoint[];
  cutoff: string;
  combinedPillars: PillarStat[];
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
  cycles: Record<number, CycleSnapshot>;
  availableDataCycles: number[];
  latest: number;
}

const firstReportDate = computeCycleByNumber(1).startDate;
const BRANCH_META = [
  {
    branchId: "purwokerto",
    code: "PWT",
    sheetKey: "Rekap PWT",
    label: "Purwokerto",
    pic: "Ilya (Reels) & Nuha (Story)",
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
    const entry = map.get(key) || {
      count: 0,
      totalViews: 0,
      totalLikes: 0,
      evalCount: 0,
    };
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
        v.totalViews > 0
          ? Math.round((v.totalLikes / v.totalViews) * 10000) / 100
          : 0;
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

type Raw = Pick<
  typeof realSheetsData,
  "syncTimestamp" | "sourceUrl" | "picTracker"
> & {
  branchReels: Record<string, RawReel[]>;
  storyData: RawStory[];
};
type RawReel = (typeof realSheetsData)["branchReels"]["Rekap PWT"][number];
type RawStory = {
  reportDate: string | null;
  storiesUploaded: number;
  dmInquiries: number;
  maxViewers: number;
};

function slimReel(r: RawReel, sheetKey: string): SlimReelItem {
  return {
    branch: r.branch,
    sheetKey,
    pic:
      BRANCH_META.find((b) => b.sheetKey === sheetKey)?.pic.split(" ")[0] ||
      r.pic,
    date: r.reportDate,
    uploadDate: r.uploadDate || r.reportDate,
    title: (r.reelsTitle || r.secondReelsTitle || "Tanpa judul").slice(0, 120),
    pillar: r.contentPillar || "Lainnya",
    viewers: Number(r.viewers) || 0,
    likes: Number(r.likes) || 0,
    reelsLink: r.reelsLink || "",
    tiktokLink: r.tiktokLink || "",
    isEvaluated: Boolean(r.isEvaluated),
  };
}

function buildCycle(
  raw: Raw,
  n: number,
  today: string,
): CycleSnapshot | undefined {
  const { startDate, endDate, id } = computeCycleByNumber(n);
  const cutoff = today < endDate ? today : endDate;
  const within = (date: string) => date >= startDate && date <= cutoff;
  const sheets: Record<string, RawReel[]> = raw.branchReels;
  const stories = raw.storyData.filter(
    (s): s is RawStory & { reportDate: string } =>
      !!s.reportDate && within(s.reportDate),
  );
  const reports: Record<string, (RawStory | RawReel)[]> = {
    "Rekap Story PWT": stories,
  };
  const unique = new Map<string, SlimReelItem>();
  for (const { sheetKey } of BRANCH_META) {
    const rows = sheets[sheetKey] || [];
    reports[sheetKey] = rows.filter((r) => within(r.reportDate));
    for (const row of rows) {
      if (
        row.isDayOff ||
        !row.reelsTitle ||
        !row.reelsLink?.includes("/reel/") ||
        row.reelsLink.includes("/p/") ||
        !within(row.uploadDate || row.reportDate)
      )
        continue;
      const r = slimReel(row, sheetKey);
      const key =
        sheetKey +
        ":" +
        (extractCanonicalShortcode(r.reelsLink) ||
          r.title.toLowerCase().trim());
      const existing = unique.get(key);
      if (
        !existing ||
        existing.viewers < r.viewers ||
        (existing.viewers === r.viewers && existing.likes < r.likes)
      )
        unique.set(key, r);
    }
  }
  const reels = Array.from(unique.values()).sort(
    (a, b) => b.viewers - a.viewers || b.likes - a.likes,
  );
  if (!reels.length && !Object.values(reports).some((rows) => rows.length))
    return;
  const picTracker = raw.picTracker.map((pic) => {
    const rows = reports[pic.sheetKey] || [];
    const latestDate =
      rows
        .map((r) => r.reportDate || "")
        .filter(Boolean)
        .sort()
        .at(-1) || "";
    const allRowsForPic: { reportDate: string | null }[] =
      pic.sheetKey === "Rekap Story PWT"
        ? raw.storyData
        : sheets[pic.sheetKey] || [];
    const lastSheetDate =
      allRowsForPic
        .map((r) => r.reportDate || "")
        .filter((d) => !!d && d <= cutoff)
        .sort()
        .at(-1) || latestDate;
    const referenceDate = latestDate || lastSheetDate;
    const daysBehind = referenceDate
      ? Math.max(
          0,
          Math.floor(
            (Date.parse(cutoff) - Date.parse(referenceDate)) / 86400000,
          ),
        )
      : Math.floor((Date.parse(cutoff) - Date.parse(startDate)) / 86400000) + 1;
    const isUpToDate = !!latestDate && daysBehind <= 1;
    const name =
      BRANCH_META.find((b) => b.sheetKey === pic.sheetKey)?.pic.split(" ")[0] ||
      pic.pic;
    const statusText = isUpToDate
      ? "Terkini"
      : !latestDate
        ? lastSheetDate
          ? `Belum isi Siklus ${n} (terakhir ${lastSheetDate})`
          : "Belum ada laporan"
        : `Tertunda ${daysBehind} hari (terakhir ${latestDate})`;
    return {
      ...pic,
      pic: name,
      latestDate,
      lastSheetDate,
      totalEntries: rows.length,
      daysBehind,
      isUpToDate,
      statusText,
      whatsappReminder: `Halo ${name}, mohon cek dan perbarui laporan ${pic.sheetKey} untuk Siklus ${n} (${startDate} - ${endDate}).${referenceDate ? ` Data terakhir tercatat: ${referenceDate}.` : ""} Link rekap: https://radar.optikiseeyou.com/spreadsheet. Terima kasih!`,
    };
  });
  const bySheetKey: CycleSnapshot["bySheetKey"] = {};
  const branchMapStats = BRANCH_META.map((meta) => {
    const items = reels.filter((r) => r.sheetKey === meta.sheetKey);
    const data = {
      count: items.length,
      views: items.reduce((a, r) => a + r.viewers, 0),
      likes: items.reduce((a, r) => a + r.likes, 0),
      evaluated: items.filter((r) => r.isEvaluated).length,
    };
    bySheetKey[meta.sheetKey] = data;
    const last = (sheets[meta.sheetKey] || [])
      .filter(
        (r) =>
          r.reportDate >= firstReportDate &&
          r.reportDate <= cutoff &&
          r.igFollowers > 0,
      )
      .sort((a, b) => b.reportDate.localeCompare(a.reportDate))[0];
    const pics = picTracker.filter(
      (p) =>
        p.sheetKey === meta.sheetKey ||
        (meta.code === "PWT" && p.sheetKey === "Rekap Story PWT"),
    );
    const pic = pics.sort((a, b) => b.daysBehind - a.daysBehind)[0];
    return {
      ...meta,
      ...data,
      reelsCount: data.count,
      followers: last?.igFollowers || 0,
      tiktok: last?.tiktokFollowers || null,
      followerDate: last?.reportDate || "",
      lastRecordedDate: pic?.latestDate || "",
      isPicUpToDate: pic?.isUpToDate ?? false,
      daysBehind: pic?.daysBehind ?? 7,
    };
  });
  const daily = new Map<string, StoryDailyPoint>();
  for (const s of stories) {
    const date = s.reportDate;
    const prev = daily.get(date);
    daily.set(date, {
      date,
      stories: (prev?.stories || 0) + Number(s.storiesUploaded || 0),
      dm: (prev?.dm || 0) + Number(s.dmInquiries || 0),
      maxViewers: Math.max(prev?.maxViewers || 0, Number(s.maxViewers) || 0),
    });
  }
  const storyDaily = Array.from(daily.values());
  return {
    cycleNumber: n,
    id,
    startDate,
    endDate,
    cutoff,
    picTracker,
    branchMapStats,
    storyDaily,
    totalReels: reels.length,
    totalStories: storyDaily.reduce((a, d) => a + d.stories, 0),
    totalDm: storyDaily.reduce((a, d) => a + d.dm, 0),
    bySheetKey,
    unevaluatedCount: reels.filter((r) => !r.isEvaluated).length,
    pillars: computePillars(reels),
    combinedPillars: [],
    topReels: reels.filter((r) => r.viewers > 0).slice(0, 5),
    reels,
  };
}

// Only aggregates and the five ranked posts per cycle cross the server boundary.
export function getDashboardServerSnapshot(
  raw: Raw = realSheetsData,
): DashboardServerSnapshot {
  const today = getWibToday();
  const cycles: Record<number, CycleSnapshot> = {};
  const availableDataCycles: number[] = [];
  for (let n = 12; n <= getCalendarCycleNumber(); n++) {
    const c = buildCycle(raw, n, today);
    if (!c) continue;
    cycles[n] = c;
    c.combinedPillars = computePillars(
      [n, n - 1, n - 2].flatMap((i) => cycles[i]?.reels || []),
    );
    if (n >= 14) availableDataCycles.push(n);
  }
  delete cycles[12];
  for (const c of Object.values(cycles)) c.reels = [];
  return {
    cycles,
    availableDataCycles,
    latest: availableDataCycles.at(-1) ?? getCalendarCycleNumber(),
    syncTimestamp: raw.syncTimestamp,
  };
}

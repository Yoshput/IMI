import { isSectionUnlocked } from "@/lib/auth";
import { ALL_BRANCH_LOCATIONS } from "@/lib/branch-locations";
import { NextRequest, NextResponse } from "next/server";
import { getDashboardServerSnapshot } from "@/lib/dashboard-snapshot";
import { computeCycleByNumber } from "@/lib/cadence-config";
import { tmpdir } from "node:os";
import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { getCachedInstagramData } from "@/lib/instagram-realtime";
import { getWibToday, ACTIVE_MEETING_CYCLE } from "@/lib/cadence-config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

let memorySheetsData: any = null;
const TMP_DATA_PATH = path.join(tmpdir(), "imi-sheets-cache.json");
const LOCAL_DATA_PATH = path.join(process.cwd(), "lib/real-sheets-data.json");

function saveSheetsData(data: any) {
  memorySheetsData = data;
  try {
    const staging = TMP_DATA_PATH + "." + process.pid + ".tmp";
    fs.writeFileSync(staging, JSON.stringify(data), {
      encoding: "utf-8",
      mode: 0o600,
    });
    fs.renameSync(staging, TMP_DATA_PATH);
  } catch {
    // Fallback to memory
  }
}

function loadCachedSheetsData(): { data: any; ageMs: number } | null {
  if (memorySheetsData) {
    const age = memorySheetsData.syncTimestamp
      ? Date.now() - new Date(memorySheetsData.syncTimestamp).getTime()
      : 0;
    return { data: memorySheetsData, ageMs: Math.max(0, age) };
  }
  try {
    if (fs.existsSync(TMP_DATA_PATH)) {
      const raw = fs.readFileSync(TMP_DATA_PATH, "utf-8");
      const data = JSON.parse(raw);
      memorySheetsData = data;
      const age = data.syncTimestamp
        ? Date.now() - new Date(data.syncTimestamp).getTime()
        : 0;
      return { data, ageMs: Math.max(0, age) };
    }
  } catch {}
  try {
    if (fs.existsSync(LOCAL_DATA_PATH)) {
      const raw = fs.readFileSync(LOCAL_DATA_PATH, "utf-8");
      const data = JSON.parse(raw);
      memorySheetsData = data;
      const age = data.syncTimestamp
        ? Date.now() - new Date(data.syncTimestamp).getTime()
        : 0;
      return { data, ageMs: Math.max(0, age) };
    }
  } catch {}
  return null;
}

function parseExcelDateTime(val: any): string {
  if (!val) return "";
  if (typeof val === "number") {
    const utc_days = Math.floor(val - 25569);
    const utc_value = utc_days * 86400;
    const fraction = val - Math.floor(val);
    const secondsInDay = Math.round(fraction * 86400);
    const date = new Date((utc_value + secondsInDay) * 1000);
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    const y = date.getUTCFullYear();
    const h = date.getUTCHours();
    const min = String(date.getUTCMinutes()).padStart(2, "0");
    const sec = String(date.getUTCSeconds()).padStart(2, "0");
    return `${m}/${d}/${y} ${h}:${min}:${sec}`;
  }
  return String(val).trim();
}

function parseExcelShortDate(val: any): string {
  if (!val) return "";
  if (typeof val === "number") {
    const utc_days = Math.floor(val - 25569);
    const utc_value = utc_days * 86400;
    const date = new Date(utc_value * 1000);
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    const y = date.getUTCFullYear();
    return `${m}/${d}/${y}`;
  }
  return String(val).trim();
}

function parseExcelDate(serial: any): string | null {
  if (!serial) return null;
  if (typeof serial === "number") {
    const utc_days = Math.floor(serial - 25569);
    const utc_value = utc_days * 86400;
    const date_info = new Date(utc_value * 1000);
    const y = date_info.getFullYear();
    const m = String(date_info.getMonth() + 1).padStart(2, "0");
    const d = String(date_info.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  if (typeof serial === "string") {
    const s = serial.trim();
    if (
      !s ||
      s === "-" ||
      s.toLowerCase() === "belum ada" ||
      s.toLowerCase() === "libur"
    )
      return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      return s.slice(0, 10);
    }
    const parts = s.split(/[/\-\s]/);
    if (parts.length >= 3) {
      if (parts[0].length === 4) {
        const y = parts[0];
        const m = parts[1].padStart(2, "0");
        const d = parts[2].padStart(2, "0");
        return `${y}-${m}-${d}`;
      } else {
        const d = parts[0].padStart(2, "0");
        const m = parts[1].padStart(2, "0");
        const y = parts[2].length === 2 ? "20" + parts[2] : parts[2];
        return `${y}-${m}-${d}`;
      }
    }
    return s;
  }
  return String(serial);
}

function cleanNumber(val: any): number {
  if (val === null || val === undefined || val === "-") return 0;
  if (typeof val === "number") return Math.round(val * 100) / 100;
  const str = String(val)
    .replace(/[,.]/g, "")
    .replace(/[^0-9-]/g, "");
  const n = parseInt(str, 10);
  return isNaN(n) ? 0 : n;
}

function cleanMetric(val: any, isViewer = false): number {
  if (val === null || val === undefined || val === "-" || val === "") return 0;

  if (typeof val === "number") {
    // Handles decimals like 12.5, 32.9 (representing 12.5k, 32.9k viewers)
    // or Indonesian thousand separators like 29.156 entered in Excel
    if (val > 0 && val < 1000) {
      if (val % 1 !== 0) {
        return Math.round(val * 1000);
      }
      if (isViewer && val < 100) {
        return Math.round(val * 1000);
      }
    }
    return Math.round(val);
  }

  const str = String(val).toLowerCase().trim();
  if (
    str === "libur" ||
    str === "tidak ada" ||
    str === "belum ada" ||
    str === "-"
  )
    return 0;

  // Handles: 52,1k, 52.1k, 57,5k, 25rb, 1,1rb, 1.7rb, 14 rb, 214 rb, 643rb
  if (str.includes("rb") || str.includes("k")) {
    const cleanStr = str
      .replace(/rb/g, "")
      .replace(/k/g, "")
      .replace(/\s+/g, "")
      .replace(/,/g, ".")
      .replace(/[^0-9.]/g, "");
    const num = parseFloat(cleanStr);
    return isNaN(num) ? 0 : Math.round(num * 1000);
  }

  // Indonesian comma decimal e.g. "12,5" or "32,9"
  if (/^\d+,\d+$/.test(str)) {
    const num = parseFloat(str.replace(",", "."));
    if (!isNaN(num) && num < 1000) {
      return Math.round(num * 1000);
    }
  }

  // Indonesian dot thousand separator e.g. "29.156" or "15.934" or "9.797"
  if (/^\d+\.\d{3}$/.test(str)) {
    const num = parseInt(str.replace(/\./g, ""), 10);
    return isNaN(num) ? 0 : num;
  }

  // Decimal notation e.g. "12.5" or "32.9"
  if (/^\d+\.\d{1,2}$/.test(str)) {
    const num = parseFloat(str);
    if (!isNaN(num) && num < 1000) {
      return Math.round(num * 1000);
    }
  }

  const n = parseInt(str.replace(/[,.]/g, "").replace(/[^0-9-]/g, ""), 10);
  return isNaN(n) ? 0 : n;
}

function normalizeFollowers(val: any, isKNotation = false): number {
  if (val === null || val === undefined || val === "-") return 0;
  if (typeof val === "number") {
    if (isKNotation && val < 1000) {
      return Math.round(val * 1000);
    }
    return Math.round(val);
  }
  const str = String(val).replace(/[,]/g, "").trim();
  const num = parseFloat(str);
  if (isNaN(num)) return 0;
  if (isKNotation && num < 1000) return Math.round(num * 1000);
  return Math.round(num);
}

function cleanObstacle(val: any): string {
  if (val === null || val === undefined) return "-";
  if (typeof val === "number") return "-";
  const str = String(val).trim();
  if (
    !str ||
    str === "-" ||
    str.toLowerCase() === "libur" ||
    str.toLowerCase() === "tidak ada" ||
    str.toLowerCase() === "belum ada" ||
    str.toLowerCase() === "aman"
  ) {
    return "-";
  }
  if (/^\d{5}$/.test(str) || /^\d{4}-\d{2}-\d{2}$/.test(str)) return "-";
  if (str.startsWith("http://") || str.startsWith("https://")) return "-";
  return str;
}

function createColumnMapper(headerRow: any[]) {
  const headers = (headerRow || []).map((h) =>
    String(h || "")
      .toLowerCase()
      .replace(/[\s\r\n\t_]+/g, " ")
      .trim(),
  );

  const findIndex = (patterns: (string | RegExp)[]) => {
    for (const pattern of patterns) {
      const idx = headers.findIndex((h) =>
        typeof pattern === "string" ? h.includes(pattern) : pattern.test(h),
      );
      if (idx !== -1) return idx;
    }
    return -1;
  };

  return {
    timestampIdx: findIndex(["cap waktu", "timestamp"]),
    reportDateIdx: findIndex(["tanggal laporan", "tgl laporan"]),
    picIdx: findIndex(["pengisi laporan", "pic"]),
    titleIdx: findIndex(["judul reels", "judul"]),
    pillarIdx: findIndex(["konten pilar", "pilar"]),
    reelsLinkIdx: findIndex(["link reels instagram", "link reels"]),
    feedLinkIdx: findIndex([
      "link feed/carousel instagram",
      "link feed",
      "link carousel",
    ]),
    storyIdx: findIndex(["story instagram"]),
    threadsLinkIdx: findIndex(["link instagram threads", "threads"]),
    tiktokLinkIdx: findIndex([
      "link video tik- tok",
      "tik- tok",
      "link tiktok",
      "tiktok",
    ]),
    igFollowersIdx: findIndex([
      "jumlah followers (instagram)",
      "followers (instagram)",
      "followers ig",
    ]),
    tiktokFollowersIdx: findIndex([
      "jumlah followers (tik-tok)",
      "followers (tik-tok)",
      "followers tiktok",
    ]),
    obstacleIdx: findIndex(["kendala content creator", "kendala"]),
    uploadDateIdx: findIndex(["tanggal upload", "tgl upload"]),
    evalTitleIdx: findIndex(["judul reels 2", "judul 2", "evaluasi judul"]),
    evalViewersIdx: findIndex(["jumlah viewers", "viewers"]),
    evalLikesIdx: findIndex(["jumlah like", "likes", "like"]),
    bonusIdx: findIndex(["bonus"]),
  };
}

async function syncSpreadsheetData() {
  const sheetUrl =
    "https://docs.google.com/spreadsheets/d/1BU0fIDP656Y-eue55bWVSxeaixSeFJwR3GP1n8kwBYc/export?format=xlsx";

  const res = await fetch(sheetUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(18000),
  });
  if (!res.ok) {
    throw new Error(`Gagal fetch Google Sheets: ${res.statusText}`);
  }

  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const workbook = XLSX.read(buffer, { type: "buffer" });

  // 1. Process Rekap Story PWT (Nuha)
  const storySheet = workbook.Sheets["Rekap Story PWT"];
  const rawStory: any[] = storySheet
    ? XLSX.utils.sheet_to_json(storySheet)
    : [];
  const storyItems = rawStory
    .map((row, idx) => {
      let maxV = cleanMetric(row["Jumlah viewers terbanyak"], true);
      let minV = cleanMetric(row["Jumlah viewers paling sedikit"], true);

      return {
        id: `story-${idx}`,
        timestamp: parseExcelDate(row["Cap waktu"]),
        reportDate: parseExcelDate(row["Tanggal Laporan"]),
        pic: row["Pengisi Laporan"] || "Nuha",
        branch: "Purwokerto (Pusat)",
        branchKey: "PWT",
        storiesUploaded: cleanNumber(row["Jumlah Story di Upload"]),
        maxViewers: maxV,
        minViewers: minV,
        dmInquiries: cleanNumber(
          row["Jumlah DM masuk dari Story"] ?? row["Jumlah DM masuk"],
        ),
        frequentQuestions: row["Hal paling sering ditanyakan"] || "-",
        viralComments: cleanNumber(row["Jumlah Komentar Reels Viral"]),
        channelBroadcast: row["Posting Saluran Instagram"] || "-",
        csResponseSpeed: row["Pemantauan CS dalam membalas DM"] || "-",
        achievement: row["Apa pencapaian hari ini?"] || "-",
        areaToImprove: row["Apa yang perlu diperbaiki?"] || "-",
        obstacle: row["Kendala yang dihadapi"] || "-",
      };
    })
    .filter((item) => item.reportDate);

  // 2. Process Branch Reels Sheets
  // 2. Process Branch Reels Sheets
  const branchConfigs = [
    {
      sheetName: "Rekap PWT",
      picDefault: "Ilya",
      branchName: "Purwokerto (Pusat)",
      city: "Purwokerto",
      branchKey: "PWT",
      isKFollowers: true,
      isPWT: true,
    },
    {
      sheetName: "Rekap PBG",
      picDefault: "Dinda",
      branchName: "Purbalingga",
      city: "Purbalingga",
      branchKey: "PBG",
      isKFollowers: false,
    },
    {
      sheetName: "Rekap TGL",
      picDefault: "Amanda",
      branchName: "Lunar Eyewear Tegal (Second Brand)",
      city: "Tegal",
      branchKey: "TGL",
      isKFollowers: false,
    },
    {
      sheetName: "Rekap CLP",
      picDefault: "Intan",
      branchName: "Cilacap",
      city: "Cilacap",
      branchKey: "CLP",
      isKFollowers: false,
    },
    {
      sheetName: "Rekap WNS",
      picDefault: "Izza",
      branchName: "Wonosobo",
      city: "Wonosobo",
      branchKey: "WNS",
      isKFollowers: false,
    },
  ];

  // Load IG live cache for live metric fallback
  const igLiveCache = getCachedInstagramData();

  function findLiveReel(url: string, igCache: any): any {
    if (!url || !igCache?.reels) return null;
    const clean = String(url).trim();
    if (igCache.reels[clean]) return igCache.reels[clean];
    const m = clean.match(/\/(?:reel|p)\/([A-Za-z0-9_-]+)/);
    if (m) {
      const code = m[1];
      for (const [k, v] of Object.entries(igCache.reels)) {
        if (k.includes(code)) return v;
      }
    }
    return null;
  }

  const allBranchReels: Record<string, any[]> = {};
  const allFollowerDaily: Record<string, any[]> = {};

  branchConfigs.forEach((cfg) => {
    const sheet = workbook.Sheets[cfg.sheetName];
    if (!sheet) return;
    const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const mapper = createColumnMapper(rawRows[0]);

    // Pass 1: Collect upload links and metadata by date and title
    const linkByUploadDate: Record<string, any> = {};
    const linkByTitle: Record<string, any> = {};
    const titleToLinkMap: Record<string, string> = {};

    for (let i = 1; i < rawRows.length; i++) {
      const row = rawRows[i];
      if (!row || row.length === 0) continue;
      const date = parseExcelDate(
        mapper.reportDateIdx !== -1
          ? row[mapper.reportDateIdx]
          : mapper.timestampIdx !== -1
            ? row[mapper.timestampIdx]
            : null,
      );
      const title = String(
        (mapper.titleIdx !== -1 ? row[mapper.titleIdx] : "") || "",
      ).trim();
      const link = String(
        (mapper.reelsLinkIdx !== -1 ? row[mapper.reelsLinkIdx] : "") || "",
      ).trim();
      const pillar = String(
        (mapper.pillarIdx !== -1 ? row[mapper.pillarIdx] : "") || "Umum",
      ).trim();
      const feed = String(
        (mapper.feedLinkIdx !== -1 ? row[mapper.feedLinkIdx] : "") || "",
      ).trim();
      const threads = String(
        (mapper.threadsLinkIdx !== -1 ? row[mapper.threadsLinkIdx] : "") || "",
      ).trim();
      const tiktok = String(
        (mapper.tiktokLinkIdx !== -1 ? row[mapper.tiktokLinkIdx] : "") || "",
      ).trim();

      const isLibur =
        !title || title === "-" || title.toLowerCase().includes("libur");
      if (!isLibur && link.startsWith("http")) {
        const info = { title, link, pillar, feed, threads, tiktok, date };
        if (date) linkByUploadDate[date] = info;
        linkByTitle[title.toLowerCase()] = info;
        titleToLinkMap[title.toLowerCase()] = link;
      }
    }

    // Pass 2: Collect all H+3 evaluations
    const evaluationsByDate: Record<string, any[]> = {};
    const evaluationsList: any[] = [];

    for (let i = 1; i < rawRows.length; i++) {
      const row = rawRows[i];
      if (!row || row.length === 0) continue;
      const evalReportDate = parseExcelDate(
        mapper.reportDateIdx !== -1
          ? row[mapper.reportDateIdx]
          : mapper.timestampIdx !== -1
            ? row[mapper.timestampIdx]
            : null,
      );
      const targetUploadDate = parseExcelDate(
        mapper.uploadDateIdx !== -1 ? row[mapper.uploadDateIdx] : null,
      );
      let evalTitle = String(
        (mapper.evalTitleIdx !== -1 ? row[mapper.evalTitleIdx] : "") || "",
      ).trim();
      const evalViewers =
        mapper.evalViewersIdx !== -1 ? row[mapper.evalViewersIdx] : null;
      const evalLikes =
        mapper.evalLikesIdx !== -1 ? row[mapper.evalLikesIdx] : null;
      const bonus = String(
        (mapper.bonusIdx !== -1 ? row[mapper.bonusIdx] : "") || "-",
      ).trim();

      const isLibur =
        !evalTitle || evalTitle === "-" || evalTitle.toLowerCase() === "libur";
      const viewers = cleanMetric(evalViewers, true);
      const likes = cleanMetric(evalLikes, false);

      if (
        !isLibur &&
        targetUploadDate &&
        (viewers > 0 || likes > 0 || evalTitle.length > 2)
      ) {
        const evalObj = {
          evalReportDate,
          targetUploadDate,
          evalTitle,
          viewers,
          likes,
          bonus,
        };
        evaluationsList.push(evalObj);
        if (!evaluationsByDate[targetUploadDate]) {
          evaluationsByDate[targetUploadDate] = [];
        }
        evaluationsByDate[targetUploadDate].push(evalObj);
      }
    }

    // Pass 3: Build parsedRows
    const parsedRows: any[] = [];
    const matchedEvalIndices = new Set<number>();

    for (let i = 1; i < rawRows.length; i++) {
      const row = rawRows[i];
      if (!row || row.length === 0) continue;

      const reportDate = parseExcelDate(
        mapper.reportDateIdx !== -1
          ? row[mapper.reportDateIdx]
          : mapper.timestampIdx !== -1
            ? row[mapper.timestampIdx]
            : null,
      );
      const uploadDateRaw =
        mapper.uploadDateIdx !== -1
          ? parseExcelDate(row[mapper.uploadDateIdx])
          : null;
      const uploadDate = uploadDateRaw || reportDate;
      const pic =
        (mapper.picIdx !== -1 && row[mapper.picIdx]
          ? String(row[mapper.picIdx]).trim()
          : "") || cfg.picDefault;
      const rawTitle = String(
        (mapper.titleIdx !== -1 ? row[mapper.titleIdx] : "") || "",
      ).trim();
      const pillar = String(
        (mapper.pillarIdx !== -1 ? row[mapper.pillarIdx] : "") || "Umum",
      ).trim();
      let reelsLink = String(
        (mapper.reelsLinkIdx !== -1 ? row[mapper.reelsLinkIdx] : "") || "",
      ).trim();
      const feedLink = String(
        (mapper.feedLinkIdx !== -1 ? row[mapper.feedLinkIdx] : "") || "",
      ).trim();
      const threadsLink = String(
        (mapper.threadsLinkIdx !== -1 ? row[mapper.threadsLinkIdx] : "") || "",
      ).trim();
      const tiktokLink = String(
        (mapper.tiktokLinkIdx !== -1 ? row[mapper.tiktokLinkIdx] : "") || "",
      ).trim();
      const igFollowers = normalizeFollowers(
        mapper.igFollowersIdx !== -1 ? row[mapper.igFollowersIdx] : null,
        cfg.isKFollowers,
      );
      const tiktokFollowers = normalizeFollowers(
        mapper.tiktokFollowersIdx !== -1
          ? row[mapper.tiktokFollowersIdx]
          : null,
        cfg.isKFollowers,
      );
      const obstacle = cleanObstacle(
        mapper.obstacleIdx !== -1 ? row[mapper.obstacleIdx] : "-",
      );

      if (!reportDate) continue;

      const isDayOff =
        !rawTitle ||
        rawTitle === "-" ||
        rawTitle.toLowerCase().includes("libur");

      if (isDayOff) {
        parsedRows.push({
          id: `${cfg.sheetName.toLowerCase()}-${i}`,
          sheetKey: cfg.sheetName,
          branch: cfg.branchName,
          branchKey: cfg.branchKey,
          city: cfg.city,
          pic,
          timestamp: reportDate,
          reportDate,
          uploadDate: reportDate,
          evalReportDate: null,
          reelsTitle: "(Libur / Off Duty)",
          secondReelsTitle: undefined,
          contentPillar: pillar,
          reelsLink: "",
          feedLink: "",
          threadsLink: "",
          tiktokLink: "",
          igFollowers,
          tiktokFollowers,
          viewers: 0,
          likes: 0,
          bonus: "-",
          obstacle,
          isDayOff: true,
          isEvaluated: false,
          evaluationCadence: "Libur",
        });
        continue;
      }

      // Real video upload: match with H+3 evaluation
      const evalMatchDate = reportDate;
      let matchedEval: any = null;
      const dateEvals = evalMatchDate ? evaluationsByDate[evalMatchDate] : null;
      if (dateEvals && dateEvals.length > 0) {
        matchedEval = dateEvals[0];
      } else {
        matchedEval = evaluationsList.find((e) => {
          if (!e.evalReportDate || !evalMatchDate) return false;
          const daysDiff = Math.abs(
            (new Date(e.evalReportDate).getTime() -
              new Date(evalMatchDate).getTime()) /
              (1000 * 3600 * 24),
          );
          if (daysDiff > 7) return false;
          const t1 = e.evalTitle.toLowerCase();
          const t2 = rawTitle.toLowerCase();
          return t1 === t2 || t1.includes(t2) || t2.includes(t1);
        });
      }

      if (matchedEval) {
        const idx = evaluationsList.indexOf(matchedEval);
        if (idx !== -1) matchedEvalIndices.add(idx);
      }

      const cleanLink = (url: any) => {
        const s = String(url || "").trim();
        if (
          !s ||
          s.toLowerCase() === "libur" ||
          s === "-" ||
          !s.startsWith("http")
        )
          return "";
        return s;
      };

      let actualLink = cleanLink(reelsLink);
      let actualFeedLink = cleanLink(feedLink);

      // If pillar contains a reel link while actualLink has carousel /p/, recover the reel link
      if (pillar.includes("/reel/")) {
        if (!actualFeedLink && actualLink.includes("/p/"))
          actualFeedLink = actualLink;
        actualLink = pillar;
      }

      if (!actualLink) {
        actualLink = titleToLinkMap[rawTitle.toLowerCase()] || "";
      }

      // Strictly ensure photo carousels (/p/) are never stored in reelsLink for spreadsheet evaluation
      if (actualLink.includes("/p/") && !actualLink.includes("/reel/")) {
        if (!actualFeedLink) actualFeedLink = actualLink;
        actualLink = "";
      }

      parsedRows.push({
        id: `${cfg.sheetName.toLowerCase()}-${i}`,
        sheetKey: cfg.sheetName,
        branch: cfg.branchName,
        branchKey: cfg.branchKey,
        city: cfg.city,
        pic,
        timestamp: reportDate,
        reportDate,
        uploadDate: reportDate,
        evalReportDate: matchedEval ? matchedEval.evalReportDate : null,
        reelsTitle: rawTitle,
        secondReelsTitle: matchedEval ? matchedEval.evalTitle : undefined,
        contentPillar: pillar,
        reelsLink: actualLink,
        feedLink: actualFeedLink,
        threadsLink: cleanLink(threadsLink),
        tiktokLink: cleanLink(tiktokLink),
        igFollowers,
        tiktokFollowers,
        viewers:
          matchedEval && matchedEval.viewers > 0 ? matchedEval.viewers : 0,
        likes: matchedEval && matchedEval.likes > 0 ? matchedEval.likes : 0,
        bonus: matchedEval ? matchedEval.bonus : "-",
        obstacle,
        isDayOff: false,
        isEvaluated: !!(
          matchedEval &&
          (matchedEval.viewers > 0 || matchedEval.likes > 0)
        ),
        isLiveMetric: false,
        evaluationCadence:
          matchedEval && matchedEval.viewers > 0
            ? "H+3 Selesai"
            : "Menunggu H+3",
      });
    }

    // Add any evaluations that were not matched to an upload
    evaluationsList.forEach((e, idx) => {
      if (!matchedEvalIndices.has(idx)) {
        let uploadInfo =
          linkByUploadDate[e.targetUploadDate] ||
          linkByTitle[e.evalTitle.toLowerCase()];
        parsedRows.push({
          id: `${cfg.sheetName.toLowerCase()}-eval-${idx}`,
          sheetKey: cfg.sheetName,
          branch: cfg.branchName,
          branchKey: cfg.branchKey,
          city: cfg.city,
          pic: cfg.picDefault,
          timestamp: e.targetUploadDate,
          reportDate: e.targetUploadDate,
          uploadDate: e.targetUploadDate,
          evalReportDate: e.evalReportDate,
          reelsTitle:
            uploadInfo?.title ||
            (e.evalTitle.startsWith("http") ? "Konten Reels" : e.evalTitle),
          secondReelsTitle: e.evalTitle,
          contentPillar: uploadInfo?.pillar || "Umum",
          reelsLink:
            uploadInfo?.link ||
            (e.evalTitle.startsWith("http") ? e.evalTitle : ""),
          feedLink: uploadInfo?.feed || "",
          threadsLink: uploadInfo?.threads || "",
          tiktokLink: uploadInfo?.tiktok || "",
          igFollowers: 0,
          tiktokFollowers: 0,
          viewers: e.viewers,
          likes: e.likes,
          bonus: e.bonus,
          obstacle: "-",
          isDayOff: false,
          isEvaluated: true,
          evaluationCadence: "H+3 Selesai",
        });
      }
    });

    parsedRows.sort((a, b) => (b.reportDate > a.reportDate ? 1 : -1));
    allBranchReels[cfg.sheetName] = parsedRows;

    const dateMap: Record<string, any> = {};
    parsedRows.forEach((r) => {
      if (r.reportDate && r.igFollowers > 0) {
        dateMap[r.reportDate] = {
          date: r.reportDate,
          igFollowers: r.igFollowers,
          tiktokFollowers: r.tiktokFollowers,
          reelsTitle: r.reelsTitle,
          viewers: r.viewers,
          likes: r.likes,
        };
      }
    });

    const sortedDates = Object.keys(dateMap).sort();
    allFollowerDaily[cfg.branchKey] = sortedDates.map((date, idx) => {
      const current = dateMap[date];
      const prev = idx > 0 ? dateMap[sortedDates[idx - 1]] : null;
      return {
        date: current.date,
        igFollowers: current.igFollowers,
        igDelta: prev ? current.igFollowers - prev.igFollowers : 0,
        tiktokFollowers: current.tiktokFollowers,
        ttDelta: prev ? current.tiktokFollowers - prev.tiktokFollowers : 0,
        reelsTitle: current.reelsTitle,
        viewers: current.viewers,
        likes: current.likes,
      };
    });
  });

  const todayStr = getWibToday();
  const picTracker = [
    {
      pic: "Nuha",
      role: "Rekap Story PWT",
      branch: "Purwokerto (Pusat)",
      sheetKey: "Rekap Story PWT",
      data: storyItems,
    },
    {
      pic: "Ilya",
      role: "Rekap Reels PWT",
      branch: "Purwokerto (Pusat)",
      sheetKey: "Rekap PWT",
      data: allBranchReels["Rekap PWT"] || [],
    },
    {
      pic: "Dinda",
      role: "Rekap Reels PBG",
      branch: "Purbalingga",
      sheetKey: "Rekap PBG",
      data: allBranchReels["Rekap PBG"] || [],
    },
    {
      pic: "Amanda",
      role: "Rekap Reels TGL",
      branch: "Lunar Eyewear Tegal (Second Brand)",
      sheetKey: "Rekap TGL",
      data: allBranchReels["Rekap TGL"] || [],
    },
    {
      pic: "Intan",
      role: "Rekap Reels CLP",
      branch: "Cilacap",
      sheetKey: "Rekap CLP",
      data: allBranchReels["Rekap CLP"] || [],
    },
    {
      pic: "Izza",
      role: "Rekap Reels WNS",
      branch: "Wonosobo",
      sheetKey: "Rekap WNS",
      data: allBranchReels["Rekap WNS"] || [],
    },
  ].map((p) => {
    const dates = p.data
      .map((d: any) => d.reportDate)
      .filter((d: any) => d && d <= todayStr)
      .sort();
    const latestDate =
      dates.length > 0 ? dates[dates.length - 1] : "Belum pernah";
    const totalEntries = p.data.length;

    let daysBehind = 0;
    if (latestDate && latestDate.includes("-")) {
      const diff = Math.floor(
        (new Date(todayStr).getTime() - new Date(latestDate).getTime()) /
          (1000 * 3600 * 24),
      );
      daysBehind = Math.max(0, diff);
    }
    const isUpToDate = daysBehind <= 1;

    return {
      pic: p.pic,
      role: p.role,
      branch: p.branch,
      sheetKey: p.sheetKey,
      latestDate: latestDate,
      totalEntries: totalEntries,
      isUpToDate: isUpToDate,
      daysBehind: daysBehind,
      statusText: isUpToDate
        ? "Lengkap & Up-to-date"
        : `Tertunda ${daysBehind} hari (Terakhir: ${latestDate})`,
      whatsappReminder: `Halo ${p.pic}, mengingatkan untuk pengisian laporan harian di Spreadsheet "${p.sheetKey}". Data terakhir tercatat per tanggal ${latestDate}. Mohon diupdate sebelum meeting evaluasi mingguan ya. Terima kasih!`,
    };
  });

  // Helper: Extract weekly evaluation data for a given 7-day period
  const buildPeriodRecap = (
    startDate: string,
    endDate: string,
    meetingDateTitle: string,
    meetingStatus: string,
  ) => {
    const weeklyReels: any[] = [];
    Object.entries(allBranchReels).forEach(([sheet, rows]) => {
      rows.forEach((r) => {
        const evaluatedInPeriod =
          r.evalReportDate &&
          r.evalReportDate >= startDate &&
          r.evalReportDate <= endDate;
        const uploadedInPeriod =
          r.uploadDate && r.uploadDate >= startDate && r.uploadDate <= endDate;

        if (!r.isDayOff && (evaluatedInPeriod || uploadedInPeriod)) {
          let liveIg = findLiveReel(r.reelsLink, igLiveCache);

          const finalV = Math.max(r.viewers || 0, liveIg?.viewers || 0);
          const finalL = Math.max(r.likes || 0, liveIg?.likes || 0);

          weeklyReels.push({
            branch: r.branch,
            sheetKey: sheet,
            pic: r.pic,
            date: r.uploadDate || r.reportDate,
            uploadDate: r.uploadDate || r.reportDate,
            evalReportDate: r.evalReportDate,
            title: r.reelsTitle,
            secondTitle: r.secondReelsTitle,
            pillar: r.contentPillar,
            viewers: finalV,
            sheetViewers: r.viewers,
            likes: finalL,
            sheetLikes: r.likes,
            liveIgLikes: liveIg?.likes || null,
            igLikesFormatted: liveIg?.likesFormatted,
            igComments: liveIg?.comments,
            igCaption: liveIg?.caption || "",
            bonus: r.bonus,
            reelsLink: r.reelsLink,
            tiktokLink: r.tiktokLink,
            isEvaluated: r.isEvaluated || finalV > 0 || finalL > 0,
            isLiveMetric:
              r.isLiveMetric ||
              (!r.evalReportDate && (finalV > 0 || finalL > 0)),
            evaluationStatus: r.evalReportDate
              ? "Evaluasi H+3 Selesai"
              : finalV > 0 || finalL > 0
                ? "Live Instagram (H-1/H-2)"
                : "Menunggu Evaluasi H+3",
          });
        }
      });
    });

    const seen = new Set<string>();
    const dedupedReels: any[] = [];
    weeklyReels.forEach((r) => {
      const key = r.reelsLink || `${r.branch}_${r.title}_${r.uploadDate}`;
      if (!seen.has(key)) {
        seen.add(key);
        dedupedReels.push(r);
      }
    });

    dedupedReels.sort((a, b) => b.viewers - a.viewers);

    const weeklyStories = storyItems.filter(
      (s) =>
        s.reportDate && s.reportDate >= startDate && s.reportDate <= endDate,
    );
    const questionCounts: Record<string, number> = {};
    let totalDms = 0;
    weeklyStories.forEach((s) => {
      totalDms += s.dmInquiries || 0;
      if (s.frequentQuestions && s.frequentQuestions !== "-") {
        const items = s.frequentQuestions
          .split(/[,;\n]/)
          .map((t: string) => t.trim())
          .filter(Boolean);
        items.forEach((it: string) => {
          questionCounts[it] = (questionCounts[it] || 0) + 1;
        });
      }
    });

    const weeklyObstacles: any[] = [];
    weeklyStories.forEach((s) => {
      if (
        s.obstacle &&
        s.obstacle !== "-" &&
        s.obstacle !== "tidak ada" &&
        s.obstacle !== "belum ada"
      ) {
        weeklyObstacles.push({
          date: s.reportDate,
          pic: "Nuha",
          role: "Story PWT",
          obstacle: s.obstacle,
          areaToImprove: s.areaToImprove,
        });
      }
    });
    dedupedReels.forEach((r) => {
      if (
        r.obstacle &&
        r.obstacle !== "-" &&
        r.obstacle !== "tidak ada" &&
        r.obstacle !== "belum ada" &&
        r.obstacle !== "libur"
      ) {
        weeklyObstacles.push({
          date: r.date,
          pic: r.pic,
          role: r.sheetKey,
          obstacle: r.obstacle,
          areaToImprove: "-",
        });
      }
    });

    return {
      periodKey: `${startDate}_to_${endDate}`,
      startDate,
      endDate,
      meetingDateTitle,
      meetingStatus,
      totalReelsUploaded: dedupedReels.filter(
        (r) => r.uploadDate >= startDate && r.uploadDate <= endDate,
      ).length,
      totalStoriesRecorded: weeklyStories.length,
      totalStoriesUploaded: weeklyStories.reduce(
        (acc: number, s: any) => acc + (s.storiesUploaded || 0),
        0,
      ),
      totalDmInquiries: totalDms,
      topViralReels: dedupedReels.slice(0, 8),
      allWeeklyReels: dedupedReels,
      frequentStoryInquiries: Object.entries(questionCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([topic, count]) => ({ topic, count })),
      obstacleLogs: weeklyObstacles,
    };
  };

  const periodCycle17 = buildPeriodRecap(
    "2026-12-08",
    "2026-12-14",
    "Selasa, 15 Desember 2026 (Siklus 17 · 8–14 Des)",
    "Evaluasi Rapat Terkini (Siklus 17 · 15 Des 2026)",
  );

  const periodCycle16 = buildPeriodRecap(
    "2026-12-01",
    "2026-12-07",
    "Selasa, 8 Desember 2026 (Siklus 16 · 1–7 Des)",
    "Evaluasi Rapat Minggu Lalu (Siklus 16 · 8 Des 2026)",
  );

  const periodMonthDecember = buildPeriodRecap(
    "2026-12-01",
    "2026-12-31",
    "Laporan Bulanan Desember 2026 (1–31 Des)",
    "Rekap Capaian Bulanan Desember 2026",
  );

  const periodCycle15 = buildPeriodRecap(
    "2026-11-24",
    "2026-11-30",
    "Selasa, 1 Desember 2026 (Siklus 15 · 24–30 Nov)",
    "Evaluasi Rapat Bulanan (Siklus 15 · 1 Des 2026)",
  );

  const periodMonthNovember = buildPeriodRecap(
    "2026-11-01",
    "2026-11-30",
    "Laporan Bulanan November 2026 (1–30 Nov)",
    "Rekap Capaian Bulanan November 2026",
  );

  const periodCycle14 = buildPeriodRecap(
    "2026-11-17",
    "2026-11-23",
    "Selasa, 24 November 2026 (Siklus 14 · 17–23 Nov)",
    "Evaluasi Rapat Terkini (Siklus 14 · 24 Nov 2026)",
  );

  const periodCycle13 = buildPeriodRecap(
    "2026-11-10",
    "2026-11-16",
    "Selasa, 17 November 2026 (Siklus 13 · 10–16 Nov)",
    "Evaluasi Rapat Minggu Lalu (Siklus 13 · 17 Nov 2026)",
  );

  const periodCycle12 = buildPeriodRecap(
    "2026-11-03",
    "2026-11-09",
    "Selasa, 10 November 2026 (Siklus 12 · 3–9 Nov)",
    "Evaluasi Rapat Siklus 12 (10 Nov 2026)",
  );

  const periodCycle11 = buildPeriodRecap(
    "2026-10-27",
    "2026-11-02",
    "Selasa, 3 November 2026 (Siklus 11 · 27 Okt – 2 Nov)",
    "Evaluasi Rapat Siklus 11 (3 Nov 2026)",
  );

  const periodCycle10 = buildPeriodRecap(
    "2026-10-20",
    "2026-10-26",
    "Selasa, 27 Oktober 2026 (Siklus 10 · 20–26 Okt)",
    "Evaluasi Rapat Siklus 10 (27 Okt 2026)",
  );

  const periodCycle9 = buildPeriodRecap(
    "2026-10-13",
    "2026-10-19",
    "Selasa, 20 Oktober 2026 (Siklus 9 · 13–19 Okt)",
    "Evaluasi Rapat Terkini (Siklus 9 · 20 Okt 2026)",
  );

  const periodCycle8 = buildPeriodRecap(
    "2026-10-06",
    "2026-10-12",
    "Selasa, 13 Oktober 2026 (Siklus 8 · 6–12 Okt)",
    "Evaluasi Rapat Siklus 8 (13 Okt 2026)",
  );

  const periodCycle7 = buildPeriodRecap(
    "2026-09-29",
    "2026-10-05",
    "Selasa, 6 Oktober 2026 (Siklus 7 · 29 Sep – 5 Okt)",
    "Evaluasi Rapat Siklus 7 (6 Okt 2026)",
  );

  const periodCycle6 = buildPeriodRecap(
    "2026-09-22",
    "2026-09-28",
    "Selasa, 29 September 2026 (Siklus 6 · 22–28 Sep)",
    "Evaluasi Rapat Siklus 6 (29 Sep 2026)",
  );

  const periodCycle5 = buildPeriodRecap(
    "2026-09-15",
    "2026-09-21",
    "Selasa, 22 September 2026 (Siklus 5 · 15–21 Sep)",
    "Evaluasi Historis Siklus 5 (22 Sep 2026)",
  );

  // Extract spreadsheet followers per branch (H+3 latest recorded)
  const spreadsheetFollowersByBranch: Record<string, any> = {};
  branchConfigs.forEach((cfg) => {
    const sheet = workbook.Sheets[cfg.sheetName];
    if (!sheet) return;
    const rawRows: any[] = XLSX.utils.sheet_to_json(sheet);
    const withFollowers = rawRows.filter(
      (r) =>
        r["Jumlah Followers (Instagram)"] &&
        r["Jumlah Followers (Instagram)"] !== "-",
    );
    const last = withFollowers[withFollowers.length - 1];
    const followersCount = last
      ? normalizeFollowers(
          last["Jumlah Followers (Instagram)"],
          cfg.isKFollowers,
        )
      : 0;
    const lastDate = last
      ? parseExcelDate(
          last["Tanggal Laporan"] ||
            last["Cap waktu"] ||
            last["Tanggal Upload"],
        )
      : null;
    spreadsheetFollowersByBranch[cfg.branchKey] = {
      branchName: cfg.branchName,
      city: cfg.city,
      followers: followersCount,
      followersFormatted:
        followersCount >= 100000
          ? Math.round(followersCount / 1000) + "K"
          : followersCount.toLocaleString("id-ID"),
      lastRecordedDate: lastDate,
      pic: cfg.picDefault,
    };
  });

  // Extract all Bonus rows from Spreadsheet (Bonus Gaji Tim Konten per 3 hari)
  const allBonusEntries: any[] = [];
  branchConfigs.forEach((cfg) => {
    const sheet = workbook.Sheets[cfg.sheetName];
    if (!sheet) return;
    const rawRows: any[] = XLSX.utils.sheet_to_json(sheet);
    rawRows.forEach((r, idx) => {
      const b = r["Bonus"];
      const numB =
        typeof b === "number"
          ? b
          : parseInt(String(b).replace(/[^0-9]/g, "")) || 0;
      if (numB > 0) {
        const formatPic = (p: any) => {
          const s = String(p || "").trim();
          if (!s) return cfg.picDefault;
          return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
        };
        allBonusEntries.push({
          id: `${cfg.sheetName.toLowerCase()}-bonus-${idx}`,
          branch: cfg.branchName,
          city: cfg.city,
          pic: formatPic(r["Pengisi Laporan"] || cfg.picDefault),
          title: r["Judul Reels 2"] || r["Judul Reels"] || "-",
          uploadDate: parseExcelDate(r["Tanggal Upload"]),
          reviewDate: parseExcelDate(r["Tanggal Laporan"]),
          viewersH3: cleanMetric(r["Jumlah Viewers"], true),
          likesH3: cleanMetric(r["Jumlah Like"], false),
          bonusAmount: numB,
          bonusFormatted: "Rp " + numB.toLocaleString("id-ID"),
        });
      }
    });
  });

  allBonusEntries.sort((a, b) =>
    (b.reviewDate || "").localeCompare(a.reviewDate || ""),
  );

  const byPicSummary: Record<string, any> = {};
  allBonusEntries.forEach((item) => {
    if (!byPicSummary[item.pic]) {
      byPicSummary[item.pic] = {
        pic: item.pic,
        branch: item.branch,
        count: 0,
        totalAmount: 0,
        totalAmountFormatted: "",
      };
    }
    byPicSummary[item.pic].count++;
    byPicSummary[item.pic].totalAmount += item.bonusAmount;
    byPicSummary[item.pic].totalAmountFormatted =
      "Rp " + byPicSummary[item.pic].totalAmount.toLocaleString("id-ID");
  });

  const bonusSummary = {
    totalBonusPaid: allBonusEntries.reduce(
      (sum, item) => sum + item.bonusAmount,
      0,
    ),
    totalBonusPaidFormatted:
      "Rp " +
      allBonusEntries
        .reduce((sum, item) => sum + item.bonusAmount, 0)
        .toLocaleString("id-ID"),
    totalEligibleVideos: allBonusEntries.length,
    byPic: Object.values(byPicSummary).sort(
      (a, b) => b.totalAmount - a.totalAmount,
    ),
    entries: allBonusEntries,
  };

  // Additional Operational Sheets
  const designSheet =
    workbook.Sheets["Database Desain"] ||
    workbook.Sheets["Form_Responses6"] ||
    workbook.Sheets["Form Responses 6"];
  const rawDesign: any[] = designSheet
    ? XLSX.utils.sheet_to_json(designSheet)
    : [];
  const databaseDesain: any[] = rawDesign.map((r, i) => {
    const rawTs = r["Cap waktu"] || r["Timestamp"] || r["timestamp"];
    const rawDate = r["Tanggal, Bulan"] || r["Tanggal"] || r["date"];
    const pic = String(r["Penginput"] || r["PIC"] || r["pic"] || "-").trim();
    const designName = String(
      r[
        "Nama Desain *tambahkan keterangan jika hasil Revisi (Contoh : Nama File-Revisi 2)"
      ] ||
        r["Nama Desain"] ||
        r["designName"] ||
        "-",
    ).trim();
    const fileUrl = String(
      r["Upload File "] || r["Upload File"] || r["fileUrl"] || "",
    ).trim();
    return {
      id: `desain-${i}`,
      timestamp: parseExcelDateTime(rawTs),
      date: parseExcelShortDate(rawDate),
      pic,
      designName,
      fileUrl,
      creator: pic,
      designTitle: designName,
      sourceSheet: "Database Desain",
    };
  });

  // Tab Rekap Desain (Form_Responses10) - Mas Yanuar Daily Design Log
  const rekapDesainSheet = workbook.Sheets["Rekap Desain"];
  const rekapDesainEntries: any[] = [];
  if (rekapDesainSheet) {
    const rawRekapRows: any[] = XLSX.utils.sheet_to_json(rekapDesainSheet, {
      header: 1,
    });
    for (let i = 1; i < rawRekapRows.length; i++) {
      const row = rawRekapRows[i];
      if (!row || !row.length) continue;
      const rawTs = row[0];
      const rawDate = row[1];
      const pic = String(row[2] || "").trim();
      if (!pic || pic === ".") continue; // skip dummy test row

      const tasks = String(row[3] || "").trim();
      const completedCount = Number(row[4]) || 0;
      const pendingCount = row[5] !== undefined ? String(row[5]).trim() : "-";
      const obstacle = row[6] !== undefined ? String(row[6]).trim() : "-";

      const timestamp = parseExcelDateTime(rawTs);
      const date = parseExcelShortDate(rawDate);

      const designs: any[] = [];
      const designPairs = [
        { name: row[7], url: row[8] },
        { name: row[9], url: row[10] },
        { name: row[11], url: row[12] },
        { name: row[13], url: row[14] },
        { name: row[15], url: row[16] },
      ];

      designPairs.forEach((dp, dIdx) => {
        const dName = String(dp.name || "").trim();
        const dUrl = String(dp.url || "").trim();
        if (dName && dName !== "-") {
          designs.push({ name: dName, fileUrl: dUrl });
          databaseDesain.push({
            id: `rekap-desain-${i}-${dIdx}`,
            timestamp,
            date,
            pic: pic || "Yanuar",
            creator: pic || "Yanuar",
            designName: dName,
            designTitle: dName,
            fileUrl: dUrl,
            tasks,
            obstacle,
            pendingCount,
            sourceSheet: "Rekap Desain",
          });
        }
      });

      rekapDesainEntries.push({
        id: `rekap-row-${i}`,
        timestamp,
        date,
        pic: pic || "Yanuar",
        tasks,
        completedCount,
        pendingCount,
        obstacle,
        designs,
      });
    }
  }

  const proposalSheet = workbook.Sheets["Form Proposal"];
  const rawProposal: any[] = proposalSheet
    ? XLSX.utils.sheet_to_json(proposalSheet)
    : [];
  const formProposal = rawProposal
    .filter(
      (r) =>
        (r["Nama Event/Kegiatan"] || r["Nama Perusahaan/Sekolah/Event"]) &&
        String(r["Nama Event/Kegiatan"] || "").trim() !== "-",
    )
    .map((r, i) => {
      const eventClean = String(
        r["Nama Event/Kegiatan"] ||
          r["Nama Perusahaan/Sekolah/Event"] ||
          "event",
      )
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 24);
      const dateClean = (
        parseExcelDate(r["Tanggal Pelaksanaan Event/Kegiatan"]) || "nodate"
      ).replace(/[^a-z0-9]/g, "");
      const phoneClean = String(r["Nomor Hp Pengaju"] || "")
        .replace(/[^0-9]/g, "")
        .slice(-4);
      const stableId = `prop_${eventClean}_${dateClean}_${phoneClean || i}`;
      return {
        id: `proposal-${i}`,
        stableId,
        timestamp: parseExcelDate(r["Cap waktu"]),
        institution: String(r["Nama Perusahaan/Sekolah/Event"] || "-").trim(),
        targetBranch: String(
          r["Pengajuan Untuk Cabang"] || "Purwokerto",
        ).trim(),
        eventName: String(r["Nama Event/Kegiatan"] || "-").trim(),
        eventDate: parseExcelDate(r["Tanggal Pelaksanaan Event/Kegiatan"]),
        description: String(
          r["Deskripsi Singkat Event/Kegiatan"] || "-",
        ).trim(),
        benefit: String(r["Banefit Yang Ditawarkan"] || "-").trim(),
        applicantName: String(r["Nama Pengaju"] || "-").trim(),
        applicantPhone: String(r["Nomor Hp Pengaju"] || "-").trim(),
        fileUrl: String(r["File Proposal Event/Kegiatan"] || "").trim(),
        sheetNote:
          r["Kolom 1"] && String(r["Kolom 1"]).trim() !== "-"
            ? String(r["Kolom 1"]).trim()
            : "",
      };
    });

  // ─── Live Web Proposals from optikiseeyou.com / Cloudflare R2 ───
  let webProposals: any[] = [];
  try {
    const r2Url =
      "https://pub-e4717ece411e494f82f5057d8bb6382b.r2.dev/data/sponsorships.json";
    const sponsorRes = await fetch(r2Url, {
      cache: "no-store",
      headers: { "User-Agent": "OptikISeeYou-Intelligence/1.0" },
    });
    if (sponsorRes.ok) {
      const liveJson = await sponsorRes.json();
      if (Array.isArray(liveJson)) {
        webProposals = liveJson.map((item: any, i: number) => {
          const eventClean = String(
            item.namaKegiatan || item.instansi || "event",
          )
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "")
            .slice(0, 24);
          const dateClean = String(item.tanggalKegiatan || "nodate").replace(
            /[^a-z0-9]/g,
            "",
          );
          const phoneClean = String(item.whatsapp || "")
            .replace(/[^0-9]/g, "")
            .slice(-4);
          const stableId =
            item.id || `prop_${eventClean}_${dateClean}_${phoneClean || i}`;
          const benefitStr = Array.isArray(item.bentukSponsor)
            ? item.bentukSponsor.join(", ")
            : String(item.bentukSponsor || "-");

          let noteText = "Pengajuan Website (optikiseeyou.com)";
          if (item.status && item.status !== "Menunggu Review") {
            noteText = `Status Web: ${item.status}`;
            if (item.catatanInternal) {
              noteText += ` (${item.catatanInternal})`;
            }
          }

          return {
            id: item.id || `web-proposal-${i}`,
            stableId,
            timestamp: item.createdAt ? item.createdAt.slice(0, 10) : null,
            institution: String(item.instansi || "-").trim(),
            targetBranch: String(item.cabang || "Purwokerto").trim(),
            eventName: String(item.namaKegiatan || "-").trim(),
            eventDate: item.tanggalKegiatan
              ? String(item.tanggalKegiatan).slice(0, 10)
              : null,
            description: String(item.resumeKegiatan || "-").trim(),
            benefit: benefitStr,
            applicantName: String(item.nama || "-").trim(),
            applicantPhone: String(item.whatsapp || "-").trim(),
            fileUrl: String(item.proposalUrl || "").trim(),
            sheetNote: noteText,
          };
        });
      }
    }
  } catch (errWeb) {
    console.warn("Failed to fetch live web proposals from R2:", errWeb);
  }

  // Merge web proposals (placed first) with Google Sheet proposals, avoiding duplicates
  const combinedProposal = [...webProposals];
  for (const p of formProposal) {
    const isDup = combinedProposal.some((w) => {
      if (w.id === p.id || (w.stableId && w.stableId === p.stableId))
        return true;
      const nameW = String(w.eventName || "")
        .trim()
        .toLowerCase();
      const nameP = String(p.eventName || "")
        .trim()
        .toLowerCase();
      const phoneW = String(w.applicantPhone || "").replace(/[^0-9]/g, "");
      const phoneP = String(p.applicantPhone || "").replace(/[^0-9]/g, "");
      const validPhoneMatch =
        phoneW.length >= 6 &&
        phoneP.length >= 6 &&
        phoneW.slice(-8) === phoneP.slice(-8);
      return nameW && nameP && nameW === nameP && validPhoneMatch;
    });
    if (!isDup) {
      combinedProposal.push(p);
    }
  }

  const pengajuanSheet = workbook.Sheets["Form Pengajuan"];
  const rawPengajuan: any[] = pengajuanSheet
    ? XLSX.utils.sheet_to_json(pengajuanSheet)
    : [];
  const formPengajuan = rawPengajuan.map((r, i) => ({
    id: `pengajuan-${i}`,
    timestamp: parseExcelDate(r["Cap waktu"]),
    branch: r["Cabang"] || "-",
    applicantName: (r["Nama Pengaju"] || "-")
      .replace(/^(Mba|Mas|Pak|Bu|Kak)\s+/i, "")
      .trim(),
    requestedItems:
      r["Alat/barang yang diajukan (tuliskan juga jumlahnya)"] || "-",
    purpose: r["Tujuan/alasan pengajuan"] || "-",
  }));

  const totalNetworkIG = Object.values(spreadsheetFollowersByBranch).reduce(
    (sum: number, b: any) => sum + (b.followers || 0),
    0,
  );
  const totalNetworkTT = Object.values(allFollowerDaily).reduce(
    (sum: number, list: any[]) => {
      const last = list && list.length > 0 ? list[list.length - 1] : null;
      return sum + (last?.tiktokFollowers || 0);
    },
    0,
  );

  const output = {
    syncTimestamp: new Date().toISOString(),
    sourceUrl:
      "https://docs.google.com/spreadsheets/d/1BU0fIDP656Y-eue55bWVSxeaixSeFJwR3GP1n8kwBYc/edit?usp=sharing",
    officialAccounts: [
      {
        name: "Optik I See You Purwokerto (Pusat)",
        handle: "@iseeyou.glasses",
        url: "https://www.instagram.com/iseeyou.glasses/",
        city: "Purwokerto",
        pic: "Ilya & Nuha",
      },
      {
        name: "Optik I See You Purbalingga",
        handle: "@iseeyou.purbalingga",
        url: "https://www.instagram.com/iseeyou.purbalingga/",
        city: "Purbalingga",
        pic: "Dinda",
      },
      {
        name: "Optik I See You Cilacap",
        handle: "@iseeyou.cilacap",
        url: "https://www.instagram.com/iseeyou.cilacap/",
        city: "Cilacap",
        pic: "Intan",
      },
      {
        name: "Optik I See You Wonosobo",
        handle: "@iseeyou.wonosobo",
        url: "https://www.instagram.com/iseeyou.wonosobo/",
        city: "Wonosobo",
        pic: "Izza",
      },
      {
        name: "Lunar Eyewear Tegal (Second Brand)",
        handle: "@lunareyewear.co",
        url: "https://www.instagram.com/lunareyewear.co",
        city: "Tegal",
        pic: "Amanda",
      },
    ],
    picTracker: picTracker,
    storyData: storyItems,
    branchReels: allBranchReels,
    dailyFollowersTracker: allFollowerDaily,
    spreadsheetFollowersByBranch: spreadsheetFollowersByBranch,
    bonusSummary: bonusSummary,
    databaseDesain: databaseDesain,
    rekapDesain: rekapDesainEntries,
    formProposal: combinedProposal,
    formPengajuan: formPengajuan,
    executiveRecap: {
      meetingTarget: "Rapat Evaluasi Mingguan (Selasa, 15 Desember 2026)",
      activeCycleId: "cycle-17",
      liveFollowersByBranch: igLiveCache?.accounts || null,
      spreadsheetFollowersByBranch: spreadsheetFollowersByBranch,
      igLiveCache: igLiveCache || null,
      bonusSummary: bonusSummary,
      latestTotalNetworkFollowers: {
        instagram: totalNetworkIG,
        tiktok: totalNetworkTT,
      },
      periods: {
        cycle17: periodCycle17,
        cycle16: periodCycle16,
        cycle15: periodCycle15,
        cycle14: periodCycle14,
        cycle13: periodCycle13,
        cycle12: periodCycle12,
        cycle11: periodCycle11,
        cycle10: periodCycle10,
        cycle9: periodCycle9,
        cycle8: periodCycle8,
        cycle7: periodCycle7,
        cycle6: periodCycle6,
        cycle5: periodCycle5,
        monthDecember: periodMonthDecember,
        monthNovember: periodMonthNovember,
        // Backward-compatibility keys for existing UI components:
        currentMeeting: periodCycle17,
        lastTuesday: periodCycle16,
        nextTuesday: periodCycle15,
      },
      activePeriodKey: "currentMeeting",
    },
  };

  saveSheetsData(output);

  // ─── AUTO-SYNC: Collect all reel URLs from spreadsheet & update IG live cache ───
  // This runs in the background so it doesn't block the API response.
  // Every time the spreadsheet syncs, we also refresh Instagram metrics automatically.
  try {
    const allReelUrls: string[] = [];
    Object.values(allBranchReels).forEach((rows: any[]) => {
      rows.forEach((r) => {
        const urls = [r.reelsLink, r.feedLink].filter(
          (u: string) => u && u.startsWith("https://www.instagram.com/"),
        );
        urls.forEach((u: string) => allReelUrls.push(u));
      });
    });
    const uniqueUrls = [...new Set(allReelUrls)];

    if (uniqueUrls.length > 0) {
      // Fire-and-forget: update IG cache with all discovered URLs
      (async () => {
        try {
          const igCachePath = path.join(tmpdir(), "imi-instagram-pending.json");
          let igCache: any = {
            ...igLiveCache,
            reels: { ...igLiveCache?.reels },
          };
          if (fs.existsSync(igCachePath)) {
            igCache = JSON.parse(fs.readFileSync(igCachePath, "utf-8"));
          }

          // Add any new URLs not yet in cache
          let newUrlsAdded = 0;
          for (const url of uniqueUrls) {
            if (!igCache.reels[url]) {
              igCache.reels[url] = {
                url,
                likes: 0,
                viewers: 0,
                comments: 0,
                pendingSync: true,
              };
              newUrlsAdded++;
            }
          }

          if (newUrlsAdded > 0) {
            igCache.pendingSyncUrls = uniqueUrls;
            try {
              fs.writeFileSync(
                igCachePath,
                JSON.stringify(igCache, null, 2),
                "utf-8",
              );
            } catch {
              // Serverless read-only fallback
            }
          }
        } catch {
          // Non-blocking: ignore errors
        }
      })();
    }
  } catch {
    // Non-blocking
  }

  return output;
}

let pending: ReturnType<typeof syncSpreadsheetData> | undefined;
function refreshSheets() {
  return (pending ??= syncSpreadsheetData().finally(() => {
    pending = undefined;
  }));
}
function project(
  req: NextRequest,
  data: Parameters<typeof getDashboardServerSnapshot>[0],
) {
  if (!data) return null;
  const view = req.nextUrl.searchParams.get("view");
  if (view === "landing") {
    return {
      branchReels: Object.fromEntries(
        ALL_BRANCH_LOCATIONS.map((b) => [
          b.branchId,
          (data.branchReels["Rekap " + b.code] || [])
            .filter((r) => !r.isDayOff)
            .map((r) => ({ likes: r.likes })),
        ]),
      ),
      spreadsheetFollowersByBranch: Object.fromEntries(
        ALL_BRANCH_LOCATIONS.map((b) => [
          b.branchId,
          {
            instagram: (data.branchReels["Rekap " + b.code] || [])
              .filter((r) => r.igFollowers > 0)
              .sort((a, b) => b.reportDate.localeCompare(a.reportDate))[0]
              ?.igFollowers,
          },
        ]),
      ),
    };
  }
  if (view === "dashboard") return getDashboardServerSnapshot(data);
  if (view === "pic") {
    const cycle = Number(req.nextUrl.searchParams.get("cycle"));
    if (!Number.isSafeInteger(cycle) || cycle < 1 || cycle > 10000) return null;
    const { startDate, endDate } = computeCycleByNumber(cycle);
    const inside = (row: { reportDate: string | null }) =>
      !!row.reportDate &&
      row.reportDate >= startDate &&
      row.reportDate <= endDate;
    return {
      nuhaStory: data.storyData.filter(inside),
      branchReels: Object.fromEntries(
        Object.entries(data.branchReels).map(([key, items]) => [
          key,
          items.filter(inside),
        ]),
      ),
    };
  }
  return data;
}

// GET: returns cached data or automatically syncs if older than 5 minutes or fresh requested
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    if (
      searchParams.get("view") !== "landing" &&
      !(await isSectionUnlocked("workspace"))
    )
      return NextResponse.json({ success: false }, { status: 401 });
    const forceFresh =
      searchParams.get("view")!=="landing" && (searchParams.get("fresh") === "true" ||
      searchParams.get("force") === "true");

    const cached = loadCachedSheetsData();
    const MAX_CACHE_AGE_MS = 5 * 60 * 1000;

    // If cache is younger than 5 minutes (300,000 ms) and force is not requested, return fast cache
    if (
      cached &&
      (cached.ageMs < MAX_CACHE_AGE_MS ||
        req.nextUrl.searchParams.get("view") === "pic") &&
      !forceFresh
    ) {
      return NextResponse.json({
        success: true,
        data: project(req, cached.data),
        source: "cache",
        ageSeconds: Math.round(cached.ageMs / 1000),
      });
    }

    // Otherwise, perform live automatic sync
    const freshData = await refreshSheets();
    saveSheetsData(freshData);

    return NextResponse.json({
      success: true,
      data: project(req, freshData),
      source: "live_sync",
      ageSeconds: 0,
    });
  } catch (err: any) {
    // If live sync fails but we have stale cache, return stale cache with explicit warning
    const cached = loadCachedSheetsData();
    if (cached) {
      return NextResponse.json({
        success: true,
        data: {
          ...project(req, cached.data),
          isStale: true,
          lastSuccessfulSync: cached.data.syncTimestamp,
        },
        source: "stale_fallback",
        warning: `Live sync Google Sheets gagal (${err.message}). Menampilkan snapshot data terakhir yang berhasil tersimpan (${cached.data.syncTimestamp || "tersimpan"}).`,
      });
    }
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// POST: explicit on-demand sync (with optional webhook secret protection)
export async function POST(req: NextRequest) {
  try {
    const envSecret = process.env.SYNC_SECRET || process.env.WEBHOOK_SECRET;
    const webhook =
      envSecret && req.headers.get("authorization") === `Bearer ${envSecret}`;
    if (!webhook && !(await isSectionUnlocked("workspace")))
      return NextResponse.json({ success: false }, { status: 401 });

    const data = await refreshSheets();
    saveSheetsData(data);
    if (webhook) return NextResponse.json({ success: true });

    return NextResponse.json({
      success: true,
      message: "Sinkronisasi Google Sheets berhasil diperbarui!",
      data: project(req, data),
      source: "live_sync",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

import { GetObjectCommand, paginateListObjectsV2 } from "@aws-sdk/client-s3";
import {
  getR2Client,
  R2_BUCKET_NAME,
  deduplicateBookings,
  type R2BookingRecord,
} from "./cloudflare-r2";
import {
  getWibToday,
  computeCycleByNumber,
  getCalendarCycleNumber,
} from "./cadence-config";
import { normalizeBranchId } from "./branch-accounts";

export interface DailyTraffic {
  date: string;
  sessions: number | null;
  bookings: number | null;
  branches: Record<string, number>;
}
export function dashboardPeriod(value: string) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 14 || n > getCalendarCycleNumber() + 1)
    return null;
  const { startDate, endDate } = computeCycleByNumber(n);
  return { startDate, endDate };
}

// Keep patient details server-side. The dashboard receives only counts per day.
export async function dailyTraffic(startDate: string, endDate: string) {
  const s3 = getR2Client();
  const days: DailyTraffic[] = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.parse(startDate) + i * 86400000)
      .toISOString()
      .slice(0, 10),
    sessions: null,
    bookings: null,
    branches: {},
  }));
  const months = new Set([startDate.slice(0, 7), endDate.slice(0, 7)]);
  await Promise.all(
    [...months].map(async (month) => {
      const range = days.filter(
        (d) => d.date.startsWith(month) && d.date <= getWibToday(),
      );
      if (!range.length) return;
      async function list(prefix: string) {
        const objects = [];
        for await (const page of paginateListObjectsV2(
          { client: s3 },
          { Bucket: R2_BUCKET_NAME, Prefix: prefix },
        )) {
          for (const item of page.Contents || [])
            if (item.Key && !item.Key.endsWith("/")) objects.push(item);
        }
        return objects;
      }
      await Promise.allSettled([
        (async () => {
          const files = await list(`tryon/${month}/sessions/`);
          if (!files.length) return;
          for (const day of range)
            day.sessions = files.filter(
              (f) => f.LastModified && getWibToday(f.LastModified) === day.date,
            ).length;
        })(),
        (async () => {
          const keys = (await list(`antrian/${month}/`)).filter((f) =>
            f.Key?.endsWith(".json"),
          );
          const rows: R2BookingRecord[] = [];
          for (let i = 0; i < keys.length; i += 10) {
            await Promise.all(
              keys.slice(i, i + 10).map(async (f) => {
                const obj = await s3.send(
                  new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: f.Key }),
                );
                const row = JSON.parse(
                  (await obj.Body?.transformToString()) || "null",
                );
                if (
                  row?.timestamp &&
                  Number.isFinite(Date.parse(row.timestamp))
                )
                  rows.push(row);
              }),
            );
          }
          if (!rows.length) return;
          for (const d of range) d.bookings = 0;
          for (const row of deduplicateBookings(rows).canonicalBookings) {
            const day = range.find(
              (d) => d.date === getWibToday(new Date(row.timestamp)),
            );
            if (!day) continue;
            const id = normalizeBranchId(row.branch);
            day.bookings = (day.bookings ?? 0) + 1;
            day.branches[id] = (day.branches[id] ?? 0) + 1;
          }
        })(),
      ]);
    }),
  );
  return days;
}

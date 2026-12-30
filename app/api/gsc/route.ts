import { isSectionUnlocked } from "@/lib/auth";
import { GoogleAuth } from "google-auth-library";
import { dashboardPeriod } from "@/lib/dashboard-traffic";
import { NextRequest, NextResponse } from "next/server";
import { fetchGscReport } from "@/lib/gsc";
import { getMonthlyWebPerformanceData } from "@/lib/monthly-web-performance";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const cycle = searchParams.get("cycle");
    if (cycle !== null) {
      if (!(await isSectionUnlocked("workspace")))
        return NextResponse.json({ success: false }, { status: 401 });
      const range = dashboardPeriod(cycle);
      if (!range) return NextResponse.json({ success: false }, { status: 400 });
      const { GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY, GSC_SITE_URL } = process.env;
      if (!GSC_CLIENT_EMAIL || !GSC_PRIVATE_KEY)
        return NextResponse.json({ status: "unconfigured" });
      try {
        const auth = new GoogleAuth({
          credentials: {
            client_email: GSC_CLIENT_EMAIL,
            private_key: GSC_PRIVATE_KEY.replace(/\\n/g, "\n"),
          },
          scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
        });
        const site = encodeURIComponent(
          GSC_SITE_URL || "sc-domain:optikiseeyou.com",
        );
        const response = await auth.request<{
          rows?: { keys: string[]; clicks: number; impressions: number }[];
        }>({
          url: `https://www.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
          method: "POST",
          timeout: 10000,
          data: { ...range, dimensions: ["date"] },
        });
        return NextResponse.json(
          { status: "ok", rows: response.data.rows || [] },
          { headers: { "Cache-Control": "private, max-age=300" } },
        );
      } catch {
        return NextResponse.json({ status: "unavailable" });
      }
    }
    const timeframe = (searchParams.get("timeframe") || "weekly") as
      "weekly" | "monthly";
    const month = searchParams.get("month");

    const report = await fetchGscReport(
      timeframe === "monthly" ? "monthly" : "weekly",
    );
    const monthlyPerformance = month
      ? getMonthlyWebPerformanceData(month)
      : undefined;

    return NextResponse.json(
      {
        success: true,
        source: "estimate",
        data: report,
        monthlyPerformance,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control":
            "no-cache, no-store, must-revalidate, max-age=0, s-maxage=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      },
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
        },
      },
    );
  }
}

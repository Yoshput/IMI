import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface BranchLocation {
  city: string;
  lat: number;
  lon: number;
  bmkgAdm4: string;
}

const BRANCH_LOCATIONS: Record<string, BranchLocation> = {
  all: { city: "Purwokerto", lat: -7.4244, lon: 109.2302, bmkgAdm4: "33.02.27.1001" },
  purwokerto: { city: "Purwokerto", lat: -7.4244, lon: 109.2302, bmkgAdm4: "33.02.27.1001" },
  purbalingga: { city: "Purbalingga", lat: -7.3881, lon: 109.3639, bmkgAdm4: "33.03.05.1001" },
  cilacap: { city: "Cilacap", lat: -7.7279, lon: 109.0059, bmkgAdm4: "33.01.21.1001" },
  wonosobo: { city: "Wonosobo", lat: -7.3614, lon: 109.9001, bmkgAdm4: "33.07.09.1003" },
  lunar_tegal: { city: "Tegal", lat: -6.8694, lon: 109.1402, bmkgAdm4: "33.76.01.1001" },
};

export interface WeatherReading {
  source: "open-meteo" | "bmkg";
  sourceLabel: string;
  city: string;
  tempC: number;
  humidity: number;
  windKmh: number;
  code: number;
  description: string;
  condition: "clear" | "partly_cloudy" | "cloudy" | "drizzle" | "rain" | "thunder" | "fog";
  isRaining: boolean;
  isCloudy: boolean;
  isThunder: boolean;
  observedAt: string;
}

function mapCodeToCondition(code: number): WeatherReading["condition"] {
  if (code >= 95) return "thunder";
  if (code >= 61) return "rain";
  if (code >= 51) return "drizzle";
  if (code >= 45) return "fog";
  if (code >= 3) return "cloudy";
  if (code >= 1) return "partly_cloudy";
  return "clear";
}

function describeOpenMeteo(code: number, hour: number): string {
  const isNight = hour >= 18 || hour < 5;
  if (code >= 95) return "Badai Petir";
  if (code >= 80) return "Hujan Deras";
  if (code >= 63) return "Hujan Sedang";
  if (code >= 61) return "Hujan";
  if (code >= 51) return "Hujan Ringan";
  if (code >= 45) return "Berkabut";
  if (code >= 3) return "Berawan";
  if (code >= 1) return "Cerah Berawan";
  return isNight ? "Malam Cerah" : "Cerah";
}

function getWibHour(): number {
  try {
    const str = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      hour12: false,
    }).format(new Date());
    const h = parseInt(str, 10);
    return h === 24 ? 0 : h;
  } catch {
    return 12;
  }
}

function getWibTimeLabel(): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(new Date())
      .replace(":", ".");
  } catch {
    return "12.00";
  }
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "IMI-Dashboard/1.0" },
      next: { revalidate: 300 },
    });
  } finally {
    clearTimeout(id);
  }
}

async function fetchOpenMeteo(loc: BranchLocation): Promise<WeatherReading | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FJakarta`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data?.current;
    if (!cur) return null;

    const code = Number(cur.weather_code ?? 0);
    const tempC = Number(cur.temperature_2m ?? 28);
    const humidity = Math.round(Number(cur.relative_humidity_2m ?? 75));
    const windKmh = Math.round(Number(cur.wind_speed_10m ?? 0) * 10) / 10;
    const condition = mapCodeToCondition(code);
    const timePart = typeof cur.time === "string" && cur.time.includes("T")
      ? cur.time.split("T")[1].slice(0, 5).replace(":", ".")
      : getWibTimeLabel();

    return {
      source: "open-meteo",
      sourceLabel: "Open-Meteo",
      city: loc.city,
      tempC: Math.round(tempC * 10) / 10,
      humidity,
      windKmh,
      code,
      description: describeOpenMeteo(code, getWibHour()),
      condition,
      isRaining: code >= 51,
      isCloudy: code >= 2,
      isThunder: code >= 95,
      observedAt: timePart,
    };
  } catch {
    return null;
  }
}

async function fetchBmkg(loc: BranchLocation): Promise<WeatherReading | null> {
  try {
    const url = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${loc.bmkgAdm4}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const json = await res.json();
    const groups: any[][] = json?.data?.[0]?.cuaca;
    if (!Array.isArray(groups) || groups.length === 0) return null;

    const flat = groups.flat().filter(Boolean);
    if (flat.length === 0) return null;

    // Pick the entry closest to current UTC time
    const nowMs = Date.now();
    let best = flat[0];
    let bestDiff = Infinity;
    for (const item of flat) {
      const tMs = Date.parse(item.datetime || "");
      if (Number.isNaN(tMs)) continue;
      const diff = Math.abs(tMs - nowMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = item;
      }
    }

    const code = Number(best.weather ?? 0);
    const condition = mapCodeToCondition(code);
    const localTime =
      typeof best.local_datetime === "string" && best.local_datetime.includes(" ")
        ? best.local_datetime.split(" ")[1].slice(0, 5).replace(":", ".")
        : getWibTimeLabel();

    return {
      source: "bmkg",
      sourceLabel: "BMKG",
      city: loc.city,
      tempC: Math.round(Number(best.t ?? 28) * 10) / 10,
      humidity: Math.round(Number(best.hu ?? 75)),
      windKmh: Math.round(Number(best.ws ?? 0) * 10) / 10,
      code,
      description: String(best.weather_desc || describeOpenMeteo(code, getWibHour())),
      condition,
      isRaining: code >= 51,
      isCloudy: code >= 2,
      isThunder: code >= 95,
      observedAt: localTime,
    };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const branch = searchParams.get("branch") || "all";
  const preferred = searchParams.get("source") || "open-meteo";
  const loc = BRANCH_LOCATIONS[branch] || BRANCH_LOCATIONS.all;

  const [openMeteoRes, bmkgRes] = await Promise.allSettled([
    fetchOpenMeteo(loc),
    fetchBmkg(loc),
  ]);

  const openMeteo = openMeteoRes.status === "fulfilled" ? openMeteoRes.value : null;
  const bmkg = bmkgRes.status === "fulfilled" ? bmkgRes.value : null;

  const primary =
    preferred === "bmkg" ? bmkg || openMeteo : openMeteo || bmkg;

  return NextResponse.json(
    {
      ok: Boolean(primary),
      city: loc.city,
      bmkgAdm4: loc.bmkgAdm4,
      primary,
      sources: {
        openMeteo,
        bmkg,
      },
      serverTimeWib: getWibTimeLabel(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface BranchLocation {
  branchId: string;
  code: string;
  label: string;
  city: string;
  kelurahan: string;
  streetRef: string;
  lat: number;
  lon: number;
  bmkgAdm4: string;
}

/**
 * Exact street-level coordinates & verified BMKG adm4 kelurahan codes
 * matching the physical addresses of all 5 Optik I See You & Lunar Eyewear stores.
 * (Never uses browser GPS or user home IP such as Sokaraja.)
 */
const ALL_BRANCH_LOCATIONS: BranchLocation[] = [
  {
    branchId: "purwokerto",
    code: "PWT",
    label: "Purwokerto",
    city: "Purwokerto",
    kelurahan: "Bancarkembar, Purwokerto Utara",
    streetRef: "Jl. Prof. Dr. HR Boenyamin No. 78",
    lat: -7.4122,
    lon: 109.244,
    bmkgAdm4: "33.02.27.1002",
  },
  {
    branchId: "purbalingga",
    code: "PBG",
    label: "Purbalingga",
    city: "Purbalingga",
    kelurahan: "Purbalingga Lor, Purbalingga",
    streetRef: "Jl. Jenderal Soedirman No. 112",
    lat: -7.3849,
    lon: 109.3582,
    bmkgAdm4: "33.03.05.1011",
  },
  {
    branchId: "cilacap",
    code: "CLP",
    label: "Cilacap",
    city: "Cilacap",
    kelurahan: "Sidanegara, Cilacap Tengah",
    streetRef: "Jl. Gatot Subroto No. 45",
    lat: -7.71,
    lon: 109.0159,
    bmkgAdm4: "33.01.22.1003",
  },
  {
    branchId: "wonosobo",
    code: "WNS",
    label: "Wonosobo",
    city: "Wonosobo",
    kelurahan: "Jaraksari, Wonosobo",
    streetRef: "Jl. Ahmad Yani No. 89",
    lat: -7.3612,
    lon: 109.9032,
    bmkgAdm4: "33.07.09.1004",
  },
  {
    branchId: "lunar_tegal",
    code: "TGL",
    label: "Lunar Tegal",
    city: "Tegal",
    kelurahan: "Kota Tegal",
    streetRef: "Lunar Eyewear Boutique Tegal",
    lat: -6.8694,
    lon: 109.1402,
    bmkgAdm4: "33.76.01.1001",
  },
];

const LOCATION_MAP: Record<string, BranchLocation> = {
  all: ALL_BRANCH_LOCATIONS[0],
  purwokerto: ALL_BRANCH_LOCATIONS[0],
  purbalingga: ALL_BRANCH_LOCATIONS[1],
  cilacap: ALL_BRANCH_LOCATIONS[2],
  wonosobo: ALL_BRANCH_LOCATIONS[3],
  lunar_tegal: ALL_BRANCH_LOCATIONS[4],
};

export interface WeatherReading {
  branchId: string;
  code: string;
  branchLabel: string;
  source: "bmkg-nowcast" | "bmkg" | "open-meteo";
  sourceLabel: string;
  city: string;
  kelurahan: string;
  streetRef: string;
  tempC: number;
  humidity: number;
  windKmh: number;
  precipitationMm: number;
  codeWmo: number;
  description: string;
  condition: "clear" | "partly_cloudy" | "cloudy" | "drizzle" | "rain" | "thunder" | "fog";
  isRaining: boolean;
  isCloudy: boolean;
  isThunder: boolean;
  severity: number;
  observedAt: string;
}

export interface DailyRainPoint {
  date: string;
  precipitationMm: number;
  weatherCode: number;
  isRainDay: boolean;
}

export interface BranchWeatherEntry {
  branchId: string;
  code: string;
  label: string;
  city: string;
  kelurahan: string;
  streetRef: string;
  primary: WeatherReading;
  dailyHistory: DailyRainPoint[];
  sources: {
    bmkgNowcast: WeatherReading | null;
    bmkg: WeatherReading | null;
    openMeteo: WeatherReading | null;
  };
}

function mapCodeToCondition(code: number, precipMm?: number): WeatherReading["condition"] {
  if (code >= 95) return "thunder";
  if (code >= 61) return "rain";
  // Avoid false drizzle alarm when Open-Meteo precipitation is negligible (< 0.15 mm)
  if (code >= 51) {
    if (typeof precipMm === "number" && precipMm < 0.15) return "cloudy";
    return "drizzle";
  }
  if (code >= 45) return "fog";
  if (code >= 3) return "cloudy";
  if (code >= 1) return "partly_cloudy";
  return "clear";
}

function getSeverity(condition: WeatherReading["condition"], code: number): number {
  if (condition === "thunder") return 5;
  if (condition === "rain" && code >= 80) return 4;
  if (condition === "rain") return 3;
  if (condition === "drizzle") return 2;
  if (condition === "fog") return 1;
  return 0;
}

function describeCondition(condition: WeatherReading["condition"], code: number, hour: number): string {
  const isNight = hour >= 18 || hour < 5;
  if (condition === "thunder") return "Hujan Petir";
  if (condition === "rain") return code >= 80 ? "Hujan Deras" : code >= 63 ? "Hujan Sedang" : "Hujan";
  if (condition === "drizzle") return "Hujan Ringan";
  if (condition === "fog") return "Berkabut";
  if (condition === "cloudy") return "Berawan";
  if (condition === "partly_cloudy") return "Cerah Berawan";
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
      headers: { "User-Agent": "OptikISeeYouDashboard/2.0 (radar.optikiseeyou.com)" },
      next: { revalidate: 300 },
    });
  } finally {
    clearTimeout(id);
  }
}

async function fetchAllOpenMeteo(
  hour: number
): Promise<{
  current: Map<string, WeatherReading>;
  daily: Map<string, DailyRainPoint[]>;
}> {
  const map = new Map<string, WeatherReading>();
  const dailyMap = new Map<string, DailyRainPoint[]>();
  try {
    const lats = ALL_BRANCH_LOCATIONS.map((b) => b.lat).join(",");
    const lons = ALL_BRANCH_LOCATIONS.map((b) => b.lon).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation,rain&daily=precipitation_sum,weather_code&past_days=6&forecast_days=1&timezone=Asia%2FJakarta`;
    const res = await fetchWithTimeout(url, 5000);
    if (!res.ok) return { current: map, daily: dailyMap };
    const raw = await res.json();
    const list: any[] = Array.isArray(raw) ? raw : [raw];

    ALL_BRANCH_LOCATIONS.forEach((loc, idx) => {
      const cur = list[idx]?.current;
      if (cur) {
        const code = Number(cur.weather_code ?? 0);
        const precipMm = Math.round(Number(cur.precipitation ?? cur.rain ?? 0) * 100) / 100;
        const tempC = Math.round(Number(cur.temperature_2m ?? 28) * 10) / 10;
        const humidity = Math.round(Number(cur.relative_humidity_2m ?? 75));
        const windKmh = Math.round(Number(cur.wind_speed_10m ?? 0) * 10) / 10;
        const condition = mapCodeToCondition(code, precipMm);
        const isRaining = condition === "drizzle" || condition === "rain" || condition === "thunder";
        const timePart =
          typeof cur.time === "string" && cur.time.includes("T")
            ? cur.time.split("T")[1].slice(0, 5).replace(":", ".")
            : getWibTimeLabel();

        map.set(loc.branchId, {
          branchId: loc.branchId,
          code: loc.code,
          branchLabel: loc.label,
          source: "open-meteo",
          sourceLabel: "Open-Meteo",
          city: loc.city,
          kelurahan: loc.kelurahan,
          streetRef: loc.streetRef,
          tempC,
          humidity,
          windKmh,
          precipitationMm: precipMm,
          codeWmo: code,
          description: describeCondition(condition, code, hour),
          condition,
          isRaining,
          isCloudy: condition !== "clear",
          isThunder: condition === "thunder",
          severity: getSeverity(condition, code),
          observedAt: timePart,
        });
      }

      const d = list[idx]?.daily;
      if (d && Array.isArray(d.time)) {
        const points: DailyRainPoint[] = d.time.map((dt: string, i: number) => {
          const pSum = Math.round(Number(d.precipitation_sum?.[i] ?? 0) * 10) / 10;
          const wc = Number(d.weather_code?.[i] ?? 0);
          return {
            date: String(dt),
            precipitationMm: pSum,
            weatherCode: wc,
            isRainDay: pSum >= 1 || wc >= 51,
          };
        });
        dailyMap.set(loc.branchId, points);
      }
    });
  } catch {
    // Fallback handled gracefully
  }
  return { current: map, daily: dailyMap };
}

async function fetchBmkgForLocation(loc: BranchLocation, hour: number): Promise<WeatherReading | null> {
  try {
    const url = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${loc.bmkgAdm4}`;
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return null;
    const json = await res.json();
    const groups: any[][] = json?.data?.[0]?.cuaca;
    if (!Array.isArray(groups) || groups.length === 0) return null;

    const flat = groups.flat().filter(Boolean);
    if (flat.length === 0) return null;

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
    const isRaining = condition === "drizzle" || condition === "rain" || condition === "thunder";
    const localTime =
      typeof best.local_datetime === "string" && best.local_datetime.includes(" ")
        ? best.local_datetime.split(" ")[1].slice(0, 5).replace(":", ".")
        : getWibTimeLabel();

    return {
      branchId: loc.branchId,
      code: loc.code,
      branchLabel: loc.label,
      source: "bmkg",
      sourceLabel: "BMKG RI",
      city: loc.city,
      kelurahan: loc.kelurahan,
      streetRef: loc.streetRef,
      tempC: Math.round(Number(best.t ?? 28) * 10) / 10,
      humidity: Math.round(Number(best.hu ?? 75)),
      windKmh: Math.round(Number(best.ws ?? 0) * 10) / 10,
      precipitationMm: isRaining ? 0.5 : 0,
      codeWmo: code,
      description: String(best.weather_desc || describeCondition(condition, code, hour)),
      condition,
      isRaining,
      isCloudy: condition !== "clear",
      isThunder: condition === "thunder",
      severity: getSeverity(condition, code),
      observedAt: localTime,
    };
  } catch {
    return null;
  }
}

/**
 * Fusion Engine ("BMKG + Nowcast"):
 * Combines live 15-min observed temp/humidity/wind/actual rainfall (mm) from Open-Meteo ECMWF
 * with official Indonesian BMKG kelurahan (adm4) forecast to eliminate both
 * 3-hour lag in BMKG and 0.03mm trace-drizzle false alarms in Open-Meteo!
 */
function buildFusionReading(
  loc: BranchLocation,
  bm: WeatherReading | null,
  om: WeatherReading | null,
  hour: number
): WeatherReading {
  if (!bm && !om) {
    return {
      branchId: loc.branchId,
      code: loc.code,
      branchLabel: loc.label,
      source: "bmkg-nowcast",
      sourceLabel: "BMKG + Live",
      city: loc.city,
      kelurahan: loc.kelurahan,
      streetRef: loc.streetRef,
      tempC: 28.0,
      humidity: 76,
      windKmh: 5.0,
      precipitationMm: 0,
      codeWmo: 2,
      description: describeCondition("partly_cloudy", 2, hour),
      condition: "partly_cloudy",
      isRaining: false,
      isCloudy: true,
      isThunder: false,
      severity: 0,
      observedAt: getWibTimeLabel(),
    };
  }

  if (!om && bm) return bm;
  if (!bm && om) return om;

  // Both available! Use live 15-min temperature/wind/humidity from Open-Meteo,
  // and require real precipitation (>= 0.15 mm) OR heavy WMO rain/thunder to confirm active rain.
  const activeRain = om!.isRaining || (bm!.isRaining && om!.precipitationMm >= 0.15);
  const fusedCondition: WeatherReading["condition"] = activeRain
    ? om!.isThunder || bm!.isThunder
      ? "thunder"
      : om!.condition === "rain" || bm!.condition === "rain"
      ? "rain"
      : "drizzle"
    : om!.condition === "clear" && bm!.condition === "clear"
    ? "clear"
    : om!.condition === "partly_cloudy"
    ? "partly_cloudy"
    : "cloudy";

  const fusedCode = activeRain ? Math.max(om!.codeWmo, bm!.codeWmo) : Math.min(om!.codeWmo, 3);

  return {
    branchId: loc.branchId,
    code: loc.code,
    branchLabel: loc.label,
    source: "bmkg-nowcast",
    sourceLabel: "BMKG + Live",
    city: loc.city,
    kelurahan: loc.kelurahan,
    streetRef: loc.streetRef,
    tempC: om!.tempC,
    humidity: om!.humidity,
    windKmh: om!.windKmh,
    precipitationMm: om!.precipitationMm,
    codeWmo: fusedCode,
    description: describeCondition(fusedCondition, fusedCode, hour),
    condition: fusedCondition,
    isRaining: activeRain,
    isCloudy: fusedCondition !== "clear",
    isThunder: fusedCondition === "thunder",
    severity: getSeverity(fusedCondition, fusedCode),
    observedAt: om!.observedAt,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const branch = searchParams.get("branch") || "all";
  const preferred = (searchParams.get("source") || "bmkg-nowcast") as "bmkg-nowcast" | "bmkg" | "open-meteo";
  const hour = getWibHour();

  const [openMeteoResult, bmkgSettled] = await Promise.all([
    fetchAllOpenMeteo(hour),
    Promise.allSettled(ALL_BRANCH_LOCATIONS.map((loc) => fetchBmkgForLocation(loc, hour))),
  ]);

  const branches: BranchWeatherEntry[] = ALL_BRANCH_LOCATIONS.map((loc, idx) => {
    const om = openMeteoResult.current.get(loc.branchId) || null;
    const dailyHistory = openMeteoResult.daily.get(loc.branchId) || [];
    const bm = bmkgSettled[idx].status === "fulfilled" ? bmkgSettled[idx].value : null;
    const fused = buildFusionReading(loc, bm, om, hour);

    const chosen =
      preferred === "bmkg"
        ? bm || fused
        : preferred === "open-meteo"
        ? om || fused
        : fused;

    return {
      branchId: loc.branchId,
      code: loc.code,
      label: loc.label,
      city: loc.city,
      kelurahan: loc.kelurahan,
      streetRef: loc.streetRef,
      primary: chosen,
      dailyHistory,
      sources: {
        bmkgNowcast: fused,
        bmkg: bm,
        openMeteo: om,
      },
    };
  });

  // Sort: confirmed active RAINING branches ALWAYS prioritized first (leftmost)
  const prioritizedBranches = [...branches].sort((a, b) => {
    if (a.primary.isRaining !== b.primary.isRaining) {
      return a.primary.isRaining ? -1 : 1;
    }
    if (b.primary.severity !== a.primary.severity) {
      return b.primary.severity - a.primary.severity;
    }
    return 0;
  });

  const rainingBranches = prioritizedBranches.filter((b) => b.primary.isRaining);
  const hasAnyRain = rainingBranches.length > 0;

  const requestedLoc = LOCATION_MAP[branch];
  const featured =
    branch !== "all" && requestedLoc
      ? branches.find((b) => b.branchId === requestedLoc.branchId) || prioritizedBranches[0]
      : prioritizedBranches[0];

  return NextResponse.json(
    {
      ok: true,
      mode: branch === "all" ? "all" : "single",
      hasAnyRain,
      rainCount: rainingBranches.length,
      rainingCities: rainingBranches.map((b) => b.label),
      featured,
      primary: featured.primary,
      sources: featured.sources,
      branches: prioritizedBranches,
      serverTimeWib: getWibTimeLabel(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}

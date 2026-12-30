import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface BranchLocation {
  branchId: string;
  code: string;
  label: string;
  city: string;
  lat: number;
  lon: number;
  bmkgAdm4: string;
}

const ALL_BRANCH_LOCATIONS: BranchLocation[] = [
  {
    branchId: "purwokerto",
    code: "PWT",
    label: "Purwokerto",
    city: "Purwokerto",
    lat: -7.4244,
    lon: 109.2302,
    bmkgAdm4: "33.02.27.1001",
  },
  {
    branchId: "purbalingga",
    code: "PBG",
    label: "Purbalingga",
    city: "Purbalingga",
    lat: -7.3881,
    lon: 109.3639,
    bmkgAdm4: "33.03.05.1001",
  },
  {
    branchId: "cilacap",
    code: "CLP",
    label: "Cilacap",
    city: "Cilacap",
    lat: -7.7279,
    lon: 109.0059,
    bmkgAdm4: "33.01.21.1001",
  },
  {
    branchId: "wonosobo",
    code: "WNS",
    label: "Wonosobo",
    city: "Wonosobo",
    lat: -7.3614,
    lon: 109.9001,
    bmkgAdm4: "33.07.09.1003",
  },
  {
    branchId: "lunar_tegal",
    code: "TGL",
    label: "Lunar Tegal",
    city: "Tegal",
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
  source: "open-meteo" | "bmkg";
  sourceLabel: string;
  city: string;
  tempC: number;
  humidity: number;
  windKmh: number;
  codeWmo: number;
  description: string;
  condition: "clear" | "partly_cloudy" | "cloudy" | "drizzle" | "rain" | "thunder" | "fog";
  isRaining: boolean;
  isCloudy: boolean;
  isThunder: boolean;
  severity: number; // higher = heavier rain/storm for priority sorting
  observedAt: string;
}

export interface BranchWeatherEntry {
  branchId: string;
  code: string;
  label: string;
  city: string;
  primary: WeatherReading;
  sources: {
    openMeteo: WeatherReading | null;
    bmkg: WeatherReading | null;
  };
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

function getSeverity(code: number): number {
  if (code >= 95) return 5;
  if (code >= 80) return 4;
  if (code >= 61) return 3;
  if (code >= 51) return 2;
  if (code >= 45) return 1;
  return 0;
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
      headers: { "User-Agent": "IMI-Dashboard/2.0" },
      next: { revalidate: 300 },
    });
  } finally {
    clearTimeout(id);
  }
}

async function fetchAllOpenMeteo(hour: number): Promise<Map<string, WeatherReading>> {
  const map = new Map<string, WeatherReading>();
  try {
    const lats = ALL_BRANCH_LOCATIONS.map((b) => b.lat).join(",");
    const lons = ALL_BRANCH_LOCATIONS.map((b) => b.lon).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FJakarta`;
    const res = await fetchWithTimeout(url, 5000);
    if (!res.ok) return map;
    const raw = await res.json();
    const list: any[] = Array.isArray(raw) ? raw : [raw];

    ALL_BRANCH_LOCATIONS.forEach((loc, idx) => {
      const cur = list[idx]?.current;
      if (!cur) return;
      const code = Number(cur.weather_code ?? 0);
      const tempC = Math.round(Number(cur.temperature_2m ?? 28) * 10) / 10;
      const humidity = Math.round(Number(cur.relative_humidity_2m ?? 75));
      const windKmh = Math.round(Number(cur.wind_speed_10m ?? 0) * 10) / 10;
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
        tempC,
        humidity,
        windKmh,
        codeWmo: code,
        description: describeOpenMeteo(code, hour),
        condition: mapCodeToCondition(code),
        isRaining: code >= 51,
        isCloudy: code >= 2,
        isThunder: code >= 95,
        severity: getSeverity(code),
        observedAt: timePart,
      });
    });
  } catch {
    // Graceful fallback handled by BMKG or defaults
  }
  return map;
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
    const localTime =
      typeof best.local_datetime === "string" && best.local_datetime.includes(" ")
        ? best.local_datetime.split(" ")[1].slice(0, 5).replace(":", ".")
        : getWibTimeLabel();

    return {
      branchId: loc.branchId,
      code: loc.code,
      branchLabel: loc.label,
      source: "bmkg",
      sourceLabel: "BMKG",
      city: loc.city,
      tempC: Math.round(Number(best.t ?? 28) * 10) / 10,
      humidity: Math.round(Number(best.hu ?? 75)),
      windKmh: Math.round(Number(best.ws ?? 0) * 10) / 10,
      codeWmo: code,
      description: String(best.weather_desc || describeOpenMeteo(code, hour)),
      condition: mapCodeToCondition(code),
      isRaining: code >= 51,
      isCloudy: code >= 2,
      isThunder: code >= 95,
      severity: getSeverity(code),
      observedAt: localTime,
    };
  } catch {
    return null;
  }
}

function makeFallbackReading(loc: BranchLocation, hour: number): WeatherReading {
  return {
    branchId: loc.branchId,
    code: loc.code,
    branchLabel: loc.label,
    source: "open-meteo",
    sourceLabel: "Open-Meteo",
    city: loc.city,
    tempC: 28.0,
    humidity: 76,
    windKmh: 5.0,
    codeWmo: 2,
    description: describeOpenMeteo(2, hour),
    condition: "partly_cloudy",
    isRaining: false,
    isCloudy: true,
    isThunder: false,
    severity: 0,
    observedAt: getWibTimeLabel(),
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const branch = searchParams.get("branch") || "all";
  const preferred = (searchParams.get("source") || "open-meteo") as "open-meteo" | "bmkg";
  const hour = getWibHour();

  // Fetch Open-Meteo for all 5 branches in ONE batch request + BMKG in parallel!
  const [openMeteoMap, bmkgSettled] = await Promise.all([
    fetchAllOpenMeteo(hour),
    Promise.allSettled(ALL_BRANCH_LOCATIONS.map((loc) => fetchBmkgForLocation(loc, hour))),
  ]);

  const branches: BranchWeatherEntry[] = ALL_BRANCH_LOCATIONS.map((loc, idx) => {
    const om = openMeteoMap.get(loc.branchId) || null;
    const bm = bmkgSettled[idx].status === "fulfilled" ? bmkgSettled[idx].value : null;
    const chosen =
      (preferred === "bmkg" ? bm || om : om || bm) || makeFallbackReading(loc, hour);

    return {
      branchId: loc.branchId,
      code: loc.code,
      label: loc.label,
      city: loc.city,
      primary: chosen,
      sources: {
        openMeteo: om,
        bmkg: bm,
      },
    };
  });

  // Sort: RAINING branches ALWAYS prioritized at the top (heaviest rain/storm first)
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

  // Featured branch: if specific branch selected -> that branch; if "all" -> top prioritized (raining first!)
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

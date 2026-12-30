"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Moon, Orbit, RotateCcw, Sun } from "lucide-react";
import type { Map as GeoMap, GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ALL_BRANCH_LOCATIONS as stores } from "@/lib/branch-locations";
import { useBranch } from "@/context/BranchContext";
import type { BranchMapStats } from "@/lib/dashboard-snapshot";
import type { BranchWeatherEntry } from "@/app/api/weather/route";

interface Props {
  branchStats: BranchMapStats[];
  weatherBranches: BranchWeatherEntry[];
  onLogAction: (action: string, detail: string) => void;
  cycleNumber: number;
}

const point = (i: number): [number, number] => [stores[i].lon, stores[i].lat];
const styles = (night: boolean) =>
  "https://tiles.openfreemap.org/styles/" + (night ? "dark" : "positron");
const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const tone = (rain?: boolean) =>
  rain == null ? "#798584" : rain ? "#1879cf" : "#02845e";

function routes(weather: BranchWeatherEntry[]) {
  const [x, y] = point(0);
  return {
    type: "FeatureCollection" as const,
    features: stores.slice(1).map((store) => {
      const dx = store.lon - x,
        dy = store.lat - y;
      return {
        type: "Feature" as const,
        properties: {
          color: tone(
            weather.find((w) => w.code === store.code)?.primary.isRaining,
          ),
        },
        geometry: {
          type: "LineString" as const,
          coordinates: Array.from({ length: 41 }, (_, i) => {
            const t = i / 40,
              bend = t * (1 - t) * 0.48;
            return [x + dx * t - dy * bend, y + dy * t + dx * bend];
          }),
        },
      };
    }),
  };
}

function addLayers(
  map: GeoMap,
  night: boolean,
  terrain: boolean,
  weather: BranchWeatherEntry[],
) {
  // Some OSM roads have no route number. Guard the provider's numeric
  // ref_length comparisons before MapLibre evaluates the shield filters.
  for (const id of [
    "highway-shield-non-us",
    "highway-shield-us-interstate",
    "road_shield_us",
  ]) {
    if (!map.getLayer(id)) continue;
    const filter = map.getFilter(id);
    if (
      Array.isArray(filter) &&
      filter[0] === "all" &&
      Array.isArray(filter[1]) &&
      filter[1][0] === "<=" &&
      JSON.stringify(filter[1][1]) === '["get","ref_length"]'
    ) {
      filter[1] = ["<=", ["number", ["get", "ref_length"], 7], 6];
      map.setFilter(id, filter);
    }
  }
  map.addSource("relief", {
    type: "raster-dem",
    tiles: [
      "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
    ],
    encoding: "terrarium",
    tileSize: 256,
    maxzoom: 14,
    attribution: "Elevation © Mapzen / AWS Open Data",
  });
  if (terrain) map.setTerrain({ source: "relief", exaggeration: 1.45 });
  const labels = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
  map.addLayer(
    {
      id: "imi-hills",
      type: "hillshade",
      source: "relief",
      maxzoom: 14,
      layout: { visibility: terrain ? "visible" : "none" },
      paint: {
        "hillshade-exaggeration": 0.45,
        "hillshade-shadow-color": night ? "#051018" : "#45695e",
        "hillshade-highlight-color": night ? "#486570" : "#fffdf0",
      },
    },
    labels,
  );
  map.addLayer(
    {
      id: "imi-buildings",
      type: "fill-extrusion",
      source: "openmaptiles",
      "source-layer": "building",
      minzoom: 14,
      layout: { visibility: terrain ? "visible" : "none" },
      paint: {
        "fill-extrusion-color": night ? "#526c75" : "#c8d7ce",
        "fill-extrusion-height": ["number", ["get", "render_height"], 6],
        "fill-extrusion-base": ["number", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 0.88,
      },
    },
    labels,
  );
  map.addSource("links", { type: "geojson", data: routes(weather) });
  map.addLayer({
    id: "links",
    type: "line",
    source: "links",
    maxzoom: 14,
    paint: {
      "line-color": ["get", "color"],
      "line-width": 2.4,
      "line-opacity": 0.86,
    },
  });
}

function move(map: GeoMap, index: number, terrain: boolean, instant = false) {
  const canvas = map.getContainer();
  const bounds = map.cameraForBounds(
    [
      [109.0159, -7.71],
      [109.9032, -6.8694],
    ],
    {
      bearing: -15,
      padding: {
        top: 80,
        bottom: 72,
        left: Math.min(85, canvas.clientWidth * 0.23),
        right: Math.min(85, canvas.clientWidth * 0.23),
      },
    },
  );
  const target =
    index < 0
      ? {
          center: bounds?.center ?? point(0),
          zoom: (bounds?.zoom ?? 8) + (terrain ? 0.32 : 0.04),
        }
      : { center: point(index), zoom: 16.7 };
  map.flyTo({
    ...target,
    bearing: -15,
    pitch: terrain ? 52 : 0,
    duration: instant || reduced() ? 0 : 1900,
  });
}

export function BranchMap3D({
  branchStats,
  weatherBranches,
  onLogAction,
  cycleNumber,
}: Props) {
  const { setSelectedBranchId, selectedBranchId } = useBranch();
  const [focus, setFocus] = useState(-1);
  const [night, setNight] = useState(false);
  const [terrain, setTerrain] = useState(true);
  const [orbit, setOrbit] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">(
    "loading",
  );
  const [attempt, retry] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<GeoMap | null>(null);
  const state = useRef({ weatherBranches, branchStats, focus, terrain, night });
  const [pinsReady, setPinsReady] = useState(0);
  const pins = useRef<HTMLButtonElement[]>([]);
  const selected =
    stores[
      focus >= 0
        ? focus
        : Math.max(
            0,
            stores.findIndex((b) => b.branchId === selectedBranchId),
          )
    ];
  const current = branchStats.find((b) => b.code === selected.code)!;
  const reading = weatherBranches.find(
    (b) => b.code === selected.code,
  )?.primary;

  useEffect(() => {
    state.current = { weatherBranches, branchStats, focus, terrain, night };
    const map = instance.current;
    if (!map) return;
    if (map.getStyle()?.sources?.links)
      map.getSource<GeoJSONSource>("links")?.setData(routes(weatherBranches));
    pins.current.forEach((pin, i) => {
      const b = stores[i],
        w = weatherBranches.find((a) => a.code === b.code)?.primary,
        s = branchStats.find((a) => a.code === b.code);
      pin.dataset.rain = String(Boolean(w?.isRaining));
      pin.style.setProperty("--tone", tone(w?.isRaining));
      pin.style.setProperty(
        "--quota",
        Math.min(100, ((s?.reelsCount ?? 0) * 100) / (s?.targetQuota || 1)) +
          "%",
      );
      pin.setAttribute("aria-pressed", String(i === focus));
      pin.title = b.label + " · " + (w?.description ?? "Cuaca belum tersedia");
      pin.querySelector("small")!.textContent =
        (w ? Math.round(w.tempC) + "°" : "N/A") +
        " · " +
        s?.reelsCount +
        "/" +
        s?.targetQuota +
        " Reels";
    });
  }, [weatherBranches, branchStats, focus, terrain, night, status, pinsReady]);

  useEffect(() => {
    const node = container.current!;
    let disposed = false,
      timer: number,
      observer: ResizeObserver | undefined;
    const fail = () => {
      if (!disposed) {
        clearTimeout(timer);
        setStatus("offline");
        setOrbit(false);
      }
    };
    async function init() {
      try {
        if (
          typeof WebGL2RenderingContext === "undefined" ||
          !document.createElement("canvas").getContext("webgl2")
        ) {
          fail();
          return;
        }
        const gl = await import("maplibre-gl");
        if (disposed) return;
        const map = new gl.Map({
          container: node,
          style: styles(state.current.night),
          center: point(0),
          zoom: 8,
          pitch: 52,
          bearing: -15,
          attributionControl: { compact: true },
          maxPitch: 70,
          canvasContextAttributes: { antialias: false },
          pixelRatio: Math.min(devicePixelRatio, 1.75),
        });
        instance.current = map;
        map.scrollZoom.disable();
        map.addControl(
          new gl.NavigationControl({ showCompass: false }),
          "top-right",
        );
        map.on("webglcontextlost", fail);
        map.on("dragstart", () => setOrbit(false));
        map.on("rotatestart", (event) => {
          if (event.originalEvent) setOrbit(false);
        });
        let errors = 0;
        map.on("error", (e) => {
          if (/glyph|sprite|font/i.test(e.error.message)) return;
          if (
            (!map.isStyleLoaded() && !map.getStyle()?.layers?.length) ||
            ++errors >= 4
          )
            fail();
        });
        map.on("style.load", () => {
          try {
            const s = state.current;
            addLayers(map, s.night, s.terrain, s.weatherBranches);
            move(map, s.focus, s.terrain, true);
            map.once("idle", () => {
              if (
                !disposed &&
                errors < 4 &&
                map.isSourceLoaded("openmaptiles")
              ) {
                clearTimeout(timer);
                setStatus("ready");
              }
            });
          } catch {
            fail();
          }
        });
        pins.current = stores.map((b, i) => {
          const pin = document.createElement("button");
          pin.type = "button";
          pin.className = "imi-pin";
          pin.dataset.code = b.code;
          const label = document.createElement("strong");
          label.textContent = b.label;
          pin.append(label, document.createElement("small"));
          pin.onclick = () => {
            setOrbit(false);
            setFocus(i);
            move(map, i, state.current.terrain);
          };
          const holder = document.createElement("div");
          holder.append(pin);
          new gl.Marker({ element: holder, anchor: "center" })
            .setLngLat(point(i))
            .addTo(map);
          return pin;
        });
        setPinsReady((v) => v + 1);
        observer = new ResizeObserver(() => {
          map.resize();
          if (state.current.focus < 0)
            move(map, -1, state.current.terrain, true);
        });
        observer.observe(node);
        timer = window.setTimeout(fail, 25000);
      } catch {
        fail();
      }
    }
    const lazy = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          lazy.disconnect();
          void init();
        }
      },
      { rootMargin: "380px" },
    );
    lazy.observe(node);
    return () => {
      disposed = true;
      clearTimeout(timer);
      lazy.disconnect();
      observer?.disconnect();
      instance.current?.remove();
      instance.current = null;
      pins.current = [];
    };
  }, [attempt]);

  useEffect(() => {
    const map = instance.current;
    if (!map || !orbit || status !== "ready") return;
    let frame = 0,
      last = performance.now();
    function rotate(now: number) {
      if (!document.hidden && !map!.isMoving())
        map!.jumpTo({
          bearing: map!.getBearing() + Math.min(100, now - last) * 0.004,
        });
      last = now;
      frame = requestAnimationFrame(rotate);
    }
    frame = requestAnimationFrame(rotate);
    return () => cancelAnimationFrame(frame);
  }, [orbit, status]);

  function choose(i: number) {
    setOrbit(false);
    setFocus(i);
    if (instance.current && status === "ready")
      move(instance.current, i, terrain);
    onLogAction("Kamera peta", stores[i]?.label ?? "5 Cabang");
  }
  function changeTerrain() {
    const map = instance.current;
    if (!map?.getLayer("imi-hills")) return;
    setOrbit(false);
    map.setTerrain(terrain ? null : { source: "relief", exaggeration: 1.45 });
    for (const id of ["imi-hills", "imi-buildings"])
      map.setLayoutProperty(id, "visibility", terrain ? "none" : "visible");
    map.easeTo({ pitch: terrain ? 0 : 52, duration: reduced() ? 0 : 650 });
    setTerrain(!terrain);
  }
  const control =
    "inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium hover:bg-surface-secondary aria-pressed:bg-[#124734] aria-pressed:text-white disabled:opacity-50";
  return (
    <section
      className="rounded-container border border-border bg-surface overflow-hidden"
      aria-label="Peta jaringan cabang"
      data-mode={focus < 0 ? "overview" : "store"}
    >
      <div className="flex flex-wrap justify-between items-center gap-3 p-4">
        <h2 className="font-semibold text-lg">Jaringan cabang</h2>
        <div className="flex flex-wrap gap-1">
          <button
            className={control}
            disabled={status !== "ready"}
            onClick={changeTerrain}
            aria-pressed={terrain}
          >
            {terrain ? "3D Terrain" : "2D"}
          </button>
          <button
            className={control}
            disabled={status !== "ready"}
            onClick={() => {
              setNight(!night);
              setOrbit(false);
              setStatus("loading");
              retry((v) => v + 1);
            }}
          >
            {night ? <Moon size={14} /> : <Sun size={14} />}
            {night ? "Malam" : "Siang"}
          </button>
          <button
            className={control}
            disabled={status !== "ready"}
            aria-pressed={orbit}
            onClick={() => setOrbit(!orbit)}
          >
            <Orbit size={14} />
            Auto-Orbit
          </button>
          <button
            className={control}
            onClick={() => {
              setTerrain(true);
              setNight(false);
              setFocus(-1);
              setOrbit(false);
              setStatus("loading");
              retry((v) => v + 1);
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 px-4 pb-3">
        {[
          "5 Cabang",
          ...stores.map((s, i) => (i ? s.label : "Purwokerto HQ")),
        ].map((name, i) => (
          <button
            key={name}
            className={control}
            aria-pressed={focus === i - 1}
            disabled={status === "loading"}
            onClick={() => choose(i - 1)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] border-t border-border">
        <div className="relative min-h-[410px] sm:min-h-[480px] bg-surface-secondary">
          <div
            className="absolute inset-0"
            ref={container}
            inert={status === "offline"}
          />
          {status === "loading" && (
            <span
              className="absolute left-3 top-3 rounded-lg bg-surface p-2 text-xs"
              role="status"
            >
              Memuat peta dan elevasi...
            </span>
          )}
          {status === "offline" && (
            <div className="absolute inset-0 z-10 bg-surface-secondary p-4 flex flex-col gap-2 justify-center">
              <p className="text-sm">
                Peta tidak tersedia. Pilih cabang untuk melihat rincian.
              </p>
              {stores.map((b, i) => (
                <button
                  key={b.code}
                  className="flex items-center gap-2 rounded-xl p-3 bg-surface text-sm"
                  onClick={() => choose(i)}
                >
                  <MapPin size={16} />
                  {b.label}
                  <span className="ml-auto">
                    {weatherBranches.find((w) => w.code === b.code)?.primary
                      .description ?? "N/A"}
                  </span>
                </button>
              ))}
              <button
                className={control}
                onClick={() => {
                  setStatus("loading");
                  retry((v) => v + 1);
                }}
              >
                Coba lagi
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-col p-5 gap-3 text-sm" aria-live="polite">
          <div>
            <h3 className="text-xl font-semibold">{selected.label}</h3>
            <p className="text-xs text-foreground-secondary">
              {current.igHandle} · {current.pic}
            </p>
          </div>
          <p>
            {selected.streetRef}
            <br />
            <span className="text-xs text-foreground-secondary">
              {selected.kelurahan} · {selected.bmkgAdm4}
            </span>
          </p>
          <div className="border-y border-border py-3">
            <p className="font-medium">
              {reading
                ? reading.tempC + "°C · " + reading.description
                : "Cuaca belum tersedia"}
            </p>
            {reading && (
              <p className="text-xs leading-relaxed">
                {reading.precipitationMm ?? "N/A"} mm · {reading.humidity}% ·{" "}
                {reading.windKmh} km/j
                <br />
                {reading.sourceLabel} · {reading.observedAt} WIB
              </p>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            {[
              [
                "Instagram",
                current.followers
                  ? current.followers.toLocaleString("id-ID")
                  : "N/A",
              ],
              ["TikTok", current.tiktok?.toLocaleString("id-ID") ?? "N/A"],
              [
                "Reels · Siklus " + cycleNumber,
                current.reelsCount + " / " + current.targetQuota,
              ],
              ["Sheet PIC", current.isPicUpToDate ? "Terkini" : "Perlu dicek"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-foreground-secondary">{label}</dt>
                <dd className="font-semibold text-sm">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-foreground-secondary">
            Pengikut per {current.followerDate || "N/A"}
            <br />
            Laporan terakhir {current.lastRecordedDate || "belum tersedia"}
          </p>
          <a
            className="mt-auto underline underline-offset-4"
            href={
              "https://www.google.com/maps/dir/?api=1&destination=" +
              encodeURIComponent(
                selected.code === "TGL"
                  ? "Lunar Eyewear Tegal " + selected.streetRef
                  : selected.lat + "," + selected.lon,
              )
            }
            target="_blank"
            rel="noreferrer"
          >
            Rute Google Maps ↗
          </a>
          <button
            className="flex items-center justify-center gap-2 rounded-xl bg-[#124734] text-white p-3 font-semibold"
            onClick={() => {
              setSelectedBranchId(current.branchId);
              onLogAction("Filter cabang", selected.label);
            }}
          >
            <LocateFixed size={16} />
            Filter dashboard
          </button>
        </div>
      </div>
      <p className="px-4 py-3 text-xs text-foreground-secondary border-t border-border">
        Biru untuk hujan · Hijau untuk kondisi tanpa hujan · Abu-abu jika tidak
        tersedia. Tegal memakai acuan kota.
      </p>
    </section>
  );
}

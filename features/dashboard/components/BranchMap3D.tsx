"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Moon,
  Sun,
  MapPin,
  Droplets,
  Wind,
  CloudRain,
  Filter,
  Users,
  Video,
  Compass,
} from "lucide-react";
import type { BranchMapStats } from "@/lib/dashboard-snapshot";
import type { BranchWeatherEntry } from "@/app/api/weather/route";
import { WeatherIcon3D } from "./WeatherIcon3D";
import { useBranch } from "@/context/BranchContext";

interface BranchMap3DProps {
  branchStats: BranchMapStats[];
  weatherBranches: BranchWeatherEntry[];
  onLogAction?: (action: string, detail: string) => void;
}

interface BranchGeo {
  branchId: string;
  x: number; // normalized world -1 .. +1 (west .. east)
  z: number; // normalized world -1 .. +1 (north .. south)
  towerH: number;
  color: string;
  sideColor: string;
  accent: string;
  isHq?: boolean;
}

// Geographically faithful layout:
// North (-Z): Tegal (Java Sea coast)
// Center-North: Gunung Slamet volcanic peak (x=-0.10, z=-0.22)
// South-West of Slamet: Purwokerto (HQ)
// East of Purwokerto: Purbalingga
// Far East Highlands: Wonosobo (Dieng)
// South Coast (+Z): Cilacap & Nusakambangan
const BRANCH_GEO: BranchGeo[] = [
  {
    branchId: "lunar_tegal",
    x: -0.26,
    z: -0.68,
    towerH: 0.24,
    color: "#334155",
    sideColor: "#1E293B",
    accent: "#E5B45B",
  },
  {
    branchId: "purwokerto",
    x: -0.18,
    z: 0.14,
    towerH: 0.42,
    color: "#124734",
    sideColor: "#0B2E22",
    accent: "#34D399",
    isHq: true,
  },
  {
    branchId: "purbalingga",
    x: 0.14,
    z: 0.1,
    towerH: 0.24,
    color: "#166534",
    sideColor: "#0F4624",
    accent: "#6EE7B7",
  },
  {
    branchId: "cilacap",
    x: -0.52,
    z: 0.62,
    towerH: 0.27,
    color: "#0F766E",
    sideColor: "#0A4F4A",
    accent: "#5EEAD4",
  },
  {
    branchId: "wonosobo",
    x: 0.66,
    z: 0.08,
    towerH: 0.23,
    color: "#14532D",
    sideColor: "#0B321B",
    accent: "#FCD34D",
  },
];

// Procedural elevation heightfield for Central Java West-South (Tegal -> Slamet -> Dieng -> Cilacap)
function getTerrainHeight(x: number, z: number): number {
  // Coastlines: North sea (z < -0.70) and South Indian Ocean (z > 0.66 + curving bay)
  const northCoast = -0.69 + Math.sin(x * 3.1) * 0.04;
  const southCoast = 0.64 + Math.cos(x * 2.5 + 0.5) * 0.06;

  // Nusakambangan barrier island just south of Cilacap
  const nusa =
    Math.exp(-Math.pow((x + 0.5) / 0.28, 2) - Math.pow((z - 0.8) / 0.06, 2)) * 0.14;

  if (z < northCoast - 0.02) return 0;
  if (z > southCoast + 0.02) return nusa;

  // Base landmass shelf
  const northRamp = Math.max(0, Math.min(1, (z - northCoast) / 0.14));
  const southRamp = Math.max(0, Math.min(1, (southCoast - z) / 0.14));
  let h = 0.05 + 0.08 * northRamp * southRamp;

  // Towering Gunung Slamet stratovolcano (iconic peak at x=-0.06, z=-0.20)
  const slametD2 = Math.pow((x + 0.06) / 0.34, 2) + Math.pow((z + 0.20) / 0.3, 2);
  h += 0.62 * Math.exp(-slametD2 * 1.15);

  // Eastern ridge connecting toward Dieng & Wonosobo highlands
  const diengD2 = Math.pow((x - 0.62) / 0.42, 2) + Math.pow((z + 0.12) / 0.42, 2);
  h += 0.40 * Math.exp(-diengD2);
  // Secondary Sindoro/Sumbing shoulder east
  const sumbingD2 = Math.pow((x - 0.88) / 0.22, 2) + Math.pow((z - 0.04) / 0.25, 2);
  h += 0.28 * Math.exp(-sumbingD2);

  // Western rolling hills (Brebes / Banyumas border)
  const westD2 = Math.pow((x + 0.68) / 0.36, 2) + Math.pow((z + 0.08) / 0.34, 2);
  h += 0.18 * Math.exp(-westD2);

  // Subtle organic ridgeline roughness
  h += 0.022 * Math.sin(x * 11 + z * 7) * Math.cos(x * 6 - z * 9) * northRamp * southRamp;

  // Carve the gentle Serayu River valley sweeping from Wonosobo -> Purbalingga -> Purwokerto -> Cilacap
  const riverZ = 0.16 + 0.16 * Math.pow(Math.max(0, -x + 0.15), 1.4) + Math.sin(x * 4.2) * 0.05;
  const riverDist = Math.abs(z - riverZ);
  if (x > -0.58 && x < 0.72) {
    h -= 0.055 * Math.exp(-Math.pow(riverDist / 0.09, 2));
  }

  return Math.max(0.025, h);
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function shadeColor(rgb: [number, number, number], light: number, alpha = 1): string {
  const r = Math.max(0, Math.min(255, Math.round(rgb[0] * light)));
  const g = Math.max(0, Math.min(255, Math.round(rgb[1] * light)));
  const b = Math.max(0, Math.min(255, Math.round(rgb[2] * light)));
  return alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

export const BranchMap3D: React.FC<BranchMap3DProps> = ({
  branchStats,
  weatherBranches,
  onLogAction,
}) => {
  const { selectedBranchId, setSelectedBranchId } = useBranch();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [focusedId, setFocusedId] = useState<string>(
    selectedBranchId !== "all" ? selectedBranchId : "purwokerto"
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [nightMode, setNightMode] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1.0);
  const [presetView, setPresetView] = useState<"iso" | "top" | "low">("iso");

  const cameraRef = useRef({
    yaw: -0.58,
    pitch: 0.68,
    targetPitch: 0.68,
    zoom: 1.0,
    targetZoom: 1.0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    autoRotate: true,
    nightMode: false,
    focusedId: "purwokerto",
  });

  // Sync React controls to live animation ref
  cameraRef.current.autoRotate = autoRotate;
  cameraRef.current.nightMode = nightMode;
  cameraRef.current.targetZoom = zoom;
  cameraRef.current.focusedId = focusedId;

  useEffect(() => {
    if (selectedBranchId !== "all") {
      setFocusedId(selectedBranchId);
    }
  }, [selectedBranchId]);

  const weatherByBranch = useMemo(() => {
    const m = new Map<string, BranchWeatherEntry>();
    for (const w of weatherBranches) m.set(w.branchId, w);
    return m;
  }, [weatherBranches]);

  const weatherRef = useRef(weatherByBranch);
  weatherRef.current = weatherByBranch;

  const statsRef = useRef(branchStats);
  statsRef.current = branchStats;

  // Store projected pin screen positions for hit-testing clicks
  const pinScreensRef = useRef<Array<{ branchId: string; x: number; y: number }>>([]);

  useEffect(() => {
    if (presetView === "iso") cameraRef.current.targetPitch = 0.68;
    if (presetView === "top") cameraRef.current.targetPitch = 1.28;
    if (presetView === "low") cameraRef.current.targetPitch = 0.44;
  }, [presetView]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 900;
    let height = 430;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(300, parent.clientWidth);
      height = Math.max(340, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    // Precompute terrain grid (30 x 26)
    const NX = 30;
    const NZ = 26;
    const heights: number[][] = [];
    for (let iz = 0; iz <= NZ; iz++) {
      const row: number[] = [];
      const z = -1 + (iz / NZ) * 2;
      for (let ix = 0; ix <= NX; ix++) {
        const x = -1 + (ix / NX) * 2;
        row.push(getTerrainHeight(x, z));
      }
      heights.push(row);
    }

    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      const cam = cameraRef.current;
      if (cam.autoRotate && !cam.dragging) {
        cam.yaw += dt * 0.14;
      }
      cam.pitch += (cam.targetPitch - cam.pitch) * Math.min(1, dt * 6);
      cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 6);

      const cosY = Math.cos(cam.yaw);
      const sinY = Math.sin(cam.yaw);
      const cosP = Math.cos(cam.pitch);
      const sinP = Math.sin(cam.pitch);
      const baseScale = Math.min(width * 0.42, height * 0.62) * cam.zoom;
      const cx = width * 0.5;
      const cy = height * 0.56;
      const night = cam.nightMode;

      const project = (wx: number, wy: number, wz: number) => {
        const rx = wx * cosY - wz * sinY;
        const rz = wx * sinY + wz * cosY;
        const py = wy * cosP - rz * sinP;
        const pz = wy * sinP + rz * cosP;
        const persp = 3.2 / (3.2 + pz * 0.7);
        return {
          x: cx + rx * baseScale * persp,
          y: cy - py * baseScale * persp,
          z: pz,
          persp,
        };
      };

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Background Studio Atmosphere
      const bg = ctx.createRadialGradient(cx, height * 0.42, 40, cx, cy, Math.max(width, height) * 0.75);
      if (night) {
        bg.addColorStop(0, "#102C2D");
        bg.addColorStop(0.55, "#0A1B20");
        bg.addColorStop(1, "#060F14");
      } else {
        bg.addColorStop(0, "#F6FAF7");
        bg.addColorStop(0.55, "#E5F0EC");
        bg.addColorStop(1, "#D2E2DE");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle compass backdrop ring
      ctx.strokeStyle = night ? "rgba(94, 234, 212, 0.08)" : "rgba(18, 71, 52, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 44 * cam.zoom, baseScale * 1.18, baseScale * 0.52 * sinP + 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Pedestal Base Slab (3D architectural table skirt)
      const baseDepth = -0.14;
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      const sideFaces: Array<{ a: [number, number]; b: [number, number]; depth: number }> = [];
      for (let i = 0; i < 4; i++) {
        const a = corners[i] as [number, number];
        const b = corners[(i + 1) % 4] as [number, number];
        const mid = project((a[0] + b[0]) / 2, baseDepth / 2, (a[1] + b[1]) / 2);
        sideFaces.push({ a, b, depth: mid.z });
      }
      sideFaces.sort((u, v) => v.depth - u.depth);
      for (const f of sideFaces) {
        const p1 = project(f.a[0], 0.0, f.a[1]);
        const p2 = project(f.b[0], 0.0, f.b[1]);
        const p3 = project(f.b[0], baseDepth, f.b[1]);
        const p4 = project(f.a[0], baseDepth, f.a[1]);
        ctx.fillStyle = night ? "#0B191E" : "#183C30";
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = night ? "rgba(52, 211, 153, 0.25)" : "rgba(232, 188, 116, 0.35)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // 3. Collect & Painter-Sort Terrain Quads
      const quads: Array<{
        pts: Array<{ x: number; y: number }>;
        depth: number;
        fill: string;
        stroke: string;
      }> = [];

      const sunDir: [number, number, number] = [-0.55, 0.72, -0.42];
      const sunLen = Math.hypot(...sunDir);
      const sx = sunDir[0] / sunLen;
      const sy = sunDir[1] / sunLen;
      const sz = sunDir[2] / sunLen;

      for (let iz = 0; iz < NZ; iz++) {
        for (let ix = 0; ix < NX; ix++) {
          const x0 = -1 + (ix / NX) * 2;
          const x1 = -1 + ((ix + 1) / NX) * 2;
          const z0 = -1 + (iz / NZ) * 2;
          const z1 = -1 + ((iz + 1) / NZ) * 2;

          const h00 = heights[iz][ix];
          const h10 = heights[iz][ix + 1];
          const h11 = heights[iz + 1][ix + 1];
          const h01 = heights[iz + 1][ix];
          const avgH = (h00 + h10 + h11 + h01) * 0.25;

          // Subtle animated wave ripple on ocean cells
          const wave = avgH <= 0.005 ? Math.sin(elapsed * 2.2 + ix * 0.6 + iz * 0.5) * 0.008 : 0;

          const p00 = project(x0, h00 + wave, z0);
          const p10 = project(x1, h10 + wave, z0);
          const p11 = project(x1, h11 + wave, z1);
          const p01 = project(x0, h01 + wave, z1);

          // Normal vector for directional sun shading
          const dHx = ((h10 + h11) - (h00 + h01)) * 0.5;
          const dHz = ((h01 + h11) - (h00 + h10)) * 0.5;
          const nx = -dHx * 10;
          const ny = 1.0;
          const nz = -dHz * 10;
          const nLen = Math.hypot(nx, ny, nz);
          const dot = Math.max(0, (nx * sx + ny * sy + nz * sz) / nLen);
          const light = (night ? 0.42 : 0.66) + dot * (night ? 0.55 : 0.48);

          // Hypsometric color ramp
          let baseRgb: [number, number, number];
          if (avgH <= 0.008) {
            baseRgb = night ? [18, 56, 72] : [116, 178, 200];
          } else if (avgH < 0.08) {
            baseRgb = night
              ? mixRgb([22, 68, 60], [28, 92, 74], avgH / 0.08)
              : mixRgb([196, 214, 182], [116, 172, 130], avgH / 0.08);
          } else if (avgH < 0.24) {
            baseRgb = night
              ? mixRgb([28, 92, 74], [34, 108, 86], (avgH - 0.08) / 0.16)
              : mixRgb([116, 172, 130], [46, 118, 86], (avgH - 0.08) / 0.16);
          } else if (avgH < 0.45) {
            baseRgb = night
              ? mixRgb([34, 108, 86], [56, 86, 84], (avgH - 0.24) / 0.21)
              : mixRgb([46, 118, 86], [96, 118, 102], (avgH - 0.24) / 0.21);
          } else {
            // Iconic volcanic peak of Gunung Slamet
            baseRgb = night
              ? mixRgb([68, 92, 98], [160, 190, 200], (avgH - 0.45) / 0.25)
              : mixRgb([124, 138, 132], [238, 244, 244], (avgH - 0.45) / 0.25);
          }

          quads.push({
            pts: [p00, p10, p11, p01],
            depth: (p00.z + p10.z + p11.z + p01.z) * 0.25,
            fill: shadeColor(baseRgb, light),
            stroke:
              avgH <= 0.008
                ? night
                  ? "rgba(94, 234, 212, 0.08)"
                  : "rgba(255, 255, 255, 0.14)"
                : night
                ? "rgba(52, 211, 153, 0.12)"
                : "rgba(18, 71, 52, 0.08)",
          });
        }
      }

      quads.sort((a, b) => b.depth - a.depth);
      for (const q of quads) {
        ctx.fillStyle = q.fill;
        ctx.beginPath();
        ctx.moveTo(q.pts[0].x, q.pts[0].y);
        ctx.lineTo(q.pts[1].x, q.pts[1].y);
        ctx.lineTo(q.pts[2].x, q.pts[2].y);
        ctx.lineTo(q.pts[3].x, q.pts[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = q.stroke;
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      // 4. Subtle Gunung Slamet Label right above summit
      const summit = project(-0.06, getTerrainHeight(-0.06, -0.2) + 0.11, -0.2);
      ctx.font = `600 ${Math.max(9, Math.round(10 * cam.zoom))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = night ? "rgba(220, 245, 238, 0.78)" : "rgba(20, 56, 44, 0.72)";
      ctx.fillText("▲ Gn. Slamet 3.428m", summit.x, summit.y);

      // North Java Sea / South Ocean markers
      const seaN = project(0.32, 0.03, -0.84);
      const seaS = project(0.28, 0.03, 0.85);
      ctx.font = "italic 600 9px sans-serif";
      ctx.fillStyle = night ? "rgba(125, 211, 252, 0.55)" : "rgba(24, 92, 120, 0.58)";
      ctx.fillText("Laut Jawa", seaN.x, seaN.y);
      ctx.fillText("Samudra Hindia", seaS.x, seaS.y);

      // 5. Glowing Geodesic Network Arcs from HQ Purwokerto -> 4 Branches
      const hq = BRANCH_GEO.find((b) => b.isHq)!;
      const hqGroundY = getTerrainHeight(hq.x, hq.z);
      const hqTopY = hqGroundY + hq.towerH;

      for (const b of BRANCH_GEO) {
        if (b.isHq) continue;
        const bGroundY = getTerrainHeight(b.x, b.z);
        const bTopY = bGroundY + b.towerH;
        const arcPeak = Math.max(hqTopY, bTopY) + 0.34;
        const isRaining = weatherRef.current.get(b.branchId)?.primary.isRaining ?? false;

        ctx.strokeStyle = isRaining
          ? "rgba(56, 189, 248, 0.72)"
          : night
          ? "rgba(52, 211, 153, 0.65)"
          : "rgba(18, 71, 52, 0.52)";
        ctx.lineWidth = isRaining ? 2.0 : 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        const steps = 28;
        let pulsePt = { x: 0, y: 0 };
        const pulseT = (elapsed * 0.45 + Math.abs(b.x) * 2) % 1;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const ax = hq.x + (b.x - hq.x) * u;
          const az = hq.z + (b.z - hq.z) * u;
          const ay =
            (1 - u) * (1 - u) * hqTopY +
            2 * (1 - u) * u * arcPeak +
            u * u * bTopY;
          const pt = project(ax, ay, az);
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
          if (Math.abs(u - pulseT) < 0.03) pulsePt = pt;
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated travelling live data bead
        if (pulsePt.x) {
          ctx.fillStyle = isRaining ? "#38BDF8" : "#FCD34D";
          ctx.beginPath();
          ctx.arc(pulsePt.x, pulsePt.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Sort & Draw 3D Extruded Store Towers + Live 3D Weather Clouds / Rain Columns
      const projectedPins: Array<{ branchId: string; x: number; y: number }> = [];
      const sortedBranches = [...BRANCH_GEO]
        .map((b) => {
          const g = getTerrainHeight(b.x, b.z);
          return { ...b, g, depth: project(b.x, g, b.z).z };
        })
        .sort((a, b) => b.depth - a.depth);

      for (const b of sortedBranches) {
        const wEntry = weatherRef.current.get(b.branchId);
        const w = wEntry?.primary;
        const isRain = Boolean(w?.isRaining);
        const isThunder = Boolean(w?.isThunder);
        const isSelected = cam.focusedId === b.branchId;
        const st = statsRef.current.find((s) => s.branchId === b.branchId);

        const base = project(b.x, b.g, b.z);
        const top = project(b.x, b.g + b.towerH, b.z);
        const colW = (b.isHq ? 11 : 8) * base.persp * cam.zoom;

        // Pulsing ground radar ring
        const ringPulse = (elapsed * 0.9 + b.x) % 1;
        ctx.strokeStyle = isRain
          ? `rgba(56, 189, 248, ${(1 - ringPulse) * 0.85})`
          : isSelected
          ? `rgba(251, 191, 36, ${(1 - ringPulse) * 0.95})`
          : `rgba(52, 211, 153, ${(1 - ringPulse) * 0.65})`;
        ctx.lineWidth = isSelected ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.ellipse(
          base.x,
          base.y,
          (10 + ringPulse * 24) * base.persp * cam.zoom,
          (5 + ringPulse * 11) * base.persp * cam.zoom,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();

        // 3D Isometric-ish Extruded Tower Prism
        const hw = colW * 0.5;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(base.x - hw, base.y);
        ctx.lineTo(top.x - hw, top.y);
        ctx.lineTo(top.x, top.y + hw * 0.4);
        ctx.lineTo(base.x, base.y + hw * 0.4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = b.sideColor;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y + hw * 0.4);
        ctx.lineTo(top.x, top.y + hw * 0.4);
        ctx.lineTo(top.x + hw, top.y);
        ctx.lineTo(base.x + hw, base.y);
        ctx.closePath();
        ctx.fill();

        // Top glowing cap
        ctx.fillStyle = isSelected ? "#FCD34D" : b.accent;
        ctx.beginPath();
        ctx.moveTo(top.x, top.y - hw * 0.4);
        ctx.lineTo(top.x + hw, top.y);
        ctx.lineTo(top.x, top.y + hw * 0.4);
        ctx.lineTo(top.x - hw, top.y);
        ctx.closePath();
        ctx.fill();

        // Live 3D Floating Rain Cloud + Rain Curtain directly over raining branch!
        if (isRain) {
          const cloudY = top.y - 34 * cam.zoom + Math.sin(elapsed * 2 + b.x * 5) * 2.5;
          // Falling rain streaks from cloud to tower base
          ctx.strokeStyle = "rgba(125, 211, 252, 0.72)";
          ctx.lineWidth = 1.15;
          for (let r = 0; r < 5; r++) {
            const rx = top.x - 12 * cam.zoom + r * 6 * cam.zoom;
            const phase = (elapsed * 3.8 + r * 0.37 + b.x) % 1;
            const ry1 = cloudY + 5 + phase * (base.y - cloudY - 12);
            ctx.beginPath();
            ctx.moveTo(rx, ry1);
            ctx.lineTo(rx - 2, ry1 + 7);
            ctx.stroke();
          }

          if (isThunder && Math.sin(elapsed * 9 + b.x * 10) > 0.92) {
            ctx.strokeStyle = "#FDE047";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(top.x, cloudY + 4);
            ctx.lineTo(top.x - 4, cloudY + 14);
            ctx.lineTo(top.x + 2, cloudY + 14);
            ctx.lineTo(top.x - 2, cloudY + 24);
            ctx.stroke();
          }

          // Volumetric 3D puff cloud
          ctx.fillStyle = night ? "#475569" : "#CBD5E1";
          ctx.beginPath();
          ctx.arc(top.x - 8 * cam.zoom, cloudY + 2, 7.5 * cam.zoom, 0, Math.PI * 2);
          ctx.arc(top.x + 8 * cam.zoom, cloudY + 2, 7 * cam.zoom, 0, Math.PI * 2);
          ctx.arc(top.x, cloudY - 3 * cam.zoom, 9.5 * cam.zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#F8FAFC";
          ctx.beginPath();
          ctx.arc(top.x - 2 * cam.zoom, cloudY - 5 * cam.zoom, 4.5 * cam.zoom, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp Floating Pill Label above each 3D Tower
        const labelText = `${st?.label || b.branchId} ${w ? `${w.tempC.toFixed(0)}°` : ""}`;
        const pillY = top.y - (isRain ? 56 : 22) * cam.zoom;
        ctx.font = `700 ${Math.max(10, Math.round(10.5 * Math.min(1.15, cam.zoom)))}px sans-serif`;
        const textW = ctx.measureText(labelText).width;
        const pw = textW + 14;
        const ph = 20;

        ctx.fillStyle = isSelected
          ? isRain
            ? "#0284C7"
            : "#124734"
          : night
          ? "rgba(15, 32, 38, 0.9)"
          : "rgba(255, 253, 248, 0.95)";
        ctx.beginPath();
        ctx.roundRect(top.x - pw / 2, pillY - ph / 2, pw, ph, 10);
        ctx.fill();
        ctx.strokeStyle = isRain
          ? "#38BDF8"
          : isSelected
          ? "#FCD34D"
          : night
          ? "rgba(52, 211, 153, 0.4)"
          : "rgba(18, 71, 52, 0.25)";
        ctx.lineWidth = isSelected ? 1.6 : 1;
        ctx.stroke();

        ctx.fillStyle = isSelected
          ? "#FFFFFF"
          : night
          ? "#ECFDF5"
          : "#143B2E";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(labelText, top.x, pillY + 0.5);

        projectedPins.push({ branchId: b.branchId, x: top.x, y: (top.y + pillY) / 2 });
      }

      pinScreensRef.current = projectedPins;
      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Pointer drag-to-orbit + click-to-select pin
  const dragStartRef = useRef({ x: 0, y: 0, moved: false });
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    cameraRef.current.dragging = true;
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!cameraRef.current.dragging) return;
    const dx = e.clientX - cameraRef.current.lastX;
    const dy = e.clientY - cameraRef.current.lastY;
    if (Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y) > 5) {
      dragStartRef.current.moved = true;
    }
    cameraRef.current.yaw += dx * 0.008;
    cameraRef.current.targetPitch = Math.max(0.36, Math.min(1.36, cameraRef.current.targetPitch + dy * 0.006));
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    cameraRef.current.dragging = false;
    if (!dragStartRef.current.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      let closest: { branchId: string; d: number } | null = null;
      for (const pin of pinScreensRef.current) {
        const d = Math.hypot(cx - pin.x, cy - pin.y);
        if (d < 46 && (!closest || d < closest.d)) closest = { branchId: pin.branchId, d };
      }
      if (closest) {
        setFocusedId(closest.branchId);
        onLogAction?.("Inspect Peta 3D", `Memilih cabang ${closest.branchId}`);
      }
    }
  };

  const handleResetView = () => {
    cameraRef.current.yaw = -0.58;
    cameraRef.current.targetPitch = 0.68;
    setPresetView("iso");
    setZoom(1.0);
    setAutoRotate(true);
  };

  const activeStat = branchStats.find((b) => b.branchId === focusedId) || branchStats[0];
  const activeWeather = weatherByBranch.get(focusedId);
  const rainCount = weatherBranches.filter((w) => w.primary.isRaining).length;

  return (
    <section
      data-tour="branch-map-3d"
      className="rounded-2xl bg-surface border border-border/80 shadow-[0_6px_24px_-8px_rgba(18,71,52,0.12)] overflow-hidden mb-8"
    >
      {/* Header Bar */}
      <div className="p-4 sm:p-5 border-b border-border/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Compass className="w-4 h-4 text-brand shrink-0" />
            <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-foreground">
              Peta 3D Live Jaringan 5 Cabang (Barlingmascakeb &amp; Tegal)
            </h2>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                rainCount > 0
                  ? "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60"
                  : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
              }`}
            >
              {rainCount > 0 ? `${rainCount}/5 Cabang Hujan Live` : "Semua Cabang Cerah/Berawan"}
            </span>
          </div>
          <p className="text-xs text-foreground-secondary mt-0.5">
            Geser untuk memutar relief 3D Gunung Slamet &amp; 5 cabang. Klik menara cabang untuk melihat cuaca BMKG + performa Reels.
          </p>
        </div>

        {/* Camera Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(["iso", "top", "low"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setPresetView(v)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                presetView === v
                  ? "bg-[#124734] text-white border-[#124734]"
                  : "bg-surface-secondary text-foreground-secondary border-border hover:text-foreground"
              }`}
            >
              {v === "iso" ? "3D Iso" : v === "top" ? "Atas" : "Sinematik"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.15) * 100) / 100))}
            className="p-1.5 rounded-lg bg-surface-secondary border border-border text-foreground-secondary hover:text-foreground cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}
            className="p-1.5 rounded-lg bg-surface-secondary border border-border text-foreground-secondary hover:text-foreground cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              autoRotate
                ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-700 dark:text-emerald-300"
                : "bg-surface-secondary border-border text-foreground-secondary"
            }`}
            title={autoRotate ? "Hentikan rotasi otomatis" : "Putar otomatis 3D"}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setNightMode((n) => !n)}
            className="p-1.5 rounded-lg bg-surface-secondary border border-border text-foreground-secondary hover:text-foreground cursor-pointer"
            title="Ganti pencahayaan peta 3D (Siang / Malam)"
          >
            {nightMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="p-1.5 rounded-lg bg-surface-secondary border border-border text-foreground-secondary hover:text-foreground cursor-pointer"
            title="Reset sudut kamera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Side Branch HUD */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-8 relative h-[360px] sm:h-[420px]">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
          />

          {/* Bottom quick branch switcher chips overlaid softly */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-none">
            {branchStats.map((b) => {
              const bw = weatherByBranch.get(b.branchId)?.primary;
              const active = focusedId === b.branchId;
              return (
                <button
                  key={b.branchId}
                  type="button"
                  onClick={() => setFocusedId(b.branchId)}
                  className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border transition-all cursor-pointer shadow-xs ${
                    active
                      ? "bg-[#124734] text-white border-[#124734]"
                      : bw?.isRaining
                      ? "bg-sky-50/95 text-sky-900 border-sky-300"
                      : "bg-white/90 text-[#183C30] border-[#124734]/15 hover:bg-white"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      bw?.isRaining ? "bg-sky-400" : active ? "bg-emerald-300" : "bg-emerald-600"
                    }`}
                  />
                  <span>{b.label}</span>
                  {bw && <span className="tabular-nums opacity-85">{bw.tempC.toFixed(0)}°</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Branch Inspector Panel */}
        <div className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-border/70 p-4 sm:p-5 bg-surface-secondary/35 flex flex-col justify-between gap-4">
          {activeStat && (
            <>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                      {activeStat.branchId === "purwokerto" ? "Flagship HQ & Lab" : "Outlet Cabang"}
                    </span>
                    <h3 className="text-lg font-bold text-foreground leading-tight mt-0.5">
                      {activeStat.label}
                    </h3>
                    <p className="text-[11px] text-foreground-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {activeWeather?.kelurahan || activeStat.igHandle}
                      </span>
                    </p>
                  </div>
                  <WeatherIcon3D
                    condition={activeWeather?.primary.condition || "partly_cloudy"}
                    isNight={nightMode}
                    size={52}
                  />
                </div>

                {/* Weather Card Inside Inspector */}
                <div
                  className={`p-3 rounded-xl border text-xs space-y-2 ${
                    activeWeather?.primary.isRaining
                      ? "bg-sky-50/90 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/60"
                      : "bg-surface border-border/70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground text-base tabular-nums">
                      {activeWeather ? `${activeWeather.primary.tempC.toFixed(1)}°C` : "--°C"}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        activeWeather?.primary.isRaining
                          ? "bg-sky-200/80 text-sky-900 dark:bg-sky-800/60 dark:text-sky-100"
                          : "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                      }`}
                    >
                      {activeWeather?.primary.description || "Memuat..."}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-foreground-secondary">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Droplets className="w-3.5 h-3.5 text-sky-600" />
                      {activeWeather?.primary.humidity ?? "--"}%
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Wind className="w-3.5 h-3.5" />
                      {activeWeather?.primary.windKmh?.toFixed(1) ?? "--"} km/j
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <CloudRain className="w-3.5 h-3.5 text-sky-600" />
                      {activeWeather?.primary.precipitationMm ?? 0} mm
                    </span>
                  </div>
                </div>

                {/* Branch Performance Metrics */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-surface border border-border/70">
                    <div className="flex items-center gap-1 text-[10px] text-foreground-muted font-semibold">
                      <Video className="w-3 h-3" /> Reels Siklus 17
                    </div>
                    <div className="text-lg font-bold text-foreground mt-0.5 tabular-nums">
                      {activeStat.reelsCount} / {activeStat.targetQuota}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-secondary mt-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          activeStat.reelsCount >= activeStat.targetQuota
                            ? "bg-emerald-600"
                            : "bg-amber-500"
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((activeStat.reelsCount / Math.max(1, activeStat.targetQuota)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-surface border border-border/70">
                    <div className="flex items-center gap-1 text-[10px] text-foreground-muted font-semibold">
                      <Users className="w-3 h-3" /> Followers IG
                    </div>
                    <div className="text-lg font-bold text-foreground mt-0.5 tabular-nums">
                      {activeStat.followers.toLocaleString("id-ID")}
                    </div>
                    <div className="text-[10px] text-foreground-muted mt-1 truncate">
                      {activeStat.igHandle}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-surface border border-border/70 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-[10px] text-foreground-muted font-semibold">PIC Cabang</div>
                    <div className="font-bold text-foreground">{activeStat.pic}</div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                      activeStat.isPicUpToDate
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    {activeStat.isPicUpToDate ? "Sheet Lengkap" : `Tertinggal ${activeStat.daysBehind} hari`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = selectedBranchId === activeStat.branchId ? "all" : activeStat.branchId;
                  setSelectedBranchId(next);
                  onLogAction?.("Filter dari Peta 3D", next === "all" ? "Kembali ke Semua Cabang" : `Fokus ke ${activeStat.label}`);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#124734] hover:bg-[#0D3527] text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>
                  {selectedBranchId === activeStat.branchId
                    ? "Tampilkan Semua 5 Cabang"
                    : `Filter Dashboard ke ${activeStat.label}`}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

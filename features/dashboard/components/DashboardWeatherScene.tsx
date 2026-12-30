"use client";

import React, { useEffect, useRef } from "react";
import type { WeatherCondition } from "./WeatherIcon3D";

export type TimePhase = "morning" | "day" | "evening" | "night";

interface DashboardWeatherSceneProps {
  phase: TimePhase;
  condition: WeatherCondition;
  isRaining: boolean;
  windKmh?: number;
}

interface CityPalette {
  skyStops: [string, string, string];
  rainSkyStops: [string, string, string];
  sunColor: string;
  sunGlow: string;
  cloudTop: string;
  cloudBottom: string;
  rainCloudTop: string;
  rainCloudBottom: string;
  mountainFill: string;
  skylineFar: string;
  skylineSide: string;
  bldgCream: string;
  bldgShade: string;
  bldgEmerald: string;
  bldgEmeraldDark: string;
  bldgSlate: string;
  bldgSlateDark: string;
  bldgWarm: string;
  bldgWarmDark: string;
  accentGold: string;
  windowDay: string;
  windowLit: string;
  windowStudio: string;
  treeBack: string;
  treeFront: string;
  sidewalkTop: string;
  sidewalkEdge: string;
  roadTop: string;
  roadBottom: string;
  laneLine: string;
  birdColor: string;
  scrim: string;
  isDark: boolean;
}

const PALETTES: Record<TimePhase, CityPalette> = {
  morning: {
    skyStops: ["#C4E3F6", "#E3F2EF", "#FDF0D2"],
    rainSkyStops: ["#819BAE", "#ACBFD0", "#CFDCE0"],
    sunColor: "#FFE494",
    sunGlow: "rgba(255, 224, 134, 0.58)",
    cloudTop: "rgba(255, 255, 255, 0.96)",
    cloudBottom: "rgba(190, 218, 232, 0.62)",
    rainCloudTop: "rgba(102, 126, 146, 0.82)",
    rainCloudBottom: "rgba(62, 84, 104, 0.58)",
    mountainFill: "rgba(108, 142, 158, 0.44)",
    skylineFar: "rgba(96, 128, 140, 0.50)",
    skylineSide: "rgba(64, 92, 104, 0.58)",
    bldgCream: "#F4EFE4",
    bldgShade: "#D5CCB8",
    bldgEmerald: "#14533D",
    bldgEmeraldDark: "#0B3627",
    bldgSlate: "#526D76",
    bldgSlateDark: "#384E56",
    bldgWarm: "#DECBA9",
    bldgWarmDark: "#BCAA8B",
    accentGold: "#DAA044",
    windowDay: "rgba(106, 164, 184, 0.72)",
    windowLit: "#FFE296",
    windowStudio: "#E8FBFF",
    treeBack: "#2A6753",
    treeFront: "#1A4C3C",
    sidewalkTop: "#DDD8CC",
    sidewalkEdge: "#B5AFA0",
    roadTop: "#37434A",
    roadBottom: "#222B31",
    laneLine: "rgba(248, 242, 226, 0.70)",
    birdColor: "#1B3F35",
    scrim: "linear-gradient(90deg, rgba(244, 249, 245, 0.94) 0%, rgba(235, 244, 240, 0.64) 29%, rgba(235, 244, 240, 0) 50%)",
    isDark: false,
  },
  day: {
    skyStops: ["#74BEE8", "#BFE3F5", "#ECF7F2"],
    rainSkyStops: ["#6D889D", "#9CB4C4", "#C9D7DC"],
    sunColor: "#FFE26A",
    sunGlow: "rgba(255, 226, 106, 0.54)",
    cloudTop: "rgba(255, 255, 255, 0.98)",
    cloudBottom: "rgba(176, 212, 234, 0.56)",
    rainCloudTop: "rgba(86, 110, 128, 0.84)",
    rainCloudBottom: "rgba(50, 70, 88, 0.60)",
    mountainFill: "rgba(96, 134, 154, 0.42)",
    skylineFar: "rgba(88, 122, 138, 0.50)",
    skylineSide: "rgba(56, 86, 100, 0.60)",
    bldgCream: "#F8F4EB",
    bldgShade: "#D9D0BE",
    bldgEmerald: "#124C37",
    bldgEmeraldDark: "#0A3224",
    bldgSlate: "#49646F",
    bldgSlateDark: "#314650",
    bldgWarm: "#E2CFAF",
    bldgWarmDark: "#C0AE8E",
    accentGold: "#DCA144",
    windowDay: "rgba(90, 156, 184, 0.74)",
    windowLit: "#FFDE86",
    windowStudio: "#EEFCFF",
    treeBack: "#266751",
    treeFront: "#174A39",
    sidewalkTop: "#E0DBD0",
    sidewalkEdge: "#B9B2A3",
    roadTop: "#333F46",
    roadBottom: "#1E272D",
    laneLine: "rgba(250, 246, 234, 0.74)",
    birdColor: "#14352C",
    scrim: "linear-gradient(90deg, rgba(238, 246, 242, 0.94) 0%, rgba(226, 239, 236, 0.60) 29%, rgba(226, 239, 236, 0) 50%)",
    isDark: false,
  },
  evening: {
    skyStops: ["#47548A", "#D7876D", "#FCE0A6"],
    rainSkyStops: ["#475268", "#7B8596", "#B7BCC5"],
    sunColor: "#FFB04C",
    sunGlow: "rgba(255, 152, 76, 0.64)",
    cloudTop: "rgba(255, 232, 206, 0.92)",
    cloudBottom: "rgba(170, 112, 110, 0.58)",
    rainCloudTop: "rgba(72, 80, 100, 0.84)",
    rainCloudBottom: "rgba(42, 48, 64, 0.62)",
    mountainFill: "rgba(116, 92, 112, 0.50)",
    skylineFar: "rgba(80, 72, 92, 0.58)",
    skylineSide: "rgba(50, 48, 66, 0.70)",
    bldgCream: "#E5D0B6",
    bldgShade: "#BFA587",
    bldgEmerald: "#124234",
    bldgEmeraldDark: "#0A2A20",
    bldgSlate: "#464D60",
    bldgSlateDark: "#2F3545",
    bldgWarm: "#CCA98A",
    bldgWarmDark: "#A7866A",
    accentGold: "#E8AE52",
    windowDay: "rgba(118, 114, 144, 0.70)",
    windowLit: "#FFC964",
    windowStudio: "#FFF4D8",
    treeBack: "#224A40",
    treeFront: "#15322B",
    sidewalkTop: "#B9ADA2",
    sidewalkEdge: "#8F8378",
    roadTop: "#2B323B",
    roadBottom: "#191E25",
    laneLine: "rgba(255, 234, 200, 0.66)",
    birdColor: "#231C2E",
    scrim: "linear-gradient(90deg, rgba(248, 240, 230, 0.94) 0%, rgba(242, 224, 206, 0.60) 29%, rgba(242, 224, 206, 0) 50%)",
    isDark: false,
  },
  night: {
    skyStops: ["#06101E", "#0D2030", "#133438"],
    rainSkyStops: ["#050E16", "#0D1A24", "#152830"],
    sunColor: "#FAF5DC",
    sunGlow: "rgba(250, 245, 220, 0.36)",
    cloudTop: "rgba(110, 146, 172, 0.30)",
    cloudBottom: "rgba(24, 42, 58, 0.38)",
    rainCloudTop: "rgba(42, 58, 74, 0.70)",
    rainCloudBottom: "rgba(14, 24, 34, 0.56)",
    mountainFill: "rgba(26, 50, 64, 0.64)",
    skylineFar: "rgba(20, 40, 52, 0.78)",
    skylineSide: "rgba(12, 26, 36, 0.88)",
    bldgCream: "#283D40",
    bldgShade: "#1A2A2D",
    bldgEmerald: "#0E392B",
    bldgEmeraldDark: "#072119",
    bldgSlate: "#1C2D38",
    bldgSlateDark: "#121E26",
    bldgWarm: "#2A3439",
    bldgWarmDark: "#1C2428",
    accentGold: "#ECB95C",
    windowDay: "rgba(36, 64, 78, 0.76)",
    windowLit: "#FFD674",
    windowStudio: "#C2F4FF",
    treeBack: "#0E2B26",
    treeFront: "#081C19",
    sidewalkTop: "#27333A",
    sidewalkEdge: "#182126",
    roadTop: "#151E24",
    roadBottom: "#0B1217",
    laneLine: "rgba(222, 236, 238, 0.42)",
    birdColor: "rgba(218, 234, 232, 0.56)",
    scrim: "linear-gradient(90deg, rgba(6, 19, 24, 0.88) 0%, rgba(9, 24, 28, 0.50) 31%, rgba(9, 24, 28, 0) 54%)",
    isDark: true,
  },
};

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  layer: number;
}

interface Splash {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}

interface Bird {
  x: number;
  y: number;
  scale: number;
  speed: number;
  phase: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface Vehicle {
  x: number;
  lane: 0 | 1;
  kind: "sedan" | "van" | "scooter" | "suv";
  speed: number;
  color: string;
  accent: string;
}

interface Pedestrian {
  x: number;
  dir: 1 | -1;
  speed: number;
  shirt: string;
  umbrella: string;
  phase: number;
  hasBag: boolean;
}

interface SkylineTower {
  xFrac: number;
  w: number;
  h: number;
  hasAntenna: boolean;
  windows: boolean[];
  cols: number;
  rows: number;
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  topColor: string,
  bottomColor: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(0, -32, 0, 14);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-70, 12);
  ctx.bezierCurveTo(-80, 2, -70, -12, -52, -10);
  ctx.bezierCurveTo(-44, -29, -19, -35, -2, -20);
  ctx.bezierCurveTo(13, -38, 42, -31, 49, -10);
  ctx.bezierCurveTo(68, -12, 78, 2, 68, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGlassWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  frameColor: string
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  // Diagonal 3D glass specular sheen
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 1);
  ctx.lineTo(x + w * 0.55, y + 1);
  ctx.lineTo(x + 1, y + h * 0.65);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(x, y, w, h);
}

function drawBoulevardTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  sway: number,
  backColor: string,
  frontColor: string
) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Ground ambient shadow
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 1, 11, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk with 3D highlight edge
  ctx.fillStyle = "#3B2B22";
  ctx.fillRect(-2.5, -21, 5, 22);
  ctx.fillStyle = "rgba(255,235,205,0.15)";
  ctx.fillRect(-2.5, -21, 1.5, 21);

  // Layered 3D-shaded canopy
  ctx.fillStyle = backColor;
  ctx.beginPath();
  ctx.arc(-8 + sway * 0.7, -26, 11.5, 0, Math.PI * 2);
  ctx.arc(9 + sway * 0.7, -25, 10.5, 0, Math.PI * 2);
  ctx.arc(sway, -35, 13.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = frontColor;
  ctx.beginPath();
  ctx.arc(-5 + sway * 0.85, -24, 9.2, 0, Math.PI * 2);
  ctx.arc(6 + sway * 0.85, -23, 8.8, 0, Math.PI * 2);
  ctx.arc(sway * 1.05, -31.5, 11, 0, Math.PI * 2);
  ctx.fill();

  // Top sunlit leaf crown rim
  ctx.fillStyle = "rgba(180, 235, 198, 0.14)";
  ctx.beginPath();
  ctx.arc(-2 + sway * 1.1, -35, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTrafficLight(
  ctx: CanvasRenderingContext2D,
  x: number,
  sidewalkY: number,
  t: number,
  isRain: boolean,
  scale: number
) {
  const cycle = t % 12;
  const activeColor = cycle < 6.5 ? "#22C55E" : cycle < 8.2 ? "#F59E0B" : "#EF4444";
  const activeY = cycle < 6.5 ? -36 : cycle < 8.2 ? -40.5 : -45;

  ctx.save();
  ctx.translate(x, sidewalkY);
  ctx.scale(scale, scale);

  // Pole
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(-1.3, -48, 2.6, 48);
  // Signal housing
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.roundRect(-4, -48.5, 8, 16, 2);
  ctx.fill();

  // Dim bulbs
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  for (const by of [-45, -40.5, -36]) {
    ctx.beginPath();
    ctx.arc(0, by, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Active glowing bulb + halo
  const halo = ctx.createRadialGradient(0, activeY, 0.5, 0, activeY, 10);
  halo.addColorStop(0, activeColor);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, activeY, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = activeColor;
  ctx.beginPath();
  ctx.arc(0, activeY, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Wet road colored reflection!
  if (isRain) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    const ref = ctx.createLinearGradient(0, 5, 0, 32);
    ref.addColorStop(0, activeColor);
    ref.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ref;
    ctx.fillRect(-3, 5, 6, 27);
    ctx.restore();
  }

  ctx.restore();
}

function drawStreetLamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  sidewalkY: number,
  lit: boolean,
  isRain: boolean,
  scale: number
) {
  ctx.save();
  ctx.translate(x, sidewalkY);
  ctx.scale(scale, scale);

  ctx.strokeStyle = "#192F29";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -42);
  ctx.quadraticCurveTo(0, -47, 6.5, -47);
  ctx.stroke();

  ctx.fillStyle = "#192F29";
  ctx.fillRect(4, -48, 5, 2.2);

  if (lit) {
    const cone = ctx.createLinearGradient(6.5, -46, 6.5, 18);
    cone.addColorStop(0, "rgba(255, 226, 142, 0.40)");
    cone.addColorStop(0.55, "rgba(255, 210, 110, 0.12)");
    cone.addColorStop(1, "rgba(255, 210, 110, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(4.5, -46);
    ctx.lineTo(8.5, -46);
    ctx.lineTo(28, 18);
    ctx.lineTo(-15, 18);
    ctx.closePath();
    ctx.fill();

    const halo = ctx.createRadialGradient(6.5, -45, 1, 6.5, -45, 12);
    halo.addColorStop(0, "rgba(255, 246, 200, 0.96)");
    halo.addColorStop(1, "rgba(255, 220, 120, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(6.5, -45, 12, 0, Math.PI * 2);
    ctx.fill();

    if (isRain) {
      const ref = ctx.createLinearGradient(6.5, 4, 6.5, 40);
      ref.addColorStop(0, "rgba(255, 220, 128, 0.44)");
      ref.addColorStop(1, "rgba(255, 220, 128, 0)");
      ctx.fillStyle = ref;
      ctx.fillRect(2.5, 4, 8, 36);
    }
  }

  ctx.fillStyle = lit ? "#FFF7CC" : "#CBD5DA";
  ctx.beginPath();
  ctx.arc(6.5, -45, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFlagshipHQ(
  ctx: CanvasRenderingContext2D,
  cx: number,
  sidewalkY: number,
  scale: number,
  p: CityPalette,
  lit: boolean,
  isRain: boolean,
  t: number
) {
  ctx.save();
  ctx.translate(cx, sidewalkY);
  ctx.scale(scale, scale);

  // --- LEFT WING: Creative Cafe & Social Studio Annex (2.5D depth) ---
  ctx.fillStyle = p.bldgWarm;
  ctx.fillRect(-136, -66, 56, 66);
  // 3D right recessed shadow edge
  ctx.fillStyle = p.bldgWarmDark;
  ctx.fillRect(-84, -66, 10, 66);
  ctx.fillStyle = p.bldgEmeraldDark;
  ctx.fillRect(-139, -69, 66, 4.5);

  // Twinkling rooftop cafe fairy lights!
  ctx.strokeStyle = "rgba(30, 40, 38, 0.45)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-133, -72);
  ctx.quadraticCurveTo(-108, -66, -80, -72);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const fx = -128 + i * 9;
    const fy = -70.5 + Math.sin((i / 5) * Math.PI) * 2.5;
    const twinkle = 0.65 + 0.35 * Math.sin(t * 3.2 + i * 1.3);
    if (lit) {
      ctx.fillStyle = `rgba(255, 224, 130, ${(twinkle * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lit ? `rgba(255, 240, 178, ${twinkle.toFixed(2)})` : "#FFF6D6";
    ctx.beginPath();
    ctx.arc(fx, fy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left wing windows
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = -128 + col * 14.5;
      const wy = -58 + row * 18;
      drawGlassWindow(ctx, wx, wy, 10, 11.5, lit ? p.windowLit : p.windowDay, "rgba(18,45,38,0.28)");
    }
  }
  // Cafe glass & striped awning
  ctx.fillStyle = lit ? "rgba(255, 214, 128, 0.88)" : "rgba(104, 152, 166, 0.58)";
  ctx.fillRect(-128, -20, 40, 20);
  for (let s = 0; s < 6; s++) {
    ctx.fillStyle = s % 2 === 0 ? "#B85234" : "#F8F3E8";
    ctx.fillRect(-130 + s * 7.3, -23.5, 7.3, 4.8);
  }

  // --- CENTER HERO: OPTIK I SEE YOU FLAGSHIP & IMI MARKETING HQ (3D Extruded Facade) ---
  ctx.fillStyle = p.bldgCream;
  ctx.fillRect(-74, -99, 118, 99);
  // 3D Extruded Right Side Depth Wall
  ctx.fillStyle = p.bldgShade;
  ctx.beginPath();
  ctx.moveTo(44, -99);
  ctx.lineTo(54, -93);
  ctx.lineTo(54, 0);
  ctx.lineTo(44, 0);
  ctx.closePath();
  ctx.fill();

  // Architectural Emerald Crown & Gold Trim (3D beveled)
  ctx.fillStyle = p.bldgEmerald;
  ctx.fillRect(-77, -107, 124, 12);
  ctx.fillStyle = p.bldgEmeraldDark;
  ctx.beginPath();
  ctx.moveTo(47, -107);
  ctx.lineTo(56, -101);
  ctx.lineTo(56, -89);
  ctx.lineTo(47, -95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.accentGold;
  ctx.fillRect(-77, -96, 124, 2.2);

  // Architectural warm wall-wash uplighting cones along the columns at night/rain/dusk!
  if (lit) {
    for (const ux of [-66, -14, 34]) {
      const up = ctx.createLinearGradient(ux, -42, ux, -92);
      up.addColorStop(0, "rgba(255, 222, 138, 0.24)");
      up.addColorStop(1, "rgba(255, 222, 138, 0)");
      ctx.fillStyle = up;
      ctx.beginPath();
      ctx.moveTo(ux - 3, -42);
      ctx.lineTo(ux + 3, -42);
      ctx.lineTo(ux + 12, -92);
      ctx.lineTo(ux - 12, -92);
      ctx.closePath();
      ctx.fill();
    }
  }

  // --- ROOFTOP LED VIDEOTRON BILLBOARD ("IMI · LIVE" Animated Growth Chart) ---
  ctx.fillStyle = "#1F302C";
  ctx.fillRect(-52, -115, 3, 9);
  ctx.fillRect(18, -115, 3, 9);
  // 3D frame depth
  ctx.fillStyle = "#081410";
  ctx.fillRect(-60, -142, 98, 29);
  ctx.fillStyle = "#0F261E";
  ctx.fillRect(-63, -144, 98, 29);
  ctx.strokeStyle = p.accentGold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-63, -144, 98, 29);

  if (lit) {
    const bGlow = ctx.createRadialGradient(-14, -129, 6, -14, -129, 62);
    bGlow.addColorStop(0, "rgba(52, 211, 153, 0.26)");
    bGlow.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.arc(-14, -129, 62, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle chart grid & animated sparkline + area fill
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-57, -121);
  ctx.lineTo(29, -121);
  ctx.moveTo(-57, -129);
  ctx.lineTo(29, -129);
  ctx.stroke();

  const pts = [
    [-55, -121],
    [-41, -125],
    [-27, -122],
    [-13, -130],
    [1, -128],
    [15, -136],
    [26, -139],
  ].map(([bx, by], idx) => [bx, by + Math.sin(t * 2.2 + idx * 0.7) * 1.4]);

  // Gradient area under chart
  const areaGrad = ctx.createLinearGradient(0, -140, 0, -117);
  areaGrad.addColorStop(0, "rgba(52, 211, 153, 0.35)");
  areaGrad.addColorStop(1, "rgba(52, 211, 153, 0)");
  ctx.fillStyle = areaGrad;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], -117);
  pts.forEach(([bx, by]) => ctx.lineTo(bx, by));
  ctx.lineTo(pts[pts.length - 1][0], -117);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#34D399";
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  pts.forEach(([bx, by], idx) => (idx === 0 ? ctx.moveTo(bx, by) : ctx.lineTo(bx, by)));
  ctx.stroke();

  const lastPt = pts[pts.length - 1];
  ctx.fillStyle = "#FCD34D";
  ctx.beginPath();
  ctx.arc(lastPt[0], lastPt[1], 2.3 + Math.sin(t * 4.2) * 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#E8F5EE";
  ctx.font = "bold 7px sans-serif";
  ctx.fillText("IMI · LIVE", -57, -134.5);

  // --- FLOOR 3 (Marketing Strategy & Analytics Command Room) ---
  for (let i = 0; i < 4; i++) {
    const wx = -65 + i * 26.5;
    drawGlassWindow(
      ctx,
      wx,
      -89,
      20,
      17.5,
      lit ? (i === 1 ? p.windowStudio : p.windowLit) : p.windowDay,
      p.bldgEmeraldDark
    );
    if (i === 1) {
      ctx.fillStyle = "rgba(18, 71, 52, 0.38)";
      ctx.fillRect(wx + 4.5, -78, 11, 5.5);
    }
  }

  // --- FLOOR 2 (Content Production Studio — Animated Ring Light Flash!) ---
  const studioFlash = Math.pow(Math.max(0, Math.sin(t * 1.45)), 14);
  for (let i = 0; i < 4; i++) {
    const wx = -65 + i * 26.5;
    const isStudioBay = i === 2;
    drawGlassWindow(
      ctx,
      wx,
      -63,
      20,
      17.5,
      isStudioBay ? (lit ? "#FFF7E0" : "rgba(235, 248, 255, 0.94)") : lit ? p.windowLit : p.windowDay,
      p.bldgEmeraldDark
    );

    if (isStudioBay) {
      ctx.strokeStyle = lit ? "#FBBF24" : "#124734";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(wx + 10, -54.5, 4.3, 0, Math.PI * 2);
      ctx.stroke();

      if (studioFlash > 0.05) {
        const fg = ctx.createRadialGradient(wx + 10, -54.5, 1, wx + 10, -54.5, 20);
        fg.addColorStop(0, `rgba(255, 255, 255, ${(studioFlash * 0.9).toFixed(2)})`);
        fg.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(wx + 10, -54.5, 20, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // --- GROUND FLOOR: OPTIK I SEE YOU BOUTIQUE STOREFRONT ---
  ctx.fillStyle = p.bldgEmerald;
  ctx.fillRect(-74, -40, 118, 13.5);
  ctx.fillStyle = p.accentGold;
  ctx.fillRect(-74, -27.5, 118, 1.6);

  // Crisp Eyeglasses Emblem + Brand Signage
  ctx.strokeStyle = "#FFF9EC";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.arc(-57, -33.2, 2.7, 0, Math.PI * 2);
  ctx.arc(-49, -33.2, 2.7, 0, Math.PI * 2);
  ctx.moveTo(-54.3, -33.2);
  ctx.lineTo(-51.7, -33.2);
  ctx.stroke();

  ctx.fillStyle = "#FFF9EC";
  ctx.font = "bold 7.2px sans-serif";
  ctx.fillText("OPTIK I SEE YOU", -42, -30.5);

  // Boutique Glass Windows + Entrance Doors
  drawGlassWindow(ctx, -68, -24.5, 42, 24.5, lit ? "rgba(255, 224, 148, 0.92)" : "rgba(176, 212, 218, 0.75)", p.bldgEmeraldDark);
  drawGlassWindow(ctx, -22, -24.5, 20, 24.5, lit ? "rgba(255, 240, 190, 0.94)" : "rgba(146, 188, 198, 0.82)", p.bldgEmeraldDark);
  drawGlassWindow(ctx, 2, -24.5, 38, 24.5, lit ? "rgba(255, 224, 148, 0.92)" : "rgba(176, 212, 218, 0.75)", p.bldgEmeraldDark);

  // Eyewear showcase shelves inside storefront
  ctx.strokeStyle = "rgba(18, 71, 52, 0.38)";
  ctx.lineWidth = 0.9;
  for (const sy of [-16.5, -9.5]) {
    ctx.beginPath();
    ctx.moveTo(-64, sy);
    ctx.lineTo(-30, sy);
    ctx.moveTo(6, sy);
    ctx.lineTo(36, sy);
    ctx.stroke();
  }

  // Warm Storefront Light Spill onto Wet Asphalt
  if (lit) {
    const spill = ctx.createLinearGradient(-14, 0, -14, isRain ? 40 : 16);
    spill.addColorStop(0, "rgba(255, 218, 128, 0.40)");
    spill.addColorStop(1, "rgba(255, 218, 128, 0)");
    ctx.fillStyle = spill;
    ctx.fillRect(-70, 0, 114, isRain ? 40 : 16);
  }

  // --- RIGHT WING: Lunar Eyewear Boutique (3D Extruded Modern Tower) ---
  ctx.fillStyle = p.bldgSlate;
  ctx.fillRect(54, -82, 62, 82);
  // 3D right depth wall
  ctx.fillStyle = p.bldgSlateDark;
  ctx.beginPath();
  ctx.moveTo(116, -82);
  ctx.lineTo(124, -76);
  ctx.lineTo(124, 0);
  ctx.lineTo(116, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#18262E";
  ctx.fillRect(52, -85, 66, 4);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = 61 + col * 16.5;
      const wy = -74 + row * 16.5;
      const isLitWin = lit && ((row + col) % 2 === 0 || row === 2);
      drawGlassWindow(ctx, wx, wy, 11.5, 10.5, isLitWin ? p.windowLit : p.windowDay, "rgba(15,28,36,0.35)");
    }
  }

  // Lunar Boutique Sign & Display Window
  ctx.fillStyle = "#152129";
  ctx.fillRect(54, -24, 62, 9.5);
  ctx.fillStyle = "#ECD084";
  ctx.font = "bold 5.6px sans-serif";
  ctx.fillText("LUNAR EYEWEAR", 60, -17.2);
  drawGlassWindow(ctx, 59, -13.5, 52, 13.5, lit ? "rgba(255, 224, 154, 0.86)" : "rgba(146, 184, 198, 0.72)", "#152129");

  ctx.restore();
}

function drawVehicle(
  ctx: CanvasRenderingContext2D,
  v: Vehicle,
  y: number,
  lit: boolean,
  isRain: boolean,
  scale: number
) {
  const dir = v.lane === 1 ? 1 : -1;
  ctx.save();
  ctx.translate(v.x, y);
  ctx.scale(dir * scale, scale);

  // Soft 3D ground contact shadow
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(0, 2, v.kind === "scooter" ? 9.5 : v.kind === "van" ? 22 : 18, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (lit) {
    const frontX = v.kind === "scooter" ? 7.5 : v.kind === "van" ? 19.5 : 16.5;
    const rearX = v.kind === "scooter" ? -7.5 : v.kind === "van" ? -19.5 : -16.5;

    const beam = ctx.createLinearGradient(frontX, -4, frontX + 48, -2);
    beam.addColorStop(0, "rgba(255, 248, 210, 0.52)");
    beam.addColorStop(1, "rgba(255, 248, 210, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(frontX, -6);
    ctx.lineTo(frontX + 48, -13);
    ctx.lineTo(frontX + 48, 3.5);
    ctx.lineTo(frontX, -2);
    ctx.closePath();
    ctx.fill();

    const tail = ctx.createRadialGradient(rearX, -5, 1, rearX, -5, 12);
    tail.addColorStop(0, "rgba(255, 64, 64, 0.92)");
    tail.addColorStop(1, "rgba(255, 64, 64, 0)");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.arc(rearX, -5, 12, 0, Math.PI * 2);
    ctx.fill();

    if (isRain) {
      ctx.fillStyle = "rgba(255, 72, 72, 0.30)";
      ctx.fillRect(rearX - 5, 2, 10, 11);
      ctx.fillStyle = "rgba(255, 244, 192, 0.28)";
      ctx.fillRect(frontX - 2, 2, 16, 8);
    }
  }

  if (v.kind === "scooter") {
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-8, -7, 15, 5, 2);
    ctx.fill();
    ctx.fillStyle = "#182026";
    ctx.beginPath();
    ctx.arc(-5, -1, 2.8, 0, Math.PI * 2);
    ctx.arc(5, -1, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Rider wearing subtle translucent raincoat when raining!
    ctx.fillStyle = isRain ? "#38BDF8" : v.accent;
    ctx.fillRect(-3.8, -13.5, 5.4, 7);
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.arc(-0.5, -15.5, 2.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.kind === "van") {
    // Optik I See You Branded Flagship Van
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-20, -15.5, 39, 14.5, [3, 6, 2, 2]);
    ctx.fill();
    // Glossy roof specular highlight
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(-18, -15, 28, 2);
    // Gold signature stripe
    ctx.fillStyle = v.accent;
    ctx.fillRect(-20, -6.8, 39, 2.2);
    // Tiny eyeglasses brand emblem on van side
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(-9, -10.5, 2, 0, Math.PI * 2);
    ctx.arc(-3.5, -10.5, 2, 0, Math.PI * 2);
    ctx.moveTo(-7, -10.5);
    ctx.lineTo(-5.5, -10.5);
    ctx.stroke();
    // Windshield
    ctx.fillStyle = "rgba(186, 226, 240, 0.85)";
    ctx.beginPath();
    ctx.moveTo(9, -14);
    ctx.lineTo(16, -14);
    ctx.lineTo(18, -8.5);
    ctx.lineTo(9, -8.5);
    ctx.closePath();
    ctx.fill();
    // Wheels
    ctx.fillStyle = "#141B20";
    ctx.beginPath();
    ctx.arc(-11, -0.5, 3.7, 0, Math.PI * 2);
    ctx.arc(11.5, -0.5, 3.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#DCE4EC";
    ctx.beginPath();
    ctx.arc(-11, -0.5, 1.5, 0, Math.PI * 2);
    ctx.arc(11.5, -0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const h = v.kind === "suv" ? 13.5 : 11;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-16.5, -8, 33, 7, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-6, -h - 2);
    ctx.lineTo(6, -h - 2);
    ctx.lineTo(11, -8);
    ctx.closePath();
    ctx.fill();
    // Roof gloss highlight
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(-5.5, -h - 1.5, 11, 1.4);
    // Cabin glass
    ctx.fillStyle = "rgba(188, 228, 242, 0.82)";
    ctx.beginPath();
    ctx.moveTo(-8, -8.5);
    ctx.lineTo(-5, -h - 0.3);
    ctx.lineTo(5, -h - 0.3);
    ctx.lineTo(8.5, -8.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#141B20";
    ctx.beginPath();
    ctx.arc(-9.5, -0.5, 3.3, 0, Math.PI * 2);
    ctx.arc(9.5, -0.5, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#DCE4EC";
    ctx.beginPath();
    ctx.arc(-9.5, -0.5, 1.35, 0, Math.PI * 2);
    ctx.arc(9.5, -0.5, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPedestrian(
  ctx: CanvasRenderingContext2D,
  ped: Pedestrian,
  sidewalkY: number,
  t: number,
  isRain: boolean,
  scale: number
) {
  const stride = Math.sin(t * 7.8 + ped.phase) * 2.5;
  ctx.save();
  ctx.translate(ped.x, sidewalkY);
  ctx.scale(ped.dir * scale, scale);

  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1.65;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(stride, 0);
  ctx.moveTo(0, -6);
  ctx.lineTo(-stride, 0);
  ctx.stroke();

  ctx.fillStyle = ped.shirt;
  ctx.beginPath();
  ctx.roundRect(-2.4, -12.5, 4.8, 7, 1.6);
  ctx.fill();

  ctx.fillStyle = "#F1C9A5";
  ctx.beginPath();
  ctx.arc(0, -14.8, 2.25, 0, Math.PI * 2);
  ctx.fill();

  if (ped.hasBag && !isRain) {
    ctx.fillStyle = "#124734";
    ctx.fillRect(2.2, -7.5, 3.5, 4.2);
  }

  if (isRain) {
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1.5, -10);
    ctx.lineTo(1.5, -20.5);
    ctx.stroke();

    ctx.fillStyle = ped.umbrella;
    ctx.beginPath();
    ctx.arc(1.5, -20, 7.6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // 3D umbrella rim gloss
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.arc(-0.5, -22.5, 2.8, Math.PI, 0);
    ctx.fill();
  }

  ctx.restore();
}

function drawCameraDrone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  lit: boolean,
  scale: number
) {
  const hoverY = Math.sin(t * 3.2) * 3.8;
  ctx.save();
  ctx.translate(x, y + hoverY);
  ctx.scale(scale, scale);

  // Subtle filming spotlight cone at dusk/night
  if (lit) {
    const spot = ctx.createLinearGradient(0, 3, -10, 42);
    spot.addColorStop(0, "rgba(220, 252, 238, 0.25)");
    spot.addColorStop(1, "rgba(220, 252, 238, 0)");
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(2, 3);
    ctx.lineTo(10, 42);
    ctx.lineTo(-24, 42);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11.5, 0);
  ctx.lineTo(11.5, 0);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.roundRect(-5.2, -2.6, 10.4, 4.6, 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(190, 220, 232, 0.78)";
  ctx.lineWidth = 1.2;
  const rW = 4.6 + Math.sin(t * 48) * 1.4;
  ctx.beginPath();
  ctx.moveTo(-11.5 - rW, -2.6);
  ctx.lineTo(-11.5 + rW, -2.6);
  ctx.moveTo(11.5 - rW, -2.6);
  ctx.lineTo(11.5 + rW, -2.6);
  ctx.stroke();

  const blink = Math.sin(t * 6) > 0;
  ctx.fillStyle = blink ? "#10B981" : "#EF4444";
  ctx.beginPath();
  ctx.arc(0, 2.3, 1.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const DashboardWeatherScene: React.FC<DashboardWeatherSceneProps> = ({
  phase,
  condition,
  isRaining,
  windKmh = 6,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ phase, condition, isRaining, windKmh });
  stateRef.current = { phase, condition, isRaining, windKmh };
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible=true;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
    observer.observe(canvas);
    let rafId = 0;
    let width = 1200;
    let height = 248;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(320, parent.clientWidth);
      height = Math.max(216, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.tx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      pointerRef.current.ty = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    };


    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const towers: SkylineTower[] = [
      { xFrac: 0.24, w: 32, h: 72, hasAntenna: false, cols: 3, rows: 6, windows: [] },
      { xFrac: 0.285, w: 42, h: 98, hasAntenna: true, cols: 4, rows: 8, windows: [] },
      { xFrac: 0.34, w: 28, h: 62, hasAntenna: false, cols: 3, rows: 5, windows: [] },
      { xFrac: 0.39, w: 36, h: 82, hasAntenna: false, cols: 3, rows: 7, windows: [] },
      { xFrac: 0.65, w: 36, h: 86, hasAntenna: true, cols: 3, rows: 7, windows: [] },
      { xFrac: 0.70, w: 44, h: 108, hasAntenna: true, cols: 4, rows: 9, windows: [] },
      { xFrac: 0.76, w: 34, h: 76, hasAntenna: false, cols: 3, rows: 6, windows: [] },
      { xFrac: 0.81, w: 38, h: 90, hasAntenna: false, cols: 4, rows: 8, windows: [] },
    ].map((tw, idx) => ({
      ...tw,
      windows: Array.from({ length: tw.cols * tw.rows }, (_, i) => ((i * 7 + idx * 3) % 5) < 2),
    }));

    const vehicles: Vehicle[] = [
      { x: 320, lane: 1, kind: "van", speed: 46, color: "#124734", accent: "#E8BC74" },
      { x: 740, lane: 1, kind: "sedan", speed: 62, color: "#EFECE4", accent: "#124734" },
      { x: 1060, lane: 1, kind: "scooter", speed: 75, color: "#D15B34", accent: "#1E293B" },
      { x: 210, lane: 0, kind: "suv", speed: 52, color: "#324B54", accent: "#CBD5E1" },
      { x: 630, lane: 0, kind: "scooter", speed: 68, color: "#F59E0B", accent: "#0F3D2D" },
      { x: 960, lane: 0, kind: "sedan", speed: 58, color: "#C8A464", accent: "#1F2937" },
    ];

    const pedestrians: Pedestrian[] = [
      { x: 410, dir: 1, speed: 14, shirt: "#124734", umbrella: "#C85A32", phase: 0.2, hasBag: true },
      { x: 545, dir: -1, speed: 12, shirt: "#D97706", umbrella: "#124734", phase: 1.8, hasBag: true },
      { x: 680, dir: 1, speed: 16, shirt: "#2563EB", umbrella: "#E5AA4E", phase: 3.1, hasBag: false },
      { x: 820, dir: -1, speed: 13, shirt: "#E11D48", umbrella: "#0F766E", phase: 4.5, hasBag: true },
    ];

    const clouds: Cloud[] = [
      { x: 0.15, y: 0.20, scale: 0.88, speed: 0.006, alpha: 0.68 },
      { x: 0.44, y: 0.14, scale: 1.28, speed: 0.0045, alpha: 0.80 },
      { x: 0.72, y: 0.23, scale: 0.96, speed: 0.0085, alpha: 0.64 },
      { x: 0.92, y: 0.16, scale: 1.12, speed: 0.006, alpha: 0.70 },
    ];

    const birds: Bird[] = Array.from({ length: 6 }, (_, i) => ({
      x: 0.36 + i * 0.055,
      y: 0.13 + (i % 3) * 0.052,
      scale: 0.68 + (i % 2) * 0.24,
      speed: 0.022 + (i % 3) * 0.005,
      phase: i * 1.1,
    }));

    const stars: Star[] = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.46,
      r: 0.65 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.2,
    }));

    const rainDrops: RainDrop[] = Array.from({ length: 160 }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * 1500,
        y: Math.random() * 280,
        len: 11 + layer * 7 + Math.random() * 6,
        speed: 330 + layer * 175 + Math.random() * 70,
        layer,
      };
    });
    const splashes: Splash[] = [];

    let shootingStar = { active: false, x: 0.3, y: 0.08, vx: 0.38, vy: 0.14, life: 0, cooldown: 5 };
    let droneX = 0.58;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
      if(!visible&&!reduced){rafId=requestAnimationFrame(frame);return;}
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      pointerRef.current.cx += (pointerRef.current.tx - pointerRef.current.cx) * Math.min(1, dt * 4);
      pointerRef.current.cy += (pointerRef.current.ty - pointerRef.current.cy) * Math.min(1, dt * 4);
      const px = pointerRef.current.cx;
      const py = pointerRef.current.cy;

      const { phase: curPhase, condition: curCond, isRaining: rain, windKmh: wind } = stateRef.current;
      const p = PALETTES[curPhase];
      const isNight = p.isDark;
      const isCityLit = isNight || curPhase === "evening" || rain;
      const isMobile = width < 768;
      const windFactor = Math.max(0.5, Math.min(2.2, (wind || 6) / 8));

      const sidewalkY = isMobile ? height - 89 : height * 0.78;
      const roadY = sidewalkY + 7;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, width, height);
      const stops = rain ? p.rainSkyStops : p.skyStops;
      skyGrad.addColorStop(0, stops[0]);
      skyGrad.addColorStop(0.54, stops[1]);
      skyGrad.addColorStop(1, stops[2]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      if (rain) {
        const haze = ctx.createLinearGradient(0, 0, 0, height * 0.52);
        haze.addColorStop(0, isNight ? "rgba(4, 10, 18, 0.74)" : "rgba(44, 66, 82, 0.50)");
        haze.addColorStop(1, "rgba(44, 66, 82, 0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, width, height * 0.52);
      }

      // 2. Night stars & shooting star
      if (isNight && !rain) {
        for (const s of stars) {
          const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          ctx.fillStyle = `rgba(255, 252, 238, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * width - px * 6, s.y * height - py * 4, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        shootingStar.cooldown -= dt;
        if (!shootingStar.active && shootingStar.cooldown <= 0) {
          shootingStar = {
            active: true,
            x: 0.28 + Math.random() * 0.4,
            y: 0.05 + Math.random() * 0.14,
            vx: 0.36,
            vy: 0.13,
            life: 0.7,
            cooldown: 5.5 + Math.random() * 6,
          };
        }
        if (shootingStar.active) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life -= dt;
          const sx = shootingStar.x * width;
          const sy = shootingStar.y * height;
          const tail = ctx.createLinearGradient(sx, sy, sx - 65, sy - 24);
          tail.addColorStop(0, "rgba(255, 252, 235, 0.94)");
          tail.addColorStop(1, "rgba(255, 252, 235, 0)");
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 65, sy - 24);
          ctx.stroke();
          if (shootingStar.life <= 0) shootingStar.active = false;
        }
      }

      // 3. Celestial Sun / Crescent Moon + rotating sunbeams
      const celestialX = (isMobile ? width * 0.74 : width * 0.44) - px * 8;
      const celestialY =
        (curPhase === "morning"
          ? height * 0.26
          : curPhase === "day"
          ? height * 0.19
          : curPhase === "evening"
          ? height * 0.36
          : height * 0.20) - py * 5;

      if (!rain || isNight) {
        const pulse = 1 + Math.sin(elapsed * 0.9) * 0.06;
        const glowR = (isNight ? 50 : 74) * pulse;
        const glow = ctx.createRadialGradient(celestialX, celestialY, 6, celestialX, celestialY, glowR);
        glow.addColorStop(0, p.sunGlow);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.globalAlpha = rain ? 0.26 : 1;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(celestialX, celestialY, glowR, 0, Math.PI * 2);
        ctx.fill();

        if (!isNight && !rain) {
          ctx.save();
          ctx.translate(celestialX, celestialY);
          ctx.rotate(elapsed * 0.03);
          for (let i = 0; i < 8; i++) {
            ctx.rotate((Math.PI * 2) / 8);
            const ray = ctx.createLinearGradient(0, 0, 0, 150);
            ray.addColorStop(0, "rgba(255, 246, 206, 0.18)");
            ray.addColorStop(1, "rgba(255, 246, 206, 0)");
            ctx.fillStyle = ray;
            ctx.beginPath();
            ctx.moveTo(-7, 0);
            ctx.lineTo(7, 0);
            ctx.lineTo(25, 150);
            ctx.lineTo(-25, 150);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        if (isNight) {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 17.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rain ? p.rainSkyStops[0] : p.skyStops[1];
          ctx.beginPath();
          ctx.arc(celestialX + 7, celestialY - 4, 14.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 20.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Drifting Clouds
      const cTop = rain ? p.rainCloudTop : p.cloudTop;
      const cBot = rain ? p.rainCloudBottom : p.cloudBottom;
      for (const c of clouds) {
        c.x += c.speed * windFactor * (rain ? 1.55 : 1) * dt;
        if (c.x > 1.18) c.x = -0.18;
        drawCloud(
          ctx,
          c.x * width - px * 12,
          c.y * height - py * 6,
          c.scale * (isMobile ? 0.72 : 1),
          cTop,
          cBot,
          c.alpha
        );
      }

      // 5. Iconic Misty Gunung Slamet Backdrop
      const mShift = -px * 12;
      ctx.fillStyle = p.mountainFill;
      ctx.beginPath();
      ctx.moveTo(width * 0.16 + mShift, sidewalkY);
      ctx.quadraticCurveTo(width * 0.33 + mShift, height * 0.35, width * 0.43 + mShift, height * 0.17);
      ctx.lineTo(width * 0.46 + mShift, height * 0.18);
      ctx.quadraticCurveTo(width * 0.57 + mShift, height * 0.37, width * 0.73 + mShift, sidewalkY);
      ctx.closePath();
      ctx.fill();

      // 6. Distant 3D Extruded City Office Towers Skyline
      const skyShift = -px * 18;
      for (const tw of towers) {
        const tx = tw.xFrac * width + skyShift;
        const twW = tw.w * (isMobile ? 0.75 : 1);
        const twH = tw.h * (isMobile ? 0.78 : 1);
        ctx.fillStyle = p.skylineFar;
        ctx.fillRect(tx, sidewalkY - twH, twW, twH);
        // 3D tower side face
        ctx.fillStyle = p.skylineSide;
        ctx.fillRect(tx + twW, sidewalkY - twH + 4, 6, twH - 4);

        if (tw.hasAntenna) {
          ctx.strokeStyle = p.skylineSide;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(tx + twW / 2, sidewalkY - twH);
          ctx.lineTo(tx + twW / 2, sidewalkY - twH - 14);
          ctx.stroke();

          if (isCityLit && Math.sin(elapsed * 3.5 + tw.xFrac * 10) > 0) {
            ctx.fillStyle = "#EF4444";
            ctx.beginPath();
            ctx.arc(tx + twW / 2, sidewalkY - twH - 14, 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (isCityLit) {
          ctx.fillStyle = "rgba(255, 224, 142, 0.50)";
          const cellW = (twW - 8) / tw.cols;
          const cellH = (twH - 14) / tw.rows;
          for (let r = 0; r < tw.rows; r++) {
            for (let c = 0; c < tw.cols; c++) {
              if (tw.windows[r * tw.cols + c]) {
                ctx.fillRect(tx + 4 + c * cellW, sidewalkY - twH + 6 + r * cellH, Math.max(2, cellW - 3), Math.max(2, cellH - 3));
              }
            }
          }
        }
      }

      // 7. Urban Birds & B-roll Filming Camera Drone
      if (curCond !== "thunder") {
        ctx.strokeStyle = p.birdColor;
        ctx.lineCap = "round";
        const visibleBirds = rain ? birds.slice(0, 2) : birds;
        for (const b of visibleBirds) {
          b.x -= b.speed * dt;
          if (b.x < -0.06) {
            b.x = 1.06;
            b.y = 0.1 + Math.random() * 0.22;
          }
          const bx = b.x * width - px * 20;
          const by = b.y * height + Math.sin(elapsed * 1.5 + b.phase) * 3.5;
          const flap = Math.sin(elapsed * 5.2 + b.phase) * 5 * b.scale;
          const wing = 8 * b.scale;
          ctx.lineWidth = 1.65 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - wing, by - flap);
          ctx.quadraticCurveTo(bx - wing * 0.45, by - Math.abs(flap) * 0.55 - 2.4, bx, by);
          ctx.quadraticCurveTo(bx + wing * 0.45, by - Math.abs(flap) * 0.55 - 2.4, bx + wing, by - flap);
          ctx.stroke();
        }
      }

      if (!rain) {
        droneX = 0.72 + Math.sin(elapsed * 0.35) * 0.08;
        drawCameraDrone(ctx, droneX * width - px * 24, height * 0.24, elapsed, isCityLit, isMobile ? 0.72 : 0.94);
      }

      // 8. HERO CENTERPIECE: 3D Extruded Optik I See You Flagship & Lunar Boutique (panoramic right-open framing!)
      const hqScale = isMobile ? 0.68 : 1.04;
      const hqCenterX = (isMobile ? width * 0.6 : width * 0.69) - px * 26;
      drawFlagshipHQ(ctx, hqCenterX, sidewalkY, hqScale, p, isCityLit, rain, elapsed);

      // 9. Swaying Boulevard Shade Trees
      const treePositions = [0.46, 0.535, 0.835, 0.895];
      for (let i = 0; i < treePositions.length; i++) {
        const tx = width * treePositions[i] - px * 28;
        const sway = Math.sin(elapsed * 1.8 * windFactor + i * 1.4) * 2.8 * windFactor;
        drawBoulevardTree(ctx, tx, sidewalkY, isMobile ? 0.64 : 0.92, sway, p.treeBack, p.treeFront);
      }

      // 10. Pedestrian Sidewalk
      ctx.fillStyle = p.sidewalkTop;
      ctx.fillRect(0, sidewalkY, width, 6);
      ctx.fillStyle = p.sidewalkEdge;
      ctx.fillRect(0, sidewalkY + 5, width, 2.5);

      // 11. Strolling Pedestrians (auto-open glossy umbrellas when raining!)
      for (const ped of pedestrians) {
        ped.x += ped.dir * ped.speed * dt;
        if (ped.x > width + 30) ped.x = -30;
        if (ped.x < -30) ped.x = width + 30;
        drawPedestrian(ctx, ped, sidewalkY + 3, elapsed, rain, isMobile ? 0.78 : 0.96);
      }

      // 12. Two-Lane City Boulevard Asphalt & Markings
      const roadGrad = ctx.createLinearGradient(0, roadY, 0, height);
      roadGrad.addColorStop(0, p.roadTop);
      roadGrad.addColorStop(1, p.roadBottom);
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, roadY, width, height - roadY);

      if (rain) {
        const wetSheen = ctx.createLinearGradient(0, roadY, 0, height);
        wetSheen.addColorStop(0, "rgba(180, 214, 228, 0.16)");
        wetSheen.addColorStop(1, "rgba(120, 162, 180, 0.05)");
        ctx.fillStyle = wetSheen;
        ctx.fillRect(0, roadY, width, height - roadY);
      }

      const midLaneY = roadY + (height - roadY) * 0.48;
      ctx.strokeStyle = p.laneLine;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([16, 18]);
      ctx.beginPath();
      ctx.moveTo(0, midLaneY);
      ctx.lineTo(width, midLaneY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Zebra crossing near entrance
      const zebraX = hqCenterX - 18 * hqScale;
      ctx.fillStyle = isNight ? "rgba(220, 232, 235, 0.28)" : "rgba(248, 246, 238, 0.52)";
      for (let z = 0; z < 4; z++) {
        ctx.fillRect(zebraX - 14, roadY + 5 + z * 9, 28, 4.5);
      }

      // 13. Cycling Boulevard Traffic Light + Warm Street Lamps
      drawTrafficLight(ctx, width * 0.50 - px * 30, sidewalkY + 2, elapsed, rain, isMobile ? 0.78 : 0.96);
      const lampPositions = [0.60, 0.77, 0.92];
      for (const lx of lampPositions) {
        drawStreetLamp(ctx, width * lx - px * 30, sidewalkY + 2, isCityLit, rain, isMobile ? 0.76 : 0.94);
      }

      // 14. Live 2-Lane City Traffic
      const farLaneY = roadY + (height - roadY) * 0.34;
      const nearLaneY = roadY + (height - roadY) * 0.78;
      const vScale = isMobile ? 0.76 : 0.95;

      for (const laneIdx of [0, 1] as const) {
        for (const v of vehicles) {
          if (v.lane !== laneIdx) continue;
          const dir = v.lane === 1 ? 1 : -1;
          v.x += dir * v.speed * dt;
          if (dir === 1 && v.x > width + 70) v.x = -70;
          if (dir === -1 && v.x < -70) v.x = width + 70;
          drawVehicle(ctx, v, laneIdx === 0 ? farLaneY : nearLaneY, isCityLit, rain, laneIdx === 0 ? vScale * 0.86 : vScale);
        }
      }

      // 15. Rain splashes on asphalt + 3-layer wind-slanted rain streaks
      if (rain) {
        if (Math.random() < dt * 18) {
          splashes.push({
            x: width * (0.20 + Math.random() * 0.76),
            y: roadY + 3 + Math.random() * Math.max(10, height - roadY - 6),
            r: 1.5,
            maxR: 9 + Math.random() * 8,
            alpha: 0.64,
          });
        }
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.r += dt * 19;
          sp.alpha = Math.max(0, 0.64 * (1 - sp.r / sp.maxR));
          ctx.strokeStyle = `rgba(232, 248, 255, ${sp.alpha.toFixed(2)})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (sp.r >= sp.maxR) splashes.splice(i, 1);
        }

        const slant = 0.18 + Math.min(0.28, (wind || 6) * 0.015);
        ctx.lineCap = "round";
        for (const d of rainDrops) {
          d.y += d.speed * dt;
          d.x -= d.speed * slant * dt;
          if (d.y > height + 20 || d.x < -40) {
            d.y = -20 - Math.random() * 45;
            d.x = Math.random() * (width + 180);
          }
          const alpha = d.layer === 0 ? 0.16 : d.layer === 1 ? 0.36 : 0.65;
          ctx.strokeStyle = `rgba(236, 248, 255, ${alpha})`;
          ctx.lineWidth = d.layer === 2 ? 1.6 : d.layer === 1 ? 1.15 : 0.85;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * slant, d.y + d.len);
          ctx.stroke();
        }
      }

      // 16. Thunderstorm sky flash
      if (curCond === "thunder") {
        const flashCycle = elapsed % 7.2;
        if ((flashCycle > 6.5 && flashCycle < 6.62) || (flashCycle > 6.72 && flashCycle < 6.82)) {
          ctx.fillStyle = "rgba(240, 248, 255, 0.30)";
          ctx.fillRect(0, 0, width, height);
        }
      }

      ctx.restore();
      if(!reduced)rafId = requestAnimationFrame(frame);
    };

    const layout=new ResizeObserver(()=>{
      cancelAnimationFrame(rafId);
      resize();
      frame(performance.now());
    });
    if(canvas.parentElement)layout.observe(canvas.parentElement);
    return () => {
      layout.disconnect();
      observer.disconnect();cancelAnimationFrame(rafId);

      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [phase, condition, isRaining]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute inset-0" style={{ background: PALETTES[phase].scrim }} />
    </div>
  );
};

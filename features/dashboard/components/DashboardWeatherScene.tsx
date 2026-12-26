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
  skylineMid: string;
  bldgCream: string;
  bldgShade: string;
  bldgEmerald: string;
  bldgEmeraldDark: string;
  bldgSlate: string;
  bldgWarm: string;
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
    skyStops: ["#CBE6F6", "#E5F3F0", "#FDF1D5"],
    rainSkyStops: ["#8EA6B6", "#B6C7D0", "#D5DFE2"],
    sunColor: "#FFE494",
    sunGlow: "rgba(255, 224, 134, 0.55)",
    cloudTop: "rgba(255, 255, 255, 0.94)",
    cloudBottom: "rgba(196, 220, 232, 0.56)",
    rainCloudTop: "rgba(112, 136, 154, 0.78)",
    rainCloudBottom: "rgba(70, 92, 110, 0.54)",
    mountainFill: "rgba(116, 148, 162, 0.42)",
    skylineFar: "rgba(104, 134, 144, 0.48)",
    skylineMid: "rgba(72, 102, 108, 0.66)",
    bldgCream: "#F2ECE0",
    bldgShade: "#DDD5C4",
    bldgEmerald: "#16543E",
    bldgEmeraldDark: "#0F3D2D",
    bldgSlate: "#5A737A",
    bldgWarm: "#D8C5A8",
    accentGold: "#D49B45",
    windowDay: "rgba(115, 168, 184, 0.65)",
    windowLit: "#FFE296",
    windowStudio: "#E8FBFF",
    treeBack: "#2E6A56",
    treeFront: "#1E5140",
    sidewalkTop: "#D9D4C8",
    sidewalkEdge: "#B5AFA0",
    roadTop: "#3A464C",
    roadBottom: "#263036",
    laneLine: "rgba(245, 238, 220, 0.65)",
    birdColor: "#1E4238",
    scrim: "linear-gradient(90deg, rgba(244, 249, 245, 0.94) 0%, rgba(236, 244, 240, 0.66) 29%, rgba(236, 244, 240, 0) 52%)",
    isDark: false,
  },
  day: {
    skyStops: ["#7CC2E8", "#C4E5F5", "#ECF6F2"],
    rainSkyStops: ["#768FA2", "#A4BAC7", "#D1DCE0"],
    sunColor: "#FFE26A",
    sunGlow: "rgba(255, 226, 106, 0.52)",
    cloudTop: "rgba(255, 255, 255, 0.96)",
    cloudBottom: "rgba(182, 214, 234, 0.54)",
    rainCloudTop: "rgba(92, 114, 132, 0.80)",
    rainCloudBottom: "rgba(56, 76, 94, 0.56)",
    mountainFill: "rgba(104, 140, 158, 0.40)",
    skylineFar: "rgba(96, 128, 142, 0.48)",
    skylineMid: "rgba(64, 96, 106, 0.68)",
    bldgCream: "#F7F3EA",
    bldgShade: "#E2DAC9",
    bldgEmerald: "#124B37",
    bldgEmeraldDark: "#0C3526",
    bldgSlate: "#4E6872",
    bldgWarm: "#DFCCA9",
    accentGold: "#D49B45",
    windowDay: "rgba(98, 160, 186, 0.68)",
    windowLit: "#FFDE86",
    windowStudio: "#EEFCFF",
    treeBack: "#296953",
    treeFront: "#1A4D3B",
    sidewalkTop: "#DDD8CC",
    sidewalkEdge: "#B9B2A3",
    roadTop: "#364248",
    roadBottom: "#232C32",
    laneLine: "rgba(248, 244, 232, 0.70)",
    birdColor: "#15362E",
    scrim: "linear-gradient(90deg, rgba(238, 246, 242, 0.94) 0%, rgba(226, 239, 236, 0.62) 29%, rgba(226, 239, 236, 0) 52%)",
    isDark: false,
  },
  evening: {
    skyStops: ["#4E5B8E", "#D98C72", "#FCE0A8"],
    rainSkyStops: ["#4E586E", "#818A9A", "#BDC0C8"],
    sunColor: "#FFB250",
    sunGlow: "rgba(255, 156, 80, 0.62)",
    cloudTop: "rgba(255, 232, 208, 0.90)",
    cloudBottom: "rgba(176, 118, 114, 0.55)",
    rainCloudTop: "rgba(78, 86, 106, 0.80)",
    rainCloudBottom: "rgba(46, 52, 68, 0.58)",
    mountainFill: "rgba(122, 98, 116, 0.48)",
    skylineFar: "rgba(86, 78, 98, 0.56)",
    skylineMid: "rgba(56, 56, 72, 0.78)",
    bldgCream: "#E2CEB5",
    bldgShade: "#C6AE92",
    bldgEmerald: "#124234",
    bldgEmeraldDark: "#0B2C22",
    bldgSlate: "#4B5264",
    bldgWarm: "#C7A688",
    accentGold: "#E5AA4E",
    windowDay: "rgba(122, 118, 146, 0.65)",
    windowLit: "#FFC964",
    windowStudio: "#FFF4D8",
    treeBack: "#254C42",
    treeFront: "#17352E",
    sidewalkTop: "#B7ABA0",
    sidewalkEdge: "#8F847A",
    roadTop: "#2E353E",
    roadBottom: "#1C2128",
    laneLine: "rgba(255, 232, 198, 0.62)",
    birdColor: "#251E30",
    scrim: "linear-gradient(90deg, rgba(248, 240, 230, 0.94) 0%, rgba(242, 224, 206, 0.62) 29%, rgba(242, 224, 206, 0) 52%)",
    isDark: false,
  },
  night: {
    skyStops: ["#071220", "#0E2231", "#143538"],
    rainSkyStops: ["#060F18", "#0E1C26", "#162A32"],
    sunColor: "#F9F4DA",
    sunGlow: "rgba(249, 244, 218, 0.34)",
    cloudTop: "rgba(114, 148, 172, 0.28)",
    cloudBottom: "rgba(26, 44, 60, 0.36)",
    rainCloudTop: "rgba(46, 62, 78, 0.66)",
    rainCloudBottom: "rgba(16, 26, 36, 0.52)",
    mountainFill: "rgba(28, 52, 66, 0.62)",
    skylineFar: "rgba(22, 42, 54, 0.76)",
    skylineMid: "rgba(14, 30, 38, 0.90)",
    bldgCream: "#283B3D",
    bldgShade: "#1C2C2E",
    bldgEmerald: "#0E3629",
    bldgEmeraldDark: "#08221A",
    bldgSlate: "#1E2E38",
    bldgWarm: "#2B3438",
    accentGold: "#E8B65A",
    windowDay: "rgba(38, 66, 78, 0.72)",
    windowLit: "#FFD470",
    windowStudio: "#C2F4FF",
    treeBack: "#0F2C27",
    treeFront: "#091E1A",
    sidewalkTop: "#28343A",
    sidewalkEdge: "#1A2328",
    roadTop: "#172026",
    roadBottom: "#0E151A",
    laneLine: "rgba(220, 232, 235, 0.38)",
    birdColor: "rgba(218, 234, 232, 0.55)",
    scrim: "linear-gradient(90deg, rgba(7, 20, 24, 0.88) 0%, rgba(10, 25, 28, 0.52) 32%, rgba(10, 25, 28, 0) 56%)",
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
  lane: 0 | 1; // 0 = far lane (right->left), 1 = near lane (left->right)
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
  const grad = ctx.createLinearGradient(0, -30, 0, 14);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-68, 12);
  ctx.bezierCurveTo(-78, 2, -68, -12, -50, -10);
  ctx.bezierCurveTo(-42, -28, -18, -34, -2, -19);
  ctx.bezierCurveTo(12, -36, 40, -30, 48, -10);
  ctx.bezierCurveTo(66, -12, 76, 2, 66, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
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

  // Trunk
  ctx.fillStyle = "#3E2F26";
  ctx.fillRect(-2.4, -20, 4.8, 21);

  // Layered organic canopy puffs swaying gently
  ctx.fillStyle = backColor;
  ctx.beginPath();
  ctx.arc(-8 + sway * 0.7, -26, 11, 0, Math.PI * 2);
  ctx.arc(9 + sway * 0.7, -25, 10, 0, Math.PI * 2);
  ctx.arc(sway, -34, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = frontColor;
  ctx.beginPath();
  ctx.arc(-5 + sway * 0.85, -24, 9, 0, Math.PI * 2);
  ctx.arc(6 + sway * 0.85, -23, 8.5, 0, Math.PI * 2);
  ctx.arc(sway * 1.05, -31, 10.5, 0, Math.PI * 2);
  ctx.fill();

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

  // Elegant pole
  ctx.strokeStyle = "#1E332D";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -40);
  ctx.quadraticCurveTo(0, -45, 6, -45);
  ctx.stroke();

  // Lamp cap
  ctx.fillStyle = "#1E332D";
  ctx.fillRect(3.5, -46, 5, 2);

  if (lit) {
    // Conical warm light pool onto sidewalk & road
    const cone = ctx.createLinearGradient(6, -44, 6, 16);
    cone.addColorStop(0, "rgba(255, 224, 138, 0.36)");
    cone.addColorStop(0.6, "rgba(255, 210, 110, 0.10)");
    cone.addColorStop(1, "rgba(255, 210, 110, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(4, -44);
    ctx.lineTo(8, -44);
    ctx.lineTo(26, 16);
    ctx.lineTo(-14, 16);
    ctx.closePath();
    ctx.fill();

    // Lamp halo
    const halo = ctx.createRadialGradient(6, -43, 1, 6, -43, 11);
    halo.addColorStop(0, "rgba(255, 245, 196, 0.95)");
    halo.addColorStop(1, "rgba(255, 220, 120, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(6, -43, 11, 0, Math.PI * 2);
    ctx.fill();

    // Wet road shimmering reflection streak
    if (isRain) {
      const ref = ctx.createLinearGradient(6, 4, 6, 36);
      ref.addColorStop(0, "rgba(255, 216, 120, 0.38)");
      ref.addColorStop(1, "rgba(255, 216, 120, 0)");
      ctx.fillStyle = ref;
      ctx.fillRect(2.5, 4, 7, 32);
    }
  }

  ctx.fillStyle = lit ? "#FFF6C8" : "#CBD5DA";
  ctx.beginPath();
  ctx.arc(6, -43, 2.2, 0, Math.PI * 2);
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

  // --- LEFT WING: Creative Cafe & Social Studio Annex ---
  ctx.fillStyle = p.bldgWarm;
  ctx.fillRect(-132, -64, 58, 64);
  ctx.fillStyle = p.bldgShade;
  ctx.fillRect(-132, -64, 6, 64);
  ctx.fillStyle = p.bldgEmeraldDark;
  ctx.fillRect(-135, -67, 64, 4);

  // Warm upper studio windows on left wing
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = -122 + col * 15;
      const wy = -56 + row * 18;
      ctx.fillStyle = lit ? p.windowLit : p.windowDay;
      ctx.fillRect(wx, wy, 10, 11);
      ctx.strokeStyle = "rgba(18,45,38,0.22)";
      ctx.lineWidth = 0.7;
      ctx.strokeRect(wx, wy, 10, 11);
    }
  }
  // Cafe ground glass & mini striped awning
  ctx.fillStyle = lit ? "rgba(255, 214, 128, 0.85)" : "rgba(110, 152, 164, 0.55)";
  ctx.fillRect(-124, -19, 42, 19);
  ctx.fillStyle = "#B85638";
  ctx.fillRect(-126, -22, 46, 4.5);

  // --- CENTER HERO: OPTIK I SEE YOU FLAGSHIP & IMI MARKETING HQ ---
  // Main architectural body (emerald-cream luxury facade)
  ctx.fillStyle = p.bldgCream;
  ctx.fillRect(-74, -96, 126, 96);
  // Side depth shadow
  ctx.fillStyle = p.bldgShade;
  ctx.fillRect(44, -96, 8, 96);
  // Signature Emerald Top Crown & Cornice
  ctx.fillStyle = p.bldgEmerald;
  ctx.fillRect(-77, -104, 132, 12);
  ctx.fillStyle = p.accentGold;
  ctx.fillRect(-77, -93, 132, 2);

  // --- ROOFTOP DIGITAL BILLBOARD (Marketing Intelligence Live Sparkline!) ---
  // Supports
  ctx.fillStyle = "#263834";
  ctx.fillRect(-52, -112, 3, 9);
  ctx.fillRect(22, -112, 3, 9);
  // LED Screen Frame
  ctx.fillStyle = "#0F241D";
  ctx.fillRect(-62, -138, 96, 28);
  ctx.strokeStyle = p.accentGold;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-62, -138, 96, 28);

  // Subtle screen glow at dusk/night/rain
  if (lit) {
    const bGlow = ctx.createRadialGradient(-14, -124, 6, -14, -124, 58);
    bGlow.addColorStop(0, "rgba(46, 204, 140, 0.24)");
    bGlow.addColorStop(1, "rgba(46, 204, 140, 0)");
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.arc(-14, -124, 58, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated Live Marketing Chart inside LED Billboard!
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-56, -116);
  ctx.lineTo(28, -116);
  ctx.moveTo(-56, -124);
  ctx.lineTo(28, -124);
  ctx.stroke();

  // Animated growth sparkline
  ctx.strokeStyle = "#34D399";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  const pts = [
    [-54, -116],
    [-40, -120],
    [-26, -117],
    [-12, -125],
    [2, -123],
    [16, -131],
    [26, -133],
  ];
  pts.forEach(([bx, by], idx) => {
    const wave = Math.sin(t * 2.2 + idx * 0.7) * 1.4;
    if (idx === 0) ctx.moveTo(bx, by + wave);
    else ctx.lineTo(bx, by + wave);
  });
  ctx.stroke();

  // Pulsing live dot on chart tip
  const dotR = 2.2 + Math.sin(t * 4) * 0.7;
  ctx.fillStyle = "#FCD34D";
  ctx.beginPath();
  ctx.arc(26, -133 + Math.sin(t * 2.2 + 4.2) * 1.4, dotR, 0, Math.PI * 2);
  ctx.fill();

  // Tiny "IMI" label on billboard top-left
  ctx.fillStyle = "#E8F5EE";
  ctx.font = "bold 7px sans-serif";
  ctx.fillText("IMI · LIVE", -56, -129);

  // --- FLOOR 3 (Marketing Strategy & Analytics Office) ---
  for (let i = 0; i < 4; i++) {
    const wx = -64 + i * 27;
    ctx.fillStyle = lit ? (i === 1 ? p.windowStudio : p.windowLit) : p.windowDay;
    ctx.fillRect(wx, -86, 20, 17);
    // Subtle glowing monitor silhouette inside analytics office
    if (i === 1) {
      ctx.fillStyle = "rgba(18, 71, 52, 0.35)";
      ctx.fillRect(wx + 5, -75, 10, 5);
    }
    ctx.strokeStyle = p.bldgEmeraldDark;
    ctx.lineWidth = 0.9;
    ctx.strokeRect(wx, -86, 20, 17);
  }

  // --- FLOOR 2 (Content Production Studio — Animated Ring Light Flash!) ---
  const studioFlash = Math.pow(Math.max(0, Math.sin(t * 1.4)), 14);
  for (let i = 0; i < 4; i++) {
    const wx = -64 + i * 27;
    const isStudioBay = i === 2;
    ctx.fillStyle = isStudioBay
      ? lit
        ? "#FFF7E0"
        : "rgba(235, 248, 255, 0.92)"
      : lit
      ? p.windowLit
      : p.windowDay;
    ctx.fillRect(wx, -61, 20, 17);

    // Content studio ring-light silhouette & periodic soft camera flash!
    if (isStudioBay) {
      ctx.strokeStyle = lit ? "#FBBF24" : "#124734";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(wx + 10, -53, 4.2, 0, Math.PI * 2);
      ctx.stroke();

      if (studioFlash > 0.05) {
        const fg = ctx.createRadialGradient(wx + 10, -53, 1, wx + 10, -53, 18);
        fg.addColorStop(0, `rgba(255, 255, 255, ${(studioFlash * 0.85).toFixed(2)})`);
        fg.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(wx + 10, -53, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = p.bldgEmeraldDark;
    ctx.lineWidth = 0.9;
    ctx.strokeRect(wx, -61, 20, 17);
  }

  // --- GROUND FLOOR: OPTIK I SEE YOU BOUTIQUE STOREFRONT ---
  // Emerald architectural fascia band with eyeglasses logo emblem & brand name
  ctx.fillStyle = p.bldgEmerald;
  ctx.fillRect(-74, -39, 126, 13);
  ctx.fillStyle = p.accentGold;
  ctx.fillRect(-74, -27, 126, 1.5);

  // Minimal Eyeglasses emblem + "OPTIK I SEE YOU" signage
  ctx.strokeStyle = "#FFF8E7";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(-57, -32.5, 2.7, 0, Math.PI * 2);
  ctx.arc(-49, -32.5, 2.7, 0, Math.PI * 2);
  ctx.moveTo(-54.3, -32.5);
  ctx.lineTo(-51.7, -32.5);
  ctx.stroke();

  ctx.fillStyle = "#FFF9EC";
  ctx.font = "bold 7.2px sans-serif";
  ctx.fillText("OPTIK I SEE YOU", -42, -30);

  // Warm Boutique Glass Display Windows & Entrance
  ctx.fillStyle = lit ? "rgba(255, 224, 148, 0.90)" : "rgba(182, 214, 218, 0.72)";
  ctx.fillRect(-68, -24, 44, 24);
  ctx.fillRect(4, -24, 40, 24);
  // Center double glass doors
  ctx.fillStyle = lit ? "rgba(255, 238, 184, 0.92)" : "rgba(150, 190, 198, 0.80)";
  ctx.fillRect(-20, -24, 20, 24);
  ctx.strokeStyle = p.bldgEmeraldDark;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-68, -24, 44, 24);
  ctx.strokeRect(-20, -24, 20, 24);
  ctx.strokeRect(4, -24, 40, 24);

  // Eyewear showcase shelves inside storefront windows
  ctx.strokeStyle = "rgba(18, 71, 52, 0.35)";
  ctx.lineWidth = 0.9;
  for (const sy of [-16, -9]) {
    ctx.beginPath();
    ctx.moveTo(-64, sy);
    ctx.lineTo(-28, sy);
    ctx.moveTo(8, sy);
    ctx.lineTo(40, sy);
    ctx.stroke();
  }

  // Soft warm spill glow from boutique windows onto wet sidewalk/road
  if (lit) {
    const spill = ctx.createLinearGradient(-12, 0, -12, isRain ? 34 : 14);
    spill.addColorStop(0, "rgba(255, 216, 126, 0.34)");
    spill.addColorStop(1, "rgba(255, 216, 126, 0)");
    ctx.fillStyle = spill;
    ctx.fillRect(-70, 0, 118, isRain ? 34 : 14);
  }

  // --- RIGHT WING: Lunar Eyewear Boutique & Modern Office ---
  ctx.fillStyle = p.bldgSlate;
  ctx.fillRect(52, -78, 66, 78);
  ctx.fillStyle = "rgba(12, 24, 30, 0.22)";
  ctx.fillRect(110, -78, 8, 78);
  // Modern roof parapet
  ctx.fillStyle = "#1D2C34";
  ctx.fillRect(50, -81, 70, 4);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = 60 + col * 16;
      const wy = -70 + row * 16;
      const isLitWin = lit && ((row + col) % 2 === 0 || row === 2);
      ctx.fillStyle = isLitWin ? p.windowLit : p.windowDay;
      ctx.fillRect(wx, wy, 11, 10);
    }
  }
  // Lunar Boutique Ground Banner
  ctx.fillStyle = "#18242C";
  ctx.fillRect(52, -23, 66, 9);
  ctx.fillStyle = "#E8C67A";
  ctx.font = "bold 5.5px sans-serif";
  ctx.fillText("LUNAR EYEWEAR", 60, -16.5);
  ctx.fillStyle = lit ? "rgba(255, 224, 154, 0.80)" : "rgba(148, 184, 198, 0.65)";
  ctx.fillRect(58, -13, 52, 13);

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

  // Soft shadow on asphalt
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.beginPath();
  ctx.ellipse(0, 2, v.kind === "scooter" ? 9 : v.kind === "van" ? 21 : 17, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Headlight volumetric beam (front = +x) & taillight glow (rear = -x)
  if (lit) {
    const frontX = v.kind === "scooter" ? 7 : v.kind === "van" ? 19 : 16;
    const rearX = v.kind === "scooter" ? -7 : v.kind === "van" ? -19 : -16;

    const beam = ctx.createLinearGradient(frontX, -4, frontX + 44, -2);
    beam.addColorStop(0, "rgba(255, 246, 206, 0.45)");
    beam.addColorStop(1, "rgba(255, 246, 206, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(frontX, -6);
    ctx.lineTo(frontX + 44, -12);
    ctx.lineTo(frontX + 44, 3);
    ctx.lineTo(frontX, -2);
    ctx.closePath();
    ctx.fill();

    // Ruby taillight glow
    const tail = ctx.createRadialGradient(rearX, -5, 1, rearX, -5, 11);
    tail.addColorStop(0, "rgba(255, 72, 72, 0.85)");
    tail.addColorStop(1, "rgba(255, 72, 72, 0)");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.arc(rearX, -5, 11, 0, Math.PI * 2);
    ctx.fill();

    // Wet-road reflections under lights
    if (isRain) {
      ctx.fillStyle = "rgba(255, 80, 80, 0.25)";
      ctx.fillRect(rearX - 4, 2, 8, 9);
      ctx.fillStyle = "rgba(255, 242, 188, 0.22)";
      ctx.fillRect(frontX - 2, 2, 14, 7);
    }
  }

  if (v.kind === "scooter") {
    // Indonesian city scooter + rider silhouette
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-8, -7, 15, 5, 2);
    ctx.fill();
    ctx.fillStyle = "#1F2933";
    ctx.beginPath();
    ctx.arc(-5, -1, 2.7, 0, Math.PI * 2);
    ctx.arc(5, -1, 2.7, 0, Math.PI * 2);
    ctx.fill();
    // Rider torso & helmet
    ctx.fillStyle = v.accent;
    ctx.fillRect(-3.5, -13.5, 5, 7);
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.arc(-0.5, -15.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.kind === "van") {
    // Optik I See You Home-Service / Marketing Mobile Van!
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-20, -15, 38, 14, [3, 6, 2, 2]);
    ctx.fill();
    // Signature stripe
    ctx.fillStyle = v.accent;
    ctx.fillRect(-20, -7, 38, 2.2);
    // Windshield
    ctx.fillStyle = "rgba(186, 224, 236, 0.8)";
    ctx.beginPath();
    ctx.moveTo(9, -13.5);
    ctx.lineTo(15.5, -13.5);
    ctx.lineTo(17.5, -8.5);
    ctx.lineTo(9, -8.5);
    ctx.closePath();
    ctx.fill();
    // Wheels
    ctx.fillStyle = "#182026";
    ctx.beginPath();
    ctx.arc(-11, -0.5, 3.6, 0, Math.PI * 2);
    ctx.arc(11, -0.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(-11, -0.5, 1.5, 0, Math.PI * 2);
    ctx.arc(11, -0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Modern sedan / SUV
    const h = v.kind === "suv" ? 13 : 11;
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 7, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-6, -h - 2);
    ctx.lineTo(6, -h - 2);
    ctx.lineTo(11, -8);
    ctx.closePath();
    ctx.fill();
    // Cabin glass
    ctx.fillStyle = "rgba(190, 226, 238, 0.78)";
    ctx.beginPath();
    ctx.moveTo(-8, -8.5);
    ctx.lineTo(-5, -h - 0.5);
    ctx.lineTo(5, -h - 0.5);
    ctx.lineTo(8.5, -8.5);
    ctx.closePath();
    ctx.fill();
    // Wheels
    ctx.fillStyle = "#182026";
    ctx.beginPath();
    ctx.arc(-9.5, -0.5, 3.2, 0, Math.PI * 2);
    ctx.arc(9.5, -0.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(-9.5, -0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(9.5, -0.5, 1.3, 0, Math.PI * 2);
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
  const stride = Math.sin(t * 7.5 + ped.phase) * 2.5;
  ctx.save();
  ctx.translate(ped.x, sidewalkY);
  ctx.scale(ped.dir * scale, scale);

  // Legs walking
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(stride, 0);
  ctx.moveTo(0, -6);
  ctx.lineTo(-stride, 0);
  ctx.stroke();

  // Torso
  ctx.fillStyle = ped.shirt;
  ctx.beginPath();
  ctx.roundRect(-2.4, -12.5, 4.8, 7, 1.6);
  ctx.fill();

  // Head
  ctx.fillStyle = "#F1C9A5";
  ctx.beginPath();
  ctx.arc(0, -14.8, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Optional boutique shopping bag
  if (ped.hasBag && !isRain) {
    ctx.fillStyle = "#124734";
    ctx.fillRect(2.2, -7.5, 3.4, 4.2);
  }

  // Charming Umbrella automatically opens when raining!
  if (isRain) {
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1.5, -10);
    ctx.lineTo(1.5, -20);
    ctx.stroke();

    ctx.fillStyle = ped.umbrella;
    ctx.beginPath();
    ctx.arc(1.5, -19.5, 7.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawCameraDrone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
) {
  const hoverY = Math.sin(t * 3.2) * 3.5;
  ctx.save();
  ctx.translate(x, y + hoverY);
  ctx.scale(scale, scale);

  // Drone arms & body
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.roundRect(-5, -2.5, 10, 4.5, 2);
  ctx.fill();

  // Spinning rotor blurs
  ctx.strokeStyle = "rgba(180, 210, 220, 0.72)";
  ctx.lineWidth = 1.2;
  const rW = 4.5 + Math.sin(t * 45) * 1.4;
  ctx.beginPath();
  ctx.moveTo(-11 - rW, -2.5);
  ctx.lineTo(-11 + rW, -2.5);
  ctx.moveTo(11 - rW, -2.5);
  ctx.lineTo(11 + rW, -2.5);
  ctx.stroke();

  // Blinking emerald/red recording LED
  const blink = Math.sin(t * 6) > 0;
  ctx.fillStyle = blink ? "#10B981" : "#EF4444";
  ctx.beginPath();
  ctx.arc(0, 2.2, 1.5, 0, Math.PI * 2);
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

    let rafId = 0;
    let width = 1200;
    let height = 228;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(320, parent.clientWidth);
      height = Math.max(200, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Distant city towers silhouette
    const towers: SkylineTower[] = [
      { xFrac: 0.25, w: 32, h: 68, hasAntenna: false, cols: 3, rows: 6, windows: [] },
      { xFrac: 0.29, w: 40, h: 92, hasAntenna: true, cols: 4, rows: 8, windows: [] },
      { xFrac: 0.34, w: 28, h: 58, hasAntenna: false, cols: 3, rows: 5, windows: [] },
      { xFrac: 0.39, w: 36, h: 78, hasAntenna: false, cols: 3, rows: 7, windows: [] },
      { xFrac: 0.65, w: 34, h: 82, hasAntenna: true, cols: 3, rows: 7, windows: [] },
      { xFrac: 0.70, w: 44, h: 102, hasAntenna: true, cols: 4, rows: 9, windows: [] },
      { xFrac: 0.76, w: 32, h: 72, hasAntenna: false, cols: 3, rows: 6, windows: [] },
      { xFrac: 0.81, w: 38, h: 88, hasAntenna: false, cols: 4, rows: 8, windows: [] },
    ].map((tw, idx) => ({
      ...tw,
      windows: Array.from({ length: tw.cols * tw.rows }, (_, i) => ((i * 7 + idx * 3) % 5) < 2),
    }));

    // Live 2-lane avenue vehicles
    const vehicles: Vehicle[] = [
      { x: 340, lane: 1, kind: "van", speed: 46, color: "#124734", accent: "#E8BC74" },
      { x: 760, lane: 1, kind: "sedan", speed: 62, color: "#E6E2D8", accent: "#124734" },
      { x: 1050, lane: 1, kind: "scooter", speed: 74, color: "#D15B34", accent: "#1E293B" },
      { x: 220, lane: 0, kind: "suv", speed: 52, color: "#334B54", accent: "#CBD5E1" },
      { x: 640, lane: 0, kind: "scooter", speed: 68, color: "#F59E0B", accent: "#0F3D2D" },
      { x: 960, lane: 0, kind: "sedan", speed: 58, color: "#C8A464", accent: "#1F2937" },
    ];

    // Strolling pedestrians (auto-open umbrellas when raining!)
    const pedestrians: Pedestrian[] = [
      { x: 420, dir: 1, speed: 14, shirt: "#124734", umbrella: "#C85A32", phase: 0.2, hasBag: true },
      { x: 560, dir: -1, speed: 12, shirt: "#D97706", umbrella: "#124734", phase: 1.8, hasBag: true },
      { x: 690, dir: 1, speed: 16, shirt: "#3B82F6", umbrella: "#E5AA4E", phase: 3.1, hasBag: false },
      { x: 830, dir: -1, speed: 13, shirt: "#E11D48", umbrella: "#0F766E", phase: 4.5, hasBag: true },
    ];

    const clouds: Cloud[] = [
      { x: 0.16, y: 0.22, scale: 0.85, speed: 0.006, alpha: 0.65 },
      { x: 0.44, y: 0.15, scale: 1.25, speed: 0.0045, alpha: 0.78 },
      { x: 0.72, y: 0.24, scale: 0.95, speed: 0.0085, alpha: 0.62 },
      { x: 0.92, y: 0.17, scale: 1.1, speed: 0.006, alpha: 0.68 },
    ];

    const birds: Bird[] = Array.from({ length: 6 }, (_, i) => ({
      x: 0.36 + i * 0.055,
      y: 0.14 + (i % 3) * 0.055,
      scale: 0.65 + (i % 2) * 0.25,
      speed: 0.022 + (i % 3) * 0.005,
      phase: i * 1.1,
    }));

    const stars: Star[] = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.48,
      r: 0.65 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.2,
    }));

    const rainDrops: RainDrop[] = Array.from({ length: 145 }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * 1450,
        y: Math.random() * 260,
        len: 10 + layer * 7 + Math.random() * 6,
        speed: 320 + layer * 170 + Math.random() * 70,
        layer,
      };
    });
    const splashes: Splash[] = [];

    let shootingStar = { active: false, x: 0.3, y: 0.08, vx: 0.38, vy: 0.14, life: 0, cooldown: 5 };
    let droneX = 0.62;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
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

      const sidewalkY = height * 0.77;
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
        const haze = ctx.createLinearGradient(0, 0, 0, height * 0.5);
        haze.addColorStop(0, isNight ? "rgba(5, 11, 18, 0.72)" : "rgba(48, 68, 84, 0.48)");
        haze.addColorStop(1, "rgba(48, 68, 84, 0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, width, height * 0.5);
      }

      // 2. Night stars & shooting stars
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
          tail.addColorStop(0, "rgba(255, 252, 235, 0.92)");
          tail.addColorStop(1, "rgba(255, 252, 235, 0)");
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 65, sy - 24);
          ctx.stroke();
          if (shootingStar.life <= 0) shootingStar.active = false;
        }
      }

      // 3. Celestial Sun / Crescent Moon
      const celestialX = (isMobile ? width * 0.74 : width * 0.45) - px * 8;
      const celestialY =
        (curPhase === "morning"
          ? height * 0.28
          : curPhase === "day"
          ? height * 0.20
          : curPhase === "evening"
          ? height * 0.38
          : height * 0.21) - py * 5;

      if (!rain || isNight) {
        const pulse = 1 + Math.sin(elapsed * 0.9) * 0.06;
        const glowR = (isNight ? 48 : 70) * pulse;
        const glow = ctx.createRadialGradient(celestialX, celestialY, 6, celestialX, celestialY, glowR);
        glow.addColorStop(0, p.sunGlow);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.globalAlpha = rain ? 0.28 : 1;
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
            const ray = ctx.createLinearGradient(0, 0, 0, 140);
            ray.addColorStop(0, "rgba(255, 246, 206, 0.16)");
            ray.addColorStop(1, "rgba(255, 246, 206, 0)");
            ctx.fillStyle = ray;
            ctx.beginPath();
            ctx.moveTo(-7, 0);
            ctx.lineTo(7, 0);
            ctx.lineTo(24, 140);
            ctx.lineTo(-24, 140);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        if (isNight) {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rain ? p.rainSkyStops[0] : p.skyStops[1];
          ctx.beginPath();
          ctx.arc(celestialX + 7, celestialY - 4, 14.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 20, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Drifting Clouds
      const cTop = rain ? p.rainCloudTop : p.cloudTop;
      const cBot = rain ? p.rainCloudBottom : p.cloudBottom;
      for (const c of clouds) {
        c.x += c.speed * windFactor * (rain ? 1.5 : 1) * dt;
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

      // 5. Iconic Misty Gunung Slamet Backdrop (signature Purwokerto/Barlingmascakeb horizon!)
      const mShift = -px * 12;
      ctx.fillStyle = p.mountainFill;
      ctx.beginPath();
      ctx.moveTo(width * 0.18 + mShift, sidewalkY);
      ctx.quadraticCurveTo(width * 0.34 + mShift, height * 0.36, width * 0.44 + mShift, height * 0.19);
      ctx.lineTo(width * 0.47 + mShift, height * 0.20);
      ctx.quadraticCurveTo(width * 0.58 + mShift, height * 0.38, width * 0.74 + mShift, sidewalkY);
      ctx.closePath();
      ctx.fill();

      // 6. Distant City Office Towers Skyline + Blinking Red Aviation Beacons
      const skyShift = -px * 18;
      for (const tw of towers) {
        const tx = tw.xFrac * width + skyShift;
        const twW = tw.w * (isMobile ? 0.75 : 1);
        const twH = tw.h * (isMobile ? 0.78 : 1);
        ctx.fillStyle = p.skylineFar;
        ctx.fillRect(tx, sidewalkY - twH, twW, twH);

        if (tw.hasAntenna) {
          ctx.strokeStyle = p.skylineMid;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(tx + twW / 2, sidewalkY - twH);
          ctx.lineTo(tx + twW / 2, sidewalkY - twH - 14);
          ctx.stroke();

          if (isCityLit && Math.sin(elapsed * 3.5 + tw.xFrac * 10) > 0) {
            ctx.fillStyle = "#EF4444";
            ctx.beginPath();
            ctx.arc(tx + twW / 2, sidewalkY - twH - 14, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Tiny glowing office windows in skyline towers
        if (isCityLit) {
          ctx.fillStyle = "rgba(255, 222, 138, 0.45)";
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

      // 7. Urban Birds & Filming Camera Drone!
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
          ctx.lineWidth = 1.6 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - wing, by - flap);
          ctx.quadraticCurveTo(bx - wing * 0.45, by - Math.abs(flap) * 0.55 - 2.4, bx, by);
          ctx.quadraticCurveTo(bx + wing * 0.45, by - Math.abs(flap) * 0.55 - 2.4, bx + wing, by - flap);
          ctx.stroke();
        }
      }

      // Camera drone gently filming B-roll near the Marketing HQ (when not stormy!)
      if (!rain) {
        droneX = 0.58 + Math.sin(elapsed * 0.35) * 0.08;
        drawCameraDrone(ctx, droneX * width - px * 24, height * 0.26, elapsed, isMobile ? 0.72 : 0.92);
      }

      // 8. HERO CENTERPIECE: Optik I See You Flagship Store, Creative Studio & Lunar Boutique
      const hqScale = isMobile ? 0.68 : 0.96;
      const hqCenterX = (isMobile ? width * 0.54 : width * 0.57) - px * 26;
      drawFlagshipHQ(ctx, hqCenterX, sidewalkY, hqScale, p, isCityLit, rain, elapsed);

      // 9. Boulevard Shade Trees flanking the Flagship HQ (swaying in real wind!)
      const treePositions = [0.355, 0.425, 0.705, 0.755];
      for (let i = 0; i < treePositions.length; i++) {
        const tx = width * treePositions[i] - px * 28;
        const sway = Math.sin(elapsed * 1.8 * windFactor + i * 1.4) * 2.8 * windFactor;
        drawBoulevardTree(ctx, tx, sidewalkY, isMobile ? 0.65 : 0.92, sway, p.treeBack, p.treeFront);
      }

      // 10. Pedestrian Sidewalk
      ctx.fillStyle = p.sidewalkTop;
      ctx.fillRect(0, sidewalkY, width, 6);
      ctx.fillStyle = p.sidewalkEdge;
      ctx.fillRect(0, sidewalkY + 5, width, 2.5);

      // 11. Strolling Pedestrians (auto-open umbrellas when raining!)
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

      // Subtle glossy wet-road sheen during rain
      if (rain) {
        const wetSheen = ctx.createLinearGradient(0, roadY, 0, height);
        wetSheen.addColorStop(0, "rgba(180, 212, 224, 0.12)");
        wetSheen.addColorStop(1, "rgba(120, 160, 178, 0.04)");
        ctx.fillStyle = wetSheen;
        ctx.fillRect(0, roadY, width, height - roadY);
      }

      // Dashed center lane line
      const midLaneY = roadY + (height - roadY) * 0.48;
      ctx.strokeStyle = p.laneLine;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([16, 18]);
      ctx.beginPath();
      ctx.moveTo(0, midLaneY);
      ctx.lineTo(width, midLaneY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Zebra crossing near the flagship entrance!
      const zebraX = hqCenterX - 18 * hqScale;
      ctx.fillStyle = isNight ? "rgba(220, 232, 235, 0.25)" : "rgba(248, 246, 238, 0.48)";
      for (let z = 0; z < 4; z++) {
        ctx.fillRect(zebraX - 14, roadY + 5 + z * 9, 28, 4.5);
      }

      // 13. Street Lamps along the boulevard (cast light pools & wet-road reflections!)
      const lampPositions = [0.39, 0.51, 0.65, 0.78];
      for (const lx of lampPositions) {
        drawStreetLamp(ctx, width * lx - px * 30, sidewalkY + 2, isCityLit, rain, isMobile ? 0.76 : 0.94);
      }

      // 14. Live 2-Lane City Traffic (Sedans, SUVs, Scooters & Optik I See You Mobile Van!)
      const farLaneY = roadY + (height - roadY) * 0.34;
      const nearLaneY = roadY + (height - roadY) * 0.78;
      const vScale = isMobile ? 0.76 : 0.95;

      // Update & draw far lane first (depth order), then near lane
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

      // 15. Rain splashes on asphalt & multi-depth wind-slanted rain streaks
      if (rain) {
        if (Math.random() < dt * 16) {
          splashes.push({
            x: width * (0.22 + Math.random() * 0.74),
            y: roadY + 3 + Math.random() * Math.max(10, height - roadY - 6),
            r: 1.5,
            maxR: 9 + Math.random() * 8,
            alpha: 0.6,
          });
        }
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.r += dt * 18;
          sp.alpha = Math.max(0, 0.6 * (1 - sp.r / sp.maxR));
          ctx.strokeStyle = `rgba(232, 246, 255, ${sp.alpha.toFixed(2)})`;
          ctx.lineWidth = 1;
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
          const alpha = d.layer === 0 ? 0.16 : d.layer === 1 ? 0.34 : 0.62;
          ctx.strokeStyle = `rgba(234, 246, 254, ${alpha})`;
          ctx.lineWidth = d.layer === 2 ? 1.55 : d.layer === 1 ? 1.15 : 0.85;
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
          ctx.fillStyle = "rgba(240, 248, 255, 0.28)";
          ctx.fillRect(0, 0, width, height);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute inset-0" style={{ background: PALETTES[phase].scrim }} />
    </div>
  );
};

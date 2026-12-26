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

interface Palette {
  skyStops: [string, string, string];
  rainSkyStops: [string, string, string];
  sunColor: string;
  sunGlow: string;
  cloudTop: string;
  cloudBottom: string;
  rainCloudTop: string;
  rainCloudBottom: string;
  mountainFar: string;
  mountainMid: string;
  mountainNear: string;
  mistColor: string;
  forestBack: string;
  forestFront: string;
  cabinWall: string;
  cabinRoof: string;
  windowGlow: string;
  pierColor: string;
  waterTop: string;
  waterMid: string;
  waterBottom: string;
  shimmerColor: string;
  birdColor: string;
  hullColor: string;
  sailMain: string;
  sailJib: string;
  flagColor: string;
  scrim: string;
  isDark: boolean;
}

const PALETTES: Record<TimePhase, Palette> = {
  morning: {
    skyStops: ["#D6ECF7", "#EAF4F0", "#FDF1D6"],
    rainSkyStops: ["#9FB6C3", "#C2D2D8", "#DCE5E6"],
    sunColor: "#FFE494",
    sunGlow: "rgba(255, 226, 134, 0.52)",
    cloudTop: "rgba(255, 255, 255, 0.94)",
    cloudBottom: "rgba(202, 224, 234, 0.58)",
    rainCloudTop: "rgba(122, 146, 164, 0.72)",
    rainCloudBottom: "rgba(78, 102, 122, 0.48)",
    mountainFar: "rgba(130, 162, 172, 0.50)",
    mountainMid: "rgba(88, 128, 130, 0.66)",
    mountainNear: "rgba(62, 104, 98, 0.78)",
    mistColor: "rgba(244, 249, 246, 0.56)",
    forestBack: "rgba(50, 92, 86, 0.78)",
    forestFront: "rgba(28, 68, 60, 0.94)",
    cabinWall: "#E9DFC9",
    cabinRoof: "#4A3628",
    windowGlow: "#FFD275",
    pierColor: "#3A2C22",
    waterTop: "#7AA8AE",
    waterMid: "#477E85",
    waterBottom: "#22535A",
    shimmerColor: "rgba(255, 252, 232, 0.42)",
    birdColor: "#1D4439",
    hullColor: "#184237",
    sailMain: "#FFFDF8",
    sailJib: "#F6CA7D",
    flagColor: "#D25C36",
    scrim: "linear-gradient(90deg, rgba(244, 249, 245, 0.92) 0%, rgba(235, 244, 240, 0.62) 31%, rgba(235, 244, 240, 0) 56%)",
    isDark: false,
  },
  day: {
    skyStops: ["#7EC2E6", "#C3E4F4", "#EDF7F2"],
    rainSkyStops: ["#7E96A8", "#ABC0CB", "#D6E1E4"],
    sunColor: "#FFE26A",
    sunGlow: "rgba(255, 226, 106, 0.50)",
    cloudTop: "rgba(255, 255, 255, 0.96)",
    cloudBottom: "rgba(188, 218, 236, 0.54)",
    rainCloudTop: "rgba(96, 120, 138, 0.76)",
    rainCloudBottom: "rgba(62, 84, 102, 0.52)",
    mountainFar: "rgba(110, 148, 164, 0.50)",
    mountainMid: "rgba(70, 112, 118, 0.68)",
    mountainNear: "rgba(48, 92, 88, 0.80)",
    mistColor: "rgba(232, 244, 246, 0.46)",
    forestBack: "rgba(40, 82, 76, 0.80)",
    forestFront: "rgba(22, 60, 54, 0.95)",
    cabinWall: "#EFE6D4",
    cabinRoof: "#543B2B",
    windowGlow: "#FFCE68",
    pierColor: "#3D2E23",
    waterTop: "#6396A4",
    waterMid: "#396F7E",
    waterBottom: "#1C4957",
    shimmerColor: "rgba(255, 255, 255, 0.44)",
    birdColor: "#153830",
    hullColor: "#153E34",
    sailMain: "#FFFFFF",
    sailJib: "#F4C272",
    flagColor: "#D45A32",
    scrim: "linear-gradient(90deg, rgba(238, 246, 242, 0.92) 0%, rgba(226, 239, 236, 0.58) 31%, rgba(226, 239, 236, 0) 56%)",
    isDark: false,
  },
  evening: {
    skyStops: ["#5C6A9C", "#DC947A", "#FCE0AA"],
    rainSkyStops: ["#576176", "#8B93A2", "#C4C5CC"],
    sunColor: "#FFB454",
    sunGlow: "rgba(255, 160, 86, 0.58)",
    cloudTop: "rgba(255, 234, 212, 0.90)",
    cloudBottom: "rgba(186, 128, 120, 0.52)",
    rainCloudTop: "rgba(86, 94, 114, 0.76)",
    rainCloudBottom: "rgba(52, 58, 76, 0.54)",
    mountainFar: "rgba(134, 110, 124, 0.56)",
    mountainMid: "rgba(84, 78, 94, 0.72)",
    mountainNear: "rgba(58, 62, 72, 0.84)",
    mistColor: "rgba(252, 218, 192, 0.38)",
    forestBack: "rgba(50, 58, 64, 0.82)",
    forestFront: "rgba(28, 38, 42, 0.96)",
    cabinWall: "#D6BFA4",
    cabinRoof: "#3B2820",
    windowGlow: "#FFC25C",
    pierColor: "#2C2019",
    waterTop: "#94808A",
    waterMid: "#505A68",
    waterBottom: "#213642",
    shimmerColor: "rgba(255, 218, 160, 0.44)",
    birdColor: "#251F30",
    hullColor: "#261E18",
    sailMain: "#FFEFD4",
    sailJib: "#F2A256",
    flagColor: "#C84B2E",
    scrim: "linear-gradient(90deg, rgba(248, 240, 230, 0.92) 0%, rgba(242, 224, 206, 0.58) 31%, rgba(242, 224, 206, 0) 56%)",
    isDark: false,
  },
  night: {
    skyStops: ["#081320", "#102733", "#163D3B"],
    rainSkyStops: ["#071019", "#10202A", "#1A2F36"],
    sunColor: "#F8F3D8",
    sunGlow: "rgba(248, 243, 216, 0.34)",
    cloudTop: "rgba(122, 154, 176, 0.30)",
    cloudBottom: "rgba(30, 48, 64, 0.34)",
    rainCloudTop: "rgba(52, 68, 84, 0.62)",
    rainCloudBottom: "rgba(18, 28, 40, 0.48)",
    mountainFar: "rgba(32, 60, 72, 0.72)",
    mountainMid: "rgba(20, 44, 50, 0.84)",
    mountainNear: "rgba(14, 34, 36, 0.92)",
    mistColor: "rgba(104, 148, 154, 0.18)",
    forestBack: "rgba(13, 34, 35, 0.88)",
    forestFront: "rgba(7, 20, 22, 0.98)",
    cabinWall: "#233638",
    cabinRoof: "#121C20",
    windowGlow: "#FFD269",
    pierColor: "#141D1F",
    waterTop: "#1A404A",
    waterMid: "#112D37",
    waterBottom: "#081720",
    shimmerColor: "rgba(220, 238, 244, 0.28)",
    birdColor: "rgba(218, 234, 232, 0.56)",
    hullColor: "#122420",
    sailMain: "#D9E6EA",
    sailJib: "#C9A66B",
    flagColor: "#D16944",
    scrim: "linear-gradient(90deg, rgba(7, 20, 24, 0.86) 0%, rgba(10, 25, 28, 0.48) 34%, rgba(10, 25, 28, 0) 60%)",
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

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  isFish?: boolean;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
  depth: number; // 0 behind far mountain, 1 foreground sky
}

interface Bird {
  x: number;
  y: number;
  scale: number;
  speed: number;
  phase: number;
  flapRate: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  kind: "mote" | "leaf";
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vx: number;
  vy: number;
}

interface TreeDef {
  xFrac: number;
  h: number;
  w: number;
  tiers: number;
  phase: number;
  layer: 0 | 1;
}

function drawVolumetricCloud(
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

  const grad = ctx.createLinearGradient(0, -32, 0, 16);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(-72, 14);
  ctx.bezierCurveTo(-82, 4, -72, -12, -52, -10);
  ctx.bezierCurveTo(-44, -28, -22, -34, -4, -20);
  ctx.bezierCurveTo(10, -38, 40, -32, 48, -12);
  ctx.bezierCurveTo(68, -14, 80, 0, 70, 14);
  ctx.closePath();
  ctx.fill();

  // Soft bright inner highlight puff
  ctx.globalAlpha = alpha * 0.35;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(6, -16, 24, 9, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLayeredPine(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  h: number,
  w: number,
  tiers: number,
  sway: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let i = 0; i < tiers; i++) {
    const frac = i / tiers;
    const nextFrac = (i + 1) / tiers;
    const yBottom = baseY - frac * h * 0.72;
    const yTop = baseY - nextFrac * h - h * 0.14;
    const halfW = w * (1 - frac * 0.62);
    const tipSway = sway * nextFrac * nextFrac;

    ctx.beginPath();
    ctx.moveTo(x + tipSway, yTop);
    ctx.quadraticCurveTo(x + halfW * 0.55 + tipSway * 0.4, (yTop + yBottom) * 0.56, x + halfW, yBottom);
    ctx.quadraticCurveTo(x, yBottom + 2.5, x - halfW, yBottom);
    ctx.quadraticCurveTo(x - halfW * 0.55 + tipSway * 0.4, (yTop + yBottom) * 0.56, x + tipSway, yTop);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLakesideCabinAndPier(
  ctx: CanvasRenderingContext2D,
  x: number,
  horizonY: number,
  p: Palette,
  lit: boolean,
  t: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, horizonY);
  ctx.scale(scale, scale);

  // Wooden dock/pier extending right into the lake
  ctx.fillStyle = p.pierColor;
  ctx.fillRect(14, 1, 46, 3.2);
  // Pier pilings
  for (const px of [18, 30, 42, 54]) {
    ctx.fillRect(px, 3, 2.2, 8);
  }
  // Tiny pier post lantern
  ctx.fillRect(55, -7, 1.8, 9);
  if (lit) {
    const lg = ctx.createRadialGradient(56, -8, 1, 56, -8, 14);
    lg.addColorStop(0, "rgba(255, 224, 128, 0.92)");
    lg.addColorStop(0.45, "rgba(255, 188, 72, 0.34)");
    lg.addColorStop(1, "rgba(255, 188, 72, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(56, -8, 14, 0, Math.PI * 2);
    ctx.fill();

    // Lantern reflection shimmer in lake
    ctx.fillStyle = "rgba(255, 212, 108, 0.35)";
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(53 - i + Math.sin(t * 3 + i) * 1.5, 11 + i * 3.5, 6 + i * 1.4, 1.5);
    }
  }
  ctx.fillStyle = lit ? "#FFF2B2" : "#D5C5A3";
  ctx.beginPath();
  ctx.arc(56, -8, 2, 0, Math.PI * 2);
  ctx.fill();

  // Cozy A-frame / cottage body
  ctx.fillStyle = p.cabinWall;
  ctx.fillRect(-16, -15, 26, 16);

  // Chimney
  ctx.fillStyle = p.cabinRoof;
  ctx.fillRect(2, -26, 4.5, 10);

  // Pitched roof with subtle overhang
  ctx.fillStyle = p.cabinRoof;
  ctx.beginPath();
  ctx.moveTo(-21, -13);
  ctx.lineTo(-3, -27);
  ctx.lineTo(15, -13);
  ctx.closePath();
  ctx.fill();

  // Warm cozy glowing windows
  const winGlowAlpha = lit ? 0.95 : 0.45;
  if (lit) {
    const wg = ctx.createRadialGradient(-3, -7, 2, -3, -7, 20);
    wg.addColorStop(0, "rgba(255, 210, 104, 0.55)");
    wg.addColorStop(1, "rgba(255, 210, 104, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(-3, -7, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.windowGlow;
  ctx.globalAlpha = winGlowAlpha;
  ctx.fillRect(-11, -11, 5.5, 5.5);
  ctx.fillRect(-1, -11, 5.5, 5.5);
  ctx.globalAlpha = 1;

  // Window crossbars
  ctx.strokeStyle = p.cabinRoof;
  ctx.lineWidth = 0.7;
  ctx.strokeRect(-11, -11, 5.5, 5.5);
  ctx.strokeRect(-1, -11, 5.5, 5.5);

  ctx.restore();
}

function drawLighthouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  horizonY: number,
  p: Palette,
  lit: boolean,
  t: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, horizonY);
  ctx.scale(scale, scale);

  // Rocky headland base
  ctx.fillStyle = p.forestFront;
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.quadraticCurveTo(-8, -8, 16, -5);
  ctx.quadraticCurveTo(28, 0, 34, 4);
  ctx.closePath();
  ctx.fill();

  // Lighthouse tower
  ctx.fillStyle = p.isDark ? "#9EB2BA" : "#F7F3EA";
  ctx.beginPath();
  ctx.moveTo(-5, -4);
  ctx.lineTo(-3.2, -30);
  ctx.lineTo(3.2, -30);
  ctx.lineTo(5, -4);
  ctx.closePath();
  ctx.fill();

  // Classic emerald-red stripe
  ctx.fillStyle = p.flagColor;
  ctx.beginPath();
  ctx.moveTo(-4.1, -16);
  ctx.lineTo(-3.7, -22);
  ctx.lineTo(3.7, -22);
  ctx.lineTo(4.1, -16);
  ctx.closePath();
  ctx.fill();

  // Lantern dome
  ctx.fillStyle = p.cabinRoof;
  ctx.fillRect(-4.5, -31.5, 9, 2);
  ctx.beginPath();
  ctx.arc(0, -35.5, 3.6, Math.PI, 0);
  ctx.fill();

  // Sweeping lighthouse light beam during night / rain / evening!
  if (lit) {
    const sweep = Math.sin(t * 0.85);
    const beamLen = 95 + Math.abs(sweep) * 45;
    const beamDir = sweep >= 0 ? -1 : 1;
    const beamAlpha = 0.14 + 0.16 * (1 - Math.abs(sweep) * 0.5);

    ctx.save();
    ctx.translate(0, -33.5);
    const bGrad = ctx.createLinearGradient(0, 0, beamDir * beamLen, -14);
    bGrad.addColorStop(0, `rgba(255, 236, 164, ${(beamAlpha * 1.9).toFixed(2)})`);
    bGrad.addColorStop(1, "rgba(255, 236, 164, 0)");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(0, -1.5);
    ctx.lineTo(beamDir * beamLen, -24);
    ctx.lineTo(beamDir * beamLen, 8);
    ctx.lineTo(0, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Lantern core
  ctx.fillStyle = lit ? "#FFF4B8" : "#CBD5DC";
  ctx.fillRect(-2.6, -35.2, 5.2, 3.6);

  ctx.restore();
}

function drawHotAirBalloon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  isEvening: boolean
) {
  const bob = Math.sin(t * 0.9) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Basket strings
  ctx.strokeStyle = "rgba(60, 48, 40, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-2.5, 17);
  ctx.moveTo(4, 10);
  ctx.lineTo(2.5, 17);
  ctx.stroke();

  // Basket
  ctx.fillStyle = "#6E4A30";
  ctx.fillRect(-3.5, 17, 7, 4.5);

  // Balloon envelope
  const bGrad = ctx.createRadialGradient(-4, -8, 2, 0, -4, 18);
  bGrad.addColorStop(0, isEvening ? "#FFE3B8" : "#FFF8EC");
  bGrad.addColorStop(0.6, "#D86A43");
  bGrad.addColorStop(1, "#184C3C");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.bezierCurveTo(-16, 2, -16, -18, 0, -19);
  ctx.bezierCurveTo(16, -18, 16, 2, 4, 10);
  ctx.closePath();
  ctx.fill();

  // Vertical cream stripe
  ctx.fillStyle = "rgba(255, 248, 232, 0.65)";
  ctx.beginPath();
  ctx.ellipse(0, -4, 4.2, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSailboat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  p: Palette,
  lit: boolean
) {
  const bob = Math.sin(t * 1.55) * 2.2;
  const tilt = Math.sin(t * 1.15) * 0.036;
  const flutter = Math.sin(t * 5.2) * 3.8;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Wavy horizontal segmented reflection in the lake
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.translate(0, 27);
  ctx.scale(1, -0.52);
  ctx.fillStyle = p.sailMain;
  ctx.beginPath();
  ctx.moveTo(2, -38);
  ctx.quadraticCurveTo(20, -15, 26, 4);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.sailJib;
  ctx.beginPath();
  ctx.moveTo(-2, -28);
  ctx.quadraticCurveTo(-15, -10, -21, 4);
  ctx.lineTo(-2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Horizontal shimmering reflection ripple lines directly below boat
  ctx.strokeStyle = "rgba(255,255,255,0.48)";
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-28 + Math.sin(t * 2.2) * 2, 18);
  ctx.lineTo(30 + Math.cos(t * 2.1) * 2, 18);
  ctx.moveTo(-18 + Math.cos(t * 2.6) * 2, 22.5);
  ctx.lineTo(20 + Math.sin(t * 2.4) * 2, 22.5);
  ctx.moveTo(-9, 27);
  ctx.lineTo(12, 27);
  ctx.stroke();

  // Gentle trailing water wake
  ctx.strokeStyle = lit ? "rgba(220,242,248,0.28)" : "rgba(255,255,255,0.42)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(29, 15.5);
  ctx.lineTo(62 + Math.sin(t * 2.4) * 6, 16.5);
  ctx.stroke();

  ctx.rotate(tilt);

  // Mast
  ctx.strokeStyle = p.hullColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(0, -42);
  ctx.stroke();

  // Fluttering pennant flag
  ctx.fillStyle = p.flagColor;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(7, -41 + flutter * 0.4, 15, -38 + flutter * 0.7);
  ctx.lineTo(0, -34);
  ctx.closePath();
  ctx.fill();

  // Main billowing cream sail
  ctx.fillStyle = p.sailMain;
  ctx.beginPath();
  ctx.moveTo(2, -39);
  ctx.quadraticCurveTo(23 + Math.sin(t * 2.2) * 2.4, -17, 27, 3);
  ctx.lineTo(2, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(18,71,52,0.12)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Front golden-amber jib sail
  ctx.fillStyle = p.sailJib;
  ctx.beginPath();
  ctx.moveTo(-2, -30);
  ctx.quadraticCurveTo(-18 + Math.sin(t * 2.4) * 1.8, -12, -22, 3);
  ctx.lineTo(-2, 3);
  ctx.closePath();
  ctx.fill();

  // Hull
  ctx.fillStyle = p.hullColor;
  ctx.beginPath();
  ctx.moveTo(-30, 5);
  ctx.lineTo(32, 5);
  ctx.quadraticCurveTo(25, 15, 20, 16.5);
  ctx.lineTo(-21, 16.5);
  ctx.quadraticCurveTo(-27, 13.5, -30, 5);
  ctx.closePath();
  ctx.fill();

  // Hull gold stripe
  ctx.strokeStyle = "#E8BC74";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-25, 9.5);
  ctx.lineTo(27, 9.5);
  ctx.stroke();

  // Cabin lantern (lights up automatically at night, dusk, or rain!)
  if (lit) {
    const glow = ctx.createRadialGradient(12, 3, 1, 12, 3, 18);
    glow.addColorStop(0, "rgba(255, 224, 130, 0.95)");
    glow.addColorStop(0.4, "rgba(255, 186, 70, 0.40)");
    glow.addColorStop(1, "rgba(255, 186, 70, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(12, 3, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFF2B2";
    ctx.beginPath();
    ctx.arc(12, 3, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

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
      height = Math.max(195, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      pointerRef.current.tx = Math.max(-0.5, Math.min(0.5, nx));
      pointerRef.current.ty = Math.max(-0.5, Math.min(0.5, ny));
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Generate organic pine forest along the misty shore
    const trees: TreeDef[] = [];
    for (let i = 0; i < 64; i++) {
      const xFrac = 0.16 + (i / 64) * 0.86 + (Math.sin(i * 7.3) * 0.008);
      // Leave small natural clearing around the lakeside cabin (~0.45) and lighthouse (~0.71)
      if (Math.abs(xFrac - 0.455) < 0.025 || Math.abs(xFrac - 0.715) < 0.02) continue;
      const layer: 0 | 1 = i % 2 === 0 ? 0 : 1;
      const noise = Math.abs(Math.sin(i * 2.17) * Math.cos(i * 0.83));
      trees.push({
        xFrac,
        h: layer === 0 ? 16 + noise * 26 : 11 + noise * 18,
        w: layer === 0 ? 7 + noise * 7 : 5.5 + noise * 5.5,
        tiers: layer === 0 ? 4 : 3,
        phase: i * 0.65,
        layer,
      });
    }

    const rainDrops: RainDrop[] = Array.from({ length: 145 }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * 1450,
        y: Math.random() * 280,
        len: 10 + layer * 7 + Math.random() * 7,
        speed: 310 + layer * 170 + Math.random() * 70,
        layer,
      };
    });

    const ripples: Ripple[] = [];
    const smokePuffs: SmokePuff[] = [];

    const clouds: Cloud[] = [
      { x: 0.14, y: 0.25, scale: 0.85, speed: 0.007, alpha: 0.62, depth: 0 },
      { x: 0.42, y: 0.16, scale: 1.3, speed: 0.005, alpha: 0.76, depth: 1 },
      { x: 0.66, y: 0.28, scale: 0.92, speed: 0.01, alpha: 0.56, depth: 0 },
      { x: 0.88, y: 0.18, scale: 1.15, speed: 0.0065, alpha: 0.68, depth: 1 },
      { x: 0.29, y: 0.34, scale: 0.72, speed: 0.012, alpha: 0.44, depth: 0 },
    ];

    const birds: Bird[] = Array.from({ length: 7 }, (_, i) => ({
      x: 0.34 + i * 0.045,
      y: 0.18 + (i % 3) * 0.07 + Math.sin(i) * 0.03,
      scale: 0.65 + (i % 3) * 0.22,
      speed: 0.022 + (i % 3) * 0.005,
      phase: i * 0.95,
      flapRate: 4.8 + (i % 3) * 0.7,
    }));

    const stars: Star[] = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      r: 0.65 + Math.random() * 1.45,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.4,
    }));

    const motes: Mote[] = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random(),
      y: Math.random() * 0.84,
      r: 1.1 + Math.random() * 2.2,
      vx: (i % 4 === 0 ? -0.026 : (Math.random() - 0.5) * 0.012),
      vy: i % 4 === 0 ? 0.009 + Math.random() * 0.01 : -0.005 - Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
      kind: i % 4 === 0 ? "leaf" : "mote",
    }));

    let shootingStar = { active: false, x: 0.2, y: 0.1, vx: 0.42, vy: 0.16, life: 0, cooldown: 4.5 };
    let balloonX = 0.52;
    let fishTimer = 3.2;
    let smokeTimer = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      // Smooth pointer parallax damping
      pointerRef.current.cx += (pointerRef.current.tx - pointerRef.current.cx) * Math.min(1, dt * 4);
      pointerRef.current.cy += (pointerRef.current.ty - pointerRef.current.cy) * Math.min(1, dt * 4);
      const px = pointerRef.current.cx;
      const py = pointerRef.current.cy;

      const { phase: curPhase, condition: curCond, isRaining: rain, windKmh: wind } = stateRef.current;
      const p = PALETTES[curPhase];
      const isNight = p.isDark;
      const isCozyLit = isNight || rain || curPhase === "evening";
      const isMobile = width < 768;
      const windFactor = Math.max(0.5, Math.min(2.2, (wind || 6) / 8));
      const horizonY = height * 0.71;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, width, height);
      const stops = rain ? p.rainSkyStops : p.skyStops;
      skyGrad.addColorStop(0, stops[0]);
      skyGrad.addColorStop(0.52, stops[1]);
      skyGrad.addColorStop(1, stops[2]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      if (rain) {
        const stormBand = ctx.createLinearGradient(0, 0, 0, height * 0.5);
        stormBand.addColorStop(0, isNight ? "rgba(5, 12, 20, 0.70)" : "rgba(50, 72, 88, 0.48)");
        stormBand.addColorStop(1, "rgba(50, 72, 88, 0)");
        ctx.fillStyle = stormBand;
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
            x: 0.28 + Math.random() * 0.42,
            y: 0.05 + Math.random() * 0.16,
            vx: 0.36,
            vy: 0.14,
            life: 0.72,
            cooldown: 5.5 + Math.random() * 6,
          };
        }
        if (shootingStar.active) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life -= dt;
          const sx = shootingStar.x * width;
          const sy = shootingStar.y * height;
          const tail = ctx.createLinearGradient(sx, sy, sx - 70, sy - 27);
          tail.addColorStop(0, "rgba(255, 252, 235, 0.94)");
          tail.addColorStop(1, "rgba(255, 252, 235, 0)");
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 70, sy - 27);
          ctx.stroke();
          if (shootingStar.life <= 0) shootingStar.active = false;
        }
      }

      // 3. Celestial Sun / Crescent Moon + rotating volumetric sunbeams
      const celestialX = (isMobile ? width * 0.76 : width * 0.53) - px * 8;
      const celestialY =
        (curPhase === "morning"
          ? height * 0.3
          : curPhase === "day"
          ? height * 0.21
          : curPhase === "evening"
          ? height * 0.4
          : height * 0.22) - py * 5;

      if (!rain || isNight) {
        const pulse = 1 + Math.sin(elapsed * 0.9) * 0.07;
        const glowR = (isNight ? 52 : 74) * pulse;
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
          ctx.rotate(elapsed * 0.032);
          for (let i = 0; i < 8; i++) {
            ctx.rotate((Math.PI * 2) / 8);
            const ray = ctx.createLinearGradient(0, 0, 0, 145);
            ray.addColorStop(0, "rgba(255, 246, 206, 0.17)");
            ray.addColorStop(1, "rgba(255, 246, 206, 0)");
            ctx.fillStyle = ray;
            ctx.beginPath();
            ctx.moveTo(-8, 0);
            ctx.lineTo(8, 0);
            ctx.lineTo(26, 145);
            ctx.lineTo(-26, 145);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        if (isNight) {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rain ? p.rainSkyStops[0] : p.skyStops[1];
          ctx.beginPath();
          ctx.arc(celestialX + 7.5, celestialY - 4, 15.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 21, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Far sky clouds (depth 0 — behind far mountain peaks!)
      const cTop = rain ? p.rainCloudTop : p.cloudTop;
      const cBot = rain ? p.rainCloudBottom : p.cloudBottom;
      for (const c of clouds) {
        c.x += c.speed * windFactor * (rain ? 1.55 : 1) * dt;
        if (c.x > 1.18) c.x = -0.18;
        if (c.depth === 0) {
          drawVolumetricCloud(
            ctx,
            c.x * width - px * 10,
            c.y * height - py * 6,
            c.scale * (isMobile ? 0.7 : 1),
            cTop,
            cBot,
            c.alpha
          );
        }
      }

      // 5. Distant Hot Air Balloon drifting over the sunlit peaks (when calm & daylight/sunset)
      if (!rain && !isNight) {
        balloonX += 0.0045 * windFactor * dt;
        if (balloonX > 0.78) balloonX = 0.28;
        drawHotAirBalloon(
          ctx,
          balloonX * width - px * 12,
          height * 0.29 - py * 6,
          elapsed,
          isMobile ? 0.62 : 0.85,
          curPhase === "evening"
        );
      }

      // 6. Far Alpine Mountain Peaks (sculpted ridges, not smooth sine blobs)
      const mfShift = -px * 14;
      ctx.fillStyle = p.mountainFar;
      ctx.beginPath();
      ctx.moveTo(-40, horizonY);
      ctx.lineTo(width * 0.12 + mfShift, horizonY);
      ctx.lineTo(width * 0.24 + mfShift, height * 0.45);
      ctx.lineTo(width * 0.30 + mfShift, height * 0.34);
      ctx.lineTo(width * 0.36 + mfShift, height * 0.44);
      ctx.lineTo(width * 0.43 + mfShift, height * 0.22);
      ctx.lineTo(width * 0.48 + mfShift, height * 0.28);
      ctx.lineTo(width * 0.56 + mfShift, height * 0.45);
      ctx.lineTo(width * 0.65 + mfShift, height * 0.33);
      ctx.lineTo(width * 0.73 + mfShift, height * 0.24);
      ctx.lineTo(width * 0.82 + mfShift, height * 0.43);
      ctx.lineTo(width * 0.91 + mfShift, height * 0.31);
      ctx.lineTo(width + 40, height * 0.48);
      ctx.lineTo(width + 40, horizonY);
      ctx.closePath();
      ctx.fill();

      // Foreground sky clouds (depth 1 — weaving in front of far peaks!)
      for (const c of clouds) {
        if (c.depth === 1) {
          drawVolumetricCloud(
            ctx,
            c.x * width - px * 18,
            c.y * height - py * 8,
            c.scale * (isMobile ? 0.72 : 1.05),
            cTop,
            cBot,
            c.alpha
          );
        }
      }

      // 7. Drifting Valley Mist Layer
      const mistShift = Math.sin(elapsed * 0.28) * 45;
      const mistGrad = ctx.createLinearGradient(0, horizonY - 54, 0, horizonY + 4);
      mistGrad.addColorStop(0, "rgba(255,255,255,0)");
      mistGrad.addColorStop(1, p.mistColor);
      ctx.fillStyle = mistGrad;
      ctx.fillRect(mistShift - 50, horizonY - 54, width + 100, 60);

      // 8. Mid & Near Mountain Ridges
      const mmShift = -px * 22;
      ctx.fillStyle = p.mountainMid;
      ctx.beginPath();
      ctx.moveTo(-40, horizonY);
      ctx.lineTo(width * 0.18 + mmShift, horizonY);
      ctx.quadraticCurveTo(width * 0.31 + mmShift, height * 0.46, width * 0.43 + mmShift, height * 0.56);
      ctx.quadraticCurveTo(width * 0.58 + mmShift, height * 0.36, width * 0.72 + mmShift, height * 0.52);
      ctx.quadraticCurveTo(width * 0.85 + mmShift, height * 0.38, width + 40, height * 0.52);
      ctx.lineTo(width + 40, horizonY);
      ctx.closePath();
      ctx.fill();

      // 9. Soaring Birds Flock (active even in light drizzle, extra lively when clear!)
      if (curCond !== "thunder") {
        ctx.strokeStyle = p.birdColor;
        ctx.lineCap = "round";
        const activeBirds = rain ? birds.slice(0, 3) : birds;
        for (const b of activeBirds) {
          b.x -= b.speed * (rain ? 1.35 : 1) * dt;
          if (b.x < -0.08) {
            b.x = 1.08;
            b.y = 0.12 + Math.random() * 0.26;
          }
          const bx = b.x * width - px * 20;
          const by = b.y * height + Math.sin(elapsed * 1.6 + b.phase) * 4.2;
          const flap = Math.sin(elapsed * b.flapRate + b.phase) * 6 * b.scale;
          const wing = 9 * b.scale;
          ctx.lineWidth = 1.75 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - wing, by - flap);
          ctx.quadraticCurveTo(bx - wing * 0.45, by - Math.abs(flap) * 0.55 - 2.6, bx, by);
          ctx.quadraticCurveTo(bx + wing * 0.45, by - Math.abs(flap) * 0.55 - 2.6, bx + wing, by - flap);
          ctx.stroke();
        }
      }

      // 10. Back Pine Forest Layer (gently swaying in the wind)
      const forestShift = -px * 26;
      for (const tr of trees) {
        if (tr.layer === 0) {
          const sway = Math.sin(elapsed * 1.5 * windFactor + tr.phase) * 2.2 * windFactor;
          drawLayeredPine(ctx, tr.xFrac * width + forestShift, horizonY + 1, tr.h, tr.w, tr.tiers, sway, p.forestBack);
        }
      }

      // 11. Cozy Lakeside Cottage, Chimney Smoke & Pier (center-left shore)
      const cabinX = width * 0.455 + forestShift;
      const cabinScale = isMobile ? 0.65 : 0.92;

      // Spawn gentle rising chimney smoke puffs
      smokeTimer -= dt;
      if (smokeTimer <= 0) {
        smokeTimer = 0.42;
        smokePuffs.push({
          x: cabinX + 4 * cabinScale,
          y: horizonY - 26 * cabinScale,
          r: 2.4 * cabinScale,
          alpha: 0.46,
          vx: (7 + windFactor * 6) * (Math.random() * 0.4 + 0.8),
          vy: -11 - Math.random() * 5,
        });
      }
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const sp = smokePuffs[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.r += dt * 4.5;
        sp.alpha -= dt * 0.18;
        if (sp.alpha <= 0) {
          smokePuffs.splice(i, 1);
          continue;
        }
        ctx.fillStyle = isNight
          ? `rgba(210, 226, 232, ${(sp.alpha * 0.55).toFixed(2)})`
          : `rgba(255, 255, 255, ${sp.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      drawLakesideCabinAndPier(ctx, cabinX, horizonY, p, isCozyLit, elapsed, cabinScale);

      // 12. Distant Headland Lighthouse with Sweeping Beam (center-right shore)
      drawLighthouse(ctx, width * 0.715 + forestShift, horizonY, p, isCozyLit, elapsed, isMobile ? 0.62 : 0.88);

      // 13. Front Pine Forest Layer
      for (const tr of trees) {
        if (tr.layer === 1) {
          const sway = Math.sin(elapsed * 1.9 * windFactor + tr.phase) * 2.6 * windFactor;
          drawLayeredPine(ctx, tr.xFrac * width + forestShift, horizonY + 2, tr.h, tr.w, tr.tiers, sway, p.forestFront);
        }
      }

      // 14. Calm Reflective Lake Surface (3-stop gradient)
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, p.waterTop);
      waterGrad.addColorStop(0.55, p.waterMid);
      waterGrad.addColorStop(1, p.waterBottom);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Shoreline reflection shadow strip
      const shoreShadow = ctx.createLinearGradient(0, horizonY, 0, horizonY + 14);
      shoreShadow.addColorStop(0, "rgba(10, 32, 32, 0.34)");
      shoreShadow.addColorStop(1, "rgba(10, 32, 32, 0)");
      ctx.fillStyle = shoreShadow;
      ctx.fillRect(0, horizonY, width, 14);

      // Dancing Sun / Moon reflection shimmer column on water
      if (!rain || isNight) {
        for (let i = 0; i < 9; i++) {
          const ry = horizonY + 5 + i * ((height - horizonY - 8) / 9);
          const rw = 16 + i * 7.5 + Math.sin(elapsed * 2.0 + i) * 7;
          ctx.fillStyle = p.shimmerColor;
          ctx.globalAlpha = 0.22 + 0.32 * Math.sin(elapsed * 2.3 + i * 0.85);
          ctx.fillRect(celestialX - rw / 2, ry, rw, 2);
        }
        ctx.globalAlpha = 1;
      }

      // Flowing horizontal water highlight streaks
      ctx.strokeStyle = p.shimmerColor;
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const y = horizonY + 7 + ((i * 17) % Math.max(18, height - horizonY - 10));
        const baseX = ((i * 129 + elapsed * (10 + (i % 3) * 6)) % (width + 140)) - 70;
        const len = 30 + (i % 4) * 18;
        ctx.beginPath();
        ctx.moveTo(baseX, y);
        ctx.lineTo(baseX + len, y);
        ctx.stroke();
      }

      // 15. Tiny distant sailboat gliding quietly near far shore (depth!)
      const farBoatX = width * 0.36 + Math.sin(elapsed * 0.14 + 1.2) * (isMobile ? 28 : 55) + forestShift;
      drawSailboat(ctx, farBoatX, horizonY + 8, elapsed * 0.9 + 2, isMobile ? 0.32 : 0.42, p, isCozyLit);

      // 16. Occasional jumping fish / water splash ripples + Raindrop splash ripples
      fishTimer -= dt;
      if (fishTimer <= 0) {
        fishTimer = 3.5 + Math.random() * 4.5;
        ripples.push({
          x: width * (0.42 + Math.random() * 0.28),
          y: horizonY + 12 + Math.random() * Math.max(10, height - horizonY - 22),
          r: 2,
          maxR: 22,
          alpha: 0.78,
          isFish: true,
        });
      }

      if (rain && Math.random() < dt * 12) {
        ripples.push({
          x: width * (0.24 + Math.random() * 0.72),
          y: horizonY + 5 + Math.random() * Math.max(12, height - horizonY - 12),
          r: 1.5,
          maxR: 13 + Math.random() * 14,
          alpha: 0.68,
        });
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += dt * (rp.isFish ? 14 : 18);
        rp.alpha = Math.max(0, (rp.isFish ? 0.78 : 0.68) * (1 - rp.r / rp.maxR));
        ctx.strokeStyle = `rgba(236, 249, 255, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = rp.isFish ? 1.3 : 1.05;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (rp.isFish && rp.r > 6) {
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r * 0.55, rp.r * 0.13, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (rp.r >= rp.maxR) ripples.splice(i, 1);
      }

      // 17. Hero Foreground Sailboat sailing smoothly in the OPEN center-right lake
      const boatCenter = (isMobile ? width * 0.66 : width * 0.62) - px * 32;
      const boatRange = isMobile ? width * 0.14 : Math.min(110, width * 0.08);
      const boatX = boatCenter - Math.sin(elapsed * 0.22) * boatRange;
      const boatY = horizonY + (height - horizonY) * 0.36;
      drawSailboat(ctx, boatX, boatY, elapsed, isMobile ? 0.76 : 0.98, p, isCozyLit);

      // 18. Swaying foreground lakeside reeds along bottom-right edge (depth framing)
      const reedColor = isNight ? "rgba(6, 18, 20, 0.9)" : "rgba(20, 52, 46, 0.55)";
      ctx.strokeStyle = reedColor;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      const reedAnchors = [0.34, 0.352, 0.362, 0.955, 0.968, 0.982];
      for (let i = 0; i < reedAnchors.length; i++) {
        const rx = width * reedAnchors[i] - px * 38;
        const rh = 16 + (i % 3) * 7;
        const bend = Math.sin(elapsed * 2.1 * windFactor + i * 1.4) * 5 * windFactor;
        ctx.beginPath();
        ctx.moveTo(rx, height + 2);
        ctx.quadraticCurveTo(rx + bend * 0.4, height - rh * 0.55, rx + bend, height - rh);
        ctx.stroke();
      }

      // 19. Floating fireflies (night/dusk), sunlit bokeh motes & drifting breeze leaves (day/morning)
      if (!rain) {
        for (const m of motes) {
          m.x += m.vx * windFactor * dt;
          m.y += m.vy * dt;
          if (m.y < 0.04) { m.y = 0.86; m.x = Math.random(); }
          if (m.y > 0.94) { m.y = 0.08; m.x = 0.25 + Math.random() * 0.75; }
          if (m.x < -0.02) m.x = 1.02;
          if (m.x > 1.02) m.x = -0.02;

          const mx = m.x * width;
          const my = m.y * height + Math.sin(elapsed * 2.2 + m.phase) * 3;
          const glowA = 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + m.phase));

          if (m.kind === "leaf" && !isNight) {
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(elapsed * 1.8 + m.phase);
            ctx.fillStyle = curPhase === "evening"
              ? `rgba(218, 138, 72, ${(glowA * 0.65).toFixed(2)})`
              : `rgba(74, 136, 102, ${(glowA * 0.55).toFixed(2)})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, 3.6, 1.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.fillStyle = isNight
              ? `rgba(255, 232, 128, ${glowA.toFixed(2)})`
              : `rgba(255, 252, 224, ${(glowA * 0.72).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(mx, my, m.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 20. Wind-slanted 3-layer perspective rain
      if (rain) {
        const slant = 0.18 + Math.min(0.28, (wind || 6) * 0.015);
        ctx.lineCap = "round";
        for (const d of rainDrops) {
          d.y += d.speed * dt;
          d.x -= d.speed * slant * dt;
          if (d.y > height + 20 || d.x < -40) {
            d.y = -20 - Math.random() * 45;
            d.x = Math.random() * (width + 180);
          }
          const alpha = d.layer === 0 ? 0.16 : d.layer === 1 ? 0.34 : 0.60;
          ctx.strokeStyle = `rgba(234, 246, 254, ${alpha})`;
          ctx.lineWidth = d.layer === 2 ? 1.55 : d.layer === 1 ? 1.15 : 0.85;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * slant, d.y + d.len);
          ctx.stroke();
        }
      }

      // 21. Thunderstorm atmospheric flash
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

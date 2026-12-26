"use client";

import React, { useEffect, useRef } from "react";
import type { WeatherCondition } from "./WeatherIcon3D";

export type TimePhase = "morning" | "day" | "evening" | "night";

interface DashboardWeatherSceneProps {
  phase: TimePhase;
  condition: WeatherCondition;
  isRaining: boolean;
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
  mistColor: string;
  forestBack: string;
  forestFront: string;
  waterTop: string;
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
    skyStops: ["#DCEEF6", "#EAF4F1", "#FDF3DD"],
    rainSkyStops: ["#AFC2CD", "#CDD8DC", "#E4EAEB"],
    sunColor: "#FFE28A",
    sunGlow: "rgba(255, 224, 130, 0.48)",
    cloudTop: "rgba(255, 255, 255, 0.92)",
    cloudBottom: "rgba(210, 228, 236, 0.55)",
    rainCloudTop: "rgba(136, 158, 174, 0.65)",
    rainCloudBottom: "rgba(92, 114, 132, 0.42)",
    mountainFar: "rgba(132, 162, 172, 0.52)",
    mountainMid: "rgba(92, 130, 132, 0.66)",
    mistColor: "rgba(244, 249, 247, 0.48)",
    forestBack: "rgba(56, 98, 92, 0.72)",
    forestFront: "rgba(34, 74, 66, 0.9)",
    waterTop: "#6D9CA3",
    waterBottom: "#25575D",
    shimmerColor: "rgba(255, 250, 230, 0.32)",
    birdColor: "#1F443A",
    hullColor: "#194338",
    sailMain: "#FFFDF8",
    sailJib: "#F5C97B",
    flagColor: "#C85A32",
    scrim: "linear-gradient(90deg, rgba(245, 249, 245, 0.92) 0%, rgba(235, 244, 240, 0.68) 34%, rgba(235, 244, 240, 0) 64%)",
    isDark: false,
  },
  day: {
    skyStops: ["#8EC8E8", "#C8E6F3", "#EDF6F2"],
    rainSkyStops: ["#8CA1B0", "#B4C4CE", "#DCE4E6"],
    sunColor: "#FFE169",
    sunGlow: "rgba(255, 225, 105, 0.46)",
    cloudTop: "rgba(255, 255, 255, 0.94)",
    cloudBottom: "rgba(196, 220, 235, 0.52)",
    rainCloudTop: "rgba(104, 126, 144, 0.72)",
    rainCloudBottom: "rgba(68, 88, 106, 0.48)",
    mountainFar: "rgba(116, 152, 166, 0.52)",
    mountainMid: "rgba(74, 114, 118, 0.68)",
    mistColor: "rgba(232, 242, 244, 0.42)",
    forestBack: "rgba(44, 84, 78, 0.76)",
    forestFront: "rgba(26, 62, 56, 0.92)",
    waterTop: "#5C8F9D",
    waterBottom: "#1E4B59",
    shimmerColor: "rgba(255, 255, 255, 0.34)",
    birdColor: "#173A32",
    hullColor: "#173F35",
    sailMain: "#FFFFFF",
    sailJib: "#F4C272",
    flagColor: "#D15B34",
    scrim: "linear-gradient(90deg, rgba(240, 246, 242, 0.92) 0%, rgba(226, 238, 235, 0.62) 33%, rgba(226, 238, 235, 0) 62%)",
    isDark: false,
  },
  evening: {
    skyStops: ["#6D78A8", "#DF9E82", "#FBE0AE"],
    rainSkyStops: ["#636B7E", "#969CA9", "#C9C8CE"],
    sunColor: "#FFB65C",
    sunGlow: "rgba(255, 164, 92, 0.55)",
    cloudTop: "rgba(255, 238, 220, 0.88)",
    cloudBottom: "rgba(196, 140, 128, 0.48)",
    rainCloudTop: "rgba(92, 98, 118, 0.72)",
    rainCloudBottom: "rgba(58, 64, 82, 0.5)",
    mountainFar: "rgba(136, 116, 126, 0.56)",
    mountainMid: "rgba(86, 82, 96, 0.72)",
    mistColor: "rgba(252, 224, 200, 0.34)",
    forestBack: "rgba(54, 62, 66, 0.78)",
    forestFront: "rgba(32, 42, 44, 0.94)",
    waterTop: "#857A86",
    waterBottom: "#243944",
    shimmerColor: "rgba(255, 220, 168, 0.36)",
    birdColor: "#292434",
    hullColor: "#282019",
    sailMain: "#FFEFD6",
    sailJib: "#F2A55B",
    flagColor: "#C84B2E",
    scrim: "linear-gradient(90deg, rgba(248, 241, 231, 0.92) 0%, rgba(242, 226, 210, 0.62) 34%, rgba(242, 226, 210, 0) 62%)",
    isDark: false,
  },
  night: {
    skyStops: ["#0B1724", "#122C35", "#18413D"],
    rainSkyStops: ["#09131C", "#13232D", "#1E3339"],
    sunColor: "#F6F1D5",
    sunGlow: "rgba(246, 241, 213, 0.3)",
    cloudTop: "rgba(128, 158, 178, 0.28)",
    cloudBottom: "rgba(36, 56, 72, 0.3)",
    rainCloudTop: "rgba(56, 72, 88, 0.58)",
    rainCloudBottom: "rgba(20, 32, 44, 0.44)",
    mountainFar: "rgba(34, 62, 72, 0.68)",
    mountainMid: "rgba(22, 46, 50, 0.82)",
    mistColor: "rgba(110, 152, 156, 0.16)",
    forestBack: "rgba(15, 36, 36, 0.86)",
    forestFront: "rgba(9, 24, 24, 0.96)",
    waterTop: "#1B424A",
    waterBottom: "#091A22",
    shimmerColor: "rgba(220, 236, 242, 0.24)",
    birdColor: "rgba(218, 234, 232, 0.58)",
    hullColor: "#142622",
    sailMain: "#DDE8EC",
    sailJib: "#CEAB70",
    flagColor: "#D16944",
    scrim: "linear-gradient(90deg, rgba(8, 22, 24, 0.86) 0%, rgba(10, 26, 28, 0.52) 38%, rgba(10, 26, 28, 0) 68%)",
    isDark: true,
  },
};

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  layer: number; // 0 far, 1 mid, 2 near
}

interface Ripple {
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

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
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

  const grad = ctx.createLinearGradient(0, -28, 0, 14);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(-64, 12);
  ctx.bezierCurveTo(-72, 2, -62, -12, -46, -10);
  ctx.bezierCurveTo(-38, -28, -14, -32, 0, -18);
  ctx.bezierCurveTo(14, -34, 42, -28, 48, -10);
  ctx.bezierCurveTo(64, -12, 74, 2, 64, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPineCluster(
  ctx: CanvasRenderingContext2D,
  baseY: number,
  w: number,
  color: string,
  seed: number,
  step: number,
  minH: number,
  maxH: number
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, baseY + 12);
  for (let x = -10; x <= w + 20; x += step) {
    const n = Math.abs(Math.sin(x * 0.037 + seed) * Math.cos(x * 0.019 - seed * 0.5));
    const h = minH + n * (maxH - minH);
    const crownW = step * (0.62 + (n * 0.35));
    ctx.lineTo(x - crownW * 0.55, baseY + 2);
    ctx.lineTo(x - crownW * 0.25, baseY - h * 0.52);
    ctx.lineTo(x, baseY - h);
    ctx.lineTo(x + crownW * 0.28, baseY - h * 0.48);
    ctx.lineTo(x + crownW * 0.58, baseY + 2);
  }
  ctx.lineTo(w + 20, baseY + 12);
  ctx.closePath();
  ctx.fill();
}

function drawSailboat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  p: Palette,
  isNight: boolean
) {
  const bob = Math.sin(t * 1.45) * 2.2;
  const tilt = Math.sin(t * 1.15) * 0.032;
  const flutter = Math.sin(t * 4.8) * 3.5;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Soft wavy reflection on lake
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.translate(0, 26);
  ctx.scale(1, -0.52);
  ctx.fillStyle = p.sailMain;
  ctx.beginPath();
  ctx.moveTo(2, -36);
  ctx.quadraticCurveTo(18, -14, 24, 4);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.sailJib;
  ctx.beginPath();
  ctx.moveTo(-2, -26);
  ctx.quadraticCurveTo(-14, -10, -20, 4);
  ctx.lineTo(-2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Wake lines behind boat
  ctx.strokeStyle = isNight ? "rgba(220,240,245,0.22)" : "rgba(255,255,255,0.42)";
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(26, 15);
  ctx.lineTo(54 + Math.sin(t * 2.2) * 5, 16);
  ctx.moveTo(32, 19);
  ctx.lineTo(48 + Math.cos(t * 2.5) * 4, 20);
  ctx.stroke();

  ctx.rotate(tilt);

  // Main mast
  ctx.strokeStyle = p.hullColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(0, -40);
  ctx.stroke();

  // Fluttering pennant flag
  ctx.fillStyle = p.flagColor;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.quadraticCurveTo(7, -39 + flutter * 0.4, 14, -36 + flutter * 0.7);
  ctx.lineTo(0, -32);
  ctx.closePath();
  ctx.fill();

  // Main billowing cream sail
  ctx.fillStyle = p.sailMain;
  ctx.beginPath();
  ctx.moveTo(2, -37);
  ctx.quadraticCurveTo(22 + Math.sin(t * 2.1) * 2.2, -16, 26, 3);
  ctx.lineTo(2, 3);
  ctx.closePath();
  ctx.fill();

  // Subtle shadow edge on sail
  ctx.strokeStyle = "rgba(18,71,52,0.12)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Front warm-gold jib sail
  ctx.fillStyle = p.sailJib;
  ctx.beginPath();
  ctx.moveTo(-2, -28);
  ctx.quadraticCurveTo(-17 + Math.sin(t * 2.3) * 1.5, -12, -21, 3);
  ctx.lineTo(-2, 3);
  ctx.closePath();
  ctx.fill();

  // Hull body
  ctx.fillStyle = p.hullColor;
  ctx.beginPath();
  ctx.moveTo(-29, 5);
  ctx.lineTo(31, 5);
  ctx.quadraticCurveTo(24, 15, 19, 16);
  ctx.lineTo(-20, 16);
  ctx.quadraticCurveTo(-26, 13, -29, 5);
  ctx.closePath();
  ctx.fill();

  // Hull gold stripe
  ctx.strokeStyle = "#E8BC74";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-24, 9.5);
  ctx.lineTo(26, 9.5);
  ctx.stroke();

  // Night glowing cabin lantern
  if (isNight) {
    const glow = ctx.createRadialGradient(11, 3, 1, 11, 3, 16);
    glow.addColorStop(0, "rgba(255, 224, 130, 0.95)");
    glow.addColorStop(0.35, "rgba(255, 190, 75, 0.42)");
    glow.addColorStop(1, "rgba(255, 190, 75, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(11, 3, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFF0A8";
    ctx.beginPath();
    ctx.arc(11, 3, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export const DashboardWeatherScene: React.FC<DashboardWeatherSceneProps> = ({
  phase,
  condition,
  isRaining,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ phase, condition, isRaining });
  stateRef.current = { phase, condition, isRaining };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 1200;
    let height = 220;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = Math.max(320, parent.clientWidth);
      height = Math.max(180, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    window.addEventListener("resize", resize);

    // Seed animated particles
    const rainDrops: RainDrop[] = Array.from({ length: 120 }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * 1400,
        y: Math.random() * 300,
        len: 11 + layer * 7 + Math.random() * 6,
        speed: 320 + layer * 165 + Math.random() * 60,
        layer,
      };
    });

    const ripples: Ripple[] = [];
    const clouds: Cloud[] = [
      { x: 0.18, y: 0.24, scale: 0.9, speed: 0.008, alpha: 0.65 },
      { x: 0.45, y: 0.17, scale: 1.25, speed: 0.0055, alpha: 0.78 },
      { x: 0.68, y: 0.29, scale: 0.85, speed: 0.011, alpha: 0.58 },
      { x: 0.9, y: 0.2, scale: 1.1, speed: 0.007, alpha: 0.66 },
    ];

    const birds: Bird[] = Array.from({ length: 5 }, (_, i) => ({
      x: 0.35 + i * 0.06,
      y: 0.2 + (i % 3) * 0.075,
      scale: 0.75 + (i % 2) * 0.3,
      speed: 0.024 + (i % 3) * 0.006,
      phase: i * 1.1,
    }));

    const stars: Star[] = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.55,
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.2,
    }));

    const motes: Mote[] = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.82,
      r: 1.2 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.005 - Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
    }));

    let shootingStar = { active: false, x: 0.2, y: 0.1, vx: 0.45, vy: 0.2, life: 0, cooldown: 5 };
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      const { phase: curPhase, condition: curCond, isRaining: rain } = stateRef.current;
      const p = PALETTES[curPhase];
      const isNight = p.isDark;
      const isMobile = width < 768;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, width, height);
      const stops = rain ? p.rainSkyStops : p.skyStops;
      skyGrad.addColorStop(0, stops[0]);
      skyGrad.addColorStop(0.55, stops[1]);
      skyGrad.addColorStop(1, stops[2]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric storm header haze when raining
      if (rain) {
        const haze = ctx.createLinearGradient(0, 0, 0, height * 0.48);
        haze.addColorStop(0, isNight ? "rgba(6, 12, 20, 0.65)" : "rgba(56, 78, 94, 0.42)");
        haze.addColorStop(1, "rgba(56, 78, 94, 0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, width, height * 0.48);
      }

      // 2. Twinkling stars + shooting star (night)
      if (isNight && !rain) {
        for (const s of stars) {
          const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          ctx.fillStyle = `rgba(255, 252, 238, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        shootingStar.cooldown -= dt;
        if (!shootingStar.active && shootingStar.cooldown <= 0) {
          shootingStar = {
            active: true,
            x: 0.25 + Math.random() * 0.45,
            y: 0.05 + Math.random() * 0.16,
            vx: 0.36,
            vy: 0.15,
            life: 0.75,
            cooldown: 6 + Math.random() * 6,
          };
        }
        if (shootingStar.active) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          shootingStar.life -= dt;
          const sx = shootingStar.x * width;
          const sy = shootingStar.y * height;
          const tail = ctx.createLinearGradient(sx, sy, sx - 65, sy - 27);
          tail.addColorStop(0, "rgba(255, 252, 235, 0.92)");
          tail.addColorStop(1, "rgba(255, 252, 235, 0)");
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 65, sy - 27);
          ctx.stroke();
          if (shootingStar.life <= 0) shootingStar.active = false;
        }
      }

      // 3. Sun or crescent moon + gentle sunbeams
      const celestialX = isMobile ? width * 0.78 : width * 0.54;
      const celestialY =
        curPhase === "morning" ? height * 0.32 : curPhase === "day" ? height * 0.23 : curPhase === "evening" ? height * 0.41 : height * 0.24;

      if (!rain || isNight) {
        const pulse = 1 + Math.sin(elapsed * 0.9) * 0.06;
        const glowR = (isNight ? 48 : 66) * pulse;
        const glow = ctx.createRadialGradient(celestialX, celestialY, 6, celestialX, celestialY, glowR);
        glow.addColorStop(0, p.sunGlow);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.globalAlpha = rain ? 0.3 : 1;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(celestialX, celestialY, glowR, 0, Math.PI * 2);
        ctx.fill();

        if (!isNight && !rain) {
          // Subtle drifting sun rays
          ctx.save();
          ctx.translate(celestialX, celestialY);
          ctx.rotate(elapsed * 0.035);
          for (let i = 0; i < 6; i++) {
            ctx.rotate((Math.PI * 2) / 6);
            const ray = ctx.createLinearGradient(0, 0, 0, 120);
            ray.addColorStop(0, "rgba(255, 245, 200, 0.16)");
            ray.addColorStop(1, "rgba(255, 245, 200, 0)");
            ctx.fillStyle = ray;
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.lineTo(10, 0);
            ctx.lineTo(28, 120);
            ctx.lineTo(-28, 120);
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
          ctx.arc(celestialX + 7, celestialY - 4, 15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.sunColor;
          ctx.beginPath();
          ctx.arc(celestialX, celestialY, 20, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Drifting layered clouds
      const cTop = rain ? p.rainCloudTop : p.cloudTop;
      const cBot = rain ? p.rainCloudBottom : p.cloudBottom;
      for (const c of clouds) {
        c.x += c.speed * (rain ? 1.65 : 1) * dt;
        if (c.x > 1.16) c.x = -0.16;
        drawCloud(ctx, c.x * width, c.y * height, c.scale * (isMobile ? 0.72 : 1), cTop, cBot, c.alpha);
      }

      // 5. Soaring birds flock (when not raining)
      if (!rain) {
        ctx.strokeStyle = p.birdColor;
        ctx.lineCap = "round";
        for (const b of birds) {
          b.x -= b.speed * dt;
          if (b.x < -0.08) {
            b.x = 1.06;
            b.y = 0.14 + Math.random() * 0.24;
          }
          const bx = b.x * width;
          const by = b.y * height + Math.sin(elapsed * 1.4 + b.phase) * 3.5;
          const flap = Math.sin(elapsed * 5.2 + b.phase) * 5.5 * b.scale;
          const wing = 8.5 * b.scale;
          ctx.lineWidth = 1.7 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - wing, by - flap);
          ctx.quadraticCurveTo(bx - wing * 0.45, by - Math.abs(flap) * 0.55 - 2.5, bx, by);
          ctx.quadraticCurveTo(bx + wing * 0.45, by - Math.abs(flap) * 0.55 - 2.5, bx + wing, by - flap);
          ctx.stroke();
        }
      }

      // 6. Far misty mountain range
      const horizonY = height * 0.72;
      ctx.fillStyle = p.mountainFar;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width * 0.16, horizonY);
      ctx.quadraticCurveTo(width * 0.28, height * 0.42, width * 0.39, height * 0.52);
      ctx.quadraticCurveTo(width * 0.49, height * 0.24, width * 0.59, height * 0.46);
      ctx.quadraticCurveTo(width * 0.71, height * 0.26, width * 0.83, height * 0.5);
      ctx.quadraticCurveTo(width * 0.92, height * 0.36, width, height * 0.44);
      ctx.lineTo(width, horizonY);
      ctx.closePath();
      ctx.fill();

      // Slow drifting valley mist ribbon
      const mistShift = Math.sin(elapsed * 0.25) * 40;
      const mistGrad = ctx.createLinearGradient(0, horizonY - 46, 0, horizonY + 4);
      mistGrad.addColorStop(0, "rgba(255,255,255,0)");
      mistGrad.addColorStop(1, p.mistColor);
      ctx.fillStyle = mistGrad;
      ctx.fillRect(mistShift - 40, horizonY - 46, width + 80, 52);

      // 7. Mid mountain slope
      ctx.fillStyle = p.mountainMid;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width * 0.24, horizonY);
      ctx.quadraticCurveTo(width * 0.38, height * 0.48, width * 0.51, height * 0.58);
      ctx.quadraticCurveTo(width * 0.65, height * 0.38, width * 0.78, height * 0.56);
      ctx.quadraticCurveTo(width * 0.9, height * 0.44, width, height * 0.54);
      ctx.lineTo(width, horizonY);
      ctx.closePath();
      ctx.fill();

      // 8. Organic layered pine forest ridgeline
      drawPineCluster(ctx, horizonY - 1, width, p.forestBack, 1.3, 18, 12, 34);
      drawPineCluster(ctx, horizonY + 1, width, p.forestFront, 4.1, 14, 7, 22);

      // 9. Calm reflective lake surface
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, p.waterTop);
      waterGrad.addColorStop(1, p.waterBottom);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Specular sun/moon reflection column on water
      if (!rain || isNight) {
        for (let i = 0; i < 8; i++) {
          const ry = horizonY + 6 + i * ((height - horizonY - 8) / 8);
          const rw = (18 + i * 7 + Math.sin(elapsed * 1.8 + i) * 6);
          ctx.fillStyle = p.shimmerColor;
          ctx.globalAlpha = 0.25 + 0.25 * Math.sin(elapsed * 2.1 + i * 0.9);
          ctx.fillRect(celestialX - rw / 2, ry, rw, 2);
        }
        ctx.globalAlpha = 1;
      }

      // Gentle animated water shimmer lines
      ctx.strokeStyle = p.shimmerColor;
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      for (let i = 0; i < 10; i++) {
        const y = horizonY + 8 + ((i * 19) % Math.max(18, height - horizonY - 10));
        const baseX = ((i * 137 + elapsed * (8 + (i % 3) * 5)) % (width + 120)) - 60;
        const len = 34 + (i % 4) * 18;
        ctx.beginPath();
        ctx.moveTo(baseX, y);
        ctx.lineTo(baseX + len, y);
        ctx.stroke();
      }

      // 10. Expanding raindrop ripples on lake surface
      if (rain) {
        if (Math.random() < dt * 9) {
          ripples.push({
            x: width * (0.28 + Math.random() * 0.65),
            y: horizonY + 6 + Math.random() * Math.max(12, height - horizonY - 14),
            r: 2,
            maxR: 12 + Math.random() * 14,
            alpha: 0.65,
          });
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += dt * 16;
          rp.alpha = Math.max(0, 0.65 * (1 - rp.r / rp.maxR));
          ctx.strokeStyle = `rgba(235, 248, 255, ${rp.alpha.toFixed(2)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.24, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (rp.r >= rp.maxR) ripples.splice(i, 1);
        }
      }

      // 11. Graceful live sailboat positioned cleanly in OPEN center-right lake (never behind card!)
      const boatCenter = isMobile ? width * 0.68 : width * 0.61;
      const boatRange = isMobile ? width * 0.16 : Math.min(115, width * 0.085);
      const boatX = boatCenter - Math.sin(elapsed * 0.22) * boatRange;
      const boatY = horizonY + (height - horizonY) * 0.34;
      drawSailboat(ctx, boatX, boatY, elapsed, isMobile ? 0.72 : 0.94, p, isNight);

      // 12. Floating golden light motes (day/evening) or glowing fireflies (night)
      if (!rain) {
        for (const m of motes) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < 0.05) {
            m.y = 0.85;
            m.x = Math.random();
          }
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;
          const glowA = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 + m.phase));
          ctx.fillStyle = isNight
            ? `rgba(255, 232, 130, ${glowA.toFixed(2)})`
            : `rgba(255, 252, 224, ${(glowA * 0.65).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 13. Multi-depth animated diagonal rain streaks
      if (rain) {
        ctx.lineCap = "round";
        for (const d of rainDrops) {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.24 * dt;
          if (d.y > height + 20 || d.x < -30) {
            d.y = -20 - Math.random() * 40;
            d.x = Math.random() * (width + 140);
          }
          const alpha = d.layer === 0 ? 0.18 : d.layer === 1 ? 0.34 : 0.56;
          ctx.strokeStyle = `rgba(232, 244, 252, ${alpha})`;
          ctx.lineWidth = d.layer === 2 ? 1.5 : d.layer === 1 ? 1.15 : 0.85;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.24, d.y + d.len);
          ctx.stroke();
        }
      }

      // 14. Subtle thunderstorm flash
      if (curCond === "thunder") {
        const flashCycle = elapsed % 7.5;
        if ((flashCycle > 6.8 && flashCycle < 6.92) || (flashCycle > 7.02 && flashCycle < 7.12)) {
          ctx.fillStyle = "rgba(240, 248, 255, 0.24)";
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
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Left readability scrim so greeting & button always stand out sharply */}
      <div className="absolute inset-0" style={{ background: PALETTES[phase].scrim }} />
    </div>
  );
};

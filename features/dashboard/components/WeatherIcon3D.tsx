"use client";

import React from "react";

export type WeatherCondition =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "drizzle"
  | "rain"
  | "thunder"
  | "fog";

interface WeatherIcon3DProps {
  condition: WeatherCondition;
  isNight?: boolean;
  size?: number;
  className?: string;
}

/**
 * Luxury 3D glossy sculpted weather icon with multi-stop depth gradients,
 * specular glass rim-lighting, soft ambient occlusion shadows, and live motion.
 */
export const WeatherIcon3D: React.FC<WeatherIcon3DProps> = ({
  condition,
  isNight = false,
  size = 56,
  className = "",
}) => {
  const uid = React.useId().replace(/:/g, "");
  const isRain = condition === "rain" || condition === "drizzle";
  const isThunder = condition === "thunder";
  const showCloud = condition !== "clear";
  const showSun = !isNight && (condition === "clear" || condition === "partly_cloudy");
  const showMoon = isNight && (condition === "clear" || condition === "partly_cloudy");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 weather-icon-float ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* 3D Volumetric Sun Sphere */}
        <radialGradient id={`sun-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFDE0" />
          <stop offset="32%" stopColor="#FFE066" />
          <stop offset="72%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>

        {/* Sun Ambient Halo */}
        <radialGradient id={`sun-halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>

        {/* 3D Volumetric Crescent Moon */}
        <radialGradient id={`moon-${uid}`} cx="30%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#EFEAD0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>

        {/* 3D Sculpted Cloud Body */}
        <linearGradient id={`cloud-main-${uid}`} x1="18" y1="14" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor={isRain || isThunder ? "#F1F5F9" : "#F8FAFC"} />
          <stop offset="82%" stopColor={isRain || isThunder ? "#CBD5E1" : "#E2E8F0"} />
          <stop offset="100%" stopColor={isRain || isThunder ? "#94A3B8" : "#CBD5E1"} />
        </linearGradient>

        {/* Soft Back Puff Depth */}
        <linearGradient id={`cloud-back-${uid}`} x1="26" y1="12" x2="54" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isRain || isThunder ? "#CBD5E1" : "#E2E8F0"} />
          <stop offset="100%" stopColor={isRain || isThunder ? "#64748B" : "#94A3B8"} />
        </linearGradient>

        {/* Glossy 3D Raindrop Gradient */}
        <linearGradient id={`drop-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        {/* Lightning Gold Gradient */}
        <linearGradient id={`bolt-${uid}`} x1="30" y1="40" x2="36" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        <filter id={`shadow-${uid}`} x="-24%" y="-20%" width="148%" height="156%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#1E3A34" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Sun sphere with radiant 3D halo */}
      {showSun && (
        <g>
          <circle
            cx={showCloud ? 41 : 32}
            cy={showCloud ? 21 : 32}
            r={showCloud ? 18 : 26}
            fill={`url(#sun-halo-${uid})`}
          />
          <circle
            cx={showCloud ? 41 : 32}
            cy={showCloud ? 21 : 32}
            r={showCloud ? 11.5 : 16}
            fill={`url(#sun-${uid})`}
          />
          {/* Specular lens glint on sun */}
          <ellipse
            cx={showCloud ? 37.5 : 27}
            cy={showCloud ? 16.5 : 25.5}
            rx={showCloud ? 3.5 : 5}
            ry={showCloud ? 2 : 2.8}
            transform={`rotate(-25 ${showCloud ? 37.5 : 27} ${showCloud ? 16.5 : 25.5})`}
            fill="#FFFFFF"
            opacity="0.65"
          />
        </g>
      )}

      {/* Crescent Moon with soft lunar halo */}
      {showMoon && (
        <g>
          <circle
            cx={showCloud ? 42 : 32}
            cy={showCloud ? 20 : 32}
            r={showCloud ? 16 : 23}
            fill="rgba(235, 232, 204, 0.22)"
          />
          <path
            d={
              showCloud
                ? "M44.5 11.5A10.5 10.5 0 1 0 51.5 29.5A8.4 8.4 0 1 1 44.5 11.5Z"
                : "M35.5 15A15.5 15.5 0 1 0 47 43A12.5 12.5 0 1 1 35.5 15Z"
            }
            fill={`url(#moon-${uid})`}
          />
        </g>
      )}

      {/* Depth back cloud puff */}
      {(condition === "cloudy" || isRain || isThunder || condition === "fog") && (
        <path
          d="M25 32C25 25.8 29.8 21 36 21C40.4 21 44.2 23.5 46 27.2C46.8 27 47.6 26.8 48.5 26.8C53.2 26.8 57 30.5 57 35.2C57 39.8 53.3 43.4 48.6 43.4H29.5C27 43.4 25 41.4 25 38.9V32Z"
          fill={`url(#cloud-back-${uid})`}
          opacity="0.78"
        />
      )}

      {/* Foreground 3D sculpted main cloud */}
      {showCloud && (
        <g filter={`url(#shadow-${uid})`}>
          <path
            d="M17.5 44C12.5 44 8.5 40.1 8.5 35.2C8.5 30.8 11.8 27.1 16.2 26.6C17.8 20.3 23.4 15.8 30.1 15.8C37.2 15.8 43.1 21 44.1 27.8C44.5 27.7 45 27.7 45.4 27.7C50.3 27.7 54.2 31.4 54.2 36.1C54.2 40.5 50.6 44 46 44H17.5Z"
            fill={`url(#cloud-main-${uid})`}
          />
          {/* Top glossy 3D highlight dome */}
          <ellipse cx="28.5" cy="22.8" rx="9" ry="4" fill="#FFFFFF" opacity="0.78" />
          {/* Secondary puff rim highlight */}
          <ellipse cx="44" cy="32" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.45" />
          {/* Crisp subtle inner rim */}
          <path
            d="M17.5 43.4H46C50.2 43.4 53.6 40.2 53.6 36.1"
            stroke="rgba(100,116,139,0.22)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Sculpted glossy 3D Raindrops (animated fall) */}
      {isRain && (
        <g fill={`url(#drop-${uid})`}>
          <path
            d="M22.5 46.5C22.5 46.5 19.6 50.4 19.6 52.3C19.6 53.9 20.9 55.2 22.5 55.2C24.1 55.2 25.4 53.9 25.4 52.3C25.4 50.4 22.5 46.5 22.5 46.5Z"
            className="icon-rain-drop"
          />
          <path
            d="M31.5 48.5C31.5 48.5 28.6 52.4 28.6 54.3C28.6 55.9 29.9 57.2 31.5 57.2C33.1 57.2 34.4 55.9 34.4 54.3C34.4 52.4 31.5 48.5 31.5 48.5Z"
            className="icon-rain-drop"
            style={{ animationDelay: "0.35s" }}
          />
          <path
            d="M40.5 46.5C40.5 46.5 37.6 50.4 37.6 52.3C37.6 53.9 38.9 55.2 40.5 55.2C42.1 55.2 43.4 53.9 43.4 52.3C43.4 50.4 40.5 46.5 40.5 46.5Z"
            className="icon-rain-drop"
            style={{ animationDelay: "0.7s" }}
          />
        </g>
      )}

      {/* Fog mist bars */}
      {condition === "fog" && (
        <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" opacity="0.82">
          <line x1="15" y1="49" x2="47" y2="49" />
          <line x1="20" y1="55" x2="42" y2="55" />
        </g>
      )}

      {/* 3D Gold Thunder Bolt */}
      {isThunder && (
        <path
          d="M32.5 41L25.5 52H31.5L29 61L39.5 48.5H33.2L36 41H32.5Z"
          fill={`url(#bolt-${uid})`}
          stroke="#FEF9C3"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

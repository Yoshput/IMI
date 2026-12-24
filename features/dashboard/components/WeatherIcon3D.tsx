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
 * Soft 3D-style glossy weather icon matching the serene dashboard weather card.
 * Pure SVG with gradients and gentle CSS animation.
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
        <radialGradient id={`sun-${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF5B8" />
          <stop offset="55%" stopColor="#FFD24C" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>

        <radialGradient id={`moon-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFDF0" />
          <stop offset="60%" stopColor="#E6E1C5" />
          <stop offset="100%" stopColor="#B8C2C8" />
        </radialGradient>

        <linearGradient id={`cloud-main-${uid}`} x1="12" y1="14" x2="50" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isRain || isThunder ? "#FFFFFF" : "#FFFFFF"} />
          <stop offset="58%" stopColor={isRain || isThunder ? "#EEF3F7" : "#F3F7F9"} />
          <stop offset="100%" stopColor={isRain || isThunder ? "#D4DFE8" : "#DDE7EE"} />
        </linearGradient>

        <linearGradient id={`cloud-back-${uid}`} x1="20" y1="12" x2="52" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8EFF5" />
          <stop offset="100%" stopColor="#CBD8E3" />
        </linearGradient>

        <filter id={`soft-shadow-${uid}`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#64748B" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Sun sphere with gentle halo */}
      {showSun && (
        <g>
          <circle
            cx={showCloud ? 40 : 32}
            cy={showCloud ? 22 : 32}
            r={showCloud ? 15 : 22}
            fill="rgba(255, 210, 76, 0.24)"
          />
          <circle
            cx={showCloud ? 40 : 32}
            cy={showCloud ? 22 : 32}
            r={showCloud ? 11.5 : 15.5}
            fill={`url(#sun-${uid})`}
          />
        </g>
      )}

      {/* Crescent Moon */}
      {showMoon && (
        <g>
          <circle
            cx={showCloud ? 41 : 32}
            cy={showCloud ? 21 : 32}
            r={showCloud ? 14 : 20}
            fill="rgba(230, 225, 197, 0.22)"
          />
          <path
            d={
              showCloud
                ? "M44 12.5A10 10 0 1 0 50.5 29.5A8 8 0 1 1 44 12.5Z"
                : "M35 16A15 15 0 1 0 46 42.5A12 12 0 1 1 35 16Z"
            }
            fill={`url(#moon-${uid})`}
          />
        </g>
      )}

      {/* Subtle back cloud puff for extra cloudy / rain */}
      {(condition === "cloudy" || isRain || isThunder || condition === "fog") && (
        <path
          d="M25 32C25 26 29.6 21.5 35.5 21.5C39.8 21.5 43.4 23.9 45.1 27.4C45.9 27.2 46.7 27 47.6 27C52.2 27 56 30.6 56 35.2C56 39.7 52.3 43.2 47.8 43.2H29.5C27 43.2 25 41.2 25 38.7V32Z"
          fill={`url(#cloud-back-${uid})`}
          opacity="0.7"
        />
      )}

      {/* Soft glossy 3D main cloud */}
      {showCloud && (
        <g filter={`url(#soft-shadow-${uid})`}>
          <path
            d="M17.5 44C12.8 44 9 40.3 9 35.6C9 31.3 12.2 27.8 16.4 27.3C17.9 21.3 23.3 17 29.7 17C36.6 17 42.3 22 43.3 28.6C43.7 28.5 44.1 28.5 44.5 28.5C49.2 28.5 53 32.1 53 36.5C53 40.7 49.6 44 45.2 44H17.5Z"
            fill={`url(#cloud-main-${uid})`}
          />
          {/* Subtle top glossy highlight */}
          <ellipse cx="28" cy="24" rx="8" ry="3.5" fill="white" opacity="0.55" />
        </g>
      )}

      {/* Animated Rain Drops (matching screenshot style: 3 crisp blue vertical pill drops) */}
      {isRain && (
        <g fill="#5CA8E6">
          <rect x="21" y="47" width="3.2" height="7" rx="1.6" className="icon-rain-drop" />
          <rect
            x="30"
            y="49"
            width="3.2"
            height="7.5"
            rx="1.6"
            className="icon-rain-drop"
            style={{ animationDelay: "0.35s" }}
          />
          <rect
            x="39"
            y="47"
            width="3.2"
            height="7"
            rx="1.6"
            className="icon-rain-drop"
            style={{ animationDelay: "0.7s" }}
          />
        </g>
      )}

      {/* Fog mist bars */}
      {condition === "fog" && (
        <g stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" opacity="0.8">
          <line x1="16" y1="49" x2="46" y2="49" />
          <line x1="21" y1="54.5" x2="42" y2="54.5" />
        </g>
      )}

      {/* Thunder bolt */}
      {isThunder && (
        <path
          d="M32 42L26 52H31.5L29.5 60L38 48.5H32.5L35 42H32Z"
          fill="#F59E0B"
          stroke="#FEF3C7"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

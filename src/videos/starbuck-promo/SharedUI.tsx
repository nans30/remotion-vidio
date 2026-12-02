import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "./constants";

export const BrandEmblem: React.FC<{ size?: number; ringColor?: string }> = ({
  size = 110,
  ringColor = COLORS.creamPaper,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle
      cx="50"
      cy="50"
      r="46"
      fill={COLORS.vividEmerald}
      stroke={ringColor}
      strokeWidth="4"
    />
    <circle
      cx="50"
      cy="50"
      r="36"
      fill="none"
      stroke={COLORS.citrusLime}
      strokeWidth="1.8"
      strokeDasharray="4 4"
      opacity="0.7"
    />
    <path
      d="M50 22L56.5 39.2L74.8 40.5L60.6 52.1L65.1 69.8L50 59.8L34.9 69.8L39.4 52.1L25.2 40.5L43.5 39.2L50 22Z"
      fill={COLORS.creamPaper}
    />
  </svg>
);

export const TickerStrip: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  speed?: number;
  reverse?: boolean;
  rotate?: number;
}> = ({
  text,
  bg = COLORS.citrusLime,
  color = COLORS.deepPine,
  speed = 4.2,
  reverse = false,
  rotate = 0,
}) => {
  const frame = useCurrentFrame();
  const shift = (frame * speed) % 900;
  const x = reverse ? -900 + shift : -shift;
  const repeated = Array(6).fill(text).join("   ★   ");

  return (
    <div
      style={{
        width: "120%",
        marginLeft: "-10%",
        backgroundColor: bg,
        color,
        padding: "16px 0",
        overflow: "hidden",
        transform: `rotate(${rotate}deg)`,
        borderTop: `2px solid ${COLORS.deepPine}`,
        borderBottom: `2px solid ${COLORS.deepPine}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
      }}
    >
      <div
        style={{
          display: "flex",
          whiteSpace: "nowrap",
          transform: `translateX(${x}px)`,
          fontFamily: FONTS.display,
          fontSize: 32,
          fontWeight: 900,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {repeated}
      </div>
    </div>
  );
};

interface DrinkVisual {
  topColor: string;
  bottomColor: string;
  syrupColor: string;
  drizzleColor: string;
  hasNutCrumble?: boolean;
}

const DRINK_VISUALS: Record<string, DrinkVisual> = {
  "mocha-frapp": {
    topColor: "#6B3E26",
    bottomColor: "#2E1408",
    syrupColor: "#1E0B04",
    drizzleColor: "#3B1A0B",
  },
  "caramel-latte": {
    topColor: "#D9933B",
    bottomColor: "#8F4E12",
    syrupColor: "#B86314",
    drizzleColor: "#C97218",
  },
  "hazelnut-brew": {
    topColor: "#7A5233",
    bottomColor: "#2E1B0E",
    syrupColor: "#4A2B15",
    drizzleColor: "#A67546",
    hasNutCrumble: true,
  },
};

const MILK_COLORS: Record<string, string> = {
  whole: "#FFFFFF",
  oat: "#EFE0C4",
  almond: "#E6D4B8",
};

export const AnimatedCustomCup: React.FC<{
  baseId: string;
  milkId: string;
  sweetness: "Standard Syrup" | "Half Sweet" | "Unsweetened";
  toppingId: "whip" | "foam" | "none";
  popTriggerFrame: number;
}> = ({ baseId, milkId, sweetness, toppingId, popTriggerFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drink = DRINK_VISUALS[baseId] ?? DRINK_VISUALS["mocha-frapp"];
  const milkColor = MILK_COLORS[milkId] ?? "#FFFFFF";
  const syrupOpacity =
    sweetness === "Standard Syrup" ? 0.85 : sweetness === "Half Sweet" ? 0.45 : 0;

  const popScale = spring({
    frame: Math.max(0, frame - popTriggerFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
    from: 0.92,
    to: 1,
  });

  const floatY = Math.sin(frame * 0.1) * 7;
  const swirlShift = Math.sin(frame * 0.14) * 5;
  const iceBob = Math.cos(frame * 0.12) * 3;

  return (
    <div
      style={{
        transform: `translateY(${floatY}px) scale(${popScale})`,
        filter: "drop-shadow(0 28px 42px rgba(0, 0, 0, 0.45))",
      }}
    >
      <svg viewBox="0 0 180 230" width={360} height={460}>
        <defs>
          <linearGradient id="promo-drink-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={drink.topColor} />
            <stop offset="100%" stopColor={drink.bottomColor} />
          </linearGradient>
          <clipPath id="promo-cup-body">
            <path d="M40 72H140L128 202C127.4 208.5 122 213 115.5 213H64.5C58 213 52.6 208.5 52 202L40 72Z" />
          </clipPath>
        </defs>

        {/* Signature Green Straw */}
        <rect
          x="86"
          y="10"
          width="9"
          height="72"
          rx="4.5"
          fill={COLORS.vividEmerald}
          transform="rotate(6 90 46)"
        />

        {/* Whipped Cream */}
        {toppingId === "whip" && (
          <g>
            <path
              d="M52 72C48 56 62 46 74 44C76 32 98 28 106 42C120 44 132 56 128 72Z"
              fill="#FFFDF7"
              stroke="#E8DFCF"
              strokeWidth="1.5"
            />
            <path
              d="M64 64C74 58 102 58 114 64"
              fill="none"
              stroke="#EAE0CE"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M62 66C70 50 82 54 90 42C98 54 110 48 118 66"
              fill="none"
              stroke={drink.drizzleColor}
              strokeWidth="3"
              strokeLinecap="round"
              opacity={sweetness === "Unsweetened" ? 0.35 : 0.9}
            />
          </g>
        )}

        {/* Dome Lid */}
        <path
          d="M40 72C40 42 62 28 90 28C118 28 140 42 140 72"
          fill="rgba(255, 255, 255, 0.1)"
          stroke={COLORS.creamPaper}
          strokeWidth="3"
        />

        {/* Liquid Body */}
        <g clipPath="url(#promo-cup-body)">
          <rect x="34" y="72" width="112" height="148" fill="url(#promo-drink-grad)" />

          {/* Milk Swirl */}
          <path
            d={`M34 ${114 + swirlShift}C62 ${100 - swirlShift} 96 ${130 + swirlShift} 146 108V140C100 160 62 132 34 146Z`}
            fill={milkColor}
            opacity="0.54"
          />
          <path
            d={`M34 ${156 - swirlShift}C72 142 106 168 146 150V172C108 188 70 166 34 178Z`}
            fill={milkColor}
            opacity="0.35"
          />

          {/* Syrup */}
          {syrupOpacity > 0 && (
            <g opacity={syrupOpacity}>
              <path
                d="M46 184C68 198 112 198 134 184L130 214H50Z"
                fill={drink.syrupColor}
              />
              <path
                d="M44 96Q62 114 48 138M136 102Q118 122 132 148"
                fill="none"
                stroke={drink.syrupColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Ice Cubes */}
          <g fill="#FFFFFF" opacity={0.28} transform={`translate(0, ${iceBob})`}>
            <rect x="54" y="84" width="22" height="20" rx="4" transform="rotate(-12 65 94)" />
            <rect x="96" y="88" width="24" height="20" rx="4" transform="rotate(14 108 98)" />
            <rect x="74" y="102" width="20" height="18" rx="4" transform="rotate(6 84 111)" />
          </g>

          {/* Cold Foam Cap */}
          {toppingId === "foam" && (
            <g>
              <rect x="34" y="72" width="112" height="28" fill="#FAF4E8" />
              <path
                d="M34 98Q62 106 90 98T146 98V106H34Z"
                fill="#FAF4E8"
                opacity="0.92"
              />
              <circle cx="64" cy="84" r="2.2" fill="#E6DBC6" />
              <circle cx="108" cy="82" r="2.8" fill="#E6DBC6" />
              <circle cx="88" cy="88" r="1.8" fill="#E6DBC6" />
            </g>
          )}
        </g>

        {/* Glass Outline & Rim */}
        <path
          d="M40 72H140L128 202C127.4 208.5 122 213 115.5 213H64.5C58 213 52.6 208.5 52 202L40 72Z"
          fill="none"
          stroke={COLORS.creamPaper}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <rect x="33" y="68" width="114" height="8" rx="4" fill={COLORS.creamPaper} />

        {/* Center Brand Emblem */}
        <circle
          cx="90"
          cy="146"
          r="19"
          fill={COLORS.vividEmerald}
          stroke={COLORS.creamPaper}
          strokeWidth="2.4"
        />
        <path
          d="M90 135L92.5 141.8L99.5 142.4L94.2 147L95.8 153.8L90 150L84.2 153.8L85.8 147L80.5 142.4L87.5 141.8L90 135Z"
          fill={COLORS.creamPaper}
        />
      </svg>
    </div>
  );
};

export const DiagonalWipe: React.FC<{
  triggerFrame: number;
  color?: string;
}> = ({ triggerFrame, color = COLORS.citrusLime }) => {
  const frame = useCurrentFrame();
  const local = frame - triggerFrame;
  if (local < -8 || local > 14) return null;

  const progress = interpolate(local, [-8, 3, 14], [-130, 0, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: -240,
        backgroundColor: color,
        transform: `translateX(${progress}%) skewX(-14deg)`,
        zIndex: 90,
        pointerEvents: "none",
        boxShadow: "0 0 60px rgba(0,0,0,0.28)",
      }}
    />
  );
};

import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BRANCH_CITIES,
  CAFE_PASSES,
  COLORS,
  CRAFT_PILLARS,
  FONTS,
  PROMO_DRINKS,
} from "./constants";
import { AnimatedCustomCup, BrandEmblem, TickerStrip } from "./SharedUI";

/* ============================================================
   SCENE 1: KINETIC BRAND INTRO & HOOK (frames 0 - 96)
============================================================ */
export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const emblemScale = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 11, stiffness: 180 },
  });

  const ring1 = interpolate(frame, [6, 54], [0.7, 2.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ring1Op = interpolate(frame, [6, 22, 54], [0, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleY1 = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 170 },
    from: 180,
    to: 0,
  });

  const titleY2 = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 170 },
    from: 180,
    to: 0,
  });

  const scriptOp = interpolate(frame, [32, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scriptY = interpolate(frame, [32, 48], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pillScale = spring({
    frame: Math.max(0, frame - 44),
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  const bgGlow = 1 + Math.sin(frame * 0.08) * 0.06;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, ${COLORS.vividEmerald} 0%, ${COLORS.richForest} 44%, ${COLORS.deepPine} 100%)`,
        overflow: "hidden",
        fontFamily: FONTS.body,
      }}
    >
      {/* Subtle editorial grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,253,238,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,253,238,0.05) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          transform: `scale(${bgGlow})`,
        }}
      />

      {/* Top Ticker */}
      <div style={{ position: "absolute", top: 76, left: 0, right: 0 }}>
        <TickerStrip
          text="HANDCRAFTED FRAPPUCCINO • EDITORIAL STOREFRONT • LIVE CUP CUSTOMIZER"
          bg={COLORS.citrusLime}
          color={COLORS.deepPine}
          speed={4.5}
          rotate={-2}
        />
      </div>

      {/* Center Hero Composition */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 64px",
        }}
      >
        {/* Expanding ring + Emblem */}
        <div
          style={{
            position: "relative",
            width: 200,
            height: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 42,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 190,
              height: 190,
              borderRadius: "50%",
              border: `3px solid ${COLORS.citrusLime}`,
              transform: `scale(${ring1})`,
              opacity: ring1Op,
            }}
          />
          <div style={{ transform: `scale(${emblemScale})` }}>
            <BrandEmblem size={172} />
          </div>
        </div>

        {/* Masked Kinetic Title */}
        <div style={{ overflow: "hidden", lineHeight: 0.88 }}>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 186,
              fontWeight: 900,
              color: COLORS.creamPaper,
              letterSpacing: "-0.02em",
              transform: `translateY(${titleY1}px)`,
              textShadow: "0 14px 40px rgba(0,0,0,0.35)",
            }}
          >
            STARBUCKS
          </div>
        </div>
        <div style={{ overflow: "hidden", lineHeight: 0.9, marginTop: 6 }}>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 138,
              fontWeight: 800,
              color: COLORS.citrusLime,
              letterSpacing: "0.06em",
              transform: `translateY(${titleY2}px)`,
            }}
          >
            COFFEE APP
          </div>
        </div>

        {/* Script Tagline */}
        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 66,
            fontWeight: 700,
            color: COLORS.mintMist,
            marginTop: 26,
            opacity: scriptOp,
            transform: `translateY(${scriptY}px)`,
          }}
        >
          Crafted Fresh. Styled Bold.
        </div>

        {/* Feature Pill */}
        <div
          style={{
            marginTop: 52,
            transform: `scale(${pillScale})`,
            backgroundColor: "rgba(255, 253, 238, 0.12)",
            border: `2px solid ${COLORS.citrusLime}`,
            borderRadius: 999,
            padding: "18px 42px",
            color: COLORS.creamPaper,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          EDITORIAL MENU • 2026 EXPERIENCE
        </div>
      </div>

      {/* Bottom Ticker */}
      <div style={{ position: "absolute", bottom: 86, left: 0, right: 0 }}>
        <TickerStrip
          text="SMALL-BATCH ROAST • CAFE PASSES • ORDER AHEAD • 6 FLAGSHIP BRANCHES"
          bg={COLORS.deepPine}
          color={COLORS.citrusLime}
          speed={4.0}
          reverse
          rotate={2}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 2: SIGNATURE DRINKS POSTER CAROUSEL (frames 0 - 140 local)
============================================================ */
export const Scene2Drinks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 4 drinks over 135 frames (~33 frames each)
  const slotDuration = 33;
  const activeIdx = Math.min(
    PROMO_DRINKS.length - 1,
    Math.floor(frame / slotDuration)
  );
  const localF = frame - activeIdx * slotDuration;
  const drink = PROMO_DRINKS[activeIdx];

  const cardEnter = spring({
    frame: localF,
    fps,
    config: { damping: 13, stiffness: 190 },
  });

  const imgScale = interpolate(localF, [0, slotDuration], [1.14, 1.0], {
    extrapolateRight: "clamp",
  });

  const cardRotate = interpolate(cardEnter, [0, 1], [activeIdx % 2 === 0 ? -7 : 7, 0]);
  const cardY = interpolate(cardEnter, [0, 1], [120, 0]);

  const bgTextX = -(frame * 3.2) % 1200;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.creamPaper,
        overflow: "hidden",
        fontFamily: FONTS.body,
      }}
    >
      {/* Giant kinetic watermark behind card */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          whiteSpace: "nowrap",
          fontFamily: FONTS.display,
          fontSize: 280,
          fontWeight: 900,
          color: "rgba(7, 102, 83, 0.08)",
          transform: `translateX(${bgTextX}px)`,
          letterSpacing: "-0.02em",
          userSelect: "none",
        }}
      >
        SIGNATURE BLENDS • HANDCRAFTED • SIGNATURE BLENDS •
      </div>

      {/* Top Editorial Header */}
      <div
        style={{
          position: "absolute",
          top: 76,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.script,
              fontSize: 50,
              color: COLORS.vividEmerald,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            Signature Menu
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 82,
              fontWeight: 900,
              color: COLORS.deepPine,
              lineHeight: 0.94,
            }}
          >
            HANDCRAFTED POURS
          </div>
        </div>

        {/* Counter badge 01/04 */}
        <div
          style={{
            backgroundColor: COLORS.deepPine,
            color: COLORS.citrusLime,
            fontFamily: FONTS.display,
            fontSize: 44,
            fontWeight: 900,
            padding: "14px 28px",
            borderRadius: 20,
            letterSpacing: "0.06em",
          }}
        >
          0{activeIdx + 1} / 04
        </div>
      </div>

      {/* Main Poster Card */}
      <div
        style={{
          position: "absolute",
          top: 278,
          left: 64,
          right: 64,
          bottom: 150,
          backgroundColor: drink.accentBg,
          borderRadius: 46,
          padding: 36,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${cardY}px) rotate(${cardRotate}deg) scale(${interpolate(cardEnter, [0, 1], [0.92, 1])})`,
          boxShadow: "0 34px 70px rgba(6, 35, 29, 0.28)",
          border: `4px solid ${COLORS.deepPine}`,
        }}
      >
        {/* Framed Drink Photo */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 820,
            borderRadius: 32,
            overflow: "hidden",
            border: `3px solid rgba(255,253,238,0.22)`,
          }}
        >
          <Img
            src={staticFile(drink.image)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${imgScale})`,
            }}
          />

          {/* Floating Price Pill */}
          <div
            style={{
              position: "absolute",
              top: 28,
              right: 28,
              backgroundColor: COLORS.citrusLime,
              color: COLORS.deepPine,
              fontFamily: FONTS.display,
              fontSize: 64,
              fontWeight: 900,
              padding: "10px 30px",
              borderRadius: 24,
              boxShadow: "0 12px 28px rgba(0,0,0,0.3)",
              border: `3px solid ${COLORS.deepPine}`,
            }}
          >
            {drink.price}
          </div>

          {/* Floating Calorie Tag */}
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: 24,
              backgroundColor: "rgba(6, 35, 29, 0.84)",
              color: COLORS.creamPaper,
              fontSize: 24,
              fontWeight: 700,
              padding: "10px 22px",
              borderRadius: 999,
              letterSpacing: "0.08em",
            }}
          >
            GRANDE 16 OZ • {drink.calories}
          </div>
        </div>

        {/* Drink Typography & Ingredient Chips */}
        <div style={{ paddingTop: 28 }}>
          <div
            style={{
              color: COLORS.citrusLime,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "0.16em",
              marginBottom: 8,
            }}
          >
            {drink.subtitle}
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 102,
              fontWeight: 900,
              color: COLORS.creamPaper,
              lineHeight: 0.92,
              letterSpacing: "-0.01em",
            }}
          >
            {drink.shortName}
          </div>
          <div
            style={{
              color: COLORS.mintMist,
              fontSize: 30,
              fontWeight: 500,
              marginTop: 8,
              opacity: 0.92,
            }}
          >
            {drink.name}
          </div>

          {/* Spec Pills */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              marginTop: 28,
            }}
          >
            {drink.specs.map((spec, i) => {
              const chipPop = spring({
                frame: Math.max(0, localF - 4 - i * 3),
                fps,
                config: { damping: 14, stiffness: 200 },
              });
              return (
                <div
                  key={spec}
                  style={{
                    backgroundColor: COLORS.mintMist,
                    color: COLORS.deepPine,
                    fontSize: 24,
                    fontWeight: 700,
                    padding: "12px 24px",
                    borderRadius: 999,
                    transform: `scale(${chipPop})`,
                  }}
                >
                  {spec}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Progress Dots */}
      <div
        style={{
          position: "absolute",
          bottom: 64,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 18,
        }}
      >
        {PROMO_DRINKS.map((d, i) => (
          <div
            key={d.id}
            style={{
              width: i === activeIdx ? 72 : 20,
              height: 20,
              borderRadius: 999,
              backgroundColor:
                i === activeIdx ? COLORS.vividEmerald : "rgba(6,35,29,0.22)",
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 3: LIVE CUP CUSTOMIZER SHOWCASE (frames 0 - 126 local)
============================================================ */
export const Scene3Customizer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Interactive steps triggered at frames 24, 48, 72, 95
  const step = frame < 24 ? 0 : frame < 48 ? 1 : frame < 72 ? 2 : frame < 95 ? 3 : 4;

  const baseId = step >= 1 ? "caramel-latte" : "mocha-frapp";
  const milkId = step >= 2 ? "oat" : "whole";
  const sweetness = step >= 3 ? "Half Sweet" : "Standard Syrup";
  const toppingId = step >= 4 ? "foam" : "whip";

  const price =
    (baseId === "caramel-latte" ? 6.25 : 6.45) +
    (milkId === "oat" ? 0.75 : 0) +
    (toppingId === "foam" ? 1.0 : 0);

  const popTrigger = step === 0 ? 0 : step === 1 ? 24 : step === 2 ? 48 : step === 3 ? 72 : 95;

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const ctaPulse = step >= 4 ? 1 + Math.sin((frame - 95) * 0.35) * 0.04 : 1;

  const rows = [
    {
      label: "BASE BLEND",
      options: [
        { text: "Mocha Frapp", active: baseId === "mocha-frapp" },
        { text: "Caramel Latte", active: baseId === "caramel-latte" },
      ],
    },
    {
      label: "MILK CHOICE",
      options: [
        { text: "Whole Milk", active: milkId === "whole" },
        { text: "Oat Milk +$0.75", active: milkId === "oat" },
      ],
    },
    {
      label: "SWEETNESS",
      options: [
        { text: "Standard", active: sweetness === "Standard Syrup" },
        { text: "Half Sweet", active: sweetness === "Half Sweet" },
      ],
    },
    {
      label: "TOPPING",
      options: [
        { text: "Whipped Cream", active: toppingId === "whip" },
        { text: "Cold Foam +$1.00", active: toppingId === "foam" },
      ],
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, ${COLORS.vividEmerald} 0%, ${COLORS.richForest} 42%, ${COLORS.deepPine} 100%)`,
        padding: "84px 64px",
        fontFamily: FONTS.body,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
      <div
        style={{
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-40, 0])}px)`,
          opacity: headerEnter,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 54,
            color: COLORS.citrusLime,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          Interactive Feature
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 108,
            fontWeight: 900,
            color: COLORS.creamPaper,
            lineHeight: 0.9,
          }}
        >
          LIVE CUP CUSTOMIZER
        </div>
      </div>

      {/* Live Cup Preview Stage */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(6, 35, 29, 0.55)",
          border: `2px solid rgba(227, 239, 38, 0.35)`,
          borderRadius: 42,
          padding: "28px 36px",
          position: "relative",
        }}
      >
        {/* Live badge */}
        <div
          style={{
            position: "absolute",
            top: 26,
            left: 28,
            display: "flex",
            alignItems: "center",
            gap: 10,
            backgroundColor: "rgba(227, 239, 38, 0.16)",
            border: `1.5px solid ${COLORS.citrusLime}`,
            borderRadius: 999,
            padding: "8px 18px",
            color: COLORS.citrusLime,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.1em",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: COLORS.citrusLime,
            }}
          />
          LIVE PREVIEW
        </div>

        {/* Live Price */}
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 28,
            fontFamily: FONTS.display,
            fontSize: 64,
            fontWeight: 900,
            color: COLORS.citrusLime,
          }}
        >
          ${price.toFixed(2)}
        </div>

        <AnimatedCustomCup
          baseId={baseId}
          milkId={milkId}
          sweetness={sweetness}
          toppingId={toppingId}
          popTriggerFrame={popTrigger}
        />

        <div
          style={{
            marginTop: 8,
            color: COLORS.mintMist,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "0.04em",
          }}
        >
          {baseId === "caramel-latte" ? "Caramel Ribbon Latte" : "Mocha Frappuccino"} •{" "}
          {milkId === "oat" ? "Oat Milk" : "Whole Milk"} • {sweetness}
        </div>
      </div>

      {/* Option Selector Controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {rows.map((row) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "rgba(255, 253, 238, 0.08)",
              borderRadius: 24,
              padding: "16px 22px",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 30,
                fontWeight: 800,
                color: COLORS.mintMist,
                letterSpacing: "0.08em",
                width: 230,
              }}
            >
              {row.label}
            </div>
            <div style={{ display: "flex", gap: 14, flex: 1, justifyContent: "flex-end" }}>
              {row.options.map((opt) => (
                <div
                  key={opt.text}
                  style={{
                    padding: "14px 26px",
                    borderRadius: 999,
                    fontSize: 24,
                    fontWeight: 700,
                    backgroundColor: opt.active
                      ? COLORS.citrusLime
                      : "rgba(6, 35, 29, 0.65)",
                    color: opt.active ? COLORS.deepPine : COLORS.creamPaper,
                    border: `2px solid ${
                      opt.active ? COLORS.citrusLime : "rgba(255,253,238,0.22)"
                    }`,
                    boxShadow: opt.active
                      ? "0 8px 22px rgba(227, 239, 38, 0.35)"
                      : "none",
                  }}
                >
                  {opt.text}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add to Bag Button */}
      <div
        style={{
          backgroundColor: COLORS.citrusLime,
          color: COLORS.deepPine,
          borderRadius: 999,
          padding: "26px 40px",
          textAlign: "center",
          fontFamily: FONTS.display,
          fontSize: 48,
          fontWeight: 900,
          letterSpacing: "0.08em",
          transform: `scale(${ctaPulse})`,
          boxShadow: "0 18px 40px rgba(227, 239, 38, 0.32)",
        }}
      >
        ADD CUSTOM CUP TO BAG — ${price.toFixed(2)}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 4: FULL MENU & CRAFT PILLARS (frames 0 - 96 local)
============================================================ */
export const Scene4MenuCraft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const categories = ["All Menu", "Drinks", "Food", "At Home", "Merchandise"];
  const typedText = "Cold Brew";
  const chars = Math.min(
    typedText.length,
    Math.max(0, Math.floor((frame - 10) / 3))
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.creamPaper,
        padding: "88px 64px",
        fontFamily: FONTS.body,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
      <div>
        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 54,
            color: COLORS.vividEmerald,
            fontWeight: 700,
          }}
        >
          Smart Storefront
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 108,
            fontWeight: 900,
            color: COLORS.deepPine,
            lineHeight: 0.9,
          }}
        >
          INSTANT MENU &amp; CRAFT
        </div>
      </div>

      {/* Category Pills + Animated Search Bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {categories.map((cat, idx) => {
            const s = spring({
              frame: Math.max(0, frame - idx * 3),
              fps,
              config: { damping: 14, stiffness: 200 },
            });
            const isActive = idx === 1;
            return (
              <div
                key={cat}
                style={{
                  transform: `scale(${s})`,
                  backgroundColor: isActive ? COLORS.deepPine : COLORS.mintMist,
                  color: isActive ? COLORS.citrusLime : COLORS.deepPine,
                  fontSize: 28,
                  fontWeight: 700,
                  padding: "16px 32px",
                  borderRadius: 999,
                  border: `2px solid ${COLORS.deepPine}`,
                }}
              >
                {cat}
              </div>
            );
          })}
        </div>

        {/* Animated Search Input */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: `3px solid ${COLORS.deepPine}`,
            borderRadius: 26,
            padding: "24px 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 12px 26px rgba(6,35,29,0.08)",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 600, color: COLORS.deepPine }}>
            🔍 &nbsp;{typedText.slice(0, chars)}
            <span style={{ opacity: frame % 14 < 7 ? 1 : 0, color: COLORS.vividEmerald }}>
              |
            </span>
          </div>
          <div
            style={{
              backgroundColor: COLORS.citrusLime,
              color: COLORS.deepPine,
              fontSize: 22,
              fontWeight: 800,
              padding: "10px 22px",
              borderRadius: 999,
            }}
          >
            INSTANT FILTER
          </div>
        </div>
      </div>

      {/* 4 Craft Pillars 2x2 Bento Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
      >
        {CRAFT_PILLARS.map((pillar, i) => {
          const pScale = spring({
            frame: Math.max(0, frame - 14 - i * 8),
            fps,
            config: { damping: 13, stiffness: 185 },
          });
          const isDark = i === 0 || i === 3;
          return (
            <div
              key={pillar.num}
              style={{
                backgroundColor: isDark ? COLORS.deepPine : COLORS.mintMist,
                color: isDark ? COLORS.creamPaper : COLORS.deepPine,
                borderRadius: 34,
                padding: "36px 32px",
                border: `3px solid ${COLORS.deepPine}`,
                transform: `scale(${pScale})`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: 370,
                boxShadow: "0 16px 34px rgba(6,35,29,0.12)",
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 60,
                  fontWeight: 900,
                  color: isDark ? COLORS.citrusLime : COLORS.vividEmerald,
                  lineHeight: 1,
                }}
              >
                {pillar.num}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 46,
                    fontWeight: 900,
                    lineHeight: 0.98,
                    marginBottom: 14,
                  }}
                >
                  {pillar.title}
                </div>
                <div
                  style={{
                    fontSize: 25,
                    lineHeight: 1.4,
                    opacity: isDark ? 0.88 : 0.92,
                  }}
                >
                  {pillar.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dark/Light Theme Pill */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 20,
          alignItems: "center",
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.deepPine,
            color: COLORS.creamPaper,
            padding: "16px 34px",
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          🌙 DARK EDITORIAL MODE
        </div>
        <div
          style={{
            backgroundColor: COLORS.citrusLime,
            color: COLORS.deepPine,
            padding: "16px 34px",
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 800,
            border: `2px solid ${COLORS.deepPine}`,
          }}
        >
          ☀️ CREAM PAPER MODE
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 5: CAFE PASSES — TICKET CARDS (frames 0 - 96 local)
============================================================ */
export const Scene5Passes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${COLORS.vividEmerald} 0%, ${COLORS.richForest} 50%, ${COLORS.deepPine} 100%)`,
        padding: "88px 64px",
        fontFamily: FONTS.body,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 58,
            color: COLORS.citrusLime,
            fontWeight: 700,
          }}
        >
          Sip More, Save Every Day
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 124,
            fontWeight: 900,
            color: COLORS.creamPaper,
            lineHeight: 0.88,
          }}
        >
          CAFE PASSES
        </div>
      </div>

      {/* Ticket Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        {CAFE_PASSES.map((pass, idx) => {
          const enter = spring({
            frame: Math.max(0, frame - 8 - idx * 14),
            fps,
            config: { damping: 13, stiffness: 170 },
          });
          const slideX = interpolate(enter, [0, 1], [idx === 0 ? -240 : 240, 0]);
          const isLight = pass.theme === "light";

          return (
            <div
              key={pass.name}
              style={{
                position: "relative",
                backgroundColor: isLight ? COLORS.creamPaper : COLORS.deepPine,
                color: isLight ? COLORS.deepPine : COLORS.creamPaper,
                borderRadius: 40,
                padding: "44px 46px",
                border: `4px solid ${isLight ? COLORS.deepPine : COLORS.citrusLime}`,
                transform: `translateX(${slideX}px) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
                boxShadow: "0 28px 60px rgba(0,0,0,0.35)",
              }}
            >
              {/* Ticket side notches */}
              <div
                style={{
                  position: "absolute",
                  left: -22,
                  top: "50%",
                  marginTop: -22,
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: COLORS.richForest,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: -22,
                  top: "50%",
                  marginTop: -22,
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: COLORS.richForest,
                }}
              />

              {/* Top row */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  borderBottom: `2px dashed ${
                    isLight ? "rgba(6,35,29,0.25)" : "rgba(227,239,38,0.35)"
                  }`,
                  paddingBottom: 24,
                  marginBottom: 24,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 74,
                      fontWeight: 900,
                      lineHeight: 0.92,
                      color: isLight ? COLORS.deepPine : COLORS.citrusLime,
                    }}
                  >
                    {pass.name}
                  </div>
                  <div style={{ fontSize: 26, marginTop: 8, opacity: 0.85 }}>
                    {pass.tagline}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 88,
                      fontWeight: 900,
                      lineHeight: 0.85,
                    }}
                  >
                    {pass.price}
                  </div>
                  <div style={{ fontSize: 22, opacity: 0.78 }}>{pass.cadence}</div>
                </div>
              </div>

              {/* Perks */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {pass.perks.map((perk) => (
                  <div
                    key={perk}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      fontSize: 27,
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        color: isLight ? COLORS.vividEmerald : COLORS.citrusLime,
                        fontSize: 30,
                      }}
                    >
                      ✦
                    </span>
                    <span>{perk}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          textAlign: "center",
          color: COLORS.mintMist,
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "0.08em",
        }}
      >
        PRIORITY MOBILE PICKUP • PAUSE OR CANCEL ANYTIME
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 6: BRANCH LOCATIONS + FINAL CTA OUTRO (frames 0 - 75 local)
============================================================ */
export const Scene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const emblemScale = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  const headlineEnter = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const ctaScale = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 11, stiffness: 190 },
  });

  const glowPulse = 1 + Math.sin(frame * 0.16) * 0.08;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${COLORS.vividEmerald} 0%, ${COLORS.deepPine} 72%)`,
        overflow: "hidden",
        fontFamily: FONTS.body,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "90px 0",
      }}
    >
      {/* Top Branch Cities Ticker */}
      <TickerStrip
        text={BRANCH_CITIES.join("   •   ")}
        bg={COLORS.citrusLime}
        color={COLORS.deepPine}
        speed={4.8}
      />

      {/* Center Finale */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "0 72px",
        }}
      >
        <div
          style={{
            transform: `scale(${emblemScale})`,
            marginBottom: 42,
            filter: "drop-shadow(0 0 42px rgba(227, 239, 38, 0.35))",
          }}
        >
          <BrandEmblem size={196} />
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 148,
            fontWeight: 900,
            color: COLORS.creamPaper,
            lineHeight: 0.9,
            transform: `translateY(${interpolate(headlineEnter, [0, 1], [60, 0])}px)`,
            opacity: headlineEnter,
          }}
        >
          HANDCRAFTED
          <br />
          <span style={{ color: COLORS.citrusLime }}>TO ORDER.</span>
        </div>

        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 64,
            color: COLORS.mintMist,
            marginTop: 28,
            opacity: headlineEnter,
          }}
        >
          Your cup, your way — in one tap.
        </div>

        {/* Glowing CTA Pill */}
        <div
          style={{
            marginTop: 64,
            transform: `scale(${ctaScale * glowPulse})`,
            backgroundColor: COLORS.citrusLime,
            color: COLORS.deepPine,
            fontFamily: FONTS.display,
            fontSize: 58,
            fontWeight: 900,
            letterSpacing: "0.08em",
            padding: "28px 72px",
            borderRadius: 999,
            boxShadow: "0 0 54px rgba(227, 239, 38, 0.45)",
            border: `4px solid ${COLORS.creamPaper}`,
          }}
        >
          EXPLORE THE MENU →
        </div>
      </div>

      {/* Bottom Brand Bar */}
      <div
        style={{
          textAlign: "center",
          color: COLORS.creamPaper,
          opacity: 0.85,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.18em",
        }}
      >
        STARBUCKS EDITORIAL STOREFRONT • 6 NEIGHBORHOOD BRANCHES
      </div>
    </AbsoluteFill>
  );
};

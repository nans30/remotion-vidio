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
import { COLORS, FONTS, PROMO_DRINKS } from "./constants";
import { AnimatedCustomCup, BrandEmblem } from "./SharedUI";

export const REANSS_WIDTH = 1920;
export const REANSS_HEIGHT = 1080;
export const REANSS_FPS = 30;
export const REANSS_TOTAL_FRAMES = 930; // 31.0s @ 30fps

export const BEATS = {
  b1Intro: { from: 0, dur: 66 }, // 0.0 - 2.2s
  b2Shape: { from: 66, dur: 66 }, // 2.2 - 4.4s
  b3Strips: { from: 132, dur: 90 }, // 4.4 - 7.4s
  b4Bento3D: { from: 222, dur: 120 }, // 7.4 - 11.4s
  b5Statement: { from: 342, dur: 48 }, // 11.4 - 13.0s
  b6Toggles: { from: 390, dur: 90 }, // 13.0 - 16.0s
  b7FrameUI: { from: 480, dur: 120 }, // 16.0 - 20.0s (Laptop + Phone showcase)
  b7bCustomize: { from: 600, dur: 90 }, // 20.0 - 23.0s (CUSTOMIZE YOUR DRINK highlight!)
  b8Kinetic: { from: 690, dur: 78 }, // 23.0 - 25.6s
  b9Orbital: { from: 768, dur: 96 }, // 25.6 - 28.8s
  b10Outro: { from: 864, dur: 66 }, // 28.8 - 31.0s
} as const;

const DARK_BG =
  "radial-gradient(ellipse 80% 55% at 50% 108%, rgba(7, 102, 83, 0.55) 0%, rgba(6, 35, 29, 0.72) 38%, #040908 100%)";

/* ============================================================
   BEAT 1: SLOT-ROLL INTRO ("Produced   by   Reánss")
============================================================ */
export const Beat1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const col1 = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const col2 = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const col3 = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  const fadeOut = interpolate(frame, [56, 65], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const slot = (words: string[], prog: number, accentLast = false) => {
    const rowH = 74;
    const maxShift = (words.length - 1) * rowH;
    const y = -prog * maxShift;
    return (
      <div
        style={{
          height: rowH,
          overflow: "hidden",
          position: "relative",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
        }}
      >
        <div style={{ transform: `translateY(${y}px)` }}>
          {words.map((w, idx) => (
            <div
              key={idx}
              style={{
                height: rowH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.body,
                fontSize: 48,
                fontWeight: idx === words.length - 1 ? 700 : 500,
                color:
                  accentLast && idx === words.length - 1
                    ? COLORS.citrusLime
                    : COLORS.creamPaper,
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
              }}
            >
              {w}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 64,
          transform: `scale(${interpolate(frame, [0, 66], [0.96, 1.03])})`,
        }}
      >
        {slot(["Crafted", "Brewed", "Designed", "Produced"], col1)}
        {slot(["for", "with", "from", "by"], col2)}
        {slot(["Starbucks", "Coffee", "Studio", "Reánss"], col3, true)}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 2: SPLIT CARD + "where coffee" -> "takes shape"
============================================================ */
export const Beat2Shape: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase2 = frame >= 33;
  const flip = spring({
    frame: phase2 ? frame - 33 : 0,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const cardX = interpolate(flip, [0, 1], [-390, 390]);
  const cardRot = interpolate(flip, [0, 0.5, 1], [-5, 10, 4]);
  const textX = interpolate(flip, [0, 1], [350, -350]);

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Dynamic curved motion ribbon on phase 2 */}
      {phase2 && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <path
            d="M 980 280 C 1180 420, 1140 720, 1520 690"
            fill="none"
            stroke={COLORS.citrusLime}
            strokeWidth="22"
            strokeLinecap="round"
            strokeDasharray="900"
            strokeDashoffset={interpolate(flip, [0, 1], [900, 0])}
            opacity={0.9}
          />
        </svg>
      )}

      {/* Glowing Showcase Card */}
      <div
        style={{
          position: "absolute",
          width: 640,
          height: 760,
          borderRadius: 48,
          overflow: "hidden",
          border: `4px solid ${COLORS.citrusLime}`,
          boxShadow: "0 30px 90px rgba(7, 102, 83, 0.55)",
          transform: `translateX(${cardX}px) rotate(${cardRot}deg) scale(${interpolate(enter, [0, 1], [0.82, 1])})`,
          backgroundColor: COLORS.richForest,
        }}
      >
        <Img
          src={staticFile(phase2 ? "starbuck/caramel-latte.jpg" : "starbuck/mocha-frapp.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${interpolate(frame, [0, 66], [1.12, 1.0])})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(6,35,29,0.08) 40%, rgba(6,35,29,0.88) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: 36,
            right: 36,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div>
            <div
              style={{
                color: COLORS.citrusLime,
                fontFamily: FONTS.body,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.14em",
              }}
            >
              STARBUCKS EDITORIAL
            </div>
            <div
              style={{
                color: COLORS.creamPaper,
                fontFamily: FONTS.display,
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 0.94,
              }}
            >
              {phase2 ? "CARAMEL LATTE" : "MOCHA FRAPP"}
            </div>
          </div>
          <div
            style={{
              backgroundColor: COLORS.citrusLime,
              color: COLORS.deepPine,
              fontFamily: FONTS.display,
              fontSize: 44,
              fontWeight: 900,
              padding: "8px 22px",
              borderRadius: 18,
            }}
          >
            {phase2 ? "$6.25" : "$6.45"}
          </div>
        </div>
      </div>

      {/* Kinetic Text */}
      <div
        style={{
          position: "absolute",
          transform: `translateX(${textX}px)`,
          fontFamily: FONTS.body,
          fontSize: 96,
          fontWeight: 600,
          color: COLORS.creamPaper,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          textAlign: phase2 ? "right" : "left",
        }}
      >
        {phase2 ? (
          <>
            takes
            <br />
            <span style={{ color: COLORS.citrusLime }}>shape</span>
          </>
        ) : (
          <>
            where
            <br />
            <span style={{ color: COLORS.mintMist }}>coffee</span>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 3: VERTICAL ACCORDION / FAN STRIPS + 3D ZOOM OUT
============================================================ */
const STRIP_ITEMS = [
  { bg: "#E3EF26", fg: "#06231D", label: "MOCHA FRAPP", img: "starbuck/mocha-frapp.jpg" },
  { bg: "#076653", fg: "#FFFDEE", label: "CARAMEL SWIRL", img: "starbuck/caramel-latte.jpg" },
  { bg: "#E2FBCE", fg: "#06231D", label: "VANILLA BEAN", img: "starbuck/vanilla-bean.jpg" },
  { bg: "#0C342C", fg: "#E3EF26", label: "COLD BREW", img: "starbuck/hazelnut-brew.jpg" },
  { bg: "#FFFDEE", fg: "#06231D", label: "CUSTOM CUP", img: "starbuck/mocha-frapp.jpg" },
  { bg: "#076653", fg: "#E3EF26", label: "CAFE PASSES", img: "starbuck/caramel-latte.jpg" },
  { bg: "#E3EF26", fg: "#06231D", label: "OAT & ALMOND", img: "starbuck/vanilla-bean.jpg" },
  { bg: "#06231D", fg: "#FFFDEE", label: "6 BRANCHES", img: "starbuck/hazelnut-brew.jpg" },
  { bg: "#E2FBCE", fg: "#06231D", label: "REÁNSS CRAFT", img: "starbuck/mocha-frapp.jpg" },
];

export const Beat3Strips: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frameEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  // Dramatic 3D perspective push at end (frames 64 - 90)
  const zoom3D = interpolate(frame, [62, 88], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stageScale = interpolate(zoom3D, [0, 1], [1, 2.35]);
  const stageRotX = interpolate(zoom3D, [0, 1], [0, 52]);
  const stageOp = interpolate(frame, [78, 89], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        perspective: 1400,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: 1740,
          height: 900,
          borderRadius: 46,
          backgroundColor: "#F6F7F2",
          padding: "46px 42px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
          transform: `scale(${interpolate(frameEnter, [0, 1], [0.85, 1]) * stageScale}) rotateX(${stageRotX}deg)`,
          opacity: stageOp,
          boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
        }}
      >
        {STRIP_ITEMS.map((item, idx) => {
          const wave = Math.sin(frame * 0.14 - idx * 0.55) * 42;
          const enter = spring({
            frame: Math.max(0, frame - idx * 2),
            fps,
            config: { damping: 13, stiffness: 180 },
          });
          const h = 650 + (idx % 3 === 1 ? 110 : idx % 2 === 0 ? 40 : -30);
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                height: h,
                backgroundColor: item.bg,
                borderRadius: 24,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 14,
                transform: `translateY(${wave + interpolate(enter, [0, 1], [160, 0])}px)`,
                boxShadow: "0 18px 36px rgba(6,35,29,0.22)",
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 26,
                  fontWeight: 900,
                  color: item.fg,
                  letterSpacing: "0.04em",
                  lineHeight: 1.05,
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  width: "100%",
                  height: "62%",
                  borderRadius: 16,
                  overflow: "hidden",
                }}
              >
                <Img
                  src={staticFile(item.img)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 15,
                  fontWeight: 700,
                  color: item.fg,
                  opacity: 0.8,
                }}
              >
                0{idx + 1} • STARBUCKS
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 4: 3D FLOATING BENTO GRID + ISOMETRIC FEATURE SWEEP
============================================================ */
export const Beat4Bento3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gridEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 140 },
  });

  // Tilt into isometric sweep after frame 45
  const sweep = interpolate(frame, [45, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [52, 120], [0, -340], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rotX = interpolate(sweep, [0, 1], [0, 44]);
  const rotZ = interpolate(sweep, [0, 1], [0, -18]);
  const gridScale = interpolate(sweep, [0, 1], [1, 1.48]);

  const calloutIdx = frame < 55 ? 0 : frame < 78 ? 1 : frame < 100 ? 2 : 3;
  const calloutLabels = [
    "Built for Phone & Laptop",
    "Signature Blends",
    "Live Customizer",
    "Order Anywhere",
  ];

  const cards = [
    { x: 140, y: 120, w: 340, h: 240, img: "starbuck/mocha-frapp.jpg", tag: "Mocha Frapp • $6.45" },
    { x: 560, y: 80, w: 380, h: 230, img: "starbuck/caramel-latte.jpg", tag: "Caramel Latte • $6.25" },
    { x: 1020, y: 90, w: 370, h: 230, img: "starbuck/vanilla-bean.jpg", tag: "Vanilla Bean • $5.75" },
    { x: 1450, y: 140, w: 330, h: 240, img: "starbuck/hazelnut-brew.jpg", tag: "Hazelnut Brew • $6.15" },
    { x: 180, y: 690, w: 380, h: 240, img: "starbuck/hazelnut-brew.jpg", tag: "Daily Pour • $29/mo" },
    { x: 660, y: 720, w: 410, h: 240, img: "starbuck/mocha-frapp.jpg", tag: "Roastery Club • $44/mo" },
    { x: 1180, y: 700, w: 420, h: 240, img: "starbuck/caramel-latte.jpg", tag: "6 Flagship Branches" },
  ];

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        perspective: 1300,
        overflow: "hidden",
      }}
    >
      {/* 3D Floating Cards Layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${gridScale * interpolate(gridEnter, [0, 1], [0.84, 1])}) rotateX(${rotX}deg) rotateZ(${rotZ}deg) translateX(${panX}px)`,
          transformStyle: "preserve-3d",
        }}
      >
        {cards.map((c, i) => {
          const floatY = Math.sin(frame * 0.08 + i * 1.1) * 14;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: c.x,
                top: c.y + floatY,
                width: c.w,
                height: c.h,
                borderRadius: 28,
                overflow: "hidden",
                border: `2px solid rgba(227, 239, 38, 0.45)`,
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
                backgroundColor: COLORS.richForest,
              }}
            >
              <Img
                src={staticFile(c.img)}
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.88 }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: 14,
                  backgroundColor: "rgba(6, 35, 29, 0.88)",
                  color: COLORS.citrusLime,
                  fontFamily: FONTS.body,
                  fontSize: 20,
                  fontWeight: 700,
                  padding: "8px 16px",
                  borderRadius: 999,
                }}
              >
                {c.tag}
              </div>
            </div>
          );
        })}
      </div>

      {/* Center Callout Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            backgroundColor:
              calloutIdx === 0 ? "rgba(6, 35, 29, 0.88)" : "rgba(6, 35, 29, 0.72)",
            border:
              calloutIdx === 0
                ? `2px solid ${COLORS.citrusLime}`
                : "2px solid rgba(255,253,238,0.28)",
            borderRadius: 24,
            padding: "22px 48px",
            boxShadow: "0 24px 70px rgba(0,0,0,0.65)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: calloutIdx === 0 ? 54 : 68,
              fontWeight: 700,
              fontStyle: calloutIdx === 0 ? "normal" : "italic",
              color: calloutIdx === 0 ? COLORS.citrusLime : COLORS.creamPaper,
              letterSpacing: "-0.02em",
            }}
          >
            {calloutLabels[calloutIdx]}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 5: BOLD STATEMENT ("Our craft reflects every pour")
============================================================ */
export const Beat5Statement: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.body,
          fontSize: 96,
          fontWeight: 700,
          color: COLORS.creamPaper,
          letterSpacing: "-0.03em",
          transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
          opacity: enter,
          textAlign: "center",
        }}
      >
        Our craft reflects{" "}
        <span style={{ color: COLORS.citrusLime }}>every pour</span>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 6: LIGHT STUDIO INTERACTIVE PILL TOGGLES + "woww!"
============================================================ */
export const Beat6Toggles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Frames 0-62: Light studio pill toggles; Frames 62-90: Dark spotlight "woww!"
  if (frame >= 62) {
    const local = frame - 62;
    const pop = spring({
      frame: local,
      fps,
      config: { damping: 11, stiffness: 200 },
    });
    return (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,253,238,0.22) 0%, rgba(7,102,83,0.18) 22%, #040908 55%)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            transform: `scale(${pop})`,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 32,
              fontWeight: 500,
              color: COLORS.mintMist,
              marginBottom: 8,
            }}
          >
            make them say
          </div>
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 108,
              fontWeight: 800,
              color: COLORS.citrusLime,
              letterSpacing: "-0.03em",
              textShadow: "0 0 60px rgba(227, 239, 38, 0.45)",
            }}
          >
            &ldquo;woww!&rdquo;
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const pills = [
    { label: "Roast", start: 4, activeBg: COLORS.vividEmerald, knobRight: false },
    { label: "Design", start: 20, activeBg: COLORS.deepPine, knobRight: true },
    { label: "Craft", start: 36, activeBg: COLORS.richForest, knobRight: false },
  ];

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #F5F7F4 0%, #E7ECE8 100%)",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
      }}
    >
      {pills.map((p, idx) => {
        if (frame < p.start) return null;
        const enter = spring({
          frame: frame - p.start,
          fps,
          config: { damping: 13, stiffness: 210 },
        });
        return (
          <div
            key={p.label}
            style={{
              width: 390,
              height: 112,
              borderRadius: 999,
              backgroundColor: p.activeBg,
              padding: "0 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: p.knobRight ? "row" : "row-reverse",
              transform: `scale(${enter})`,
              boxShadow: "0 20px 44px rgba(6, 35, 29, 0.24)",
            }}
          >
            <div
              style={{
                flex: 1,
                textAlign: "center",
                fontFamily: FONTS.body,
                fontSize: 40,
                fontWeight: 700,
                color: COLORS.creamPaper,
              }}
            >
              {p.label}
            </div>
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: "50%",
                backgroundColor: idx === 1 ? COLORS.citrusLime : COLORS.creamPaper,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 36,
                boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
              }}
            >
              {idx === 0 ? "☕" : idx === 1 ? "✦" : "⚡"}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 7: LAPTOP + SMARTPHONE MULTI-DEVICE INTERACTIVE SHOWCASE
============================================================ */
export const Beat7FrameUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const laptopEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const phoneEnter = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 13, stiffness: 150 },
  });

  // Interactive steps synced to mouse click & pour SFX
  const cupStep = frame < 32 ? 0 : frame < 68 ? 1 : 2;
  const activeCardIdx = cupStep === 0 ? 0 : cupStep === 1 ? 1 : 3;

  // Animated mouse cursor moving across Laptop UI cards
  const cursorX = interpolate(
    frame,
    [0, 26, 36, 62, 72, 100],
    [320, 420, 420, 740, 740, 560],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [0, 26, 36, 62, 72, 100],
    [360, 290, 290, 470, 470, 595],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Click ripple ring at frames 28 and 66
  const ripple1 = frame >= 28 && frame <= 44 ? (frame - 28) / 16 : -1;
  const ripple2 = frame >= 66 && frame <= 82 ? (frame - 66) / 16 : -1;
  const activeRipple = ripple1 >= 0 ? ripple1 : ripple2;

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Top Multi-Device Badge */}
      <div
        style={{
          position: "absolute",
          top: 42,
          display: "flex",
          alignItems: "center",
          gap: 16,
          backgroundColor: "rgba(12, 52, 44, 0.86)",
          border: `2px solid ${COLORS.citrusLime}`,
          borderRadius: 999,
          padding: "12px 34px",
          boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
          transform: `translateY(${interpolate(laptopEnter, [0, 1], [-40, 0])}px)`,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.body,
            fontSize: 24,
            fontWeight: 800,
            color: COLORS.citrusLime,
            letterSpacing: "0.1em",
          }}
        >
          ACCESS ON LAPTOP &amp; PHONE
        </span>
        <span style={{ color: COLORS.creamPaper, opacity: 0.5 }}>•</span>
        <span
          style={{
            fontFamily: FONTS.body,
            fontSize: 22,
            fontWeight: 600,
            color: COLORS.mintMist,
          }}
        >
          Responsive Web App
        </span>
      </div>

      {/* Main Stage: Laptop (Left) + Smartphone (Right) */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 54,
          marginTop: 58,
        }}
      >
        {/* ========== SLEEK LAPTOP MOCKUP ========== */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateX(${interpolate(laptopEnter, [0, 1], [-120, 0])}px) scale(${interpolate(laptopEnter, [0, 1], [0.9, 1])})`,
          }}
        >
          {/* Laptop Screen Lid */}
          <div
            style={{
              width: 1120,
              height: 690,
              backgroundColor: "#0B1210",
              borderRadius: "28px 28px 12px 12px",
              padding: "18px 18px 22px 18px",
              border: "3px solid rgba(255,253,238,0.28)",
              boxShadow: "0 34px 90px rgba(0, 0, 0, 0.6)",
              position: "relative",
            }}
          >
            {/* Browser Top Bar */}
            <div
              style={{
                height: 36,
                backgroundColor: "#14221E",
                borderRadius: "14px 14px 0 0",
                padding: "0 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
                <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
              </div>
              <div
                style={{
                  backgroundColor: "rgba(255,253,238,0.1)",
                  color: COLORS.mintMist,
                  fontFamily: FONTS.body,
                  fontSize: 15,
                  fontWeight: 600,
                  padding: "4px 28px",
                  borderRadius: 999,
                }}
              >
                🔒 starbucks.reanss.app
              </div>
              <div style={{ width: 52 }} />
            </div>

            {/* Laptop Screen Content (Starbucks Desktop App) */}
            <div
              style={{
                width: "100%",
                height: 614,
                backgroundColor: COLORS.creamPaper,
                borderRadius: "0 0 10px 10px",
                padding: 32,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Navbar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <BrandEmblem size={54} ringColor={COLORS.deepPine} />
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 38,
                        fontWeight: 900,
                        color: COLORS.deepPine,
                        lineHeight: 0.9,
                      }}
                    >
                      STARBUCKS EDITORIAL
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: 16,
                        fontWeight: 600,
                        color: COLORS.vividEmerald,
                      }}
                    >
                      Desktop Storefront • Instant Order
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  {["Menu", "Custom Cup", "Passes", "Branches"].map((nav, idx) => (
                    <div
                      key={nav}
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: 17,
                        fontWeight: 700,
                        color: idx === 0 ? COLORS.deepPine : "rgba(6,35,29,0.65)",
                        backgroundColor: idx === 0 ? COLORS.citrusLime : "transparent",
                        padding: "7px 16px",
                        borderRadius: 999,
                      }}
                    >
                      {nav}
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Drink Cards Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 18,
                }}
              >
                {PROMO_DRINKS.map((d, idx) => {
                  const isSelected = idx === activeCardIdx;
                  return (
                    <div
                      key={d.id}
                      style={{
                        backgroundColor: isSelected ? COLORS.vividEmerald : COLORS.deepPine,
                        borderRadius: 22,
                        padding: 14,
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        border: isSelected
                          ? `3px solid ${COLORS.citrusLime}`
                          : "3px solid transparent",
                        boxShadow: isSelected
                          ? "0 12px 28px rgba(7,102,83,0.35)"
                          : "none",
                      }}
                    >
                      <Img
                        src={staticFile(d.image)}
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: 16,
                          objectFit: "cover",
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 30,
                            fontWeight: 900,
                            color: COLORS.creamPaper,
                            lineHeight: 0.96,
                          }}
                        >
                          {d.shortName}
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.body,
                            fontSize: 14,
                            color: COLORS.mintMist,
                            marginTop: 4,
                          }}
                        >
                          {d.subtitle}
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 28,
                            fontWeight: 900,
                            color: COLORS.citrusLime,
                            marginTop: 6,
                          }}
                        >
                          {d.price}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Cafe Pass Banner */}
              <div
                style={{
                  backgroundColor: COLORS.citrusLime,
                  color: COLORS.deepPine,
                  borderRadius: 18,
                  padding: "16px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontFamily: FONTS.display,
                  fontSize: 30,
                  fontWeight: 900,
                }}
              >
                <span>DAILY POUR $29/MO • ROASTERY CLUB $44/MO</span>
                <span>SYNCED TO MOBILE →</span>
              </div>

              {/* Animated Interactive Mouse Cursor + Click Ripple */}
              {activeRipple >= 0 && (
                <div
                  style={{
                    position: "absolute",
                    left: cursorX - 28,
                    top: cursorY - 28,
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    border: `4px solid ${COLORS.citrusLime}`,
                    transform: `scale(${0.4 + activeRipple * 1.4})`,
                    opacity: 1 - activeRipple,
                    pointerEvents: "none",
                  }}
                />
              )}
              <svg
                width="36"
                height="36"
                viewBox="0 0 28 28"
                style={{
                  position: "absolute",
                  left: cursorX,
                  top: cursorY,
                  filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.4))",
                  pointerEvents: "none",
                }}
              >
                <path
                  d="M4 2L22 14L14 16L10 24L4 2Z"
                  fill="#FFFFFF"
                  stroke="#06231D"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Laptop Metallic Base Deck */}
          <div
            style={{
              width: 1240,
              height: 26,
              background: "linear-gradient(180deg, #CFD6D2 0%, #8A9690 100%)",
              borderRadius: "4px 4px 20px 20px",
              display: "flex",
              justifyContent: "center",
              boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
            }}
          >
            <div
              style={{
                width: 170,
                height: 8,
                backgroundColor: "#63706A",
                borderRadius: "0 0 8px 8px",
              }}
            />
          </div>
        </div>

        {/* ========== SLEEK SMARTPHONE MOCKUP ========== */}
        <div
          style={{
            width: 392,
            height: 750,
            backgroundColor: "#0A100E",
            borderRadius: 56,
            padding: 15,
            border: `4px solid ${COLORS.citrusLime}`,
            boxShadow: "0 36px 90px rgba(7, 102, 83, 0.55)",
            transform: `translateY(${interpolate(phoneEnter, [0, 1], [140, 0])}px) scale(${interpolate(phoneEnter, [0, 1], [0.88, 1])})`,
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* Dynamic Island */}
          <div
            style={{
              position: "absolute",
              top: 26,
              left: "50%",
              transform: "translateX(-50%)",
              width: 112,
              height: 26,
              borderRadius: 999,
              backgroundColor: "#040807",
              zIndex: 10,
            }}
          />

          {/* Mobile Screen Content (Live Cup Customizer) */}
          <div
            style={{
              flex: 1,
              borderRadius: 42,
              background: `linear-gradient(165deg, ${COLORS.vividEmerald} 0%, ${COLORS.deepPine} 100%)`,
              padding: "54px 22px 24px 22px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  backgroundColor: COLORS.citrusLime,
                  color: COLORS.deepPine,
                  fontFamily: FONTS.body,
                  fontSize: 15,
                  fontWeight: 800,
                  padding: "6px 14px",
                  borderRadius: 999,
                }}
              >
                MOBILE APP
              </span>
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 42,
                  fontWeight: 900,
                  color: COLORS.citrusLime,
                }}
              >
                {cupStep === 0 ? "$6.45" : cupStep === 1 ? "$7.00" : "$8.00"}
              </span>
            </div>

            {/* Live Cup Preview */}
            <div style={{ transform: "scale(0.82)", margin: "-36px 0" }}>
              <AnimatedCustomCup
                baseId={cupStep === 0 ? "mocha-frapp" : "caramel-latte"}
                milkId={cupStep >= 1 ? "oat" : "whole"}
                sweetness={cupStep >= 1 ? "Half Sweet" : "Standard Syrup"}
                toppingId={cupStep >= 2 ? "foam" : "whip"}
                popTriggerFrame={cupStep === 0 ? 0 : cupStep === 1 ? 32 : 68}
              />
            </div>

            {/* Spec Chips */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {[
                cupStep === 0 ? "Mocha Frapp" : "Caramel Latte",
                cupStep >= 1 ? "Oat Milk" : "Whole Milk",
                cupStep >= 2 ? "Cold Foam" : "Whipped Cream",
              ].map((chip) => (
                <div
                  key={chip}
                  style={{
                    backgroundColor: "rgba(255,253,238,0.14)",
                    border: "1.5px solid rgba(227,239,38,0.45)",
                    color: COLORS.creamPaper,
                    fontFamily: FONTS.body,
                    fontSize: 16,
                    fontWeight: 700,
                    padding: "6px 14px",
                    borderRadius: 999,
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>

            {/* Mobile CTA Button */}
            <div
              style={{
                width: "100%",
                backgroundColor: COLORS.citrusLime,
                color: COLORS.deepPine,
                borderRadius: 999,
                padding: "16px 20px",
                textAlign: "center",
                fontFamily: FONTS.display,
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: "0.06em",
              }}
            >
              TAP TO ORDER NOW
            </div>

            {/* Home Bar */}
            <div
              style={{
                width: 120,
                height: 5,
                borderRadius: 999,
                backgroundColor: "rgba(255,253,238,0.45)",
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 7B: DEDICATED "CUSTOMIZE YOUR DRINK" INTERACTIVE HIGHLIGHT
============================================================ */
export const Beat7BCustomize: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  // 4 live customization clicks: frame 16 (Caramel), 34 (Oat Milk), 52 (Half Sweet), 68 (Cold Foam)
  const step = frame < 16 ? 0 : frame < 34 ? 1 : frame < 52 ? 2 : frame < 68 ? 3 : 4;
  const baseId = step >= 1 ? "caramel-latte" : "mocha-frapp";
  const milkId = step >= 2 ? "oat" : "whole";
  const sweetness = step >= 3 ? "Half Sweet" : "Standard Syrup";
  const toppingId = step >= 4 ? "foam" : "whip";

  const price =
    (baseId === "caramel-latte" ? 6.25 : 6.45) +
    (milkId === "oat" ? 0.75 : 0) +
    (toppingId === "foam" ? 1.0 : 0);

  const popTrigger =
    step === 0 ? 0 : step === 1 ? 16 : step === 2 ? 34 : step === 3 ? 52 : 68;

  const rows = [
    {
      label: "BASE DRINK",
      options: [
        { text: "Mocha Frapp", active: baseId === "mocha-frapp" },
        { text: "Caramel Latte", active: baseId === "caramel-latte" },
        { text: "Hazelnut Brew", active: false },
      ],
    },
    {
      label: "MILK CHOICE",
      options: [
        { text: "Whole Milk", active: milkId === "whole" },
        { text: "Oat Milk +$0.75", active: milkId === "oat" },
        { text: "Almond +$0.75", active: false },
      ],
    },
    {
      label: "SWEETNESS",
      options: [
        { text: "Standard", active: sweetness === "Standard Syrup" },
        { text: "Half Sweet", active: sweetness === "Half Sweet" },
        { text: "Unsweetened", active: false },
      ],
    },
    {
      label: "TOPPING",
      options: [
        { text: "Whipped Cream", active: toppingId === "whip" },
        { text: "Cold Foam +$1.00", active: toppingId === "foam" },
        { text: "No Topping", active: false },
      ],
    },
  ];

  // Animated mouse cursor stepping cleanly down each selected pill
  const cursorX = interpolate(
    frame,
    [0, 14, 18, 32, 36, 50, 54, 66, 70, 86],
    [420, 480, 480, 480, 480, 480, 480, 480, 480, 520],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [0, 14, 18, 32, 36, 50, 54, 66, 70, 86],
    [120, 90, 90, 210, 210, 330, 330, 450, 450, 565],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const clickFrames = [16, 34, 52, 68];
  const activeRipple = clickFrames.reduce((acc, cf) => {
    if (frame >= cf && frame <= cf + 12) return (frame - cf) / 12;
    return acc;
  }, -1);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 28% 50%, rgba(7, 102, 83, 0.55) 0%, #06231D 52%, #040908 100%)`,
        padding: "64px 90px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          transform: `translateY(${interpolate(enter, [0, 1], [-36, 0])}px)`,
          opacity: enter,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.script,
              fontSize: 48,
              fontWeight: 700,
              color: COLORS.citrusLime,
              lineHeight: 1,
            }}
          >
            Your Cup, Your Rules
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 96,
              fontWeight: 900,
              color: COLORS.creamPaper,
              lineHeight: 0.9,
            }}
          >
            CUSTOMIZE YOUR DRINK
          </div>
        </div>

        <div
          style={{
            backgroundColor: "rgba(227, 239, 38, 0.14)",
            border: `2px solid ${COLORS.citrusLime}`,
            borderRadius: 999,
            padding: "14px 32px",
            color: COLORS.citrusLime,
            fontFamily: FONTS.body,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.08em",
          }}
        >
          ● LIVE INTERACTIVE BUILDER
        </div>
      </div>

      {/* Main Split: Left Live Cup Stage + Right Option Controls */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "0.82fr 1.18fr",
          gap: 54,
          alignItems: "center",
          flex: 1,
          marginTop: 28,
        }}
      >
        {/* Left: Live Cup Preview Card */}
        <div
          style={{
            height: 740,
            backgroundColor: "rgba(6, 35, 29, 0.72)",
            border: `3px solid ${COLORS.citrusLime}`,
            borderRadius: 42,
            padding: 36,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 30px 90px rgba(0,0,0,0.5)",
            transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
          }}
        >
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                backgroundColor: COLORS.vividEmerald,
                color: COLORS.creamPaper,
                fontFamily: FONTS.body,
                fontSize: 18,
                fontWeight: 700,
                padding: "8px 18px",
                borderRadius: 999,
              }}
            >
              GRANDE 16 OZ
            </span>
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: 64,
                fontWeight: 900,
                color: COLORS.citrusLime,
                lineHeight: 1,
              }}
            >
              ${price.toFixed(2)}
            </span>
          </div>

          <div style={{ transform: "scale(1.06)" }}>
            <AnimatedCustomCup
              baseId={baseId}
              milkId={milkId}
              sweetness={sweetness}
              toppingId={toppingId}
              popTriggerFrame={popTrigger}
            />
          </div>

          <div
            style={{
              textAlign: "center",
              fontFamily: FONTS.body,
              fontSize: 23,
              fontWeight: 700,
              color: COLORS.mintMist,
            }}
          >
            {baseId === "caramel-latte" ? "Caramel Latte" : "Mocha Frapp"} •{" "}
            {milkId === "oat" ? "Oat Milk" : "Whole Milk"} • {sweetness} •{" "}
            {toppingId === "foam" ? "Cold Foam" : "Whipped"}
          </div>
        </div>

        {/* Right: 4 Interactive Customization Rows + CTA */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {rows.map((row) => (
            <div
              key={row.label}
              style={{
                backgroundColor: "rgba(255, 253, 238, 0.07)",
                border: "1.5px solid rgba(255, 253, 238, 0.16)",
                borderRadius: 26,
                padding: "22px 28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 195,
                  fontFamily: FONTS.display,
                  fontSize: 32,
                  fontWeight: 900,
                  color: COLORS.mintMist,
                  letterSpacing: "0.06em",
                }}
              >
                {row.label}
              </div>
              <div style={{ display: "flex", gap: 14, flex: 1 }}>
                {row.options.map((opt) => (
                  <div
                    key={opt.text}
                    style={{
                      flex: 1,
                      textAlign: "center",
                      padding: "16px 14px",
                      borderRadius: 999,
                      fontFamily: FONTS.body,
                      fontSize: 21,
                      fontWeight: 800,
                      backgroundColor: opt.active
                        ? COLORS.citrusLime
                        : "rgba(6, 35, 29, 0.72)",
                      color: opt.active ? COLORS.deepPine : COLORS.creamPaper,
                      border: `2px solid ${
                        opt.active ? COLORS.citrusLime : "rgba(255,253,238,0.22)"
                      }`,
                      boxShadow: opt.active
                        ? "0 8px 24px rgba(227, 239, 38, 0.35)"
                        : "none",
                    }}
                  >
                    {opt.text}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Live Add to Bag Bar */}
          <div
            style={{
              backgroundColor: COLORS.citrusLime,
              color: COLORS.deepPine,
              borderRadius: 999,
              padding: "24px 36px",
              textAlign: "center",
              fontFamily: FONTS.display,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: "0.06em",
              boxShadow: "0 18px 46px rgba(227, 239, 38, 0.35)",
              marginTop: 6,
            }}
          >
            ADD CUSTOM CUP TO BAG — ${price.toFixed(2)} →
          </div>

          {/* Interactive Mouse Cursor + Click Ripple */}
          {activeRipple >= 0 && (
            <div
              style={{
                position: "absolute",
                left: cursorX - 30,
                top: cursorY - 30,
                width: 60,
                height: 60,
                borderRadius: "50%",
                border: `4px solid ${COLORS.citrusLime}`,
                transform: `scale(${0.4 + activeRipple * 1.4})`,
                opacity: 1 - activeRipple,
                pointerEvents: "none",
              }}
            />
          )}
          <svg
            width="40"
            height="40"
            viewBox="0 0 28 28"
            style={{
              position: "absolute",
              left: cursorX,
              top: cursorY,
              filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.45))",
              pointerEvents: "none",
            }}
          >
            <path
              d="M4 2L22 14L14 16L10 24L4 2Z"
              fill="#FFFFFF"
              stroke="#06231D"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 8: RAPID KINETIC OVERSIZED TYPOGRAPHY COLOR-FLIPS
============================================================ */
export const Beat8Kinetic: React.FC = () => {
  const frame = useCurrentFrame();

  const slides = [
    {
      bg: COLORS.mintMist,
      fg: COLORS.deepPine,
      l1: "Fresh beans into bold blends",
      l2: "Handcrafted iced perfection",
      l3: "Zero wait • One tap order",
    },
    {
      bg: COLORS.citrusLime,
      fg: COLORS.deepPine,
      l1: "We turn every sip into craft",
      l2: "Live cup customizer in real time",
      l3: "Oat • Almond • Cold Foam",
    },
    {
      bg: COLORS.vividEmerald,
      fg: COLORS.creamPaper,
      l1: "Editorial storefront design",
      l2: "Daily Pour & Roastery Club",
      l3: "Produced by Reánss Studio",
    },
  ];

  const idx = Math.min(2, Math.floor(frame / 26));
  const local = frame - idx * 26;
  const s = slides[idx];

  const shift1 = interpolate(local, [0, 26], [80, -140]);
  const shift2 = interpolate(local, [0, 26], [-120, 90]);
  const shift3 = interpolate(local, [0, 26], [100, -110]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: s.bg,
        justifyContent: "center",
        overflow: "hidden",
        gap: 18,
      }}
    >
      {[
        { text: s.l1, x: shift1, opacity: 0.72 },
        { text: s.l2, x: shift2, opacity: 1 },
        { text: s.l3, x: shift3, opacity: 0.72 },
      ].map((row, i) => (
        <div
          key={i}
          style={{
            whiteSpace: "nowrap",
            fontFamily: FONTS.body,
            fontSize: 174,
            fontWeight: 800,
            color: s.fg,
            opacity: row.opacity,
            letterSpacing: "-0.04em",
            lineHeight: 1.02,
            transform: `translateX(${row.x}px)`,
            textAlign: "center",
          }}
        >
          {row.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 9: ATMOSPHERIC TYPING BAR + ORBITAL SHOWCASE
============================================================ */
export const Beat9Orbital: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // First 44 frames: Dusk cafe atmospheric card + white typing pill
  if (frame < 44) {
    const fullText = "Access seamlessly on Phone & Laptop anywhere";
    const typed = fullText.slice(0, Math.min(fullText.length, Math.floor(frame * 1.45)));
    return (
      <AbsoluteFill
        style={{
          background: "#050A09",
          alignItems: "center",
          justifyContent: "center",
          padding: 72,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 44,
            overflow: "hidden",
            position: "relative",
            border: "2px solid rgba(255,253,238,0.16)",
          }}
        >
          <Img
            src={staticFile("starbuck/hazelnut-brew.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(0.45) contrast(1.15)",
              transform: `scale(${interpolate(frame, [0, 44], [1.05, 1.14])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(7,102,83,0.35) 0%, rgba(6,35,29,0.82) 100%)",
            }}
          />

          {/* Centered White Typing Pill */}
          <div
            style={{
              position: "absolute",
              bottom: 160,
              left: "50%",
              transform: "translateX(-50%)",
              minWidth: 880,
              backgroundColor: "rgba(255, 253, 238, 0.96)",
              color: COLORS.deepPine,
              borderRadius: 999,
              padding: "28px 46px",
              fontFamily: FONTS.body,
              fontSize: 34,
              fontWeight: 600,
              boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span>
              {typed}
              <span style={{ color: COLORS.vividEmerald }}>|</span>
            </span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                backgroundColor: COLORS.vividEmerald,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Frames 44-96: Orbital rings with glowing circular drink nodes
  const local = frame - 44;
  const enter = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const nodes = [
    { img: "starbuck/mocha-frapp.jpg", r: 230, angle0: 0.4, speed: 0.032, ring: COLORS.citrusLime },
    { img: "starbuck/caramel-latte.jpg", r: 330, angle0: 2.1, speed: -0.025, ring: COLORS.mintMist },
    { img: "starbuck/vanilla-bean.jpg", r: 410, angle0: 3.9, speed: 0.022, ring: COLORS.vividEmerald },
    { img: "starbuck/hazelnut-brew.jpg", r: 300, angle0: 5.2, speed: 0.028, ring: COLORS.citrusLime },
  ];

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Concentric Orbit Rings */}
      {[230, 330, 430].map((radius) => (
        <div
          key={radius}
          style={{
            position: "absolute",
            width: radius * 2,
            height: radius * 2,
            borderRadius: "50%",
            border: "1.5px solid rgba(255, 253, 238, 0.16)",
            transform: `scale(${enter})`,
          }}
        />
      ))}

      {/* Center Glowing Emblem */}
      <div
        style={{
          transform: `scale(${enter})`,
          filter: "drop-shadow(0 0 54px rgba(7, 102, 83, 0.85))",
        }}
      >
        <BrandEmblem size={172} />
      </div>

      {/* Orbiting Circular Drink Nodes */}
      {nodes.map((n, i) => {
        const ang = n.angle0 + local * n.speed;
        const nx = Math.cos(ang) * n.r * enter;
        const ny = Math.sin(ang) * n.r * enter;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 112,
              height: 112,
              borderRadius: "50%",
              overflow: "hidden",
              border: `4px solid ${n.ring}`,
              boxShadow: `0 0 36px ${n.ring}88`,
              transform: `translate(${nx}px, ${ny}px)`,
            }}
          >
            <Img
              src={staticFile(n.img)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================================================
   BEAT 10: SLEEK DARK PILL OUTRO ("Produced by Reánss")
============================================================ */
export const Beat10Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const switched = frame >= 24;

  return (
    <AbsoluteFill
      style={{
        background: DARK_BG,
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
      }}
    >
      {/* Sleek Glowing Pill */}
      <div
        style={{
          transform: `scale(${enter})`,
          backgroundColor: "rgba(12, 52, 44, 0.72)",
          border: `2px solid ${switched ? COLORS.citrusLime : "rgba(255,253,238,0.28)"}`,
          borderRadius: 999,
          padding: "20px 26px 20px 44px",
          display: "flex",
          alignItems: "center",
          gap: 32,
          boxShadow: switched
            ? "0 0 70px rgba(227, 239, 38, 0.32)"
            : "0 20px 60px rgba(0, 0, 0, 0.55)",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.body,
            fontSize: 38,
            fontWeight: 700,
            color: switched ? COLORS.citrusLime : COLORS.creamPaper,
            letterSpacing: "-0.01em",
          }}
        >
          {switched ? "starbucks • produced by Reánss" : "Order Fresh Today!"}
        </div>
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            backgroundColor: switched ? COLORS.citrusLime : COLORS.vividEmerald,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: switched ? COLORS.deepPine : COLORS.creamPaper,
            fontSize: 30,
            fontWeight: 900,
          }}
        >
          →
        </div>
      </div>

      {/* Subtle Credit */}
      <div
        style={{
          fontFamily: FONTS.body,
          fontSize: 22,
          fontWeight: 600,
          color: COLORS.mintMist,
          opacity: interpolate(frame, [18, 34], [0, 0.78], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          letterSpacing: "0.22em",
          textTransform: "uppercase",
        }}
      >
        STARBUCKS COFFEE APP • PHONE &amp; LAPTOP • PRODUCED BY REÁNSS
      </div>
    </AbsoluteFill>
  );
};

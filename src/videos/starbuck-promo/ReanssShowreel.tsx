import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import {
  BEATS,
  Beat10Outro,
  Beat1Intro,
  Beat2Shape,
  Beat3Strips,
  Beat4Bento3D,
  Beat5Statement,
  Beat6Toggles,
  Beat7BCustomize,
  Beat7FrameUI,
  Beat8Kinetic,
  Beat9Orbital,
  REANSS_HEIGHT,
  REANSS_TOTAL_FRAMES,
  REANSS_WIDTH,
} from "./ReanssScenes";

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700&display=swap');
`;

export const StarbuckReanssShowreel: React.FC<{ hasAudio?: boolean }> = ({
  hasAudio = true,
}) => {
  const { width } = useVideoConfig();
  const scale = width / REANSS_WIDTH;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040908", overflow: "hidden" }}>
      <style>{FONT_CSS}</style>

      {hasAudio && (
        <>
          {/* 1. User's Main Groovy BGM (clean fade-in & fade-out) */}
          <Audio
            src={staticFile("starbuck/bgm-user.mp3")}
            volume={(f) =>
              interpolate(
                f,
                [0, 12, REANSS_TOTAL_FRAMES - 42, REANSS_TOTAL_FRAMES],
                [0.2, 0.78, 0.78, 0],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )
            }
          />

          {/* 2. Clean Studio Air-Whoosh & Sub-Thud Transitions ONLY (no water, no synth chimes) */}
          <Audio src={staticFile("starbuck/clean-foley-sfx.wav")} volume={0.85} />

          {/* 3. User's Real Mouse Click & Keyboard Typing SFX */}
          {/* Beat 6: Interactive toggle switches */}
          <Sequence from={394} durationInFrames={45}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.85} />
          </Sequence>
          {/* Beat 7A: Cursor clicks on Laptop & Mobile UI */}
          <Sequence from={506} durationInFrames={34}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.9} />
          </Sequence>
          <Sequence from={544} durationInFrames={34}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.9} />
          </Sequence>
          {/* Beat 7B: Customize Your Drink option clicks (Base -> Milk -> Sweetness -> Topping) */}
          <Sequence from={614} durationInFrames={22}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.92} />
          </Sequence>
          <Sequence from={632} durationInFrames={22}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.92} />
          </Sequence>
          <Sequence from={650} durationInFrames={22}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.92} />
          </Sequence>
          <Sequence from={666} durationInFrames={22}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.92} />
          </Sequence>
          {/* Beat 9: Typing bar "Access seamlessly on Phone & Laptop anywhere" */}
          <Sequence from={770} durationInFrames={46}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.88} />
          </Sequence>
          {/* Beat 10: Final pill switch */}
          <Sequence from={886} durationInFrames={34}>
            <Audio src={staticFile("starbuck/sfx-click.mp3")} volume={0.82} />
          </Sequence>
        </>
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: REANSS_WIDTH,
          height: REANSS_HEIGHT,
          flexShrink: 0,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          overflow: "hidden",
        }}
      >
        <Sequence from={BEATS.b1Intro.from} durationInFrames={BEATS.b1Intro.dur}>
          <Beat1Intro />
        </Sequence>
        <Sequence from={BEATS.b2Shape.from} durationInFrames={BEATS.b2Shape.dur}>
          <Beat2Shape />
        </Sequence>
        <Sequence from={BEATS.b3Strips.from} durationInFrames={BEATS.b3Strips.dur}>
          <Beat3Strips />
        </Sequence>
        <Sequence
          from={BEATS.b4Bento3D.from}
          durationInFrames={BEATS.b4Bento3D.dur}
        >
          <Beat4Bento3D />
        </Sequence>
        <Sequence
          from={BEATS.b5Statement.from}
          durationInFrames={BEATS.b5Statement.dur}
        >
          <Beat5Statement />
        </Sequence>
        <Sequence
          from={BEATS.b6Toggles.from}
          durationInFrames={BEATS.b6Toggles.dur}
        >
          <Beat6Toggles />
        </Sequence>
        <Sequence
          from={BEATS.b7FrameUI.from}
          durationInFrames={BEATS.b7FrameUI.dur}
        >
          <Beat7FrameUI />
        </Sequence>
        <Sequence
          from={BEATS.b7bCustomize.from}
          durationInFrames={BEATS.b7bCustomize.dur}
        >
          <Beat7BCustomize />
        </Sequence>
        <Sequence
          from={BEATS.b8Kinetic.from}
          durationInFrames={BEATS.b8Kinetic.dur}
        >
          <Beat8Kinetic />
        </Sequence>
        <Sequence
          from={BEATS.b9Orbital.from}
          durationInFrames={BEATS.b9Orbital.dur}
        >
          <Beat9Orbital />
        </Sequence>
        <Sequence
          from={BEATS.b10Outro.from}
          durationInFrames={BEATS.b10Outro.dur}
        >
          <Beat10Outro />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

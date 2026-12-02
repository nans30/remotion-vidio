import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { COLORS, HEIGHT, SCENES, WIDTH } from "./constants";
import {
  Scene1Intro,
  Scene2Drinks,
  Scene3Customizer,
  Scene4MenuCraft,
  Scene5Passes,
  Scene6Outro,
} from "./Scenes";
import { DiagonalWipe } from "./SharedUI";

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
`;

export const StarbuckPromoVideo: React.FC<{ hasAudio?: boolean }> = ({
  hasAudio = true,
}) => {
  const { width } = useVideoConfig();
  const scale = width / WIDTH;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.deepPine, overflow: "hidden" }}>
      <style>{FONT_CSS}</style>

      {hasAudio && <Audio src={staticFile("starbuck/promo-audio.wav")} volume={0.95} />}

      {/* Scale 1080x1920 logical canvas cleanly to any render resolution */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: WIDTH,
          height: HEIGHT,
          flexShrink: 0,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          overflow: "hidden",
        }}
      >
        <Sequence from={SCENES.intro.from} durationInFrames={SCENES.intro.duration}>
          <Scene1Intro />
        </Sequence>

        <Sequence from={SCENES.drinks.from} durationInFrames={SCENES.drinks.duration}>
          <Scene2Drinks />
        </Sequence>

        <Sequence
          from={SCENES.customizer.from}
          durationInFrames={SCENES.customizer.duration}
        >
          <Scene3Customizer />
        </Sequence>

        <Sequence
          from={SCENES.menuCraft.from}
          durationInFrames={SCENES.menuCraft.duration}
        >
          <Scene4MenuCraft />
        </Sequence>

        <Sequence from={SCENES.passes.from} durationInFrames={SCENES.passes.duration}>
          <Scene5Passes />
        </Sequence>

        <Sequence from={SCENES.outro.from} durationInFrames={SCENES.outro.duration}>
          <Scene6Outro />
        </Sequence>

        {/* Crisp Editorial Diagonal Wipe Transitions */}
        <DiagonalWipe triggerFrame={SCENES.drinks.from} color={COLORS.citrusLime} />
        <DiagonalWipe triggerFrame={SCENES.customizer.from} color={COLORS.deepPine} />
        <DiagonalWipe triggerFrame={SCENES.menuCraft.from} color={COLORS.citrusLime} />
        <DiagonalWipe triggerFrame={SCENES.passes.from} color={COLORS.deepPine} />
        <DiagonalWipe triggerFrame={SCENES.outro.from} color={COLORS.citrusLime} />
      </div>
    </AbsoluteFill>
  );
};

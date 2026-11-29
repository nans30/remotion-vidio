import React from "react";
import { Composition } from "remotion";
import { MainVideo } from "./scenes/MainVideo";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./story";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="BabyMonitorShort"
      component={MainVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        hasVo: true,
        hasBgm: true
      }}
    />
  );
};

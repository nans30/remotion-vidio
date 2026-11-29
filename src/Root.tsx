import React from "react";
import { Composition } from "remotion";
import { MainVideo } from "./scenes/MainVideo";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./story";
import { DashcamMainVideo } from "./videos/dashcam-parkiran/MainVideo";
import {
  FPS as DC_FPS,
  HEIGHT as DC_HEIGHT,
  TOTAL_FRAMES as DC_FRAMES,
  WIDTH as DC_WIDTH,
} from "./videos/dashcam-parkiran/story";
import { BabyMonitorRobMotionVideo } from "./videos/baby-monitor-robmotion/MainVideo";
import {
  FPS as BMR_FPS,
  HEIGHT as BMR_HEIGHT,
  TOTAL_FRAMES as BMR_FRAMES,
  WIDTH as BMR_WIDTH,
} from "./videos/baby-monitor-robmotion/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition
        id="DashcamParkiranRobMotion"
        component={DashcamMainVideo}
        durationInFrames={DC_FRAMES}
        fps={DC_FPS}
        width={DC_WIDTH}
        height={DC_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="DashcamParkiranPreview"
        component={DashcamMainVideo}
        durationInFrames={DC_FRAMES}
        fps={DC_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="BabyMonitorRobMotion"
        component={BabyMonitorRobMotionVideo}
        durationInFrames={BMR_FRAMES}
        fps={BMR_FPS}
        width={BMR_WIDTH}
        height={BMR_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="BabyMonitorRobMotionPreview"
        component={BabyMonitorRobMotionVideo}
        durationInFrames={BMR_FRAMES}
        fps={BMR_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
    </>
  );
};

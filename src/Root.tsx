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
import { BodyguardUtangKasVideo } from "./videos/bodyguard-utang-kas/MainVideo";
import {
  FPS as BG_FPS,
  HEIGHT as BG_HEIGHT,
  TOTAL_FRAMES as BG_FRAMES,
  WIDTH as BG_WIDTH,
} from "./videos/bodyguard-utang-kas/story";
import { LampuKamarMandiVideo } from "./videos/lampu-kamar-mandi/MainVideo";
import { LampuKamarMandiThumbnail } from "./videos/lampu-kamar-mandi/Thumbnail";
import {
  FPS as KM_FPS,
  HEIGHT as KM_HEIGHT,
  TOTAL_FRAMES as KM_FRAMES,
  WIDTH as KM_WIDTH,
} from "./videos/lampu-kamar-mandi/story";
import { KotakP3KVideo } from "./videos/kotak-p3k/MainVideo";
import { KotakP3KThumbnail } from "./videos/kotak-p3k/Thumbnail";
import {
  FPS as P3K_FPS,
  HEIGHT as P3K_HEIGHT,
  TOTAL_FRAMES as P3K_FRAMES,
  WIDTH as P3K_WIDTH,
} from "./videos/kotak-p3k/story";
import { TetesanGagangPintuVideo } from "./videos/tetesan-gagang-pintu/MainVideo";
import { TetesanGagangPintuThumbnail } from "./videos/tetesan-gagang-pintu/Thumbnail";
import {
  FPS as GP_FPS,
  HEIGHT as GP_HEIGHT,
  TOTAL_FRAMES as GP_FRAMES,
  WIDTH as GP_WIDTH,
} from "./videos/tetesan-gagang-pintu/story";
import { KentonganDesaVideo } from "./videos/kentongan-desa/MainVideo";
import { KentonganDesaThumbnail } from "./videos/kentongan-desa/Thumbnail";
import {
  FPS as KD_FPS,
  HEIGHT as KD_HEIGHT,
  TOTAL_FRAMES as KD_FRAMES,
  WIDTH as KD_WIDTH,
} from "./videos/kentongan-desa/story";
import { KuraKuraAwanVideo } from "./videos/kura-kura-awan/MainVideo";
import { KuraKuraAwanThumbnail } from "./videos/kura-kura-awan/Thumbnail";
import {
  FPS as KKA_FPS,
  HEIGHT as KKA_HEIGHT,
  TOTAL_FRAMES as KKA_FRAMES,
  WIDTH as KKA_WIDTH,
} from "./videos/kura-kura-awan/story";
import { KolongKasurVideo } from "./videos/kolong-kasur/MainVideo";
import { KolongKasurThumbnail } from "./videos/kolong-kasur/Thumbnail";
import {
  FPS as KKS_FPS,
  HEIGHT as KKS_HEIGHT,
  TOTAL_FRAMES as KKS_FRAMES,
  WIDTH as KKS_WIDTH,
} from "./videos/kolong-kasur/story";
import { GiantBellVideo } from "./videos/giant-bell/MainVideo";
import { TOTAL_FRAMES as GB_FRAMES, FPS as GB_FPS } from "./videos/giant-bell/story";
import { StarbuckPromoVideo } from "./videos/starbuck-promo/MainVideo";
import {
  FPS as SB_FPS,
  HEIGHT as SB_HEIGHT,
  TOTAL_FRAMES as SB_FRAMES,
  WIDTH as SB_WIDTH,
} from "./videos/starbuck-promo/constants";
import { StarbuckReanssShowreel } from "./videos/starbuck-promo/ReanssShowreel";
import {
  REANSS_FPS,
  REANSS_HEIGHT,
  REANSS_TOTAL_FRAMES,
  REANSS_WIDTH,
} from "./videos/starbuck-promo/ReanssScenes";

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
      <Composition
        id="BodyguardUtangKasToxic"
        component={BodyguardUtangKasVideo}
        durationInFrames={BG_FRAMES}
        fps={BG_FPS}
        width={BG_WIDTH}
        height={BG_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="BodyguardUtangKasPreview"
        component={BodyguardUtangKasVideo}
        durationInFrames={BG_FRAMES}
        fps={BG_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="LampuKamarMandiCartoon3D"
        component={LampuKamarMandiVideo}
        durationInFrames={KM_FRAMES}
        fps={KM_FPS}
        width={KM_WIDTH}
        height={KM_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="LampuKamarMandiPreview"
        component={LampuKamarMandiVideo}
        durationInFrames={KM_FRAMES}
        fps={KM_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KotakP3KRobMotion"
        component={KotakP3KVideo}
        durationInFrames={P3K_FRAMES}
        fps={P3K_FPS}
        width={P3K_WIDTH}
        height={P3K_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KotakP3KPreview"
        component={KotakP3KVideo}
        durationInFrames={P3K_FRAMES}
        fps={P3K_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="TetesanGagangPintuRobMotion"
        component={TetesanGagangPintuVideo}
        durationInFrames={GP_FRAMES}
        fps={GP_FPS}
        width={GP_WIDTH}
        height={GP_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="TetesanGagangPintuPreview"
        component={TetesanGagangPintuVideo}
        durationInFrames={GP_FRAMES}
        fps={GP_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="TetesanGagangPintuThumbnail"
        component={TetesanGagangPintuThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KentonganDesaRobMotion"
        component={KentonganDesaVideo}
        durationInFrames={KD_FRAMES}
        fps={KD_FPS}
        width={KD_WIDTH}
        height={KD_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KentonganDesaPreview"
        component={KentonganDesaVideo}
        durationInFrames={KD_FRAMES}
        fps={KD_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KentonganDesaThumbnail"
        component={KentonganDesaThumbnail}
        durationInFrames={1}
        fps={KD_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="KuraKuraAwanRobMotion"
        component={KuraKuraAwanVideo}
        durationInFrames={KKA_FRAMES}
        fps={KKA_FPS}
        width={KKA_WIDTH}
        height={KKA_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KuraKuraAwanPreview"
        component={KuraKuraAwanVideo}
        durationInFrames={KKA_FRAMES}
        fps={KKA_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KuraKuraAwanThumbnail"
        component={KuraKuraAwanThumbnail}
        durationInFrames={1}
        fps={KKA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="KolongKasurRobMotion"
        component={KolongKasurVideo}
        durationInFrames={KKS_FRAMES}
        fps={KKS_FPS}
        width={KKS_WIDTH}
        height={KKS_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KolongKasurPreview"
        component={KolongKasurVideo}
        durationInFrames={KKS_FRAMES}
        fps={KKS_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="KolongKasurThumbnail"
        component={KolongKasurThumbnail}
        durationInFrames={1}
        fps={KKS_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="KotakP3KThumbnail"
        component={KotakP3KThumbnail}
        durationInFrames={1}
        fps={P3K_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LampuKamarMandiThumbnail"
        component={LampuKamarMandiThumbnail}
        durationInFrames={1}
        fps={KM_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StarbuckPromo"
        component={StarbuckPromoVideo}
        durationInFrames={SB_FRAMES}
        fps={SB_FPS}
        width={SB_WIDTH}
        height={SB_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="StarbuckPromoPreview"
        component={StarbuckPromoVideo}
        durationInFrames={SB_FRAMES}
        fps={SB_FPS}
        width={540}
        height={960}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="StarbuckReanssShowreel"
        component={StarbuckReanssShowreel}
        durationInFrames={REANSS_TOTAL_FRAMES}
        fps={REANSS_FPS}
        width={REANSS_WIDTH}
        height={REANSS_HEIGHT}
        defaultProps={{ hasAudio: true }}
      />
      <Composition
        id="StarbuckReanssPreview"
        component={StarbuckReanssShowreel}
        durationInFrames={REANSS_TOTAL_FRAMES}
        fps={REANSS_FPS}
        width={960}
        height={540}
        defaultProps={{ hasAudio: true }}
      />
      <Composition id="GiantBellPreview" component={GiantBellVideo} durationInFrames={GB_FRAMES} fps={GB_FPS} width={540} height={960} defaultProps={{ hasAudio: true }} />
      <Composition id="GiantBellFinal" component={GiantBellVideo} durationInFrames={GB_FRAMES} fps={GB_FPS} width={1080} height={1920} defaultProps={{ hasAudio: true }} />
    </>
  );
};

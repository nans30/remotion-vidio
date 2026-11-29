import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import { box, sphere } from "../../robmotion-engine/geo";
import { plastic } from "../../robmotion-engine/mats";
import { idle, sitPose } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, getAryaExpr, lerp } from "./story";

const ARYA_OUTFIT: Outfit = {
  skin: "#efc7a5",
  hair: "#1d1a18",
  shirt: "#1e3a5f",
  sleeve: "#193252",
  pants: "#182230",
  shoes: "#141418",
  hat: "none",
};

const LARAS_OUTFIT: Outfit = {
  skin: "#f2cdb0",
  hair: "#1c1718",
  shirt: "#7c8ca3",
  sleeve: "#6e7e94",
  pants: "#5f6e84",
  shoes: "#2a2d36",
  hat: "none",
};

const GHOST_OUTFIT: Outfit = {
  skin: "#c5cfd4",
  hair: "#07080b",
  shirt: "#0c0f14",
  sleeve: "#090b0f",
  pants: "#090b0f",
  shoes: "#06070a",
  hat: "none",
};

/** Long black blocky-hair curtains hanging down both sides & back of the female apparition's head */
const LongDarkHair: React.FC<{ y?: number }> = ({ y = 3.95 }) => {
  const mat = plastic("#07080b", 0.78);
  return (
    <group position={[0, y, 0]}>
      {/* Left & right long hanging hair curtains */}
      <mesh geometry={box(0.28, 2.15, 0.72, 0.06)} material={mat} position={[-0.64, -0.72, -0.05]} />
      <mesh geometry={box(0.28, 2.15, 0.72, 0.06)} material={mat} position={[0.64, -0.72, -0.05]} />
      {/* Back hair sheet */}
      <mesh geometry={box(1.38, 2.35, 0.28, 0.06)} material={mat} position={[0, -0.82, -0.56]} />
    </group>
  );
};

export const Characters: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const aryaExpr = getAryaExpr(t);

  // --- ARYA (sitting up in bed at x = -2.2, y = 0.65, z = -0.35, facing +Z) ---
  const shakingLaras = t >= 36.2 && t < 40.5;
  const frozen = t >= 64.5 && t < 86.0;
  let aryaHy = 0;
  let aryaHp = 0;
  if (t < 12.0) {
    aryaHy = -0.45; // looking left toward baby monitor
    aryaHp = -0.08;
  } else if (t < 25.0) {
    aryaHy = 0.55; // looking right toward Laras
  } else if (shakingLaras) {
    aryaHy = 0.32; // half-turned toward Laras so Arya's terrified face is clearly visible to camera!
  } else if (t >= 86.0 && t < 92.0) {
    aryaHy = 0.72; // looking at empty bed
    aryaHp = -0.18;
  } else if (frozen) {
    aryaHy = Math.sin(t * 24) * 0.015; // tiny frozen tremble
    aryaHp = 0.02;
  }

  const aryaPose: Pose = {
    ...sitPose(t),
    la: shakingLaras ? [-0.65 + Math.sin(t * 18) * 0.22, -0.1] : [0.35, 0.05],
    ra: shakingLaras ? [-0.85 + Math.sin(t * 18 + 0.6) * 0.25, 0.55] : [0.35, 0.05],
    hy: aryaHy,
    hp: aryaHp,
    lean: shakingLaras ? 0.16 : frozen ? -0.05 : 0.08,
    bob: 0,
  };

  // --- LARAS IN BED (visible until t = 86.0s, then vanishes leaving empty warm dent!) ---
  const showLarasInBed = t < 86.0;
  const larasBreath = t < 64.5 ? Math.sin(t * 2.1) * 0.03 : 0; // breathing stops after Bima speaks!
  const larasPose: Pose = {
    ...idle(t),
    la: [0.25, 0.08],
    ra: [0.25, 0.08],
    hy: t >= 21.4 && t < 25.1 ? -0.22 : -0.12,
    hp: 0.05,
    lean: 0,
    bob: larasBreath,
  };

  // --- NURSERY APPARITION (x = 40, z = -2.2, visible 24.8s - 91.9s, VANISHES at 92.0s!) ---
  const showNurseryGhost = t >= 24.8 && t < 92.0;
  const riseK = easeIO(clamp((t - 41.2) / 5.2)); // slowly straightens up & looks right into monitor camera!
  const waveActive = t >= 49.0 && t < 56.0;
  const waveK = easeIO(clamp((t - 49.0) / 0.85));
  const waveSwing = waveActive ? Math.sin((t - 49.0) * 6.8) * 0.35 : 0;

  const nurseryGhostPose: Pose = {
    ...idle(t * 0.5),
    la: [lerp(0.85, 0.08, riseK), 0.12],
    ra: waveActive
      ? [lerp(0.1, -2.55, waveK), 0.35 + waveSwing]
      : [lerp(0.85, 0.08, riseK), 0.12],
    hy: Math.sin(t * 1.1) * 0.05,
    hp: lerp(-0.55, 0.06, riseK),
    lean: lerp(0.58, 0.02, riseK),
    bob: 0,
  };

  // --- WHISPERING LARAS APPARITION BEHIND ARYA'S RIGHT EAR (72.5s - 86.0s) ---
  const showWhisperGhost = t >= 72.5 && t < 86.0;
  const whisperK = easeIO(clamp((t - 73.0) / 7.5));
  const whisperPose: Pose = {
    ...sitPose(t),
    la: [0.35, 0.15],
    ra: [0.55, 0.25],
    hy: -0.35,
    hp: 0.04,
    lean: lerp(0.1, 0.36, whisperK),
    bob: 0,
  };

  // --- DOORWAY APPARITION (97.5s - 107.0s, steps closer out of dark hallway!) ---
  const showDoorGhost = t >= 97.5;
  const doorStepK = easeIO(clamp((t - 98.2) / 7.5));
  const doorGhostZ = lerp(13.6, 10.6, doorStepK);
  const doorGhostPose: Pose = {
    ...idle(t * 0.6),
    la: [0.12, 0.15],
    ra: [0.12, 0.15],
    hy: Math.sin(t * 1.8) * 0.06,
    hp: 0.04,
    lean: lerp(0.04, 0.16, doorStepK),
    bob: Math.sin(t * 3.8) * 0.05 * doorStepK,
  };

  return (
    <group>
      {/* ARYA (sitting on left side of bed) */}
      <group position={[-2.2, 0.72, -0.35]}>
        <Avatar o={ARYA_OUTFIT} pose={aryaPose} expr={aryaExpr} pos={[0, 0, 0]} yaw={0} scale={1.0} />
        {/* Messy bed-head hair tufts */}
        <group position={[0, 4.25, 0]} rotation={[0, aryaPose.hy, 0]}>
          <mesh geometry={sphere(0.26, 12, 10)} material={plastic("#1d1a18", 0.75)} position={[-0.32, 0.08, 0.38]} />
          <mesh geometry={sphere(0.28, 12, 10)} material={plastic("#1d1a18", 0.75)} position={[0.15, 0.12, 0.42]} />
        </group>
      </group>

      {/* LARAS SLEEPING ON RIGHT SIDE OF BED (lying on back, head resting cleanly on right pillow!) */}
      {showLarasInBed && (
        <group position={[2.4, 2.72, -1.65]} rotation={[-Math.PI / 2 + 0.38, 0, -0.06]}>
          <Avatar
            o={LARAS_OUTFIT}
            pose={larasPose}
            expr="bored"
            pos={[0, -3.55, 0]}
            yaw={0}
            scale={0.94}
          />
          <LongDarkHair y={0.45} />
        </group>
      )}

      {/* NURSERY APPARITION BEHIND BIMA'S CRIB (creeps closer to lens while waving!) */}
      {showNurseryGhost && (
        <group position={[40, 0, lerp(-2.2, -1.25, easeIO(clamp((t - 48.5) / 6.5)))]}>
          <Avatar
            o={GHOST_OUTFIT}
            pose={nurseryGhostPose}
            expr="babyHorror"
            pos={[0, 0, 0]}
            yaw={0}
            scale={1.06}
          />
          <LongDarkHair y={4.05} />
        </group>
      )}

      {/* WHISPERING APPARITION RIGHT BEHIND ARYA'S EAR */}
      {showWhisperGhost && (
        <group position={[lerp(-0.2, -0.92, whisperK), 0.78, lerp(-1.85, -1.02, whisperK)]}>
          <Avatar
            o={GHOST_OUTFIT}
            pose={whisperPose}
            expr="babyHorror"
            pos={[0, 0, 0]}
            yaw={-0.32}
            scale={1.02}
          />
          <LongDarkHair y={3.95} />
        </group>
      )}

      {/* DOORWAY APPARITION STEPPING OUT OF DARK HALLWAY (facing -Z into bedroom!) */}
      {showDoorGhost && (
        <group position={[0.25, 0, doorGhostZ]}>
          <Avatar
            o={GHOST_OUTFIT}
            pose={doorGhostPose}
            expr="babyHorror"
            pos={[0, 0, 0]}
            yaw={Math.PI}
            scale={1.1}
          />
          <LongDarkHair y={4.1} />
        </group>
      )}
    </group>
  );
};

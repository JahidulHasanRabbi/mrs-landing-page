"use client";

import { useEffect, useState } from "react";
import { KEEPER_SPRITES, TIMINGS } from "./penaltyKickData";

// 4-frame sprite dive flipbook, ported from mrs-g6 and trimmed for the
// always-goal funnel: the keeper only ever dives the WRONG way, so there are
// no save poses or glove-contact corrections here.
//
//   idle → no-move (planted, reading the shot)
//   dive → jump-{side}-1 → 2 → 3 → 4 (130ms/frame, after delayMs), holds
//          frame 4 as the extended mid-air "beaten" pose.
//
// `diveDir` is -1 (left) or 1 (right). `diveTravelPx` is the sideways slide
// for a full-commitment dive; the wrong-footed keeper travels a fraction of
// it (see KICK.keeperDiveMag in the caller). The container slides via a CSS
// transition between the discrete frame swaps so the leap reads smooth.

const FRAME_MS = TIMINGS.keeperFrameMs;

// How far through the dive travel the keeper is on each flipbook frame.
const DIVE_PROGRESS = [0, 0.28, 0.62, 0.88, 1];

export default function Keeper({ kicking = false, diveDir = 1, delayMs = 150, diveTravelPx = 102 }) {
  // 0 = idle, 1-4 = dive frames (frame 4 is held after landing).
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    // One-shot funnel: `kicking` never flips back to false, so there is no
    // idle reset — the keeper holds the beaten pose once the dive has run.
    if (!kicking) return;
    const timers = [1, 2, 3, 4].map((i) =>
      setTimeout(() => setFrame(i), delayMs + FRAME_MS * (i - 1))
    );
    return () => timers.forEach(clearTimeout);
  }, [kicking, delayMs]);

  const sprites = diveDir === -1 ? KEEPER_SPRITES.diveLeft : KEEPER_SPRITES.diveRight;
  const src = frame === 0 ? KEEPER_SPRITES.noMove : sprites[frame - 1];
  const offsetPx = diveDir * DIVE_PROGRESS[frame] * diveTravelPx;
  // Dive sprites are landscape; the idle sprite is portrait. The container
  // swaps aspect to fit, feet anchored on the goal line. Fluid on the 475-px
  // design basis (220/120/165 ÷ 475) so the keeper shrinks with the goal on
  // narrow phones.
  const isDiving = frame > 0;

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: "50%",
        // Feet on the same 48% grass-line anchor as the goalpost.
        bottom: "48%",
        width: isDiving ? "min(220px, 46.3vw)" : "min(120px, 25.3vw)",
        height: "min(165px, 34.7vw)",
        transform: `translateX(calc(-50% + ${offsetPx}px))`,
        transition: kicking
          ? `transform ${FRAME_MS}ms cubic-bezier(0.25, 0.6, 0.35, 1)`
          : "none",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- flipbook frame swaps must hit the preloaded raw URLs, not the image optimizer */}
      <img
        src={src}
        alt=""
        draggable={false}
        className="block h-full w-full select-none"
        style={{
          objectFit: "contain",
          objectPosition: "bottom center",
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.55))",
        }}
      />
    </div>
  );
}

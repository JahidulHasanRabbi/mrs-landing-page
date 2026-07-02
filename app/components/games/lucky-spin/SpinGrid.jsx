"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ASSETS, BOARD, COPY, TIMINGS } from "./luckySpinData";

const pct = (v, total) => `${((v / total) * 100).toFixed(3)}%`;

// Overlay boxes for the 8 outer tiles (indices match BOARD's layout comment),
// as percentages of the board so they scale with it.
const TILE_POS = [
  [0, 0], [1, 0], [2, 0],
  [0, 1], [2, 1],
  [0, 2], [1, 2], [2, 2],
];
const TILE_RECTS = TILE_POS.map(([cx, cy]) => ({
  left: pct(BOARD.cols[cx], BOARD.width),
  top: pct(BOARD.rows[cy], BOARD.height),
  width: pct(BOARD.tile, BOARD.width),
  height: pct(BOARD.tile, BOARD.height),
}));

const MEDALLION_RECT = {
  left: pct(BOARD.medallion.x, BOARD.width),
  top: pct(BOARD.medallion.y, BOARD.height),
  width: pct(BOARD.medallion.w, BOARD.width),
  height: pct(BOARD.medallion.h, BOARD.height),
};

// Precomputed hop delays: quadratic ease-out ramp from fast to slow, so the
// highlight rips around the board and visibly decelerates onto the winner
// (same feel as mrs-g6's LuckySpinGrid). Lap count + landing tile are fixed,
// so the total step count always ends on BOARD.winnerTile.
const STEP_COUNT =
  TIMINGS.spinRounds * BOARD.clockwise.length + BOARD.clockwise.indexOf(BOARD.winnerTile);
const STEP_DELAYS = Array.from({ length: STEP_COUNT }, (_, i) =>
  Math.round(
    TIMINGS.stepDelayMinMs +
      (TIMINGS.stepDelayMaxMs - TIMINGS.stepDelayMinMs) * Math.pow(i / (STEP_COUNT - 1), 2)
  )
);
const SPIN_TOTAL_MS = STEP_DELAYS.reduce((a, b) => a + b, 0);

const ACTIVE_GLOW = {
  boxShadow:
    "0 0 14px 3px rgba(255,225,130,0.85), 0 0 34px 8px rgba(255,200,60,0.45), inset 0 0 14px rgba(255,235,160,0.75)",
};
const WINNER_GLOW = {
  scale: [1, 1.12, 1],
  boxShadow: [
    "0 0 18px 4px rgba(255,225,130,0.9), 0 0 40px 10px rgba(255,200,60,0.5), inset 0 0 16px rgba(255,235,160,0.8)",
    "0 0 30px 8px rgba(255,230,140,1), 0 0 70px 18px rgba(255,205,60,0.75), inset 0 0 26px rgba(255,240,180,0.95)",
    "0 0 18px 4px rgba(255,225,130,0.9), 0 0 40px 10px rgba(255,200,60,0.5), inset 0 0 16px rgba(255,235,160,0.8)",
  ],
};

// Medallion rotation while the highlight cycles: 2–3 turns that overshoot a
// touch and settle back, timed to the same total as the tile hops.
const MEDALLION_SPIN = { rotate: [0, TIMINGS.medallionTurns * 360 + 30, TIMINGS.medallionTurns * 360] };
const MEDALLION_SPIN_TRANSITION = {
  duration: SPIN_TOTAL_MS / 1000,
  times: [0, 0.82, 1],
  ease: ["easeOut", "easeInOut"],
};

// The ornate 3×3 board: one baked image (frame + tiles + medallion) with three
// live overlays — a rotating medallion (covers the baked one during the spin),
// a gold glow that hops tile-to-tile, and an invisible button over SPIN NOW.
export default function SpinGrid({ disabled = false, onSpinStart, onWin }) {
  const [activeTile, setActiveTile] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const spin = () => {
    if (disabled || spinning || winner) return;
    onSpinStart?.();
    setSpinning(true);

    let step = 0;
    let pos = 0;
    setActiveTile(BOARD.clockwise[0]);
    const tick = () => {
      step += 1;
      pos = (pos + 1) % BOARD.clockwise.length;
      setActiveTile(BOARD.clockwise[pos]);
      if (step >= STEP_COUNT) {
        setSpinning(false);
        setWinner(true);
        timerRef.current = setTimeout(() => onWin?.(), TIMINGS.winnerPulseMs);
        return;
      }
      timerRef.current = setTimeout(tick, STEP_DELAYS[step]);
    };
    timerRef.current = setTimeout(tick, STEP_DELAYS[0]);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] select-none"
      style={{ aspectRatio: `${BOARD.width} / ${BOARD.height}` }}
    >
      <Image
        src={ASSETS.board}
        alt=""
        fill
        priority
        sizes="(max-width: 475px) 100vw, 440px"
        className="object-contain"
        draggable={false}
      />

      {/* Rotating medallion overlay — identical art placed exactly over the
          baked medallion, so it only reads as motion while spinning. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        style={MEDALLION_RECT}
        animate={spinning ? MEDALLION_SPIN : { rotate: 0 }}
        transition={spinning ? MEDALLION_SPIN_TRANSITION : { duration: 0 }}
      >
        <Image
          src={ASSETS.medallion}
          alt=""
          fill
          sizes="140px"
          className="object-contain"
          draggable={false}
        />
      </motion.div>

      {/* Highlight glow: repositioned per hop (style jump, no tween), pulsing
          bigger on the winning tile. */}
      {activeTile !== null && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute rounded-2xl border-[3px] border-[#ffe89a]"
          style={TILE_RECTS[activeTile]}
          animate={winner ? WINNER_GLOW : ACTIVE_GLOW}
          transition={winner ? { duration: TIMINGS.winnerPulseMs / 1000, ease: "easeInOut" } : { duration: 0 }}
        />
      )}

      {/* Invisible tap target over the SPIN NOW medallion. */}
      <button
        type="button"
        aria-label={COPY.spinAria}
        disabled={disabled || spinning || winner}
        onClick={spin}
        className="absolute z-10 cursor-pointer disabled:cursor-default"
        style={MEDALLION_RECT}
      />
    </div>
  );
}

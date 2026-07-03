"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useMotionValue } from "framer-motion";
import { ASSETS, BOARD, COPY, TIMINGS } from "./luckySpinData";

const pct = (v, total) => `${((v / total) * 100).toFixed(3)}%`;
const rectStyle = ({ x, y, w, h }) => ({
  left: pct(x, BOARD.width),
  top: pct(y, BOARD.height),
  width: pct(w, BOARD.width),
  height: pct(h, BOARD.height),
});

const TILE_RECTS = BOARD.tiles.map(rectStyle);
const MEDALLION_RECT = rectStyle({
  x: BOARD.medallion.x,
  y: BOARD.medallion.y,
  w: BOARD.medallion.size,
  h: BOARD.medallion.size,
});

// Fast start, long deceleration — the classic wheel feel. One eased rotation
// drives the medallion AND the tile highlight (see spin()), so the arrow and
// the lit tile can never disagree.
const SPIN_EASE = [0.1, 0.55, 0.12, 1];
const SEGMENT = 360 / BOARD.pointerOrder.length;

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

const REST = BOARD.medallion.restRotation;

// The ornate 3×3 board, composited from the individual Figma exports:
// frame at the back, tiles above it, prize art above the tiles, the hopping
// gold highlight above the prizes, and the (spinnable) SPIN NOW medallion on
// top with an invisible tap target over it.
export default function SpinGrid({ winnerTile, disabled = false, onSpinStart, onWin }) {
  const [activeTile, setActiveTile] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(false);
  const rotate = useMotionValue(REST);
  const timerRef = useRef(null);
  const animRef = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      animRef.current?.stop();
    },
    []
  );

  // A new target tile means a new round: clear the previous winner state so
  // the board can spin again (state-adjustment-during-render pattern).
  const [prevWinnerTile, setPrevWinnerTile] = useState(winnerTile);
  if (prevWinnerTile !== winnerTile) {
    setPrevWinnerTile(winnerTile);
    setWinner(false);
    setActiveTile(null);
  }

  const spin = () => {
    if (disabled || spinning || winner) return;
    onSpinStart?.();
    setSpinning(true);

    // The single source of truth is the arrow's rotation: the highlighted
    // tile is whichever one the arrow currently points at. Each spin starts
    // from wherever the arrow currently rests and travels whole turns plus
    // whatever extra angle stops it on this round's winner tile.
    const from = rotate.get();
    const fromOffset = (((from - REST) % 360) + 360) % 360;
    const targetOffset = SEGMENT * BOARD.pointerOrder.indexOf(winnerTile);
    const travel = TIMINGS.medallionTurns * 360 + ((targetOffset - fromOffset + 360) % 360);
    animRef.current = animate(from, from + travel, {
      duration: TIMINGS.spinDurationMs / 1000,
      ease: SPIN_EASE,
      onUpdate: (r) => {
        rotate.set(r);
        const angle = (((r - REST) % 360) + 360) % 360;
        setActiveTile(BOARD.pointerOrder[Math.round(angle / SEGMENT) % BOARD.pointerOrder.length]);
      },
      onComplete: () => {
        setActiveTile(winnerTile);
        setSpinning(false);
        setWinner(true);
        timerRef.current = setTimeout(() => onWin?.(), TIMINGS.winnerPulseMs);
      },
    });
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] select-none"
      style={{ aspectRatio: `${BOARD.width} / ${BOARD.height}` }}
    >
      <Image
        src={ASSETS.frame}
        alt=""
        fill
        priority
        sizes="(max-width: 475px) 100vw, 440px"
        className="object-contain"
        draggable={false}
      />

      {BOARD.tiles.map((tile, i) => (
        <div key={i} aria-hidden className="absolute" style={TILE_RECTS[i]}>
          <Image
            src={ASSETS[tile.img]}
            alt=""
            fill
            priority
            sizes="120px"
            className="object-contain"
            draggable={false}
          />
        </div>
      ))}

      {BOARD.tiles.map(
        (tile, i) =>
          tile.prize && (
            <div key={i} aria-hidden className="absolute" style={rectStyle(tile.prize)}>
              <Image
                src={ASSETS[tile.prize.img]}
                alt=""
                fill
                priority
                sizes="80px"
                className="object-contain"
                draggable={false}
              />
            </div>
          )
      )}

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

      {/* The medallion itself spins — it's a real element now, nothing baked
          behind it. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-10"
        style={{ ...MEDALLION_RECT, rotate }}
      >
        <Image
          src={ASSETS.medallion}
          alt=""
          fill
          priority
          sizes="160px"
          className="object-contain"
          draggable={false}
        />
      </motion.div>

      {/* Invisible tap target over the SPIN NOW medallion. */}
      <button
        type="button"
        aria-label={COPY.spinAria}
        disabled={disabled || spinning || winner}
        onClick={spin}
        className="absolute z-20 cursor-pointer disabled:cursor-default"
        style={MEDALLION_RECT}
      />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiChevronUp, FiInfo, FiMenu } from "react-icons/fi";
import { IoFootball } from "react-icons/io5";
import { FaCoins } from "react-icons/fa";
import GameShell from "../shared/GameShell";
import GameDialog from "../shared/GameDialog";
import HudPill from "../shared/HudPill";
import CtaButtons from "../shared/CtaButtons";
import useFakeProgress from "../shared/useFakeProgress";
import useMetaPixel from "../shared/useMetaPixel";
import { mono, sora } from "../../shared/motion";
import { useSwipeGesture } from "./useSwipeGesture";
import Keeper from "./Keeper";
import {
  AUDIO,
  COPY,
  CTA,
  GAME_NAME,
  HUD,
  IMAGES,
  KICK,
  TIMINGS,
  preloadGameAssets,
} from "./penaltyKickData";

// ---------------------------------------------------------------------------
// Shared visual constants (475-px design basis, ported from mrs-g6)
// ---------------------------------------------------------------------------

const GREEN = "#4ade80";
const GOLD = "#FFDD74";

// Neon treatment for the in-arena banner text (SWIPE TO KICK / GOAL!): dark
// stroke for a hard edge against the net mesh, green glow on top.
const NEON_TEXT = {
  color: GREEN,
  WebkitTextStroke: "2px rgba(0,0,0,0.9)",
  paintOrder: "stroke fill",
  textShadow:
    "0 2px 4px rgba(0,0,0,0.85), 0 0 14px rgba(74,222,128,0.55), 0 0 28px rgba(74,222,128,0.35)",
};

// Goal base / resting-ball anchors as fractions of the STAGE height. The
// goalpost, keeper and ball CSS anchors and the kick trajectory all derive
// from these same numbers, so the ball always lands on the rendered goal
// mouth. (mrs-g6 anchored on `vh`; here the stage is the full-height surface,
// so plain percentages resolve against the identical basis with none of the
// mobile-URL-bar vh/innerHeight mismatch.)
const GOAL_BASE_PCT = 0.48;
const BALL_REST_PCT = 0.24;
const BALL_REST_FLOOR_PX = 200; // keeps the ball clear of short viewports' HUD
const GOAL_BASE_CSS = "48%";
const BALL_REST_CSS = "max(24%, 200px)";
const GOAL_WIDTH_CSS = "min(400px, 84vw)";
// Banner text sits just above the crossbar (goalpost aspect ≈ 0.494 h/w).
const BANNER_BOTTOM_CSS = `calc(${GOAL_BASE_CSS} + ${GOAL_WIDTH_CSS} * 0.494 + 16px)`;

const BALL_DESIGN_SIZE = 100;
const easeOut = (t) => 1 - Math.pow(1 - t, 2.2);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// ---------------------------------------------------------------------------
// Audio — user-gesture-safe, failure-tolerant (ported from mrs-g6 useAudio)
// ---------------------------------------------------------------------------

function useGameAudio() {
  const audiosRef = useRef({});

  useEffect(() => {
    Object.entries(AUDIO).forEach(([name, src]) => {
      try {
        const el = new Audio(src);
        el.preload = "auto";
        audiosRef.current[name] = el;
      } catch {}
    });
    const audios = audiosRef.current;
    return () => {
      Object.values(audios).forEach((el) => {
        try {
          el.pause();
          el.src = "";
        } catch {}
      });
      audiosRef.current = {};
    };
  }, []);

  return useCallback((name) => {
    const el = audiosRef.current[name];
    if (!el) return;
    try {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }, []);
}

// ---------------------------------------------------------------------------
// Kick resolution — swipe path → an always-goal flight plan
// ---------------------------------------------------------------------------

// Turns the recorded pointer path into a trajectory that ALWAYS lands inside
// the posts (client spec: one shot, 100% prize). Horizontal aim comes from
// the swipe; near-vertical swipes get pushed out to a corner so the keeper
// has a side to (wrongly) dive toward. Returns null for gestures that are
// neither an upward swipe nor a tap on the ball.
function buildKickPlan(path, surfaceEl) {
  if (!surfaceEl || !path || path.length === 0) return null;
  const rect = surfaceEl.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  const scale = Math.min(1, w / 475);
  const ballSize = Math.round(BALL_DESIGN_SIZE * scale);
  const restFromBottom = Math.max(BALL_REST_PCT * h, BALL_REST_FLOOR_PX);
  // The resting ball is bottom-anchored at restFromBottom; the flight ball is
  // CENTER-anchored, so start half a ball higher to avoid a pop at the kick.
  const ballCenter = { x: w / 2, y: h - restFromBottom - ballSize / 2 };

  const first = path[0];
  const last = path[path.length - 1];
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  const dist = Math.hypot(dx, dy);
  const dt = Math.max(16, (last.t ?? 0) - (first.t ?? 0));

  let aim;
  let power;
  if (dist < 12) {
    // Tap fallback (mainly for desktop clickers): a plain tap ON the ball
    // kicks toward a random corner at a solid default power.
    const fromBall = Math.hypot(first.x - ballCenter.x, first.y - ballCenter.y);
    if (fromBall > ballSize) return null;
    aim = Math.random() < 0.5 ? -1 : 1;
    power = 0.65;
  } else {
    if (dy > -24) return null; // must swipe upward, toward the goal
    aim = clamp(dx / 120, -1, 1);
    power = clamp(dist / dt / 1.5, 0, 1);
  }

  // Corner-ify: keep the swipe's direction but guarantee a clear side, and
  // clamp inside the posts (goalHalfWidthPct < the visible goal half-width).
  const side = aim === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(aim);
  const effAim = side * Math.max(KICK.minCornerAim, Math.abs(aim));

  return {
    ballSize,
    startX: ballCenter.x,
    startY: ballCenter.y,
    endX: w / 2 + effAim * w * KICK.goalHalfWidthPct,
    endY: h - GOAL_BASE_PCT * h - w * KICK.keeperShoulderRatio,
    arcHeight: 25 + power * 50,
    spinDir: side,
    diveDir: -side, // keeper always guesses wrong
    diveTravelPx: w * KICK.diveTravelRatio * KICK.keeperDiveMag,
  };
}

// ---------------------------------------------------------------------------
// Screens
// ---------------------------------------------------------------------------

// Figma screen 1 — pure theater: fake progress over a dimmed stadium.
function LoadingScreen({ onDone }) {
  const progress = useFakeProgress({ duration: TIMINGS.loadingMs, onDone });

  return (
    <div className="absolute inset-0 bg-[#0b0d0c]">
      <Image
        src={IMAGES.stadiumBg}
        alt=""
        fill
        priority
        sizes="475px"
        aria-hidden
        className="select-none object-cover object-[center_40%] opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5">
        <h1
          className={`${sora} text-lg font-extrabold tracking-widest`}
          style={{ color: GREEN, textShadow: "0 0 14px rgba(74,222,128,0.6)" }}
        >
          {COPY.header}
        </h1>
        {/* Decorative header chips (non-functional, per Figma) */}
        <div className="flex items-center gap-3 text-[#E9AF41]" aria-hidden>
          <FiInfo size={20} />
          <FiMenu size={22} />
        </div>
      </div>

      <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
        <div
          className="grid h-44 w-44 place-items-center rounded-full bg-[#1c1f1d]"
          style={{ boxShadow: "0 0 0 1px rgba(74,222,128,0.18), 0 0 42px rgba(0,0,0,0.8)" }}
        >
          <IoFootball size={72} className="text-[#dfe8df]" aria-hidden />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[22%] px-8">
        <div className="flex items-end justify-between">
          <span
            className={`${mono} text-[11px] font-bold tracking-[0.22em]`}
            style={{ color: GREEN }}
          >
            {COPY.loadingCaption}
          </span>
          <span className={`${mono} text-base font-extrabold`} style={{ color: GREEN }}>
            {progress}%
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#333535]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2ecc71] to-[#4ade80] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-4 text-center text-xs text-white/45">{COPY.loadingSub}</p>
      </div>
    </div>
  );
}

// The kicked ball: rAF-driven flight along the plan, then holds its landed
// spot in the net. Position updates every frame, so framer-motion tweening is
// deliberately NOT used here (it fights the rAF and makes the ball wobble).
function FlyingBall({ plan, onLanded }) {
  const [t, setT] = useState(0);
  const finishedRef = useRef(false);
  const onLandedRef = useRef(onLanded);

  useEffect(() => {
    onLandedRef.current = onLanded;
  }, [onLanded]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const tt = Math.min(1, (now - start) / TIMINGS.kickMs);
      setT(tt);
      if (tt < 1) raf = requestAnimationFrame(tick);
      else if (!finishedRef.current) {
        finishedRef.current = true;
        onLandedRef.current?.();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const e = easeOut(t);
  const x = plan.startX + (plan.endX - plan.startX) * e;
  // Parabolic lift — subtract because screen y grows downward.
  const y = plan.startY + (plan.endY - plan.startY) * e - Math.sin(e * Math.PI) * plan.arcHeight;
  const scale = 1 - e * 0.55; // perspective fake: shrinks as it flies away
  const rotation = e * KICK.ballSpinDeg * plan.spinDir;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- rAF-driven sprite; must hit the preloaded raw URL, not the optimizer
    <img
      src={IMAGES.ball}
      alt=""
      draggable={false}
      className="pointer-events-none absolute select-none"
      style={{
        width: plan.ballSize,
        height: plan.ballSize,
        left: x,
        top: y,
        marginLeft: -plan.ballSize / 2,
        marginTop: -plan.ballSize / 2,
        transform: `scale(${scale}) rotate(${rotation}deg)`,
        filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.55))",
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// Game
// ---------------------------------------------------------------------------

// Phase machine: loading → ready → kicking → goal → jackpot (terminal).
export default function PenaltyKickGame() {
  const [phase, setPhase] = useState("loading");
  const [tokens, setTokens] = useState(HUD.startTokens);
  const [plan, setPlan] = useState(null);
  const track = useMetaPixel(GAME_NAME);
  const play = useGameAudio();
  const surfaceElRef = useRef(null);
  const whistledRef = useRef(false);
  // Guards against a second pointer (multi-touch) sneaking in a double kick
  // before the phase flip disables the swipe surface.
  const kickedRef = useRef(false);

  // Warm the sprite cache during the splash so the dive flipbook never
  // fetches mid-swap.
  useEffect(() => {
    preloadGameAssets();
  }, []);

  const handleSwipeComplete = useCallback(
    (path) => {
      if (kickedRef.current) return;
      const kickPlan = buildKickPlan(path, surfaceElRef.current);
      if (!kickPlan) return;
      kickedRef.current = true;
      setTokens((t) => t - HUD.costPerShot);
      setPlan(kickPlan);
      setPhase("kicking");
      play("kick");
      track("GamePlay");
    },
    [play, track]
  );

  const { setSurface, surfaceHandlers } = useSwipeGesture({
    enabled: phase === "ready",
    onComplete: handleSwipeComplete,
  });

  const attachSurface = useCallback(
    (el) => {
      surfaceElRef.current = el;
      setSurface(el);
    },
    [setSurface]
  );

  const handleLanded = useCallback(() => {
    setPhase("goal");
    play("goal");
  }, [play]);

  // Hold the GOAL! celebration, then the terminal jackpot dialog.
  useEffect(() => {
    if (phase !== "goal") return;
    const id = setTimeout(() => {
      setPhase("jackpot");
      play("tap");
    }, TIMINGS.goalHoldMs);
    return () => clearTimeout(id);
  }, [phase, play]);

  const isKicked = phase === "kicking" || phase === "goal" || phase === "jackpot";
  const isGoal = phase === "goal" || phase === "jackpot";

  return (
    <GameShell frameClassName="bg-[#070b09]" stageClassName="bg-[#0b0d0c]">
      {phase === "loading" ? (
        <LoadingScreen onDone={() => setPhase("ready")} />
      ) : (
        <div
          ref={attachSurface}
          {...surfaceHandlers}
          onPointerDown={(e) => {
            // Referee's whistle on the player's first touch — a user gesture,
            // so autoplay policies allow it.
            if (phase === "ready" && !whistledRef.current) {
              whistledRef.current = true;
              play("whistle");
            }
            surfaceHandlers.onPointerDown(e);
          }}
          className={`absolute inset-0 touch-none select-none ${
            phase === "ready" ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          {/* Stadium backdrop — zoomed-in crop (175% of stage height, bottom
              anchored) so the grass-heavy lower half fills the arena and the
              crowd seam hides behind the goal net (mrs-g6 technique). */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${IMAGES.stadiumBg})`,
              backgroundSize: "auto 175%",
              backgroundPosition: "center bottom",
              backgroundRepeat: "no-repeat",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.05) 22%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.35) 78%, rgba(0,0,0,0.85) 100%)",
            }}
          />

          {/* Banner text behind the goal frame: prompt, then GOAL! */}
          {phase === "ready" && (
            <motion.h2
              animate={{ opacity: [1, 0.55, 1], scale: [1, 1.04, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className={`${sora} pointer-events-none absolute inset-x-0 z-0 text-center text-[clamp(20px,6.7vw,32px)] font-extrabold uppercase tracking-wider`}
              style={{ bottom: BANNER_BOTTOM_CSS, ...NEON_TEXT }}
            >
              {COPY.swipePrompt}
            </motion.h2>
          )}
          {isGoal && (
            <motion.h2
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
              className={`${sora} pointer-events-none absolute inset-x-0 z-0 text-center text-[clamp(26px,8.4vw,40px)] font-extrabold uppercase tracking-wider`}
              style={{ bottom: BANNER_BOTTOM_CSS, ...NEON_TEXT }}
            >
              {COPY.goal}
            </motion.h2>
          )}

          {/* Goal frame — wiggles when the ball hits the net */}
          <motion.img
            src={IMAGES.goalpost}
            alt=""
            draggable={false}
            aria-hidden
            animate={isGoal ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 select-none"
            style={{
              width: GOAL_WIDTH_CSS,
              // Centered via margin (not translate) — framer's wiggle owns the
              // inline transform, and would clobber a translate-based centering.
              marginLeft: `calc(${GOAL_WIDTH_CSS} / -2)`,
              bottom: GOAL_BASE_CSS,
              filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))",
            }}
          />

          <Keeper
            kicking={isKicked}
            diveDir={plan?.diveDir ?? 1}
            delayMs={TIMINGS.keeperDelayMs}
            diveTravelPx={plan?.diveTravelPx ?? 102}
          />

          {/* HUD pills */}
          <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between px-4 pt-4">
            <HudPill
              icon={
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EBBF01] text-[11px] text-black">
                  <FaCoins aria-hidden />
                </span>
              }
            >
              <span className="leading-tight">
                <span className="block text-[9px] font-semibold tracking-[0.14em] text-white/55">
                  {HUD.tokensLabel}
                </span>
                <span className={`${mono} block text-sm font-bold`} style={{ color: GOLD }}>
                  {tokens.toFixed(2)}
                </span>
              </span>
            </HudPill>
            <HudPill>
              <span className="text-right leading-tight">
                <span className="block text-[9px] font-semibold tracking-[0.14em] text-white/55">
                  {HUD.costLabel}
                </span>
                <span className={`${mono} block text-sm font-bold`} style={{ color: GREEN }}>
                  {HUD.costPerShot.toFixed(2)}
                </span>
              </span>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#22c55e] text-[13px] text-black">
                <IoFootball aria-hidden />
              </span>
            </HudPill>
          </div>

          {/* Ball: resting + pulsing until the kick, then rAF flight */}
          {!isKicked ? (
            <>
              <motion.div
                aria-hidden
                animate={{ y: [0, -8, 0], opacity: [0.35, 0.9, 0.35] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 z-10"
                style={{
                  // Clears the ball (min(100px,21vw) tall) below it; margin
                  // centering because framer's y-bob owns the transform.
                  bottom: `calc(${BALL_REST_CSS} + min(112px, 23.5vw))`,
                  marginLeft: -15,
                  color: GREEN,
                }}
              >
                <FiChevronUp size={30} />
              </motion.div>
              <motion.img
                src={IMAGES.ball}
                alt=""
                draggable={false}
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute left-1/2 z-10 select-none"
                style={{
                  width: "min(100px, 21vw)",
                  height: "min(100px, 21vw)",
                  bottom: BALL_REST_CSS,
                  // -width/2: max() picks the smaller magnitude, matching min()
                  // on the positive width above.
                  marginLeft: "max(-50px, -10.5vw)",
                  filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.55))",
                }}
              />
            </>
          ) : (
            plan && <FlyingBall plan={plan} onLanded={handleLanded} />
          )}

          {/* Terminal jackpot dialog — never closes */}
          <GameDialog
            open={phase === "jackpot"}
            className="max-w-[360px] rounded-2xl border border-[#4ade80]/30 bg-[#0c120e]/95 p-5 text-center shadow-[0_0_50px_rgba(74,222,128,0.18)]"
          >
            <h2
              className={`${sora} text-2xl font-extrabold tracking-wide`}
              style={{ color: GREEN, textShadow: "0 0 18px rgba(74,222,128,0.6)" }}
            >
              {COPY.congratsTitle}
            </h2>
            <Image
              src={IMAGES.wonArt}
              alt={COPY.wonArtAlt}
              width={900}
              height={507}
              priority
              className="mt-4 w-full rounded-xl"
            />
            <p className="mb-4 mt-3 text-sm font-semibold" style={{ color: GOLD }}>
              {COPY.rewardsReady}
            </p>
            <CtaButtons
              claim={{
                label: COPY.claimLabel,
                href: CTA.claimUrl,
                className:
                  "!bg-[linear-gradient(180deg,#86efac_0%,#4ade80_45%,#16a34a_100%)] text-black shadow-[0_4px_18px_rgba(74,222,128,0.35)]",
              }}
              download={
                CTA.downloadUrl ? { label: COPY.downloadLabel, href: CTA.downloadUrl } : null
              }
              track={track}
            />
          </GameDialog>
        </div>
      )}
    </GameShell>
  );
}

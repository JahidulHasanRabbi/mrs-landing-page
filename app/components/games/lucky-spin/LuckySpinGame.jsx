"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import GameShell from "../shared/GameShell";
import GameDialog from "../shared/GameDialog";
import HudPill from "../shared/HudPill";
import CtaButtons from "../shared/CtaButtons";
import useFakeProgress from "../shared/useFakeProgress";
import useMetaPixel from "../shared/useMetaPixel";
import SpinGrid from "./SpinGrid";
import { ASSETS, COPY, CTA, SPINS, TIMINGS, TOKENS } from "./luckySpinData";

// Gold gradient for the serif headings (sampled from the Figma render).
const goldText =
  "bg-gradient-to-b from-[#f9dc8a] via-[#eebb4d] to-[#c8861b] bg-clip-text text-transparent";

// Emerald damask wallpaper, tiled across the stage. The tile is a mirrored
// 2×2 slice of the render so it repeats seamlessly; the vignette below keeps
// any residual seams in shadow.
const DAMASK_BG = {
  backgroundImage: `url(${ASSETS.bgTile})`,
  backgroundRepeat: "repeat",
  backgroundSize: "402px 220px",
};

function Vignette() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 35%, rgba(1,12,5,0.6) 100%)",
      }}
    />
  );
}

// Splash: title + pulsing SPIN NOW medallion + the gold "Loading...." plaque.
// Rendered as an opaque overlay above the game screen so the board image
// preloads underneath while the fake progress runs.
function LoadingScreen({ headingFontClass, onDone }) {
  useFakeProgress({ duration: TIMINGS.loadingMs, onDone });
  return (
    <motion.div
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-14 px-6"
      style={DAMASK_BG}
    >
      <Vignette />
      <h1 className={`relative text-4xl ${goldText} ${headingFontClass}`}>{COPY.title}</h1>
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="relative size-[176px]"
      >
        <Image
          src={ASSETS.medallion}
          alt=""
          fill
          priority
          sizes="176px"
          className="object-contain drop-shadow-[0_0_26px_rgba(255,205,80,0.45)]"
        />
      </motion.div>
      <motion.div
        animate={{ opacity: [1, 0.72, 1] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-[99px] w-[252px]"
      >
        <Image src={ASSETS.plaque} alt="Loading" fill priority sizes="252px" className="object-contain" />
      </motion.div>
    </motion.div>
  );
}

// Phase machine: loading → idle → spinning → reward (RM 50, spin 1 only) →
// idle → spinning → won (terminal popup). The two-spin script lives in SPINS.
export default function LuckySpinGame({ headingFontClass = "" }) {
  const [phase, setPhase] = useState("loading");
  const [round, setRound] = useState(0);
  const [tokens, setTokens] = useState(TOKENS.start);
  const track = useMetaPixel("lucky-spin");

  const spinConfig = SPINS[round];

  const handleSpinStart = () => {
    setPhase("spinning");
    setTokens((t) => t - TOKENS.costPerSpin);
    track("GamePlay", { spin: round + 1 });
  };

  const handleWin = () => {
    setPhase(spinConfig.terminal ? "won" : "reward");
  };

  const handleSpinAgain = () => {
    setRound((r) => r + 1);
    setPhase("idle");
  };

  return (
    <GameShell frameClassName="bg-[#021208]">
      <div aria-hidden className="absolute inset-0" style={DAMASK_BG} />
      <Vignette />

      <div className="relative flex min-h-dvh flex-col items-center px-4 pb-10 pt-16">
        <HudPill
          className={`absolute right-3 top-3 border-[#e9b949]/25! bg-black/30! text-[#f3d27a] ${headingFontClass}`}
        >
          {COPY.balanceLabel}: {tokens} {COPY.tokenUnit}
        </HudPill>

        <h1 className={`text-4xl ${goldText} ${headingFontClass}`}>{COPY.title}</h1>

        <div className="mt-12 w-full">
          <SpinGrid
            winnerTile={spinConfig.winnerTile}
            disabled={phase !== "idle"}
            onSpinStart={handleSpinStart}
            onWin={handleWin}
          />
        </div>

        <p className={`mt-6 px-6 text-center text-xs text-[#9fc2a4] ${headingFontClass}`}>
          {COPY.footnote}
        </p>
      </div>

      <AnimatePresence>
        {phase === "loading" && (
          <LoadingScreen headingFontClass={headingFontClass} onDone={() => setPhase("idle")} />
        )}
      </AnimatePresence>

      {/* Spin-1 reward popup: RM 50 free credit, then the player spins again. */}
      <GameDialog
        open={phase === "reward"}
        className="max-w-[340px] rounded-[26px] border-[3px] border-[#e9b949] bg-[#0a2113]/85 p-6 shadow-[0_0_80px_rgba(244,190,66,0.45)] backdrop-blur-md"
      >
        <h2 className={`text-center text-[26px] leading-tight text-white ${headingFontClass}`}>
          {SPINS[0].heading}
        </h2>
        <p className={`mt-5 text-center text-sm tracking-wide text-[#f3d27a] ${headingFontClass}`}>
          {SPINS[0].wonLabel}
        </p>
        <p className={`mt-1 text-center text-3xl ${goldText} ${headingFontClass}`}>
          {SPINS[0].prize}
        </p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleSpinAgain}
          className={`mt-6 block w-full cursor-pointer rounded-xl border-none bg-gradient-to-b from-[#f0c75e] to-[#c9891c] py-3.5 text-center text-2xl font-bold leading-none text-[#4a2c05] ${headingFontClass}`}
        >
          {SPINS[0].button}
        </motion.button>
      </GameDialog>

      {/* Terminal popup after spin 2 — never closes; the CTAs are the only exits. */}
      <GameDialog
        open={phase === "won"}
        className="max-w-[380px] rounded-[26px] border-[3px] border-[#e9b949] bg-[#0a2113]/85 p-6 shadow-[0_0_80px_rgba(244,190,66,0.45)] backdrop-blur-md"
      >
        <h2 className={`text-center text-[26px] leading-tight text-white ${headingFontClass}`}>
          {COPY.congrats}
        </h2>
        <p className={`mt-4 text-center text-sm tracking-wide text-[#f3d27a] ${headingFontClass}`}>
          {SPINS[1].wonLabel}
        </p>
        <div className="relative mx-auto mt-2 h-[132px] w-[110px]">
          <Image
            src={ASSETS.prizePhone}
            alt={SPINS[1].prize}
            fill
            sizes="110px"
            className="object-contain drop-shadow-[0_0_22px_rgba(255,205,80,0.5)]"
          />
        </div>
        <p className={`mt-2 text-center text-3xl ${goldText} ${headingFontClass}`}>
          {SPINS[1].prize}
        </p>
        <p className={`mt-3 text-center text-sm text-[#39e12c] ${headingFontClass}`}>
          {COPY.rewardsReady}
        </p>
        <div className="mt-5">
          <CtaButtons
            claim={{
              ...CTA.claim,
              className: `bg-none! bg-[#0c1a0f]/70! border border-[#e9b949]/80 text-[#f7ead0]! text-2xl leading-none ${headingFontClass}`,
            }}
            download={
              CTA.downloadUrl
                ? {
                    label: CTA.downloadLabel,
                    href: CTA.downloadUrl,
                    className: `border-none! bg-gradient-to-b from-[#f0c75e] to-[#c9891c] text-[#4a2c05]! text-2xl leading-none ${headingFontClass}`,
                  }
                : null
            }
            track={track}
          />
        </div>
        <p className="mt-4 text-center text-[11px] leading-snug text-[#9fc2a4]">{COPY.footnote}</p>
      </GameDialog>
    </GameShell>
  );
}

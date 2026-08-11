"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FaCoins } from "react-icons/fa";
import { goldGlowText } from "../../shared/motion";
import GameShell from "../shared/GameShell";
import GameDialog from "../shared/GameDialog";
import HudPill from "../shared/HudPill";
import CtaButtons from "../shared/CtaButtons";
import useFakeProgress from "../shared/useFakeProgress";
import useMetaPixel from "../shared/useMetaPixel";
import { ASSETS, GAME, COPY, LINKS } from "./smashEggData";

// ---------------------------------------------------------------------------
// Shared styling tokens for the funnel (yellow CTA, dark gold-bordered panels).
// ---------------------------------------------------------------------------

const YELLOW_BTN =
  "block w-full cursor-pointer rounded-xl bg-gradient-to-b from-[#ffe86d] via-[#ffd700] to-[#dfa400] py-3.5 text-center text-base font-bold text-[#3a2100] shadow-[0_3px_0_#8a6400,0_10px_20px_rgba(0,0,0,0.45)] disabled:cursor-not-allowed disabled:opacity-60";

const PANEL =
  "rounded-2xl border border-[#ffd700]/35 bg-[#38150a]/90 p-5 shadow-2xl backdrop-blur-md";

const INNER_CARD =
  "flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-black/45 px-4 py-4 text-center";

// Smash choreography (deterministic, ~1.4s total): shake → cracked frame →
// open frame + flash burst → result dialog.
const SHAKE_MS = 500;
const CRACK_MS = 350;
const OPEN_MS = 550;

const SHAKE = {
  x: [0, -9, 9, -7, 7, -4, 4, 0],
  rotate: [0, -3, 3, -2.5, 2.5, -1.5, 1.5, 0],
  transition: { duration: SHAKE_MS / 1000, ease: "easeInOut" },
};

const EGG_FRAMES = [
  { key: "idle", src: ASSETS.eggIdle },
  { key: "cracked", src: ASSETS.eggCracked },
  { key: "open", src: ASSETS.eggOpen },
];

// Gold particle burst: fixed angles/distances (not randomized) so every smash
// looks identical — same rule as the landing page's hardcoded BG_DOTS.
const PARTICLES = [
  { angle: -160, dist: 130, size: 8, delay: 0 },
  { angle: -130, dist: 160, size: 10, delay: 0.03 },
  { angle: -95, dist: 175, size: 7, delay: 0.06 },
  { angle: -65, dist: 155, size: 9, delay: 0.02 },
  { angle: -25, dist: 130, size: 8, delay: 0.05 },
  { angle: -145, dist: 90, size: 6, delay: 0.08 },
  { angle: -80, dist: 105, size: 6, delay: 0.1 },
  { angle: -40, dist: 95, size: 7, delay: 0.07 },
];

function Particles() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[36%] z-20 h-0 w-0">
      {PARTICLES.map((p, i) => {
        const rad = (p.angle * Math.PI) / 180;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(rad) * p.dist,
              y: Math.sin(rad) * p.dist,
              opacity: 0,
              scale: 0.4,
            }}
            transition={{ duration: 0.65, ease: "easeOut", delay: p.delay }}
            className="absolute rounded-full bg-gradient-to-b from-[#ffe86d] to-[#ffb800]"
            style={{ width: p.size, height: p.size, boxShadow: "0 0 8px rgba(255,215,0,0.8)" }}
          />
        );
      })}
    </div>
  );
}

// Splash: maroon screen, logo, slim fake-progress bar (~2.4s).
function Splash({ onDone }) {
  const progress = useFakeProgress({ duration: 2400, onDone });
  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-10 bg-[#2b0708] px-10"
    >
      <Image
        src={ASSETS.logo}
        alt="Smash Egg"
        width={144}
        height={144}
        priority
        className="rounded-3xl shadow-[0_0_40px_rgba(255,180,0,0.25)]"
      />
      <div className="h-2.5 w-full max-w-[250px] overflow-hidden rounded-full border border-white/10 bg-black/60">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#8db312] to-[#c6e14b]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  );
}

// Red "JACKPOT UNLOCKED" ribbon (pure CSS: clipped side tails behind the band).
function Ribbon({ children }) {
  return (
    <div className="relative mx-auto -mt-9 w-fit">
      <span
        aria-hidden
        className="absolute -left-3 top-1.5 h-full w-5 bg-[#7f1010] [clip-path:polygon(0_0,100%_0,100%_100%,0_100%,40%_50%)]"
      />
      <span
        aria-hidden
        className="absolute -right-3 top-1.5 h-full w-5 bg-[#7f1010] [clip-path:polygon(0_0,100%_0,60%_50%,100%_100%,0_100%)]"
      />
      <span className="relative block rounded-sm bg-gradient-to-b from-[#e5403a] to-[#a31212] px-5 py-1.5 text-sm font-extrabold tracking-[1.5px] text-[#ffe9a8] shadow-md">
        {children}
      </span>
    </div>
  );
}

export default function SmashEggGame() {
  const track = useMetaPixel(GAME.id);

  const [loaded, setLoaded] = useState(false);
  // "welcome" | "reveal" | "jackpot" | null — the funnel script decides.
  const [dialog, setDialog] = useState(null);
  const [tokens, setTokens] = useState(GAME.startTokens);
  const [round, setRound] = useState(0); // completed rounds
  const [frame, setFrame] = useState("idle"); // "idle" | "cracked" | "open"
  const [shaking, setShaking] = useState(false);
  const [burst, setBurst] = useState(false);
  const [busy, setBusy] = useState(false);

  const timers = useRef([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  const after = (ms, fn) => timers.current.push(setTimeout(fn, ms));

  // Warm the browser cache for every smash frame so the swaps never flicker
  // (the frames also stay mounted below, toggled via opacity).
  useEffect(() => {
    [ASSETS.eggIdle, ASSETS.eggCracked, ASSETS.eggOpen, ASSETS.flash].forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);

  const smash = () => {
    if (busy || dialog) return;
    const playedRound = round + 1;
    setBusy(true);
    track("GamePlay", { round: playedRound });
    setShaking(true);
    after(SHAKE_MS, () => {
      setShaking(false);
      setFrame("cracked");
    });
    after(SHAKE_MS + CRACK_MS, () => {
      setFrame("open");
      setBurst(true);
      setTokens((t) => t - GAME.tokensPerRound);
    });
    after(SHAKE_MS + CRACK_MS + OPEN_MS, () => {
      setBurst(false);
      setRound(playedRound);
      setDialog(playedRound >= GAME.totalRounds ? "jackpot" : "reveal");
    });
  };

  const continueRound = () => {
    setDialog(null);
    setFrame("idle");
    setBusy(false);
  };

  return (
    <GameShell frameClassName="bg-[#2b0708]" stageClassName="bg-[#2b0708]">
      <Image src={ASSETS.bg} alt="" fill priority sizes="475px" className="object-cover" />

      <div className="relative z-10 flex min-h-dvh flex-col items-center px-5 pb-6 pt-8">
        <div className="flex flex-col items-center gap-2.5">
          <HudPill
            icon={<FaCoins aria-hidden className="shrink-0 text-[#ffd700]" />}
            className="text-[#ffe9a8]"
          >
            <span>
              {COPY.hud.balance} <b className="text-[#ffd700]">{tokens}</b>
            </span>
          </HudPill>
          <HudPill className="text-[#ffe9a8]">{COPY.hud.cost}</HudPill>
        </div>

        <div className="relative flex w-full flex-1 items-center justify-center">
          {/* Ambient sunburst slowly rotating behind the egg. */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2">
            <motion.div
              className="relative h-full w-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 30, ease: "linear", repeat: Infinity }}
            >
              <Image src={ASSETS.sunburst} alt="" fill priority sizes="700px" className="object-contain opacity-70" />
            </motion.div>
          </div>

          <motion.div
            animate={shaking ? SHAKE : { x: 0, rotate: 0 }}
            className="relative z-10 mt-6 w-[70%] max-w-[300px]"
          >
            {/* All three egg frames stay mounted; opacity picks the visible one. */}
            <div className="relative aspect-[675/900]">
              {EGG_FRAMES.map((f) => (
                <Image
                  key={f.key}
                  src={f.src}
                  alt=""
                  fill
                  priority
                  sizes="300px"
                  className={`object-contain ${frame === f.key ? "opacity-100" : "opacity-0"}`}
                />
              ))}
            </div>

            {/* Ray-burst flash over the crack point (mounted always: no flicker). */}
            <div className="pointer-events-none absolute left-1/2 top-[36%] z-20 w-[90%] -translate-x-1/2 -translate-y-1/2">
              <motion.div
                initial={false}
                animate={burst ? { opacity: [0, 1, 0], scale: [0.35, 1.55] } : { opacity: 0, scale: 0.35 }}
                transition={burst ? { duration: 0.55, ease: "easeOut" } : { duration: 0 }}
              >
                <Image src={ASSETS.flash} alt="" width={397} height={400} className="w-full" />
              </motion.div>
            </div>

            {burst && <Particles />}
          </motion.div>
        </div>

        <button
          type="button"
          onClick={smash}
          disabled={busy || dialog !== null}
          className={`${YELLOW_BTN} relative z-10 text-lg`}
        >
          {COPY.smashCta}
        </button>
      </div>

      {/* Welcome */}
      <GameDialog open={dialog === "welcome"} className={PANEL}>
        <h2 className="text-center text-lg font-extrabold tracking-[3px] text-white">
          {COPY.welcome.heading}
        </h2>
        <div className={`mt-4 ${INNER_CARD}`}>
          <FaCoins aria-hidden className="text-3xl text-[#ffd700]" />
          <p className="text-xs font-bold tracking-[1px] text-[#ffd700]">
            {COPY.welcome.receivedLabel}
          </p>
          <p className="text-base font-bold text-white">{COPY.welcome.amount}</p>
        </div>
        <button type="button" onClick={continueRound} className={`mt-5 ${YELLOW_BTN}`}>
          {COPY.welcome.cta}
        </button>
      </GameDialog>

      {/* Round 1–2 reveal */}
      <GameDialog open={dialog === "reveal"} className={PANEL}>
        <h2 className="text-center text-lg font-extrabold tracking-[3px] text-[#ffd700]">
          {COPY.reveal.heading}
        </h2>
        <div className={`mt-4 ${INNER_CARD}`}>
          <FaCoins aria-hidden className="text-3xl text-[#ffd700]" />
          <p className="text-xs font-bold tracking-[1px] text-[#ffd700]">
            {COPY.reveal.receivedLabel}
            <br />
            {COPY.reveal.amount}
          </p>
          <p className="text-[11px] text-white/70">
            {COPY.reveal.remainingLabel} {tokens}
          </p>
        </div>
        <button type="button" onClick={continueRound} className={`mt-5 ${YELLOW_BTN}`}>
          {COPY.reveal.cta}
        </button>
      </GameDialog>

      {/* Terminal jackpot — never closes; the smash button stays disabled behind it. */}
      <GameDialog open={dialog === "jackpot"} className={PANEL}>
        <h2 className="text-center text-lg font-extrabold tracking-[2px] text-white">
          {COPY.jackpot.heading}
        </h2>
        <div className="mt-6 rounded-xl border border-[#ffd700]/25 bg-black/55 px-4 pb-3 pt-6 text-center">
          <Ribbon>{COPY.jackpot.ribbon}</Ribbon>
          <p className="mt-3 text-xs text-white/80">{COPY.jackpot.unlockedLabel}</p>
          <p className="mt-1 text-4xl font-extrabold text-[#ffd700]" style={goldGlowText}>
            {COPY.jackpot.amount}
          </p>
          <Image
            src={ASSETS.jackpotCoins}
            alt=""
            width={900}
            height={507}
            className="mx-auto mt-2 w-[72%]"
          />
        </div>
        <p className="mt-4 text-center text-xs font-bold tracking-[1.5px] text-[#ffe9a8]">
          {COPY.jackpot.ready}
        </p>
        <div className="mt-3">
          <CtaButtons
            claim={{
              label: COPY.jackpot.claimLabel,
              href: LINKS.claim,
              // Figma: Claim is the green gradient here, not the default gold.
              className:
                "[background:linear-gradient(to_bottom,#b7e35c,#57a51f)]! text-[#0e2a00]! shadow-[0_3px_0_#2f6b0a,0_10px_20px_rgba(0,0,0,0.45)]",
            }}
            download={{
              label: COPY.jackpot.downloadLabel,
              href: LINKS.download,
              // Figma: Download is the yellow gradient, not the dark secondary.
              className:
                "[background:linear-gradient(to_bottom,#ffe86d,#dfa400)]! border-0! text-[#3a2100]! shadow-[0_3px_0_#8a6400,0_10px_20px_rgba(0,0,0,0.45)]",
            }}
            track={track}
          />
        </div>
      </GameDialog>

      <AnimatePresence>
        {!loaded && (
          <Splash
            onDone={() => {
              setLoaded(true);
              setDialog("welcome");
            }}
          />
        )}
      </AnimatePresence>
    </GameShell>
  );
}

// All copy, CTA URLs, timings and asset paths for the Penalty Kick funnel.
// Content/presentation split per repo convention — edit text/links here,
// not in the JSX.

export const GAME_NAME = "penalty-kick";

export const COPY = {
  header: "PENALTY KICK",
  loadingCaption: "INITIALIZING ARENA",
  loadingSub: "Connecting to Global Leaderboards...",
  swipePrompt: "SWIPE TO KICK",
  goal: "GOAL!",
  congratsTitle: "CONGRATULATIONS!",
  wonArtAlt: "You have won RM 500,000",
  rewardsReady: "Your Rewards are Ready",
  claimLabel: "Claim Now!",
  downloadLabel: "Download Now",
};

export const HUD = {
  tokensLabel: "TOKENS",
  costLabel: "TOKEN/SHOT",
  startTokens: 20,
  costPerShot: 10,
};

export const CTA = {
  claimUrl: "https://kgame99.com/register/SMSRegister",
  // No APK link supplied by the client for Kgame99 yet (plan contract,
  // decision recorded). CtaButtons hides the Download button while null —
  // it auto-appears once a URL is set here.
  downloadUrl: null,
};

export const TIMINGS = {
  loadingMs: 2800, // fake "INITIALIZING ARENA" progress duration
  kickMs: 650, // ball flight, ease-out
  keeperDelayMs: 150, // keeper reads the shot before diving
  keeperFrameMs: 130, // dive flipbook frame swap (ported from mrs-g6)
  goalHoldMs: 1400, // celebrate before the jackpot dialog
};

// Trajectory / choreography constants, ported from the mrs-g6 physics on the
// same 475-px design basis.
export const KICK = {
  goalHalfWidthPct: 0.36, // ball at |aim|=1 still lands clearly inside the post
  minCornerAim: 0.45, // near-vertical swipes get pushed out to a corner
  keeperShoulderRatio: 0.221, // landing height above goal base, ÷ surface width
  keeperDiveMag: 0.6, // wrong-footed keeper commits at reduced reach
  diveTravelRatio: 0.358, // keeper full-aim travel ÷ surface width (170/475)
  ballSpinDeg: 540, // ~1.5 revolutions over the flight
};

const BASE = "/assets/games/penalty-kick";

export const IMAGES = {
  stadiumBg: `${BASE}/bg/stadium.webp`,
  goalpost: `${BASE}/goalpost.webp`,
  ball: `${BASE}/ball/Football.webp`,
  wonArt: `${BASE}/won-rm500k.webp`,
};

export const KEEPER_SPRITES = {
  noMove: `${BASE}/keeper/no-move.webp`,
  diveLeft: [
    `${BASE}/keeper/jump-left-1.webp`,
    `${BASE}/keeper/jump-left-2.webp`,
    `${BASE}/keeper/jump-left-3.webp`,
    `${BASE}/keeper/jump-left-4.webp`,
  ],
  diveRight: [
    `${BASE}/keeper/jump-right-1.webp`,
    `${BASE}/keeper/jump-right-2.webp`,
    `${BASE}/keeper/jump-right-3.webp`,
    `${BASE}/keeper/jump-right-4.webp`,
  ],
};

export const AUDIO = {
  whistle: `${BASE}/audio/whistle.mp3`,
  kick: `${BASE}/audio/kick.mp3`,
  goal: `${BASE}/audio/goal-cheer.mp3`,
  tap: `${BASE}/audio/ui-tap.mp3`,
};

// Everything that must be in cache BEFORE the kick fires, so the keeper's
// dive flipbook never fetches mid-swap (approach ported from mrs-g6 assets.js).
const PRELOAD_SRCS = [
  KEEPER_SPRITES.noMove,
  ...KEEPER_SPRITES.diveLeft,
  ...KEEPER_SPRITES.diveRight,
  IMAGES.ball,
  IMAGES.goalpost,
  IMAGES.wonArt,
];

let preloadStarted = false;

// Fire-and-forget cache warm during the loading splash. decode() forces the
// browser to fully fetch AND decode each bitmap, so every <img src> swap in
// the dive is a guaranteed cache hit. No-op on SSR and on repeat calls.
export function preloadGameAssets() {
  if (preloadStarted || typeof window === "undefined") return;
  preloadStarted = true;
  for (const src of PRELOAD_SRCS) {
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
  }
}

// All Smash Egg copy, numbers, CTA links and asset paths — content/presentation
// split, matching landingData.js. The play script is deterministic by design
// (client requirement: "It is not random") — every visitor gets 3 rounds of
// 10 tokens, two RM0.01 reveals, then the guaranteed RM 8,888 jackpot.

const ASSET_BASE = "/assets/games/smash-egg";

export const ASSETS = {
  logo: `${ASSET_BASE}/logo.webp`,
  bg: `${ASSET_BASE}/bg.webp`,
  sunburst: `${ASSET_BASE}/sunburst.webp`,
  eggIdle: `${ASSET_BASE}/egg-idle.webp`,
  eggCracked: `${ASSET_BASE}/egg-cracked.webp`,
  eggOpen: `${ASSET_BASE}/egg-open.webp`,
  flash: `${ASSET_BASE}/flash.webp`,
  jackpotCoins: `${ASSET_BASE}/jackpot-coins.webp`,
};

export const GAME = {
  id: "smash-egg",
  startTokens: 30,
  tokensPerRound: 10,
  totalRounds: 3,
};

export const COPY = {
  hud: {
    balance: "Free Token Balance:",
    cost: "10 Tokens / round",
  },
  smashCta: "Click to Smash",
  welcome: {
    heading: "🎁 WELCOME!",
    receivedLabel: "YOU HAVE RECEIVED",
    amount: "30 Free Tokens",
    cta: "Start Playing",
  },
  reveal: {
    heading: "CONGRATULATIONS",
    receivedLabel: "YOU HAVE RECEIVED",
    amount: "RM0.01",
    remainingLabel: "Remaining Tokens:",
    cta: "Continue",
  },
  jackpot: {
    heading: "🎉 CONGRATULATIONS!",
    ribbon: "JACKPOT UNLOCKED",
    unlockedLabel: "You've unlocked",
    amount: "RM 8,888",
    ready: "YOUR REWARD IS READY!",
    claimLabel: "Claim Now!!",
    downloadLabel: "Download Now",
  },
};

export const LINKS = {
  claim: "https://lv918.com/RFA36581672",
  download: "https://lv918app.tianxiadiyiapps.com/",
};

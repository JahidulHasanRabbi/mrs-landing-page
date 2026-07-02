// All copy, CTA URLs, timings, asset paths and board geometry for the
// Lucky Spin funnel (station: Ubetclub). Presentation lives in
// LuckySpinGame.jsx / SpinGrid.jsx — change content here, not in the JSX.

const ASSET_BASE = "/assets/games/lucky-spin";

export const ASSETS = {
  frame: `${ASSET_BASE}/frame.webp`,
  tileGoldQ: `${ASSET_BASE}/tile-gold-q.webp`,
  tileGreenQ: `${ASSET_BASE}/tile-green-q.webp`,
  tileGreen: `${ASSET_BASE}/tile-green.webp`,
  prizePhone: `${ASSET_BASE}/prize-phone.webp`,
  prizeJewels: `${ASSET_BASE}/prize-jewels.webp`,
  prizeBoat: `${ASSET_BASE}/prize-boat.webp`,
  medallion: `${ASSET_BASE}/medallion.webp`,
  plaque: `${ASSET_BASE}/plaque.webp`,
  bgTile: `${ASSET_BASE}/bg-tile.webp`,
  wonArt: `${ASSET_BASE}/won-rm500k.webp`,
};

export const COPY = {
  title: "Lucky Spin",
  balanceLabel: "Balance",
  tokenUnit: "token",
  spinAria: "Spin now",
  congrats: "Congratulations!!",
  wonArtAlt: "You have won RM 500,000",
  rewardsReady: "Your Rewards are Ready",
};

export const TOKENS = {
  start: 50,
  costPerSpin: 10,
};

export const CTA = {
  claim: { label: "Join Now!!", href: "https://ubetclub.com/register/SMSRegister" },
  // Client hasn't supplied the Ubetclub APK link yet — the Download button
  // auto-appears in the jackpot popup once this URL is set (plan contract).
  downloadUrl: null,
  downloadLabel: "Download Now",
};

export const TIMINGS = {
  loadingMs: 2400, // fake splash progress
  spinDurationMs: 5600, // one eased rotation drives both the arrow and the highlight
  winnerPulseMs: 700, // winning-tile pulse before the popup opens
  medallionTurns: 4, // full medallion rotations during the spin
};

// Composited board geometry, straight from the Figma dev node: a 376×348
// frame with a 290×298 tile field offset (41, 21) inside it. Every rect below
// is in frame coordinates (field offset already applied) and converted to
// percentages at render time so the board scales with the stage.
//
// Outer-tile indices are laid out
//   [0][1][2]
//   [3][ ][4]
//   [5][6][7]
// and walked clockwise from the top-left corner.
export const BOARD = {
  width: 376,
  height: 348,
  tiles: [
    { img: "tileGoldQ", x: 41, y: 21, w: 90, h: 89 },
    {
      img: "tileGreen", x: 147, y: 18, w: 79, h: 90,
      prize: { img: "prizePhone", x: 167, y: 38, w: 40, h: 51 },
    },
    { img: "tileGoldQ", x: 241, y: 21, w: 90, h: 89 },
    { img: "tileGreenQ", x: 41, y: 125, w: 81, h: 90 },
    {
      img: "tileGreen", x: 245, y: 120, w: 85, h: 97,
      prize: { img: "prizeJewels", x: 258, y: 149, w: 61.5, h: 41 },
    },
    { img: "tileGoldQ", x: 41, y: 229, w: 90, h: 89 },
    {
      img: "tileGreen", x: 147, y: 227, w: 79, h: 90,
      prize: { img: "prizeBoat", x: 166, y: 249, w: 49, h: 42 },
    },
    { img: "tileGoldQ", x: 241, y: 229, w: 90, h: 89 },
  ],
  // SPIN NOW medallion: 133px square centered in the 187.8px Figma box at
  // field (48.59, 45.58) → frame (116.99, 93.98). The exported art is upright
  // (arrow up), which is the resting pose in the reference render, so it
  // rests at 0° — Figma's rotate-132 is the mid-spin frame, not the idle one.
  medallion: { x: 116.99, y: 93.98, size: 133, restRotation: 0 },
  // Tile the medallion arrow points at for each 45° of clockwise rotation,
  // starting from the resting arrow-up pose (top-middle first). The highlight
  // is driven by the arrow's rotation, so the spin's final angle is derived
  // from winnerTile's position in this order.
  pointerOrder: [1, 2, 4, 7, 6, 5, 3, 0],
  // Must be a mystery "?" tile: the popup awards RM 500,000, which would
  // contradict a tile showing a concrete prize (phone/jewels/boat).
  winnerTile: 2, // top-right gold "?"
};

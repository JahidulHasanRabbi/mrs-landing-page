// All copy, CTA URLs, timings, asset paths and board geometry for the
// Lucky Spin funnel (station: Ubetclub). Presentation lives in
// LuckySpinGame.jsx / SpinGrid.jsx — change content here, not in the JSX.

const ASSET_BASE = "/assets/games/lucky-spin";

export const ASSETS = {
  board: `${ASSET_BASE}/board.webp`,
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
  spinRounds: 3, // full clockwise laps before landing
  stepDelayMinMs: 70, // first highlight hop (fast)
  stepDelayMaxMs: 260, // final highlight hop (slow, ease-out ramp)
  winnerPulseMs: 600, // winning-tile pulse before the popup opens
  medallionTurns: 3, // full medallion rotations during the spin
};

// Geometry of `board.webp` (sliced from the Figma render at 350×348 native,
// exported 2× at 700×696). Tile/medallion overlay boxes are expressed in the
// native 350×348 coordinate space and converted to percentages at render time
// so they track the board at any display width.
export const BOARD = {
  width: 350,
  height: 348,
  cols: [32, 134, 233], // left edge of each tile column
  rows: [33, 136, 241], // top edge of each tile row
  tile: 74, // tiles are square
  medallion: { x: 119, y: 104, w: 103, h: 123 }, // center SPIN NOW badge (incl. arrow)
  // Outer-tile indices laid out
  //   [0][1][2]
  //   [3][ ][4]
  //   [5][6][7]
  // walked clockwise from the top-left corner.
  clockwise: [0, 1, 2, 4, 7, 6, 5, 3],
  winnerTile: 1, // top-middle (the phone prize — the popup names the real prize)
};

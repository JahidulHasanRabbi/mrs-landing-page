// Static content for the public marketing landing page (Figma node 1334:1355).
// Kept separate from the component so copy/asset edits don't touch layout code.

export const VIP_TIERS = [
  { name: "Starlight", img: "/assets/landing/vip-tiers-icons/1.png" },
  { name: "Comet", img: "/assets/landing/vip-tiers-icons/2.png" },
  { name: "Meteor", img: "/assets/landing/vip-tiers-icons/3.png" },
  { name: "Nebula", img: "/assets/landing/vip-tiers-icons/4.png" },
  { name: "Galaxy", img: "/assets/landing/vip-tiers-icons/5.png" },
  { name: "Universe", img: "/assets/landing/vip-tiers-icons/6.png" },
  { name: "Supernova", img: "/assets/landing/vip-tiers-icons/7.png" },
  { name: "Cosmic Emperor", img: "/assets/landing/vip-tiers-icons/8.png" },
  { name: "Cosmic King", img: "/assets/landing/vip-tiers-icons/9.png" },
];

export const GAMES = [
  // The playable games moved to their own standalone repos/sites
  // (smeshegg-landing-page, peneanlty_kick, lucky_spin_landing-page).
  // Set `href` to a game's deployed URL to send its Play Now there;
  // cards without an href open a random partner link.
  {
    name: "Egg Smash",
    img: "/assets/landing/game-egg.png",
    description:
      "Crack open mystery eggs for instant prizes. Every smash could reveal bonus points, free spins, or exclusive rewards.",
  },
  {
    name: "Daily Spin",
    img: "/assets/landing/game-spin.png",
    description:
      "Spin the wheel of fortune once a day for guaranteed rewards. Build your streak to unlock bigger and better prizes.",
  },
  {
    name: "Penalty Kick",
    img: "/assets/landing/Penalty-Kick.png",
    description:
      "Step up to the spot and beat the keeper. One perfect swipe could win you the grand prize.",
  },
  {
    name: "Mart",
    img: "/assets/landing/game-mart.png",
    description:
      "Redeem your earned points for exclusive gifts, bonus rewards, and special items. Discover a wide selection of exciting redemption options.",
  },
  {
    name: "Leaderboard",
    img: "/assets/landing/game-leaderboard.png",
    description:
      "Compete against players worldwide and climb the ranks. Top the leaderboard each season to claim elite rewards.",
  },
  {
    name: "VIP Check-in",
    img: "/assets/landing/game-vip-checkin.png",
    description:
      "Check in daily to earn VIP points and keep your membership tier. Consistency pays off with premium perks and bonuses.",
  },
  {
    name: "VIP Membership",
    img: "/assets/landing/game-vip-membership.png",
    description:
      "Unlock exclusive benefits across nine prestige tiers. Enjoy higher rewards, priority support, and luxury bonuses.",
  },
];

// Shared Telegram contact — every partner's Telegram button points here.
export const TELEGRAM_URL = "https://t.me/imlvyhere";

export const PARTNERS = [
  { name: "Kgame99", logo: "/assets/landing/partner-kgame99.png", claimUrl: "https://kgame99.com/RFA27807719", bigLogo: true },
  { name: "LV918", logo: "/assets/landing/partner-lv918.png", claimUrl: "https://lv918.com/RFA27808136", bigLogo: true },
  { name: "Ubetclub", logo: "/assets/landing/partner-ubetclub.png", claimUrl: "https://ubetclub.com/RFA27808309", bigLogo: true },
  { name: "EP369", logo: "/assets/landing/partner-ep369.png", claimUrl: "https://ep369.me/RFA27807A91" },
  { name: "Acebet77", logo: "/assets/landing/partner-acebet77.png", claimUrl: "https://acebet77.me/RFA27807081" },
  { name: "N1gang", logo: "/assets/landing/partner-n1gang.png", claimUrl: "https://n1gang.net/RFA27808A91" },
];

// Destinations for the game carousel's "Play Now" button on cards without their
// own `href` — it opens one of these at random on each click. Derived from
// PARTNERS so there's a single source of truth for the referral links.
export const PLAY_NOW_LINKS = PARTNERS.map((p) => p.claimUrl);

export function pickPlayNowLink() {
  return PLAY_NOW_LINKS[Math.floor(Math.random() * PLAY_NOW_LINKS.length)];
}

// Footer / dropdown navigation. Each entry maps a label to its route; the routes
// are the legal/info pages built from the source content document.
export const FOOTER_LINKS = [
  { label: "Download", href: "/download" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Responsible Gaming", href: "/responsible-gaming" },
  { label: "Affiliate Program", href: "/affiliate-program" },
  { label: "FAQ", href: "/faq" },
];

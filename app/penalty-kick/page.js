import PenaltyKickGame from "@/app/components/games/penalty-kick/PenaltyKickGame";

// Ad-funnel playable landing (station Kgame99) — intentionally noindex and
// absent from sitemap.js; it will move to its own domain later.
export const metadata = {
  // `absolute` opts out of the root layout's "%s — KingGroup44" template —
  // this funnel belongs to the Kgame99 station, not the KingGroup44 brand.
  title: { absolute: "Penalty Kick — Win RM 500,000" },
  description:
    "Take the penalty kick, beat the keeper, and claim your RM 500,000 reward.",
  robots: { index: false, follow: false },
};

export default function PenaltyKickPage() {
  return <PenaltyKickGame />;
}

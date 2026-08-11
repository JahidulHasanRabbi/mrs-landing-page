import SmashEggGame from "../components/games/smash-egg/SmashEggGame";

// Ad-funnel page: deliberately noindex (will move to its own domain) and not
// listed in sitemap.js.
export const metadata = {
  title: { absolute: "Smash Egg — Win RM 8,888" },
  description:
    "Smash the golden egg with 30 free tokens and unlock a guaranteed RM 8,888 jackpot reward.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SmashEggGame />;
}

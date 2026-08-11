import { Cinzel_Decorative } from "next/font/google";
import LuckySpinGame from "../components/games/lucky-spin/LuckySpinGame";

// The ornate gold serif used across the Figma design (headings, buttons, HUD).
const cinzel = Cinzel_Decorative({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: { absolute: "Lucky Spin — Win a Samsung A55" },
  description:
    "Play the free two-spin Lucky Spin experience for RM 50 credit and a chance to win a Samsung A55 with Ubetclub.",
  robots: { index: false, follow: false },
};

export default function LuckySpinPage() {
  return <LuckySpinGame headingFontClass={cinzel.className} />;
}

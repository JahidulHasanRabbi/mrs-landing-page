import { Cinzel_Decorative } from "next/font/google";
import LuckySpinGame from "../components/games/lucky-spin/LuckySpinGame";

// The ornate gold serif used across the Figma design (headings, buttons, HUD).
const cinzel = Cinzel_Decorative({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: { absolute: "Lucky Spin — Win RM 500,000" },
  description:
    "Spin the ornate Lucky Spin board for free and claim your RM 500,000 reward with Ubetclub.",
  robots: { index: false, follow: false },
};

export default function LuckySpinPage() {
  return <LuckySpinGame headingFontClass={cinzel.className} />;
}

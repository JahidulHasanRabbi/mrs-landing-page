import FaqPage from "../components/legal/FaqPage";

export const metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about KingGroup44 accounts, deposits, withdrawals, bonuses, games, responsible gaming, and support.",
  alternates: {
    canonical: "/faq",
  },
};

export default function Page() {
  return <FaqPage />;
}

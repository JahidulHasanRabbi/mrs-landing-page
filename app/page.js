import LandingPage from "./components/landing/LandingPage";

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "KingGroup44",
  alternateName: "King Group 44",
  url: "https://kinggroup44.com/",
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <LandingPage />
    </>
  );
}

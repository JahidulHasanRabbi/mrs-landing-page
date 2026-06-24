"use client";

// /download — the casino-app download catalogue. One page lists every brand from
// 1mdownload.com; each card carries the three platform buttons (Android / iOS /
// Windows PC). Platforms a brand doesn't ship show as a disabled button so the
// layout stays uniform without promising a download that isn't there.

import Image from "next/image";
import { motion } from "framer-motion";
import { DOWNLOAD_PRODUCTS, DOWNLOAD_PLATFORMS } from "./downloadData";
import { mono, fadeUp, stagger, inViewTall } from "../shared/motion";
import { MaskIcon, Shine } from "../shared/SiteChrome";
import { ContentPage } from "../legal/primitives";

// One platform button. A real `href` renders a gold CTA that fills on hover; a
// null link renders a muted, non-interactive "unavailable" button.
function PlatformButton({ platform, href, product, shineDelay }) {
  if (!href) {
    return (
      <div
        aria-disabled="true"
        title={`${platform.label} is not available for ${product}`}
        className={`flex items-center justify-center gap-2.5 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] px-4 py-3 text-sm font-extrabold uppercase tracking-[1.2px] text-[#5c5a4f] ${mono}`}
      >
        <MaskIcon src={platform.icon} className="size-5 opacity-50" />
        {platform.label}
      </div>
    );
  }
  return (
    <motion.a
      href={href}
      // External app files (some are itms-services:// OTA installs) — same-tab so
      // the browser's download/install prompt fires, matching 1mdownload.
      rel="nofollow noopener noreferrer"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`group/btn relative flex items-center justify-center gap-2.5 overflow-hidden rounded-lg border border-[rgba(255,215,0,0.55)] bg-[rgba(255,215,0,0.06)] px-4 py-3 text-sm font-extrabold uppercase tracking-[1.2px] text-[#ffd700] transition-colors hover:bg-[#ffd700] hover:text-[#3a3000] ${mono}`}
    >
      <Shine delay={shineDelay} />
      <MaskIcon src={platform.icon} className="size-5" />
      {platform.label}
    </motion.a>
  );
}

function DownloadCard({ product, priority = false }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-[#ffd700] p-6 shadow-[inset_-9px_8px_10px_0px_rgba(0,0,0,0.25)] sm:p-8"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a5205] to-[#051d02]" />
      <div className="relative flex flex-col gap-6">
        {/* Brand wordmark — fixed-height box keeps every card aligned despite the
         * logos' wildly different aspect ratios. */}
        <div className="relative mx-auto h-20 w-full sm:h-24">
          <Image
            src={product.logo}
            alt={`${product.name} download`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 90vw, 420px"
            className="object-contain drop-shadow-[0px_0px_12px_rgba(0,0,0,0.45)]"
          />
        </div>
        {/* Three platform buttons, stacked full-width like the reference. */}
        <div className="flex flex-col gap-3">
          {DOWNLOAD_PLATFORMS.map((platform, i) => (
            <PlatformButton
              key={platform.key}
              platform={platform}
              href={product.links[platform.key]}
              product={product.name}
              shineDelay={i * 0.6}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function DownloadPage() {
  return (
    <ContentPage
      title="App Downloads"
      eyebrow="KingGroup44 · Download Center"
      tagline="Fast, secure access to Malaysia's top casino apps — Mega888, 918Kiss, Pussy888 and more. Pick your device and download in one tap."
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={inViewTall}
        variants={stagger}
        className="grid grid-cols-1 gap-6 sm:grid-cols-2"
      >
        {DOWNLOAD_PRODUCTS.map((product, i) => (
          // First row is above the fold — eager-load those logos for a clean LCP.
          <DownloadCard key={product.name} product={product} priority={i < 2} />
        ))}
      </motion.div>

      {/* Install hint — these are sideloaded apps, so a one-line nudge saves users
       * the "blocked install" confusion. */}
      <motion.p
        initial="hidden"
        whileInView="visible"
        viewport={inViewTall}
        variants={fadeUp}
        className={`mt-10 text-center text-xs leading-6 text-[#999077] ${mono}`}
      >
        Android: allow installs from unknown sources if prompted. iOS: open in Safari and
        trust the profile under Settings → General → VPN &amp; Device Management.
      </motion.p>
    </ContentPage>
  );
}

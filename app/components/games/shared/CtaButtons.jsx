"use client";

import { motion } from "framer-motion";
import { FiDownload } from "react-icons/fi";

const BASE = "block w-full cursor-pointer rounded-xl py-3.5 text-center font-bold";

// Jackpot-popup CTAs. Claim/Join is required; Download renders only when a URL
// is configured (client hasn't supplied all of them yet — see plan contract).
// Same-tab navigation on purpose: the Meta pixel queues its beacon before the
// page unloads, so tracking survives the redirect.
export default function CtaButtons({ claim, download = null, track = () => {} }) {
  return (
    <div className="flex w-full flex-col gap-3">
      <motion.a
        href={claim.href}
        rel="nofollow"
        whileTap={{ scale: 0.97 }}
        onClick={() => track("ClaimNowClick")}
        className={`${BASE} bg-gradient-to-b from-[#ffe86d] to-[#ffb800] text-black ${claim.className || ""}`}
      >
        {claim.label}
      </motion.a>
      {download?.href && (
        <motion.a
          href={download.href}
          rel="nofollow"
          whileTap={{ scale: 0.97 }}
          onClick={() => track("DownloadNowClick")}
          className={`${BASE} border border-white/25 bg-black/40 text-white ${download.className || ""}`}
        >
          <span className="inline-flex items-center justify-center gap-2">
            {download.label}
            <FiDownload aria-hidden />
          </span>
        </motion.a>
      )}
    </div>
  );
}

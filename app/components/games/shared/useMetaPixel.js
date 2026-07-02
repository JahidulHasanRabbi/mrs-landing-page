"use client";

import { useCallback, useEffect } from "react";

// The standard Meta Pixel bootstrap (official snippet, sans the <noscript>
// fallback — these funnels are JS-only games). Defines a queuing `fbq` stub and
// async-loads fbevents.js.
function injectFbq() {
  const fbq = function () {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  };
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  const first = document.getElementsByTagName("script")[0];
  first.parentNode.insertBefore(script, first);
}

// Ad-funnel tracking: reads the `pixel` query param on mount, bootstraps the
// Meta Pixel when present, and returns a stable `track(eventName, data)` that
// fires `fbq('trackCustom', …)` tagged with the game name. No pixel param (or
// any failure) → silent no-op; tracking must never break the game.
export default function useMetaPixel(game) {
  useEffect(() => {
    try {
      const pixelId = new URLSearchParams(window.location.search).get("pixel");
      if (!pixelId || window.fbq) return;
      injectFbq();
      window.fbq("init", pixelId);
      window.fbq("track", "PageView");
    } catch {
      // best-effort only
    }
  }, []);

  const track = useCallback(
    (eventName, data = {}) => {
      try {
        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("trackCustom", eventName, { game, ...data });
        }
      } catch {
        // best-effort only
      }
    },
    [game]
  );

  return track;
}

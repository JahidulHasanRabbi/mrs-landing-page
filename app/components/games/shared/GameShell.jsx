"use client";

import { MotionConfig } from "framer-motion";

// Layout wrapper for the mobile-portrait game funnels: a full-height page frame
// (themed per game via frameClassName) with a clamped 475px "phone stage"
// centered on desktop. Everything inside honors prefers-reduced-motion via
// MotionConfig, matching the landing page convention.
export default function GameShell({ children, frameClassName = "", stageClassName = "" }) {
  return (
    <MotionConfig reducedMotion="user">
      <main className={`min-h-dvh w-full flex justify-center ${frameClassName}`}>
        <div className={`relative w-full max-w-[475px] min-h-dvh overflow-hidden ${stageClassName}`}>
          {children}
        </div>
      </main>
    </MotionConfig>
  );
}

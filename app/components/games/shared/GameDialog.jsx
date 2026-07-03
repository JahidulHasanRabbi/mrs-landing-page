"use client";

import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../../shared/motion";

// Non-dismissable popup overlay. Rendered inside the GameShell stage, so it's
// `absolute` (not fixed) and stays clamped to the 475px phone frame on desktop.
// There is intentionally no close button and no backdrop click handler — the
// funnel script decides when `open` flips false. Panel visuals (bg, border,
// radius) come from the caller via className so each game themes its own.
export default function GameDialog({ open, children, className = "" }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ duration: 0.45, ease: EASE }}
            className={`relative w-full ${className}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

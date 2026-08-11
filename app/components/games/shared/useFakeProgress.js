"use client";

import { useEffect, useRef, useState } from "react";

// Fake splash-screen progress, 0→100. Cubic-out easing so it rushes through the
// early percentages and crawls near the end (loading-bar theatrics), but always
// lands on exactly 100 at `duration`, then fires onDone once.
export default function useFakeProgress({ duration = 2600, onDone } = {}) {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);
  // Keep the latest onDone without restarting the animation when the caller
  // passes a fresh closure each render.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const start = performance.now();
    let frame;

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current?.();
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  return progress;
}

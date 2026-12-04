"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The ten-foot screen from the story beside it, as a small 3D model. The 3D code only loads when the
 * model is about to be seen; until then, or where 3D isn't available, there's a picture of it.
 */
export default function Wall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let unmount: (() => void) | undefined;
    const near = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        try {
          const { mountWall } = await import("@/lib/wallScene");
          if (gone) return;
          unmount = mountWall(el, window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => setReady(true));
        } catch {
          // No 3D here. The picture stays.
        }
      },
      { rootMargin: "400px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      unmount?.();
    };
  }, []);

  return (
    <div className={`wall${ready ? " ready" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/web/wall.webp" width={800} height={990} loading="lazy" alt="A small figure in a grey beanie reaching towards an interactive wall twice their height" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}

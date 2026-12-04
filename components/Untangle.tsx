"use client";

import { useEffect, useRef } from "react";

const COUNT = 61;
const FOUND = 40;
// Fixed "random" numbers, so the server and the browser draw the same mess.
const noise = (i: number, seed: number) => {
  const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
};

/** The headline, drawn: a mess that settles until one thing stands out. Run a pointer through it and it settles again. */
export default function Untangle() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const sticks = Array.from(box.children) as HTMLElement[];
    const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    const tidy = (stick: HTMLElement, wait: number) => {
      clearTimeout(timers.get(stick));
      timers.set(
        stick,
        setTimeout(() => {
          stick.style.setProperty("--r", "0deg");
          stick.style.setProperty("--x", "0px");
          stick.style.setProperty("--y", "0px");
        }, wait),
      );
    };
    sticks.forEach((stick, i) => tidy(stick, 700 + i * 14));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stir = (e: PointerEvent) => {
      if (still) return;
      sticks.forEach((stick, i) => {
        if (i === FOUND) return;
        const away = stick.offsetLeft - box.offsetLeft - (e.clientX - box.getBoundingClientRect().left);
        if (Math.abs(away) > 70) return;
        stick.style.setProperty("--r", `${(away < 0 ? -1 : 1) * (70 - Math.abs(away)) * 0.9}deg`);
        tidy(stick, 350);
      });
    };
    box.addEventListener("pointermove", stir);
    return () => {
      box.removeEventListener("pointermove", stir);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="untangle" ref={ref} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <i
          key={i}
          className={i === FOUND ? "it" : undefined}
          style={
            {
              "--r": `${Math.round(noise(i, 1) * 85)}deg`,
              "--x": `${Math.round(noise(i, 2) * 22)}px`,
              "--y": `${Math.round(noise(i, 3) * 16)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

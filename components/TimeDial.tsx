"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

interface Stop {
  /** "3 minutes" */
  name: string;
  /** Under the ruler: "3 min". */
  short: string;
  /** Under the ruler where there's less room: "3m". */
  mark: string;
  /** What the page shows at this stop. */
  gives: string;
}

interface Props {
  stops: Stop[];
  at: number;
  /** Give the needle a small push, to show that it moves. */
  hint: boolean;
  /** The stop under the needle while it's held, then null. */
  onPeek: (stop: number | null) => void;
  onPick: (next: number) => void;
}

const place = (i: number) => ({ "--i": i }) as CSSProperties;

/** Each stop holds the needle a little, so it takes a pull to leave and drops into the next one. */
const catches = (x: number) => {
  const stop = Math.round(x);
  const off = x - stop;
  return stop + off * Math.pow(Math.abs(off) * 2, 0.9);
};

/** Ten divisions between stops, like the ruler in the opening view. */
const TICKS = 30;

/**
 * A ruler with a needle to drag. The page changes when the needle is let go, so dragging past a stop
 * doesn't move what's being read. The range input underneath does the keyboard and screen reader work.
 */
export default function TimeDial({ stops, at, hint, onPeek, onPick }: Props) {
  const last = stops.length - 1;
  const rail = useRef<HTMLDivElement>(null);
  const needle = useRef<HTMLDivElement>(null);
  const grip = useRef(0);
  const under = useRef(at);
  const [pull, setPull] = useState<number | null>(null);
  const showing = pull === null ? at : Math.round(pull);

  const move = (e: PointerEvent) => {
    if (!rail.current || !needle.current) return;
    const box = rail.current.getBoundingClientRect();
    const width = needle.current.offsetWidth;
    const x = ((e.clientX - grip.current - box.left - width / 2) / (box.width - width)) * last;
    const next = Math.min(last, Math.max(0, x));
    if (Math.round(next) !== under.current) {
      under.current = Math.round(next);
      navigator.vibrate?.(8);
    }
    setPull(next);
    onPeek(under.current);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = needle.current?.getBoundingClientRect();
    const onNeedle = box && e.clientX >= box.left && e.clientX <= box.right;
    grip.current = onNeedle ? e.clientX - (box.left + box.width / 2) : 0;
    under.current = at;
    move(e);
  };

  const letGo = () => {
    setPull(null);
    onPeek(null);
  };

  const up = () => {
    if (pull === null) return;
    letGo();
    if (under.current !== at) onPick(under.current);
  };

  return (
    <div
      className={`groove${pull === null ? "" : " held"}${hint ? " hint" : ""}`}
      style={{ "--p": pull === null ? at : catches(pull) } as CSSProperties}
      onPointerDown={down}
      onPointerMove={(e) => pull !== null && move(e)}
      onPointerUp={up}
      onPointerCancel={letGo}
    >
      <input
        type="range"
        min={0}
        max={last}
        step={1}
        value={at}
        aria-label="How long you have"
        aria-valuetext={`${stops[at].name}. ${stops[at].gives}`}
        onChange={(e) => onPick(Number(e.target.value))}
      />
      <div className="rail" ref={rail} aria-hidden="true">
        {Array.from({ length: TICKS + 1 }, (_, i) => (
          <i key={i} style={place((i * last) / TICKS)} />
        ))}
        {stops.map((stop, i) => (
          <span key={stop.mark} className={i === showing ? "on" : undefined} style={place(i)}>
            <span className="wide">{stop.short}</span>
            <span className="slim">{stop.mark}</span>
          </span>
        ))}
        <div className="needle" ref={needle} />
      </div>
    </div>
  );
}

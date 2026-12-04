"use client";

import { useEffect, useRef, useState } from "react";

/** True once the element has been on screen. */
export function useSeen<T extends Element>(threshold = 0.5) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), { threshold });
    watch.observe(el);
    return () => watch.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/** Salient: a hundred calls, and how many the AI got right. */
function HundredCalls() {
  const [after, setAfter] = useState(false);
  return (
    <figure className="moment">
      <div className="moment-head">
        <strong>
          About {after ? 95 : 60} <span>of every 100 right</span>
        </strong>
        <div className="seg" role="group" aria-label="When">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
            At the start
          </button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
            After tuning
          </button>
        </div>
      </div>
      <div className="calls" aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => {
          const rank = (i * 37) % 100; // a fixed scatter, so the misses aren't in a tidy row
          const state = rank < 60 ? "right" : rank < 95 && after ? "right won" : "";
          return <i key={i} className={state} style={{ transitionDelay: after ? `${(rank - 60) * 14}ms` : "0ms" }} />;
        })}
      </div>
      <figcaption>The 95 is agreement with a set of compliance examples the customer reviewed and approved.</figcaption>
    </figure>
  );
}

/** Globality: where the ten hours went. */
function TenHours() {
  const [ref, seen] = useSeen<HTMLElement>();
  return (
    <figure className={`moment ${seen ? "seen" : ""}`} ref={ref}>
      <div className="moment-head">
        <strong>
          80% <span>of the time was copying</span>
        </strong>
      </div>
      <div className="hours" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className={i < 8 ? "copying" : "deciding"} style={{ transitionDelay: `${i * 60}ms` }} />
        ))}
      </div>
      <div className="hours-key">
        <span>Copying from proposals into spreadsheets</span>
        <span>Negotiation and strategy</span>
      </div>
    </figure>
  );
}

/** Meed: the restaurants. */
function Restaurants() {
  const [ref, seen] = useSeen<HTMLElement>();
  return (
    <figure className={`moment ${seen ? "seen" : ""}`} ref={ref}>
      <div className="moment-head">
        <strong>
          3 restaurants, <span>then 15</span>
        </strong>
      </div>
      <div className="shops" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <svg key={i} viewBox="0 0 40 36" className={i < 3 ? "" : "new"} style={{ transitionDelay: `${Math.max(0, i - 2) * 70}ms` }}>
            <path d="M5 2h30l4 11a5 5 0 0 1-9.5 1.5 5 5 0 0 1-9.5 0 5 5 0 0 1-9.5 0A5 5 0 0 1 1 13Z" />
            <path d="M5 21h30v13H25V25h-8v9H5Z" />
          </svg>
        ))}
      </div>
    </figure>
  );
}

const TAGS = ["Bug", "Request", "Confusing", "Praise"];
const FEEDBACK = [
  { text: "The export times out on our bigger accounts.", guess: "Praise" },
  { text: "We’d use this every day if it worked in Slack.", guess: "Bug" },
  { text: "I couldn’t find where to add my team.", guess: "Request" },
];

/** Productbot: correct the AI, and watch the corrections count. */
function FixTheTags() {
  const [tags, setTags] = useState(FEEDBACK.map((f) => f.guess));
  const fixed = tags.filter((tag, i) => tag !== FEEDBACK[i].guess).length;
  const accuracy = 70 + fixed * 5;
  return (
    <figure className="moment">
      <div className="moment-head">
        <strong aria-live="polite">
          {accuracy}% <span>{fixed === 3 ? "accurate. You just trained it." : "accurate. Fix the AI’s tags."}</span>
        </strong>
      </div>
      <div className="meter" aria-hidden="true">
        <i style={{ transform: `scaleX(${accuracy / 100})` }} />
      </div>
      <ul className="tags">
        {FEEDBACK.map((item, i) => (
          <li key={item.text}>
            <p id={`feedback-${i}`}>“{item.text}”</p>
            <div className="seg" role="group" aria-labelledby={`feedback-${i}`}>
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={tags[i] === tag}
                  className={tags[i] === tag && tag !== item.guess ? "won" : ""}
                  onClick={() => setTags(tags.map((old, n) => (n === i ? tag : old)))}
                >
                  {tag}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <figcaption>I made up the feedback. The rise from 70% to 85% is real, and took more than three corrections.</figcaption>
    </figure>
  );
}

const moments: Record<string, () => JSX.Element> = {
  salient: HundredCalls,
  globality: TenHours,
  meed: Restaurants,
  productbot: FixTheTags,
};

export default function Moment({ story }: { story: string }) {
  const Figure = moments[story];
  return Figure ? <Figure /> : null;
}

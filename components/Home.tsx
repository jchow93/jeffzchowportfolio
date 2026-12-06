"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Moment, { useSeen } from "@/components/Moments";
import MoreThanPMSection from "@/components/MoreThanPMSection";
import { projects, type Project } from "@/lib/contentMapper";
import TimeDial from "@/components/TimeDial";
import Untangle from "@/components/Untangle";
import Wall from "@/components/Wall";
import {
  EMAIL,
  HEADLINE,
  LINKEDIN,
  about,
  bestDecision,
  earlier,
  principles,
  questions,
  readers,
  stops,
  stories,
  type Story,
} from "@/lib/homeContent";

const LAST = stops.length - 1;
const EVERYTHING = "everything";

const find = (id: string) => projects.find((project) => project.id === id) as Project;
const curly = (text: string) => text.replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’");
const paragraphs = (text = "") => curly(text).split(/\n\s*\n/).map((p) => <p key={p}>{p.trim()}</p>);
const bullets = (text = "") =>
  curly(text)
    .split("\n")
    .map((line) => line.replace(/^•\s*/, "").trim())
    .filter(Boolean);
const minutes = (words: number) => Math.max(1, Math.round(words / 240));
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Content that only appears once the reader has enough time for it. */
function More({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <div className={`more ${on ? "on" : ""}`}>
      <div>{children}</div>
    </div>
  );
}

/** Meed, at the speed it really happened. */
function useRace() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [quit, setQuit] = useState(false);
  const running = seconds !== null;

  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const passed = Math.max(0, (now - start) / 1000);
      setSeconds(passed >= 180 ? null : passed);
      if (passed < 180) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);

  let says = quit ? "Fair enough. That’s why few people used the old one." : "";
  if (seconds !== null) {
    const left = Math.ceil(180 - seconds);
    says =
      seconds < 10
        ? "Scanning the receipt yourself…"
        : `The receipt scan is done. The old way still has ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} to go.`;
  }
  return {
    running,
    says,
    before: seconds === null ? undefined : seconds / 180,
    after: seconds === null ? undefined : Math.min(1, seconds / 10),
    toggle: () => {
      setQuit(running);
      setSeconds(running ? null : 0);
    },
  };
}

/** The old way and the new way, drawn to scale. */
function TimeBars({ story }: { story: Story }) {
  const race = useRace();
  const { task, before, after, scale } = story.time;
  const grow = (fraction?: number) => (fraction === undefined ? undefined : { transform: `scaleX(${fraction})` });
  return (
    <div className={`time ${race.running ? "racing" : ""}`}>
      <p className="task">{task}</p>
      <p className="nums">
        <b>
          <span className="sr-only">Before: </span>
          {before}
        </b>
        <strong>
          <span className="sr-only">After: </span>
          {after}
        </strong>
      </p>
      <div className="bars" aria-hidden="true">
        {scale === "off-the-page" ? (
          <>
            <div className="bar off">
              <i />
            </div>
            <div className="bar a">
              <i style={{ width: 10 }} />
            </div>
          </>
        ) : (
          <>
            <div className="bar">
              <i style={{ width: `${scale.before}%`, ...grow(race.before) }} />
              {scale.upTo && <i className="maybe" style={{ width: `${scale.upTo - scale.before}%` }} />}
            </div>
            <div className="bar a">
              <i style={{ width: `${scale.after}%`, ...grow(race.after) }} />
            </div>
          </>
        )}
      </div>
      {scale === "off-the-page" && <p className="note">Not to scale. Months wouldn’t fit on your screen.</p>}
      {story.id === "meed" && (
        <button type="button" className="text-link" onClick={race.toggle}>
          {race.running ? "I’ve waited long enough" : "Wait in real time"}
        </button>
      )}
      {race.says && (
        <p className="says" role="timer">
          {race.says}
        </p>
      )}
    </div>
  );
}

function StoryArticle({ story, at, reader }: { story: Story; at: number; reader: string }) {
  const project = find(story.project);
  const [opened, setOpened] = useState(false);
  const [ref, seen] = useSeen<HTMLHeadingElement>();
  const line = reader && project.lenses?.[reader];
  const words = [project.problem, project.approach, project.fullStory, project.impact].join(" ").split(/\s+/).length;

  return (
    <article id={story.id} data-place data-needs="1">
      <p className="job">
        {story.company}, {project.year}
      </p>
      <h3 ref={ref} className={seen ? "seen" : ""}>
        <span className="sr-only">It looked like: </span>
        <del>{story.looked}</del> <span className="sr-only">It was: </span>
        <ins>{story.was}</ins>
      </h3>
      <ul className="results">
        {story.results.map(({ from, to, what }) => (
          <li key={what}>
            <b>
              {from && (
                <>
                  <span>{from}</span>
                  <span className="sr-only"> to </span>
                  <i aria-hidden="true">→</i>
                </>
              )}
              {to}
            </b>{" "}
            {what}
          </li>
        ))}
      </ul>
      {line && <p className="line">{line}</p>}

      <More on={at >= 2 || opened}>
        <p className="sum">{curly(project.summary ?? "")}</p>
      </More>

      {at < 3 && (
        <button type="button" className="text-link" aria-expanded={opened} onClick={() => setOpened(!opened)}>
          {opened ? "Close the full story" : `Read the full story, ${minutes(words)} min`}
          <span className="sr-only">: {story.company}</span>
        </button>
      )}

      <More on={at >= 3 || opened}>
        <div className="long">
          <p className="facts">
            {[project.roleTitle, project.teamSize && `Team: ${project.teamSize}`].filter(Boolean).join(". ")}
          </p>
          <h4>The problem</h4>
          {paragraphs(project.problem)}
          <h4>What I did</h4>
          {paragraphs(project.approach)}
          <Moment story={story.id} />
          <h4>The story</h4>
          {paragraphs(project.fullStory)}
          <h4>What changed</h4>
          <ul>
            {bullets(project.impact).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <TimeBars story={story} />
          {project.link && (
            <p>
              <a href={project.link}>See it at {story.company}</a>
            </p>
          )}
        </div>
      </More>
    </article>
  );
}

export default function Home() {
  const [at, setAt] = useState(0);
  const [reader, setReader] = useState("");
  const [nudge, setNudge] = useState(false);
  const [fullTime, setFullTime] = useState(0);
  const [copied, setCopied] = useState("");
  const [peek, setPeek] = useState<number | null>(null);
  const [reordered, setReordered] = useState("");
  const [telling, setTelling] = useState(false);
  const main = useRef<HTMLElement>(null);
  const now = useRef({ at, reader });
  now.current = { at, reader };

  const dial = stops.map((stop, i) =>
    i === 3 && fullTime ? { ...stop, name: `${fullTime} minutes`, short: `${fullTime} min`, mark: `${fullTime}m` } : stop,
  );

  /** Move to a stop, keeping whatever the reader was looking at where it was. */
  const go = useCallback((next: number) => {
    if (next === now.current.at) return;
    const places = Array.from(main.current?.querySelectorAll<HTMLElement>("[data-place]") ?? []);
    const place =
      window.scrollY > 200 && next > 0
        ? places
            // Only things visible both before and after the change can hold the page still.
            .filter((el) => Number(el.dataset.needs) <= Math.min(next, now.current.at))
            .filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.4)
            .pop()
        : undefined;
    const top = place?.getBoundingClientRect().top ?? 0;
    setAt(next);
    if (next === 0) window.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" });
    if (!place) return;
    const target = next < now.current.at ? Math.max(top, 24) : top;
    const end = performance.now() + 900;
    let stopped = false;
    const stop = () => (stopped = true);
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchmove", stop, { once: true, passive: true });
    requestAnimationFrame(function hold() {
      if (stopped) return;
      window.scrollBy({ top: place.getBoundingClientRect().top - target, behavior: "instant" });
      if (performance.now() < end) requestAnimationFrame(hold);
    });
  }, []);

  // A link can carry both answers (#recruiter-30s), or point at a section (#about).
  useEffect(() => {
    const read = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const stop = stops.findIndex(({ key }) => hash === key || hash.endsWith(`-${key}`));
      const who = readers.find(({ id }) => hash === id || hash.startsWith(`${id}-`));
      const section = hash && stop < 0 && !who ? document.getElementById(hash) : null;
      if (section) {
        setAt(Number(section.dataset.needs ?? 1));
        setTimeout(() => section.scrollIntoView({ behavior: "instant" }), still() ? 50 : 800);
        return;
      }
      if (who) setReader(who.id);
      if (stop >= 0 || who) setAt(stop >= 0 ? stop : 1);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // The last stop is labelled with its real reading time. Closed rows aren't counted.
  useEffect(() => {
    const count = (el: Element) => (el.textContent ?? "").trim().split(/\s+/).length;
    if (!main.current) return;
    const closed = Array.from(main.current.querySelectorAll(".ledger details > div")).reduce((sum, el) => sum + count(el), 0);
    setFullTime(minutes(count(main.current) - closed));
  }, []);

  // Three seconds in, offer thirty. Asking for more any other way works too.
  useEffect(() => {
    if (at !== 0) return;
    const timer = setTimeout(() => setNudge(true), 3000);
    const opened = performance.now();
    let startY = 0;
    const wheel = (e: WheelEvent) => e.deltaY > 12 && performance.now() - opened > 600 && go(1);
    const touchstart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const touchend = (e: TouchEvent) =>
      startY - e.changedTouches[0].clientY > 50 && !(e.target as Element).closest(".inst") && go(1);
    const key = (e: KeyboardEvent) =>
      ["ArrowDown", "PageDown", " "].includes(e.key) && e.target === document.body && go(1);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", touchstart, { passive: true });
    window.addEventListener("touchend", touchend, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      setNudge(false);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchstart);
      window.removeEventListener("touchend", touchend);
      window.removeEventListener("keydown", key);
    };
  }, [at, go]);

  // Whenever the page refits itself, the bar says what just happened.
  useEffect(() => {
    if (at === 0) return;
    setTelling(true);
    const timer = setTimeout(() => setTelling(false), 4500);
    return () => clearTimeout(timer);
  }, [at, reader]);

  const remember = (nextAt: number, nextReader: string) =>
    window.history.replaceState(null, "", `#${[nextReader, stops[nextAt].key].filter(Boolean).join("-")}`);

  const pickTime = (next: number) => {
    setReordered("");
    go(next);
    remember(next, reader);
  };
  const pickReader = (next: string) => {
    if (next === EVERYTHING) {
      setReader("");
      setReordered("");
      go(LAST);
      remember(LAST, "");
      return;
    }
    const nextAt = Math.max(at, 1);
    const picked = readers.find(({ id }) => id === next);
    const first = stories.find(({ id }) => id === picked?.order[0])?.company;
    setReordered(picked ? `Reordered for ${picked.name}, starting with ${first}.` : "");
    setReader(next);
    go(nextAt);
    remember(nextAt, next);
  };
  const copy = async () => {
    remember(at, reader);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied("Copied");
    } catch {
      setCopied("Copy it from the address bar");
    }
    setTimeout(() => setCopied(""), 2200);
  };

  // Reading it all is the last stop on the dial with no one in particular reading, so the two can't disagree.
  const chosen = reader || (at === LAST ? EVERYTHING : "");
  const [, article, who] = (readers.find(({ id }) => id === reader)?.name ?? "reading it all").match(/^(?:(an?) )?(.*)$/) ?? [];
  const order = readers.find(({ id }) => id === reader)?.order ?? stories.map(({ id }) => id);

  const note =
    peek !== null
      ? stops[peek].gives
      : at === 0
        ? "How long do you have? Slide to choose, and this page fits itself to your time."
        : reordered || stops[at].gives;

  return (
    <>
      <header className="head">
        <a
          href="#3s"
          onClick={(e) => {
            e.preventDefault();
            pickTime(0);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo.png" width={288} height={325} alt="" />
          Jeff Chow
        </a>
        <a href={`mailto:${EMAIL}`}>Email me</a>
      </header>

      <main ref={main} className="page" data-at={at}>
        <section className="hero">
          <h1>{HEADLINE}</h1>
          <Untangle />
          <div className="who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/web/jeff-face.jpg" width={240} height={240} alt="Jeff, smiling in a grey beanie" />
            <p>
              <b>Jeff Chow, product manager</b>
              <br />
              Product &amp; Growth Lead at Salient
            </p>
          </div>
          {nudge && (
            <button type="button" className="nudge" onClick={() => pickTime(1)}>
              That was three seconds. Got thirty?
            </button>
          )}
        </section>

        <More on={at >= 1}>
          <section className="work" id="featured-work" data-needs="1" aria-label="Selected work">
            {order.map((id) => (
              <StoryArticle key={id} story={stories.find((s) => s.id === id) as Story} at={at} reader={reader} />
            ))}
          </section>
        </More>

        <More on={at >= 2}>
          <section className="me" id="about" data-needs="2" data-place>
            <Wall />
            <div>
              <h2>If someone doesn’t understand it in three seconds, it has failed.</h2>
              <p>{about[0]}</p>
              <p>{about[1]}</p>
              <More on={at >= 3}>
                <p>{about[2]}</p>
              </More>
              <ul className="how">
                {principles.map(([title, body]) => (
                  <li key={title}>
                    <strong>{title}</strong> {body}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="ask long" id="best-decision" data-needs="2" data-place>
            <h2>{bestDecision.q}</h2>
            {paragraphs(bestDecision.a)}
          </section>

          <section className="ledger" id="earlier" data-needs="2" data-place>
            <h2>More work, since 2017</h2>
            {earlier.map(({ project: id, result }) => {
              const project = find(id);
              return (
                <details key={id}>
                  <summary>
                    <span className="yr">{project.year}</span>
                    <span className="job">
                      <b>{project.headline}</b> {project.company}
                    </span>
                    <span className="res">{result}</span>
                  </summary>
                  <div>
                    <p className="facts">{project.roleTitle}</p>
                    <p>{curly(project.summary ?? project.description)}</p>
                    {project.link && (
                      <p>
                        <a href={project.link}>Watch it</a>
                      </p>
                    )}
                  </div>
                </details>
              );
            })}
            <p className="note">Some company names and figures are generalized for confidentiality.</p>
          </section>

          <section className="senko" id="senko-timer" data-needs="2" data-place>
            <div>
              <h2>I also made a timer.</h2>
              <p>
                In Senko Timer you pull a stick of incense to set the time, light it, and watch it burn down. Or a candle,
                an ice pop, a match. I designed, built and shipped it to the App Store on my own.
              </p>
              <p>
                <a href="https://apps.apple.com/us/app/senko-timer/id6840173814">See Senko Timer</a>
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/web/senko-2.jpg" width={800} height={512} loading="lazy" alt="Three Senko Timer screens: a candle burning down, a stick of incense being pulled to 25 minutes, and a grid of saved timers in bright colors" />
          </section>
        </More>

        <More on={at >= 3}>
          <section className="ask long" id="faqs" data-needs="3" data-place>
            <h2>Beyond the resume</h2>
            {questions.map(({ q, a }) => (
              <div key={q}>
                <h3>{q}</h3>
                {paragraphs(a)}
              </div>
            ))}
          </section>
          <div data-place data-needs="3">
            <MoreThanPMSection />
          </div>
        </More>

        <More on={at >= 1}>
          <section className="end" id="contact" data-needs="1">
            <h2>I won’t take more of your time.</h2>
            <a className="cta" href={`mailto:${EMAIL}`}>
              Email me
            </a>
            <a href={LINKEDIN}>LinkedIn</a>
            <p className="note">{EMAIL}</p>
            <button type="button" className="text-link" onClick={copy}>
              {copied || "Copy a link to this version of the page"}
            </button>
          </section>
        </More>
      </main>

      <form className="inst" aria-label="Fit this page to you" onSubmit={(e) => e.preventDefault()}>
        <div className={`note-row${peek !== null || at === 0 || telling ? " on" : ""}`}>
          <p>{note}</p>
        </div>
        <div className="say">
          {chosen && <span className="wide">I’m</span>}
          <b aria-hidden="true">
            {chosen && article && <span className="wide">{article} </span>}
            {chosen ? who : "Who’s reading?"}
          </b>
          <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true">
            <path d="M1.5 1.5 6 6l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <select value={chosen} onChange={(e) => pickReader(e.target.value)} aria-label="Who is reading">
            <option value="" disabled hidden>
              Who’s reading?
            </option>
            {readers.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            <option value={EVERYTHING}>reading it all, show me everything</option>
          </select>
        </div>
        <span className="have wide" aria-hidden="true">
          {chosen ? "and I have" : "I have"} <b>{dial[peek ?? at].name}</b>
        </span>
        <TimeDial stops={dial} at={at} hint={nudge} onPeek={setPeek} onPick={pickTime} />
      </form>
    </>
  );
}

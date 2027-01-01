"use client";

// Adapted from "Coverflow Carousel" by ruixen.ui: https://21st.dev/@ruixen.ui/components/coverflow-carousel
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { genres, inGenre, poster } from "../lib/catalog.ts";
import { shortWay } from "../lib/ring.ts";
import { Icon } from "./icons.tsx";

const TILT = 44; // degrees the first neighbour turns
const DEPTH = 0.6; // how far it recedes, in card widths
const FALLOFF = 0.56; // below 1, tilt and depth ease off further out
const FADE = 0.1; // opacity lost per step
const GAP = 1.05; // card widths between two centres
const DRAG = 6; // pixels before a press counts as a drag
const count = genres.length;

/** The jobs as a ring of covers in perspective. Drag, flick, arrow keys, or click a side cover. */
export function Coverflow({ title }: { title: string }) {
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const width = useRef(0);
  const pos = useRef(0); // the card at the centre, as a fraction while moving
  const target = useRef(0); // where it will stop
  const frame = useRef(0);
  const drag = useRef<{ x: number; pos: number; speed: number; time: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [selected, setSelected] = useState(0);

  // Written straight to the DOM: React has no use for sixty positions a second.
  const paint = useCallback(() => {
    cards.current.forEach((card, i) => {
      if (!card) return;
      const offset = shortWay(i - pos.current, count);
      const distance = Math.abs(offset);
      const ramp = distance ** FALLOFF;
      const tilt = Math.min(TILT * ramp, 82) * -Math.sign(offset);
      card.style.transform =
        `translateX(calc(-50% + ${offset * width.current * GAP}px)) ` +
        `translateZ(${-DEPTH * width.current * ramp}px) rotateY(${tilt}deg)`;
      // A card changes sides half a ring away, so it has to be invisible by then.
      card.style.opacity = String(Math.max(0, 1 - FADE * distance) * Math.min(1, count / 2 - distance));
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }, []);

  const select = (at: number) => setSelected(((Math.round(at) % count) + count) % count);

  function settle(to: number) {
    cancelAnimationFrame(frame.current);
    target.current = to;
    select(to);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const step = (now: number) => {
      // By elapsed time, so it is no faster on a 120 Hz screen.
      const left = (to - pos.current) * 0.99 ** Math.max(now - last, 0);
      last = now;
      const done = still || Math.abs(left) < 0.0004;
      pos.current = done ? to : to - left;
      paint();
      if (!done) frame.current = requestAnimationFrame(step);
    };
    step(last);
  }

  const nudge = (by: number) => settle(Math.round(target.current) + by);

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    cancelAnimationFrame(frame.current);
    dragged.current = false;
    drag.current = { x: e.clientX, pos: pos.current, speed: 0, time: e.timeStamp, moved: false };
  }

  function onPointerMove(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < DRAG) return;
      // Captured only now, so that a plain click still reaches the cover under it.
      e.currentTarget.setPointerCapture(e.pointerId);
      d.moved = dragged.current = true;
    }
    const before = pos.current;
    pos.current = d.pos - (e.clientX - d.x) / (width.current * GAP);
    d.speed = ((pos.current - before) / Math.max(e.timeStamp - d.time, 1)) * 1000;
    d.time = e.timeStamp;
    select(pos.current);
    paint();
  }

  function onPointerEnd(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.moved) return settle(target.current);
    // A flick carries up to two cards. Holding still before letting go is not a flick.
    const flick = e.timeStamp - d.time > 80 ? 0 : Math.max(-2, Math.min(2, d.speed * 0.18));
    settle(Math.round(pos.current + flick));
  }

  useLayoutEffect(() => {
    const card = cards.current[0]!;
    const measure = () => {
      width.current = card.offsetWidth;
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <section
      className="coverflow"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        nudge(e.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="row-head">
        <h2>{title}</h2>
        <div className="arrows">
          <button className="round" aria-label="Previous job" onClick={() => nudge(-1)}>
            <Icon name="left" size={18} />
          </button>
          <button className="round" aria-label="Next job" onClick={() => nudge(1)}>
            <Icon name="right" size={18} />
          </button>
        </div>
      </div>

      {/* The caption below says the same and has the link, so the covers are for pointers only. */}
      <div
        className="stage"
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
      >
        <div className="covers">
          {genres.map((g, i) => (
            <Link
              key={g.id}
              ref={(el) => {
                cards.current[i] = el;
              }}
              href={`/browse/${g.id}`}
              style={{ background: g.dot }}
              tabIndex={-1}
              draggable={false}
              onClick={(e) => {
                if (!dragged.current && i === selected) return;
                e.preventDefault();
                if (!dragged.current) settle(target.current + shortWay(i - target.current, count));
              }}
            >
              <img src={poster(inGenre(g.id)[0].id, "wide")} alt="" draggable={false} />
              <b>{g.job}</b>
              <span>{inGenre(g.id).length} videos</span>
            </Link>
          ))}
        </div>
      </div>

      {/* All ten share one spot, so the tallest sets the height and nothing below moves. */}
      <div className="captions" aria-live="polite">
        {genres.map((g, i) => (
          <div key={g.id} className={i === selected ? "on" : undefined}>
            <h3>
              {i + 1}. {g.job}
            </h3>
            <p>{g.does}</p>
            <p className="trend">
              {g.trend} <a href={g.source[1]}>{g.source[0]}</a>
            </p>
            <Link className="button primary" href={`/browse/${g.id}`}>
              Watch {inGenre(g.id).length} videos
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

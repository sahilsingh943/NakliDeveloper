"use client";

import { useEffect, useRef } from "react";
import { gaze } from "./gaze.ts";

const ROWS = 8;
const PER_ROW = 20;

/** The audience: every eye watches the element with id `restOn`, or the cursor once it moves. */
export function Eyes({ restOn }: { restOn: string }) {
  const hall = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pupils = [...hall.current!.querySelectorAll<HTMLElement>("i")];
    const stillness = matchMedia("(prefers-reduced-motion: reduce)");
    let centres: [number, number][] = [];
    let cursor: [number, number] | null = null;
    let frame = 0;

    // Page coordinates, so scrolling does not invalidate them.
    const centreOf = (el: Element): [number, number] => {
      const box = el.getBoundingClientRect();
      return [box.left + box.width / 2 + scrollX, box.top + box.height / 2 + scrollY];
    };
    const look = () => {
      frame = 0;
      const [tx, ty] = cursor ?? centreOf(document.getElementById(restOn)!);
      pupils.forEach((pupil, i) => {
        const [x, y] = gaze(tx - centres[i][0], ty - centres[i][1]);
        pupil.style.translate = `${x}% ${y}%`;
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(look);
    };
    const measure = () => {
      centres = pupils.map((pupil) => centreOf(pupil.parentElement!));
      schedule();
    };
    const follow = (event: PointerEvent) => {
      if (stillness.matches) return;
      cursor = [event.pageX, event.pageY];
      schedule();
    };
    const rest = () => {
      cursor = null;
      schedule();
    };

    const resized = new ResizeObserver(measure);
    resized.observe(hall.current!.parentElement!);
    addEventListener("pointermove", follow, { passive: true });
    addEventListener("pointerdown", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      removeEventListener("pointermove", follow);
      removeEventListener("pointerdown", follow);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, [restOn]);

  return (
    <div className="eyes" ref={hall} aria-hidden="true">
      {Array.from({ length: ROWS }, (_, row) => (
        <div key={row}>
          {Array.from({ length: PER_ROW }, (_, eye) => (
            <span key={eye}>
              <i />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { genres } from "./lib/catalog.ts";

/** The coloured word in the headline. It steps through the genres unless motion is reduced. */
export function Pill() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setI((n) => (n + 1) % genres.length), 2500);
    return () => clearInterval(timer);
  }, []);
  const genre = genres[i];
  return (
    <span className="pill" aria-hidden="true" style={{ background: genre.tint }}>
      <i style={{ background: genre.dot }} />
      <span key={genre.id}>{genre.word}</span>
    </span>
  );
}

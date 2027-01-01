"use client";

import { useEffect, useRef, useState } from "react";
import { genres } from "./genres.tsx";
import { Play } from "./play.tsx";

const LENGTH = 720;
const ASSISTANTS = ["ChatGPT", "Claude", "Gemini"];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Showcase() {
  const [genre, setGenre] = useState(genres[1]);
  const [assistant, setAssistant] = useState(ASSISTANTS[0]);
  const [time, setTime] = useState(genres[1].notes[0][0]);
  const [playing, setPlaying] = useState(false);
  const room = useRef<HTMLElement>(null);

  // shortcut: the clock is simulated, replace it with the YouTube player's time when videos are connected
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((t) => (t + 5) % LENGTH), 100);
    return () => clearInterval(timer);
  }, [playing]);

  const current = genre.notes.findLast(([at]) => at <= time);

  return (
    <>
      <section className="row" id="genres">
        <h2>What are you in the mood for?</h2>
        <div className="strip">
          {genres.map((g) => (
            <button
              key={g.id}
              className="poster"
              aria-pressed={g === genre}
              onClick={() => {
                setGenre(g);
                setTime(g.notes[0][0]);
                room.current!.scrollIntoView();
              }}
            >
              <span className="sheet" style={{ background: g.paper, color: g.ink }}>
                <svg viewBox="0 0 300 450" aria-hidden="true">
                  {g.art}
                </svg>
                <span className="title">{g.title}</span>
              </span>
              <span className="field">{g.field}</span>
              <span className="kind">{g.kind}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="watch" id="notes" ref={room}>
        <div className="lead">
          <h2>
            Press play.
            <br />
            Keep the notes.
          </h2>
          <p>
            Choose the AI you already use. It writes notes you can edit, and every timestamp jumps to
            that moment.
          </p>
        </div>
        <div className="room">
          <div className="film" style={{ background: genre.paper, color: genre.ink }}>
            <svg viewBox="0 150 300 270" aria-hidden="true">
              {genre.art}
            </svg>
            <button
              className="big"
              aria-label={playing ? "Pause the example" : "Play the example"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? (
                <svg width="26" height="26" viewBox="0 0 16 18" aria-hidden="true">
                  <path d="M2 1h4v16H2zM10 1h4v16h-4z" fill="currentColor" />
                </svg>
              ) : (
                <Play size={26} />
              )}
            </button>
            <div className="status">
              <span>Example: {genre.title}</span>
              <span>
                {clock(time)} / {clock(LENGTH)}
              </span>
            </div>
            <div className="bar">
              <i style={{ width: `${(time / LENGTH) * 100}%` }} />
            </div>
          </div>
          <div className="notes">
            <div className="pick" role="group" aria-label="Choose an AI">
              {ASSISTANTS.map((name) => (
                <button key={name} aria-pressed={name === assistant} onClick={() => setAssistant(name)}>
                  {name}
                </button>
              ))}
            </div>
            <h3>{genre.lesson}</h3>
            <ul>
              {genre.notes.map((note) => (
                <li key={note[0]} className={note === current ? "now" : undefined}>
                  <button aria-label={`Jump to ${clock(note[0])}`} onClick={() => setTime(note[0])}>
                    {clock(note[0])}
                  </button>
                  <span>{note[1]}</span>
                </li>
              ))}
            </ul>
            <p className="by">Example notes, as {assistant} would draft them</p>
          </div>
        </div>
      </section>
    </>
  );
}

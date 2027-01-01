"use client";

import { useState } from "react";
import type { Video } from "../../lib/catalog.ts";
import { clock, parseNotes, promptFor, type Note } from "../../lib/notes.ts";
import { useNotes } from "../../lib/store.ts";
import { Icon } from "../../ui/icons.tsx";

const ASSISTANTS = [
  ["ChatGPT", "https://chatgpt.com/"],
  ["Claude", "https://claude.ai/new"],
  ["Gemini", "https://gemini.google.com/app"],
];

const byTime = (a: Note, b: Note) => a.at - b.at;

export function NotesPanel({ video, now, seek }: { video: Video; now: number; seek: (at: number) => void }) {
  const [notes, update] = useNotes(video.id);
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const prompt = promptFor(video);

  const add = (fresh: Omit<Note, "id">[]) => {
    const saved = update((old) => [...old, ...fresh.map((n) => ({ ...n, id: crypto.randomUUID() }))].sort(byTime));
    if (!saved) setMessage("This browser is not letting us save. Copy your notes somewhere safe.");
    return saved;
  };
  const edit = (id: string, text: string) =>
    update((old) => old.map((n) => (n.id === id ? { ...n, text } : n)));
  const remove = (id: string) => update((old) => old.filter((n) => n.id !== id));

  const copy = async (name?: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage(name ? `Prompt copied. Paste it into ${name}, then bring the answer back here.` : "Prompt copied.");
    } catch {
      setMessage("Copying was blocked. Open “See the prompt” and copy it by hand.");
    }
  };

  const current = notes.findLast((n) => n.at <= now);

  return (
    <aside className="notes" aria-label="Notes">
      <h2>Notes</h2>

      <form
        className="write"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim() && add([{ at: Math.floor(now), text: draft.trim() }])) setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a note"
          aria-label="Write a note"
        />
        <button className="button primary">Add at {clock(now)}</button>
      </form>

      {notes.length ? (
        <ul className="note-list">
          {notes.map((n) => (
            <li key={n.id} className={n === current ? "now" : undefined}>
              <button className="stamp" aria-label={`Play from ${clock(n.at)}`} onClick={() => seek(n.at)}>
                {clock(n.at)}
              </button>
              <textarea
                rows={1}
                value={n.text}
                aria-label={`Note at ${clock(n.at)}`}
                onChange={(e) => edit(n.id, e.target.value)}
              />
              <button className="remove" aria-label={`Delete note at ${clock(n.at)}`} onClick={() => remove(n.id)}>
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">No notes yet. Write one above, or ask an AI below.</p>
      )}

      <div className="ask">
        <h3>Ask an AI for notes</h3>
        <p>Pick one. We copy the prompt and open it in a new tab.</p>
        <div className="assistants">
          {ASSISTANTS.map(([name, url]) => (
            <a key={name} className="button plain" href={url} target="_blank" rel="noreferrer" onClick={() => copy(name)}>
              {name}
            </a>
          ))}
          <button className="button plain" onClick={() => copy()}>
            Another AI
          </button>
        </div>
        <p className="message" role="status">
          {message}
        </p>
        <details>
          <summary>See the prompt</summary>
          <pre>{prompt}</pre>
        </details>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const found = parseNotes(answer);
            if (!found.length) {
              setMessage("No timestamps found. Each note needs to start with one, like 2:10.");
            } else if (add(found)) {
              setAnswer("");
              setMessage(`${found.length} ${found.length === 1 ? "note" : "notes"} added.`);
            }
          }}
        >
          <textarea
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Paste the AI’s answer"
            aria-label="The AI’s answer"
          />
          <button className="button soft" disabled={!answer.trim()}>
            Turn into notes
          </button>
        </form>
      </div>
    </aside>
  );
}

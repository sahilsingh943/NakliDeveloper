import type { Video } from "./catalog.ts";

export type Note = { id: string; at: number; text: string };

/** 75 -> "1:15", 3675 -> "1:01:15" */
export function clock(seconds: number): string {
  const s = Math.floor(seconds);
  const mmss = [Math.floor(s / 60) % 60, s % 60];
  const parts = s >= 3600 ? [Math.floor(s / 3600), ...mmss] : mmss;
  return parts.map((n, i) => (i ? String(n).padStart(2, "0") : n)).join(":");
}

/**
 * Reads notes out of an AI answer. A line that starts with a timestamp starts a note,
 * lines after it belong to it, and anything before the first timestamp is small talk.
 */
export function parseNotes(answer: string): Omit<Note, "id">[] {
  const notes: Omit<Note, "id">[] = [];
  for (const line of answer.split("\n")) {
    const stamp = line.match(/^[\s\-*•[(#]*((?:\d{1,2}:)?\d{1,3}:\d{2})(?!\d)[\s\])*:–—-]*(.*)$/);
    if (stamp) {
      const at = stamp[1].split(":").reduce((total, part) => total * 60 + Number(part), 0);
      notes.push({ at, text: stamp[2].trim() });
    } else if (notes.length && line.trim()) {
      const last = notes[notes.length - 1];
      last.text = `${last.text}\n${line.trim()}`.trim();
    }
  }
  return notes.filter((n) => n.text);
}

export const promptFor = (video: Video) =>
  `Make study notes for this YouTube video: "${video.title}" by ${video.channel}
https://www.youtube.com/watch?v=${video.id}

Write 8 to 12 notes. Put each on its own line and start it with the timestamp, like this:
2:10 The idea in one plain sentence.

If you cannot open the video or its transcript, say so and ask me to paste the transcript. Do not guess.`;

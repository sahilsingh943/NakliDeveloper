import type { Note } from "./notes.ts";
import type { Progress } from "./store.ts";

/** What a person saves, as this browser holds it. */
export type Saved = { list: string[]; progress: Progress; notes: Record<string, Note[]> };

/** One video in someone's account: a row of the `saved` table. */
export type Row = { video_id: string; listed_at: string | null; progress: Progress[string] | null; notes: Note[] };

type Column = "listed_at" | "progress" | "notes";

/** Names one value that differs from the account, such as "notes:8aGhZQkoFbQ". */
export type Unsaved = `${Column}:${string}`;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The values that differ between two states. */
export function differences(a: Saved, b: Saved): Unsaved[] {
  const keys = (x: object, y: object) => [...new Set([...Object.keys(x), ...Object.keys(y)])];
  return [
    ...[...a.list.filter((id) => !b.list.includes(id)), ...b.list.filter((id) => !a.list.includes(id))].map(
      (id): Unsaved => `listed_at:${id}`,
    ),
    ...keys(a.progress, b.progress)
      .filter((id) => !same(a.progress[id], b.progress[id]))
      .map((id): Unsaved => `progress:${id}`),
    ...keys(a.notes, b.notes)
      .filter((id) => !same(a.notes[id] ?? [], b.notes[id] ?? []))
      .map((id): Unsaved => `notes:${id}`),
  ];
}

export function fromRows(rows: Row[]): Saved {
  return {
    list: rows
      .filter((r) => r.listed_at)
      .sort((a, b) => Date.parse(b.listed_at!) - Date.parse(a.listed_at!))
      .map((r) => r.video_id),
    progress: Object.fromEntries(rows.filter((r) => r.progress).map((r) => [r.video_id, r.progress!])),
    notes: Object.fromEntries(rows.filter((r) => r.notes.length).map((r) => [r.video_id, r.notes])),
  };
}

/**
 * Brings the account into this browser. The account wins, except for values changed here that it has not received.
 * `guest` means this browser was used without an account: then nothing is dropped and both sides are joined.
 */
export function merge(here: Saved, account: Saved, unsaved: Unsaved[], guest: boolean): Saved {
  const mine = (column: Column, id: string) => unsaved.includes(`${column}:${id}`);
  const ids = (x: object, y: object) => [...new Set([...Object.keys(x), ...Object.keys(y)])];

  const list = [
    ...here.list.filter((id) => !account.list.includes(id) && (guest || mine("listed_at", id))),
    ...account.list.filter((id) => !mine("listed_at", id) || here.list.includes(id)),
  ];

  const progress: Progress = {};
  for (const id of ids(here.progress, account.progress)) {
    const [a, b] = [here.progress[id], account.progress[id]];
    const kept = mine("progress", id) || (guest && (!b || a?.seen > b.seen)) ? a : b;
    if (kept) progress[id] = kept;
  }

  const notes: Saved["notes"] = {};
  for (const id of ids(here.notes, account.notes)) {
    const [a, b] = [here.notes[id] ?? [], account.notes[id] ?? []];
    const joined = () => [...b, ...a.filter((n) => !b.some((m) => m.id === n.id))].sort((x, y) => x.at - y.at);
    const kept = mine("notes", id) ? a : guest ? joined() : b;
    if (kept.length) notes[id] = kept;
  }

  return { list, progress, notes };
}

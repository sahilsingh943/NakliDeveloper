import assert from "node:assert/strict";
import { test } from "node:test";
import { differences, fromRows, merge, type Row, type Saved } from "./sync.ts";

const note = (id: string, at: number) => ({ id, at, text: id });
const empty: Saved = { list: [], progress: {}, notes: {} };
const rows: Row[] = [
  { video_id: "old", listed_at: "2027-01-01T00:00:00Z", progress: { at: 10, of: 100, seen: 1 }, notes: [note("n1", 5)] },
  { video_id: "new", listed_at: "2027-01-02T00:00:00Z", progress: null, notes: [] },
];

test("rows become a list with the newest first", () => {
  assert.deepEqual(fromRows(rows), {
    list: ["new", "old"],
    progress: { old: { at: 10, of: 100, seen: 1 } },
    notes: { old: [note("n1", 5)] },
  });
});

test("signing in with things saved as a guest loses nothing", () => {
  const here: Saved = {
    list: ["guest", "old"],
    progress: { old: { at: 50, of: 100, seen: 2 } },
    notes: { old: [note("n2", 3)], guest: [note("n3", 1)] },
  };
  const account = fromRows(rows);
  const joined = merge(here, account, [], true);
  assert.deepEqual(joined, {
    list: ["guest", "new", "old"],
    progress: { old: { at: 50, of: 100, seen: 2 } },
    notes: { old: [note("n2", 3), note("n1", 5)], guest: [note("n3", 1)] },
  });
  assert.deepEqual(differences(account, joined).sort(), ["listed_at:guest", "notes:guest", "notes:old", "progress:old"]);
});

test("later visits follow the account, also when it removed something", () => {
  const here: Saved = { list: ["gone"], progress: { gone: { at: 9, of: 10, seen: 9 } }, notes: { gone: [note("x", 1)] } };
  assert.deepEqual(merge(here, fromRows(rows), [], false), fromRows(rows));
});

test("changes the account has not received survive, removals included", () => {
  const here: Saved = { list: ["added", "new"], progress: {}, notes: { old: [] } };
  const kept = merge(here, fromRows(rows), ["listed_at:added", "listed_at:old", "progress:old", "notes:old"], false);
  assert.deepEqual(kept, { list: ["added", "new"], progress: {}, notes: {} });
});

test("equal states have no differences", () => {
  assert.deepEqual(differences(fromRows(rows), fromRows(rows)), []);
  assert.deepEqual(differences(empty, { ...empty, notes: { a: [] } }), []);
});

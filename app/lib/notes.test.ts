import assert from "node:assert/strict";
import { test } from "node:test";
import { findVideo, search, topTen, videos } from "./catalog.ts";
import { clock, parseNotes } from "./notes.ts";

test("clock", () => {
  assert.equal(clock(0), "0:00");
  assert.equal(clock(75.9), "1:15");
  assert.equal(clock(3675), "1:01:15");
});

test("parseNotes reads the formats AIs answer in", () => {
  const answer = `Sure, here are your notes:

2:10 Plain line
- **5:42** – Bold bullet
[1:02:03] Hour mark
  with a second line
12:00`;
  assert.deepEqual(parseNotes(answer), [
    { at: 130, text: "Plain line" },
    { at: 342, text: "Bold bullet" },
    { at: 3723, text: "Hour mark\nwith a second line" },
  ]);
  assert.deepEqual(parseNotes("I cannot open that video."), []);
});

test("catalog has no duplicates and the top ten exists", () => {
  assert.equal(new Set(videos.map((v) => v.id)).size, videos.length);
  assert.equal(topTen.filter(Boolean).length, 10);
  assert.equal(findVideo("nope"), undefined);
});

test("search matches every word, in any field", () => {
  assert.ok(search("karpathy gpt").some((v) => v.id === "kCc8FmEb1nY"));
  assert.ok(search("FDE").length >= 7);
  assert.equal(search("zzz").length, 0);
});

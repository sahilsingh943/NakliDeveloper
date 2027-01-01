import assert from "node:assert/strict";
import { test } from "node:test";
import { gaze } from "./gaze.ts";

test("pupils point at the target and stay inside the eye", () => {
  assert.deepEqual(gaze(0, 0), [0, 0]);
  assert.deepEqual(gaze(500, 0), [58, 0]);
  assert.deepEqual(gaze(0, -500), [0, -36]);
  for (const [dx, dy] of [[3, 4], [-900, 20], [70, -70]]) {
    const [x, y] = gaze(dx, dy);
    assert.equal(Math.sign(x), Math.sign(dx));
    assert.equal(Math.sign(y), Math.sign(dy));
    assert.ok((x / 58) ** 2 + (y / 36) ** 2 <= 1.0001);
  }
});

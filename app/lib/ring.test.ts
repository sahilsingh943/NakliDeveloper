import assert from "node:assert/strict";
import { test } from "node:test";
import { shortWay } from "./ring.ts";

test("shortWay goes round the ring, not back through it", () => {
  assert.equal(shortWay(0, 10), 0);
  assert.equal(shortWay(3, 10), 3);
  assert.equal(shortWay(9, 10), -1);
  assert.equal(shortWay(-9, 10), 1);
  assert.equal(shortWay(-23.5, 10), -3.5);
  assert.equal(shortWay(5, 10), 5);
});

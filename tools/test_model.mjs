import assert from "node:assert/strict";
import { twenty, through, wobble, mean, stretch, unstretch, topStep, NORTH, SOUTH, seconds } from "../model.js";

const near = (a, b, d) => assert.ok(Math.abs(a - b) <= d, `${a} is not within ${d} of ${b}`);
// Fine scales approach the textbook limit 1 / sqrt(1 - r), a little under it because the scale ends at 0 and 100.
near(through(400, 0.97).answers, 1 / Math.sqrt(0.03), 0.35);
near(through(400, 0.59).answers, 1 / Math.sqrt(0.41), 0.05);
// Two steps and perfectly steady answers: exactly two answers get through.
near(through(2, 0.999999).answers, 2, 0.01);
for (const r of [0.97, 0.59]) {
  let last = 1, same = 1;
  for (let k = 2; k <= 19; k++) {
    const t = through(k, r);
    assert.ok(t.answers <= k && t.answers > last - 0.02, `k=${k}`);
    assert.ok(t.same < same + 0.01);
    last = t.answers; same = t.same;
  }
}
near(wobble(0.97), 3.52, 0.01);
assert.equal(NORTH.reduce((a, b) => a + b), 100);
assert.equal(SOUTH.reduce((a, b) => a + b), 100);
near(mean(NORTH), 6.2, 1e-9); near(mean(SOUTH), 6.02, 1e-9);
assert.equal(SOUTH.slice(0, 5).reduce((a, b) => a + b), 45);
near(stretch(10, 1.2), 10, 1e-9); near(stretch(0, -1.2), 0, 1e-9);
near((stretch(10, 1) - stretch(9, 1)) / (stretch(1, 1) - stretch(0, 1)), topStep(1), 1e-9);
near(seconds(5), 10.65, 1e-9);
near(0.7 ** 3 + 3 * 0.7 ** 2 * 0.3, 0.784, 1e-9);           // two of three right
near(2 * 0.59 / 1.59, 0.74, 0.005); near(4 * 0.59 / (1 + 3 * 0.59), 0.85, 0.005);
assert.equal(20 * 19 / 2, 190);
near(unstretch(stretch(6.3, 1.2), 1.2), 6.3, 1e-9);
for (const [n, lo, hi] of [[5, 2, 5], [10, 4, 9]]) {
  const cells = twenty(63, 0.59).map((v) => Math.floor(v / 100 * n) + 1);
  assert.deepEqual([Math.min(...cells), Math.max(...cells)], [lo, hi]);
}
for (const k of [2, 5, 7, 11, 19]) console.log(k, through(k, 0.97), through(k, 0.59));
for (const b of [-1.5, 0, 0.1, 0.2, 0.3, 0.5, 1.5]) console.log(b, topStep(b).toFixed(2), mean(NORTH, b).toFixed(2), mean(SOUTH, b).toFixed(2));

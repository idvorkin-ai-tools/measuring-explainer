import { twenty, through, wobble, mean, stretch, unstretch, topStep, seconds, NORTH, SOUTH, SLOWER, STEPS, RETEST, EXPRESS, RACE } from "./model.js";

const $ = (id) => document.getElementById(id);
const fix = (n, d = 1) => n.toFixed(d).replace("-", "−");

/* ---------- twenty answers, three rulers ---------- */
const CENTRE = 63, TWENTY = twenty(CENTRE, 0.59);
$("marks").innerHTML = "<i></i>".repeat(20);
function scatter() {
  const n = Number(document.querySelector("[name=out]:checked").value), w = $("marks").clientWidth, cell = w / n, big = w > 700, gap = big ? 18 : 10, step = big ? 42 : 25;
  const cells = TWENTY.map((v) => Math.floor(v / 100 * n)), used = {}, wide = Math.max(1, Math.floor((cell - 6) / gap));
  const count = {}; cells.forEach((c) => { count[c] = (count[c] || 0) + 1; });
  [...$("marks").children].forEach((mark, i) => {
    const c = cells[i], nth = used[c] = (used[c] ?? -1) + 1, row = Math.floor(nth / wide), inRow = Math.min(wide, count[c] - row * wide);
    mark.style.transform = `translate(${(c + 0.5) * cell + ((nth % wide) - (inRow - 1) / 2) * gap - (big ? 3.5 : 2)}px, ${row * step + (n === 100 ? (i % (big ? 2 : 3)) * step : 0)}px) rotate(${(i * 37) % 17 - 8}deg)`;
  });
  $("strip").className = `strip of${n}`;
  $("strip").innerHTML = n === 100 ? [...Array(10)].map((_, i) => `<b>${i * 10 + 1}</b>`).join("") : [...Array(n)].map((_, i) => `<b>${i + 1}</b>`).join("");
  const lo = Math.min(...cells) + 1, hi = Math.max(...cells) + 1;
  $("scatter-say").textContent = `The twenty answers run from ${lo} to ${hi}. ${n === 5 ? "Now add marks." : n === 10 ? "Twice the marks, same scatter." : "Still the same scatter."}`;
}
document.querySelectorAll("[name=out]").forEach((el) => el.addEventListener("change", scatter));
scatter();
addEventListener("resize", scatter);

/* ---------- test your own ---------- */
const THINGS = ["Rain on the window while you’re in bed", "Standing on a packed train", "The last day of a holiday"];
const SCALES = {
  five: { name: "1 to 5", marks: ["1", "2", "3", "4", "5"], label: "1 is awful, 5 is lovely" },
  ten: { name: "1 to 10", marks: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], label: "1 is awful, 10 is lovely" },
  words: { name: "Words", marks: ["Awful", "Poor", "Fine", "Good", "Lovely"], label: "Pick a word" },
};
const FIRST = [[0, "five"], [1, "ten"], [2, "words"], [0, "ten"], [1, "words"], [2, "five"], [0, "words"], [1, "five"], [2, "ten"]];
const rule = $("rule");
let queue, at, shown, answers;

/** The same nine again in a new order, never the same thing twice in a row. */
function again(last) {
  for (;;) {
    const deck = FIRST.slice().sort(() => Math.random() - 0.5);
    if (deck[0][0] !== last && deck.every((d, i) => !i || d[0] !== deck[i - 1][0])) return deck;
  }
}
function start() {
  queue = [...FIRST, ...again(FIRST[8][0])]; at = 0; answers = [];
  $("try").hidden = false; $("wobble").hidden = true;
  show(false);
  $("say").textContent = "1 is awful, 5 is lovely.";
}
function show(focus, index = 0) {
  const [thing, key] = queue[at], scale = SCALES[key];
  $("thing").textContent = THINGS[thing];
  rule.className = `rule ${key}`;
  rule.setAttribute("aria-label", scale.label);
  rule.replaceChildren(...scale.marks.map((mark, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = mark;
    b.addEventListener("click", (e) => answer(i, e.detail === 0));
    return b;
  }));
  if (focus) rule.children[Math.min(index, scale.marks.length - 1)].focus();
  shown = performance.now();
}
function answer(i, byKey) {
  const [thing, key] = queue[at], n = SCALES[key].marks.length;
  const took = at ? (performance.now() - shown) / 1000 : null; // the first tap starts the clock
  answers.push({ thing, key, share: i / (n - 1), took });
  at += 1;
  if (at === queue.length) return finish(byKey);
  $("say").textContent = (took === null ? "Got it. From here on you’re timed." : `${fix(took)} seconds.`) + (at === 9 ? " Now the same nine again, shuffled." : ` ${at} of 18 done.`);
  show(byKey, i);
}
rule.addEventListener("keydown", (e) => {
  const all = [...rule.children], i = all.indexOf(document.activeElement);
  const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: all.length - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  all[Math.max(0, Math.min(all.length - 1, to))].focus();
});
const middle = (list) => { const s = list.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

function finish(byKey) {
  const rows = Object.entries(SCALES).map(([key, scale]) => {
    const mine = answers.filter((a) => a.key === key);
    const pairs = THINGS.map((_, t) => mine.filter((a) => a.thing === t).map((a) => a.share));
    return { ...scale, pairs, time: middle(mine.filter((a) => a.took !== null).map((a) => a.took)), same: pairs.filter(([a, b]) => a === b).length, move: pairs.reduce((s, [a, b]) => s + Math.abs(a - b), 0) / 3 };
  });
  const same = rows.reduce((s, r) => s + r.same, 0);
  const slow = rows[1].time - rows[0].time;
  const pace = Math.abs(slow) < 0.15 ? "Ten steps took you about as long as five." : `Ten steps took you ${fix(Math.abs(slow))} seconds ${slow > 0 ? "longer" : "less"} than five.`;
  const lanes = (r) => r.pairs.map(([a, b]) => `<i class="lane"><b style="left:${Math.min(a, b) * 100}%;width:${Math.abs(a - b) * 100}%"></b><s style="left:${a * 100}%"></s><u style="left:${b * 100}%"></u></i>`).join("");
  $("wobble").innerHTML = `<h2 class="as-h3" tabindex="-1">${same === 9 ? "You gave the same answer all 9 times" : `You gave the same answer ${same === 1 ? "once" : same === 2 ? "twice" : `${same} times`} out of 9`}</h2>
    <p class="key"><span class="ring">First time</span> <span class="dot">Second time</span></p>
    ${rows.map((r) => `<div class="row"><h3>${r.name}</h3><div class="lanes" aria-hidden="true">${lanes(r)}</div><p>${r.same} of 3 the same. Moved ${Math.round(r.move * 100)}% of the scale on average. ${fix(r.time)} seconds a tap.</p></div>`).join("")}
    <p>${pace} Nine pairs can’t show which scale suits you, and if you remembered your first answers you look steadier than you are.</p>
    <button type="button" class="go">Start over</button>`;
  $("try").hidden = true; $("wobble").hidden = false;
  $("wobble").querySelector("button").addEventListener("click", () => { start(); $("yours").scrollIntoView(); rule.children[0].focus({ preventScroll: true }); });
  $("wobble").querySelector("h2").focus({ preventScroll: !byKey });
}
start();

/* ---------- small drawing kit: charts are drawn at the width they have ---------- */
const drawings = [];
function draw(id, make) {
  const el = $(id), go = () => { if (el.clientWidth) el.innerHTML = make(el.clientWidth); };
  drawings.push(go); go();
  return go;
}
let width = innerWidth;
addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; drawings.forEach((go) => go()); } });
const svg = (w, h, label, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const text = (x, y, s, at = "middle", cls = "") => `<text x="${x}" y="${y}" text-anchor="${at}" class="${cls}">${s}</text>`;
const pair = (w) => (w >= 760 ? (w - 48) / 2 : w);

/* ---------- Preston & Colman ---------- */
draw("preston", (full) => {
  const w = pair(full), h = 250, l = 8, r = 8, top = 34, base = 206;
  const x = (i) => l + 14 + (i === 10 ? w - l - r - 28 : i * (w - l - r - 28) * 0.088);
  const one = (title, data, lo, hi, show, label, zone) => {
    const y = (v) => base - (v - lo) / (hi - lo) * (base - top);
    const zoneX = [x(3) - 13, x(9) + 13];
    return `<figure><figcaption>${title}</figcaption>${svg(w, h, label,
      (zone ? `<rect x="${zoneX[0]}" y="${top - 26}" width="${zoneX[1] - zoneX[0]}" height="${base - top + 34}" class="zone5"/>${text((zoneX[0] + zoneX[1]) / 2, base - 8, "too close to call", "middle", "soft")}` : "") +
      `<polyline points="${data.slice(0, 10).map((v, i) => `${x(i)},${y(v)}`).join(" ")}" class="line"/><line x1="${x(9)}" y1="${y(data[9])}" x2="${x(10)}" y2="${y(data[10])}" class="line gap"/>` +
      data.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5.500" class="pt"/>${text(x(i), 230, STEPS[i])}${show.includes(i) ? text(i === 10 ? x(i) + 8 : x(i), y(v) + (i < 2 ? 25 : -13), v < 1 ? v.toFixed(2).slice(1) : v.toFixed(1), i === 10 ? "end" : "middle", "strong") : ""}`).join("") +
      text(w / 2, 248, "steps on the scale", "middle", "soft"))}</figure>`;
  };
  return one("How closely second answers matched the first", RETEST, 0.84, 0.95, [1, 5, 7, 10], "Agreement between first and second answers rises from .86 at three steps to .94 at eight and nine, then falls to .90 at 101.", true) +
    one("“Lets me express my feelings”, out of 100", EXPRESS, 0, 88, [0, 3, 8, 10], "The rating for expressing feelings climbs from 17.8 at two steps to 79.3 at 101.", false);
});

/* ---------- steps against steadiness ---------- */
const k = $("k");
const steadiness = () => Number(document.querySelector("[name=water]:checked").value);
const ruler = draw("ruler", (w) => {
  const n = Number(k.value), e = wobble(steadiness()) * 1.645, at = 58, X = (v) => v / 100 * w;
  const from = Math.max(0, at - e), to = Math.min(100, at + e), cell = w / n;
  let ticks = "";
  for (let i = 0; i < n; i++) ticks += (i ? `<line x1="${i * cell}" x2="${i * cell}" y1="40" y2="68" class="tick"/>` : "") + (cell > 23 ? text((i + 0.5) * cell, 92, i + 1, "middle", "num") : "");
  return svg(w, 108, `A ruler with ${n} steps. Nine answers in ten to one feeling cover ${Math.round(to - from)}% of it.`,
    `<rect y="40" width="${w}" height="68" class="body"/><rect x="${X(from)}" y="40" width="${X(to) - X(from)}" height="68" class="smudge"/>${ticks}<line x1="${X(at)}" x2="${X(at)}" y1="26" y2="68" class="true"/>` +
    text(X(at), 18, "one feeling, asked again and again", "middle", "onblue"));
});
const curves = draw("curves", (full) => {
  const w = pair(full), h = 236, base = 190, top = 30, n = Number(k.value), r = steadiness();
  const x = (i) => 16 + (i - 2) * (w - 32) / 17, ya = (v) => base - (v - 1) / 7 * (base - top), yb = (v) => base - v / 20 * (base - top);
  const range = Array.from({ length: 18 }, (_, i) => i + 2);
  const axis = range.filter((i) => i % 2 || w > 520).map((i) => text(x(i), 212, i)).join("") + text(w / 2, 232, "steps on the scale", "middle", "soft");
  const mine = through(n, r).answers, side = n > 13 ? "end" : "start", bar = (w - 32) / 17 * 0.62;
  return `<figure><figcaption>Answers that get through (our model)</figcaption>${svg(w, h, `With ${n} steps, about ${fix(mine)} answers get through.`,
    `<polyline points="${range.slice(0, 7).map((i) => `${x(i)},${ya(i)}`).join(" ")}" class="line gap"/>${text(x(8) + 10, ya(8) + 8, "in still water", "start", "soft")}` +
    `<polyline points="${range.map((i) => `${x(i)},${ya(through(i, r).answers)}`).join(" ")}" class="line"/><circle cx="${x(n)}" cy="${ya(mine)}" r="9" class="now"/>` +
    text(x(n) + (side === "end" ? 6 : n < 4 ? 14 : -6), ya(mine) + (n < 4 ? 16 : 32), fix(mine), side === "end" ? "end" : "start", "strong") + axis)}</figure>
    <figure><figcaption>Seconds a question (measured, 1972)</figcaption>${svg(w, h, `With ${n} steps, a question took ${fix(seconds(n))} seconds.`,
    range.map((i) => `<rect x="${x(i) - bar / 2}" y="${yb(seconds(i))}" width="${bar}" height="${base - yb(seconds(i))}" class="bar${i === n ? " now" : ""}"/>`).join("") +
    text(Math.max(26, Math.min(w - 26, x(n))), Math.min(...range.filter((i) => Math.abs(i - n) < 2).map((i) => yb(seconds(i)))) - 10, fix(seconds(n)), "middle", "strong") + axis)}</figure>`;
});
function steps() {
  const n = Number(k.value), r = steadiness(), t = through(n, r);
  $("k-out").textContent = n;
  const retest = n <= 11 ? `Preston and Colman’s raters agreed with themselves at ${String(RETEST[n - 2]).replace("0.", ".")}.` : "Preston and Colman didn’t test this many.";
  const time = `A question took ${fix(seconds(n))} seconds on paper, ${SLOWER.includes(n) ? "one of the four formats that were reliably slower" : "no reliable difference from 5 steps"}.`;
  $("k-say").innerHTML = `<strong>You offer ${n} answers. About ${fix(t.answers)} get through.</strong> Asked twice, the same feeling gets the same answer ${Math.round(t.same * 100)}% of the time. ${retest} ${n === 5 ? `A question took ${fix(seconds(n))} seconds on paper.` : time}`;
  ruler(); curves();
}
k.addEventListener("input", steps);
document.querySelectorAll("[name=water]").forEach((el) => el.addEventListener("change", steps));
steps();

/* ---------- what a close call is worth ---------- */
const COSTS = [[10, "10 minutes"], [20, "20 minutes"], [30, "half an hour"], [60, "1 hour"], [120, "2 hours"], [240, "4 hours"], [480, "a working day"], [960, "two working days"], [2400, "a working week"]];
const minutes = (m) => (m < 1.05 && m > 0.95 ? "1 minute" : m < 90 ? `${Number(m.toFixed(1))} minutes` : `${Number((m / 60).toFixed(1))} hours`);
function argue() {
  const [cost, name] = COSTS[$("cost").value];
  $("cost-out").textContent = name;
  $("cost").setAttribute("aria-valuetext", name);
  $("cost-say").textContent = `Two people can argue for ${minutes(cost * 0.3 / 2)} each.`;
}
$("cost").addEventListener("input", argue);
argue();

/* ---------- scoring against comparing ---------- */
$("race").innerHTML = RACE.map(([task, score, compare]) => `<div><dt>${task}</dt><dd class="k1" style="--v:${score / 525}"><span class="hide">Scoring </span>${score}</dd><dd class="k2" style="--v:${compare / 525}"><span class="hide">Comparing </span>${compare}</dd></div>`).join("");

/* ---------- two towns ---------- */
const bend = $("bend");
const towns = draw("towns", (full) => {
  const w = pair(full), h = 232, base = 180, top = 26, c = bend.value / 10, x = (v) => 16 + stretch(v, c) / 10 * (w - 32);
  return [["North", NORTH], ["South", SOUTH]].map(([name, shares]) => {
    const m = mean(shares, c);
    return `<figure><figcaption>${name}: average ${fix(unstretch(m, c))}</figcaption>${svg(w, h, `${name}. The average falls at ${fix(unstretch(m, c))}.`,
      shares.map((s, v) => {
        const left = v ? (x(v) + x(v - 1)) / 2 : x(0) - 10, right = v < 10 ? (x(v) + x(v + 1)) / 2 : x(10) + 10, wide = Math.max(3, Math.min(30, right - left - 3)), y = base - s / 45 * (base - top);
        const close = right - left < 13 && v % 2;
        return (s ? `<rect x="${x(v) - wide / 2}" y="${y}" width="${wide}" height="${base - y}" class="bar${v <= 4 ? " low" : ""}"/>` : "") + (close ? "" : text(x(v), 200, v));
      }).join("") + `<line x1="4" x2="${w - 4}" y1="${base}" y2="${base}" class="axis"/><path d="M${16 + m / 10 * (w - 32)} 208l9 15h-18z" class="mark"/>`)}</figure>`;
  }).join("");
});
function bendIt() {
  const c = bend.value / 10, n = mean(NORTH, c), s = mean(SOUTH, c), t = topStep(c);
  const size = Math.abs(c) < 0.01 ? "Every step is the same size." : t > 1 ? `The step from 9 to 10 is ${fix(t)} times the step from 0 to 1.` : `The step from 0 to 1 is ${fix(1 / t)} times the step from 9 to 10.`;
  const gap = n - s, who = Math.abs(gap) < 0.05 ? "The towns are level." : gap > 0 ? "North is happier on average." : "Now South is happier on average.";
  $("bend-say").innerHTML = `<strong>${who}</strong> ${size} Nobody changed their answer.`;
  bend.setAttribute("aria-valuetext", `${who} ${size}`);
  towns();
}
bend.addEventListener("input", bendIt);
bendIt();

/* ---------- colonoscopy ---------- */
draw("scope", (w) => {
  const left = 16, X = (v) => left + v / 10 * (w - 32);
  const row = (y, name, a, b, cls) => `${text(left, y - 22, name, "start", "strong")}<line x1="${X(0)}" x2="${X(10)}" y1="${y}" y2="${y}" class="axis"/><circle cx="${X(a)}" cy="${y}" r="7" class="ringed"/>${text(X(a), y + 26, a)}<circle cx="${X(b)}" cy="${y}" r="10" class="${cls}"/>${text(X(b), y + 28, b, "middle", "strong")}`;
  return `<p class="key"><span class="ring">Pain in the last moments</span> <span class="dot">The whole thing, remembered</span></p>` + svg(w, 210, "Usual ending: last moments 2.5, remembered 4.9. Longer, gentler ending: last moments 1.7, remembered 4.4.",
    row(44, "Usual ending", 2.5, 4.9, "pt") + row(136, "Longer, gentler ending", 1.7, 4.4, "pt") + text(X(0), 202, "0", "middle", "soft") + text(X(10), 202, "10, the worst", "end", "soft"));
});

document.fonts?.ready.then(() => drawings.forEach((go) => go()));

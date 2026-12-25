// The slider's model and the page's arithmetic. No page code here, so node can test it.

const erf = (x) => {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x < 0 ? -y : y;
};
const below = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

/** How much true feelings differ between people, on 0 to 100. Assumed: chosen so the wobble below is near what was measured. */
export const spread = (r) => (r > 0.9 ? 20 : 15);
/** The wobble (SD) that gives test-retest agreement r at that spread. */
export const wobble = (r) => spread(r) * Math.sqrt((1 - r) / r);

/** A scale of k equal steps, answers with agreement r: how many answers get through, and how often the same one comes back. */
export function through(k, r) {
  const e = wobble(r), cells = 200;
  const total = new Array(k).fill(0);
  let same = 0, lost = 0, mass = 0;
  for (let i = 0; i < cells; i++) {
    const feeling = (i + 0.5) * 100 / cells;
    const w = Math.exp(-0.5 * ((feeling - 50) / spread(r)) ** 2);
    mass += w;
    let from = 0;
    for (let j = 0; j < k; j++) {
      const to = j === k - 1 ? 1 : below(((j + 1) * 100 / k - feeling) / e);
      const p = Math.max(0, to - from);
      from = to;
      total[j] += w * p;
      same += w * p * p;
      if (p > 0) lost -= w * p * Math.log2(p);
    }
  }
  const said = total.reduce((h, p) => (p > 0 ? h - (p / mass) * Math.log2(p / mass) : h), 0);
  return { answers: 2 ** (said - lost / mass), same: same / mass };
}

/** Twenty answers to one question from someone whose real feeling is `centre`: evenly likely draws, in a fixed shuffled order. */
export function twenty(centre, r) {
  const e = wobble(r);
  return Array.from({ length: 20 }, (_, i) => {
    const want = (((i * 7) % 20) + 0.5) / 20;
    let lo = -4, hi = 4;
    while (hi - lo > 1e-6) { const m = (lo + hi) / 2; if (below(m) < want) lo = m; else hi = m; }
    return Math.max(0, Math.min(99.999, centre + lo * e));
  });
}

/** Stretch the steps: bend > 0 makes the top steps bigger. Ends stay at 0 and 10. */
export const stretch = (x, bend) => (Math.abs(bend) < 1e-9 ? x : 10 * (Math.exp(bend * x / 10) - 1) / (Math.exp(bend) - 1));
export const mean = (shares, bend = 0) => shares.reduce((s, n, x) => s + n * stretch(x, bend), 0) / shares.reduce((a, b) => a + b, 0);
/** The answer that sits at m on the stretched ruler. */
export const unstretch = (m, bend) => (Math.abs(bend) < 1e-9 ? m : 10 / bend * Math.log(1 + m / 10 * (Math.exp(bend) - 1)));
/** The step from 9 to 10, measured in steps from 0 to 1. */
export const topStep = (bend) => Math.exp(0.9 * bend);

export const NORTH = [0, 0, 0, 0, 0, 20, 45, 30, 5, 0, 0];
export const SOUTH = [0, 12, 14, 14, 5, 0, 0, 0, 15, 20, 20];

// Matell & Jacoby 1972, Table 1: mean minutes for 40 questions, 2 to 19 steps.
export const MINUTES = [7.0, 7.2, 7.7, 7.1, 7.8, 7.8, 9.3, 7.6, 8.3, 9.2, 8.9, 11.0, 9.3, 9.1, 10.8, 8.8, 13.4, 11.9];
export const seconds = (k) => MINUTES[k - 2] * 60 / 40;
export const SLOWER = [13, 16, 18, 19]; // the only formats reliably slower
// Preston & Colman 2000, Tables 1 and 4.
export const STEPS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 101];
export const RETEST = [0.88, 0.86, 0.89, 0.91, 0.92, 0.93, 0.94, 0.94, 0.93, 0.92, 0.90];
export const EXPRESS = [17.8, 40.0, 52.0, 63.7, 63.4, 69.0, 68.8, 72.9, 76.0, 73.1, 79.3];
// Shah et al. 2014, Table 1: median seconds, scoring then comparing.
export const RACE = [["Count misspellings", 525, 144], ["Rate slogans", 342, 251], ["Distance between cities", 305, 84], ["Match images to a search", 185, 105], ["Size of circles", 181, 98], ["Pitch of a piano note", 134, 66], ["Ages from photos", 70, 31]];

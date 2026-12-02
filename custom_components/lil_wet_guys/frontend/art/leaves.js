// Leaf, strap and stem primitives shared by every rig.

import { clamp, shade } from './color.js';
import { at, curve, deg, dirv, f1, ribbon, side, smooth, sub } from './geom.js';

/* ------------------------------------------------------------------ */
/* Broad leaves: drawn in local space pointing up, base (petiole) at 0,0 */

function lobed(L, W, lobes = 5, depth = 0.45) {
  // Finger-like lobes: two points per rounded lobe tip, one deep sinus between.
  const env = (t) => (W / 2) * Math.pow(Math.sin(Math.PI * (0.14 + 0.86 * t)), 0.7);
  const y = (t) => -L * t + L * 0.18 * Math.pow(1 - t, 3);
  const right = [];
  for (let j = 0; j < lobes; j++) {
    const tc = (j + 0.45) / lobes, dt = 0.16 / lobes;
    right.push([env(tc - dt), y(tc - dt) - L * 0.03]);
    right.push([env(tc + dt) * 0.98, y(tc + dt) - L * 0.05]);
    const ts = (j + 1) / lobes;
    if (j < lobes - 1) right.push([env(ts) * (1 - depth), y(ts)]);
  }
  const left = right.map(([x, yy]) => [-x, yy]).reverse();
  return smooth([[0, L * 0.02], [env(0) * (1 - depth) * 0.6, L * 0.06], ...right, [0, -L * 1.02], ...left, [-env(0) * (1 - depth) * 0.6, L * 0.06]], true);
}

/** Monstera leaf: a broad heart with slits cut in from the edge toward the midrib. */
/**
 * Walk along a leaf's right-hand edge, given as [x, y] fractions of W and L from the
 * base lobe to the tip: at fraction t of the way, the edge's half-width and height.
 */
function edgeWalk(points) {
  const lens = [0];
  for (let i = 1; i < points.length; i++) {
    lens.push(lens[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = lens[lens.length - 1];
  return (t) => {
    const d = Math.min(1, Math.max(0, t)) * total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < d) i++;
    const u = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * u, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * u];
  };
}
// Monstera deliciosa: a heart, widest low down, the two rounded lobes hanging below
// the notch where the stalk joins, tapering to a pointed tip.
const HEART = edgeWalk([[0.1, 0.06], [0.26, 0.13], [0.42, 0.09], [0.5, -0.05], [0.5, -0.22], [0.45, -0.4],
  [0.36, -0.57], [0.25, -0.72], [0.14, -0.85], [0.06, -0.94], [0, -1]]);
// Grown up, the leaf is broader and rounder, almost an oval with a short tip.
const BROAD = edgeWalk([[0.12, 0.05], [0.3, 0.1], [0.45, 0.04], [0.52, -0.12], [0.53, -0.32], [0.5, -0.52],
  [0.42, -0.7], [0.3, -0.84], [0.15, -0.94], [0, -1]]);
const monsteraEdge = (W, t) => HEART(t)[0] * W;
const monsteraY = (L, t) => HEART(t)[1] * L;
const monsteraSlits = (slits) => (slits === 1 ? [0.45] : Array.from({ length: slits }, (_, j) => 0.24 + j * (0.58 / (slits - 1))));

/**
 * A split leaf: the margin traced from base to tip and cut by `slits` narrow notches,
 * each reaching in to `depth` of the half-width (0 = right to the midrib). The first
 * splits on a young leaf are shallow; they deepen as the plant matures.
 */
function splitLeaf(L, W, env, y, slits, depth, gap, notch = 0.03) {
  const cuts = monsteraSlits(slits);
  const deep = slits <= 2 ? Math.max(depth, 0.55) : depth;
  const pts = [];
  for (let t = 0; t < 0.97; t += 0.03) {
    if (!cuts.some((c) => Math.abs(t - c) < gap * 1.3)) pts.push([t, env(t), y(t)]);
  }
  for (const c of cuts) {
    // A wedge, open at the margin so the background shows through.
    pts.push([c - gap, env(c - gap), y(c - gap)]);
    // The split follows a vein, which runs from the midrib up and out to the
    // margin, so its inner end sits lower than its opening.
    pts.push([c, env(c) * deep, y(c) + L * 0.05]);
    pts.push([c + gap, env(c + gap), y(c + gap)]);
  }
  pts.sort((u, v) => u[0] - v[0]);
  const right = pts.map(([, x, yy]) => [x, yy]);
  const left = right.map(([x, yy]) => [-x, yy]).reverse();
  return smooth([[0, L * notch], ...right, [0, -L], ...left], true);
}

/** Monstera deliciosa: a broad heart with rounded lobes at the stalk; splits come with age. */
const monstera = (L, W, slits = 4, depth = 0.32, gap = 0.032) => {
  const edge = slits >= 3 ? BROAD : HEART;
  return splitLeaf(L, W, (t) => edge(t)[0] * W, (t) => edge(t)[1] * L, slits, depth, gap, -0.04);
};

/**
 * Mini monstera (Rhaphidophora tetrasperma): an oval leaf, a little lopsided, cut on
 * each side by a few thin splits that run along the veins almost to the midrib,
 * leaving broad segments. The two sides are split in different places, and every
 * leaf (k) differently.
 */
function tetra(L, W, slits = 2, k = 0) {
  const rnd = (i) => {
    let h = Math.imul(((k + 1) * 2654435761) ^ ((i + 7) * 40503), 2246822519) >>> 0;
    h ^= h >>> 15;
    return (h % 1000) / 1000;
  };
  const env = (t, sd) => (W / 2) * (sd > 0 ? 1 : 0.9) * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * t)), 0.6);
  const y = (t) => -L * t + L * 0.04 * (1 - t) ** 2;
  const gap = 0.055;
  const half = (sd) => {
    const cuts = [];
    for (let j = 0; j < slits; j++) {
      cuts.push(0.24 + ((j + (sd > 0 ? 0.35 : 0.8)) / slits) * 0.6 + (rnd(j * 2 + (sd > 0 ? 0 : 1)) - 0.5) * 0.07);
    }
    const pts = [];
    for (let t = 0.02; t < 0.96; t += 0.03) {
      if (!cuts.some((c) => Math.abs(t - c) < gap * 1.6)) pts.push([t, sd * env(t, sd), y(t)]);
    }
    for (const c of cuts) {
      pts.push([c - gap, sd * env(c - gap, sd), y(c - gap)]);
      pts.push([c, sd * W * 0.07, y(c) + L * 0.07]); // near the midrib, lower than the opening
      pts.push([c + gap, sd * env(c + gap, sd), y(c + gap)]);
    }
    return pts.sort((u, v) => u[0] - v[0]).map(([, x, yy]) => [x, yy]);
  };
  return smooth([[0, L * 0.02], ...half(1), [0, -L], ...half(-1).reverse()], true);
}

/**
 * Epipremnum pinnatum, grown up: the long heart-shaped leaf splits along its veins
 * into strap-like segments, each cut running in almost to the midrib, the two sides
 * cut in different places. Every leaf (k) differs: some have a cut or two, some have
 * more than `slits` a side, and a few none at all.
 */
function pinnatum(L, W, slits = 3, k = 0) {
  const rnd = (i) => {
    let h = Math.imul(((k + 1) * 2654435761) ^ ((i + 11) * 40503), 2246822519) >>> 0;
    h ^= h >>> 15;
    return (h % 1000) / 1000;
  };
  // The heart's half-width: widest a third of the way up, tapering to the tip.
  const env = (t) => W * 0.53 * Math.sin((Math.PI * (t + 0.4)) / 1.4);
  const y = (t) => -L * t;
  const gap = 0.055;
  const n = Math.round(slits * (0.3 + 0.95 * rnd(99)));
  const half = (sd) => {
    const cuts = [];
    for (let j = 0; j < n; j++) {
      cuts.push(0.3 + ((j + (sd > 0 ? 0.3 : 0.75)) / n) * 0.52 + (rnd(j * 2 + (sd > 0 ? 0 : 1)) - 0.5) * 0.06);
    }
    const pts = [];
    for (let t = 0.04; t < 0.97; t += 0.03) {
      if (!cuts.some((c) => Math.abs(t - c) < gap * 1.3)) pts.push([t, sd * env(t), y(t)]);
    }
    cuts.forEach((c, j) => {
      pts.push([c - gap, sd * env(c - gap), y(c - gap)]);
      // In along a vein, which climbs steeply from the midrib, so the inner end sits
      // well below the opening.
      pts.push([c, sd * W * (0.05 + 0.07 * rnd(j + 40)), y(c) + L * 0.1]);
      pts.push([c + gap, sd * env(c + gap), y(c + gap)]);
    });
    return pts.sort((u, v) => u[0] - v[0]).map(([, x, yy]) => [x, yy]);
  };
  // The base: two shallow rounded lobes either side of the stalk, like the heart's.
  return smooth([[0, 0], [W * 0.16, L * 0.06], [W * 0.34, L * 0.045], ...half(1), [0, -L],
    ...half(-1).reverse(), [-W * 0.34, L * 0.045], [-W * 0.16, L * 0.06]], true);
}

/**
 * Monstera 'Burle Marx Flame'. Young, a whole leaf: broad, wavy and bent to one side
 * like a flame (where the name comes from). Grown up, a broad heart cut almost to the
 * midrib into narrow strap-like leaflets set wide apart, about `slits` a side: each
 * a long arc leaving the midrib and bending up toward the leaf's tip, nested inside
 * the one below. Nothing is even: every leaflet is its own width, reach and bend,
 * the two sides differ, and every leaf (k) differs.
 */
function flame(L, W, slits = 5, k = 0) {
  const rnd = (i) => {
    let h = Math.imul(((k + 1) * 2654435761) ^ ((i + 23) * 40503), 2246822519) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0; // kept unsigned, so it's always 0..1
    return (h % 1000) / 1000;
  };
  const env = (t) => W * 0.5 * Math.sin((Math.PI * (t + 0.2)) / 1.2);
  const y = (t) => -L * t;
  // The whole leaf leans and bends a little to one side, its own way.
  const bend = (rnd(1) - 0.5) * (slits ? 0.08 : 0.24); // grown leaves only slightly, so the midrib stays on
  const lean = (pts) => pts.map(([x, yy]) => [x + bend * L * (yy / L) ** 2, yy]);
  if (!slits) {
    // Young: whole, wavy-edged, the two halves a little unequal.
    const half = (sd) => {
      const out = [];
      for (let t = 0.04; t < 0.97; t += 0.06) {
        const wave = 1 + 0.07 * Math.sin(t * 19 + rnd(sd > 0 ? 2 : 3) * 6);
        out.push([sd * env(t) * 0.82 * wave * (sd > 0 ? 1 : 0.88 + 0.12 * rnd(4)), y(t)]);
      }
      return out;
    };
    return smooth(lean([[0, L * 0.02], ...half(1), [0, -L], ...half(-1).reverse()]), true);
  }
  const half = (sd) => {
    const o = sd > 0 ? 0 : 50; // each side its own
    const n = Math.max(2, slits + Math.round((rnd(o + 1) - 0.5) * 1.4));
    const pts = [];
    for (let j = 0; j < n; j++) {
      const u = n === 1 ? 1 : j / (n - 1); // 0 the lowest leaflet, 1 the top one
      // Each leaflet is a long arc: it leaves the midrib heading out (the low ones
      // out and down, making the heart's lobes), then turns steadily upward so its
      // point aims toward the leaf's tip. Each sits inside the one below, like a set
      // of nested brackets, and every one turns, reaches and leans its own amount.
      const mid = 0.03 + 0.62 * u + (j && j < n - 1 ? (rnd(o + j) - 0.5) * 0.05 : 0);
      const a0 = -0.55 + 1.3 * u + (rnd(o + j + 10) - 0.5) * 0.24; // which way it sets off (0 = straight out)
      const turn = 2.0 - 1.1 * u + (rnd(o + j + 30) - 0.5) * 0.3; // how far it bends upward
      const len = L * (0.86 - 0.5 * u) * (0.9 + 0.2 * rnd(o + j + 20));
      const hw = W * (0.042 + 0.014 * rnd(o + j + 40));
      const lower = [], upper = [];
      let x = W * 0.045, yy = y(mid);
      const steps = 10;
      for (let q = 0; q <= steps; q++) {
        // Most of the bend comes early, then it runs up the leaf's side, its point
        // curling in a little at the end.
        const f = q / steps, ang = a0 + turn * (1 - (1 - f) ** 2.2) + 0.3 * f ** 4;
        const dx = Math.cos(ang), dy = -Math.sin(ang);
        const w = q === steps ? 0 : hw * (0.8 + 0.4 * Math.sin(Math.PI * f * 0.7)) * (1 - f ** 4); // strap-like, pointed
        lower.push([sd * (x - dy * w), yy + dx * w]);
        if (q < steps) upper.unshift([sd * (x + dy * w), yy - dx * w]);
        x += (len / steps) * dx;
        yy += (len / steps) * dy;
      }
      pts.push(...lower, ...upper);
    }
    // The tip leaflet: the midrib running on to the leaf's point.
    pts.push([sd * W * 0.05, y(0.72)], [sd * W * (0.05 + 0.02 * rnd(o + 90)), y(0.9)]);
    return pts;
  };
  return smooth(lean([[0, L * 0.02], ...half(1), [0, -L], ...half(-1).reverse()]), true);
}

/**
 * Thai Constellation variegation on a monstera leaf: short cream dashes sprayed along
 * the veins of every finger, and now and then a finger that is a solid cream sector.
 */
function constellation(ctx, o, L, W, vc) {
  const env = (t) => monsteraEdge(W, t);
  const y = (t) => monsteraY(L, t);
  const slits = monsteraSlits(o.slits ?? 4);
  const k = o.k ?? 0;
  const widths = [0.03, 0.045, 0.06].map((f) => W * f);
  const dashes = widths.map(() => '');
  let sectors = '';
  const dash = (x, yy, len, ang, n) => {
    const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
    const c = Math.floor(ctx.r(n, 'cw') * widths.length);
    dashes[c] += `M${f1(x - dx)} ${f1(yy - dy)}L${f1(x + dx)} ${f1(yy + dy)}`;
  };
  let n = k * 211;
  const sectorAt = Math.floor(ctx.r(k, 'csec') * (slits.length - 1) * 2 * 1.6); // some leaves get none
  let side = 0;
  for (let j = 0; j < slits.length - 1; j++) {
    const a = slits[j], b = slits[j + 1], tc = (a + b) / 2;
    const half = L * ((b - a) / 2 - 0.035); // half the finger's width at the margin
    for (const sd of [-1, 1]) {
      if (side++ === sectorAt) {
        const pts = [[env(a) * 0.4, y(a) - L * 0.035], [env(a + 0.035), y(a + 0.035)], [env(tc), y(tc)],
          [env(b - 0.035), y(b - 0.035)], [env(b) * 0.4, y(b) - L * 0.035]];
        const cx = pts.reduce((m, p) => m + p[0], 0) / pts.length;
        const cy = pts.reduce((m, p) => m + p[1], 0) / pts.length;
        const inset = pts.map(([px, py]) => [sd * (cx + (px - cx) * 0.74), cy + (py - cy) * 0.74]);
        sectors += `<path d="${smooth(inset, true)}" fill="${vc}"/>`;
        continue;
      }
      // The finger runs from beside the midrib out to the margin, sloping like its slits.
      const x0 = env(tc) * 0.2, x1 = env(tc) * 0.86, y0 = y(tc) - L * 0.035, y1 = y(tc);
      const ang = Math.atan2(y1 - y0, sd * (x1 - x0));
      const count = 2 + Math.floor(ctx.r(n++, 'cn') * 4);
      for (let q = 0; q < count; q++) {
        const f = 0.1 + 0.8 * ctx.r(n, 'cf');
        const u = (ctx.r(n, 'cu') * 2 - 1) * 0.5 * half;
        const len = W * (0.05 + 0.08 * ctx.r(n, 'cl'));
        dash(sd * (x0 + (x1 - x0) * f), y0 + (y1 - y0) * f + u, len, ang, n++);
      }
    }
  }
  // A few more on the solid tip.
  for (let q = 0; q < 3; q++) {
    const t = 0.85 + 0.04 * ctx.r(n, 'tt');
    const x = (ctx.r(n, 'tx') * 2 - 1) * env(t) * 0.4;
    dash(x, y(t), W * (0.04 + 0.04 * ctx.r(n, 'tl')), Math.atan2(-0.6, Math.sign(x || 1)), n++);
  }
  return sectors + dashes.map((d, i) => (d
    ? `<path d="${d}" fill="none" stroke="${vc}" stroke-width="${f1(widths[i])}" stroke-linecap="round"/>` : '')).join('');
}

/* Outlines built from their right half: [x, y] as fractions of W and L, base to tip. */

const mirror = (L, W, right) => {
  const pts = right.map(([x, y]) => [x * W, y * L]);
  return [...pts, ...pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
};
const polyline = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;

/**
 * Teeth along an outline whose half-width (fraction of W) at t (0 base, 1 tip) is profile(t).
 * depth is a number, or a function of the tooth's index for irregular teeth.
 */
function toothed(profile, teeth, depth) {
  const right = [[0, 0]];
  for (let i = 0; i < teeth; i++) {
    const a = 0.06 + (i / teeth) * 0.86, b = 0.06 + ((i + 0.62) / teeth) * 0.86;
    const dp = typeof depth === 'function' ? depth(i) : depth;
    right.push([Math.max(0, profile(a) - dp), -a], [profile(b), -b - 0.012]); // notch, then the tooth's point
  }
  right.push([0, -1]);
  return right;
}

/** Alocasia 'Polly': an arrowhead with lobes swept back and a scalloped edge. */
function pollyHalf() {
  const env = (s) => [0.5 * Math.pow(1 - s, 0.9), -s];
  const right = [[0, 0.03], [0.11, 0.17], [0.27, 0.31], [0.42, 0.21], [0.5, 0.02]];
  const tips = [];
  for (let k = 0; k < 5; k++) {
    const s0 = 0.06 + k * 0.18, s1 = s0 + 0.09;
    const [x0, y0] = env(s0), [x1, y1] = env(s1);
    tips.push([x0, y0]);
    right.push([x0 * 1.04, y0], [x1 * 0.7, y1 + 0.02]); // a scallop's crest, then the dip before the next
  }
  right.push([0, -1]);
  return { right, tips };
}

export const SHAPES = {
  oval: (L, W) => `M0 0C${f1(W * 0.55)} ${f1(-L * 0.12)} ${f1(W * 0.55)} ${f1(-L * 0.72)} 0 ${f1(-L)}`
    + `C${f1(-W * 0.55)} ${f1(-L * 0.72)} ${f1(-W * 0.55)} ${f1(-L * 0.12)} 0 0Z`,
  lance: (L, W) => `M0 0C${f1(W * 0.52)} ${f1(-L * 0.25)} ${f1(W * 0.42)} ${f1(-L * 0.72)} 0 ${f1(-L)}`
    + `C${f1(-W * 0.42)} ${f1(-L * 0.72)} ${f1(-W * 0.52)} ${f1(-L * 0.25)} 0 0Z`,
  obovate: (L, W) => `M0 0C${f1(W * 0.16)} ${f1(-L * 0.1)} ${f1(W * 0.56)} ${f1(-L * 0.42)} ${f1(W * 0.5)} ${f1(-L * 0.76)}`
    + `C${f1(W * 0.44)} ${f1(-L * 1.02)} ${f1(-W * 0.44)} ${f1(-L * 1.02)} ${f1(-W * 0.5)} ${f1(-L * 0.76)}`
    + `C${f1(-W * 0.56)} ${f1(-L * 0.42)} ${f1(-W * 0.16)} ${f1(-L * 0.1)} 0 0Z`,
  elliptic: (L, W) => `M0 0C${f1(W * 0.3)} ${f1(-L * 0.1)} ${f1(W * 0.56)} ${f1(-L * 0.36)} ${f1(W * 0.46)} ${f1(-L * 0.62)}`
    + `C${f1(W * 0.38)} ${f1(-L * 0.82)} ${f1(W * 0.1)} ${f1(-L * 0.93)} 0 ${f1(-L)}`
    + `C${f1(-W * 0.1)} ${f1(-L * 0.93)} ${f1(-W * 0.38)} ${f1(-L * 0.82)} ${f1(-W * 0.46)} ${f1(-L * 0.62)}`
    + `C${f1(-W * 0.56)} ${f1(-L * 0.36)} ${f1(-W * 0.3)} ${f1(-L * 0.1)} 0 0Z`,
  round: (L, W) => `M0 0C${f1(W * 0.64)} ${f1(-L * 0.02)} ${f1(W * 0.64)} ${f1(-L * 0.92)} 0 ${f1(-L)}`
    + `C${f1(-W * 0.64)} ${f1(-L * 0.92)} ${f1(-W * 0.64)} ${f1(-L * 0.02)} 0 0Z`,
  heart: (L, W) => `M0 0C${f1(W * 0.18)} ${f1(L * 0.08)} ${f1(W * 0.56)} ${f1(L * 0.07)} ${f1(W * 0.53)} ${f1(-L * 0.3)}`
    + `C${f1(W * 0.49)} ${f1(-L * 0.6)} ${f1(W * 0.2)} ${f1(-L * 0.8)} 0 ${f1(-L)}`
    + `C${f1(-W * 0.2)} ${f1(-L * 0.8)} ${f1(-W * 0.49)} ${f1(-L * 0.6)} ${f1(-W * 0.53)} ${f1(-L * 0.3)}`
    + `C${f1(-W * 0.56)} ${f1(L * 0.07)} ${f1(-W * 0.18)} ${f1(L * 0.08)} 0 0Z`,
  arrow: (L, W) => `M0 0Q${f1(W * 0.2)} ${f1(L * 0.05)} ${f1(W * 0.42)} ${f1(L * 0.2)}`
    + `Q${f1(W * 0.64)} ${f1(-L * 0.1)} ${f1(W * 0.45)} ${f1(-L * 0.36)}Q${f1(W * 0.3)} ${f1(-L * 0.7)} 0 ${f1(-L)}`
    + `Q${f1(-W * 0.3)} ${f1(-L * 0.7)} ${f1(-W * 0.45)} ${f1(-L * 0.36)}Q${f1(-W * 0.64)} ${f1(-L * 0.1)} ${f1(-W * 0.42)} ${f1(L * 0.2)}`
    + `Q${f1(-W * 0.2)} ${f1(L * 0.05)} 0 0Z`,
  segment: (L, W) => `M${f1(-W * 0.3)} 0C${f1(-W * 0.56)} ${f1(-L * 0.1)} ${f1(-W * 0.56)} ${f1(-L * 0.36)} ${f1(-W * 0.46)} ${f1(-L * 0.5)}`
    + `C${f1(-W * 0.56)} ${f1(-L * 0.64)} ${f1(-W * 0.56)} ${f1(-L * 0.92)} ${f1(-W * 0.24)} ${f1(-L)}`
    + `Q0 ${f1(-L * 0.93)} ${f1(W * 0.24)} ${f1(-L)}`
    + `C${f1(W * 0.56)} ${f1(-L * 0.92)} ${f1(W * 0.56)} ${f1(-L * 0.64)} ${f1(W * 0.46)} ${f1(-L * 0.5)}`
    + `C${f1(W * 0.56)} ${f1(-L * 0.36)} ${f1(W * 0.56)} ${f1(-L * 0.1)} ${f1(W * 0.3)} 0Z`,
  lobed: (L, W, o) => lobed(L, W, o.lobes, o.depth),
  holes: (L, W) => SHAPES.oval(L, W),
  monstera: (L, W, o) => monstera(L, W, o.slits, o.depth, o.gap),
  tetra: (L, W, o) => tetra(L, W, o.slits, o.k),
  pinnatum: (L, W, o) => pinnatum(L, W, o.slits, o.k),
  flame: (L, W, o) => flame(L, W, o.slits, o.k),
  // Persian shield: a long pointed oval with fine teeth.
  serrate: (L, W) => polyline(mirror(L, W, toothed((t) => 0.5 * Math.pow(Math.sin(Math.PI * t), 0.85), 13, 0.035))),
  // Purple passion: a pointed oval, widest low down, with irregular jagged teeth.
  dentate: (L, W) => polyline(mirror(L, W, toothed((t) => 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.68)), 0.8), 7,
    (i) => (i % 2 ? 0.05 : 0.1)))),
  polly: (L, W) => smooth(mirror(L, W, pollyHalf().right), true),
  // Ming aralia: a pointed leaflet, widest low down, with sharp forward-pointing
  // teeth up its upper two thirds.
  aralia: (L, W) => polyline(mirror(L, W, [[0, 0], [0.18, -0.06], [0.36, -0.17], [0.46, -0.3], [0.5, -0.43], [0.37, -0.45],
    [0.43, -0.58], [0.29, -0.6], [0.33, -0.72], [0.19, -0.74], [0.19, -0.86], [0.09, -0.88], [0, -1]])),
  // Alocasia 'Regal Shield': a broad shield with rounded lobes at the base.
  regal: (L, W) => smooth(mirror(L, W, [[0, 0.02], [0.12, 0.15], [0.3, 0.25], [0.45, 0.14], [0.5, -0.06],
    [0.47, -0.26], [0.4, -0.46], [0.3, -0.64], [0.18, -0.8], [0.08, -0.92], [0, -1]]), true),
  // Arrowhead plant, grown up: the leaf divides into three segments from one point.
  trifid: (L, W) => [[0, 1, 0.5], [-1.2, 0.62, 0.4], [1.2, 0.62, 0.4]].map(([a, l, w]) => {
    const c = Math.cos(a), s = Math.sin(a);
    const pts = mirror(L * l, W * w, [[0, 0], [0.3, -0.14], [0.5, -0.42], [0.36, -0.72], [0.14, -0.92], [0, -1]]);
    return smooth(pts.map(([x, y]) => [x * c - y * s, x * s + y * c]), true);
  }).reverse().join(''),
  // Alocasia chienlii: a long, narrow arrowhead with a gently wavy edge.
  // Coffee: a glossy ellipse with a drip tip and a gently rippled edge, each leaf's
  // ripples (o.k) its own, a little different either side.
  wavy: (L, W, o) => {
    const ph = ((((o.k ?? 0) + 1) * 2654435761) >>> 0) % 628 / 100;
    const half = (sd) => {
      const out = [];
      for (let t = 0.05; t < 0.95; t += 0.045) {
        const w = W * 0.5 * Math.sin(Math.PI * (0.04 + 0.96 * t)) ** 0.75 * (1 - 0.2 * t);
        out.push([sd * w * (1 + 0.075 * Math.sin(t * 27 + ph + (sd > 0 ? 0 : 1.9))), -L * t]);
      }
      return out;
    };
    return smooth([[0, L * 0.02], ...half(1), [0, -L * 1.02], ...half(-1).reverse()], true);
  },
  sagittate: (L, W) => smooth(mirror(L, W, [[0, 0.02], [0.08, 0.17], [0.2, 0.3], [0.33, 0.17], [0.37, -0.04],
    [0.35, -0.2], [0.31, -0.36], [0.28, -0.5], [0.22, -0.64], [0.17, -0.77], [0.09, -0.9], [0, -1]]), true),
};

/** Half-width of SHAPES.heart as a fraction of W, at height t (0 base, 1 tip). */
function heartHalf(t) {
  const pts = [[0, 0.34], [0.1, 0.46], [0.3, 0.53], [0.5, 0.46], [0.69, 0.33], [0.85, 0.16], [1, 0]];
  const i = pts.findIndex(([pt]) => pt >= t);
  if (i <= 0) return pts[0][1];
  const [t0, h0] = pts[i - 1], [t1, h1] = pts[i];
  return h0 + ((h1 - h0) * (t - t0)) / (t1 - t0);
}

function variegate(ctx, o, L, W, shape, sw) {
  const k = o.k ?? 0;
  const vc = o.vari && ctx.fill(o.vari);
  switch (o.variType) {
    case 'edge': {
      const inner = shape(L * 0.84, W * (o.edgeScale ?? 0.64), o);
      return `<path d="${inner}" transform="translate(0 ${f1(-L * 0.07)})" fill="${ctx.fill(o.color)}"/>`;
    }
    case 'streaks': {
      let s = '';
      for (let i = 0; i < 2; i++) {
        const sd = ctx.r(k * 7 + i, 'sd') < 0.5 ? -1 : 1;
        const x0 = sd * W * (0.06 + 0.12 * ctx.r(k * 7 + i, 'sx'));
        s += `<path d="M${f1(x0)} ${f1(-L * 0.12)}Q${f1(x0 + sd * W * 0.2)} ${f1(-L * 0.42)} ${f1(x0 * 0.6)} ${f1(-L * 0.74)}" `
          + `fill="none" stroke="${vc}" stroke-width="${f1(W * 0.07)}" stroke-linecap="round" stroke-opacity=".9"/>`;
      }
      return s;
    }
    case 'spots': {
      // Satin pothos: irregular silvery splotches of mixed sizes, stretched along
      // the side veins and kept inside the heart-shaped outline.
      let s = '';
      const n = 9 + Math.floor(ctx.r(k, 'pn') * 4);
      for (let i = 0; i < n; i++) {
        const id = k * 17 + i;
        const t = 0.1 + 0.7 * ctx.r(id, 'py');
        const rr = W * (0.03 + 0.05 * ctx.r(id, 'pr') ** 1.5);
        const inner = W * 0.06; // clear of the midrib
        const room = heartHalf(t) * W * 0.86 - rr * 1.1;
        if (room <= inner) continue;
        const sd = ctx.r(id, 'ps') < 0.5 ? -1 : 1;
        const cx = sd * (inner + (room - inner) * ctx.r(id, 'px'));
        const cy = -L * t;
        const tilt = sd * (0.7 + 0.3 * ctx.r(id, 'pa'));
        const [c, sn] = [Math.cos(tilt), Math.sin(tilt)];
        const pts = [];
        for (let j = 0; j < 6; j++) {
          const th = (j / 6) * Math.PI * 2;
          const rj = rr * (0.7 + 0.5 * ctx.r(id * 7 + j, 'pj'));
          const ex = Math.cos(th) * rj * 0.6, ey = Math.sin(th) * rj * 1.3;
          pts.push([cx + ex * c - ey * sn, cy + ex * sn + ey * c]);
        }
        s += `<path d="${smooth(pts, true)}" fill="${vc}"/>`;
      }
      return s;
    }
    case 'marble': {
      // Marble Queen pothos: cream streaked and flecked all through the green, along
      // the veins, kept inside the heart; some leaves far more cream than others.
      // `marble` scales how much (golden pothos carry less than a Marble Queen).
      const amount = (0.5 + ctx.r(k, 'mq')) * (o.marble ?? 1); // 0.5 .. 1.5
      const widths = [W * 0.05, W * 0.085];
      const streaks = ['', ''];
      let flecks = '';
      const n = Math.round(5 + 5 * amount);
      for (let i = 0; i < n; i++) {
        const id = k * 23 + i;
        const t0 = 0.1 + 0.7 * ctx.r(id, 'mt');
        const t1 = t0 + 0.06 + 0.1 * ctx.r(id, 'my');
        const sd = ctx.r(id, 'ms') < 0.5 ? -1 : 1;
        const w = i % 3 ? 0 : 1;
        const x0 = sd * W * (0.04 + 0.16 * ctx.r(id, 'm0')), y0 = -L * (t0 + 0.04 * ctx.r(id, 'm1'));
        const x1 = sd * Math.max(W * 0.08, heartHalf(t1) * W * (0.45 + 0.35 * ctx.r(id, 'mx')) - widths[w]);
        streaks[w] += `M${f1(x0)} ${f1(y0)}Q${f1((x0 + x1) / 2)} ${f1(y0 - L * 0.03)} ${f1(x1)} ${f1(-L * t1)}`;
      }
      for (let i = 0; i < Math.round(4 * amount); i++) {
        const id = k * 31 + i;
        const t = 0.15 + 0.65 * ctx.r(id, 'ft');
        const x = (ctx.r(id, 'fx') * 2 - 1) * heartHalf(t) * W * 0.7;
        flecks += `<ellipse cx="${f1(x)}" cy="${f1(-L * t)}" rx="${f1(W * 0.035)}" ry="${f1(W * 0.06)}" fill="${vc}" transform="rotate(${f1((x > 0 ? 40 : -40))} ${f1(x)} ${f1(-L * t)})"/>`;
      }
      // The creamiest leaves also carry a broad cream patch down one side.
      let patch = '';
      if (amount > 1.15) {
        const sd = ctx.r(k, 'mp') < 0.5 ? -1 : 1;
        patch = `<ellipse cx="${f1(sd * W * 0.2)}" cy="${f1(-L * 0.42)}" rx="${f1(W * 0.17)}" ry="${f1(L * 0.22)}" fill="${vc}" transform="rotate(${f1(sd * 18)} ${f1(sd * W * 0.2)} ${f1(-L * 0.42)})"/>`;
      }
      return patch + streaks.map((d, i) => (d ? `<path d="${d}" fill="none" stroke="${vc}" stroke-width="${f1(widths[i])}" stroke-linecap="round"/>` : '')).join('') + flecks;
    }
    case 'brasil': {
      // Philodendron 'Brasil': a lime stripe down the midrib, ragged and off-centre,
      // wide on some leaves and a thin streak on others, fading out through lighter
      // green and feathering along the side veins.
      const amount = 0.25 + 0.9 * ctx.r(k, 'ba'); // 0.25 .. 1.15
      const ts = [0.03, 0.14, 0.28, 0.42, 0.56, 0.7, 0.83, 0.94];
      const band = (grow) => {
        const right = [], left = [];
        ts.forEach((t, i) => {
          const id = k * 13 + i;
          const room = heartHalf(t) * W * 0.8;
          const taper = Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.6;
          const dx = (ctx.r(id, 'bx') - 0.5) * W * 0.08;
          const hw = (r) => Math.min(room, (W * 0.04 + W * 0.1 * amount * (0.55 + 0.9 * r)) * taper * grow + W * 0.015);
          right.push([dx + hw(ctx.r(id, 'br')), -L * t]);
          left.unshift([dx - hw(ctx.r(id, 'bl')), -L * t]);
        });
        return smooth([...right, ...left], true);
      };
      let feathers = '';
      for (const sd of [-1, 1]) {
        const n = Math.round(1 + 2.5 * amount);
        for (let i = 0; i < n; i++) {
          const id = k * 29 + i * 2 + (sd > 0 ? 1 : 0);
          const t0 = 0.12 + 0.62 * ctx.r(id, 'ft');
          const t1 = t0 + 0.07 + 0.08 * ctx.r(id, 'fy');
          const x0 = sd * W * (0.05 + 0.08 * amount);
          const x1 = sd * heartHalf(t1) * W * (0.42 + 0.3 * ctx.r(id, 'fx'));
          feathers += `M${f1(x0)} ${f1(-L * t0)}Q${f1((x0 + x1) / 2)} ${f1(-L * (t0 + 0.02))} ${f1(x1)} ${f1(-L * t1)}`;
        }
      }
      return `<path d="${band(1.4)}" fill="${ctx.fill(o.mid)}"/>`
        + `<path d="${feathers}" fill="none" stroke="${vc}" stroke-width="${f1(W * 0.045)}" stroke-linecap="round" stroke-opacity=".9"/>`
        + `<path d="${band(1)}" fill="${vc}"/>`;
    }
    case 'tricolor': {
      // Ficus 'Tineke': a cream margin, then a band of soft grey-green, then a dark
      // green middle, each a little off-centre so the edges look uneven.
      const jx = (ctx.r(k, 'tx') - 0.5) * W * 0.07;
      return `<path d="${shape(L * 0.86, W * 0.7, o)}" transform="translate(${f1(jx)} ${f1(-L * 0.07)})" fill="${ctx.fill(o.mid)}"/>`
        + `<path d="${shape(L * 0.76, W * (o.edgeScale ?? 0.5), o)}" transform="translate(${f1(-jx)} ${f1(-L * 0.11)})" fill="${ctx.fill(o.color)}"/>`;
    }
    case 'splash': {
      const r = ctx.r(k, 'splash');
      const sd = ctx.r(k, 'ss') < 0.5 ? -1 : 1;
      if (r < 0.4) {
        return `<path d="${shape(L * 0.86, W * 0.5, o)}" transform="translate(${f1(sd * W * 0.2)} ${f1(-L * 0.05)})" fill="${vc}"/>`;
      }
      if (r < 0.75) {
        return `<ellipse cx="${f1(sd * W * 0.2)}" cy="${f1(-L * 0.5)}" rx="${f1(W * 0.14)}" ry="${f1(L * 0.18)}" fill="${vc}"/>`
          + `<ellipse cx="${f1(-sd * W * 0.16)}" cy="${f1(-L * 0.28)}" rx="${f1(W * 0.08)}" ry="${f1(L * 0.08)}" fill="${vc}"/>`;
      }
      return '';
    }
    case 'veins': {
      return `<ellipse cx="0" cy="${f1(-L * 0.3)}" rx="${f1(W * 0.12)}" ry="${f1(L * 0.26)}" fill="${vc}" fill-opacity=".55"/>`
        + `<path d="M0 ${f1(-L * 0.04)}L${f1(W * 0.3)} ${f1(L * 0.13)}M0 ${f1(-L * 0.04)}L${f1(-W * 0.3)} ${f1(L * 0.13)}`
        + `M0 ${f1(-L * 0.3)}Q${f1(W * 0.2)} ${f1(-L * 0.34)} ${f1(W * 0.33)} ${f1(-L * 0.28)}`
        + `M0 ${f1(-L * 0.3)}Q${f1(-W * 0.2)} ${f1(-L * 0.34)} ${f1(-W * 0.33)} ${f1(-L * 0.28)}`
        + `M0 ${f1(-L * 0.52)}Q${f1(W * 0.14)} ${f1(-L * 0.56)} ${f1(W * 0.24)} ${f1(-L * 0.52)}`
        + `M0 ${f1(-L * 0.52)}Q${f1(-W * 0.14)} ${f1(-L * 0.56)} ${f1(-W * 0.24)} ${f1(-L * 0.52)}" `
        + `fill="none" stroke="${vc}" stroke-width="${f1(sw * 0.8)}" stroke-linecap="round"/>`;
    }
    case 'zebra': {
      // Tradescantia zebrina: a broad silver stripe either side of the midrib.
      let p = '';
      for (const sd of [-1, 1]) {
        const x = sd * W * 0.2;
        p += `M${f1(x * 0.7)} ${f1(-L * 0.16)}Q${f1(x * 1.2)} ${f1(-L * 0.45)} ${f1(x * 0.45)} ${f1(-L * 0.78)}`;
      }
      return `<path d="${p}" fill="none" stroke="${vc}" stroke-width="${f1(W * 0.12)}" stroke-linecap="round" stroke-opacity=".9"/>`;
    }
    case 'constellation':
      return constellation(ctx, o, L, W, vc);
    case 'ribs': {
      // Pale veins: a midrib and curving side veins (alocasia), joined by a loop
      // inside the margin when o.net is set (nerve plant).
      const arrow = o.shape === 'arrow' || o.shape === 'sagittate' || o.shape === 'regal';
      const half = o.shape === 'sagittate' ? (t) => 0.36 * Math.pow(1 - t, 0.85)
        : o.shape === 'regal' ? (t) => 0.5 * Math.pow(1 - t, 0.6)
        : arrow ? (t) => 0.5 * Math.pow(1 - t, 0.85) : (t) => 0.41 * Math.pow(Math.sin(Math.PI * t), 0.8);
      const pairs = o.veins ?? 4;
      let p = `M0 ${f1(-L * 0.02)}L0 ${f1(-L * 0.92)}`;
      const ends = [[], []];
      for (let i = 0; i < pairs; i++) {
        const t = 0.12 + (i / pairs) * 0.64, te = t + 0.12;
        for (const [j, sd] of [[0, -1], [1, 1]]) {
          const x = sd * W * 0.82 * half(te), y = -L * te;
          p += `M0 ${f1(-L * t)}Q${f1(x * 0.45)} ${f1(-L * (t + 0.02))} ${f1(x)} ${f1(y)}`;
          ends[j].push([x, y]);
        }
      }
      if (arrow) {
        // Veins running back into the two lobes at the base.
        for (const sd of [-1, 1]) p += `M0 ${f1(-L * 0.03)}Q${f1(sd * W * 0.2)} ${f1(L * 0.02)} ${f1(sd * W * 0.34)} ${f1(L * 0.13)}`;
      }
      if (o.net) for (const e of ends) p += smooth([[0, -L * 0.06], ...e, [0, -L * 0.93]]);
      // A pale rim just inside the edge (Alocasia 'Polly').
      const rim = o.rim
        ? `<path d="${shape(L * 0.9, W * 0.84, o)}" transform="translate(0 ${f1(-L * 0.035)})" fill="none" stroke="${vc}" stroke-width="${f1(sw * 0.55)}" stroke-linejoin="round"/>`
        : '';
      return `<path d="${p}" fill="none" stroke="${vc}" stroke-width="${f1(sw * (o.veinW ?? 0.8))}" stroke-linecap="round" stroke-linejoin="round"/>${rim}`;
    }
    case 'polly': {
      // Thick white veins from the midrib out to every scallop, and a white rim.
      let p = `M0 ${f1(L * 0.02)}L0 ${f1(-L * 0.94)}`;
      for (const [x, y] of pollyHalf().tips) {
        for (const sd of [-1, 1]) p += `M0 ${f1(-L * (-y - 0.1))}Q${f1(sd * x * W * 0.4)} ${f1(-L * (-y - 0.04))} ${f1(sd * x * W * 0.9)} ${f1(y * L)}`;
      }
      for (const sd of [-1, 1]) p += `M0 ${f1(-L * 0.02)}Q${f1(sd * W * 0.14)} ${f1(L * 0.1)} ${f1(sd * W * 0.24)} ${f1(L * 0.26)}`;
      return `<path d="${shape(L * 0.9, W * 0.86, o)}" transform="translate(0 ${f1(-L * 0.035)})" fill="none" stroke="${vc}" stroke-width="${f1(sw * 0.55)}" stroke-linejoin="round"/>`
        + `<path d="${p}" fill="none" stroke="${vc}" stroke-width="${f1(sw * 0.95)}" stroke-linecap="round"/>`;
    }
    case 'shield': {
      // Persian shield: dark green at the edge and along every vein, violet between the
      // veins brightening to a silvery lavender sheen down the middle.
      let p = `M0 ${f1(-L * 0.02)}L0 ${f1(-L * 0.9)}`;
      for (let i = 0; i < 6; i++) {
        const t = 0.14 + i * 0.12;
        const reach = W * 0.4 * Math.pow(Math.sin(Math.PI * (t + 0.08)), 0.85);
        for (const sd of [-1, 1]) p += `M0 ${f1(-L * t)}Q${f1(sd * reach * 0.5)} ${f1(-L * (t + 0.04))} ${f1(sd * reach)} ${f1(-L * (t + 0.11))}`;
      }
      return `<path d="${SHAPES.oval(L * 0.66, W * 0.48)}" transform="translate(0 ${f1(-L * 0.15)})" fill="${ctx.fill(o.purple)}"/>`
        + `<path d="${SHAPES.oval(L * 0.44, W * 0.22)}" transform="translate(0 ${f1(-L * 0.24)})" fill="${ctx.fill(o.silver)}" fill-opacity=".7"/>`
        + `<path d="${p}" fill="none" stroke="${vc}" stroke-width="${f1(sw * 0.5)}" stroke-linecap="round"/>`;
    }
    case 'fuzz': {
      // Purple passion: a green leaf under a coat of purple hairs. They show at the
      // margin and wash over the leaf where the light catches them (o.sheen, 0-1);
      // young leaves at the tips are purple all over.
      const sheen = o.sheen ?? 0.4;
      return `<path d="${shape(L * 0.96, W * 0.94, o)}" transform="translate(0 ${f1(-L * 0.02)})" fill="${vc}" fill-opacity="${f1(0.05 + 0.85 * sheen)}"/>`
        + `<path d="${shape(L * 0.88, W * 0.82, o)}" transform="translate(0 ${f1(-L * 0.05)})" fill="none" stroke="${vc}" stroke-opacity="${f1(0.35 + 0.5 * sheen)}" stroke-width="${f1(sw * 0.35)}" stroke-linejoin="round"/>`;
    }
    case 'char': {
      // Alocasia chienlii: matte near-black with a rough, scorched-looking surface of
      // ashy flecks and crinkles.
      let dots = '', crinkles = '';
      for (let i = 0; i < 26; i++) {
        const n = k * 41 + i;
        const t = 0.04 + 0.88 * ctx.r(n, 'ct');
        const x = (ctx.r(n, 'cx') * 2 - 1) * W * 0.3 * Math.pow(1 - t, 0.8);
        const y = -L * t;
        if (i % 3) {
          const r = W * (0.012 + 0.022 * ctx.r(n, 'cr'));
          dots += `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
        } else {
          const l = W * (0.06 + 0.06 * ctx.r(n, 'cl')), sd = ctx.r(n, 'cs') < 0.5 ? -1 : 1;
          crinkles += `M${f1(x)} ${f1(y)}q${f1(l * 0.5)} ${f1(sd * l * 0.3)} ${f1(l)} 0`;
        }
      }
      return `<path d="${dots}" fill="${vc}" fill-opacity=".55"/>`
        + `<path d="${crinkles}" fill="none" stroke="${vc}" stroke-opacity=".45" stroke-width="${f1(sw * 0.35)}" stroke-linecap="round"/>`;
    }
    case 'ripple': {
      // Peperomia caperata style: deep curved grooves between the veins.
      const rc = shade(ctx.fill(o.color), -0.14);
      let p = '';
      for (const [t0, w0] of [[0.22, 0.42], [0.42, 0.44], [0.62, 0.34], [0.8, 0.2]]) {
        for (const sd of [-1, 1]) {
          p += `M${f1(sd * W * 0.03)} ${f1(-L * (t0 - 0.06))}Q${f1(sd * W * w0 * 0.6)} ${f1(-L * (t0 + 0.02))} ${f1(sd * W * w0)} ${f1(-L * (t0 + 0.1))}`;
        }
      }
      return `<path d="${p}" fill="none" stroke="${rc}" stroke-width="${f1(sw * 0.9)}" stroke-linecap="round"/>`;
    }
    default:
      return '';
  }
}

/**
 * A broad leaf at (x, y) pointing along angle a.
 * o: { shape, L, W, color, vari, variType, rib, ribColor, gloss, curl, k, dry }
 */
export function leaf(ctx, x, y, a, o) {
  const d = o.dry != null ? o.dry : ctx.d;
  // No two leaves sit quite the same: each tilts and sizes a little differently
  // (the species' wobble, in radians; 0 for plants whose leaves are very orderly).
  const wob = o.k == null || !ctx.p ? 0 : ctx.p.wobble ?? 0.22;
  const vs = wob ? 1 + (ctx.r(o.k, 'wsz') - 0.5) * wob : 1;
  if (wob) a += (ctx.r(o.k, 'wob') - 0.5) * 2 * wob;
  // Leaves grow with the plant (ctx.grow), except chained segments that must meet.
  const grow = o.chain ? 1 : ctx.grow ?? 1;
  const L = o.L * vs * grow * (1 - 0.1 * d);
  const W = o.W * vs * grow * (1 - 0.3 * d * (o.curl ?? 1));
  const shape = SHAPES[o.shape] ?? SHAPES.oval;
  // A split flame leaf is mostly narrow leaflets: a lighter outline keeps them green.
  const sw = f1(clamp(L / 15, 1, 2.1) * (o.shape === 'flame' && o.slits ? 0.7 : 1));
  const paint = (hex) => (o.dry != null ? ctx.fillD(hex, o.dry) : ctx.fill(hex));
  const base = o.variType === 'edge' || o.variType === 'tricolor' ? o.vari : o.color;
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${deg(a)})">`;
  const outline = shape(L, W, o);
  s += `<path d="${outline}" fill="${paint(base)}" stroke="${ctx.line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  if (o.variType && o.dry == null) {
    s += variegate(ctx, o, L, W, shape, sw);
    // Marbling painted across a split leaf's narrow cuts: ink the cuts back over it.
    if (o.shape === 'pinnatum') s += `<path d="${outline}" fill="none" stroke="${ctx.line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  if (o.shape === 'holes' || (o.shape === 'monstera' && o.windows !== false)) {
    // Monstera windows: shaded ovals between the midrib and the margin, in more
    // rows the older the plant (o.holeRows).
    const hc = shade(paint(o.color), -0.3);
    const windows = o.shape === 'holes'
      ? [[0.3, 1, 0.2], [0.5, 1, 0.2], [0.69, 0.75, 0.2], [0.15, 0.7, 0.16]].slice(0, o.holeRows ?? 3)
      : [[0.36, 0.55, 0.12], [0.6, 0.5, 0.11], [0.79, 0.36, 0.08]].slice(0, o.holeRows ?? 2);
    for (const [ht, hs, hx0] of windows) {
      for (const hx of [-1, 1]) {
        s += `<ellipse cx="${f1(hx * W * hx0)}" cy="${f1(-L * ht)}" rx="${f1(W * 0.1 * hs)}" ry="${f1(L * 0.065 * hs)}" fill="${hc}" stroke="${ctx.line}" stroke-width=".8"/>`;
      }
    }
  }
  if (o.rib !== false) {
    const rc = o.ribColor ? paint(o.ribColor) : shade(paint(o.color), 0.12);
    s += `<path d="M0 ${f1(-L * 0.02)}Q${f1(W * 0.05)} ${f1(-L * 0.5)} 0 ${f1(-L * 0.86)}" fill="none" stroke="${rc}" stroke-width="${f1(sw * 0.65)}" stroke-linecap="round"/>`;
  }
  if (o.gloss && !ctx.ghost && o.dry == null) {
    s += `<path d="M${f1(-W * 0.2)} ${f1(-L * 0.34)}Q${f1(-W * 0.22)} ${f1(-L * 0.6)} ${f1(-W * 0.06)} ${f1(-L * 0.78)}" `
      + `fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${sw}" stroke-linecap="round"/>`;
  }
  return `${s}</g>`;
}

/* ------------------------------------------------------------------ */
/* Strap-like leaves that follow a walked stem                          */

export const PROFILES = {
  sword: (t) => (t < 0.72 ? 1 - 0.25 * t : ((1 - t) / 0.28) * 0.82),
  tongue: (t) => (0.85 + 0.25 * Math.sin(Math.PI * t * 0.9)) * Math.sqrt(Math.max(0, 1 - t ** 6)),
  spike: (t) => 1 - 0.18 * t,
  triangle: (t) => Math.max(0.03, (1 - t) ** 0.9),
  plump: (t) => Math.max(0.03, (1 - t) ** 0.55) * (0.9 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.4))),
  strap: (t) => Math.min(1, 0.55 + t * 2) * (1 - t) ** 0.7,
  taper: (t) => Math.max(0.05, (1 - t) ** 0.6),
  lance: (t) => Math.sin(Math.PI * (0.1 + 0.9 * t)) ** 0.7,
  paddle: (t) => Math.max(0.12, Math.min(1, t / 0.14) ** 0.6) * Math.min(1, (1 - t) / 0.14) ** 0.5,
  stalk: () => 1,
};

/**
 * o: { wf, color, tip, sw, edge, edgeScale, stripe, bands:{n,color,ring}, spots:{n,color,r},
 *      teeth:{n,color}, wrinkle, highlight, groove, rib, veins, tears, tips, id }
 */
export function strapLeaf(ctx, pts, o) {
  const { wf } = o;
  const tip = o.tip ?? 'point';
  const sw = o.sw ?? 1.6;
  const id = o.id ?? 0;
  const d = ctx.d;
  const line = ctx.line;
  const innerScale = o.edge ? o.edgeScale ?? 0.66 : 1;
  let s = '';

  // Leaves that scorch from the margin keep a brown rim as they dry.
  const scorch = o.scorch && !ctx.ghost ? clamp((d - 0.4) / 0.6) : 0;
  if (o.edge || scorch > 0) {
    const rim = o.edge ? ctx.fill(o.edge) : ctx.fillD('#a8743f', 1);
    const k = o.edge ? innerScale : 1 - 0.3 * scorch;
    s += `<path d="${ribbon(pts, wf, tip)}" fill="${rim}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="${ribbon(pts, (t) => wf(t) * k, tip)}" fill="${ctx.fill(o.color, o.dk ?? 1)}"/>`;
  } else {
    s += `<path d="${ribbon(pts, wf, tip)}" fill="${ctx.fill(o.color, o.dk ?? 1)}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  if (o.stripe) s += `<path d="${ribbon(pts, (t) => wf(t) * 0.3, tip)}" fill="${ctx.fill(o.stripe)}"/>`;

  if (o.highlight && !ctx.ghost) {
    const hp = [];
    for (let i = 0; i <= 8; i++) {
      const t = 0.06 + (i / 8) * 0.8;
      hp.push(side(at(pts, t), -wf(t) * 0.26));
    }
    s += `<path d="${smooth(hp)}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  if (o.groove || o.rib) {
    const gp = sub(pts, 0.02, o.rib ? 0.95 : 0.9, 8);
    const col = o.rib ? ctx.fill(o.rib) : shade(ctx.fill(o.color), -0.1);
    s += `<path d="${smooth(gp)}" fill="none" stroke="${col}" stroke-width="${o.rib ? 1.8 : 1}" stroke-linecap="round"/>`;
  }
  if (o.veins) {
    let vp = '';
    for (let i = 1; i <= o.veins; i++) {
      const t = i / (o.veins + 1);
      const q = at(pts, t);
      const w = (wf(t) / 2) * 0.92;
      const [dx, dy] = dirv(q.a);
      for (const sd of [-1, 1]) {
        const [ex, ey] = side(q, sd * w);
        vp += `M${f1(q.x)} ${f1(q.y)}L${f1(ex + dx * w * 0.35)} ${f1(ey + dy * w * 0.35)}`;
      }
    }
    s += `<path d="${vp}" fill="none" stroke="${shade(ctx.fill(o.color), -0.1)}" stroke-width=".8" stroke-opacity=".55"/>`;
  }
  if (o.bands) {
    const col = ctx.fill(o.bands.color);
    let bp = '';
    for (let i = 0; i < o.bands.n; i++) {
      const t = 0.08 + ((i + 0.5) * 0.8) / o.bands.n;
      const q = at(pts, t);
      const w = (wf(t) / 2) * innerScale * 0.9;
      const [dx, dy] = dirv(q.a);
      if (o.bands.ring) {
        const [lx, ly] = side(q, -w), [rx, ry] = side(q, w);
        bp += `M${f1(lx)} ${f1(ly)}Q${f1(q.x - dx * 2.4)} ${f1(q.y - dy * 2.4)} ${f1(rx)} ${f1(ry)}`;
      } else {
        const wob = (ctx.r(id * 31 + i, 'bw') - 0.5) * 2;
        const zig = [-1, -0.35, 0.35, 1].map((u, j) => {
          const [x, y] = side(q, u * w);
          const off = (j % 2 ? 1.8 : -1.2) + wob;
          return [x + dx * off, y + dy * off];
        });
        bp += smooth(zig).replace(/^M/, 'M');
      }
    }
    s += `<path d="${bp}" fill="none" stroke="${col}" stroke-width="${o.bands.w ?? 1.5}" stroke-linecap="round" stroke-opacity=".85"/>`;
  }
  if (o.dashes) {
    const col = ctx.fill(o.dashes.color);
    let dp = '';
    for (let i = 0; i < o.dashes.n; i++) {
      const t = 0.14 + (i * 0.72) / o.dashes.n;
      const q = at(pts, t);
      const w = (wf(t) / 2) * innerScale;
      const [dx, dy] = dirv(q.a);
      for (const [u0, u1] of [[-0.85, -0.2], [0.15, 0.8]]) {
        const j = (ctx.r(id * 17 + i, `dj${u0}`) - 0.5) * 2;
        const [x0, y0] = side(q, u0 * w), [x1, y1] = side(q, u1 * w);
        dp += `M${f1(x0 + dx * j)} ${f1(y0 + dy * j)}L${f1(x1 - dx * j)} ${f1(y1 - dy * j)}`;
      }
    }
    s += `<path d="${dp}" fill="none" stroke="${col}" stroke-width="${o.dashes.w ?? 1.8}" stroke-linecap="round"/>`;
  }
  if (o.spots) {
    const col = ctx.fill(o.spots.color);
    for (let i = 0; i < o.spots.n; i++) {
      const t = 0.08 + 0.84 * ctx.r(id * 97 + i, 'st');
      const q = at(pts, t);
      const [x, y] = side(q, (ctx.r(id * 97 + i, 'so') - 0.5) * 0.72 * wf(t) * innerScale);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${o.spots.r ?? 1.1}" fill="${col}"/>`;
    }
  }
  if (o.teeth) {
    const col = ctx.fill(o.teeth.color);
    let tp = '';
    for (let i = 1; i <= o.teeth.n; i++) {
      const t = (i / (o.teeth.n + 1)) * 0.9;
      const q = at(pts, t);
      const w = wf(t) / 2;
      const [dx, dy] = dirv(q.a);
      const ts = o.teeth.size ?? 3;
      for (const sd of [-1, 1]) {
        const [ex, ey] = side(q, sd * w * 0.96);
        const [tx, ty] = side(q, sd * (w + ts));
        tp += `M${f1(ex - dx * 1.6)} ${f1(ey - dy * 1.6)}L${f1(tx + dx * 1.4)} ${f1(ty + dy * 1.4)}L${f1(ex + dx * 1.6)} ${f1(ey + dy * 1.6)}Z`;
      }
    }
    s += `<path d="${tp}" fill="${col}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`;
  }
  if (o.tears && !ctx.ghost && d > 0.3) {
    let tp = '';
    const n = Math.round(1 + 4 * clamp((d - 0.3) / 0.6));
    for (let i = 0; i < n; i++) {
      const t = 0.25 + 0.6 * ctx.r(id * 13 + i, 'tr');
      const q = at(pts, t);
      const sd = i % 2 ? 1 : -1;
      const w = wf(t) / 2;
      const [ex, ey] = side(q, sd * w);
      const [ix, iy] = side(q, sd * w * 0.3);
      tp += `M${f1(ex)} ${f1(ey)}L${f1(ix)} ${f1(iy)}`;
    }
    s += `<path d="${tp}" fill="none" stroke="${line}" stroke-width="1.2" stroke-linecap="round"/>`;
  }
  // Natural splits along the veins (o.splits): older bird of paradise and banana
  // leaves tear from the edge in toward the midrib.
  if (o.splits && !ctx.ghost) {
    let sp = '';
    for (let i = 0; i < o.splits; i++) {
      const t = 0.18 + 0.66 * ctx.r(id * 17 + i, 'sp');
      const sd = ctx.r(id * 17 + i, 'ss') < 0.5 ? -1 : 1;
      const [ex, ey] = side(at(pts, Math.min(0.97, t + 0.05)), (sd * wf(t)) / 2);
      const [ix, iy] = side(at(pts, t), (sd * wf(t)) * 0.06);
      sp += `M${f1(ex)} ${f1(ey)}L${f1(ix)} ${f1(iy)}`;
    }
    s += `<path d="${sp}" fill="none" stroke="${line}" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  if (o.wrinkle && !ctx.ghost && d > 0.3) {
    let wp = '';
    for (const u of [-0.22, 0.18]) {
      const lp = [];
      for (let i = 0; i <= 6; i++) {
        const t = 0.12 + (i / 6) * 0.62;
        lp.push(side(at(pts, t), u * wf(t) * innerScale));
      }
      wp += smooth(lp);
    }
    s += `<path d="${wp}" fill="none" stroke="${shade(ctx.fill(o.color), -0.16)}" stroke-width="1" stroke-opacity="${f1(clamp((d - 0.3) / 0.4))}"/>`;
  }
  if (o.tips && !ctx.ghost && d > 0.25) {
    const t0 = 1 - 0.32 * clamp((d - 0.25) / 0.75);
    const sp = sub(pts, t0, 1, 6);
    s += `<path d="${ribbon(sp, (u) => wf(t0 + u * (1 - t0)), tip)}" fill="#a8743f" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  if (o.cap) {
    const e = pts[pts.length - 1];
    const [dx, dy] = dirv(e.a);
    const r = (wf(1) / 2) * 0.95;
    s += `<circle cx="${f1(e.x + dx * r * 0.6)}" cy="${f1(e.y + dy * r * 0.6)}" r="${f1(Math.max(1.4, r * 0.45))}" fill="${ctx.fill(o.cap)}"/>`;
  }
  return s;
}

/** A small strap lying on the ground (fallen dracaena or spider leaf). */
export function strap(ctx, x, y, a, len, W, color) {
  const pts = curve(x, y, a, a + 0.35, len, 6, 1);
  return `<path d="${ribbon(pts, (t) => W * PROFILES.strap(t))}" fill="${ctx.fillD(color, 1)}" stroke="${ctx.line}" stroke-width="1.3" stroke-linejoin="round"/>`;
}

/** A stem: outlined when thick enough, a single darker line when thin. */
export function stem(ctx, pts, color, w) {
  const d = smooth(pts);
  const c = ctx.fill(color, 0.6);
  if (w < 2) {
    return `<path d="${d}" fill="none" stroke="${shade(c, -0.12)}" stroke-width="${f1(w + 0.4)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<path d="${d}" fill="none" stroke="${ctx.line}" stroke-width="${f1(w + 2.2)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

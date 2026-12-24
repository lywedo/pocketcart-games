// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scenery that looks solid: piles of slices, drawn from four sides and painted by the scenes into their own frames.

import { drawSolid } from "../tools/stack-draw.mjs";
import { solid } from "../tools/stack-shapes.mjs";

// For art/stacks.mjs. Empty: what the scenes paint themselves needs no bank of its own.
export const backs = [];

const FRAMES = 4;
const QUARTER = 16;
const SWING = [-1, 0, 1, 0];

const pane = (wide, rows) => Array.from({ length: rows }, (_, y) => (
  Array.from({ length: wide }, (__, x) => (
    x === 0 || x === wide - 1 || y === 0 || y === rows - 1 || x === wide >> 1 || x === (wide >> 1) - 1 ? "k" : "p"
  )).join("")));

const lantern = ({ body, roof, rows, foot = 3, cap = 4 }) => {
  const high = foot + 2 + rows + cap + 2;
  return solid(roof, roof, high)
    .box(0, foot, 2, 2, "t")
    .box(foot, 2, body - 2, body - 2, "r")
    .front(foot + 2, pane(body, rows), body >> 1, { y: body / 2 })
    .around()
    .taper(foot + 2 + rows, cap, [roof, roof], [6, 6], "r")
    .box(high - 2, 2, 2, 2, "t");
};

const LANTERN_INKS = { p: [2, 3, 3], k: 1, r: [1, 2, 2], t: 3 };
const turning = (frame) => ({ turn: 2 + (frame * QUARTER) / FRAMES });

const VANE = [
  "......kk............",
  ".....kkkk.......kk..",
  "....kykkkk....kkkkk.",
  "...kkkkkkk...kkkkkkk",
  "......kkkkkkkkkkk.kk",
  "......kkkkkkkkkkk...",
  ".......kkkkkkkkk....",
  ".........kkkk.......",
  ".........kk.........",
  "..y......kk......yy.",
  ".yyyyyyyyyyyyyyyyyyy",
  "..y......kk......yy.",
];
const vane = solid(20, 20, 16).box(0, 4, 2, 2, "k").front(4, VANE, 2, { y: 1 });

const PANELS = 8;
const umbrella = solid(22, 22, 13)
  .box(0, 9, 2, 2, "t")
  .fill(6, 6, "a", {}, (x, y, up) => Math.hypot(x, y) <= 11 - up * 1.8 && Math.hypot(x, y) > 8 - up * 1.8)
  .fill(6, 6, "b", {}, (x, y, up) => {
    const far = Math.hypot(x, y);
    return far <= 11 - up * 1.8 && far > 8 - up * 1.8 && Math.floor(((Math.atan2(y, x) / Math.PI + 1) * PANELS) / 2) % 2 === 0;
  })
  .box(11, 2, 2, 2, "t");

const GONG_R = 9.5;
const gong = solid(20, 20, 20)
  .fill(0, 20, "g", {}, (x, y, up) => Math.abs(y) < 1.6 && Math.hypot(x, up - 9.5) <= GONG_R)
  .fill(0, 20, "d", {}, (x, y, up) => Math.abs(y) < 1.6 && Math.abs(Math.hypot(x, up - 9.5) - 6.4) < 0.8)
  .fill(0, 20, "b", {}, (x, y, up) => Math.abs(y) < 2.6 && Math.hypot(x, up - 9.5) < 3);

// Each plate sits a little off the one below, and the bend goes round: a pile about to fall that never does.
const PLATES = 6;
const plates = (frame) => {
  const pile = solid(20, 20, PLATES * 5);
  for (let n = 0; n < PLATES; n++) {
    const angle = ((frame + n / 5) / FRAMES) * Math.PI * 2;
    const at = { x: Math.cos(angle) * n * 0.4, y: Math.sin(angle) * n * 0.4 };
    pile.lathe(n * 5, [6, 6, 10], "k", at);
    pile.lathe(n * 5 + 3, [14, 14], "w", at);
    pile.ellipse(n * 5 + 4, 1, 9, 9, "b", at);
  }
  return pile;
};

const LOOK = { tilt: 0.4, rise: 1, light: "left", outline: 0, seams: true, shadows: false, hang: false };
const OBJECTS = {
  lantern: {
    solid: lantern({ body: 12, roof: 16, rows: 11, foot: 2 }), hang: true, inks: LANTERN_INKS, round: "", pose: turning,
  },
  // For the 15 lines over the rooftops' parapet, which hides its foot.
  broad: {
    solid: lantern({ body: 16, roof: 18, rows: 12, foot: 0, cap: 2 }), hang: true, inks: LANTERN_INKS, round: "",
    tilt: 0.2,
    pose: turning,
  },
  vane: { solid: vane, inks: { k: [2, 2, 3], y: [3, 3, 3] }, round: "", pose: (f) => ({ turn: 6 + SWING[f] * 5 }) },
  umbrella: { solid: umbrella, inks: { a: [1, 2, 2], b: [3, 3, 3], t: 3 }, round: "a", tilt: 0.5, pose: turning },
  gong: {
    solid: gong, hang: true, inks: { g: [1, 2, 3], d: [1, 1, 2], b: [2, 3, 3] }, round: "", tilt: 0.3,
    pose: (f) => ({ turn: SWING[f] * 7 + 3 }),
  },
  plates: { inks: { w: [2, 3, 3], b: 2, k: 0 }, round: "w", tilt: 0.3, pose: (f) => ({ solid: plates(f) }) },
};

const drawn = new Map();

// Null is where the scene behind shows; `left` and `top` count from the foot, or from the hook of what hangs.
export function view(name, f) {
  const k = `${name}${f % FRAMES}`;
  if (!drawn.has(k)) {
    const { solid: still, inks, round, pose, ...own } = OBJECTS[name];
    const { solid: posed = still, ...turn } = pose(f % FRAMES);
    const look = { ...LOOK, ...own, inks: new Map(Object.entries(inks).map(([ink, tones]) => [
      ink.charCodeAt(0), { tones: Array.isArray(tones) ? tones : [tones, tones, tones], round: round.includes(ink) },
    ])) };
    drawn.set(k, inked(drawSolid(posed, look, turn)));
  }
  return drawn.get(k);
}

// A black line all round, so that the object stands clear of any wall; holes inside it are black too.
function inked({ left, top, rows }) {
  const at = (x, y) => rows[y]?.[x] ?? 0;
  const [wide, high] = [rows[0].length + 2, rows.length + 2];
  const out = Array.from({ length: high }, (_, j) => {
    const row = rows[j - 1] ?? [];
    const [from, to] = [row.findIndex(Boolean), row.findLastIndex(Boolean)];
    return Array.from({ length: wide }, (__, i) => {
      const [x, y] = [i - 1, j - 1];
      if (at(x, y)) return at(x, y);
      const edge = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
      return edge || (from >= 0 && x > from && x < to) ? 0 : null;
    });
  });
  return { left: left - 1, top: top - 1, rows: out };
}

export function put(pic, name, x, y, f, { from = 0, to = 239 } = {}) {
  const { left, top, rows } = view(name, f);
  rows.forEach((row, j) => row.forEach((v, i) => {
    if (v !== null && y + top + j >= from && y + top + j <= to) pic.set(x + left + i, y + top + j, v);
  }));
}

export const NAMES = Object.keys(OBJECTS);
export const STEPS = FRAMES;

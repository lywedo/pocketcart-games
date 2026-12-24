// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title's lantern, a solid of revolution drawn from a little below in every step of half a turn. Its far side
// carries the same fist, so half a turn is one loop. Each 8 x 8 cell takes the sprite palette that suits it best.

import { NES_RGB, flipH, flipV, grid, key } from "./lib.mjs";

const [DARK, RED, LIT, GOLD, CREAM, BROWN, PALE] = [0x06, 0x16, 0x26, 0x27, 0x37, 0x07, 0x38];
export const LANTERN_PALS = [[DARK, RED, LIT], [RED, LIT, CREAM], [DARK, RED, CREAM], [BROWN, GOLD, PALE]];
const METAL = 3;

export const VIEWS = 24;
const GORES = 12;
const WIDE = 32;
const TALL = 26;
const TILT = 0.2;
const STEP = 0.2;
const REACH = 40;
/** The picture's edges from the lantern's middle. The first row of cells is the cap alone. */
export const BOX = { left: -32, top: -33, wide: 64, high: 96 };

// The fist as printed on the paper: # skin, s its shade, x a crease. A dot leaves the paper alone, _ keeps it plain.
const FIST = grid(`
  ........._####___####_........
  ........_######x######_.......
  .._####_x######x######x_.._...
  ._######x######x######x_###_..
  ._######x######x######x#####_.
  ._#####sx#####sx#####sx####s_.
  ._#####sx#####sx#####sx####s_.
  ._#####sx#####sx#####sx####s_.
  ._#####sx#####sx#####sx####s_.
  ._#####sx#####sx#####sx####s_.
  ._####ssx####ssx#####sx####s_.
  ._#sssxxxxxxxxxxxx###sx####s_.
  ._sxxx###########xx##sx####s_.
  ._xx###############xx#x###ss_.
  ._x#################xxxsssss_.
  ._x##################x#xxxxx_.
  ._#################s#x#####s_.
  ._################ssx######s_.
  ._######ssssssssssssx######s_.
  ._####ssxxxxxxxxxxxx#######s_.
  ._####sx##################ss_.
  .._###sx##################s_..
  .._s####################sss_..
  ..._s##################sss_...
  ...._ss###############sss_....
  ....._sss###########ssss_.....
  ......xxxxxxxxxxxxxxxxxx......
  ......_#############sss_......
  ......xxxxxxxxxxxxxxxxxx......
  ......_#############sss_......
  ......_ss#########sssss_......
`);
const FIST_WIDE = FIST[0].length;
const FIST_TOP = 16;

const TURN = 2 * Math.PI;
const girth = (z) => WIDE * (1 - Math.abs(z / TALL) ** 2.3) ** 0.5;
const around = (angle) => ((angle % TURN) + TURN) % TURN;
const seam = (angle, count) => Math.floor((around(angle) * count) / TURN);

const RINGS = [
  { name: "cap", from: 25, to: 32, radius: (z) => (z > 30 ? 8 : z > 27 ? 11 : 14) },
  { name: "body", from: -TALL + 1, to: TALL - 1, radius: girth },
  { name: "foot", from: -30, to: -23, radius: (z) => (z < -28 ? 12 : 10) },
  { name: "bead", from: -37, to: -30, radius: (z) => Math.sqrt(Math.max(0, 14 - (z + 33.5) ** 2)) },
  { name: "tassel", from: -62, to: -37, radius: (z) => 4.5 + (-37 - z) * 0.08 },
];

/** What a line of sight meets first; x and up count from the lantern's middle. */
export function hit(x, up, rings = RINGS) {
  const [c, s] = [Math.cos(TILT), Math.sin(TILT)];
  for (let far = -REACH; far <= REACH; far += STEP) {
    const y = up * s - far * c;
    const z = up * c + far * s;
    const r = Math.hypot(x, y);
    const ring = rings.find((one) => z >= one.from && z < one.to && r <= one.radius(z));
    if (ring) return { ring, x, z, r, angle: Math.atan2(x, y) };
  }
  return null;
}

function fistAt(angle, z) {
  const half = (around(angle + Math.PI / 2) % Math.PI) - Math.PI / 2;
  return FIST[Math.floor(FIST_TOP - z)]?.[Math.floor(half * WIDE + FIST_WIDE / 2)] ?? ".";
}

function paper({ x, z, angle }, turn, left) {
  const edge = Math.hypot(x / WIDE, z / TALL);
  const ink = fistAt(angle - turn, z);
  if (ink === "#") return Math.abs(x) > WIDE - 2 ? LIT : CREAM;
  if (ink === "s") return LIT;
  if (ink === "x" || ink === "_") return RED;
  if (left && seam(angle - turn, GORES) !== seam(left.angle - turn, GORES)) return edge > 0.55 ? DARK : RED;
  if (edge > 0.93) return DARK;
  const across = ((around(angle - turn) * GORES) / TURN) % 1;
  return edge < 0.8 && across > 0.28 && across < 0.62 ? LIT : RED;
}

const stud = (angle, turn) => (seam(angle - turn, GORES * 2) & 1 ? PALE : GOLD);

const PAINT = {
  body: paper,
  cap: ({ ring, x, z, angle }, turn) => {
    if (Math.abs(x) > ring.radius(z) - 1.5 || (z > 27 && z < 28)) return BROWN;
    return z > 28 && z < 30 ? GOLD : z >= 30 ? PALE : stud(angle, turn);
  },
  foot: ({ ring, x, z, r, angle }, turn) => {
    if (z < ring.from + STEP && r < 9) return r < 7 ? PALE : GOLD;
    return z < ring.from + 1 || Math.abs(x) > ring.radius(z) - 1.5 ? BROWN : stud(angle, turn);
  },
  bead: ({ x, z }) => (x < 0 && z > -33 ? PALE : z < -35 ? BROWN : GOLD),
  tassel: ({ z, angle }, turn) => (z > -40 ? PALE : [GOLD, PALE, GOLD, BROWN][seam(angle - turn, GORES * 4) & 3]),
};

/** One picture of NES colours a view, 0 where nothing is. */
export function lanternPictures() {
  const hits = Array.from({ length: BOX.high }, (_, j) =>
    Array.from({ length: BOX.wide }, (_, i) => hit(BOX.left + i + 0.5, -(BOX.top + j + 0.5))));
  return Array.from({ length: VIEWS }, (_, view) => {
    const turn = (view * Math.PI) / VIEWS;
    return hits.map((row) => row.map((at, i) => {
      if (!at) return 0;
      const left = row[i - 1]?.ring === at.ring ? row[i - 1] : null;
      return PAINT[at.ring.name](at, turn, left);
    }));
  });
}

const apart = (a, b) => NES_RGB[a].reduce((sum, v, i) => sum + (v - NES_RGB[b][i]) ** 2, 0);

function cell(picture, x0, y0) {
  const colours = Array.from({ length: 64 }, (_, i) => picture[y0 + (i >> 3)]?.[x0 + (i & 7)] ?? 0);
  if (!colours.some(Boolean)) return null;
  const metal = colours.filter((c) => LANTERN_PALS[METAL].includes(c)).length > 12;
  const tries = LANTERN_PALS.map((pal, n) => {
    let off = metal === (n === METAL) ? 0 : Infinity;
    const tile = Uint8Array.from(colours, (c) => {
      if (!c) return 0;
      const far = pal.map((p) => apart(p, c));
      const best = Math.min(...far);
      off += best;
      return far.indexOf(best) + 1;
    });
    return { tile, pal: n, off };
  });
  return tries.reduce((best, one) => (one.off < best.off ? one : best));
}

// Where the sprites go: the same places in every view, since only the paint turns.
function places(pictures) {
  const used = (x, y) => pictures.some((p) => p[y][x]);
  const spots = [];
  for (let y = 0; y < BOX.high; y += 8) {
    const columns = Array.from({ length: BOX.wide }, (_, x) => x)
      .filter((x) => Array.from({ length: 8 }, (_, i) => y + i).some((line) => used(x, line)));
    if (!columns.length) continue;
    const [from, to] = [columns[0], columns.at(-1) + 1];
    const count = Math.ceil((to - from) / 8);
    const start = Math.floor((from + to - count * 8) / 2);
    for (let i = 0; i < count; i++) spots.push({ x: start + i * 8, y });
  }
  return spots;
}

export function lanternSprites() {
  const pictures = lanternPictures();
  const spots = places(pictures);
  return { spots, views: pictures.map((picture) => spots.map(({ x, y }) => cell(picture, x, y))) };
}

/** A tile and its flips under one name. */
export function sameTile(tile) {
  const forms = [[tile, 0], [flipH(tile), 0x40], [flipV(tile), 0x80], [flipH(flipV(tile)), 0xc0]];
  return forms.map(([t, flip]) => ({ name: key(t), flip })).reduce((a, b) => (b.name < a.name ? b : a));
}

const EXTRAS = {
  CORD: `
    ...12...
    ...21...
    ...12...
    ...21...
    ...12...
    ...21...
    ...12...
    ...21...
  `,
  GLINT0: `
    ........
    ........
    ...3....
    ..333...
    ...3....
    ........
    ........
    ........
  `,
  GLINT1: `
    ...2....
    ...3....
    ...3....
    2333332.
    ...3....
    ...3....
    ...2....
    ........
  `,
};
const BANK = 64;
const FIXED = 3;

/** The tiles in 1 KB banks: three that stay, then those a few neighbouring views share in the fourth slot. */
export function titleSheet() {
  const { spots, views } = lanternSprites();
  const extras = Object.entries(EXTRAS).map(([name, text]) => (
    { name, tile: Uint8Array.from(grid(text).flatMap((row) => [...row.padEnd(8, ".")].map((ch) => Number(ch) || 0))) }));
  const users = new Map();
  views.forEach((cells, v) => cells.forEach((one) => one && users.set(sameTile(one.tile).name,
    (users.get(sameTile(one.tile).name) ?? new Set()).add(v))));
  const often = [...users].sort((a, b) => b[1].size - a[1].size || (a[0] < b[0] ? -1 : 1)).map(([name]) => name);
  const always = often.slice(0, FIXED * BANK - extras.length);
  const moving = [];
  const bankOf = views.map((cells) => {
    const own = new Set(cells.filter(Boolean).map((one) => sameTile(one.tile).name).filter((name) => !always.includes(name)));
    const both = new Set([...(moving.at(-1) ?? []), ...own]);
    if (moving.length && both.size <= BANK) moving[moving.length - 1] = both;
    else moving.push(own);
    return moving.length - 1;
  });
  const banks = [...moving.map((set) => [...set])];
  const fixed = [...always.map((name) => Uint8Array.from(name)), ...extras.map(({ tile }) => tile)];
  const place = (one, v) => {
    if (!one) return { tile: always.length, attr: 0, hide: true };
    const { name, flip } = sameTile(one.tile);
    const at = always.indexOf(name);
    return { tile: at >= 0 ? at : FIXED * BANK + banks[bankOf[v]].indexOf(name), attr: flip | one.pal };
  };
  const rows = [...new Set(spots.map(({ y }) => y))].map((y) => {
    const own = spots.filter((spot) => spot.y === y);
    return { y: BOX.top + y, x: BOX.left + own[0].x, count: own.length };
  });
  return {
    rows,
    tiles: [...Array.from({ length: FIXED }, (_, i) => fixed.slice(i * BANK, (i + 1) * BANK)),
      ...banks.map((names) => names.map((name) => Uint8Array.from(name)))],
    extras: Object.fromEntries(extras.map(({ name }, i) => [name, always.length + i])),
    views: views.map((cells, v) => ({ bank: FIXED + bankOf[v], cells: cells.map((one) => place(one, v)) })),
  };
}

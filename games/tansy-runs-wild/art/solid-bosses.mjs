// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The bosses' own parts as live solids. # ink, o main colour, w light; k and e are ink and light on the rounded kite.

import { solid } from "../tools/stack-shapes.mjs";
import { baronParts } from "./boss-baron.mjs";
import { parts } from "./bosses.mjs";
import { lines } from "./rows.mjs";
import { ball, block, both, embossed, limb, moved, placed, ring, shaped } from "./solid-parts.mjs";

const RED = [0x0f, 0x16, 0x30];
const BLUE = [0x0f, 0x12, 0x30];
const STRAW = [0x0f, 0x27, 0x30];
const GREEN = [0x0f, 0x1a, 0x3a];
const COAT = [0x0f, 0x28, 0x26];
const DRAWN = { inks: { "#": 1, o: 2, w: 3 }, outline: 1, light: "front", tilt: 0.24, tumbles: true };

const TAU = Math.PI * 2;
const steps = (count, draw) => Array.from({ length: count }, (_, i) => draw(i, (i * TAU) / count));
const pair = (draw) => [-1, 1].flatMap(draw);
const oval = (far, half) => Math.sqrt(Math.max(0, 1 - (far / half) ** 2));
const boxy = (far, half) => Math.max(0, 1 - (far / half) ** 4) ** 0.25;
const around = (half) => [[-Math.max(1, half), Math.max(1, half)]];

/* ---- The seat on the cart ---- seen from the side */

const TOP_ROWS = 13;
const FOOT_ROWS = 4;
const BACK_TO = 6;
function seat(art, broken = false) {
  const rows = lines(art);
  const first = rows.findIndex((row) => row.includes("#"));
  return embossed(solid(14, 20, 34), art, (column, row) => {
    if (row >= rows.length - FOOT_ROWS) return around(5);
    if (broken) return around(4);
    if (row < first + TOP_ROWS) return around(column < BACK_TO && row < first + 9 ? 4.6 : 5.4);
    return around(3.6 * oval(column - 7.5, 4.6));
  });
}
const { up, down, rattle, buck, broken } = parts.flatfoot_seat.poses;
export const seatModel = {
  name: "seat", ...DRAWN, colours: RED,
  poses: [seat(up), seat(down), ...rattle.map((art) => seat(art)), ...buck.map((art) => seat(art)), seat(broken, true)],
};

/* ---- Pieces that fly when a machine breaks ---- each turns about its middle */

const PIECE = [18, 18, 18];
/** A drawing of 16 by 16 that looks at you, as thick as `half` says for a place so far from its middle. */
const piece = (name, art, colours, half) => ({
  name, ...DRAWN, colours, pivot: 8,
  solid: embossed(solid(...PIECE), art, (column, row, ink) => around(half(Math.hypot(column - 7.5, row - 7.5), ink)), { front: true }),
});
const [stone] = parts.flatfoot_chunk.poses.fly;
const { wheel, canopy } = baronParts.baron_scrap.poses;
export const chunkModel = piece("chunk", stone, BLUE, (far) => 5.4 * oval(far, 9));
export const wheelPiece = piece("wheel-piece", wheel.layers[0].art[0], STRAW, (far) => (far < 2.6 ? 3 : far > 5.4 ? 2 : 1));
export const canopyPiece = piece("canopy-piece", canopy.layers[0].art[0], RED, () => 1);

const CROWN = [
  [ring(4.4, 6.2, 4), "o"],
  [moved(ring(4.2, 6.4, 1), [0, 0, 0.6]), "w"],
  ...steps(6, (_, a) => [limb([Math.cos(a) * 5.3, Math.sin(a) * 5.3, 3], [Math.cos(a) * 5.8, Math.sin(a) * 5.8, 7], 1.7, 0.7), "o"]),
  ...steps(6, (_, a) => [moved(ball(1), [Math.cos(a) * 6, Math.sin(a) * 6, 7.8]), "w"]),
];
export const crownPiece = { name: "crown-piece", ...DRAWN, colours: STRAW, pivot: 8, solid: shaped(PIECE, placed(CROWN, [0, 0, 4])) };

/* ---- The knives before the carriage ---- */

const HUB = 2.4;
export const bladesModel = piece("blades", baronParts.baron_blades.poses.mow_1, RED, (far, ink) => (far < HUB ? 3 : ink === "o" ? 2 : 1));

/* ---- The Bellows Kite ---- posts of white and ink lie where solids.s changes the palette for legs and wings */

const KITE_LOOK = { ...DRAWN, inks: { o: [1, 2, 2], w: [2, 3, 3], e: 3, k: 1 }, round: "ow" };
const KITE_ROOM = [36, 20, 46];
const FLOOR = 18;
const HALF = 10;

const bellowsLeg = (long, bend, z, x = 0, y = 0) => {
  const rings = 5;
  return [
    ...Array.from({ length: rings }, (_, i) => {
      const t = i / (rings - 1);
      return [moved(ball(i % 2 ? 1.6 : 2.2, i % 2 ? 1.6 : 2.2, Math.max(1.2, long / rings / 1.5)), [x + Math.sin(t * 3) * bend, y + Math.sin(t * 3) * bend * 0.4, z - t * long]), i % 2 ? "e" : "o"];
    }),
    [moved(ball(2, 3, 1.5), [x + Math.sin(3) * bend, y + 1, z - long - 1.6]), "o"],
  ];
};
export const legPiece = { name: "leg-piece", ...KITE_LOOK, colours: STRAW, pivot: 8, solid: shaped(PIECE, bellowsLeg(9, 1.4, 13)) };

function kiteFace({ high = 20, mouth = "teeth", eye = "open", squash = 0 }) {
  const top = FLOOR + high;
  const front = 4;
  const eyes = pair((side) => {
    const x = side * 4.4;
    const z = top - 9 + squash;
    if (eye === "shut") return [[moved(block(5, 2, 1.2), [x, front, z]), "k"], [moved(block(5, 2, 1), [x, front, z + 2]), "k"]];
    if (eye === "crossed") {
      return [[moved(ball(3.4, 2, 3.6), [x, front - 0.6, z]), "e"], [limb([x - 2, front + 1, z - 2], [x + 2, front + 1, z + 2], 0.8), "k"], [limb([x + 2, front + 1, z - 2], [x - 2, front + 1, z + 2], 0.8), "k"]];
    }
    const lid = eye === "half" ? 1.6 : 0;
    return [
      [moved(both(ball(3.6, 2, 3.8), (_x, _y, up1) => up1 < 2.6 - lid), [x, front - 0.4, z]), "e"],
      [moved(ball(1.4, 1.6, 1.9), [x - side * 0.8, front + 1.2, z - 0.8]), "k"],
      [limb([x - side * 3.2, front + 0.6, z + 2 - lid], [x + side * 3, front + 0.6, z + 4.4 - lid], 1), "k"],
    ];
  });
  const mouths = {
    teeth: [[moved(block(12, 2, 3), [0, front, FLOOR + 3.6]), "e"], ...[-3, 0, 3].map((x) => [moved(block(0.9, 3, 3), [x - 0.4, front, FLOOR + 3.6]), "k"]), [moved(block(12, 3, 0.9), [0, front, FLOOR + 5.6]), "k"]],
    blow: [[moved(ball(5.8, 2.4, 4), [0, front, FLOOR + 4]), "e"], [moved(ball(4.6, 3.2, 3), [0, front, FLOOR + 4]), "k"]],
    shut: [[moved(block(9, 2, 1.2), [0, front, FLOOR + 3.6]), "k"]],
  };
  return [
    [moved(block(2 * HALF, 8, high), [0, 0, FLOOR + high / 2]), "o"],
    ...pair((side) => [[moved(block(1.8, 8.6, high), [side * (HALF - 0.9), 0, FLOOR + high / 2]), "e"]]),
    [moved(block(2 * HALF - 4, 8.6, 1), [0, 0, top - 3.5]), "e"],
    ...[-6, -2, 2, 6].map((x) => [moved(ball(1.9, 4.8, 2), [x, 0, top - 0.4]), "o"]),
    ...pair((side) => [[limb([side * 9, 0, top - 3], [side * 9, 0, top + 2], 1.2), "e"]]),
    ...mouths[mouth],
    ...eyes,
    [moved(block(2 * HALF, 9, 1.6), [0, 0, FLOOR + 0.6]), "e"],
  ];
}
const wing = (side, lift, torn) => {
  const cut = torn ? 0.6 : 1;
  const z = FLOOR + 11;
  const outer = (x) => x * side > -0.6;
  return [
    [moved(both(ball(5.4 * cut, 3.4, 7.4), outer), [side * HALF, 0, z + lift]), "o"],
    [moved(both(ball(3.8 * cut, 4, 4.4), outer), [side * HALF, 0, z + lift + 1]), "e"],
    ...(torn ? [[limb([side * (HALF + 2), 0, z + 5], [side * (HALF + 4.6), 0, z + 8], 0.8), "e"], [limb([side * (HALF + 2), 0, z - 3], [side * (HALF + 4), 0, z - 6], 0.8), "o"]] : []),
  ];
};
const LEGS = [[-7.4, 1.6], [-2.6, -1.6], [2.6, 1.6], [7.4, -1.6]];
const legsOf = (long) => LEGS.flatMap(([x, y], i) => bellowsLeg(long(i), x * 0.2, FLOOR - 2.4, x, y));
const kiteBoss = ({ long, lift = [0, 0], torn = false, ...face }) => shaped(KITE_ROOM, [
  ...wing(-1, lift[0], false), ...wing(1, lift[1], torn), ...legsOf(long), ...kiteFace(face),
]);
const wave = (turn, i) => Math.sin(turn + i * 1.6);
const kitePoses = (torn) => [
  ...steps(4, (_, turn) => kiteBoss({ long: (i) => 11 + wave(turn, i) * 2, lift: [Math.sin(turn), -Math.sin(turn)], torn })),
  ...steps(4, (i) => kiteBoss({ long: () => 12 + (i & 1) * 0.8, lift: [i * 0.4, i * 0.4], mouth: "shut", eye: "half", torn })),
  ...steps(4, (i) => kiteBoss({ long: (n) => 6.4 + ((n + i) & 1), lift: [-1, -1], mouth: "blow", torn })),
  ...steps(4, (i, turn) => kiteBoss({ long: (n) => 7 + wave(turn, n) * 1.4, lift: [-3, -3], mouth: "shut", eye: "half", high: 14 + (i & 1), torn })),
  ...steps(2, (i) => kiteBoss({ long: () => 11 + i, lift: [2, 2], eye: "shut", torn })),
];
export const kiteBossModel = {
  name: "kite-boss", ...KITE_LOOK, colours: RED, pivot: 28,
  poses: [
    ...kitePoses(false), ...kitePoses(true),
    ...steps(2, (i) => kiteBoss({ long: (n) => 9 + ((n + i) & 1) * 2, lift: [3, -3], eye: "crossed", torn: true })),
  ],
};

/* ---- Baron Baize ---- his drawings put together; in Tansy's palette F his face, M the mallet, R red things */

const PALETTES = [{ s: "F" }, { "#": "#", o: "R", w: "w" }, { "#": "#", o: "o", w: "w" }, { "#": "#", o: "M", w: "w" }];
const BARON_WIDE = 40;
const BARON_ROOM = [16, BARON_WIDE + 2, 52];
const HEAD = 16;
const [FACE_AT, FACE_TO] = [5, 9];
const LEGS_HIGH = 11;
const BRASS = 3;
const layered = ({ layers }, phase) => layers.map(({ art, x, y, palette }) => ({ rows: lines([art].flat()[phase % [art].flat().length]), x: x + BARON_WIDE / 2, y, palette }));

/** One drawing out of the layers, and for every pixel the palette that it had. The nearest layer comes first. */
function together(pose, phase) {
  const layers = layered(pose, phase);
  const high = -Math.min(...layers.map(({ y }) => y));
  const art = Array.from({ length: high }, () => new Array(BARON_WIDE).fill("."));
  const from = art.map((row) => row.map(() => 0));
  for (const { rows, x, y, palette } of layers.toReversed()) {
    rows.forEach((row, line) => [...row].forEach((ch, column) => {
      if (ch === ".") return;
      art[high + y + line][x + column] = PALETTES[palette][ch];
      from[high + y + line][x + column] = palette;
    }));
  }
  const pole = (row, x) => row[x] === "#" && !`${row[x - 1] ?? "."}${row[x + 1] ?? "."}`.replaceAll(".", "");
  const drawn = art.map((row, y) => row.map((ch, x) => (pole(row, x) && [1, 2, 3].every((i) => art[y + i] && pole(art[y + i], x)) ? "w" : ch)).join(""));
  return { art: drawn.join("\n"), from, head: high + layers.find(({ palette }) => palette === 0).y - FACE_AT };
}

const runsOf = (row) => [...row.matchAll(/[^.]+/g)].map(({ index, 0: { length } }) => ({ index, length, middle: index + (length - 1) / 2 }));
const widest = (runs) => runs.reduce((most, run) => (run.length > most.length ? run : most));

/** From the side: a round hat and head, a chest between two arms, and two legs where the drawing parts them. */
function baronSide(pose, phase, { legs = LEGS_HIGH } = {}) {
  const { art, from, head } = together(pose, phase);
  const rows = lines(art);
  const made = embossed(solid(...BARON_ROOM), art, (column, row, ink) => {
    if (from[row][column] === BRASS) return around(ink === "M" ? 2.6 : 1);
    const runs = runsOf(rows[row]);
    const run = runs.find(({ index, length }) => column >= index && column < index + length);
    const main = widest(runs);
    const line = row - head;
    if (line < 0) return around(1);
    const wide = (half, shape = oval) => around(half * shape(column - run.middle, run.length / 2 + 0.6));
    if (line < 2) return wide(4.4);
    if (line < FACE_AT) return wide(6.6);
    if (line < FACE_TO) {
      const half = Math.max(2, 4.6 * boxy(column - run.middle, run.length / 2 + 0.6));
      return ink === "#" ? [[-half, 1 - half], [1 - half, half - 1, "F"], [half - 1, half]] : around(half);
    }
    if (line < HEAD - 3) return wide(5.4, boxy);
    if (row < rows.length - legs) return run === main ? around(Math.max(2, 4.8 * boxy(column - run.middle, run.length / 2 + 0.6))) : around(1.4);
    if (runs.length < 2) return around(4);
    return runs.indexOf(run) >= runs.length / 2 ? [[1, 4]] : [[-4, -1]];
  });
  const [wide, deep] = BARON_ROOM;
  for (const z of [1, 2].map((i) => rows.length - 1 - head - FACE_AT - i)) {
    for (const x of [-2, 1]) {
      let y = deep - 1;
      while (y && !made.get(x + wide / 2, y, z)) y--;
      if (y) made.set(x + wide / 2, y, z, "#".charCodeAt(0));
    }
  }
  return made;
}

/** From the front, with his arms and legs flung out. */
function baronFront(pose, phase) {
  const { art, from } = together(pose, phase);
  const rows = lines(art);
  return embossed(solid(28, 20, 52), art, (column, row) => {
    const run = runsOf(rows[row]).find(({ index, length }) => column >= index && column < index + length);
    const half = Math.max(1, (row < FACE_AT ? 6 : 4) * boxy(column - run.middle, Math.max(3, run.length / 2 + 0.6)));
    return from[row][column] === 0 ? [[-half, half - 1, "#"], [half - 1, half]] : around(half);
  }, { front: true });
}

const SEATED = { legs: 8 };
const FLOPPED = { legs: 0 };
const { sit, raise, throw: throws, sit_hit: sitHit, shake, stand, walk_1: walk1, walk_2: walk2, guard, knock, winded, falling, dazed, hit, beaten } = baronParts.baron.poses;
const twice = (pose, how) => [0, 1].map((phase) => baronSide(pose, phase, how));
export const baronModel = {
  name: "baron", ...DRAWN, colours: GREEN, colours2: COAT, pivot: 20, shadows: false,
  inks: { ...DRAWN.inks, F: 3, M: 2, R: 3 }, second: "FMR",
  poses: [
    ...twice(sit, SEATED), ...twice(raise, SEATED), ...twice(throws, SEATED), ...twice(sitHit, SEATED), ...twice(shake),
    ...[stand, walk1, walk2, hit, knock].map((pose) => baronSide(pose, 0)),
    ...twice(guard), ...twice(winded), ...twice(dazed, FLOPPED), ...twice(beaten, FLOPPED),
    baronFront(falling, 0),
  ],
};

export const bossModels = [
  seatModel, chunkModel, kiteBossModel, legPiece, baronModel, bladesModel, wheelPiece, canopyPiece, crownPiece,
];

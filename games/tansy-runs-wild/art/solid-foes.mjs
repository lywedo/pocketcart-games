// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Trim Crew as live solids. o the palette's main colour, w its light one, e the same without shade, k ink.
// The poses are those of art/foes.mjs, each as often as pic_step in solids.s has steps for it.

import { solid } from "../tools/stack-shapes.mjs";
import { foes, rolly } from "./foes.mjs";
import { lines, upsideDown, withRows } from "./rows.mjs";
import { ball, block, both, cone, embossed, limb, moved, placed, ring, shaped, sign, turned, without } from "./solid-parts.mjs";

const RED = [0x0f, 0x16, 0x30];
const BLUE = [0x0f, 0x12, 0x30];
const STRAW = [0x0f, 0x27, 0x30];
const GREEN = [0x0f, 0x1a, 0x3a];
const INKS = { o: [1, 2, 2], w: [2, 3, 3], e: 3, k: 1 };
const LOOK = { inks: INKS, round: "ow", outline: 1, light: "front", tilt: 0.28, tumbles: true };
/** For a solid that grew out of a drawing, which has its light and shade already. */
const DRAWN = { inks: { o: 2, w: 3, "#": 1 }, outline: 1, light: "front", tilt: 0.28, tumbles: true };

const TAU = Math.PI * 2;
const steps = (count, draw) => Array.from({ length: count }, (_, i) => draw(i, (i * TAU) / count));
const above = (level) => (x, y, z) => z >= level;
/** A bar or ring that lies along z turned to point the way she looks. */
const AHEAD = { tip: -64 };
/** Half the depth of a round thing `half` wide, `far` from its middle. */
const oval = (far, half) => Math.sqrt(Math.max(0, 1 - (far / half) ** 2));
const drawn = (kind, pose, i = 0) => [foes[kind].poses[pose]].flat()[i];
function flipped(from) {
  const made = solid(from.wide, from.deep, from.high);
  const [layer, top] = [from.wide * from.deep, from.cells.findLastIndex((cell) => cell)];
  const last = Math.floor(top / layer);
  for (let z = 0; z <= last; z++) made.cells.set(from.cells.subarray(z * layer, (z + 1) * layer), (last - z) * layer);
  return made;
}
const eyes = (apart, [y, z], [wide, high], ink = "k") => [-1, 1].map((side) => [moved(block(wide, 2, high), [side * apart, y, z]), ink]);

/* ---- Snips ---- */

function loop(side, wide) {
  const handle = moved(without(ball(4.3, 1.3, 5.5), ball(2.9, 5, 4)), [side * (wide + 0.4), 0, 25]);
  return [
    [handle, "r"],
    [both(handle, above(28.4)), "e"],
    [limb([side * (wide - 1.4), 0, 21], [0, 0, 18], 1.7), "r"],
  ];
}
const blade = (side, foot, lift) => [
  [limb([-side * 0.8, side * 0.8, 17], [side * foot, side * 0.8, 2 + lift], 2, 1.2), "w"],
  [limb([side * foot, side * 0.8, 2 + lift], [side * (foot + 0.6), side * 0.8, 0.8 + lift], 1.1, 0.7), "k"],
];
const JAW = [
  [moved(ball(5.4, 3.8, 3.9), [0, 0, 16.6]), "w"],
  ...eyes(2.2, [3.4, 17.4], [1.8, 2.8]),
];
const snips = (open, handles, extra = []) => shaped([22, 14, 32], [
  ...blade(-1, open, 0), ...blade(1, open, 0),
  ...loop(-1, handles), ...loop(1, handles),
  ...JAW, ...extra,
]);
const TEETH = [[moved(block(6, 2, 1.6), [0, 3.4, 14.4]), "k"]];
const snipsBroken = steps(4, (i) => shaped([22, 14, 32], [
  ...loop(-1, 3.5), ...loop(1, 3.5), ...JAW,
  ...eyes(2.2, [3.6, 17.4], [3, 1.2]),
  [limb([-5.4, 0, 4 - i], [-0.8, 0, 9 - i], 1.7, 1.3), "w"],
  [limb([5.4, 0, 5 - i], [1.4, 0, 10 - i], 1.7, 1.3), "w"],
]));
export const snipsModel = {
  name: "snips", ...LOOK, colours: RED, inks: { ...INKS, r: 2 },
  poses: [
    ...[5.4, 3.4, 1.4, 3.4].map((open) => snips(open, 3.5)),
    ...[5.4, 1, 5.4, 1].map((open) => snips(open, 3.5, TEETH)),
    ...snipsBroken,
  ],
};

/* ---- Nibs ---- */

const SEGMENTS = 5;
function chain(place, face) {
  return shaped([14, 26, 26], [
    ...Array.from({ length: SEGMENTS }, (_, i) => {
      const [y, z] = place(i);
      return [moved(ball(3.6 - Math.abs(i - 2) * 0.25), [0, y, z]), i % 2 ? "o" : "w"];
    }),
    ...face,
  ]);
}
const nibsFace = ([y, z], shut = false) => [
  [moved(ball(3.7), [0, y, z]), "w"],
  ...eyes(1.7, [y + 3, z + 0.8], shut ? [2, 1] : [1.6, 2.2]),
  [limb([-1.6, y, z + 2], [-2.6, y + 1, z + 6], 0.8), "k"],
  [limb([1.6, y, z + 2], [2.6, y + 1, z + 6], 0.8), "k"],
];
const HEAD_AT = 6.6;
const lies = (i) => i * 3.4 - 8.6;
const hump = (i, turn) => 3.6 + Math.max(0, Math.sin(turn - i * 1.7)) * 2.6;
const crawls = steps(4, (_, turn) => chain((i) => [lies(i), hump(i, turn)], nibsFace([HEAD_AT, 4 + Math.sin(turn) * 0.8])));
const climbs = steps(4, (_, turn) => chain((i) => [6.6 - (hump(i, turn) - 3.6), i * 4 + 3], [
  [moved(ball(3.7), [0, 6, 21]), "w"],
  ...eyes(1.8, [3.4, 22], [1.6, 2.2]),
  ...eyes(1.8, [8.6, 22], [1.6, 2.2]),
]));
const eats = steps(4, (i) => chain((n) => [lies(n), 3.6 + (n === 1 || n === 3 ? 1.6 : 0)], [
  ...nibsFace([HEAD_AT, 4 + (i & 1)]),
  [moved(block(3, 2, 1 + (i & 1)), [0, HEAD_AT + 3.2, 2.6]), "k"],
]));
const sleeps = steps(4, (i) => shaped([20, 20, 14], [
  [moved(ring(0, 6.8, 5), [0, 0, 0]), "o"],
  [moved(ring(3.4, 5, 6.2), [0, 0, 0]), "w"],
  [moved(ball(3.7, 3.7, 3.4 + (i === 1 || i === 2 ? 0.7 : 0)), [0, 4, 5]), "w"],
  ...eyes(1.7, [7.2, 5.4], [2, 1]),
]));
const nibsFlat = steps(4, (i) => chain((n) => [lies(n), 3 + ((n + i) & 1) * 2], nibsFace([HEAD_AT, 3.6], true)));
export const nibsModel = { name: "nibs", ...LOOK, colours: BLUE, poses: [...crawls, ...climbs, ...eats, ...sleeps, ...nibsFlat] };

/* ---- Rolly ---- a worn flower of five petals, so eight steps are one petal's turn */

const ROLLY_STEPS = 8;
const PETALS = 5;
const STONE = 11;
/** One slice less than the drawing: aslant it is wider, and wider than three sprites it must not be. */
const ROLLY_FAR = 10.4;
/** x is the axle: a wheel seen from its side runs the way it looks. */
const wheel = (inner, outer, wide, up) => moved(ring(inner, outer, wide), [-wide / 2, 0, up], { roll: 64 });

/** The two faces are the drawing. The rim between them is iron, the guard and the hub stand out. */
function stone(turn, broken = 0) {
  const faces = (wide, ink, under = "#") => [[-wide, 1 - wide, ink], [1 - wide, wide - 1, under], [wide - 1, wide, ink]];
  const made = solid(14, 34, 26);
  const cut = (side) => (column, row, ink) => {
    const [y, up] = [column - 11.5, 11.5 - row];
    if (side && y * side < 1.4 + (row & 2)) return null;
    const [far, angle] = [Math.hypot(y, up), Math.atan2(-up, y)];
    if (far > ROLLY_FAR - broken) return null;
    const guard = far > 6 && angle > -1.2 && angle < 1.25;
    if (guard) return faces(4, ink, far > 9.2 && Math.abs(up) < 8 ? "o" : "#");
    if (row > 8 && row < 14 && column > 8 && column < 19) return faces(5, ink);
    return faces(far > 7.9 ? 3 : 4, ink);
  };
  if (!broken) return embossed(made, rolly(turn, false), cut(0), { lift: -1 });
  embossed(made, rolly(turn, false), cut(-1), { middle: 12 + broken, lift: -1 });
  return embossed(made, rolly(turn, false), cut(1), { middle: 12 - broken, lift: -1 });
}
export const rollyModel = {
  name: "rolly", ...DRAWN, colours: STRAW, pivot: STONE,
  poses: [
    ...steps(ROLLY_STEPS, (i) => stone(i / PETALS / ROLLY_STEPS)),
    stone(0, 1),
  ],
};

/* ---- Whirr ---- its drawing looks at you, so it is round about the column in the middle */

const WHIRR_ROOM = [26, 26, 26];
const ROTOR = 22;
const HUB = [2, 5];
const GOGGLES = [11, 14];
function motor(art, wings) {
  const rows = lines(art);
  const made = solid(...WHIRR_ROOM);
  return embossed(made, art, (column, row, ink) => {
    const x = column - 11.5;
    const far = Math.abs(x);
    if (row <= HUB[1]) {
      if (wings) return [[-1, 1]];
      return far < 1 && row > HUB[0] ? [[-1, 1, "o"]] : null;
    }
    const half = Math.max(1, [...rows[row]].reduce((most, ch, at) => (ch === "." ? most : Math.max(most, Math.abs(at - 11.5) - 0.5)), 0));
    if (row > 18) return far < 2 ? [[-1, 1]] : null;
    const deep = Math.max(1, half * 0.94 * oval(x, half + 0.4));
    const goggles = row >= GOGGLES[0] && row <= GOGGLES[1];
    return goggles ? [[-deep, deep, "#"], [deep, deep + 1]] : [[-deep, deep - 1, "o"], [deep - 1, deep]];
  }, { front: true });
}
/** Two blades: two slices of drawing apart from the body, or their outlines would run together. */
function rotor(made, turn) {
  const blades = moved(both(ring(0, 11, 1), (x) => Math.abs(x) < 1.6), [0, 0, ROTOR], { yaw: turn });
  shaped(WHIRR_ROOM, [[blades, "w"]]).cells.forEach((cell, i) => {
    if (cell) made.cells[i] = cell;
  });
  return made;
}
export const whirrModel = {
  name: "whirr", ...DRAWN, colours: BLUE,
  poses: [
    ...steps(4, (i) => rotor(motor(drawn("whirr", "level"), false), i * 32)),
    ...steps(4, (i) => motor(drawn("whirr", "stall", i & 1), true)),
    motor(drawn("whirr", "beaten"), true),
  ],
};

/* ---- Magpie ---- seen from the side; one wing leans away from you, the other towards you */

const BIRD_ROOM = [26, 28, 26];
const WINGS_LOW = withRows(drawn("magpie", "dive", 1), 3, `
  ........................
  ..####............####..
  ..#oo####......####oo#..
  ..###oowww#..#wwwoo###..
`);
const FLAPS = [[drawn("magpie", "dive"), 1.2], [drawn("magpie", "dive", 1), 2.6], [WINGS_LOW, 5], [drawn("magpie", "dive", 1), 2.6]];
const WING_ROWS = 7;
const bird = (change = (art) => art) => ([art, slant]) => embossed(solid(...BIRD_ROOM), change(art), (column, row, ink) => {
  const [y, up] = [column - 11.5, WING_ROWS - row];
  if (up > 0) {
    const [side, thick] = [y < 0 ? -1 : 1, Math.max(1, slant / 2)];
    const out = side * (1.5 + (up - 1) * slant);
    return [[out - thick, out + thick]];
  }
  const half = Math.max(1, 3.6 * oval(row - 10.5, 4.4) * oval(y, 11));
  return ink === "w" && y > 3 ? [[-half, 1 - half], [1 - half, half - 1, "#"], [half - 1, half]] : [[-half, half]];
});
const TIN_ROWS = [13, `
  .........#ww##..........
  ........#woowo#.........
  ........#######.........
`];
const perched = (art, nod) => {
  const made = embossed(solid(...BIRD_ROOM), art, (column, row, ink) => {
    const y = column - 7.5;
    if (row < 6) return column > 11 ? [[-1, 1]] : [[-2.6, -1.6], [-1.6, 1.6, "#"], [1.6, 2.6]];
    const half = Math.max(1, 3.4 * oval(row - 9, 5) * oval(y - 1, 7.4));
    return ink === "o" && column > 4 ? [[-half - 1, -half + 1], [1 - half, half - 1, "w"], [half - 1, half + 1]] : [[-half, half]];
  }, { middle: 8 });
  for (const side of [-1, 1]) for (let z = 1; z < 4; z++) made.set(13 + side * 2, 14 + (z === 1 ? 1 : nod), z, "o".charCodeAt(0));
  return made;
};
export const magpieModel = {
  name: "magpie", ...DRAWN, colours: BLUE, pivot: 9,
  poses: [
    ...FLAPS.map(bird()),
    ...[0, 0, 0, 1].map((shut) => perched(drawn("magpie", "perch", shut), 0)),
    ...FLAPS.map(bird((art) => withRows(art, ...TIN_ROWS))),
    ...FLAPS.map(([art, slant]) => flipped(bird()([art, slant]))),
  ],
};

/* ---- Straw Tom ---- */

const TOM_ROOM = [30, 26, 36];
const pole = [
  [moved(ring(0, 4, 1.8), [0, 0, 0]), "o"],
  [moved(cone(1.4, 1.2, 14), [0, 0, 1]), "w"],
];
const tomHead = (shut) => [
  [moved(ball(4.4, 4.2, 4.6), [0, 0, 21.6]), "e"],
  ...(shut ? eyes(1.9, [3.8, 21], [2.4, 1]) : eyes(1.9, [3.8, 20.8], [1.8, 2.4])),
  [moved(block(3, 2, 1), [0, 3.4, 18.2]), "k"],
];
const tomHat = [
  [moved(ring(0, 10, 1.4), [0, 0, 26.4]), "o"],
  [moved(ring(0, 9, 1), [0, 0, 25.6]), "k"],
  [moved(cone(4.8, 4, 4.6), [0, 0, 27.6]), "o"],
  [moved(ring(0, 5, 1.2), [0, 0, 27.6]), "e"],
];
const coat = [
  [moved(cone(4.6, 3, 7, 0.8), [0, 0, 12]), "o"],
  [moved(ring(0, 4.9, 1), [0, 0, 11.4]), "w"],
  [moved(block(1, 3, 6), [0, 3, 15]), "w"],
];
const tomArm = (side, hand) => [
  [limb([side * 2, 0, 17.4], hand, 1.9, 1.6), "o"],
  [limb(hand, hand.map((v, i) => v + [side * 1.8, 0, -0.4][i]), 1.2, 0.9), "e"],
];
const HANGS = [...tomArm(-1, [-7, 0, 13.4]), ...tomArm(1, [7, 0, 13.4])];
const tom = (parts, sway = 0) => shaped(TOM_ROOM, [...pole, ...placed(parts, [0, 0, 0], { roll: sway })]);
const SWAY = [-2, 0, 2, 0];
const tuft = [-1, 0, 1].map((i) => [limb([i, 0, 25], [i * 2.4, 0, 29], 0.9), "o"]);
export const tomModel = {
  name: "tom", ...LOOK, colours: STRAW,
  poses: [
    ...SWAY.map((sway) => tom([...coat, ...HANGS, ...tomHead(), ...tomHat], sway)),
    ...SWAY.map((sway) => tom([...coat, ...tomArm(-1, [-7, 0, 13.4]), ...tomArm(1, [8, 2, 22]), ...tomHead(), ...turned(tomHat, { roll: -8 }, [0, 0, 25])], sway / 2)),
    ...SWAY.map((sway) => tom([...coat, ...tomArm(-1, [-7.8, 0, 17]), ...tomArm(1, [7.8, 0, 17]), ...tomHead(), ...tuft], sway)),
    ...SWAY.map((sway) => tom([...coat, ...HANGS, ...placed([...tomHead(true), ...tuft], [0, 1.6, -2.4])], sway * 2)),
    ...steps(4, (i) => tom([...turned(coat, { roll: i * 6 }, [0, 0, 12]), ...placed([...tomHead(true)], [-i, 0, i]), ...placed(tomHat, [i, 0, i * 1.6], { roll: -i * 4 })])),
  ],
};

/* ---- Huff ---- */

const HUFF_ROOM = [18, 30, 26];
function bellows(back, front, { blow = false, puff = 0, high = 10, fallen = false } = {}) {
  const long = front - back;
  const folds = 3;
  const leather = Array.from({ length: folds }, (_, i) => [
    [moved(cone(high * 0.64, high * 0.64, long / folds - 1.3), [0, back + (i * long) / folds, high + 1], AHEAD), "w"],
    [moved(cone(high * 0.56, high * 0.56, 1.4), [0, back + ((i + 1) * long) / folds - 1.4, high + 1], AHEAD), "k"],
  ]).flat();
  const face = [
    [moved(ball(5.6, 3.6, 6), [0, front + 1.6, high]), "o"],
    [moved(cone(2, 1.5, 3.6), [0, front + 3.4, high - 3], AHEAD), blow ? "k" : "o"],
    ...eyes(2.5, [front + 4, high + 2.6], [3, 3.4], "e"),
    ...eyes(2.1, [front + 4.6, high + 2.2], [1.4, 2]),
  ];
  return shaped(HUFF_ROOM, [
    ...(fallen ? [] : leather.map(([from, ink]) => [both(from, above(1)), ink])),
    [moved(block(11, 2, high * 1.7), [0, back - 0.6, high * 0.86]), "o"],
    [moved(ball(1.9), [0, back - 0.6, high * 1.7 + 2]), "w"],
    ...face,
    [moved(ball(2.2, 2.6, 1.8), [-3, front + 1.6, 1.4]), "k"],
    [moved(ball(2.2, 2.6, 1.8), [3, front + 1.6, 1.4]), "k"],
    ...(blow ? [-1, 0, 1].map((i) => [limb([i * 2.6, front + 8 + ((puff + i) & 1), high - 3 + i * 2.4], [i * 3.4, front + 10 + ((puff + i) & 1), high - 3 + i * 3], 0.9), "e"]) : []),
  ]);
}
export const huffModel = {
  name: "huff", ...LOOK, colours: RED,
  poses: [
    ...[7, 7.2, 7.4, 7.2].map((high) => bellows(-6, 2, { high })),
    ...[0, 1, 2, 3].map((i) => bellows(-6.6 - i * 0.7, 2.6, { high: 8.4 + i * 0.3 })),
    ...[0, 1, 0, 1].map((i) => bellows(-9.2 - i * 0.4, 3.2, { high: 9.4 + i * 0.4 })),
    ...[0, 1, 2, 3].map((i) => bellows(-5 + i, 1, { high: 8.6, blow: true, puff: i })),
    ...[0, 1, 2, 3].map((i) => bellows(-7 - i * 0.8, 3, { high: 8, fallen: true })),
  ],
};

/* ---- Drencher ---- */

const CAN_ROOM = [18, 28, 26];
/** The can's rows run from `top` to `legs`. near: which side the front leg is on. */
function can(art, { top, legs, near = 1, body: [middle, half] = [6.5, 7.6] }) {
  return embossed(solid(...CAN_ROOM), art, (column, row, ink) => {
    const x = column - middle;
    if (row >= legs) return (x > 0 ? near : -near) > 0 ? [[1, 4]] : [[-4, -1]];
    if (row < top || Math.abs(x) >= half) return column > 15 ? [[-2, 2]] : [[-1, 1]];
    const deep = Math.max(1, 5.6 * oval(x, half));
    return deep > 2 ? [[-deep, 2 - deep], [2 - deep, deep - 2, "o"], [deep - 2, deep]] : [[-deep, deep]];
  });
}
const WALKS = { top: 9, legs: 19 };
const TIPS = { top: 6, legs: 18, body: [9, 7.4] };
export const drencherModel = {
  name: "drencher", ...DRAWN, colours: STRAW,
  poses: [
    ...[[0, 1], [1, 1], [0, -1], [1, -1]].map(([i, near]) => can(drawn("drencher", "walk", i), { ...WALKS, near })),
    ...[0, 1, 1, 0].map((i) => can(drawn("drencher", "tip", i), TIPS)),
    can(drawn("drencher", "pour"), TIPS),
    flipped(can(upsideDown(drawn("drencher", "beaten")), WALKS)),
  ],
};

/* ---- Edger ---- a crescent that the program rolls */

const crescent = (art) => embossed(solid(10, 20, 18), art, (column, row, ink) => {
  const thick = Math.abs(row - 7.5) < 3.6 && column > 6 && column < 13 ? 3 : 2;
  return [[-thick, thick]];
});
export const edgerModel = {
  name: "edger", ...DRAWN, colours: RED, pivot: 8,
  poses: [...[0, 0, 0, 1].map((shut) => drawn("edger", "stuck", shut)), drawn("edger", "beaten")].map(crescent),
};

/* ---- Clip ---- */

const CLIP_ROOM = [18, 32, 28];
const bush = (at, r, ink = "o") => [moved(ball(r[0], r[1] ?? r[0], r[2] ?? r[0]), at), ink];
function hound({ legs, body = 0, headUp = 0, tailUp = 0, ahead = 0, hedge = false }) {
  const [a, b, c, d] = legs;
  const paw = (side, y, [forward, up]) => [
    [limb([side * 2.6, y, 9 + body], [side * 2.8, y + forward, 2.6 + up], 1.2), "k"],
    bush([side * 2.8, y + forward, 2.2 + up], [2.1, 2.5, 2.2]),
  ];
  return shaped(CLIP_ROOM, [
    ...paw(-1, 4, a), ...paw(1, 4, b), ...paw(-1, -4.4, c), ...paw(1, -4.4, d),
    bush([0, -4, 10.4 + body], [3.8, 3.6, 3.6]),
    [limb([0, -4, 10.4 + body], [0, 3, 11 + body], 2.2), "o"],
    bush([0, 3, 11.4 + body], [4.4, 4.2, 4.4]),
    [limb([0, -6, 12 + body], [0, -7.6, 15 + tailUp], 0.9), "k"],
    bush([0, -7.8, 17 + tailUp], [2.2]),
    [limb([0, 4, 14 + body], [0, 5, 18 + headUp], 1.8), "o"],
    bush([0, 5 + ahead, 20 + headUp], [3.8, 3.6, 3.6]),
    [limb([0, 7 + ahead, 19 + headUp], [0, 9.6 + ahead, 18.4 + headUp], 2, 1.7), "w"],
    [moved(ball(1.2), [0, 11 + ahead, 19 + headUp]), "k"],
    bush([-3.4, 3.8 + ahead, 20 + headUp], [1.7, 2, 3.4]),
    bush([3.4, 3.8 + ahead, 20 + headUp], [1.7, 2, 3.4]),
    ...(hedge ? HEDGE : eyes(1.9, [7.8 + ahead, 21.2 + headUp], [1.4, 1.8])),
  ]);
}
const STANDS = [[0, 0], [0, 0], [0, 0], [0, 0]];
/** At rest its feet are one low hedge and its eyes are shut. */
const HEDGE = [
  [moved(block(10, 21, 4), [0, -0.5, 2.4]), "o"],
  ...[-8, -3.4, 1, 5.6].map((y) => bush([0, y, 3.4], [4.6, 3, 2.2])),
];
export const clipModel = {
  name: "clip", ...LOOK, colours: GREEN, inks: { o: [1, 2, 3], w: [2, 3, 3], e: 3, k: 1 }, pivot: 11,
  poses: [
    hound({ legs: STANDS, hedge: true }),
    ...[0, 1, 2, 1].map((i) => hound({ legs: STANDS, body: -2, headUp: -4 + i * 1.4, tailUp: i })),
    ...[0, 1, 0, 1].map((i) => hound({ legs: STANDS, tailUp: i * 1.6, headUp: i * 0.6 })),
    ...[0, 1, 2, 1].map((i) => hound({ legs: [[4, 5], [5, 4], [-3, 1], [-4, 2]], body: 1.4, headUp: 1.4 + i * 0.3, ahead: 0.6, tailUp: -2 - i })),
    ...[0, 1, 2, 1].map((i) => hound({ legs: [[3, 0], [2.4, 0], [-3, 3], [-2, 4]], body: 0, headUp: -1, tailUp: 3 + i })),
    ...[0, 1, 2, 3].map((i) => hound({ legs: [[2 + i, i], [-2, i], [2, i], [-2 - i, i]], body: i, headUp: i * 1.4, ahead: i * 0.4, tailUp: i * 2 })),
  ],
};

/* ---- The kite she rides ---- its flat top edge is 8 above the ground line, so it hangs from its pivot */

const KITE_HIGH = 34;
const SAIL = `
  eeeeeeeeekooooooookeeeeeeeee
  eeeeeeeeekooooooookeeeeeeeee
  .eeeeeeeekooooooookeeeeeeee.
  ...eeeeeekooooooookeeeeee...
  .....eeeeekooooookeeeee.....
  .......eeekooooookeee.......
  .........eekooookee.........
  ..........kkkkkkkk..........
  ..........eeekkeee..........
  ...........eekkee...........
  ............ekke............
  .............kk.............
`;
const bow = (x, z) => [
  [moved(ball(1.6, 1, 1.4), [x - 2, 0, z]), "e"],
  [moved(ball(1.6, 1, 1.4), [x + 2, 0, z]), "e"],
  [moved(ball(1), [x, 0.4, z]), "o"],
];
export const kiteModel = {
  name: "kite", ...LOOK, colours: RED, pivot: 28,
  poses: steps(4, (_, turn) => {
    const swing = (far) => Math.sin(turn - far) * far;
    return shaped([34, 14, KITE_HIGH], [
      [moved(sign(SAIL, 2), [0, 0, 20]), "o"],
      [limb([0, 0, 20], [swing(1), 0, 12], 0.8), "k"],
      [limb([swing(1), 0, 12], [swing(2), 0, 5], 0.8), "k"],
      ...bow(swing(1), 13),
      ...bow(swing(2), 6),
    ]);
  }),
};

export const foeModels = [snipsModel, nibsModel, rollyModel, whirrModel, magpieModel, tomModel, huffModel, drencherModel, edgerModel, clipModel, kiteModel];

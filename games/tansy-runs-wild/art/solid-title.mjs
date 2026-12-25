// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Tansy as large as half a barn, for the title.
// y coat and hat, b bands and skin in shade, s skin, k ink; in the popper's palette W, G and K.

import { ball, block, both, cone, limb, moved, placed, ring, shaped, turned } from "./solid-parts.mjs";

const ROOM = [52, 44, 64];
const above = (level) => (x, y, z) => z >= level;
const pair = (draw) => [-1, 1].flatMap(draw);
const AHEAD = { tip: -64 };

/* ---- Head ---- */

const HAT = [
  [moved(cone(13, 13, 1, 0.86), [0, 0, -1]), "k"],
  [moved(cone(14.6, 14.2, 1.4, 0.86), [0, 0, 0]), "y"],
  [moved(cone(12.4, 13.4, 1, 0.86), [0, 0, 1.2]), "y"],
  [moved(cone(8, 7.2, 6, 0.86), [0, -0.4, 1.4]), "y"],
  [moved(ball(7.3, 6.3, 3), [0, -0.4, 7.2]), "y"],
  [moved(cone(8.4, 8.2, 2, 0.86), [0, -0.4, 1.6]), "b"],
  [moved(ball(1.8, 1, 1.8), [5.4, 5.4, 3.6]), "s"],
];
const eyes = (shut) => pair((side) => shut
  ? [[moved(both(ball(2.2, 2, 1.8), (x, y, z) => Math.abs(z) < 0.6), [side * 3.7, 7.6, 7.4]), "k"]]
  : [
    [moved(ball(2.2, 1.8, 2.9), [side * 3.7, 7.2, 7.4]), "W"],
    [moved(ball(1.3, 1.6, 2.1), [side * 3.4, 8.4, 7.2]), "K"],
  ]);
const face = (shut) => [
  [moved(ball(8.6, 8.2, 8), [0, 0, 7]), "s"],
  [moved(both(ball(9.4, 9.2, 8.8), (x, y, z) => y < -1.6 || (z > 4.6 && y < 5)), [0, -0.4, 7.4]), "k"],
  ...pair((side) => [[limb([side * 8.4, 1.4, 9], [side * 8.6, 1.8, 3.6], 1.3, 0.8), "k"]]),
  ...eyes(shut),
  [moved(ball(1.1, 1.3, 1), [0, 8.6, 5]), "b"],
  ...pair((side) => [[moved(ball(1.6, 1.6, 1), [side * 5.8, 6.4, 3.6]), "b"]]),
];
const BRAID = Array.from({ length: 5 }, (_, i) => [moved(ball(2.7 - i * 0.22), [0, -9.6 - Math.sin(i * 0.7) * 1.6, 3.4 - i * 3]), "k"]);
const TIE = [[moved(ball(1.8, 1.8, 1.2), [0, -9.8, -11]), "b"]];
const head = (shut) => [...face(shut), ...BRAID, ...TIE, ...placed(HAT, [0, 0, 13], { roll: -3 })];

/* ---- Body ---- */

const TORSO = [
  [moved(cone(9.6, 5.4, 14, 0.82), [0, 0, 10]), "y"],
  [moved(cone(9.9, 9.4, 2, 0.82), [0, 0, 12]), "b"],
  ...[17, 20.6].map((z) => [moved(ball(1), [0, 6.6 - (z - 17) * 0.42, z]), "b"]),
  [moved(cone(5.6, 6.2, 2, 0.86), [0, 0, 22.6]), "b"],
];
const SATCHEL = [
  [moved(block(3.6, 8, 7), [-9.2, 0, 12]), "l"],
  [moved(block(4.2, 8.6, 2.4), [-9.2, 0, 14.8]), "k"],
  [limb([-8.4, 0, 15], [5, 1.6, 23], 1), "l"],
];
const LEGS = pair((side) => [
  [limb([side * 4, 0, 11], [side * 4.4, 0.4, 4], 3, 2.6), "k"],
  [moved(both(ball(3.6, 5.2, 4), above(-2)), [side * 4.8, 1.4, 2.2]), "l"],
]);
const arm = (side, elbow, hand) => [
  [limb([side * 6, 0, 21], elbow, 2.9, 2.6), "y"],
  [limb(elbow, hand, 2.6, 2.3), "y"],
  [moved(ball(2.5), hand.map((v, i) => v + (v - elbow[i]) * 0.2)), "s"],
];
const POPPER = [
  [moved(cone(2, 2, 13), [0, -3, 0], AHEAD), "G"],
  [moved(ring(0, 2.7, 1.6), [0, 0, 0], AHEAD), "W"],
  [moved(ring(0, 2.7, 1.6), [0, 5, 0], AHEAD), "W"],
  [moved(cone(2.2, 4.6, 4), [0, 9, 0], AHEAD), "G"],
  [moved(ring(0, 4.9, 1.2), [0, 12.8, 0], AHEAD), "W"],
  [moved(ring(0, 3.4, 1.4), [0, 12.9, 0], AHEAD), "K"],
  [moved(block(2.2, 2.4, 5), [0, -1, -3]), "K"],
];

/** `wave` is null, or how far her right hand leans out. */
const tansyBig = ({ shut = false, wave = null, lean = 0 }) => shaped(ROOM, [
  ...LEGS,
  ...TORSO,
  ...SATCHEL,
  ...turned(placed(head(shut), [0, 0, 24.4]), { roll: lean }, [0, 0, 24]),
  ...arm(1, [10.8, 1, 15], [12, 6.4, 12.4]),
  ...placed(POPPER, [13, 8, 13.6], { roll: 14, tip: 40 }),
  ...(wave === null ? arm(-1, [-11, 1, 15.4], [-10.4, 5, 10]) : arm(-1, [-13, 0, 22], [-16.4 + wave, 1, 31])),
]);
export const tansyBigModel = {
  name: "tansy-big", outline: 1, light: "front", tilt: 0.2, shadows: true, pivot: 28,
  inks: { y: 2, b: 3, s: 3, k: 1, l: [1, 3, 3], G: [2, 2, 3], W: 3, K: 1 },
  second: "GWK", round: "l",
  colours: [0x0f, 0x28, 0x26], colours2: [0x0f, 0x27, 0x30],
  poses: [
    tansyBig({}), tansyBig({ shut: true }),
    tansyBig({ wave: -1.4, lean: -4 }), tansyBig({ wave: 0, lean: -3 }), tansyBig({ wave: 1.4, lean: -2 }),
  ],
};

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The rooftops' solids, each in the colours of the palette it stands in.

import { grid } from "./lib.mjs";
import { bar, shape, solid } from "./solid-lib.mjs";

const WARM = [0x0c, 0x16, 0x27];

const ROOSTER = grid(`
  ____yy__________________
  ___yyyy___________rrrr__
  ___rrrr__________rryrrr_
  __rryrrr________rryrryrr
  yyrrrrrr_______rryrr_yrr
  __yrrrrrr_____rryrrr__rr
  __yyrrrrrrrrrrrrrrrr___r
  ____rrrryyyyyyrrrrr____r
  ____rrrrryyyyyyyrrr_____
  _____rrrrryyyyyrrrr_____
  _____rrrrrrrrrrrrr______
  ______rrrrrrrrrrr_______
  _______rrrrrrrrr________
  __________rrr___________
`);
/** A rooster on a gilt arrow. Below the bird only gold shows: there the palette has no red. */
function vane() {
  const s = solid(28, 8, 23);
  s.box(0, 9, 2, 2, "y");
  bar(s, 5.5, new Array(26).fill(2.4), "y");
  for (let i = 0; i < 4; i++) {
    shape(s, (x, y, z) => (Math.abs(y) < 1.2 && x > -14 + i && x < -13 + i && Math.abs(z - 5.5) < i + 0.8 ? "y" : null));
  }
  for (const x of [10, 12.6]) s.box(3, 5, 2, 2, "y", { x });
  return s.front(9, ROOSTER, 4, { y: 2 });
}

export const ROOF_SOLIDS = [
  { name: "rooster", solid: vane(), tilt: 0.2, light: "left", colours: WARM, inks: { r: 2, y: 3 }, seams: false, shadows: false, most: { box: [32, 32] } },
];

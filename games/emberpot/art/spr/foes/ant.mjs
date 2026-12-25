// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Dust ant: three dark beads on thin legs, with raised feelers.

import { PAL_RED } from "../colours.mjs";

export const ant = {
  palette: PAL_RED,
  frames: {
    SIDE: `
      .....#.#
      .##..##.
      #oo##oo#
      #o+#++##
      .######.
      .#.##.#.
      #..#.#.#
      #..#...#
    `,
    SIDE_2: `
      ......##
      .##..##.
      #oo##oo#
      #o+#++##
      .######.
      ..##.##.
      .#..#.#.
      .#..#.#.
    `,
    UP: `
      .#....#.
      ..####..
      #.#oo#..
      .##++##.
      ...##..#
      ###oo##.
      ..#o+#.#
      .#.##...
    `,
    DOWN: { turn: "UP" },
    SPECIAL: `
      ........
      .##.....
      #oo##.#.
      #o+#oo##
      .###o+#.
      .#.####.
      #..#.#.#
      #..#.#..
    `,
    HURT: { turn: "SIDE" },
  },
};

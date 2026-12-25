// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Everything in the ember colours (white, gold, brown): shots, the carried jar, a lump of clay, and the effects.

import { PAL_BRASS } from "./colours.mjs";

/** Objects of one tile, in the order of the ONE_ numbers. */
export const ONES = {
  EMBER: `
    ..####..
    .#++++#.
    #++oo++#
    #+oooo+#
    #+oooo+#
    #++oo++#
    .#++++#.
    ..####..
  `,
  EMBER_2: `
    ...##...
    ..#++#..
    .#+oo+#.
    #+oooo+#
    #+oooo+#
    .#+oo+#.
    ..#++#..
    ...##...
  `,
  SEED: `
    ...##...
    ..####..
    .##oo##.
    ##o+####
    ##o#####
    ########
    .######.
    ..####..
  `,
  SEED_2: { turn: "SEED" },
  JAR_TOP: `
    ........
    ........
    ..####..
    ...##...
    ..#oo#..
    .#oooo#.
    #ooooo+#
    #o#oo#+#
  `,
  JAR_FOOT: `
    #ooooo+#
    #oo##++#
    .#oo++#.
    ..####..
    ........
    ........
    ........
    ........
  `,
  LUMP: `
    ........
    ..###...
    .#++###.
    #++#####
    #+######
    ########
    .######.
    ........
  `,
};

/** In the order of the EF_ numbers. */
export const EFFECTS = {
  SPARK: `
    ...#....
    .#.+..#.
    ..+o++..
    .+ooo+#.
    #++ooo+.
    ..+oo+..
    .#..+.#.
    ....#...
  `,
  SPARK_2: { quarter: `
    .......#
    .#.....+
    ..+....+
    ...o....
    ........
    ........
    .......o
    #++...o.
  ` },
  PUFF: `
    ........
    ..###...
    .#oo###.
    #oooo+o#
    #ooooo+#
    .#+oo+#.
    ..####..
    ........
  `,
  PUFF_2: { quarter: `
    ........
    ....##..
    ..##oo#.
    .#oooo#.
    .#ooo+#.
    #oo++#..
    #o+##...
    .##.....
  ` },
  CRASH: { quarter: `
    #......#
    .##...#+
    .#+#..#+
    ..#o##oo
    ...#oooo
    ...#oooo
    .##ooooo
    #++ooooo
  ` },
  CRASH_2: { quarter: `
    .##.....
    #oo#....
    #o+#..##
    .##..#o#
    ......#.
    ..##....
    .#o+#...
    ..##....
  ` },
  SCORCH: `
    ........
    ..#..#..
    #..##...
    ..####.#
    .######.
    #..###..
    ..#...#.
    ........
  `,
  ARROW_RIGHT: { palette: PAL_BRASS, whole: `
    .......##.......
    .......#o#......
    .......#oo#.....
    .......#ooo#....
    ########oooo#...
    #+ooooooooooo#..
    #+oooooooooooo#.
    #+ooooooooooooo#
    #+ooooooooooooo#
    #+oooooooooooo#.
    #+ooooooooooo#..
    ########oooo#...
    .......#ooo#....
    .......#oo#.....
    .......#o#......
    .......##.......
  ` },
  ARROW_DOWN: { palette: PAL_BRASS, spin: "ARROW_RIGHT" },
  ARROW_LEFT: { palette: PAL_BRASS, mirror: "ARROW_RIGHT" },
  ARROW_UP: { palette: PAL_BRASS, turn: "ARROW_DOWN" },
  HALO: { quarter: `
    .....#++
    ...#++oo
    ..#+o...
    .#+o....
    .+o.....
    #+o.....
    +o......
    +o......
  ` },
  MARK: `
    ..####..
    ..#oo#..
    ..#oo#..
    ..#o+#..
    ..####..
    ..#o+#..
    ..#++#..
    ..####..
  `,
  PUPIL: `
    ...##...
    ..####..
    ..#o##..
    .######.
    .######.
    ..####..
    ..####..
    ...##...
  `,
  STEAM: `
    ....##..
    ...#oo#.
    ..#oo+#.
    ..#o+#..
    ...#oo#.
    ....#oo#
    ...#oo+#
    ..#oo+#.
    .#oo+#..
    .#o+#...
    ..#oo#..
    ...#oo#.
    ..#oo+#.
    .#oo+#..
    .#o+#...
    ..##....
  `,
  POINTS_200: `
    .####.####.####.
    #ooo##oooo#oooo#
    ###o##o##o#o##o#
    .#oo##o##o#o##o#
    #oo##.o##o#o##o#
    #o####o##o#o##o#
    #oooo#oooo#oooo#
    ####.####.#####.
  `,
  POINTS_DOUBLE: `
    ##...##.######..
    #o#.#o##ooooo#..
    .#o#o#.####oo#..
    ..#o#..#ooooo#..
    .#o#o#.#oo####..
    #o#.#o##ooooo#..
    ##...##.######..
    ................
  `,
};

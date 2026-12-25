// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Pincer: a wide flat crab with two big raised claws. The left half is drawn; the right half is its mirror image.

import { PAL_RED } from "../colours.mjs";

export const pincer = {
  palette: PAL_RED,
  frames: {
    SIDE: {
      half: `
        ...##..##...
        .##o#.#o+#..
        #oo#..#++#..
        #o+#.#+++#..
        #o++#++++#.#
        #o+++++++##o
        .#++++++#.##
        ..##++##...#
        ...#o####+##
        ..#+##oooooo
        .##+#ooooooo
        #+###+oo#o+#
        #.#+#++++++#
        .#####++++++
        #..##.######
        ..##.##.....
      `,
    },
  },
};

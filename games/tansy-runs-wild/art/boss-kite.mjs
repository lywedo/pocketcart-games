// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Bellows Kite, facing right: a winged box of patched cloth on four sticks, and four bellows for legs.

import { beside, coloured, mirror, patched, stacked, whole } from "./rows.mjs";

const RED = 1;
const BLUE = 2;
const STRAW = 3;

const TOP = whole(`
  ......##........
  ......#w########
  ......#w#o#o#o#o
  .....##w##o#o#o#
  ...##o#ww#######
  ..#ooo#wwwwwwwww
  .#oooo###wwwwwww
  #ooooo##o###wwww
`);

const TOP_FLUTTER = whole(`
  ......##...###..
  ......#w###o#o##
  ......#w#o#o#o#o
  ......#w##o#o#o#
  ....###ww#######
  ..##oo#wwwwwwwww
  .#oooo###wwwwwww
  .#oooo##o###wwww
`);

const FACE = whole(`
  #ooooo#wwwwo####
  .#oooo#wwwwwww#o
  .#oooo#wwwwwww#o
  ..#ooo#wwwwwww#w
  ..#ooo#wwwwwww#o
  ...#oo##wwwww##w
  ....#o##o####ooo
  .....###oooooooo
`);

const LEFT_EYE = 7;
const RIGHT_EYE = 18;
const eyes = (left, right = left) => patched(patched(FACE, LEFT_EYE, 0, left), RIGHT_EYE, 0, right);

const LOOKING = eyes(`
  _______
  _______
  wwww###
  wwww#w#
  wwww###
  _______
`);

const SQUINTING = eyes(`
  #ooo___
  #oooooo
  #######
  wwww#w#
  wwww###
  _______
`, `
  ___ooo#
  oooooo#
  #######
  wwww#w#
  wwww###
  _______
`);

const WIDE = eyes(`
  _______
  _______
  wwwww##
  wwwww##
  _______
  _______
`, `
  _______
  _______
  wwww##w
  wwww##w
  _______
  _______
`);

const SHUT = `
  #oo####
  ###oooo
  #oo##oo
  #oooo##
  #oo##oo
  ###oooo
  #oooooo
`;
const WINCING = eyes(SHUT, mirror(SHUT));

const SEWN = eyes(`
  _______
  ##www##
  w##w##w
  ww###ww
  w##w##w
  _#www#_
`);

const LOWER = whole(`
  ......##########
  ......#w#..#w#..
  ......#w#..#w#..
  ......#w#..#w#..
  ......##########
  ......#wwwwwwwww
  ......#wowooowoo
  ......##########
`);

const LOWER_SHUT = whole(`
  ......##########
  ......#wwwwwwwww
  ......#wowooowoo
  ......##########
  ......#w#..#w#..
  ......#w#..#w#..
  ......#o#..#o#..
  .......#....#...
`);

const LOWER_WIDE = whole(`
  ......##########
  ......#w###w####
  ......#w###w####
  ......#w###w####
  ......#w###w####
  ......##########
  ......#wwwwwwwww
  ......##########
`);

const SQUARES = `
  2113
  2113
  1221
`;

const box = (tops, face, lower) => ({ layers: coloured([tops].flat().map((top) => stacked(top, face, lower)), -16, -24, SQUARES) });

const tornTop = (top) => patched(patched(top, 24, 4, `
  __#.____
  __#.____
  _#..#___
  _#.#o#__
`), 3, 0, `
  ......
  ......
  ...##_
`);

const tornFace = (face) => patched(patched(face, 24, 0, `
  _##ooo#_
  __oo##._
  __#oo#._
  __##o#__
`), 7, 1, `
  _#_____
  __#____
  _#_____
`);

const tornLower = (lower) => patched(lower, 11, 1, `
  .......
  .......
  .......
  ##_____
  _#__#__
  _w##.#_
  _______
`);

const TOPS = [TOP, TOP_FLUTTER];
const TORN_TOPS = TOPS.map(tornTop);
const torn = (face, lower) => box(TORN_TOPS, tornFace(face), lower);

const LIMP = whole(`
  ................
  ................
  ................
  ................
  ................
  ................
  ................
  ......##........
  ......#w####....
  ......#w#o#o####
  .....##w##o#o#o#
  ....#o#www######
  ...#oo###wwwwwww
  ..#ooo##o###wwww
  ..#oo###ooooo###
  .#ooo#########oo
  .#oo#.#wwwwwww#o
  .#oo#.#wwwwwww#o
  .#oo#..#wwwww#oo
  .#o#..##o####ooo
  ..##..##########
  ......#wwwwwwwww
  ......#wowooowoo
  ......##########
`);
const DIZZY = `
  ____###
  ____#w#
  _____#_
`;
const DAZED = [
  patched(patched(LIMP, LEFT_EYE, 16, DIZZY), RIGHT_EYE, 16, mirror(DIZZY)),
  patched(patched(LIMP, LEFT_EYE, 16, mirror(DIZZY)), RIGHT_EYE, 16, DIZZY),
];
const limp = (arts) => ({ layers: coloured(arts, -16, -24, `
  2113
  2113
  2223
`) });
const tornLimp = (art) => patched(patched(art, 24, 11, `
  __#.____
  __#.#___
  _#..o#__
  _##.o#__
  __#o#___
`), 3, 7, `
  ......
  ...##_
`);

const OUTER_LONG = `
  ....#wwo#
  ....#woo#
  .....###.
  ...#wwo#.
  ...#woo#.
  ....###..
  ...#wwo#.
  ...#woo#.
  ....###..
  ..#wwo#..
  ..#woo#..
  ...###...
  ...#w#...
  .##wo#...
  #wwoo#...
  ######...
`;

const INNER_LONG = `
  .#wwo#.
  .#woo#.
  ..###..
  .#wwo#.
  .#woo#.
  ..###..
  .#wwo#.
  .#woo#.
  ..###..
  .#wwo#.
  .#woo#.
  ..###..
  ..#w#..
  .##wo#.
  #wwoo#.
  ######.
`;

const OUTER_SHORT = `
  ....#wwo#
  .....###.
  ....#wwo#
  .....###.
  ....#wwo#
  .....###.
  .....#w#.
  ...##wo#.
  ..#wwoo#.
  ..######.
  .........
  ..w..w...
  .w..w..w.
  w...w..w.
  ...w.....
  .........
`;

const INNER_SHORT = `
  .#wwo#.
  ..###..
  .#wwo#.
  ..###..
  .#wwo#.
  ..###..
  ..#w#..
  .##wo#.
  #wwoo#.
  ######.
  .......
  .w..w..
  .w..w..
  w..w..w
  ...w...
  .......
`;

const KNEES_OUT = `
  ....#wwo#.#wwo#.
  .....###...###..
  ....#wwo#.#wwo#.
  ....#woo#.#woo#.
  .....###...###..
  ...#wwo#.#wwo#..
  ..#wwo#.#wwo#...
  ..#woo#.#woo#...
  ...###...###....
  ...#wwo#.#wwo#..
  ....#woo#.#woo#.
  .....###...###..
  .....#w#...#w#..
  ....#woo#.#woo#.
  ....#ooo#.#ooo#.
  .....###...###..
`;

const KNEES_IN = `
  ....#wwo#.#wwo#.
  .....###...###..
  ....#wwo#.#wwo#.
  ....#woo#.#woo#.
  .....###...###..
  .....#wwo#.#wwo#
  .....#wwo#.#wwo#
  .....#woo#.#woo#
  ......###...###.
  ....#wwo#.#wwo#.
  ...#woo#.#woo#..
  ....###...###...
  ....#w#...#w#...
  ...#woo#.#woo#..
  ...#ooo#.#ooo#..
  ....###...###...
`;

const legs = (...arts) => ({ layers: [{ art: arts, x: -16, y: -16 }] });

const ROPE_STEEP = `
  #oo#....
  #wo#....
  .#oo#...
  .#wo#...
  ..#oo#..
  ..#wo#..
  ...#oo#.
  ...#wo#.
`;

const ROPE_SLANT = `
  ##......
  #o#.....
  #wo#....
  .#oo#...
  ..#wo#..
  ...#oo#.
  ....#w##
  .....###
`;

const ROPE_FLAT = `
  ........
  ###.....
  wo####..
  #wowo###
  .###wowo
  ....####
  ........
  ........
`;

const GUST_1 = `
  .....####...............
  ...##wwww#......####....
  ..#ww####w#..###wwww##..
  .#w##...#w###www#####w#.
  .#w#.##.#wwww###.....#w#
  ..#w##w##w###..........#
  ...##ww##...............
  .....##.................
`;

const GUST_2 = `
  ...........####.........
  .........##wwww#........
  ####....#ww####w#...###.
  #www####w##...#w####www#
  .###wwwww#.##.#wwwww###.
  ....#####w##w##w####....
  .........##ww##.........
  ...........##...........
`;

const CLOTH_1 = `
  ................
  ..###...........
  .#ww###...###...
  .#w#www###ww#...
  .#owwww#wwww#...
  ..#ooowwww#w#...
  ..#oooooww#w##..
  ...#ooooooowww#.
  ...#oo#oooooww#.
  ....#ooooooooo#.
  .....#ooo##ooo#.
  .....#oo#..#oo#.
  ......#o#...##..
  .......#........
  ................
  ................
`;

const CLOTH_2 = `
  ................
  ................
  .........####...
  ...####.#www#...
  ..#wwww#wwww#...
  .#ww#wwwwwoo#...
  .#wwww#wwooo#...
  .#owwwwoooo#....
  ..#oooooooo#....
  ..#ooo#oooo###..
  ...#oooooooooo#.
  ...#oo#oooooo#..
  ....##.#oo###...
  ........##......
  ................
  ................
`;

const BELLOWS_1 = `
  ................
  .........###....
  ........#wwo##..
  .......#wwoo#o#.
  ......###woo##..
  .....#wwo###....
  ....#wwoo#......
  ...###woo#......
  ..#wwo###.......
  .#wwoo#.........
  .#woo##.........
  ..#####.........
  .#wo#...........
  .#o#............
  ..#.............
  ................
`;

const BELLOWS_2 = `
  ................
  .....####.......
  ....#wwoo#......
  ....#wooo#......
  .....####.......
  ....#wwoo#......
  ....#wooo#......
  .....####.......
  ....#wwoo#......
  ....#wooo#......
  .....####.......
  ......#w#.......
  ....##wo#.......
  ...#wwoo#.......
  ...######.......
  ................
`;

const PUFF_1 = `
  ................
  .....####.......
  ...##wwww#.##...
  ..#wwwwwww#ww#..
  .#wwwwwwwwwwww#.
  .#wwwoowwwwwww#.
  #wwwo##owwwwoo#.
  #wwwwwwwwwwo##o#
  #owwwwwwwwwwwwo#
  .#owwwoowwwwwo#.
  .#oooo##owwwoo#.
  ..####..#oooo#..
  .........####...
  ................
  ................
  ................
`;

const PUFF_2 = `
  ................
  ....##..........
  ...#ww#....###..
  ..#wwww#..#www#.
  ..#owwo#..#wwo#.
  ...#oo#....#o#..
  ....##......#...
  ................
  .##.....###.....
  #ww#...#www#....
  #wo#..#wwwwo#...
  .##...#owwoo#...
  .......#ooo#....
  ........###.....
  ................
  ................
`;

export const puffs = [PUFF_1, PUFF_2];

const BROKEN_TOP =patched(tornTop(TOP), 8, 1, `
  __#.....#o__
  _o#....#o#__
  o#o#..#o#o__
  ____##______
  _____#_#____
  ____#..#____
  _____#.#____
`);

const state = (kite_box, kite_legs) => ({ kite_box, kite_legs });

export const kiteBody = {
  stage: 2,
  places: { kite_box: [0, 16], kite_legs: [0, 0] },
  states: {
    fly: state("fly", "pump"),
    fill: state("fill", "long"),
    blow: state("blow", "short"),
    slack: state("slack", "hang"),
    hit: state("wince", "long"),
    fly_torn: state("fly_torn", "pump"),
    fill_torn: state("fill_torn", "long"),
    blow_torn: state("blow_torn", "short"),
    slack_torn: state("slack_torn", "hang"),
    hit_torn: state("wince_torn", "long"),
    down: state("broken", "hang"),
  },
};

export const kiteParts = {
  kite_box: {
    stage: 2,
    palette: RED,
    poses: {
      fly: box(TOPS, LOOKING, LOWER),
      fill: box(TOPS, SQUINTING, LOWER_SHUT),
      blow: box(TOPS, WIDE, LOWER_WIDE),
      slack: limp(DAZED),
      wince: box(TOPS, WINCING, LOWER_SHUT),
      fly_torn: torn(LOOKING, tornLower(LOWER)),
      fill_torn: torn(SQUINTING, LOWER_SHUT),
      blow_torn: torn(WIDE, LOWER_WIDE),
      slack_torn: limp(DAZED.map(tornLimp)),
      wince_torn: torn(WINCING, LOWER_SHUT),
      broken: box(BROKEN_TOP, tornFace(SEWN), tornLower(LOWER)),
    },
  },
  kite_legs: {
    stage: 2,
    palette: STRAW,
    poses: {
      pump: legs(whole(beside(OUTER_LONG, INNER_SHORT)), whole(beside(OUTER_SHORT, INNER_LONG))),
      long: legs(whole(beside(OUTER_LONG, INNER_LONG))),
      short: legs(whole(beside(OUTER_SHORT, INNER_SHORT))),
      hang: legs(whole(KNEES_OUT), whole(KNEES_IN)),
    },
  },
  kite_rope: {
    stage: 2,
    palette: STRAW,
    poses: { steep: ROPE_STEEP, slant: ROPE_SLANT, flat: ROPE_FLAT },
  },
  kite_scrap: {
    stage: 2,
    palette: RED,
    poses: {
      gust: { layers: [{ art: [GUST_1, GUST_2], x: -12, y: -8, palette: BLUE }] },
      cloth: [CLOTH_1, CLOTH_2],
      bellows: { layers: [{ art: [BELLOWS_1, BELLOWS_2], x: -8, y: -16, palette: STRAW }] },
      puff: { layers: [{ art: puffs, x: -8, y: -16, palette: STRAW }] },
    },
  },
};

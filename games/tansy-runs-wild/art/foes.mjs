// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Trim Crew, facing right. `#` ink, `o` the palette's main colour, `w` its light one.

import { clip, drencher, edger } from "./foes-lawn.mjs";
import { huff, kite, tom } from "./foes-washday.mjs";
import { joined, lines, patched, upsideDown, withRows } from "./rows.mjs";

/** Each kind's sprite palette, in the order of the FOE_ numbers; the first is "none". */
export const palettes = {
  none: 0,
  snips: 1,
  nibs: 2,
  rolly: 3,
  whirr: 2,
  magpie: 2,
  tom: 3,
  huff: 1,
  drencher: 3,
  edger: 1,
  clip: 2,
  kite: 1,
};

const SNIPS_TOP = `
  ..####....####..
  .#wwoo#..#wwoo#.
  #wo##oo##oo##oo#
  #w#..#o##o#..#o#
  #o#..#o##o#..#o#
  #o#..#o##o#..#o#
  #oo##oo##oo##oo#
  .#oooo####oooo#.
  ..#oooo##oooo#..
  ...#oooooooo#...
  ...##oooooo##...
  ..#ww######ww#..
  ..#w##wwww##w#..
  ..#ww##ww##ww#..
  ..#ww#wwww#ww#..
  ..#wwwwwwwwwo#..
  ...#w######o#...
  ...#oow##woo#...
  ....##o##o##....
`;

const SNIPS_OPEN = `${SNIPS_TOP.trimEnd()}
  ...#www##www#...
  ...#wwo##www#...
  ..#wwwo##wwwo#..
  ..#www#..#www#..
  .#wwwo#..#wwwo#.
  .#wwwo#..#wwwo#.
  .#www#....#www#.
  #wwwo#....#wwwo#
  #wwo#......#wwo#
  #ww#........#ww#
  #w#..........#w#
  ##............##
  #..............#
`;

const SNIPS_SHUT = `${SNIPS_TOP.trimEnd()}
  ....#ww##ww#....
  ....#ww##ww#....
  ...#wwo##wwo#...
  ...#wwo##wwo#...
  ...#www##www#...
  ...#wwo##wwo#...
  ...#wwo##wwo#...
  ...#ww#..#ww#...
  ...#wo#..#wo#...
  ...#w#....#w#...
  ...#w#....#w#...
  ...##......##...
  ...#........#...
`;

const SNIPS_GRITTED = `
  ..#w###ww###w#..
  ..#wwwwwwwwwo#..
  ..#w########w#..
  ..#w#w#ww#w#w#..
  ...##########...
`;

const SNIPS_CROSSED = `${SNIPS_TOP.trimEnd()}
  ....#ww##ww#....
  ....#ww##ww#....
  .....#wwww#.....
  .....##ww##.....
  ....#ww##ww#....
  ...#wwo##www#...
  ...#ww#..#ww#...
  ..#wwo#..#wwo#..
  ..#ww#....#ww#..
  .#ww#......#ww#.
  .#w#........#w#.
  #w#..........#w#
  ##............##
`;
const cutting = (art) => withRows(art, 12, SNIPS_GRITTED);

const SNIPS_BEATEN = withRows(SNIPS_OPEN, 12, `
  ..#w#w#ww#w#w#..
  ..#ww#wwww#ww#..
  ..#w#w#ww#w#w#..
  ..#wwwwwwwwwo#..
  ...#w#o##o#o#...
  ...#oow##woo#...
  ....##o##o##....
  ...#www##www#...
  ..#wwwo##wwwo#..
  .#wwwo#..#wwwo#.
  #wwwo#....#wwwo#
  #wwo#......#wwo#
  .###........###.
  ................
  .##..........##.
  #wo#........#ow#
  #wwo#......#oww#
  .#ww#......#ww#.
  ..##........##..
  ................
`);

const WHIRR_BODY = `
  .........##oo##.........
  .......##wwoooo##.......
  ......#wwoooooooo#......
  ......############......
  ......#ww##ww##ww#......
  ......#www#ww#www#......
  ......############......
  ......#wooooooooo#......
  .......#o#w#w#oo#.......
  ........##oooo##........
  ..........####..........
  ..........#oo#..........
`;

const WHIRR_1 = `
  ......############......
  ...###wwwwwwwwwwww###...
  .##wwwoo........oowww##.
  #wwoo.....####.....oowo#
  #owoo....#wwo#.....ooww#
  .##wwwoo.#ooo#..oowww##.
  ...###wwww#oo#wwww###...
  ......####oooo####......${WHIRR_BODY.trimEnd()}
  ..........#ww#..........
  ..........#oo#..#.......
  ..........#ww#.#........
  ...........####.........
`;

const WHIRR_2 = `
  ......############......
  ...###oo........oo###...
  .##oo...wwwwwwww...oo##.
  #o....ww..####..ww....o#
  #o....ww.#wwo#..ww....o#
  .##oo...w#ooo#www..oo##.
  ...###oo..#oo#..oo###...
  ......####oooo####......${WHIRR_BODY.trimEnd()}
  ..........#ww#..........
  .......#..#oo#..........
  ........#.#ww#..........
  .........####...........
`;

const WHIRR_SLACK_1 = `
  ..........####..........
  .........#wwo#..........
  ...#####.#ooo#.#####....
  .##www####oo####www##...
  #ww###...#oo#...###ww#..
  #w#......#oo#......#w#..
  ##......#oooo#......##..
  ......####oooo####......
`;

const WHIRR_SLACK_2 = `
  ..........####..........
  .........#wwo#..........
  ....####.#ooo#.####.....
  ..##www###oo###www##....
  ..#w##...#oo#...##w#....
  ..#w#....#oo#....#w#....
  ..##....#oooo#....##....
  ......####oooo####......
`;

const WHIRR_WIDE_EYES = `
  ......#w##wwww##w#......
  ......#w##wwww##w#......
`;

const WHIRR_CROSSED_EYES = `
  ......##w##ww##w##......
  ......#w##wwww##w#......
`;

const stalled = (art, slack) => withRows(withRows(art, 0, slack), 12, WHIRR_WIDE_EYES);
const WHIRR_BEATEN = withRows(withRows(WHIRR_1, 0, WHIRR_SLACK_2), 12, WHIRR_CROSSED_EYES);

const ROLLY_WIDE = 24;
const PETALS = 5;
const CHIP_AT = 0.36;
const [GUARD_FROM, GUARD_TO] = [-1.2, 1.25];

const HUB = `
  _###______
  #www######
  #wowwwwwww
  #www######
  _###______
`;

/** A millstone with a worn flower that turns. The iron guard over its front, on an arm, stays. turn: in whole turns. */
export function rolly(turn, chipped = true) {
  const middle = (ROLLY_WIDE - 1) / 2;
  const at = (x, y) => {
    const [dx, dy] = [x - middle, y - middle];
    const [far, angle] = [Math.hypot(dx, dy), Math.atan2(dy, dx)];
    if (far > 12) return ".";
    if (far > 10.9) return "#";
    if (angle > GUARD_FROM && angle < GUARD_TO && far > 6) {
      if (far < 7) return "w";
      return far > 9 && far < 10.1 && angle > -1 && angle < -0.35 ? "w" : "#";
    }
    const around = (((angle / (Math.PI * 2) - turn) % 1) + 1) % 1;
    if (chipped && Math.abs(around - CHIP_AT) * Math.PI * 2 * far < (far - 5.6) / 2) return "#";
    const petal = (around * PETALS) % 1;
    if (far > 8.8) return (petal + 0.08) % 1 < 0.16 ? "#" : dx + dy < -9 ? "w" : "o";
    if (far > 7.9) return "#";
    const aside = Math.abs(petal - 0.5) * far * Math.PI * 2 / PETALS;
    return far < 6.9 && aside < Math.min(far / 3, 7.6 - far) ? "o" : "w";
  };
  const stone = Array.from({ length: ROLLY_WIDE }, (_, y) => Array.from({ length: ROLLY_WIDE }, (_, x) => at(x, y)).join(""));
  return patched(joined(stone), 9, 9, HUB);
}

const CRACK = [11, 12, 13, 12, 11, 10];

const GUARD_CRACK_ABOVE = `
  _____.__
  ___.._..
  _.._____
`;
const GUARD_CRACK_BELOW = `
  .._____
  _._....
  __.____
`;

/** The stone in two halves, the guard in three pieces. */
function rollyBroken() {
  const halves = joined(lines(rolly(0)).map((row, y) => {
    const gap = CRACK[(y >> 1) % CRACK.length];
    return [...row].map((ch, x) => (x === gap || ch === "." ? "." : Math.abs(x - gap) === 1 ? "#" : ch)).join("");
  }));
  return patched(patched(halves, 16, 5, GUARD_CRACK_ABOVE), 17, 16, GUARD_CRACK_BELOW);
}

const NIBS_ARCHED = `
  ...####....####....#..#.
  ..#wwww#..#wwww#..#####.
  .#wwoowo##woowwo##wwwww#
  .#woowwoowwoowwoow#w#ww#
  #woo##wooo##wowoo#ww#ww#
  #wo#..#oow#.#woowwwwoo#.
  .#oo#..#oo#..#ooo####...
  ..###...###...###.......
`;

const NIBS_FLAT = `
  ....................#..#
  ...#####...#####...#####
  ..#wwoow#.#wwoow#.#wwww#
  .#woowwoo#oowwoow#w#ww##
  #woo#owwoowwo#woow#ww#w#
  #oo#.#ooo#.#ooowwwwwwoo#
  .##...###...##oooo####..
  ..#.....#.....#.#.......
`;

const NIBS_BITING = `
  ...####....####....#..#.
  ..#wwww#..#wwww#..#####.
  .#wwoowo##woowwo##wwwww#
  .#woowwoowwoowwoow#w#ww#
  #woo##wooo##wowoo#ww##..
  #wo#..#oow#.#woowww#....
  .#oo#..#oo#..#ooowww##..
  ..###...###...#######...
`;

const NIBS_ASLEEP_1 = `
  ....########....
  ..##wwoowwoo##..
  .#woowwoowwoow#.
  #woowwo####wwoo#
  #oowwo#wwww#woo#
  #owwoo#w##w#wwo#
  .#ooooo#www#oo#.
  ..############..
`;

const NIBS_ASLEEP_2 = `
  ................
  ...##########...
  .##wwoowwoowo##.
  #woowwo####wwoo#
  #oowwo#wwww#woo#
  #owwoo#w##w#wwo#
  .#ooooo#www#oo#.
  ..############..
`;

/** The same drawing going up a wall in front of it: the head on top, the feet on the wall. */
function climbing(art) {
  const rows = lines(art);
  return joined(Array.from({ length: rows[0].length }, (_, y) =>
    rows.map((row) => row[rows[0].length - 1 - y]).join("")));
}

const WALL_AT = 10;
const climbLayer = { art: [climbing(NIBS_ARCHED), climbing(NIBS_FLAT)], x: WALL_AT - 8, y: -24 };

const MAGPIE_BODY = `
  ........##o##o##........
  ###......#######.####...
  #oo###..#########w####..
  .##ooo##############www#
  ...###oo##wwwwww###.###.
  ......###wwwwwww#.......
  ........##wwww##........
  ..........#..#..........
  .........##.##..........
`;

const MAGPIE_UP = `
  ....##............##....
  ....#o#..........#o#....
  ....#oo#........#oo#....
  ....#ooo#......#ooo#....
  .....#oow#....#woo#.....
  ......#oww#..#wwo#......
  .......#oww##wwo#.......${MAGPIE_BODY}`;

const MAGPIE_MIDDLE = `
  ........................
  ........................
  ........................
  ....####........####....
  ....#ooo##....##ooo#....
  .....##ooww##wwoo##.....
  .......##oowwoo##.......${MAGPIE_BODY}`;

const MAGPIE_TIN = `
  .........#ww##..........
  ........#woowo#.........
  ........#######.........
`;
const withTin = (art) => withRows(art, 13, MAGPIE_TIN);

const MAGPIE_PERCHED = `
  ................
  .........####...
  ........######..
  ........###w###.
  ........####www#
  .......########.
  ......#o####w#..
  .....#oo###www#.
  ....#ooo##wwww#.
  ...##oo##wwwww#.
  ..#o#o##wwwww#..
  .#oo###wwww##...
  #oo#..######....
  #o#....#..#.....
  ##.....#..#.....
  .......##.##....
`;

/** The order of the poses is the order of their numbers in the game. stages: where a kind appears. */
export const foes = {
  snips: {
    stages: [1, 3],
    poses: { walk: [SNIPS_OPEN, SNIPS_SHUT], cut: [cutting(SNIPS_CROSSED), cutting(SNIPS_OPEN)], beaten: SNIPS_BEATEN },
  },
  nibs: {
    stages: [1, 2],
    poses: {
      crawl: [NIBS_ARCHED, NIBS_FLAT], climb: { layers: [climbLayer] }, eat: [NIBS_ARCHED, NIBS_BITING],
      sleep: [NIBS_ASLEEP_1, NIBS_ASLEEP_2], beaten: upsideDown(NIBS_ARCHED),
    },
  },
  rolly: { stages: [1, 3], poses: { roll: [rolly(0), rolly(0.5)], beaten: rollyBroken() } },
  whirr: {
    stages: [1, 2],
    poses: { level: [WHIRR_1, WHIRR_2], stall: [stalled(WHIRR_1, WHIRR_SLACK_1), stalled(WHIRR_2, WHIRR_SLACK_2)], beaten: WHIRR_BEATEN },
  },
  magpie: {
    stages: [1, 2],
    poses: {
      dive: [MAGPIE_UP, MAGPIE_MIDDLE], perch: [MAGPIE_PERCHED, MAGPIE_PERCHED.replace("###w###", "#######")],
      carry: [withTin(MAGPIE_UP), withTin(MAGPIE_MIDDLE)], beaten: upsideDown(MAGPIE_MIDDLE),
    },
  },
  tom: { stages: [2], poses: tom },
  huff: { stages: [2], poses: huff },
  drencher: { stages: [3], poses: drencher },
  edger: { stages: [3], poses: edger },
  clip: { stages: [3], poses: clip },
  kite: { stages: [2], poses: kite },
};

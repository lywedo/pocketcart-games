// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Baron Baize, a thin stiff man in a long green suit, facing right: seated on his carriage, then on foot with a mallet.

import { DAZED, FACE, PANTING, SHOCKED, SHOUTING, WINCING, headLayers } from "./baron-head.mjs";
import { lines, mirror, patched, upsideDown, whole } from "./rows.mjs";

const RED = 1;
const GREEN = 2;
const STRAW = 3;
const HEAD_HIGH = 16;

const CHEST_SHOULDERED = `
  ..#ooooowwooo#..
  ############oo#.
  wwwwwwwwwwwww##.
  ###########www#.
  ...#oo#oooo#ww#.
  ...#oo#oooow##..
  ...#oo#oooow#...
  ...#oooooow#....
`;

const COAT = `
  ....#oooow#.....
  ....#oooow#.....
  ....#oooow#.....
  ...#ooooowo#....
  ...#ooo#oow#....
  ...#########....
  ....#oo#oo#.....
  ....#oo#oo#.....
`;

const COAT_STRIDING = patched(COAT, 1, 5, `
  __#########____
  __#oo###oo#____
  _#oo#..#oo#____
`);

const LEGS = `
  ....#oo#oo#.....
  ....#oo#oo#.....
  ....#oo#oo#.....
  ....#oo#oo#.....
  ....#oo#oo#.....
  ....#oo#oo#.....
  ....########....
  ....#########...
`;

const LEGS_APART = `
  ..#oo#...#oo#...
  ..#oo#....#oo#..
  .#oo#.....#oo#..
  .#oo#......#oo#.
  #oo#.......#oo#.
  ####.......####.
  #####......#####
  .####......#####
`;

const LEGS_PASSING = `
  ....#oo#oo#.....
  ...#oo##oo#.....
  ...#oo##oo#.....
  ..#oo#.#oo#.....
  ..#oo#.#oo#.....
  .####..#oo#.....
  .####..#####....
  ..##...######...
`;

const CHEST_GUARDING = `
  ....#ooooowwoo#.
  ...#ooo#oowwo###
  ..#ooo##oowowwww
  ..#oo#ooowo#ww##
  ..#oo#oooo#ww#..
  ..#ooo#oo#ww#...
  ...#ooo##ww##...
  ...##oo#ww#.....
`;

const COAT_GUARDING = `
  ....#wwww##.....
  ...##ww#oo#.....
  ..#ww##ooow#....
  ..##..#ooow#....
  ....#oo#ooow#...
  ....#########...
  ...#oo#..#oo#...
  ..#oo#...#oo#...
`;

const CHEST_SWINGING = `
  ....#ooooowwoo#.
  ...#oooo#owwoo#.
  ...#oooo##ooo#..
  ...#ooooo#ooo#..
  ...#oooow##ooo#.
  ...#oooow#.#oo#.
  ...#oooow#.#ooo#
  ...#oooow###ooo#
`;

const COAT_SWINGING = `
  ...#oooow#wwwww#
  ...#oooow#wwwwww
  ...#ooooo#wwwww#
  ..#oooooow#####.
  ..#oooo#oow#....
  ..##########....
  ...#oo#..#oo#...
  ..#oo#...#oo#...
`;

const CHEST_HUNCHED = `
  .....##ooowwooo#
  ...##ooooowwoo#.
  ..#oooooo#ooo#..
  .#ooooooo#ooo#..
  .#oooooo##ooo#..
  .#ooooo#.#oo#...
  .#oooo#..#oo#...
  .#oooo####oo#...
`;

const LEGS_BENT = `
  .#ooooooo#ww#...
  ..#oooooo#ww#...
  ...#ooo#ooo#....
  ...#oo##oo#.....
  ..#oo##oo#......
  ..#oo##oo#......
  ..#########.....
  ..###########...
`;

const seatedChest = (chest) => patched(chest, 0, 5, `
  ...#oooooo####..
  ...#oooooooooo#.
  ...########ooo#.
`);

const SHIN = `
  ..#ooo#.
  ..#ooo#.
  ..#ooo#.
  ..#ooo#.
  ..#ooo#.
  ..#ooo#.
  ..######
  ..######
`;

const SHIN_TAPPING = patched(SHIN, 2, 5, `
  #oo###
  #####.
  ###...
`);

const STOOL = `
  ########
  #oooooo#
  #wwwwww#
  #oooooo#
  ########
  .##..##.
  .##..##.
  .##..##.
`;

const CHEST_ARMS_FOLDED = `
  ..#ooooowwooo#..
  ..#ooo#oowo#oo#.
  ..#oo########o#.
  ..#oooooooo#ww#.
  ...###www#####..
  ................
  ................
  ................
`;

const CHEST_ARM_UP = `
  ..#ooooowwoo#oo#
  ..#oo#oowwooooo#
  ..#oo#oowoooo##.
  ..#oo#oooo###...
  ..#ww#ooow#.....
  ................
  ................
  ................
`;

const HAND_ON_POLE = `
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  ___#
  .###
  #ww#
  #ww#
`;

const FLAG = `
  ##......
  #o###...
  #oooo##.
  #ooooow#
  #oooo##.
  #o###...
  ##......
  #.......
`;

const FLAG_WAVING = `
  ##......
  #o#..##.
  #oo##ow#
  #oooooo#
  #oooo##.
  #o###...
  ##......
  #.......
`;

const CHEST_ARM_OUT = `
  ..#ooooowwoo####
  ..#oo#oowwoooooo
  ..#oo#oowwoooooo
  ..#oo#oooo######
  ..#ww#ooow#.....
  ................
  ................
  ................
`;

const HAND_OUT = `
  ####....
  wwww##..
  wwwwww#.
  ####ww#.
  ...###..
  ........
  ........
  ........
`;

const FISTS = `
  .###..#oooowwoooo#......
  #www##oooowwooooooo#....
  #wwwoooooowwoooooooo#...
  .#oooooo#owwo##ooooo###.
  ..#####.#owwo#.##ooowww#
  ........#owwo#....#owww#
  ........#owwo#.....####.
  .......#oowwoo#.........
`;

const STAMPING = `
  ....#oo#ooo#....
  ....#oo##ooo#...
  ....#oo#.#oo#...
  ....#oo#.#####..
  ....#oo#.#####..
  ....#oo#........
  ...####..#..#...
  ...#####..##....
`;

const CHEST_FLUNG = whole(`
  .###..#oooow
  #www##ooooow
  #wwwoooooo#w
  .##oooo##o#w
  ...####.#o#w
  ........#o#w
  ........#oow
  .......#ooow
`);

const COAT_FLUNG = whole(`
  ...#ooow
  ...#ooow
  ..#oooo#
  .#oooo##
  .#oo##oo
  .####ooo
  ..#oooo#
  .#oooo#.
`);

const LEGS_FLUNG = whole(`
  .#ooo#..
  #ooo#...
  #ooo#...
  #oo#....
  ####....
  #####...
  .####...
  ........
`);

const CHEST_SLUMPED = `
  ..#ooooowwoo#...
  ..#oo#ooowooo#..
  .#ooo#ooowo#oo#.
  .#oo##ooowo#oo#.
  .#oo#oooowo#oo#.
  .#oo#oooowo#oo#.
  .#ww##ooowo#ww#.
  .#www#ooowo#ww#.
`;

const SITTING_LEGS = `
  .#www#ooowo#ww#.........
  ..###oooowo####......##.
  ..#ooooooow#oooo####.###
  ..#ooooooowo#ooooooo####
  ..#oooooooow#ooooooo####
  ..#ooooooooo##oooooo####
  ..#oooooooooo###########
  ..##############....####
`;

const MALLET_BEHIND = `
  ........
  ######..
  #oooo#..
  ########
  #ooowwww
  ########
  #oooo#..
  ######..
`;
const MALLET_AHEAD = mirror(MALLET_BEHIND);
const MALLET_RAISED = `
  ..######
  ..#oooo#
  ########
  wwwwooo#
  ########
  ..#oooo#
  ..######
  ........
`;

const STARS = `
  ....#...........
  ...#o#.......#..
  .##owo##....#w#.
  ..#ooo#......#..
  ..#o#o#.........
  ...#.#..........
  ................
  ................
`;

const FLOWER_1 = `
  .##.##..
  #ww#ww#.
  .#oo#...
  #ww#ww#.
  .##.##..
  ...#.##.
  .###w#..
  ...##...
`;

const FLOWER_2 = `
  ...##.##
  ..#ww#ww
  ...#oo#.
  ..#ww#ww
  ...##.##
  .##.#...
  ..#w###.
  ...##...
`;

const highOf = (art) => lines([art].flat()[0]).length;

/** A head and the green strips under it, down to the line of the feet; a strip is a drawing or [drawing, left edge]. */
function man(face, headX, strips, ...more) {
  const under = strips.map((strip) => (Array.isArray(strip) && typeof strip[1] === "number" ? strip : [strip, -8]));
  let y = -under.reduce((sum, [art]) => sum + highOf(art), HEAD_HIGH);
  const layers = headLayers(face, headX, y);
  y += HEAD_HIGH;
  for (const [art, x] of under) {
    layers.push({ art, x, y, palette: GREEN });
    y += highOf(art);
  }
  return { layers: [...layers, ...more] };
}

const brass = (art, x, y) => ({ art, x, y, palette: STRAW });
const seated = (face, chest, ...more) =>
  man(face, -8, [seatedChest(chest), [[SHIN, SHIN_TAPPING], 0]], { art: STOOL, x: -5, y: -8, palette: RED }, ...more);
const onShoulder = (face, ...lower) => man(face, -8, [CHEST_SHOULDERED, ...lower], brass(MALLET_BEHIND, -14, -26));
const MALLET_LAID = brass(MALLET_BEHIND, -13, -8);
const enthroned = (face) => seated(face, CHEST_ARMS_FOLDED, MALLET_LAID);
const fallen = (...more) => man(DAZED, -8, [CHEST_SLUMPED, SITTING_LEGS], ...more);

const falling = man(SHOCKED, -8, [[CHEST_FLUNG, -12], COAT_FLUNG, LEGS_FLUNG]);

const headFirst = ({ layers }) => {
  const high = -Math.min(...layers.map(({ y }) => y));
  return { layers: layers.map(({ art, x, y, palette }) => {
    const turned = [art].flat().map(upsideDown);
    return { art: turned, x, y: -high - (y + highOf(art)), palette };
  }) };
};

export const poses = {
  sit: enthroned(FACE),
  raise: seated(patched(SHOUTING, 12, 0, HAND_ON_POLE), CHEST_ARM_UP, { art: [FLAG, FLAG_WAVING], x: 7, y: -40, palette: RED }, MALLET_LAID),
  throw: seated(SHOUTING, CHEST_ARM_OUT, { art: HAND_OUT, x: 8, y: -16, palette: GREEN }),
  sit_hit: enthroned(WINCING),
  shake: man(SHOUTING, -8, [[[FISTS, mirror(FISTS)], -12], COAT, [[STAMPING, mirror(STAMPING)], -8]]),
  stand: onShoulder(FACE, COAT, LEGS),
  walk_1: onShoulder(FACE, COAT_STRIDING, LEGS_APART),
  walk_2: onShoulder(FACE, COAT, LEGS_PASSING),
  guard: man(FACE, -6, [CHEST_GUARDING, COAT_GUARDING, LEGS_APART], brass([MALLET_AHEAD, MALLET_RAISED], 8, -26)),
  knock: man(SHOUTING, -6, [CHEST_SWINGING, COAT_SWINGING, LEGS_APART], brass(MALLET_RAISED, 8, -18)),
  winded: man(PANTING, -4, [CHEST_HUNCHED, LEGS_BENT], brass(MALLET_BEHIND, -15, -8)),
  tossed: headFirst(falling),
  falling,
  dazed: fallen(brass([STARS, mirror(STARS)], -8, -40)),
  hit: onShoulder(WINCING, COAT, LEGS),
  beaten: fallen(brass([FLOWER_1, FLOWER_2], -4, -40)),
};

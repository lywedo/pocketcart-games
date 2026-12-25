// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Baron's head, facing right. `s` is skin; it must fit one 8 by 8 sprite, or a pose has more than 12.

import { joined, lines, patched, whole } from "./rows.mjs";

const GREEN = 2;
const SKIN = 0;
const TILE = 8;

export const FACE = `
  ....########....
  ....#wwwooo#....
  .##############.
  .#wwoooooooooo#.
  .##############.
  ...##oo##oo#....
  ...##s#ss#s#....
  ...##s#ss#sss#..
  ...##ssssss##...
  .#wwwwwwwwwwww#.
  .#owowoooowowo#.
  .#oowoooooowoo#.
  .####ssssss####.
  ....#ssssss#....
  .....######.....
  ...#ww#oo#ww#...
`;

export const SHOUTING = patched(patched(FACE, 5, 6, `
  ##s##s#
`), 5, 12, `
  s####s
`);

export const WINCING = patched(FACE, 1, 6, `
  __##ssssss##__
  __####ss##ss#_
  ######sssss#__
  #wwww#########
  #owow#wwwwwww#
  #oowo#owoowow#
  ####s#oowoowo#
  ...#s#########
`);

const LIDS = `
  _ssssss_
  ###ss##_
`;
const TIRED = patched(FACE, 4, 6, LIDS);
export const PANTING = [patched(TIRED, 5, 12, `
  s####s
`), patched(TIRED, 5, 12, `
  ss##ss
`)];

export const DAZED = patched(TIRED, 1, 0, `
  ....###.......
  ...#wwo###....
  .#####oooo###.
  #wwooo###oooo#
`);

export const SHOCKED = patched(whole(`
  ....####
  ....#ooo
  .#######
  .#wwoooo
  .#######
  ...##oo#
  ...##s#s
  ...##s#s
  ...##sss
  .#wwwwww
  .#owowoo
  .#oowooo
  .####ss#
  ....#sss
  .....###
  ...#ww#o
`), 5, 1, `
  www
`);

const only = (art, wanted) => joined(lines(art).map((row) => [...row].map((ch) => (wanted(ch) ? ch : ".")).join("")));

/** Two layers for a head whose top left corner is at x, y. */
export function headLayers(art, x, y) {
  const arts = [art].flat();
  const first = Math.min(...arts.map((one) => lines(one).findIndex((row) => row.includes("s"))));
  const skin = arts.map((one) => joined(lines(only(one, (ch) => ch === "s")).slice(first, first + TILE)));
  return [
    { art: arts.map((one) => only(one, (ch) => ch !== "s")), x, y, palette: GREEN },
    { art: skin, x, y: y + first, palette: SKIN },
  ];
}

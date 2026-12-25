// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The sprites of one tile that draw.s and fx.s place themselves, from tile $40 on. The order is their T_ numbers.

const NOTHING = `
  ........
  ........
  ........
  ........
  ........
  ........
  ........
  ........
`;

const tile = (rows) => `\n${rows.trim().split(/\s+/).join("\n")}\n`;

const MILLET_LOW = tile(`........ ........ ........ ........ ...##... ..#ww#.. ..#wo#.. ...##...`);
const MILLET_HIGH = tile(`...##... ..#ww#.. ..#wo#.. ...##... ........ ........ ........ ........`);
const MUSTARD_LOW = tile(`........ ........ ........ ........ ..####.. .#owoo#. .#oooo#. ..####..`);
const MUSTARD_HIGH = tile(`..####.. .#owoo#. .#oooo#. ..####.. ........ ........ ........ ........`);
const GOURD = tile(`....##.. ...#.... ..####.. .#wooo#. #wooooo# #oo#oo## .#oooo#. ..####..`);
const TUFT = tile(`.w.w.w.. ..www..w .wwwww.. ..www.w. .w.#.w.. ...#.... ..##.... ..#.....`);
const HAT_LEFT = tile(`........ .....### ....#www ....#ooo .###oooo #wwwwwww .####### ........`);
const HAT_RIGHT = tile(`........ ###..... ooo#.... ooo#.... oooo###. oooooow# #######. ........`);
const DROP = tile(`...#.... ..#w#... ..#w#... .#wwo#.. #wwooo#. #wwooo#. .#ooo#.. ..###...`);
const PEG = tile(`..####.. .#wooo#. .#woo#.. .#w##o#. .#w#.#o# .#o#.#o# .#o#.#o# ..#...#.`);
const FLAG = tile(`##...... #o##.... #oww##.. #owwoo#. #oww##.. #o##.... ##...... ##......`);
const KNOCKED = tile(`........ ..####.. .#yyys#. #yyyyss# #ysyyss# .#yyss#. ..####.. ........`);
const PUFF_1 = tile(`........ ...##... ..#ww#.. .#wwww#. .#wwwo#. ..#wo#.. ...##... ........`);
const PUFF_2 = tile(`.##..##. #ww##ww# #ww..wo# .#....#. .#....#. #ww..wo# #wo##oo# .##..##.`);
const SPARKLE_1 = tile(`...#.... ..#w#... .##w##.. #wwwww#. .##w##.. ..#w#... ...#.... ........`);
const SPARKLE_2 = tile(`#.....#. .#w.w#.. .w.o.w.. ...w.... .w.o.w.. .#w.w#.. #.....#. ........`);
const PIECE_PLATE = tile(`........ ..####.. .#wwoo#. .#wooo#. ..#oo##. ..#o#... ...#.... ........`);
const PIECE_SCREW = tile(`........ .###.... #www#... .#oo#... ..#wo#.. ...#oo#. ....###. ........`);
const SPRIG = tile(`.##..##. #ww##ww# #oow#oo# .##o##.. ...#.... ...#.... ..###... .#...#..`);
const STAR = tile(`...##... ...##... ..#ww#.. ##wwww## #wwwooo# .#wooo#. .#o##o#. .##..##.`);
const BUD_SHUT = [
  tile(`........ ........ ........ ........ ......## .....#ow ....#oow ...#####`),
  tile(`........ ........ ........ ........ ##...... wo#..... ooo#.... #####...`),
];
const BUD_OPEN = [
  tile(`..##...# .#ww#.#w #woow#ww #wooo#ww .#wooo#w ..##oooo ...##### ..#ooooo`),
  tile(`#...##.. w#.#ww#. ww#woow# ww#ooow# w#ooow#. oooo##.. #####... oooow#..`),
];
const BUD_TIRED = [
  tile(`........ ........ ....#### ..##wwoo .#woo#oo #wo#.#oo #o#..### .#..#ooo`),
  tile(`........ ........ ####.... oooo##.. oo#oow#. oo#.#ow# ###..#o# oow#..#.`),
];
const BERRY = tile(`...##.#. .##o##.. #wwo#oo# #woooow# #oooooo# .#oooo#. ..#oo#.. ...##...`);
const CUP = tile(`.....##. .###.#o# #www##o# #oooooo# #wooo##. #wooo#.. #oooo#.. .####...`);
const RIBBON = tile(`.##..##. #ow##wo# #oo##oo# .##oo##. .#o##o#. #ow##wo# #o#..#o# .#....#.`);
const TIN = tile(`.######. #wwwooo# ######## #wwwooo# #ww##oo# #ww##oo# #wwwooo# .######.`);
const HINT = tile(`...##... ..#ww#.. ##woow## #woooow# ##oooo## ..####.. ...##... ..####..`);

const DIGITS = [
  "www w.w w.w w.w www", ".w. ww. .w. .w. www", "www ..w www w.. www", "www ..w .ww ..w www", "w.w w.w www ..w ..w",
  "www w.. www ..w www", "www w.. www w.w www", "www ..w ..w .w. .w.", "www w.w www w.w www", "www w.w www ..w www",
];
const digit = (rows) => tile(["#####...", ...rows.split(" ").map((row) => `#${row.replaceAll(".", "#")}#...`), "#####...", "........"].join(" "));

export const small = [
  MILLET_LOW, MILLET_HIGH, MUSTARD_LOW, MUSTARD_HIGH, GOURD, TUFT, HAT_LEFT, HAT_RIGHT, DROP, PEG, FLAG, KNOCKED,
  PUFF_1, PUFF_2, SPARKLE_1, SPARKLE_2, PIECE_PLATE, PIECE_SCREW, SPRIG, STAR,
  ...BUD_SHUT, ...BUD_OPEN, ...BUD_TIRED, BERRY, CUP, RIBBON, TIN, HINT, NOTHING, ...DIGITS.map(digit),
];

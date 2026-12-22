// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

// 'r' 'y' 'w' are FX palette colours 1-3 (red-orange, yellow, white); '#' is the owner's outline colour.
export const FX_MAP = [
  [{ r: 1, y: 2, w: 3 }, 3],
  [{ "#": 1 }, 0],
];

export const FX_PAL = [0x16, 0x28, 0x30];

export const FX_NAMES = [
  "IMPACT0", "IMPACT1", "IMPACT2", "SPARK0", "SPARK1", "DUST0", "DUST1", "DUST2", "SWEAT",
  "DIZZY0", "DIZZY1", "SHOCK0", "SHOCK1", "SHOCK2", "SHADOW", "CRATE", "SPLINTER", "BUN", "GLOW",
  "DIGIT0", "DIGIT1", "DIGIT2", "DIGIT3", "DIGIT4", "DIGIT5", "DIGIT6", "DIGIT7", "DIGIT8", "DIGIT9",
];

const quad = (tl) => {
  const rows = tl.trim().split("\n").map((l) => l.trim());
  const top = rows.map((r) => r + [...r].reverse().join(""));
  return [...top, ...[...top].reverse()].join("\n");
};

const DIGITS = [
  ["rrrrr.", "rwwwr.", "rwrwr.", "rwrwr.", "rwrwr.", "rwwwr.", "rrrrr."],
  [".rrr..", ".rwr..", "rwwr..", ".rwr..", ".rwr..", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwwwr.", "rrrwr.", "rwwwr.", "rwrrr.", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwwwr.", "rrrwr.", ".wwwr.", "rrrwr.", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwrwr.", "rwrwr.", "rwwwr.", "rrrwr.", "..rwr.", "..rrr."],
  ["rrrrr.", "rwwwr.", "rwrrr.", "rwwwr.", "rrrwr.", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwwwr.", "rwrrr.", "rwwwr.", "rwrwr.", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwwwr.", "rrrwr.", "..rwr.", ".rwr..", ".rwr..", ".rrr.."],
  ["rrrrr.", "rwwwr.", "rwrwr.", "rwwwr.", "rwrwr.", "rwwwr.", "rrrrr."],
  ["rrrrr.", "rwwwr.", "rwrwr.", "rwwwr.", "rrrwr.", "rwwwr.", "rrrrr."],
];

export const FX = {
  IMPACT0: {
    cx: 8, cy: 8,
    art: quad(`
      ........
      ........
      ........
      ....r...
      .....ry.
      ....ryyw
      ....yyww
      ...rywww
    `),
  },
  IMPACT1: {
    cx: 8, cy: 8,
    art: quad(`
      r......r
      .ry....y
      .ryy..yw
      ..yyw.yw
      ..ywwyww
      ...wwwww
      r.yywwww
      .ryywwww
    `),
  },
  IMPACT2: {
    cx: 8, cy: 8,
    art: quad(`
      y.......
      .r......
      ..r...r.
      ...r..r.
      ........
      ...r....
      ..r.....
      .r....r.
    `),
  },
  SPARK0: {
    cx: 4, cy: 4,
    art: `
      ...w....
      ...y....
      ..ryr...
      wyywyyw.
      ..ryr...
      ...y....
      ...w....
      ........
    `,
  },
  SPARK1: {
    cx: 4, cy: 4,
    art: `
      w.....w.
      .y...y..
      ..r.r...
      ........
      ..r.r...
      .y...y..
      w.....w.
      ........
    `,
  },
  DUST0: {
    cx: 8, cy: 6,
    art: `
      ................
      ................
      ................
      ......yy........
      .....ywwy.......
      ....ywwwwy.yy...
      ...ywwwwwwywwy..
      ...yyyyyyyyyyy..
    `,
  },
  DUST1: {
    cx: 8, cy: 6,
    art: `
      ................
      ......ww........
      ....ywwwwy......
      ...ywwyywwy.ww..
      ..ywwy..ywwywwy.
      .ywwy....ywwwwy.
      .ywwwyyyywwwwy..
      ..yyyy..yyyyy...
    `,
  },
  DUST2: {
    cx: 8, cy: 6,
    art: `
      ................
      ....y...........
      ..y.....w...y...
      .....y......w...
      .w.........y....
      ....y...y.....w.
      ..y...........y.
      ......y..y......
    `,
  },
  SWEAT: {
    cx: 4, cy: 4,
    art: `
      ...w....
      ..ww....
      .wwyw...
      .wwww...
      wwwwyw..
      .wwyy...
      ..yy....
      ........
    `,
  },
  DIZZY0: {
    cx: 8, cy: 4,
    art: `
      ...y............
      ..ywy.......y...
      ...y.......ywy..
      ............y...
      ......y.........
      .....ywy........
      ......y.........
      ................
    `,
  },
  DIZZY1: {
    cx: 8, cy: 4,
    art: `
      .......y........
      ......ywy.......
      .......y........
      .y..............
      ywy...........y.
      .y...........ywy
      ..............y.
      ................
    `,
  },
  SHOCK0: {
    cx: 8, cy: 7,
    art: `
      ................
      ................
      ......y..y......
      ...y..yrry..y...
      ....yrywwyry....
      ..yrwwwwwwwwry..
      .yrwwwwwwwwwwry.
      rrrrrrrrrrrrrrrr
    `,
  },
  SHOCK1: {
    cx: 16, cy: 7,
    art: `
      ................................
      ................................
      .y..........................y...
      ..ry......................yr....
      ...rwy..................ywr.....
      ...rwwy................ywwr.....
      ..rwwwwyyy..........yyywwwwr....
      rrrrrrrrrrrr........rrrrrrrrrrrr
    `,
  },
  SHOCK2: {
    cx: 16, cy: 7,
    art: `
      ................................
      ................................
      y..............................y
      .y............................y.
      .r............................r.
      ry............................yr
      rwy..........................ywr
      rrr..........................rrr
    `,
  },
  SHADOW: {
    cx: 4, cy: 1,
    art: `
      .######.
      ########
      .######.
    `,
  },
  CRATE: {
    cx: 8, cy: 8,
    art: `
      rrrrrrrrrrrrrrrr
      rwwwwwwwwwwwwwyr
      rwyyyyyyyyyyyrrr
      rwyyrrrrrrrryrrr
      rwyrwyrrrrywryrr
      rwyrrwyrrywrryrr
      rwyrrrwyywrrryrr
      rwyrrrrwwrrrryrr
      rwyrrrrwwrrrryrr
      rwyrrrwyywrrryrr
      rwyrrwyrrywrryrr
      rwyrwyrrrrywryrr
      rwyyrrrrrrrryrrr
      rwyyyyyyyyyyyrrr
      ryrrrrrrrrrrrrrr
      rrrrrrrrrrrrrrrr
    `,
  },
  SPLINTER: {
    cx: 4, cy: 4,
    art: `
      r.......
      ryr.....
      .ryr....
      ..ryr..r
      ...rr.ry
      .....ryr
      .....rr.
      ........
    `,
  },
  BUN: {
    cx: 8, cy: 8,
    art: `
      ................
      ................
      ................
      .......rr.......
      ......rwwr......
      ....rrwrrwrr....
      ...rwwwrrwwwr...
      ..rwwwwwwwwwwr..
      ..rwwwwwwwwwwr..
      .rwwwwwwwwwwwyr.
      .rwwwwwwwwwwyyr.
      .ryywwwwwwwyyyr.
      ..ryyyyyyyyyyr..
      ...rrrrrrrrrr...
      ................
      ................
    `,
  },
  GLOW: {
    cx: 8, cy: 8,
    art: quad(`
      ........
      ........
      .....y..
      ....y.y.
      ..y...yw
      ...y.yww
      ..yywwww
      ...ywwww
    `),
  },
  ...Object.fromEntries(DIGITS.map((d, i) => [`DIGIT${i}`, { cx: 3, cy: 4, art: ["......", ...d].join("\n") }])),
};

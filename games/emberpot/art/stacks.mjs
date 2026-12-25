// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { BIG_BRASS, DISHES, KETTLE, LID, MOON, PAL_BRASS, PAL_POT, PAL_RED, spriteColours } from "./spr/colours.mjs";
import { PAW_BOX, TAIL_BOX } from "./dishes/cat.mjs";
import { PIECE_BOX, PIECE_PAGE } from "./dishes/pages.mjs";
import { FIRST_CAT_TILE, HALF } from "./dishes/plan.mjs";
import { KETTLE_BOX } from "./dishes/title.mjs";
import { foes, MOTH_AT } from "./live/foes.mjs";
import { guests } from "./live/guests.mjs";
import { kettles, lids, pot } from "./live/pot.mjs";
import { moons, paws, tails } from "./live/things.mjs";

const COLOURS = spriteColours("cobalt");
const { columns, rows } = KETTLE_BOX;

const ABOVE = { tilt: 0.5, rise: 0.9, outline: 3, light: "front", shadows: false };
const RED = { ...ABOVE, inks: { r: [3, 2, 2], l: [2, 1, 1], k: 3 }, round: "rl", colours: COLOURS[PAL_RED] };
const BRASS = { ...ABOVE, inks: { y: 1, d: 2, k: 3 }, colours: COLOURS[PAL_BRASS] };
const CLAY = { tilt: 0.75, rise: 0.7, outline: 3, inks: { c: [2, 1, 1], g: [3, 2, 2], k: 3 }, round: "cg", colours: DISHES.cobalt.clay };

const LARGE = { tilt: 0.5, rise: 0.87, outline: 3, light: "front", shadows: false };
const BIG_RED = { ...LARGE, inks: { r: [3, 2, 2], l: [2, 1, 1], w: 0, k: 3 }, round: "rl", colours: COLOURS[PAL_RED] };
const BIG_YELLOW = { ...LARGE, inks: { y: [2, 1, 1], d: [3, 2, 2], w: 0, k: 3 }, round: "yd", colours: BIG_BRASS };

const guest = (name, look, more) => ({ name: `card-${name}`, poses: guests[name], ...look, ...more });
const foe = (name, look, more) => ({ name, poses: foes[name], ...look, ...more });

// The flat ant, cricket, moth and mouse have the first 41 tiles of the sheet.
const FOE_PLACES = [[0, 48], [0, 56], [1, 0], [1, 8], [1, 16], [1, 24], [1, 32], [1, 40], [1, 48], [1, 56]];
const foePlaces = FOE_PLACES.map(([page, first], i) => [`mover-${i + 2}`, { sheet: "spr-foe-live", page, slot: 4 + page, first, tiles: 8 }]);

const inCatBox = ({ columns, rows }) => ({ box: [columns * 2, rows * 2], first: FIRST_CAT_TILE - HALF, pages: [0, 2, 4, 6], part: true });

const onCard = { sheet: "bg-title", page: PIECE_PAGE, box: [PIECE_BOX.columns, PIECE_BOX.rows], first: PIECE_BOX.first, part: true };

export default {
  live: {
    // The src/live files know them by number: the pot is mover 0, the enemies are movers 2 to 11.
    channels: {
      pot: { sheet: "spr-pot", slot: 2, first: 24, tiles: 8 },
      lid: { sheet: "spr-fx", slot: 3, first: 20, tiles: 40 },
      ...Object.fromEntries(foePlaces),
      kettle: { sheet: "bg-kettle", box: [columns, rows], stand: [columns * 4, rows * 8 - 17] },
      paw: { ...inCatBox(PAW_BOX), sheet: ["bg-catlive-1", "bg-catlive-3"], stand: [24, 26] },
      tail: { ...inCatBox(TAIL_BOX), sheet: "bg-catlive-2", stand: [24, 25] },
      // The same tiles three times: what is tall stands lower.
      "card-jar": { ...onCard, stand: [32, 67] },
      card: { ...onCard, stand: [32, 48] },
      "card-guest": { ...onCard, stand: [32, 57] },
    },
    models: [
      { name: "pot", poses: pot, tilt: 0.65, rise: 0.8, outline: 3, inks: { o: 1, g: 2, k: 3 }, colours: COLOURS[PAL_POT] },
      foe("beetle", RED),
      foe("moth", BRASS, { tilt: 1, rise: 0.3, outline: 0, seams: false, pivot: MOTH_AT }),
      foe("snail", BRASS, { tilt: 0.25, rise: 1, outline: 0, seams: false }),
      foe("frog", BRASS, { tilt: 0.2, rise: 1, seams: false }),
      foe("pincer", RED, { tilt: 0.3, inks: { ...RED.inks, f: 2 } }),
      { name: "paw", poses: paws, ...CLAY },
      { name: "tail", poses: tails, ...CLAY, pivot: 13 },
      { name: "kettle", poses: kettles, tilt: 0.42, rise: 1, outline: 3, inks: { o: [2, 1, 1], d: [3, 2, 2], w: 0, k: 3 }, round: "od", colours: KETTLE },
      { name: "lid", poses: lids, tilt: 0.42, rise: 1, outline: 3, inks: { g: [2, 2, 1], k: 3 }, round: "g", colours: LID },
      { name: "moon", poses: moons, tilt: 0.42, rise: 1, outline: 3, inks: { w: [1, 0, 0], y: [3, 2, 2], p: 2, b: 3 }, round: "wy", colours: MOON },
      guest("beetle", BIG_RED, { tilt: 0.6, rise: 0.85 }),
      guest("moth", BIG_YELLOW, { tilt: 0.85, rise: 0.55, round: "d" }),
      guest("snail", BIG_YELLOW, { tilt: 0.36, rise: 0.94 }),
      guest("frog", BIG_YELLOW, { tilt: 0.45, rise: 0.9 }),
      guest("crab", BIG_RED, { tilt: 0.34, rise: 0.95 }),
    ],
  },
};

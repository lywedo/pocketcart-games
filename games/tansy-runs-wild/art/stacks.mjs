// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// src/solids.s counts the channels and the models in this order.

import { bossModels } from "./solid-bosses.mjs";
import { cartBody, cartDrums } from "./solid-cart.mjs";
import { foeModels } from "./solid-foes.mjs";
import { tansy, tansyPopper, tansyRolls } from "./solid-tansy.mjs";
import { tansyBigModel } from "./solid-title.mjs";

const FOES = 6;
const TILES = 21;
const foeChannels = Object.fromEntries(
  Array.from({ length: FOES }, (_, i) => [`foe-${i}`, { slot: 4 + Math.floor(i / 3), first: (i % 3) * TILES, tiles: TILES }]),
);

export default {
  segment: "SOLIDS",
  live: {
    channels: {
      tansy: { slot: 2, tiles: 14 },
      "tansy-popper": { slot: 2, first: 14, tiles: 6 },
      ...foeChannels,
      "cart-body": { box: [8, 4], first: 0x40, sheet: "bg-s1-room", stand: [32, 32] },
      "cart-drums": { box: [8, 4], first: 0x60, sheet: "bg-s1-room", stand: [32, 32] },
      "tansy-big": { slot: 3, tiles: 40 },
      "tansy-big-2": { slot: 3, first: 40, tiles: 24 },
      "kite-boss": { slot: 4, sheet: "spr-s2-xboss", tiles: 32, replaces: true },
    },
    models: [tansy, tansyRolls, tansyPopper, ...foeModels, cartBody, cartDrums, tansyBigModel, ...bossModels],
  },
};

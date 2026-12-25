// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The live solids: what PocketCart draws from any side while the game runs. Every other emulator shows the flat art.

import { armChannels, stageChannels, titleChannels } from "./live-places.mjs";
import { BRIDGE_SOLIDS } from "./solids-bridge.mjs";
import { CARD_SOLIDS, POST_SOLIDS } from "./solids-cards.mjs";
import { GATE_SOLIDS } from "./solids-gate.mjs";
import { KEEP_SOLIDS } from "./solids-keep.mjs";
import { PROP_SOLIDS } from "./solids-props.mjs";
import { ROOF_SOLIDS } from "./solids-roofs.mjs";
import { STREET_SOLIDS } from "./solids-street.mjs";
import { TITLE_SOLIDS } from "./solids-title.mjs";

export default {
  // The code that draws them runs in this data bank.
  segment: "FAR1",
  live: {
    channels: { ...titleChannels(), ...armChannels(), ...stageChannels() },
    models: [
      ...TITLE_SOLIDS, ...PROP_SOLIDS, ...STREET_SOLIDS, ...ROOF_SOLIDS, ...BRIDGE_SOLIDS, ...GATE_SOLIDS, ...KEEP_SOLIDS,
      ...POST_SOLIDS, ...CARD_SOLIDS,
    ],
  },
};

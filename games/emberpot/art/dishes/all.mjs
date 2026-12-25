// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { celadon } from "./celadon.mjs";
import { cobalt } from "./cobalt.mjs";
import { makePicture } from "./plan.mjs";
import { threecolour } from "./threecolour.mjs";

/** The dishes that are drawn, in order. */
export const dishes = [cobalt, celadon, threecolour];

export const makeAll = () => dishes.flatMap(({ number, band, pictures }) => Object.entries(pictures)
  .map(([name, spec]) => makePicture({ ...spec, band, id: `${number}${name}` })));

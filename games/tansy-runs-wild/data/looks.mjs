// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// How a stage looks, in the shape make-data.mjs needs. The grey stage brings its own; the others come from art/.

import { foes, palettes } from "../art/foes.mjs";
import { look as grey } from "./scene-grey.mjs";

const foePalettes = Object.values(palettes);
const BLANK = new Array(8).fill(".");
const OPENING = { hearts: 4, seeds: 0, score: 0, beds: 0, tries: 3 };
const STILL = { clouds: 0, hills: 0, play: 0, hem: 0, frame: 0 };

const only = (cast, names) => Object.fromEntries(names.map((name) => [name, cast[name]]));

async function drawnFor(number) {
  const [{ stageCasts }, { parts }] = await Promise.all([import("../art/make-spr.mjs"), import("../art/bosses.mjs")]);
  const cast = stageCasts[number - 1];
  const drawn = Object.keys(foes).filter((kind) => foes[kind].poses && foes[kind].stages.includes(number));
  const bossParts = Object.keys(parts).filter((part) => parts[part].stage === number);
  return { cast: only(cast, drawn), parts: only(cast, bossParts) };
}

async function painted({ number, name, scene, hem, room, roomHem }) {
  const [drawings, { packed, stages }] = await Promise.all([drawnFor(number), import("../art/palettes.mjs")]);
  const base = (set, hemRow, status, fields) => scene.picture({ map: BLANK, set, hemRow, status, scroll: STILL, actors: [], name, banks: [], fields }).screen;
  const palette = packed(stages[name]);
  return {
    chr: {
      still: `CHR_BG_S${number}_STILL`, far: `CHR_BG_S${number}_FAR`, play: `CHR_BG_S${number}_PLAY`, cast: `CHR_SPR_S${number}_CAST`, common: "CHR_SPR_B_COMMON",
      room: `CHR_BG_S${number}_ROOM`, xboss: `CHR_BG_S${number}_XBOSS`, parts: `CHR_SPR_S${number}_XBOSS`,
    },
    palette, roomPalette: palette, cycles: scene.cycles ?? [null, null],
    base: base(scene.blocks, hem, OPENING, true), roomBase: base(room.blocks, roomHem, { ...OPENING, boss: 12 }, false),
    ...drawings, foePalettes,
  };
}

const HEM = "\"'";
const PAINTED = {
  terraces: { number: 1, hem: HEM, roomHem: "\"H\"'" },
  washday: { number: 2, hem: HEM, roomHem: HEM },
  lawn: { number: 3, hem: HEM, roomHem: HEM },
};

// The grey stage is stage 1 in plain tiles, with stage 1's own cast.
export async function lookOf(name) {
  if (name === "grey") {
    const chr = { ...grey.chr, cast: "CHR_SPR_S1_CAST", common: "CHR_SPR_B_COMMON", parts: "CHR_SPR_S1_XBOSS" };
    return { ...grey, chr, ...(await drawnFor(1)), foePalettes };
  }
  const own = PAINTED[name];
  if (!own) throw new Error(`data/looks.mjs has no look for ${name}`);
  const [scene, room] = await Promise.all([import(`../art/scene-${name}.mjs`), import(`../art/room-${own.number}.mjs`)]);
  return painted({ ...own, name, scene, room });
}

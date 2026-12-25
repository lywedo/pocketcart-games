#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Writes the background sheets of SPEC.md section 5.7 and src/gfx_bg.s. A picture that is not drawn yet has an
// empty sheet, and the game shows the cobalt one in its place.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { packScreen } from "../tools/pack-screen.mjs";
import { dishes, makeAll } from "./dishes/all.mjs";
import { cards, report } from "./dishes/cards.mjs";
import { makeHud } from "./dishes/hud.mjs";
import { BLOCKS, HALF, WIDE } from "./dishes/plan.mjs";
import { TILES_PER_KB, writeSheet } from "./dishes/sheets.mjs";
import { spriteColours } from "./spr/index.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SHEETS = join(HERE, "..", "assets", "chr");
const SOURCE = join(HERE, "..", "src", "gfx_bg.s");
const NAMES = ["a", "b", "c", "cat"];
const DISHES = [1, 2, 3];
const FRAME_KB = 2;
const CAT_KB = 8;
const LIVE_KB = { 1: 12, 2: 16, 3: 16 };
const LOOKS = ["plain", "ice", "last", "dark"];
const SHINE_STEPS = 6;
const PER_LINE = 16;

const problems = [];
const pictures = new Map(makeAll().map((picture) => [picture.id, picture]));
for (const picture of pictures.values()) problems.push(...picture.problems);

mkdirSync(SHEETS, { recursive: true });
const sheet = (name, kilobytes, tiles) => writeSheet(SHEETS, name, kilobytes, tiles);
const liveName = (dish, name) => (name === "cat" ? `bg-cat-${dish}` : `bg-live-${dish}${name}`);
const solidTiles = (picture) => new Map([...picture.solid.tiles].map(([number, [tile]]) => [number, tile]));

/** Without the tiles of `clear`, where a solid is drawn. */
function liveTiles({ frames: [above], upper, lower }, clear = { first: 0, count: 0 }) {
  const tiles = new Map();
  for (const [bank, first] of [[upper, 0], [lower, above]]) {
    for (const [number, drawings] of bank.tiles) {
      if (number >= clear.first && number < clear.first + clear.count) continue;
      drawings.forEach((tile, f) => tiles.set((first + f) * FRAME_KB * TILES_PER_KB + number - HALF, tile));
    }
  }
  return tiles;
}

sheet("bg-hud", 2, new Map([...makeHud().tiles].map(([number, tile]) => [number - HALF, tile])));
for (const dish of DISHES) {
  for (const name of NAMES) {
    const picture = pictures.get(`${dish}${name}`);
    sheet(`bg-solid-${dish}${name}`, FRAME_KB, picture ? solidTiles(picture) : new Map());
    sheet(liveName(dish, name), name === "cat" ? CAT_KB : LIVE_KB[dish], picture ? liveTiles(picture) : new Map());
  }
  const cat = pictures.get(`${dish}cat`);
  sheet(`bg-catlive-${dish}`, CAT_KB, cat ? liveTiles(cat, cat.box) : new Map());
}
sheet("bg-kettle", FRAME_KB, new Map());
sheet("bg-title", cards.title.kilobytes, cards.title.tiles);
sheet("bg-card", cards.card.kilobytes, cards.card.tiles);

const hex = (n) => `$${n.toString(16).padStart(2, "0")}`;
const bytes = (list, wide = PER_LINE) => Array.from({ length: Math.ceil(list.length / wide) }, (_, i) => (
  `    .byte ${list.slice(i * wide, (i + 1) * wide).map(hex).join(", ")}`)).join("\n");
const symbol = (name) => `CHR_${name.toUpperCase().replaceAll("-", "_")}`;

function record(picture) {
  const [dish, name] = [picture.id[0], picture.id.slice(1)];
  const live = symbol(liveName(dish, name));
  const [above, below] = picture.frames;
  const pals = [];
  for (let i = 0; i < BLOCKS; i += 4) pals.push([0, 1, 2, 3].reduce((sum, k) => sum | (picture.blockPal[i + k] << (k * 2)), 0));
  return `pic_${picture.id}:
    .byte ${symbol(`bg-solid-${picture.id}`)}, ${live}, ${live} + ${above * FRAME_KB}, ${hex(above | (below << 4))}, ${hex(picture.hold)}, $06
${bytes([...picture.blockTile])}
${bytes(pals)}
pic_${picture.id}_under:
${bytes(picture.under, WIDE)}
`;
}

const drawn = (dish, name) => (pictures.has(`${dish}${name}`) ? `${dish}${name}` : `1${name}`);
const spec = (dish) => dishes.find((d) => d.number === dish) ?? dishes[0];
const sixteen = ({ floor, back }) => back.flatMap((three) => [floor, ...three]);
const lookOf = (tone, look) => (look === "plain" ? tone : tone.looks[look]);
const everyLook = (make) => DISHES.flatMap((dish) => spec(dish).tones.flatMap((tone) => LOOKS.map((look) => make(lookOf(tone, look)))));
const shineOf = ({ shine }) => Array.from({ length: SHINE_STEPS }, (_, i) => shine[Math.min(i, shine.length - 1)]);
const lines = (lists) => lists.map((list) => bytes(list)).join("\n");

const plates = dishes.map(({ number }) => {
  const [first, ...rest] = NAMES.map((name) => pictures.get(`${number}${name}`)).filter(Boolean);
  if (rest.some(({ names }) => String(names) !== String(first.names))) problems.push(`dish ${number}: its pictures need different rims`);
  return `plate_${number}:\n${bytes(packScreen([...first.names, ...first.attributes]))}\n`;
});
const sprites = DISHES.map((dish) => spriteColours(spec(dish).sprites).flatMap((three) => [spec(dish).tones[0].floor, ...three]));
const screens = new Map(cards.screens.map((card) => [card.name, card]));

const text = `; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Written by art/make-bg.mjs. Do not edit it by hand.

.include "chr.inc"

.export _pic_at, _plate_at, _dish_colours, _shine_colours, _sprite_colours, _card_at, _card_bank

.segment "FAR0"
${plates.join("")}${[...screens.values()].map(({ name, colours, screen }) => `card_${name}:\n${bytes(colours)}\n${bytes(packScreen(screen))}\n`).join("")}_dish_colours:
${lines(everyLook(sixteen))}
_shine_colours:
${lines(everyLook(shineOf))}

.segment "FAR1"
${[...pictures.values()].map(record).join("")}
.segment "RODATA"
_pic_at:
    .word ${DISHES.map((dish) => NAMES.map((name) => `pic_${drawn(dish, name)}`).join(", ")).join("\n    .word ")}
_plate_at:
    .word ${DISHES.map((dish) => `plate_${spec(dish).number}`).join(", ")}
_card_at:
    .word ${cards.screens.map(({ name }) => `card_${name}`).join(", ")}
_card_bank:
    .byte ${cards.screens.map(({ bank }) => bank).join(", ")}
_sprite_colours:
${lines(sprites)}
`;

for (const problem of problems) console.error(`make-bg: ${problem}`);
if (problems.length) process.exit(1);
writeFileSync(SOURCE, text);
console.log(`make-bg: ${pictures.size} pictures; tiles of the cards, of 128: ${report.join(", ")}`);

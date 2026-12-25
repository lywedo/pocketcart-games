#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Usage: node art/mock.mjs [--preview <folder>]. Checks every stage on its picture; writes the still of 1-5.

import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dishes, makeAll } from "./dishes/all.mjs";
import {
  PIXELS_WIDE, checkStage, drawSprites, pixelsOf, screenOf, spriteProblems, stageBlocks,
} from "./dishes/legal.mjs";
import { NES_RGB, enlarge, picture as rgbOf, resize, writePng } from "./dishes/look.mjs";
import { STILL_MAP, stillSprites, stageSprites } from "./dishes/still.mjs";
import { PAINTS, readStages } from "./make-levels.mjs";
import { spriteColours } from "./spr/index.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const at = process.argv.indexOf("--preview");
const extra = at < 0 ? null : resolve(process.argv[at + 1]);
const PHONE = 390;
const [JAR, JAR_OUT, MEND, LUMP, DONE, NOW] = [0xc0, 0xc2, 0xc3, 0xc4, 0xca, 0xcb];
const text = (words) => [...words].map((c) => c.charCodeAt(0) + 0x60);
const line = (id, out) => [JAR, JAR, out ? JAR_OUT : JAR, ...text(" "), MEND, ...text("3 "), LUMP, ...text("2     "),
  DONE, DONE, NOW, ...text(` 004350 ${id}`)];

const pictures = makeAll();
const problems = pictures.flatMap((p) => p.problems);
for (const p of pictures) console.log(`${p.id}: ${p.report.join("; ")}`);

if (extra) mkdirSync(extra, { recursive: true });
const save = (name, numbers) => {
  const small = rgbOf(Array.from(numbers), PIXELS_WIDE, NES_RGB);
  if (extra) {
    writePng(join(extra, `${name}-3x.png`), enlarge(small, 3));
    writePng(join(extra, `${name}-phone.png`), resize(small, PHONE));
  }
  return small;
};

let still = null;
for (const stage of readStages()) {
  const dish = dishes.find((d) => String(d.number) === stage.id[0]);
  const picture = pictures.find((p) => p.id === `${stage.id[0]}${PAINTS[stage.paint]}`);
  if (!picture) continue;
  const colours = dish.tones[stage.tone];
  const sprites = spriteColours(dish.sprites);
  const blocks = stageBlocks(picture, stage);
  const found = checkStage(picture, blocks, colours, sprites);
  problems.push(...found.problems.map((p) => `${stage.id}: ${p}`));
  console.log(`${stage.id} on ${picture.id}: ${found.unique} unique cells, flat square ${found.flat}`);
  const pixels = pixelsOf(picture, screenOf(picture, blocks, line(stage.id, false)), colours);
  const drawn = stageSprites(stage, sprites);
  problems.push(...spriteProblems(drawn).problems.map((p) => `${stage.id}: ${p}`));
  drawSprites(pixels, drawn);
  save(`stage-${stage.id}`, pixels);
  if (stage.id !== "1-5") continue;
  const later = blocks.map((block, i) => STILL_MAP(i, picture.under[i]) ?? block);
  const last = pixelsOf(picture, screenOf(picture, later, line(stage.id, true)), colours, 1);
  const cast = stillSprites(sprites);
  const { most, problems: crowded } = spriteProblems(cast);
  console.log(`still of 1-5: ${cast.length} sprites, at most ${most} on a line`);
  problems.push(...crowded.map((p) => `still: ${p}`));
  drawSprites(last, cast);
  still = save("still-1-5", last);
}

for (const p of problems) console.error(`mock: ${p}`);
if (still && !problems.length) {
  mkdirSync(join(HERE, "preview"), { recursive: true });
  writePng(join(HERE, "preview", "still-1-5.png"), still);
}
console.log(problems.length ? `mock: ${problems.length} problems, no still written` : "mock: every stage is legal");
process.exit(problems.length ? 1 : 0);

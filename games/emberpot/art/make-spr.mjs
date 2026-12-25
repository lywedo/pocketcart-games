#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Checks every sprite drawing of art/spr/; writes art/preview/, assets/chr/spr-*.png and src/gfx_spr.s.
// A failed check stops the sheets and the table, not the pictures. Usage: node art/make-spr.mjs [--preview <folder>]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DISH_NAMES } from "./spr/colours.mjs";
import { colourProblems, measure, overlaps, percent } from "./spr/checks.mjs";
import { FOE_NAMES, allSprites } from "./spr/index.mjs";
import { closeUps, frameSheet, outlineSheet } from "./spr/pictures.mjs";
import { sheets } from "./spr/sheets.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PREVIEW = join(HERE, "preview");
const GAME = dirname(HERE);
const args = process.argv.slice(2);
const extra = args[0] === "--preview" ? resolve(args[1]) : null;

const foes = allSprites().filter((s) => FOE_NAMES.includes(s.name));
for (const name of FOE_NAMES) {
  if (!foes.some((s) => s.name === name && s.frame === "SIDE")) throw new Error(`${name} has no SIDE frame`);
}

const measured = measure([...foes, ...allSprites().filter((s) => s.name === "pot")]);
const compared = overlaps(foes);
const built = sheets();
const problems = [...measured.problems, ...compared.problems, ...colourProblems(), ...built.problems];

for (const r of measured.rows) {
  const [light, middle, dark] = r.count.map((n) => `${Math.round((n / r.area) * 100)}%`.padStart(4));
  console.log(`${r.what.padEnd(16)} tiles ${r.tiles}, sprites ${r.sprites}, on a line ${r.line}, ` +
    `area ${String(r.area).padStart(3)}, light${light} middle${middle} dark${dark}, dark edge ${percent(r.edge)}`);
}
for (const s of measured.sums) console.log(`${s.name.padEnd(16)} ${s.tiles} of ${s.allowed} tiles`);
for (const s of built.used) console.log(`${s.name.padEnd(16)} ${s.tiles} of ${s.most} tiles`);
console.log(`overlap of ${compared.pairs.length} pairs, the largest first:`);
for (const p of compared.pairs) console.log(`  ${percent(p.value).padStart(6)} ${p.pair} (${p.frames})`);

for (const folder of extra ? [PREVIEW, extra] : [PREVIEW]) {
  mkdirSync(folder, { recursive: true });
  outlineSheet(join(folder, "outlines.png"));
  frameSheet(join(folder, "frames.png"));
}
if (extra) for (const dish of DISH_NAMES) closeUps(join(extra, `close-${dish}.png`), dish, 10);

for (const p of problems) console.error(`make-spr: ${p}`);
if (problems.length) {
  console.log(`make-spr: ${problems.length} problems, no sheets written`);
  process.exit(1);
}
built.write(join(GAME, "assets", "chr"));
writeFileSync(join(GAME, "src", "gfx_spr.s"), built.source);
console.log("make-spr: all checks passed, sheets and src/gfx_spr.s written");

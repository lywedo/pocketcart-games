#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Refuses background art that breaks the seams, the colour rules or the tile caps. --cast <file>: another make-spr.mjs

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { show } from "./bg-lib.mjs";
import { banks as cardBanks, clashes, screens as cardScreens } from "./cards.mjs";
import { banks as titleBanks, pictures as title, titleScreen } from "./logo.mjs";
import { stages } from "./palettes.mjs";
import * as room1 from "./room-1.mjs";
import * as room2 from "./room-2.mjs";
import * as room3 from "./room-3.mjs";
import * as lawn from "./scene-lawn.mjs";
import * as terraces from "./scene-terraces.mjs";
import * as washday from "./scene-washday.mjs";

const args = process.argv.slice(2);
const castFile = args.includes("--cast") ? pathToFileURL(resolve(args[args.indexOf("--cast") + 1])) : "./make-spr.mjs";

const LIGHT = 3;
const DARK = 1;
const STEPS = 2;
const SET_PIECE = 20;
const SPRITES = 64;
const FRAMES = [0, 1, 2, 3];
const MOST_BLOCKS = 80;
const ENEMY_COLOURS = { red: 1, blue: 2, sandstone: 3 };

const STAGES = [
  { name: "terraces", scene: terraces, room: room1, pieces: ["quilt barn", "wind pump"], boss: ["flatfoot", "drums"], most: 72, machine: true },
  { name: "washday", scene: washday, room: room2, pieces: ["quilt", "family"], boss: ["winch, still", "winch, turning"], most: 16, machine: false },
  { name: "lawn", scene: lawn, room: room3, pieces: ["pavilion", "fountain"], boss: ["carriage", "carriage, moving"], most: 72, machine: true, bare: ["still-lawn"] },
].filter(({ scene, room }) => scene.pictures && room.pictures);

const faults = [];
const want = (ok, words) => {
  if (!ok) faults.push(words);
  return ok;
};
const step = (colour) => colour >> 4;

function checkColours(name) {
  const { cloth, bg } = stages[name];
  for (const colour of [0x0d, 0x0e, 0x0f]) want(![cloth, ...bg.flat()].includes(colour), `${name}: the scenery uses $${colour.toString(16)}`);
  console.log(`${name}: cloth and ${bg.length} background palettes, no black`);
}

function checkBank(bank, pieces) {
  console.log(`${bank.name}: ${bank.used} tiles, ${bank.frames} frame(s)`);
  for (const { name, first, used, most } of bank.counts()) {
    console.log(`  $${first.toString(16).padStart(2, "0")} ${name}: ${used} of ${most}`);
    if (pieces.includes(name)) want(used <= SET_PIECE, `set piece ${name} has ${used} tiles`);
  }
  bank.over().forEach((words) => want(false, words));
  if (bank.frames === 4) {
    const tiles = bank.slots.filter(Boolean);
    const moving = tiles.filter((seq) => seq.some((tile) => tile.join() !== seq[0].join())).length;
    console.log(`  moving: ${moving} of ${tiles.length}`);
    want(moving * 3 >= tiles.length, `${bank.name}: only ${moving} of ${tiles.length} tiles move`);
  }
}

function checkEdges(set, standing, name, { cloth, bg }) {
  for (const char of standing) {
    const { palette, tiles } = set.get(char);
    for (const tile of tiles.slice(0, 2)) {
      const bank = tile < 128 ? set.still : set.moving;
      bank.slots[tile - bank.base]?.forEach((pixels) => {
        const line = (y) => [...pixels.slice(y * 8, y * 8 + 8)];
        want(line(0).every((v) => v === LIGHT), `${name}: "${char}" has no light line on top`);
        want(line(1).every((v) => v === DARK), `${name}: "${char}" has no dark line under the light one`);
      });
    }
    const steps = step(cloth) - step(bg[palette][DARK - 1]);
    want(steps >= STEPS, `${name}: the edge of "${char}" is only ${steps} steps darker than the cloth`);
  }
  console.log(`${name}: ${standing.length} standing blocks have both lines, dark one 2 steps or more below the cloth`);
}

const wideLine = (picture, y, frame) =>
  [0, 256].flatMap((half) => picture.screen.scan(picture.bands.map((b) => ({ ...b, scroll: half, frame })))[y].map(({ value, palette }) => (value ? `${palette}${value}` : "0")));

function checkSeams(picture) {
  const { screen, bands, name } = picture;
  for (const row of [3, 10]) {
    const [first] = screen.names.slice(row * 64);
    want(first > 0 && first < 128 && screen.names.slice(row * 64, row * 64 + 64).every((t) => t === first), `${name}: row ${row} is not one still tile`);
  }
  const plain = [...bands.slice(1).map(({ line }) => line - 1), 223];
  for (const y of new Set(plain)) {
    for (const frame of FRAMES) want(new Set(wideLine(picture, y, frame)).size === 1, `${name}: line ${y} is not the same in every column`);
  }
  console.log(`${name}: rows 3 and 10 hold one tile; lines ${[...new Set(plain)].join(", ")} are plain in all 512 columns`);
}

function checkTitle() {
  for (const bank of [...titleBanks, ...cardBanks]) {
    bank.over().forEach((words) => want(false, words));
    console.log(`${bank.name}: ${bank.used} of 128 tiles`);
  }
  clashes.forEach((words) => want(false, words));
  const [picture] = title;
  const { names } = picture.screen;
  for (const { line } of picture.bands.slice(1)) {
    const row = line >> 3;
    if (line % 8) want(names.slice(row * 64, row * 64 + 64).every((tile) => tile === names[row * 64] && tile < 128), `title: row ${row} is not one still tile`);
    for (const frame of FRAMES) want(new Set(wideLine(picture, line - 1, frame)).size === 1, `title: line ${line - 1} is not the same in every column`);
  }
  for (const [name, { names: tiles, attrs }] of [["title", titleScreen], ...Object.entries(cardScreens)]) {
    const same = [[tiles, 64], [attrs, 32]].every(([list, wide]) => list.every((v, i) => i % wide < wide / 2 || v === list[i - wide / 2]));
    want(same, `${name}: the two halves differ`);
  }
}

function checkDensity(picture, under, exempt) {
  let bare = 0;
  for (const top of [96, 128]) {
    for (let left = 0; left < 256; left += 64) {
      const drawn = under.slice(top, top + 64).some((row) => row.slice(left, left + 64).some(({ value }) => value));
      if (!drawn) bare++;
    }
  }
  console.log(`${picture.name}: ${bare} bare squares of 64 by 64${exempt ? " (allowed here)" : ""}`);
  want(exempt || !bare, `${picture.name}: ${bare} squares of 64 by 64 hold nothing`);
}

function countTiles(picture, under) {
  const seen = { still: new Set(), moving: new Set(), far: new Set() };
  under.forEach((row, y) => {
    if (y < 28) return;
    for (const { tile } of row) (tile < 128 ? seen.still : y < 84 ? seen.far : seen.moving).add(tile);
  });
  const palettes = new Set(under.flat().filter(({ value }) => value).map(({ palette }) => palette));
  console.log(`${picture.name}: slot 0 ${seen.still.size}, slot 1 play ${seen.moving.size}, slot 1 far ${seen.far.size} tiles in view; palettes ${[...palettes].sort().join(" ")}`);
}

function checkSprites(picture, shown, cast, met) {
  const list = picture.actors.map(({ name, ...at }) => ({ name, sprites: cast.spritesOf(name, at) }));
  const total = list.reduce((sum, { sprites }) => sum + sprites.length, 0);
  want(list.some(({ name }) => name === "tansy"), `${picture.name}: Tansy is missing`);
  want(!shown.tooMany, `${picture.name}: ${shown.crowded} sprites on line ${shown.crowdedAt}`);
  want(total <= SPRITES, `${picture.name}: ${total} sprites`);
  for (const { name, sprites } of list) if (name !== "tansy") sprites.forEach(({ palette }) => met.add(palette));
  console.log(`${picture.name}: ${list.map(({ name }) => name).join(", ")}; ${total} sprites, at most ${shown.crowded} on a line`);
}

checkTitle();
const cast = await import(castFile);
const met = new Set();
for (const { name, scene, room, pieces, boss, most, machine, bare = [] } of STAGES) {
  const colours = stages[name];
  const [set, roomSet] = [scene.pictures[0].set, room.pictures[0].set];
  console.log("");
  checkColours(name);
  for (const bank of [set.still, set.moving, scene.far, roomSet.still, roomSet.moving]) checkBank(bank, pieces);
  const own = [...set.blocks.keys()].filter((char) => [...char].length === 1 && !".oO()\"'".includes(char)).length;
  console.log(`${name}: ${own} own blocks`);
  want(own <= MOST_BLOCKS, `${name}: ${own} own blocks; ${MOST_BLOCKS} fit`);
  const used = [roomSet.still, roomSet.moving].flatMap((bank) => bank.counts()).filter((group) => boss.includes(group.name)).reduce((sum, group) => sum + group.used, 0);
  console.log(`${name}: the boss's own tiles ${used} of ${most}`);
  want(used > 0 && used <= most, `${name}: the boss has ${used} tiles`);
  checkEdges(set, scene.STANDING, name, colours);
  checkEdges(roomSet, room.STANDING, `${name}, arena`, colours);
  for (const picture of [...scene.pictures, ...room.pictures]) {
    const shown = show(picture, colours, cast);
    checkSeams(picture);
    countTiles(picture, shown.under);
    checkDensity(picture, shown.under, (machine && room.pictures.includes(picture)) || bare.includes(picture.name));
    checkSprites(picture, shown, cast, met);
  }
}
for (const [colour, palette] of Object.entries(ENEMY_COLOURS)) want(met.has(palette), `no ${colour} enemy in the pictures`);

if (faults.length) {
  console.error(`\ncheck-bg: ${faults.length} fault(s)\n${[...new Set(faults)].map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log("\ncheck-bg: passed");

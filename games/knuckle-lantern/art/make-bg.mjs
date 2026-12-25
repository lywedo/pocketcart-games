#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws every background and writes assets/chr/bg-*.png, src/gfx_bg.s, src/gfx_bg.h and src/gfx_bg.inc.
// Options: --preview <folder>; --draft (writes no outputs); --scene <name> or --card <name> (that one alone, a draft).

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";
import { key, packScreen } from "./lib.mjs";
import { BANK_BASE, BANK_TILES, COLS, FrameBank, layout } from "./bg-lib.mjs";
import { BLANK, addBig, commonBank } from "./bg-common.mjs";
import {
  BANNER_COL, BANNER_ROW, FLOOR_BOX, FLOOR_LINE, STRIPS, TRAVEL, WORLD_X, bankNames, buildScene, floorPattern, shiftOf,
} from "./bg-scene.mjs";
import {
  PROMPT, TITLE_BANDS, TITLE_CYCLES, TITLE_FRAMES, TITLE_PALS, paintTitle, titleCommon, titleText,
} from "./bg-title.mjs";
import { LIVE_BANDS, LIVE_CYCLES, LIVE_PALS, LIVE_SPR_PALS, layoutLiveTitle } from "./bg-title-live.mjs";
import { TITLE_BOX } from "./live-places.mjs";
import { RUSH_FRAMES, rushBank } from "./bg-rush.mjs";
import { SKILL_BIG } from "./bg-letters.mjs";
import { RULES, checkScene, checkTitle, plainAreas } from "./bg-check.mjs";
import { CARD, CARD_ORDER, buildCard, orderCards, writeCards } from "./bg-cards.mjs";
import { cards } from "./cards.mjs";
import { scene as street } from "./scene-street-31.mjs";
import { scene as roofs } from "./scene-roofs.mjs";
import { scene as bridge } from "./scene-bridge.mjs";
import { scene as gate } from "./scene-gate.mjs";

const SCENES = [street, roofs, bridge, gate];
const SCENE_KB = 44;
const CARDS_KB = 32;
const CHR_KB = 256;
const FAR_BYTES = 8192;
// FAR1 is the music's; the linker stops the build if a longer score eats into what is taken here.
const FAR1_ROOM = 4608;
// FAR2 also holds the views of the title's lantern, which make-spr.mjs writes.
const FAR2_ROOM = 5120;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const previewAt = option("--preview") ? resolve(option("--preview")) : null;
const onlyScene = option("--scene");
const onlyCard = option("--card");
const whole = onlyScene === null && onlyCard === null;
const draft = args.includes("--draft") || !whole;
if (onlyScene !== null && !SCENES.some((s) => s.name === onlyScene)) {
  console.error(`no scene is called ${onlyScene}: ${SCENES.map((s) => s.name).join(", ")}`);
  process.exit(2);
}
if (onlyCard !== null && !CARD_ORDER.includes(onlyCard)) {
  console.error(`no card is called ${onlyCard}: ${CARD_ORDER.join(", ")}`);
  process.exit(2);
}
const SPR_SLOTS = ["CHR_SPR_FIGHT+0", "CHR_SPR_FIGHT+1", "CHR_SPR_FIGHT+2", "CHR_SPR_STAGE+0"];
// The title's sprite palettes and then each stage's, from the table the sprite generator writes.
const SPR_PALS = readFileSync(join(ROOT, "src", "gfx_spr.s"), "utf8").split("_gfx_spr_pal:")[1].trim().split("\n")
  .slice(0, SCENES.length + 1).map((row) => row.match(/\$[0-9a-f]{2}/g).map((v) => parseInt(v.slice(1), 16)));
if (SPR_PALS.some((p) => p.length !== 16)) throw new Error("src/gfx_spr.s has no sprite palettes for every stage");
const SPR_DEFAULT = SPR_PALS[0];

const common = commonBank();
const rush = rushBank();
const roofsFirst = [...SCENES].sort((a, b) => (b === roofs) - (a === roofs));
const byScene = new Map();
for (const s of roofsFirst) if (whole || s.name === onlyScene) byScene.set(s, buildScene(s, common));
const built = SCENES.filter((s) => byScene.has(s)).map((s) => byScene.get(s));

let title = null;
const titleBanks = {};
if (whole) {
  const { banks } = byScene.get(roofs);
  for (const b of TITLE_BANDS) {
    if (b.bank) titleBanks[b.bank] = banks[b.bank] ?? new FrameBank(b.bank, b.frames, b.near);
  }
  title = layout({
    name: "title", pics: Array.from({ length: TITLE_FRAMES }, (_, f) => paintTitle(f)),
    bands: TITLE_BANDS.map((b, i) => ({ ...b, bank: b.bank ?? TITLE_BANDS.slice(0, i).findLast((o) => o.bank)?.bank })),
    common: titleCommon, banks: titleBanks, commonBank: common.bank, texts: titleText(), blank: BLANK,
  });
  title.bands = TITLE_BANDS;
  // The title may have added tiles to the rooftop's banks; its festival banks grow with them.
  for (const [name, lit] of Object.entries(byScene.get(roofs).lit)) {
    for (let i = lit.tiles.length; i < banks[name].tiles.length; i++) {
      lit.tiles.push(Array.from({ length: lit.frames }, (_, f) => banks[name].tiles[i][f % banks[name].frames]));
    }
    lit.wanted = banks[name].used;
  }
}
const liveTitle = title ? layoutLiveTitle(title, common) : null;
addBig(common, SKILL_BIG);
const builtCards = orderCards(cards).filter((c) => whole || c.name === onlyCard).map((c) => buildCard(c, common));

// Each sheet once: a bank with the same tiles as one already named takes its name.
const sheets = new Map();
const sheetByTiles = new Map();
function sheet(name, bank) {
  const content = `${bank.frames}:${bank.tiles.map((t) => t.map((one) => (one ? key(one) : "-")).join("|")).join("/")}`;
  if (!sheetByTiles.has(content)) {
    sheetByTiles.set(content, name);
    sheets.set(name, { bank, kb: bank.frames * 2 });
  }
  return sheetByTiles.get(content);
}
sheet("common", { frames: 1, tiles: common.bank.slots.slice(0, BANK_TILES).map((t) => [t]) });
const rushSheet = sheet("rush", rush);
for (const s of roofsFirst) {
  const b = byScene.get(s);
  if (!b) continue;
  const before = new Set(sheets.keys());
  const named = (banks, more) => Object.fromEntries(
    Object.entries(banks).map(([name, bank]) => [name, sheet(`${s.sheets}${more}${name}`, bank)]));
  b.sheets = named(b.banks, "");
  b.litSheets = named(b.lit, "fest-");
  b.steamSheet = sheet(`${s.sheets}steam`, b.steam);
  b.kb = [...sheets].filter(([name]) => !before.has(name)).reduce((n, [, one]) => n + one.kb, 0);
}
if (title) for (const [name, bank] of Object.entries(titleBanks)) sheet(name, bank);
if (liveTitle) {
  const [upper, lower] = liveTitle.pages;
  sheet(TITLE_BOX.sheet, { frames: 2, tiles: upper.map((t, i) => [t, lower[i]]) });
  console.log(`title for PocketCart: ${liveTitle.used.join(" and ")} of ${BANK_TILES} tiles`);
}
let cardKb = 0;
for (const b of builtCards) {
  b.strips.forEach((s, i) => {
    const name = `card-${b.card.name}-${i + 1}`;
    s.sheet = s.used ? sheet(name, { frames: s.frames, tiles: s.slots.map((t) => t ?? new Array(s.frames).fill(null)) })
      : "common";
    if (s.sheet === name) cardKb += s.frames * 2;
  });
}

const problems = built.flatMap((b) => checkScene(b, { common: common.bank }));
problems.push(...builtCards.flatMap((b) => b.problems));
if (cardKb > CARDS_KB) problems.push(`the cards: ${cardKb} KB of tiles, their share is ${CARDS_KB} KB`);
if (title) problems.push(...checkTitle(title, { common: common.bank, banks: titleBanks }));

const tilesOf = (bank) => `${bank.used} of ${BANK_TILES} tiles, ${bank.frames} frames`;
console.log(`common bank: ${common.bank.used} of ${BANK_TILES} tiles`);
for (const b of built) {
  const { name } = b.scene;
  const share = b.scene.kb ?? SCENE_KB;
  console.log(`scene ${name}: ${b.kb} KB of its own, its share is ${share} KB`);
  for (const [k, bank] of Object.entries(b.banks)) console.log(`  ${k}: ${tilesOf(bank)}`);
  if (b.kb > share) problems.push(`${name}: ${b.kb} KB of tiles, its share is ${share} KB`);
  const plain = plainAreas(b);
  const some = plain.slice(0, 12).join(" ");
  if (plain.length) console.log(`  plain areas of 24 x 16 above the floor: ${plain.length}, at ${some}`);
}
for (const { card, strips } of builtCards) {
  if (card.missing) continue;
  const each = strips.map((s) => `${s.used} tiles${s.copies ? ` (${s.copies} for the seam above)` : ""} x ${s.frames}`);
  console.log(`card ${card.name}: ${each.join(", ")}`);
}
const missing = builtCards.filter((b) => b.card.missing).map((b) => b.card.name);
if (builtCards.length) console.log(`cards: ${cardKb} of ${CARDS_KB} KB; not drawn: ${missing.join(" ") || "none"}`);
const packed = {};
const sceneScreens = roofsFirst.filter((s) => byScene.has(s)).map((s) => byScene.get(s).screen);
const screens = [...(title ? [title] : []), ...sceneScreens];
for (const s of screens) packed[s.name] = s.bytes.map((raw) => packScreen(raw));

if (problems.length) {
  for (const p of problems.slice(0, 40)) console.error(`BROKEN: ${p}`);
  if (!draft) process.exit(1);
}

if (previewAt) {
  const { sheetOf, writeScenes, writeTitle } = await import("./bg-previews.mjs");
  if (built.length) writeScenes(previewAt, { built, common, rush });
  writeCards(previewAt, builtCards, common, sheetOf);
  if (title) {
    writeTitle(previewAt, {
      title, common, prompt: PROMPT, look: { banks: titleBanks, pals: TITLE_PALS, cycles: TITLE_CYCLES },
    });
  }
}
const seen = new Map();
for (const b of builtCards) {
  const halves = packScreen(b.bytes);
  const content = halves.join();
  if (!seen.has(content)) {
    seen.set(content, `card_${b.card.name.replaceAll("-", "_")}`);
    packed[seen.get(content)] = [halves];
  }
  b.screenName = seen.get(content);
}
if (liveTitle) packed.title_live = [packScreen(liveTitle.bytes)];
const sizes = Object.entries(packed).map(([name, halves]) => [name, halves.reduce((n, p) => n + p.length, 0)]);
console.log(`packed screens: ${sizes.map(([name, size]) => `${name} ${size}`).join(", ")}`);
if (draft) process.exit(0);

const CHR = join(ROOT, "assets", "chr");
mkdirSync(CHR, { recursive: true });
const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];
function writeSheet(name, frames) {
  const rows = Array.from({ length: frames.length * 64 }, () => new Uint8Array(128));
  frames.forEach((tiles, f) => tiles.slice(0, BANK_TILES).forEach((t, i) => {
    if (!t) return;
    const [x0, y0] = [(i % 16) * 8, f * 64 + (i >> 4) * 8];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) rows[y0 + y][x0 + x] = t[y * 8 + x];
  }));
  writeIndexed(join(CHR, `bg-${name}.png`), rows, GREYS);
}
for (const file of readdirSync(CHR)) {
  if (/^bg-.*\.png$/.test(file) && !sheets.has(file.slice(3, -4))) rmSync(join(CHR, file));
}
for (const [name, { bank }] of sheets) {
  writeSheet(name, Array.from({ length: bank.frames }, (_, f) => bank.tiles.map((t) => t[f])));
}
const sprKb = readdirSync(CHR).filter((f) => /^spr-.*\.png$/.test(f))
  .reduce((n, f) => n + readFileSync(join(CHR, f)).readUInt32BE(20) / 32, 0);
const bgKb = [...sheets.values()].reduce((n, s) => n + s.kb, 0);
const owed = SCENES.reduce((n, s) => n + Math.max(0, SCENE_KB - byScene.get(s).kb), 0);
const cardsOwed = CARDS_KB - cardKb;
console.log(`tile ROM: backgrounds ${bgKb} KB, sprites ${sprKb} KB, of ${CHR_KB} KB; still promised: ` +
  `scenes ${owed} KB, cards ${cardsOwed} KB; free after that ${CHR_KB - bgKb - sprKb - owed - cardsOwed} KB`);

const symbol = (name) => `CHR_BG_${name.toUpperCase().replaceAll("-", "_")}`;
const hex = (v) => `$${(v & 0xff).toString(16).padStart(2, "0")}`;
const bytes = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i += 16) out.push(`    .byte ${list.slice(i, i + 16).map(hex).join(",")}`);
  return out;
};
// The engine changes a bank BANK_LINE lines into its band; a joint has no spare row, so its band is named early.
const BANK_LINE = 4;
const bandRows = (bands, sheetOf) => bands.map((b) => (
  `    .byte ${b.line - (b.joint ? BANK_LINE : 0)}, ${b.move}, ${b.bank ? symbol(sheetOf[b.bank] ?? b.bank) : "$ff"}, ${b.frames}, ${b.rate}`));
const cycleBytes = (c) => [c.pal, c.colours.length, c.rate, ...c.colours.flat()];
const cycleRows = (name, cycles) => [
  ...cycles.flatMap((c, i) => [`${name}_cycle${i}:`, ...bytes(cycleBytes(c))]),
  `_gfx_${name}_cycles:`, ...cycles.map((_, i) => `    .addr ${name}_cycle${i}`),
];
const restore = ({ nt }) => Array.from({ length: 64 }, (_, i) => nt[(BANNER_ROW + (i >> 5)) * COLS + (i & 31)]);
const floorBox = ({ nt }) => {
  const box = [];
  for (let r = FLOOR_BOX.row0; r <= FLOOR_BOX.row1; r++) box.push(...nt.slice(r * COLS, r * COLS + 32));
  return box;
};

const ABOVE = RULES.bands - STRIPS.length - 1;
const CYCLE_BYTES = 3 + 3 * RULES.cycleSteps + 1;
const BLOCK = [
  ["BANDS", 1], ["ABOVE", 1], ["CYCLES", 1], ["BANNER_COL", 1],
  ["RUSH_BANK", 1], ["RUSH_FRAMES", 1], ["STEAM_FRAMES", 1], ["STEAM_HOLD", 1], ["FEST_FRAMES", 1], ["FEST_HOLD", 1],
  ["STEAM_BANKS", ABOVE], ["FEST_BANKS", ABOVE],
  ["BAND_TABLE", RULES.maxBands * 5], ["CYCLE_TABLE", RULES.cycles * CYCLE_BYTES],
  ["PAL_STAGE", 32], ["PAL_STEAM", 16], ["PAL_FEST", 16],
  ["BANNER_RESTORE", 64], ["FLOOR_PAT", 16], ["FLOOR_BOX", 384],
];
const offsets = {};
let blockSize = 0;
for (const [name, size] of BLOCK) {
  offsets[name] = blockSize;
  blockSize += size;
}

function blockRows(b) {
  const { scene, screen } = b;
  const rows = {
    BANDS: bytes([screen.bands.length]),
    ABOVE: bytes([ABOVE + 1]),
    CYCLES: bytes([scene.cycles.length]),
    BANNER_COL: bytes([BANNER_COL + Math.round(shiftOf(scene.bands[0].move, TRAVEL) / 8)]),
    RUSH_BANK: [`    .byte ${symbol(rushSheet)}`],
    RUSH_FRAMES: bytes([RUSH_FRAMES]),
    STEAM_FRAMES: bytes([b.steamFrames]),
    STEAM_HOLD: bytes([scene.steam?.hold ?? 4]),
    FEST_FRAMES: bytes([scene.festival.frames]),
    FEST_HOLD: bytes([scene.festival.hold ?? 3]),
    STEAM_BANKS: [`    .byte ${bankNames(scene).map(() => symbol(b.steamSheet)).join(", ")}`],
    FEST_BANKS: [`    .byte ${bankNames(scene).map((n) => symbol(b.litSheets[n])).join(", ")}`],
    BAND_TABLE: [...bandRows(screen.bands, b.sheets), `    .res ${(RULES.maxBands - screen.bands.length) * 5}, 0`],
    CYCLE_TABLE: Array.from({ length: RULES.cycles }, (_, i) => {
      const c = scene.cycles[i] ? cycleBytes(scene.cycles[i]) : [];
      return bytes([...c, ...new Array(CYCLE_BYTES - c.length).fill(0)]);
    }).flat(),
    PAL_STAGE: bytes([...scene.pals.flat(), ...(scene.sprPals?.flat() ?? SPR_PALS[SCENES.indexOf(scene) + 1])]),
    PAL_STEAM: bytes(b.steamPals.flat()),
    PAL_FEST: bytes(scene.festival.pals.flat()),
    BANNER_RESTORE: bytes(restore(screen)),
    FLOOR_PAT: bytes(floorPattern(b)),
    FLOOR_BOX: bytes(floorBox(screen)),
  };
  const label = `block_${scene.name}`;
  return [
    `${label}:`,
    ...BLOCK.flatMap(([name]) => [
      `    .assert * - ${label} = GFX_SC_${name}, error, "the scene block has moved"`, ...rows[name],
    ]),
    `    .assert * - ${label} = GFX_SC_SIZE, error, "the scene block has the wrong size"`,
  ];
}

// The first part of a scene block, as far as its colours: all that the title for PocketCart needs of one.
const TITLE_BLOCK = offsets.PAL_STAGE + 32;
function titleBlockRows() {
  const bandBytes = LIVE_BANDS.map((b) => (
    `    .byte ${b.line - (b.joint ? BANK_LINE : 0)}, ${b.move}, ` +
    `${b.bank ? `${symbol(b.bank)}+${2 * (b.page ?? 0)}` : "$ff"}, ${b.frames}, ${b.rate}`));
  const cycles = LIVE_CYCLES.flatMap((c) => {
    const row = cycleBytes(c);
    return bytes([...row, ...new Array(CYCLE_BYTES - row.length).fill(0)]);
  });
  const at = (name) => `    .res _gfx_title_live + ${offsets[name]} - *, 0`;
  return [
    "_gfx_title_live:", at("BAND_TABLE"), ...bandBytes, at("CYCLE_TABLE"), ...cycles,
    at("PAL_STAGE"), ...bytes([...LIVE_PALS.flat(), ...LIVE_SPR_PALS.flat()]),
  ];
}

const far = [
  { bank: 0, room: FAR_BYTES, used: 0, rows: [] },
  {
    bank: 2, room: FAR2_ROOM, used: blockSize * SCENES.length + CARD.bytes * builtCards.length,
    rows: SCENES.flatMap((s) => blockRows(byScene.get(s))),
  },
  { bank: 1, room: FAR1_ROOM, used: 0, rows: [] },
];
const CARDS_FAR = 2;
const screenBank = {};
for (const [name, halves] of Object.entries(packed)) {
  const size = halves.reduce((n, p) => n + p.length, 0);
  const at = far.find((b) => b.used + size <= b.room);
  if (!at) throw new Error(`no far bank has room for the ${size} bytes of the ${name} screens`);
  at.used += size;
  at.rows.push(...halves.flatMap((p, i) => [`nt_${name}_${"ab"[i]}:`, ...bytes(p)]));
  screenBank[name] = at.bank;
}

// The engine reads a card's screen and its sprite list from one far bank.
function cardRows(b) {
  const { card, strips, sprites, screenName } = b;
  const label = `card_${card.name.replaceAll("-", "_")}`;
  const home = far.find((f) => f.bank === screenBank[screenName]);
  if (sprites.list.length) {
    home.used += sprites.list.length * 4;
    home.rows.push(`spr_${label}:`, ...bytes(sprites.list.flatMap((s) => [s.y - 1, s.tile, s.attr ?? 0, s.x])));
  }
  const slots = SPR_SLOTS.map((usual, i) => sprites.banks[i] ?? usual);
  const { cycle } = card;
  const turn = cycle ? [cycle.pal, cycle.colours.length, cycle.rate, ...cycle.colours.flat()] : [];
  return [
    `${label}:`,
    `    .addr nt_${screenName}_a`, `    .byte ${home.bank}, CHR_BG_COMMON, ${card.text.col}, ${card.text.row}`,
    ...strips.map((s) => `    .byte ${s.line}, ${symbol(s.sheet)}, ${s.frames}, ${s.rate}`),
    ...Array.from({ length: CARD.strips - strips.length }, () => "    .byte $ff, 0, 1, 1"),
    `    .byte ${slots.join(", ")}`,
    `    .addr ${sprites.list.length ? `spr_${label}` : "0"}`, `    .byte ${sprites.list.length}`,
    ...bytes([...card.pals.flat(), ...(card.sprPals?.flat() ?? SPR_DEFAULT)]),
    ...bytes([...turn, ...new Array(CARD.cycleBytes - turn.length).fill(0)]),
    `    .assert * - ${label} = ${CARD.bytes}, error, "a card record has the wrong size"`,
  ];
}
const records = builtCards.flatMap(cardRows);
far.find((f) => f.bank === CARDS_FAR).rows.push("_gfx_cards:", ...records);
if (far.some((f) => f.used > f.room)) throw new Error("a far bank is over full");
if (screenBank.title || screenBank.title_live) throw new Error("the title's screens must be in FAR0");
far[0].used += TITLE_BLOCK;
far[0].rows.push(...titleBlockRows());
if (far[0].used > far[0].room) throw new Error("FAR0 is over full");
for (const { bank, used, room } of far) {
  console.log(`FAR${bank}: ${used} of ${room} bytes${bank === 1 ? " beside the music" : ""}`);
}

const main = byScene.get(roofs);
const asm = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-bg.mjs.",
  "",
  '.include "chr.inc"',
  '.include "gfx_bg.inc"',
  "",
  ".export _gfx_scenes, _gfx_cards",
  ".export _gfx_title_bands, _gfx_title_cycles, _gfx_nt_title_a, _gfx_nt_title_b",
  ".export _gfx_pal_title, _gfx_big_top, _gfx_big_bot",
  ".export _gfx_title_live, _gfx_nt_title_live",
  "",
  "_gfx_nt_title_live = nt_title_live_a",
  "_gfx_nt_title_a = nt_title_a",
  "_gfx_nt_title_b = nt_title_b",
  "",
  '.segment "RODATA"',
  "",
  "_gfx_scenes:",
  ...SCENES.flatMap(({ name }) => [
    `    .addr block_${name}, nt_${name}_a, nt_${name}_b`, `    .byte 2, ${screenBank[name]}`,
  ]),
  "_gfx_title_bands:", ...bandRows(TITLE_BANDS, main.sheets),
  ...cycleRows("title", TITLE_CYCLES),
  "_gfx_pal_title:", ...bytes([...TITLE_PALS.flat(), ...SPR_DEFAULT]),
  "_gfx_big_top:", ...bytes(common.bigTop), "_gfx_big_bot:", ...bytes(common.bigBot),
  ...far.filter((b) => b.rows.length).flatMap((b) => ["", `.segment "FAR${b.bank}"`, "", ...b.rows]),
];
writeFileSync(join(ROOT, "src", "gfx_bg.s"), `${asm.join("\n")}\n`);

const c8 = (v) => `0x${v.toString(16).padStart(2, "0")}`;
const layoutNames = Object.fromEntries([
  ...BLOCK.map(([name]) => [`GFX_SC_${name}`, offsets[name]]),
  ["GFX_SC_SIZE", blockSize], ["GFX_CYCLE_BYTES", CYCLE_BYTES],
]);
const defines = {
  GFX_BAND_BYTES: 5,
  GFX_SCENES: SCENES.length,
  GFX_TRAVEL: TRAVEL,
  ...layoutNames,
  GFX_CARDS: CARD_ORDER.length,
  GFX_CARD_BYTES: CARD.bytes,
  GFX_CARDS_FAR_BANK: CARDS_FAR,
  GFX_STAGE_BANDS: main.screen.bands.length,
  GFX_TITLE_BANDS: TITLE_BANDS.length,
  GFX_STAGE_ABOVE_DECK: ABOVE + 1,
  GFX_BANK_COMMON: "CHR_BG_COMMON",
  GFX_RUSH_FRAMES: RUSH_FRAMES,
  GFX_STEAM_FRAMES: main.steamFrames,
  GFX_FEST_FRAMES: roofs.festival.frames,
  GFX_NT_FAR_BANK: 0,
  GFX_STAGE_CYCLES: roofs.cycles.length,
  GFX_TITLE_CYCLES: TITLE_CYCLES.length,
  GFX_TITLE_LIVE_BYTES: TITLE_BLOCK,
  GFX_TITLE_LIVE_BANDS: LIVE_BANDS.length,
  GFX_TITLE_LIVE_CYCLES: LIVE_CYCLES.length,
  GFX_WORLD_X0: WORLD_X,
  GFX_DECK_LINE0: FLOOR_LINE,
  GFX_DECK_W0: STRIPS[0].weight,
  ...Object.fromEntries(Object.entries({ ...common.ids, ...main.crateIds }).map(([k, v]) => [k, c8(v)])),
  GFX_BANNER_ROW: BANNER_ROW,
  GFX_BANNER_COL: BANNER_COL,
  GFX_TITLE_PROMPT_COL: PROMPT.col,
  GFX_TITLE_PROMPT_ROW: PROMPT.row,
  GFX_TITLE_LINK_COL: PROMPT.linkCol,
  GFX_TITLE_LINK_ROW: PROMPT.linkRow,
  GFX_FLOOR_COL0: FLOOR_BOX.col0,
  GFX_FLOOR_COL1: FLOOR_BOX.col1,
  GFX_FLOOR_ROW0: FLOOR_BOX.row0,
  GFX_FLOOR_ROW1: FLOOR_BOX.row1,
};
const h = [
  "/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */",
  "/* Generated by art/make-bg.mjs. */",
  "",
  "#ifndef GFX_BG_H",
  "#define GFX_BG_H",
  "",
  '#include "chr.h"',
  "",
  ...Object.entries(defines).map(([k, v]) => `#define ${k.padEnd(24)} ${v}`),
  "",
  "/* One a scene, in play order: its block of GFX_SC_SIZE bytes, its two packed screens, and their far banks. */",
  "struct gfx_scene {",
  "  const unsigned char *block, *left, *right;",
  "  unsigned char block_bank, screen_bank;",
  "};",
  "extern const struct gfx_scene gfx_scenes[GFX_SCENES];",
  "/* GFX_CARDS records of GFX_CARD_BYTES in far bank GFX_CARDS_FAR_BANK, in this order:",
  `   ${CARD_ORDER.join(" ")} */`,
  "extern const unsigned char gfx_cards[];",
  "",
  "/* line, move, bank, frames, rate. move: a camera weight on the stage, 1/16 px a frame on the title. */",
  "extern const unsigned char gfx_title_bands[];",
  "/* Packed screens in far bank GFX_NT_FAR_BANK: 960 tiles and 64 attribute bytes each. */",
  "extern const unsigned char gfx_nt_title_a[], gfx_nt_title_b[];",
  "extern const unsigned char gfx_pal_title[32];",
  "/* The title where solids are live, in the same bank: its left screen, and the start of a scene block with the rest. */",
  "extern const unsigned char gfx_nt_title_live[], gfx_title_live[GFX_TITLE_LIVE_BYTES];",
  "/* Each cycle: palette, steps, frames per step, then three colours a step. */",
  "extern const unsigned char * const gfx_title_cycles[];",
  "extern const unsigned char gfx_big_top[64], gfx_big_bot[64];",
  "",
  "#endif",
];
writeFileSync(join(ROOT, "src", "gfx_bg.h"), `${h.join("\n")}\n`);
const inc = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-bg.mjs. The scene block's layout and the travel, as in gfx_bg.h.",
  "",
  ...Object.entries({ GFX_TRAVEL: TRAVEL, GFX_BAND_BYTES: 5, ...layoutNames })
    .map(([k, v]) => `${k.padEnd(22)} = ${v}`),
];
writeFileSync(join(ROOT, "src", "gfx_bg.inc"), `${inc.join("\n")}\n`);

const boxes = built.filter((b) => b.live);
const word = (v) => [v >> 8, v];
writeFileSync(join(ROOT, "src", "gfx_live_bg.inc"), `${[
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-bg.mjs. What the live solids change in a stage's screens: video address (high, low), count,",
  "; bytes, until an address of 0. Then the same for the block's banner rows: offset, count, bytes, until $ff.",
  "",
  "live_boxes:",
  ...built.map((b) => `    .addr ${b.live ? `boxes_${b.scene.name}` : "0"}`),
  ...boxes.flatMap(({ scene, live }) => [
    `boxes_${scene.name}:`,
    ...live.video.flatMap(({ at, ids }) => bytes([...word(at), ids.length, ...ids])), "    .byte 0",
    ...live.restore.flatMap(({ at, ids }) => bytes([at, ids.length, ...ids])), "    .byte $ff",
  ]),
].join("\n")}\n`);
for (const { scene, live } of boxes) console.log(`live solids in ${scene.name}: ${live.cells.length} cells of their own`);

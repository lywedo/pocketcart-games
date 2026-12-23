#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws every sprite tile and metasprite; writes assets/chr/spr-*.png, src/gfx_spr.s and src/gfx_spr.h.
// Usage: node art/make-spr.mjs [--preview <folder>]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";
import { grid, layer } from "./lib.mjs";
import { SlideBank, mostOnLine, sliceParts } from "./spr-lib.mjs";
import { BODY_MAP, FIGHTER_COLS, FRAMES, FRAME_NAMES, HEADS, HEAD_NAMES, SMEAR_MAP } from "./fighters.mjs";
import { FX, FX_MAP, FX_NAMES, FX_PAL } from "./effects.mjs";
import { NEW_FX, NEW_FX_NAMES } from "./bursts.mjs";
import {
  HANDS, NO_WEAPON, OWNER_COLOURS, POSE_NAMES, WEAPON_NAMES, WEAPON_POSES, WEAPON_TILES,
} from "./weapons.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const previewAt = args[0] === "--preview" ? resolve(args[1]) : null;

const COMMON_SHEET = "spr-fight";
const STAGE_SHEET = "spr-stage";
const BANK_TILES = 64;
const SLOTS = 4;
const COMMON_TILES = (SLOTS - 1) * BANK_TILES;
const FX_PALETTE = 3;

// What only one stage loads, and the colours its two rank-and-file fighters wear there.
const STAGES = [
  { name: "stage 1", head: "CHILI", pose: "POSE_CHILI", thugs: ["SKEWER", "TOFU"] },
  { name: "stage 2", head: "MOCHI", pose: "POSE_MOCHI", thugs: ["SKEWER3", "TOFU3"] },
  { name: "stage 3", head: "NOODLE", pose: "POSE_NOODLE", thugs: ["SKEWER", "TOFU"] },
  { name: "stage 4", head: "WOK", thugs: ["SKEWER2", "TOFU"] },
];
const SCREENS = [{ name: "title", stage: 0 }, ...STAGES.map((s, i) => ({ name: s.name, stage: i }))];

const problems = [];
const check = (ok, message) => {
  if (!ok) problems.push(message);
};

const bank = new SlideBank();
const known = new Set([".", " ", ...Object.keys(BODY_MAP), ...Object.keys(SMEAR_MAP)]);
const clean = (lines, what) => {
  for (const l of lines) for (const ch of l) check(known.has(ch), `${what} uses an unknown pixel "${ch}"`);
  return lines;
};

const drawHead = (name, into) => HEADS[name].map((text) => {
  const px = layer(clean(grid(text), `head ${name}`), BODY_MAP);
  check(px.length % 8 === 0, `head ${name} must be a multiple of 8 rows tall`);
  check(px.every((r) => r.length === px[0].length), `head ${name} has rows of different widths`);
  return sliceParts(px, { ax: px[0].length / 2, oy: px.length, bandRow: px.length, pal: 0, bank: into });
});
const stageHeads = STAGES.map((s) => s.head);
const heads = {};
for (const name of HEAD_NAMES.filter((n) => !stageHeads.includes(n))) heads[name] = drawHead(name, bank);
const headTiles = bank.tiles.length;

const drawBody = (name, into) => {
  const f = FRAMES[name];
  if (!f) throw new Error(`body frame ${name} is not drawn`);
  const oy = f.rows.length;
  const noHead = f.mood === 0xff;
  const opts = { ax: f.ax, oy, bandRow: noHead ? oy : oy + f.head[1], bank: into };
  clean(f.rows, name);
  const parts = [
    ...sliceParts(layer(f.rows, BODY_MAP), { ...opts, pal: 0 }),
    ...sliceParts(layer(f.rows, SMEAR_MAP), { ...opts, pal: FX_PALETTE }),
  ];
  return { name, head: noHead ? [0, 0] : f.head, mood: f.mood, parts };
};
const stagePoses = STAGES.map((s) => s.pose);
const body = FRAME_NAMES.map((name) => (stagePoses.includes(name) ? null : drawBody(name, bank)));
const bodyTiles = bank.tiles.length;

const weaponTile = {};
for (const [name, art] of Object.entries(WEAPON_TILES)) {
  const own = OWNER_COLOURS.test(name);
  const px = layer(clean(art.trim().split("\n").map((l) => l.trim()), name), own ? BODY_MAP : SMEAR_MAP);
  check(px.length === 8 && px.every((r) => r.length === 8), `weapon tile ${name} must be 8x8`);
  weaponTile[name] = { ...bank.add(Uint8Array.from(px.flat())), pal: own ? 0 : FX_PALETTE };
}
const weaponParts = (list) => list.map(([name, dx, dy, flip]) => {
  const t = weaponTile[name];
  const sx = flip & 0x40 ? -t.sx : t.sx;
  return { dx: dx + sx, dy, tile: t.tile, attr: (t.flip ^ flip) | t.pal };
});
const weapons = {};
for (const w of WEAPON_NAMES) {
  weapons[w] = POSE_NAMES.map((pose) => weaponParts(WEAPON_POSES[w][pose]));
}
const weaponTiles = bank.tiles.length;

function wholeEffect(e, freeY) {
  const lines = clean(grid(e.art), "effect");
  const parts = [];
  for (const [map, pal] of FX_MAP) {
    const at = { ax: e.cx, oy: e.cy, bandRow: 0, alignX: 0, pal, bank, freeY };
    parts.push(...sliceParts(layer(lines, map), at));
  }
  return parts;
}

function pieceEffect({ art, dx, dy, mirror }) {
  const lines = grid(art);
  const w = Math.max(...lines.map((l) => l.length));
  return wholeEffect({ art, cx: 0, cy: 0 }, false).map((p) => ({
    ...p,
    dx: dx + (mirror ? w - 8 - p.dx : p.dx),
    dy: dy + p.dy,
    attr: mirror ? p.attr ^ 0x40 : p.attr,
  }));
}

function effect(name) {
  const e = FX[name] ?? NEW_FX[name];
  if (!e) throw new Error(`effect ${name} is not drawn`);
  if (e.pieces) return e.pieces.flatMap(pieceEffect);
  if (e.weapon) {
    return weaponParts(e.weapon).map((p) => ({ ...p, dx: p.dx - e.cx, dy: p.dy - e.cy, attr: p.attr | FX_PALETTE }));
  }
  return wholeEffect(e, name.startsWith("DIGIT"));
}
const fxNames = [...FX_NAMES, ...NEW_FX_NAMES];
const fx = fxNames.map((name) => ({ name, parts: effect(name) }));

const used = new Set([
  ...Object.values(heads).flat(2), ...body.filter(Boolean).flatMap((f) => f.parts),
  ...Object.values(weapons).flat(2), ...fx.flatMap((e) => e.parts),
].map((p) => p.tile));
check(used.size === bank.tiles.length, "some tiles are drawn and never used");

const stageTiles = STAGES.map((s) => {
  const own = bank.copy();
  heads[s.head] = drawHead(s.head, own);
  if (s.pose) body[FRAME_NAMES.indexOf(s.pose)] = drawBody(s.pose, own);
  const n = own.tiles.length;
  check(n <= SLOTS * BANK_TILES, `${s.name} needs ${n} sprite tiles; the table holds 256`);
  return own.tiles;
});
const tilesFor = (head) => (stageHeads.includes(head) ? stageTiles[stageHeads.indexOf(head)] : bank.tiles);

const hands = body.map((f) => {
  check(f.name in HANDS, `body frame ${f.name} has no hand entry`);
  const h = HANDS[f.name];
  if (!h) return { name: f.name, dx: 0, dy: 0, pose: NO_WEAPON };
  const pose = POSE_NAMES.indexOf(h[2]);
  check(pose > 0, `hand of ${f.name} names an unknown pose ${h[2]}`);
  check((h[1] - f.head[1]) % 2 === 0, `hand of ${f.name} must be an even number of lines from the head anchor`);
  return { name: f.name, dx: h[0], dy: h[1], pose };
});

const withHead = (f, name) => [
  ...(f.mood === 0xff ? [] : heads[name][f.mood].map((p) => ({ ...p, dx: p.dx + f.head[0], dy: p.dy + f.head[1] }))),
  ...f.parts,
];
const ARMED_HEADS = HEAD_NAMES.filter((n) => n !== "WOK");
const LYING = new Set(["LAUNCHED", "TUMBLE", "DOWN"]);
const lineReport = body.map((f, i) => {
  const plain = Math.max(...HEAD_NAMES.map((n) => mostOnLine(withHead(f, n))));
  const slim = Math.max(...ARMED_HEADS.map((n) => mostOnLine(withHead(f, n))));
  const h = hands[i];
  const held = h.pose === NO_WEAPON ? [[]] : WEAPON_NAMES.map((w) => weapons[w][h.pose]);
  const armed = Math.max(...held.flatMap((parts) => ARMED_HEADS.map((n) =>
    mostOnLine([...withHead(f, n), ...parts.map((p) => ({ ...p, dy: p.dy + h.dy }))]))));
  check(slim <= (LYING.has(f.name) ? 5 : 4), `${f.name} puts ${slim} sprites on a line`);
  check(plain <= 6, `${f.name} with the boss's head puts ${plain} sprites on a line`);
  check(armed <= 5, `${f.name} with a weapon puts ${armed} sprites on a line`);
  return { name: f.name, slim, plain, armed };
});
for (const w of WEAPON_NAMES) {
  weapons[w].forEach((parts, i) => {
    const limit = POSE_NAMES[i] === "GROUND" || POSE_NAMES[i] === "FWD" ? 2 : 1;
    check(parts.length <= 3, `${w} ${POSE_NAMES[i]} has ${parts.length} parts`);
    check(mostOnLine(parts) <= limit, `${w} ${POSE_NAMES[i]} puts ${mostOnLine(parts)} sprites on a line`);
  });
}
const extent = (parts, axis) => [Math.min(...parts.map((p) => p[axis])), Math.max(...parts.map((p) => p[axis] + 8))];
for (const e of fx) {
  const lines = mostOnLine(e.parts);
  check(e.parts.length > 0, `effect ${e.name} is empty`);
  check(lines <= 4, `effect ${e.name} puts ${lines} sprites on a line`);
  if (e.name.startsWith("BURST")) {
    const [x0, x1] = extent(e.parts, "dx");
    const [y0, y1] = extent(e.parts, "dy");
    check(x1 - x0 <= 32 && y1 - y0 <= 24, `effect ${e.name} is ${x1 - x0}x${y1 - y0}; at most 32x24`);
  }
  if (e.name.startsWith("LBOMB")) {
    check(lines <= 2 && e.parts.length === 4, `effect ${e.name} must be 16x16 with at most 2 sprites on a line`);
  }
  if (e.name.startsWith("GO")) check(lines <= 3, `effect ${e.name} puts ${lines} sprites on a line`);
  const single = ["FLAME", "PUFF", "EMBER", "WISP"].includes(e.name);
  if (single) check(e.parts.length === 1, `effect ${e.name} must be one sprite`);
  if (e.name.startsWith("RING")) {
    check(lines <= 3, `effect ${e.name} puts ${lines} sprites on a line; the ring must be thin`);
    for (const f of body.filter((b) => b.name.startsWith("WHIRL"))) {
      const both = mostOnLine([...withHead(f, "BAO"), ...e.parts.map((p) => ({ ...p, dy: p.dy - 14 }))]);
      check(both <= 6, `${f.name} inside ${e.name} puts ${both} sprites on a line`);
    }
  }
}

const usage = `heads ${headTiles}, bodies ${bodyTiles - headTiles}, weapons ${weaponTiles - bodyTiles}, ` +
  `effects ${bank.tiles.length - weaponTiles}`;
console.log(`sprite tiles in every stage: ${bank.tiles.length} (${usage})`);
STAGES.forEach((s, i) => {
  const n = stageTiles[i].length;
  console.log(`  ${s.name}: ${n - bank.tiles.length} for ${s.head}, ${n} in all, ${256 - n} free`);
});
if (problems.length) {
  for (const p of problems) console.error(`make-spr: ${p}`);
  process.exit(1);
}

const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];
const blank = new Uint8Array(64);
const fullBank = (tiles) => Array.from({ length: BANK_TILES }, (_, i) => tiles[i] ?? blank);
function writeSheet(name, tiles) {
  const pixels = Array.from({ length: tiles.length / 2 }, () => new Uint8Array(128));
  tiles.forEach((t, i) => {
    const x0 = (i % 16) * 8;
    const y0 = Math.floor(i / 16) * 8;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) pixels[y0 + y][x0 + x] = t[y * 8 + x];
  });
  writeIndexed(join(ROOT, "assets", "chr", `${name}.png`), pixels, GREYS);
}
mkdirSync(join(ROOT, "assets", "chr"), { recursive: true });
writeSheet(COMMON_SHEET, stageTiles[0].slice(0, COMMON_TILES));
writeSheet(STAGE_SHEET, stageTiles.flatMap((tiles) => fullBank(tiles.slice(COMMON_TILES))));

const hex = (v) => `$${(v & 0xff).toString(16).padStart(2, "0")}`;
const bytes = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i += 16) out.push(`    .byte ${list.slice(i, i + 16).map(hex).join(",")}`);
  return out;
};
const partBytes = (parts) => [parts.length, ...parts.flatMap((p) => [p.dx, p.dy, p.tile, p.attr])];

const asm = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-spr.mjs.",
  "",
  '.include "chr.inc"',
  "",
  ".export _gfx_body, _gfx_body_big, _gfx_head, _gfx_fx, _gfx_fighter_cols",
  ".export _gfx_weapon, _gfx_hand, _gfx_hand_big, _gfx_spr_slots, _gfx_spr_pal",
  "",
  '.segment "RODATA"',
  "",
];
let size = 0;
const sizeOf = (list) => {
  size += list.length;
  return bytes(list);
};
function pointers(labels, entries) {
  const seen = new Map();
  for (const e of entries) {
    const k = e.data.join(",");
    if (!seen.has(k)) {
      seen.set(k, e.label);
      asm.push(`${e.label}:`, ...sizeOf(e.data));
    }
    e.at = seen.get(k);
  }
  asm.push(...labels.map((l) => `${l}:`), ...entries.map((e) => `    .addr ${e.at}`));
  size += entries.length * 2;
}

pointers(["_gfx_body", "_gfx_body_big"], body.map((f) => ({
  label: `fr_${f.name.toLowerCase()}`,
  data: [f.head[0], f.head[1], f.mood, ...partBytes(f.parts)],
})));
pointers(["_gfx_head"], HEAD_NAMES.flatMap((h) => heads[h].map((parts, m) => ({
  label: `hd_${h.toLowerCase()}_${m}`,
  data: partBytes(parts),
}))));
pointers(["_gfx_fx"], fx.map((e) => ({ label: `fx_${e.name.toLowerCase()}`, data: partBytes(e.parts) })));
pointers(["_gfx_weapon"], WEAPON_NAMES.flatMap((w) => weapons[w].map((parts, i) => ({
  label: `wp_${w.toLowerCase()}_${POSE_NAMES[i].toLowerCase()}`,
  data: partBytes(parts),
}))));
asm.push("_gfx_hand:", "_gfx_hand_big:");
for (const h of hands) asm.push(`${sizeOf([h.dx, h.dy, h.pose])[0].padEnd(24)}; ${h.name}`);

const COL_NAMES = ["BAO", "SKEWER", "TOFU", "WOK", "SKEWER2", "TOFU2", "CHILI", "MOCHI", "NOODLE", "SKEWER3", "TOFU3"];
asm.push("_gfx_fighter_cols:", ...sizeOf(COL_NAMES.flatMap((c) => FIGHTER_COLS[c])));
const symbol = (sheet) => `CHR_${sheet.toUpperCase().replace(/-/g, "_")}`;
asm.push("_gfx_spr_slots:");
for (const { name, stage } of SCREENS) {
  const row = [0, 1, 2].map((b) => `${symbol(COMMON_SHEET)}+${b}`);
  asm.push(`    .byte ${[...row, `${symbol(STAGE_SHEET)}+${stage}`].join(", ")} ; ${name}`);
}
size += SCREENS.length * SLOTS;
asm.push("_gfx_spr_pal:");
for (const { name, stage } of SCREENS) {
  const row = [...["BAO", ...STAGES[stage].thugs].map((c) => FIGHTER_COLS[c]), FX_PAL];
  asm.push(`${sizeOf(row.flatMap((c) => [0x0f, ...c]))[0]} ; ${name}`);
}
writeFileSync(join(ROOT, "src", "gfx_spr.s"), `${asm.join("\n")}\n`);

const enumList = (prefix, names, last) => {
  const lines = [];
  let line = "  ";
  for (const item of [...names.map((n) => `${prefix}${n}`), last]) {
    if (line.length + item.length + 2 > 110) {
      lines.push(line.trimEnd());
      line = "  ";
    }
    line += `${item}, `;
  }
  lines.push(line.trimEnd().replace(/,$/, ""));
  return ["enum {", ...lines, "};"];
};

const h = [
  "/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */",
  "/* Generated by art/make-spr.mjs. */",
  "",
  "#ifndef GFX_SPR_H",
  "#define GFX_SPR_H",
  "",
  "/* Parts: n, then n records of dx, dy (signed), tile, attr. attr low bits: 0 owner's palette, 3 FX palette.",
  "   Facing left, draw a part at anchor_x - dx - 8 with H toggled, and the head anchor at anchor_x - head_dx.",
  "   Put a fighter's head parts in the sprite list before its body parts: the earlier sprite wins an overlap. */",
  ...enumList("FR_", FRAME_NAMES, "FR_COUNT"),
  "/* Body frame: head_dx, head_dy, mood (0 normal, 1 hurt, 2 knocked out, $FF no head), then n and parts. */",
  "extern const unsigned char * const gfx_body[FR_COUNT];",
  "extern const unsigned char * const gfx_body_big[FR_COUNT];",
  "",
  ...enumList("HEAD_", HEAD_NAMES, "HEAD_COUNT"),
  "/* gfx_head[head * 3 + mood]: n and parts, relative to the head anchor (bottom centre of the neck). */",
  "extern const unsigned char * const gfx_head[HEAD_COUNT * 3];",
  "",
  ...enumList("FX_", fxNames, "FX_COUNT"),
  "extern const unsigned char * const gfx_fx[FX_COUNT];",
  "",
  ...enumList("COL_", COL_NAMES, "COL_COUNT"),
  "extern const unsigned char gfx_fighter_cols[COL_COUNT][3];",
  "",
  ...enumList("W_", WEAPON_NAMES, "W_COUNT"),
  ...enumList("WP_", POSE_NAMES, "WP_COUNT"),
  "/* gfx_weapon[w * WP_COUNT + pose]: n and parts, anchored at the grip; WP_GROUND at the middle of its lower",
  "   edge, on the ground line. The pin's parts say FX palette. The pan's say owner's palette: give it its holder's,",
  "   or 0 when it lies or flies. Drawn with palette 3 it turns red and yellow, which serves as its flash. */",
  "extern const unsigned char * const gfx_weapon[W_COUNT * WP_COUNT];",
  "/* The grip in each body frame: dx, dy from the body anchor, and the pose; read the pose as unsigned,",
  "   $FF is no weapon. Facing left the grip is at anchor_x - dx, and its parts mirror like any others.",
  "   List the weapon after its holder's head and body, so that the fist closes over the handle. */",
  "extern const signed char gfx_hand[FR_COUNT][3];",
  "extern const signed char gfx_hand_big[FR_COUNT][3];",
  "",
  "/* The 1 KB bank for each sprite slot: [0] title, [1..4] stages 1 to 4. The heads of Chili, Mochi, Noodle and",
  "   Wok, and the FR_POSE_ frames, are only in the banks of stages 1, 2, 3 and 4; the rest is in all of them. */",
  "extern const unsigned char gfx_spr_slots[5][4];",
  "/* The sprite half of the palette, same rows: Bao, the stage's Skewer, the stage's Tofu, effects. */",
  "extern const unsigned char gfx_spr_pal[5][16];",
  "",
  "#endif",
];
writeFileSync(join(ROOT, "src", "gfx_spr.h"), `${h.join("\n")}\n`);

console.log(`sprite tables: ${size} bytes`);
for (const r of lineReport) {
  if (r.plain > 3 || r.armed > 3) {
    console.log(`  ${r.name.padEnd(11)} on a line: ${r.slim}, with the boss's head ${r.plain}, armed ${r.armed}`);
  }
}
for (const e of fx) {
  const lines = mostOnLine(e.parts);
  if (lines > 2) console.log(`  ${e.name.padEnd(11)} on a line: ${lines}`);
}

if (previewAt) {
  const { writeSpritePreviews } = await import("./spr-previews.mjs");
  writeSpritePreviews(previewAt, { tiles: bank.tiles, tilesFor, heads, body, fx, weapons, hands });}

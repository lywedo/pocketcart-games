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
import { KEEP_ROWS, KEEP_VIEWS, keepSheet } from "./keepsakes.mjs";
import { ARM_TILES, THROWN_TILES } from "./live-places.mjs";
import { POSTS, postSheet } from "./posts.mjs";
import { LANTERN_PALS, titleSheet } from "./title-lantern.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const previewAt = args[0] === "--preview" ? resolve(args[1]) : null;

const COMMON_SHEET = "spr-fight";
const STAGE_SHEET = "spr-stage";
const TITLE_SHEET = "spr-title";
const WALK_SHEET = "spr-walk";
const CLEAR_SHEET = "spr-clear";
const BANK_TILES = 64;
const SLOTS = 4;
const COMMON_TILES = (SLOTS - 1) * BANK_TILES;
const FX_PALETTE = 3;
const TITLE_FAR = 2;
const CLEAR_FAR = 1;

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
  return own.tiles;
});
const tilesFor = (head) => (stageHeads.includes(head) ? stageTiles[stageHeads.indexOf(head)] : bank.tiles);

// The last slot holds the rival, what only a fight draws, and what is left over; the walk's bank has the GO arrow and
// the posts in place of the fight's tiles. The slot before it holds only what STAGE CLEAR can do without: its lantern
// takes that slot while the words are up.
const FIGHT_ONLY = /^(SKEWER|TOFU)-[01]$|^(IMPACT|SPARK|BURST|LBOMB|FLAME|PUFF|SWEAT)|^(HURT_|TAUNT)/;
const drawnBy = bank.tiles.map(() => []);
const note = (name, parts) => parts.forEach((p) => drawnBy[p.tile]?.push(name));
for (const [name, moods] of Object.entries(heads)) moods.forEach((parts, m) => note(`${name}-${m}`, parts));
body.forEach((f) => note(f.name, f.parts));
fx.forEach((e) => note(e.name, e.parts));
Object.values(weapons).flat().forEach((parts) => note("weapon", parts));
const onlyFor = (test) => bank.tiles.map((_, i) => i).filter((i) => drawnBy[i].every((n) => test.test(n)));
const goTiles = onlyFor(/^GO[01]$/);
const fightTiles = onlyFor(FIGHT_ONLY);
const MOVES = new RegExp(`^(${FRAME_NAMES.filter((n) => !/^(WIN|LAUNCHED|TUMBLE|DOWN|HURT_)/.test(n)).join("|")})$`);
const others = bank.tiles.map((_, i) => i).filter((i) => !goTiles.includes(i) && !fightTiles.includes(i));
const moves = onlyFor(MOVES).filter((i) => others.includes(i));
// The tiles of the weapons, then of crate and wave, go first: PocketCart's live solids write over them.
const armTiles = onlyFor(/^weapon$/);
const thrownTiles = onlyFor(/^(SHOCK\d|CRATE)$/);
check(armTiles.length === ARM_TILES, `the weapons have ${armTiles.length} tiles of their own, live-places.mjs says ${ARM_TILES}`);
check(thrownTiles.length === THROWN_TILES, `crate and wave have ${thrownTiles.length} tiles of their own, live-places.mjs says ${THROWN_TILES}`);
const solidTiles = [...armTiles, ...thrownTiles];
const needed = [...solidTiles, ...others.filter((i) => !moves.includes(i) && !solidTiles.includes(i))];
const CLEAR_AT = COMMON_TILES - BANK_TILES;
const steady = [...needed, ...moves];
check(needed.length <= CLEAR_AT, `STAGE CLEAR needs ${needed.length} tiles beside its lantern; ${CLEAR_AT} fit`);
const RIVAL_TILES = Math.max(...stageTiles.map((tiles) => tiles.length - bank.tiles.length));
const PROPS_AT = RIVAL_TILES + goTiles.length;
const TAIL_AT = BANK_TILES - (steady.length - COMMON_TILES);
const lastBank = (rival, middle) => {
  const out = Array.from({ length: BANK_TILES }, (_, i) => rival[i] ?? null);
  middle.forEach((t, i) => (out[RIVAL_TILES + i] = t));
  steady.slice(COMMON_TILES).forEach((i, n) => (out[TAIL_AT + n] = bank.tiles[i]));
  return out;
};
const tilePlace = new Map([
  ...steady.map((i, n) => [i, n < COMMON_TILES ? n : TAIL_AT + n]),
  ...goTiles.map((i, n) => [i, COMMON_TILES + RIVAL_TILES + n]),
  ...fightTiles.map((i, n) => [i, COMMON_TILES + RIVAL_TILES + n]),
]);
const placeOf = (tile) => tilePlace.get(tile) ?? COMMON_TILES + tile - bank.tiles.length;
const posts = STAGES.map((_, i) => postSheet(i));
const keeps = STAGES.map((_, i) => keepSheet(i));
const POST_ROOM = RIVAL_TILES + TAIL_AT - PROPS_AT;
const postSpot = (n) => (n < RIVAL_TILES ? n : n + goTiles.length);
posts.forEach((p, i) => check(p.tiles.length <= POST_ROOM, `${STAGES[i].name}: ${p.tiles.length} tiles for a post, ${POST_ROOM} fit`));
keeps.forEach((k, i) => check(k.tiles.length <= BANK_TILES, `${STAGES[i].name}: ${k.tiles.length} tiles for its lantern`));
check(steady.length >= COMMON_TILES, "a bank that never changes has empty tiles");
check(RIVAL_TILES + fightTiles.length <= TAIL_AT, `${RIVAL_TILES + fightTiles.length - TAIL_AT} fight tiles too many`);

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
    const limit = /^(GROUND|FWD|TURN\d)$/.test(POSE_NAMES[i]) ? 2 : 1;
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
console.log(`  only in a fight: ${fightTiles.length} and up to ${RIVAL_TILES} for a rival; ` +
  `${TAIL_AT - RIVAL_TILES - fightTiles.length} free; room for props in a walk or a cleared stage: ${TAIL_AT - PROPS_AT}`);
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
const rivals = stageTiles.map((tiles) => tiles.slice(bank.tiles.length));
writeSheet(COMMON_SHEET, steady.slice(0, COMMON_TILES).map((i) => bank.tiles[i]));
writeSheet(STAGE_SHEET, rivals.flatMap((own) => fullBank(lastBank(own, fightTiles.map((i) => bank.tiles[i])))));
writeSheet(WALK_SHEET, posts.flatMap(({ tiles }) => {
  const out = lastBank([], goTiles.map((i) => bank.tiles[i]));
  tiles.forEach((t, n) => (out[postSpot(n)] = t));
  return fullBank(out);
}));
writeSheet(CLEAR_SHEET, keeps.flatMap(({ tiles }) => fullBank(tiles)));
const lantern = titleSheet();
writeSheet(TITLE_SHEET, lantern.tiles.flatMap(fullBank));

const hex = (v) => `$${(v & 0xff).toString(16).padStart(2, "0")}`;
const bytes = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i += 16) out.push(`    .byte ${list.slice(i, i + 16).map(hex).join(",")}`);
  return out;
};
const partBytes = (parts) => [parts.length, ...parts.flatMap((p) => [p.dx, p.dy, placeOf(p.tile), p.attr])];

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
  const own = name === "title";
  const row = [0, 1, 2].map((b) => `${symbol(own ? TITLE_SHEET : COMMON_SHEET)}+${b}`);
  asm.push(`    .byte ${[...row, own ? `${symbol(TITLE_SHEET)}+3` : `${symbol(STAGE_SHEET)}+${stage}`].join(", ")} ; ${name}`);
}
size += SCREENS.length * SLOTS;
asm.push("_gfx_spr_pal:");
for (const { name, stage } of SCREENS) {
  const row = name === "title" ? LANTERN_PALS : [...["BAO", ...STAGES[stage].thugs].map((c) => FIGHTER_COLS[c]), FX_PAL];
  asm.push(`${sizeOf(row.flatMap((c) => [0x0f, ...c]))[0]} ; ${name}`);
}
writeFileSync(join(ROOT, "src", "gfx_spr.s"), `${asm.join("\n")}\n`);

// The title's lantern hangs on one cord sprite; each row below swings a little later than the one above.
const HOOK = { x: 128, line: 57 };
const CORD_ROW = { y: -8, x: -4, count: 1 };
const lanternRows = [CORD_ROW, ...lantern.rows.map((r) => ({ ...r, y: r.y - lantern.rows[0].y }))];
const TASSEL_ROW = 9;
const lag = (i) => (i < TASSEL_ROW ? i : TASSEL_ROW + (i - TASSEL_ROW) * 3);
const hold = (view) => {
  const off = Math.min(view, lantern.views.length - view);
  return off < 2 ? 9 : off < 4 ? 6 : 3;
};
const viewBytes = ({ cells }) => [lantern.extras.CORD, FX_PALETTE, ...cells.flatMap((c) => [c.tile, c.attr])];
const titleAsm = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-spr.mjs. The title's lantern: rows of sprites from the cord down, then every view's",
  "; tiles and attributes in the same order.",
  "",
  '.include "chr.inc"',
  '.include "gfx_title.inc"',
  "",
  ".export tl_x, tl_y, tl_count, tl_lag, tl_hold, tl_bank, tl_views",
  "",
  '.segment "RODATA"',
  "",
  "tl_x:", ...bytes(lanternRows.map((r) => HOOK.x + r.x)),
  "tl_y:", ...bytes(lanternRows.map((r) => HOOK.line - CORD_ROW.y + r.y - 1)),
  "tl_count:", ...bytes(lanternRows.map((r) => r.count)),
  "tl_lag:", ...bytes(lanternRows.map((_, i) => lag(i))),
  "tl_hold:", ...bytes(lantern.views.map((_, v) => hold(v))),
  "tl_bank:", ...lantern.views.map((v) => `    .byte ${symbol(TITLE_SHEET)}+${v.bank}`),
  "",
  `.segment "FAR${TITLE_FAR}"`,
  "",
  "tl_views:", ...lantern.views.flatMap((v) => bytes(viewBytes(v))),
];
writeFileSync(join(ROOT, "src", "gfx_title.s"), `${titleAsm.join("\n")}\n`);

const wordOf = (name, i, v) => `${name}_${i}_${v}`;
const headAt = COMMON_TILES;
const POST_LINE = 96;
const POST_PAL = 1;
const heads3d = posts.flatMap(({ views }) => views);
const headDys = [...new Set(heads3d.flat().map((p) => p.dy))];
check(heads3d.flat().length <= 256, `${heads3d.flat().length} sprites in all views of the posts' heads, 256 fit`);
check(headDys.every((dy) => dy % 2 === 0), "a post's head must start on an even line");
const propAsm = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-spr.mjs. The posts of the walk: ps_from says where each view of a head starts in the four",
  "; tables after it. Then STAGE CLEAR's lanterns.",
  "",
  '.include "chr.inc"',
  "",
  ".export ps_from, ps_x, ps_y, ps_tile, ps_attr, ps_pole, ps_cols, kp_x, kp_count, kp_views",
  "",
  '.segment "RODATA"',
  "",
  "ps_from:", ...bytes([0, ...heads3d.map((_, i) => heads3d.slice(0, i + 1).flat().length)]),
  "ps_x:", ...bytes(heads3d.flat().map((p) => p.dx)),
  "ps_y:", ...bytes(heads3d.flat().map((p) => POST_LINE + p.dy - 1)),
  "ps_tile:", ...bytes(heads3d.flat().map((p) => headAt + postSpot(p.tile))),
  "ps_attr:", ...bytes(heads3d.flat().map((p) => p.attr | POST_PAL)),
  "ps_pole:", ...bytes(posts[0].pole.map((t) => headAt + postSpot(t.tile))),
  "ps_cols:", ...POSTS.flatMap(({ colours }) => bytes(colours)),
  "kp_x:", ...bytes(KEEP_ROWS.map((r) => r.x + HOOK.x)),
  "kp_count:", ...bytes(KEEP_ROWS.map((r) => r.count)),
  "kp_views:", ...STAGES.map((_, i) => `    .addr ${wordOf("kp", i, 0)}`),
  "",
  `.segment "FAR${CLEAR_FAR}"`,
  "",
  ...keeps.flatMap(({ views }, i) => [
    `${wordOf("kp", i, 0)}:`,
    ...views.flatMap((cells) => bytes(cells.flatMap((c) => [CLEAR_AT + c.tile, c.attr]))),
  ]),
];
posts.forEach(({ pole }) => pole.forEach((t, n) => {
  if (t.tile !== posts[0].pole[n].tile) throw new Error("every stage's post must start with the same two tiles");
}));
writeFileSync(join(ROOT, "src", "gfx_props.s"), `${propAsm.join("\n")}\n`);
const titleInc = {
  TL_ROWS: lanternRows.length,
  TL_VIEWS: lantern.views.length,
  TL_VIEW_BYTES: viewBytes(lantern.views[0]).length,
  TL_FAR_BANK: TITLE_FAR,
  TL_GLINT0: lantern.extras.GLINT0,
  TL_GLINT1: lantern.extras.GLINT1,
  TL_GLINT_PAL: FX_PALETTE,
  PP_LINE: POST_LINE,
  PP_HEAD_TOP: POST_LINE + Math.min(...headDys),
  PP_HEAD_END: POST_LINE + Math.max(...headDys) + 8,
  PP_HEAD_WIDE: Math.max(...heads3d.flatMap((parts) => headDys.map((dy) => parts.filter((p) => p.dy === dy).length))),
  KP_ROWS: KEEP_ROWS.length,
  KP_VIEWS: KEEP_VIEWS,
  KP_VIEW_BYTES: keeps[0].views[0].length * 2,
  KP_FAR_BANK: CLEAR_FAR,
};
writeFileSync(join(ROOT, "src", "gfx_title.inc"), [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-spr.mjs. Names for src/title.s, src/props.s and src/render.s.",
  "",
  ...Object.entries(titleInc).map(([k, v]) => `${k.padEnd(14)} = ${v}`),
  "",
].join("\n"));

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

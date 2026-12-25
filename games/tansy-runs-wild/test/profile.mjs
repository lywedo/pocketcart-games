#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Runs the ROM in Mesen and prints the cycles of each module and the busiest frame.
// Usage: profile.mjs [heavy | <a run in gates.json>] [--frames n] [--all]    heavy fills the grey stage by pokes.

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { padLatch } from "./drivers.mjs";
import { cheatCodes } from "./state.mjs";

const FRAME = 29780;
const HEAVY_GATE = 23500;
const RUN_GATE = 28500;
const [SPLIT, LAST_SPLIT] = [79, 67];
const SONG = 1700;
const NO_SOUND = 200;
const SETTLE = 120;
const HEAVY = { foes: 5, seeds: 6, shots: 5, wanted: 40, jobs: 2, queue: 50 };
const WANTED_MOST = 43;

const HERE = dirname(fileURLToPath(import.meta.url));
const GAME = join(HERE, "..");
const args = process.argv.slice(2);
const option = args.indexOf("--frames");
const frames = option < 0 ? 1500 : Number(args.splice(option, 2)[1]);
const all = args.includes("--all");
const name = args.find((arg) => !arg.startsWith("--")) ?? "heavy";
const heavy = name === "heavy";

const fail = (message) => {
  console.error(`profile: ${message}`);
  process.exit(2);
};

let folder = GAME;
const helper = () => join(folder, "pocketcart-game-maker", "tools", "lib", "mesen.mjs");
while (!existsSync(helper())) {
  if (dirname(folder) === folder) fail("the folder pocketcart-game-maker was not found beside or above this game");
  folder = dirname(folder);
}
const { HOLD_LUA, MESEN_MISSING, cheatLua, findMesen, runMesen } = await import(pathToFileURL(helper()));

const rom = join(GAME, "build", "tansy-runs-wild.nes");
if (!existsSync(rom)) fail("build/tansy-runs-wild.nes is missing; run tools/build.mjs first");
const listing = readFileSync(rom.replace(/nes$/, "lbl"), "utf8");
const labels = new Map([...listing.matchAll(/^al ([0-9A-F]+) \.(\S+)/gm)].map(([, at, label]) => [label, parseInt(at, 16)]));
const at = (label) => labels.get(label) ?? fail(`build/tansy-runs-wild.lbl has no ${label}`);
const engine = readFileSync(join(GAME, "src", "engine.h"), "utf8");
const named = (word) => Number(new RegExp(`#define ${word}\\s+(\\w+)`).exec(engine)?.[1] ?? fail(`engine.h has no ${word}`));

const MARKS = [
  "_hero_step", "_shots_step", "_things_step", "_foes_think", "_foes_move", "_special_step", "_boss_step", "_hits_step", "_plants_step",
  "_scroll_step", "_pc_split_begin", "_draw_all", "bits_draw", "_hud_step", "_pc_frame", "_snd_update",
];
const [NMI, IRQ, ROOTS] = [MARKS.length, MARKS.length + 1, MARKS.length + 2];
const [HERO, WAIT] = [MARKS.indexOf("_hero_step"), MARKS.indexOf("_pc_frame")];

const BITS = { a: 128, b: 64, select: 32, start: 16, up: 8, down: 4, left: 2, right: 1 };
const bitsOf = (hold) => hold.reduce((sum, button) => sum | (BITS[button] ?? fail(`unknown button ${button}`)), 0);
function recorded(run) {
  const { runs } = JSON.parse(readFileSync(join(HERE, "gates.json"), "utf8"));
  const { steps, cheats = [] } = runs.find((r) => r.name === run) ?? fail(`gates.json has no run "${run}"; it has ${runs.map((r) => r.name).join(", ")}`);
  const latch = padLatch();
  const held = steps.flatMap(({ frames: n, hold = [] }) => Array.from({ length: n ?? 0 }, () => [1, latch(bitsOf(hold))]));
  return { pads: held, codes: cheatCodes(cheats).codes };
}
const { pads, codes } = heavy ? { pads: [[40, 0], [4, BITS.start], [frames, bitsOf(["right", "b"])]], codes: [] } : recorded(name);

// Keeps five enemies, five enemy shots and four changed blocks in play on the grey stage: what is gone comes back.
const crowd = () => {
  const put = (label, value, by = "i") => `poke(${at(label)} + ${by}, ${value})`;
  const get = (label, by = "i") => `peek(${at(label)} + ${by})`;
  return `
local FOES = { ${[["SNIPS", 0], ["ROLLY", 0], ["WHIRR", 70], ["MAGPIE", 50], ["NIBS", 0]].map(([kind, up]) => `{${named(`FOE_${kind}`)},${up}}`).join(",")} }
local stuck, was = 0, 0
local function surface(x)
  for row = 0, 7 do
    local number = ${get("map_ring", "((x >> 4) & 31) * 8 + row")}
    if ${get("_stage_block", "number + ACT")} & 0x80 ~= 0 then return 96 + row * 16 end
  end
  return 192
end
local function fill()
  local c = ${get("_cam_x", 0)} + 256 * ${get("_cam_x", 1)}
  local x = ${get("_hero_x", 0)}
  stuck = x == was and stuck + 1 or 0
  was = x
  if stuck > 12 or ${get("_hero_y", 0)} > 224 then ${put("_hero_y", 64, 0)} stuck = 0 end
  ${put("_hero_safe", 0, 0)}
  ${put("_seed", named("SEED_MUSTARD"), 0)}
  for i = 0, 4 do
    local kind, up = FOES[i + 1][1], FOES[i + 1][2]
    local fx = ${get("_foe_xl")} + 256 * ${get("_foe_xh")}
    if ${get("_foe_kind")} ~= kind or fx < c + 8 or fx > c + 250 then
      fx = c + 150 + i * 20
      ${put("_foe_kind", "kind")}
      ${put("_foe_st", named("FS_WALK"))}
      ${put("_foe_flags", get("_foe_tab", `kind + ${named("FT_FLAGS")}`))}
      ${put("_foe_xl", "fx & 255")}
      ${put("_foe_xh", "fx >> 8")}
      ${put("_foe_y", "surface(fx) - up")}
      ${put("_foe_vyl", 0)}
      ${put("_foe_vyh", 0)}
      ${put("_foe_face", 1)}
      ${put("_foe_vxl", `-${get("_foe_tab", `kind + ${named("FT_SPEED_LO")}`)} & 255`)}
      ${put("_foe_vxh", 255)}
      ${put("_foe_pic", 0)}
    end
    ${put("_foe_hp", 100)}
    if ${get("_fshot_on")} == 0 then
      local sx = c + 250 - i * 9
      ${put("_fshot_on", 1)}
      ${put("_fshot_kind", "i + 1")}
      ${put("_fshot_t", 0)}
      ${put("_fshot_x", "sx & 255", "i * 2")}
      ${put("_fshot_x", "sx >> 8", "i * 2 + 1")}
      ${put("_fshot_y", "40 + i * 24")}
      ${put("_fshot_vx", 256 - 24)}
      ${put("_fshot_vy", 1)}
    end
  end
  for n = 0, 1 do ${put("_stage_block", 1, "CYCLES + n * 16 + 3")} end
  local job = ${get("job_in", 0)}
  for n = 1, 4 do
    if (job + 1) & 31 ~= ${get("job_out", 0)} then
      ${put("job_at", "((c >> 4) + n * 3 & 31) * 8 + n", "job")}
      ${put("job_square", 1, "job")}
      job = (job + 1) & 31
    end
  end
  ${put("job_in", "job", 0)}
end`.replaceAll("ACT", tables("SB_ACT")).replaceAll("CYCLES", tables("SB_CYCLES"));
};
function tables(word) {
  const text = readFileSync(join(GAME, "src", "gen_data.h"), "utf8");
  return new RegExp(`#define ${word}\\s+(\\d+)`).exec(text)?.[1] ?? fail(`gen_data.h has no ${word}`);
}

const scratch = mkdtempSync(join(tmpdir(), "tansy-profile-"));
const out = join(scratch, "marks.bin");
const more = {
  _hero_step: `count(${at("_shot_on")}, 6), count(${at("_fshot_on")}, 5), count(${at("_foe_kind")}, 6), peek(${at("job_out")}), peek(${at("_pc_lag")})`,
  _pc_frame: `sprites(), peek(${at("_pc_vbuf_len")}), peek(${at("_pc_pal_dirty")}), peek(${at("job_out")}), dropped()`,
};
const lua = `${HOLD_LUA}
local out = io.open("${out}", "wb")
local mem = emu.memType.nesDebug
local function peek(a) return emu.read(a, mem) end
local function poke(a, v) emu.write(a, v, mem) end
local pads = { ${pads.map(([n, pad]) => `{${n},${pad}}`).join(",")} }
local step, left, pad = 1, pads[1][1], 0
${heavy ? crowd() : "local function fill() end"}
local function mark(id, a, b, c, d, e)
  out:write(string.pack("<BI4BBBBB", id, emu.getState()["cpu.cycleCount"] & 0xffffffff, a or 0, b or 0, c or 0, d or 0, e or 0))
end
local function count(from, n)
  local sum = 0
  for i = from, from + n - 1 do if peek(i) ~= 0 then sum = sum + 1 end end
  return sum
end
local function sprites()
  local n = 0
  for i = 0, 252, 4 do if peek(${at("_pc_oam")} + i) < 239 then n = n + 1 end end
  return n
end
local before = 0
local function dropped()
  local sum = 0
  for i = 0, 3 do sum = sum + peek(${at("_drop_part")} + i) end
  local n = sum - before & 255
  before = sum
  return n
end
${cheatLua(codes)}
emu.addEventCallback(function() hold(pad, 0) end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  while pads[step] and left == 0 do step = step + 1; left = pads[step] and pads[step][1] or 0 end
  if not pads[step] then out:close(); emu.stop(0); return end
  pad = pads[step][2]
  left = left - 1
end, emu.eventType.startFrame)
${MARKS.map((label, id) => `emu.addMemoryCallback(function() ${id === HERO ? "fill() " : ""}mark(${id}${more[label] ? `, ${more[label]}` : ""}) end, emu.callbackType.exec, ${at(label)})`).join("\n")}
emu.addMemoryCallback(function() mark(${NMI}) end, emu.callbackType.exec, peek(0xfffa) + 256 * peek(0xfffb))
emu.addMemoryCallback(function() mark(${IRQ}) end, emu.callbackType.exec, peek(0xfffe) + 256 * peek(0xffff))
emu.addMemoryCallback(function() mark(${ROOTS}) end, emu.callbackType.exec, ${at("_seed_landed")})
`;

let marks;
try {
  const mesen = findMesen();
  if (!mesen) fail(MESEN_MISSING);
  const done = runMesen(mesen, rom, lua, { seconds: 300, files: true });
  if (done.status !== 0) fail(`Mesen stopped with ${done.status}: ${done.error ?? ""} ${done.output.slice(-1500)}`);
  marks = readFileSync(out);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

// A game frame runs from its vertical blank to the call of pc_frame. Splits are taken out of the module they fell into.
const SIZE = 10;
const games = [];
let game = null;
let current = WAIT;
let from = 0;
for (let i = 0; i + SIZE <= marks.length; i += SIZE) {
  const id = marks[i];
  const cycle = marks.readUInt32LE(i + 1);
  const seen = marks.subarray(i + 5, i + SIZE);
  if (id === IRQ) {
    if (!game) continue;
    game.splits++;
    if (current !== WAIT) game.spent[current] -= SPLIT;
    continue;
  }
  if (id === ROOTS) {
    if (game) game.landed = true;
    continue;
  }
  if (id === NMI) {
    if (current !== WAIT) continue;
    if (game?.played) games.push(game);
    game = { spent: new Array(MARKS.length + 1).fill(0), splits: 0 };
  } else {
    if (!game || current === WAIT) continue;
    game.spent[current] += (cycle - from) >>> 0;
    if (id === HERO) {
      [game.seeds, game.shots, game.foes, game.jobs, game.lag] = seen;
      game.played = true;
    }
    if (id === WAIT) {
      [game.sprites, game.queue, game.cycle] = seen;
      game.jobs = (seen[3] - game.jobs) & 31;
      game.dropped = seen[4];
      game.wanted = game.sprites + game.dropped;
    }
  }
  current = id;
  from = cycle;
}

const of = (...list) => (g) => list.reduce((sum, label) => sum + g.spent[label === "nmi" ? NMI : MARKS.indexOf(label)], 0);
const ROWS = [
  ["Vertical blank and pc_frame", 2600, of("nmi")],
  ["Splits", 383, (g) => Math.max(0, g.splits * SPLIT - (SPLIT - LAST_SPLIT))],
  ["Split list", 680, of("_pc_split_begin")],
  ["Column part, tile jobs, clocks", 1500, of("_scroll_step")],
  ["Tansy", 3200, of("_hero_step")],
  ["Camera and all shots", 1670, of("_shots_step")],
  ["Hits, both ways", 1300, of("_hits_step")],
  ["Enemy movement", 1400, of("_foes_move")],
  ["Plants, specials, boss", 250, of("_special_step", "_boss_step", "_plants_step")],
  ["List of things", 200, of("_things_step")],
  ["Drawing without bits", 8360, of("_draw_all")],
  ["Bits", 300, of("bits_draw")],
  ["Status strip", 150, of("_hud_step")],
  ["Sound and main loop", 2200, of("_snd_update")],
];
const thinking = of("_foes_think");
const settled = games.slice(heavy ? SETTLE : 0);
if (!settled.length) fail("the game never came to a play frame");
const silent = settled.every((g) => of("_snd_update")(g) < NO_SOUND);
const total = (g) => ROWS.reduce((sum, [, , cost]) => sum + cost(g), silent ? SONG : 0);
const whole = (g) => total(g) + thinking(g);
const full = (g) => g.wanted <= WANTED_MOST && Object.entries(HEAVY).every(([what, least]) => g[what] >= least);
const busiest = (list, cost) => list.reduce((best, g) => (cost(g) > cost(best) ? g : best));

function show(title, g) {
  const line = (label, ...numbers) => console.log(`  ${label.padEnd(33)}${numbers.map((n) => String(n).padStart(13)).join("")}`);
  console.log(`\n${title}: ${g.foes} enemies, ${g.seeds} seeds, ${g.shots} enemy shots,`);
  console.log(`  ${g.sprites} sprites drawn and ${g.dropped} dropped,`);
  console.log(`  ${g.queue} bytes in the queue, ${g.jobs} changed blocks, palette ${g.cycle ? "sent" : "not sent"}`);
  line("module", "measured", "SPEC, high", "most seen");
  for (const [label, estimate, cost] of ROWS) line(label, cost(g), estimate, Math.max(...settled.map(cost)));
  if (silent) line("A song, until there is sound", SONG);
  line("Total without thinking", total(g), ROWS.reduce((sum, [, n]) => sum + n, 0));
  line("Enemy thinking", thinking(g), 1800);
}

console.log(`${name}: ${settled.length} play frames, late frames ${settled.at(-1).lag}`);
let passed;
if (heavy) {
  const wanted = settled.filter((g) => full(g) && !g.landed);
  const landing = settled.filter((g) => full(g) && g.landed);
  if (!wanted.length) {
    show("No frame held everything. The busiest", busiest(settled, total));
    fail(`no frame had ${JSON.stringify(HEAVY)}`);
  }
  const sorted = wanted.map(total).sort((a, b) => a - b);
  show(`The heavy frame, busiest of ${wanted.length}`, busiest(wanted, total));
  if (all) {
    show("The busiest frame of all", busiest(settled, total));
    console.log("\nEvery heavy frame: sprites drawn, dropped, cycles of drawing, total");
    for (const g of wanted) console.log(`  ${g.sprites} ${g.dropped} ${of("_draw_all", "bits_draw")(g)} ${total(g)}`);
  }
  console.log(`\nHeavy frames without thinking: middle ${sorted[sorted.length >> 1]}, most ${sorted.at(-1)}; the gate is ${HEAVY_GATE}`);
  if (landing.length) console.log(`A seed that takes root in the same frame, with plants.c: most ${Math.max(...landing.map(total))}`);
  console.log(`The busiest frame of all ${settled.length}: ${total(busiest(settled, total))}`);
  passed = sorted.at(-1) <= HEAVY_GATE;
} else {
  const best = busiest(settled, whole);
  show("The busiest frame", best);
  console.log(`\nWith thinking ${whole(best)} of ${FRAME}; the gate is ${RUN_GATE}`);
  passed = whole(best) <= RUN_GATE;
}
console.log(passed ? "Passed." : "Over the gate.");
process.exit(passed ? 0 : 1);

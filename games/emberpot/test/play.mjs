#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Plays stages with a script through PocketCart's test interface; SPEC.md section 9.2. A recorder, never a proof.
// Run it from the game maker's folder: ./pcart node <game>/test/play.mjs [options]

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  CELLS, G, HIGH, KINDS, LevelError, NO_WAY, STEP, WIDE, cellAt, distances, gateCells, inside, readStages, readTuning, stageId, stageNumber,
} from "../art/make-levels.mjs";

const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const HERE = join(GAME, "test");
const USAGE = `usage: play.mjs [--stage 1-1,1-2] [--player good,human,never-bakes,novice,beginner,holds-b,ring,idle]
                [--opening 0,1,2] [--no-bake | --both]
                [--limit frames] [--jobs n] [--out folder] [--code 03FF:{stage}] [--film frames] [--talk]
                [--delay frames] [--notice frames] [--pause frames between two shots]
       play.mjs --record all | <run>[,<run>]     plays the recorded runs again and writes them into test/gates.json`;
const TITLE_FRAMES = 60;
const MAIN_MEMORY = 0x800;
/** delay: frames between seeing and doing. notice: frames before a jar is reached at which an enemy is first seen. */
const PLAYERS = {
  good: { look: true, delay: 0 },
  human: { look: false, delay: 14 },
  "never-bakes": { look: false, delay: 14, bake: false },
  novice: { look: false, delay: 36, notice: 100, pause: 40 },
  beginner: { look: false, delay: 30, notice: 130, pause: 20 },
  "holds-b": { look: false, delay: 0 },
  ring: { look: false, delay: 14 },
  idle: { look: false, delay: 0 },
};
/** In a closed room all openings end in the same place, so each one is a little slower too. */
const varied = (own, opening) => ({ ...own, delay: own.delay && own.delay + (opening % 5) * 2 });
const SHELF_CHEAT = "03FC:01";
const FULL_SPEED = 60;
const STAGES = 18;
const BY_HAND = ["boot"];

const count = (codes, code) => codes.filter((c) => c === code).length;
const tally = (codes) => Object.fromEntries([...new Set(codes)].sort((a, b) => a - b).map((code) => [code, count(codes, code)]));
const inOrder = (codes, ...wanted) => wanted.reduce((at, code) => (at < 0 ? at : codes.indexOf(code, at) + 1 || -1), 0) >= 0;
const same = (codes, ...wanted) => codes.join() === wanted.join();
/** Frames, buttons, and a shot's name. They count from the start of play, so longer cards do not spoil them. */
const PRESSES = {
  "first-20": [
    [104, [], "two-buttons"], [2, ["b"]], [28, [], "plug-baked"], [2, ["b"]], [28, [], "plug-cracked"], [2, ["b"]], [28, [], "lane-open"],
    [120, [], "beetle-at-the-gate"], [60, [], "beetle-in-the-lane"], [42, [], "beetle-on-the-shards"], [2, ["b"]], [3, [], "beetle-hit"], [21, [], "wave-over"],
    [14, ["up"]], [4, ["left"]], [2, ["a"]], [30, [], "clay-taken"], [14, ["down"]], [4, ["left"]], [2, ["a"]], [30, [], "clay-set"],
    [2, ["b"]], [380, [], "next-wave"],
  ],
  wall: [
    [54, [], "plug-wet"], [2, ["b"]], [18, [], "plug-baked"], [2, ["b"]], [18, [], "plug-cracked"],
    [14, ["up"]], [4, ["left"]], [2, ["a"]], [14, [], "clay-scooped"], [14, ["down"]], [4, ["left"]], [2, ["a"]], [46, [], "plug-patched"],
  ],
  clay: [
    [34, []], [2, ["a"]], [8, []], [14, ["up"]], [4, ["left"]], [2, ["a"]], [6, []],
    [13, ["left"]], [2, ["a", "left"]], [14, ["left"]], [2, ["a", "left"]], [14, ["left"]], [2, ["a", "left"]], [10, [], "five-lumps"],
    [14, ["left"]], [2, ["a", "left"]], [10, [], "sixth-refused"], [4, ["right"]], [2, ["a"]], [55, [], "one-set"],
  ],
  carry: [
    [34, []], [30, ["right"]], [2, ["a"]], [14, [], "jar-on-lid"], [30, ["b"], "no-ember"], [14, ["up"]], [2, ["left"]], [2, ["a"]], [86, [], "new-stand"],
  ],
};
const presses = (name) => ({ scene: "fixedPresses", presses: PRESSES[name] });
const ON_LID = 4;
const DISH = 6;
/** Stage by stage, the name of one shot in the thick of it. */
const PORTRAITS = { "1-5": "carp-pool", "1-6": "slap", "2-3": "ring-of-water", "3-5": "nine-vents" };
const PLAYS = { player: "human", scene: null, shots: true, portraits: PORTRAITS, ...PLAYERS.human };
const [RED, BLACK, ICE] = [1, 2, 3];
const RED_EMBERS = 4;
const LAST_ROOM = "3-5";
/** Frames of the run lose-jars. */
const LOSE_JARS = 2160;
const glazePot = (kind, from, potNumber) => ({ scene: "glaze", kind, from, potNumber });
const glazeClaims = (codes) => ({ "one glaze is taken": count(codes, 0x17) === 1 });
const FIRST_STAGE = "1-1";
const habit = (who, from, claims) => ({
  options: { scene: "habit", who, ...(from === FIRST_STAGE ? {} : { from }) },
  claims: (codes, { measured, stage }) => ({ [`is played in ${from}`]: stage === from, ...claims(measured), "one of them is beaten": measured.beaten }),
});
const [DIM, CLEAR, FIRST_TINT, LAST_TINT] = [7, 8, 16, 19];
const JAR_MOVES = [0x12, 0x13, 0x14];
/** Jars still come home in the second between a win and its card. */
const endsWith = (codes, ...wanted) => same(codes.filter((code) => !JAR_MOVES.includes(code)).slice(-wanted.length), ...wanted);
const fightClaims = (codes) => ({ "the Cat gives up and the stage is won": endsWith(codes, 0x18, 0x11) && !codes.includes(0x04) });
const dishClaims = (codes) => ({ "wins six stages, the last against the Cat": count(codes, 0x11) === DISH && count(codes, 0x18) === 1 && !codes.includes(0x04) });
const darkEnds = (effects) => count(effects, DIM) === 1 && effects.every((code, i) => code !== DIM || effects.slice(i + 1).find((next) => next === CLEAR || (next >= FIRST_TINT && next <= LAST_TINT)) === CLEAR);
/** The claims of SPEC.md 9.1: a run that breaks one is not written. */
const RECORDED = {
  "first-20": {
    options: presses("first-20"),
    claims: (codes, { measured }) => ({
      "one wall baked, one wave beaten, no jar taken": same(codes, 0x01, 0x02, 0x19, 0x10),
      "the lane is open before the beetle comes": measured["lane-open"].plug === G.SHARDS || measured["lane-open"].plug === G.FLOOR,
    }),
  },
  wall: {
    options: presses("wall"),
    claims: (codes, { measured }) => ({
      "one wall baked, nothing else": same(codes, 0x01, 0x02, 0x19),
      "wet, baked, cracked, patched": [measured["plug-wet"], measured["plug-baked"], measured["plug-cracked"], measured["plug-patched"]].map(({ plug }) => plug)
        .join() === [G.WET, G.BAKED, G.CRACKED, G.BAKED].join(),
      "the patch costs one lump": measured["clay-scooped"].lumps === measured["plug-patched"].lumps + 1,
    }),
  },
  clay: {
    options: presses("clay"),
    claims: (codes, { measured }) => ({
      "no event": same(codes, 0x01, 0x02),
      "carries five lumps, not six": measured["five-lumps"].lumps === 5 && measured["sixth-refused"].lumps === 5,
      "sets one": measured["one-set"].lumps === 4,
    }),
  },
  carry: {
    options: presses("carry"),
    claims: (codes, { measured }) => ({
      "no event, so no ember while a jar is on the lid": same(codes, 0x01, 0x02),
      "a jar goes on the lid": measured["jar-on-lid"].jars.includes(ON_LID),
      "it stands in another place": !measured["new-stand"].jars.includes(ON_LID) && measured["new-stand"].away === 1,
    }),
  },
  pause: {
    options: { scene: "pause" },
    claims: (codes, { measured }) => ({
      "no event": same(codes, 0x01, 0x02),
      "silent while paused": measured.swing < 0.01,
      "the same game goes on": measured.goesOn,
    }),
  },
  mark: {
    options: { scene: "nothing", from: "3-1", wrongFirst: true },
    claims: (codes, { stage }) => ({ "a wrong mark is refused, the right one opens 3-1": same(codes, 0x01, 0x02) && stage === "3-1" }),
  },
  "lose-pot": {
    options: { scene: "losePot", shelf: stageNumber(LAST_ROOM) },
    cheats: ["open-shelf", "stuck-jars"],
    claims: (codes, { stage }) => ({
      "is played in 3-5": stage === LAST_ROOM,
      "breaks four times, is mended three times": count(codes, 0x15) === 4 && count(codes, 0x16) === 3,
      "no jar is taken": !codes.includes(0x12) && !codes.includes(0x13),
      "is lost with the last break, then starts again": count(codes, 0x04) === 1 && codes[codes.lastIndexOf(0x15) + 1] === 0x04 && codes.at(-1) === 0x02,
    }),
  },
  "cheat-iron-pot": {
    replay: "lose-pot",
    cheats: ["open-shelf", "stuck-jars", "iron-pot"],
    claims: (codes) => ({ "never breaks and is not lost": !codes.includes(0x15) && !codes.includes(0x16) && !codes.includes(0x04) && codes.includes(0x02) }),
  },
  "cheat-stuck-jars": {
    options: { scene: "untilWon", atLeast: 2 * LOSE_JARS },
    cheats: ["stuck-jars"],
    claims: (codes) => ({ "no jar is taken and the stage is won with no press": !codes.includes(0x12) && !codes.includes(0x13) && codes.includes(0x11) }),
  },
  "cheat-endless-clay": {
    options: { scene: "sixWalls" },
    cheats: ["endless-clay"],
    claims: (codes, { measured, frames }) => ({
      "no event": same(codes, 0x01, 0x02),
      [`six walls within 290 frames: ${measured.walls} in ${frames}`]: measured.walls === 6 && frames <= 290,
      "still carries five lumps": measured.lumps === 5,
    }),
  },
  "cheat-always-red": {
    options: { scene: "alwaysRed" },
    cheats: ["always-red"],
    claims: (codes, { measured }) => ({
      "one wall baked, no glaze taken": same(codes, 0x01, 0x02, 0x19),
      [`four embers fly at once: ${measured.embers}`]: measured.embers === RED_EMBERS,
    }),
  },
  "cheat-open-shelf": {
    options: { scene: "nothing", shelf: 2, cardShot: "card-of-1-3" },
    cheats: ["open-shelf"],
    claims: (codes, { stage }) => ({ "Right, Right and Start open 1-3": same(codes, 0x01, 0x02) && stage === "1-3" }),
  },
  "glaze-red": {
    options: glazePot("red", "1-5", 0),
    claims: (codes, { measured }) => ({
      ...glazeClaims(codes),
      [`four embers fly at once: ${measured.embers}`]: measured.glaze === RED && measured.embers === RED_EMBERS,
    }),
  },
  "glaze-black": {
    options: glazePot("black", "2-2", 0),
    claims: (codes, { measured }) => ({ ...glazeClaims(codes), "one ember breaks a wall": measured.glaze === BLACK && measured.broken }),
  },
  "glaze-ice": {
    options: glazePot("ice", "2-4", 0),
    claims: (codes, { measured }) => ({
      ...glazeClaims(codes),
      [`an enemy goes at most 60% of its way: ${measured.pace?.slow} of ${measured.pace?.usual} pixels`]:
        measured.glaze === ICE && measured.pace.slow > 0 && measured.pace.slow <= measured.pace.usual * 0.6,
    }),
  },
  "glaze-moon": {
    options: glazePot("moon", "3-4", 1),
    signals: true,
    claims: (codes, { measured }) => ({ ...glazeClaims(codes), "gives one mend": measured.mends === 1 }),
  },
  "lose-jars": {
    options: { scene: "loseJars" },
    claims: (codes, { frames }) => ({
      "ends with the lost card": codes.at(-1) === 0x04 && count(codes, 0x04) === 1,
      "loses three jars": count(codes, 0x13) === 3 && count(codes, 0x12) >= 3,
      "wins no stage": !codes.includes(0x11),
      "breaks the pot at most three times": count(codes, 0x15) <= 3,
      "is over within 100 seconds": frames <= 100 * FULL_SPEED,
    }),
  },
  "seed-back": {
    options: { scene: "seedBack" },
    claims: (codes) => ({
      "sends one seed back, after two waves": count(codes, 0x1a) === 1 && count(codes.slice(0, codes.indexOf(0x1a)), 0x10) === 2,
    }),
  },
  rescue: {
    options: { scene: "rescue" },
    claims: (codes) => ({
      "a jar is taken, wakes and comes home": inOrder(codes, 0x12, 0x1b, 0x14),
      "no jar is lost before that": !codes.slice(0, codes.indexOf(0x14)).includes(0x13),
    }),
  },
  wake: {
    options: { scene: "wake" },
    claims: (codes, { measured }) => ({
      "one jar wakes": count(codes, 0x1b) === 1,
      [`the beetle lives and makes at most 60% of its way: ${measured.after} of ${measured.before} pixels`]: measured.alive && measured.after <= measured.before * 0.6,
    }),
  },
  mend: {
    options: { scene: "mend" },
    claims: (codes) => ({
      "the pot breaks once and is mended": count(codes, 0x15) === 1 && inOrder(codes, 0x15, 0x16),
      "the golden pot ends the wave": inOrder(codes, 0x16, 0x10),
    }),
  },
  stream: {
    options: { scene: "stream", from: "2-1" },
    claims: (codes, { measured: { carried, ant } }) => ({
      [`with no press the pot is carried ${carried} pixels in 40 frames`]: carried >= 16,
      [`an ant goes ${ant.went} pixels where its own legs give ${ant.own}`]: ant.went >= ant.own + 12,
    }),
  },
  vent: {
    options: { scene: "vent", from: "3-1" },
    claims: (codes, { measured }) => ({
      "steam bakes a wall with no ember fired": measured.baked > 0 && !measured.shot && !codes.includes(0x19),
      "steam hurts the pot, with no enemy in the field": measured.hurt && measured.onVent && measured.alone,
    }),
  },
  "foe-ant": habit("ant", "1-2", ({ gaps }) => ({
    [`three walk in a file, ${gaps.join(" and ")} pixels apart`]: gaps.length === 2 && gaps.every((gap) => gap >= 8 && gap <= 24),
  })),
  "foe-beetle": habit("beetle", "1-1", ({ opened, shot, frames }) => ({
    [`rams a wet wall open in ${frames} frames, with no ember fired`]: opened && !shot && frames <= 60,
  })),
  "foe-cricket": habit("cricket", "1-4", ({ up, away }) => ({
    [`holds its head up for ${up} frames, then spits from ${away} cells away`]: up >= 30 && away >= 3,
  })),
  "foe-moth": habit("moth", "1-3", ({ wall, whole, shot }) => ({
    "flies over porcelain, which stays whole": wall === G.BAKED && whole && !shot,
  })),
  "foe-mouse": habit("mouse", "2-2", ({ way, frames, wind, burst, shot }) => ({
    [`dashes ${way} pixels in ${frames} frames, then winds for ${wind}`]: way >= frames * 1.5 && wind >= 40,
    "bursts through wet clay, with no ember fired": burst && !shot,
  })),
  "foe-shellback": habit("shellback", "2-4", ({ met, unhurt }) => ({
    [`${met} embers at the shell do nothing`]: met >= 2 && unhurt,
  })),
  "foe-frog": habit("frog", "3-2", ({ over, whole, rest, shot }) => ({
    [`hops over a wall, which stays whole, then rests for ${rest} frames`]: over > 0 && whole && rest >= 45 && !shot,
  })),
  "foe-pincer": habit("pincer", "3-5", ({ opened, frames }) => ({
    [`cuts a baked wall open with one snap after ${frames} frames`]: opened && frames >= 30 && frames <= 50,
  })),
  restless: {
    options: { scene: "restless", from: "3-3" },
    claims: (codes, { measured: { thief, over, shot } }) => ({
      "fires no ember until a cricket has a jar": !shot,
      [`a cricket takes a jar ${thief} frames after the last entry, not before 40 seconds`]: thief >= 40 * FULL_SPEED && codes.includes(0x12),
      [`the wave ends ${over} frames after the last entry, within 90 seconds`]: codes.includes(0x10) && over <= 90 * FULL_SPEED,
    }),
  },
  "cat-1": {
    options: { ...PLAYS, from: "1-6" },
    claims: (codes) => fightClaims(codes),
  },
  "cat-2": {
    options: { ...PLAYS, from: "2-6" },
    claims: (codes) => fightClaims(codes),
  },
  "cat-3": {
    options: { ...PLAYS, from: "3-6" },
    signals: true,
    claims: (codes, { effects }) => ({ ...fightClaims(codes), "the dark always ends": darkEnds(effects) }),
  },
  "dish-1": {
    options: { ...PLAYS, stages: DISH },
    claims: (codes) => dishClaims(codes),
  },
  "dish-2": {
    options: { ...PLAYS, stages: DISH, from: "2-1" },
    claims: (codes) => dishClaims(codes),
  },
  "dish-3": {
    options: { ...PLAYS, stages: DISH, from: "3-1", ending: true },
    claims: (codes) => ({ ...dishClaims(codes), "ends with the Cat, the ending and the title": endsWith(codes, 0x18, 0x11, 0x03, 0x01) }),
  },
  win: {
    options: { ...PLAYS, stages: 2, from: "3-5", ending: true },
    signals: true,
    claims: (codes, { effects }) => ({
      "wins two stages": count(codes, 0x11) === 2 && !codes.includes(0x04),
      "ends with the Cat, the ending and the title": endsWith(codes, 0x18, 0x11, 0x03, 0x01),
      "the dark always ends": darkEnds(effects),
    }),
  },
};

function fail(message) {
  console.error(`play: ${message}`);
  process.exit(2);
}

function parseArgs(argv) {
  const out = { stage: "1-1", player: "good", opening: "0", limit: "9000", jobs: "5", film: "0", out: join(HERE, "out"), code: null, bake: [true], talk: false, record: null, weaker: {} };
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].slice(2);
    if (name === "no-bake") out.bake = [false];
    else if (name === "both") out.bake = [true, false];
    else if (name === "talk") out.talk = true;
    else if (["delay", "notice", "pause"].includes(name) && argv[i + 1]) out.weaker[name] = Number(argv[++i]);
    else if (["stage", "player", "opening", "limit", "jobs", "film", "out", "code", "record"].includes(name) && argv[i + 1]) out[name] = argv[++i];
    else fail(`unknown option ${argv[i]}\n${USAGE}`);
  }
  for (const name of out.player.split(",")) if (!PLAYERS[name]) fail(`--player is one or more of ${Object.keys(PLAYERS).join(", ")}`);
  return out;
}

function labels() {
  const text = readFileSync(join(GAME, "build", "emberpot.lbl"), "utf8");
  return Object.fromEntries([...text.matchAll(/^al ([0-9A-F]+) \.(_\w+)$/gm)].map(([, at, name]) => [name, parseInt(at, 16)]));
}

const READ = [
  "_state", "_stage", "_wave", "_lumps", "_chips", "_mends", "_glaze", "_goal_n", "_goal_cell", "_log_n", "_log_cell", "_log_ground",
  "_cat_fight", "_cat_state", "_cat_left", "_cover_on", "_cover_x0", "_cover_x1", "_cover_y0", "_cover_y1",
  ..."kind x y dir speed hp state timer flags next".split(" ").map((n) => `_m_${n}`),
  ..."on x y dir flags".split(" ").map((n) => `_s_${n}`),
  ..."state x y who cell awake".split(" ").map((n) => `_j_${n}`),
];

function addresses() {
  const all = labels();
  const out = {};
  for (const name of READ) {
    if (all[name] === undefined) fail(`build/emberpot.lbl has no ${name}`);
    if (all[name] >= MAIN_MEMORY) fail(`${name} is at $${all[name].toString(16)}; the bench reads only main memory`);
    out[name] = all[name];
  }
  return out;
}

/** The page's own copy of the player, with the map of costs that the level checker uses. */
function pageSource() {
  const values = { CELLS, HIGH, WIDE, NO_WAY, FARTHEST: 254, ROW: 16, G, STEP, KINDS };
  const known = Object.entries(values).map(([name, value]) => `const ${name} = ${JSON.stringify(value)};`).join("\n");
  const shared = [`const cellAt = ${cellAt};`, `const inside = ${inside};`, String(distances).replace(/^export /, "")].join("\n");
  return `${known}\n${shared}\n${readFileSync(join(HERE, "player.mjs"), "utf8")}`;
}

async function tools() {
  const at = pathToFileURL(join(process.cwd(), "tools", "lib", "site.mjs")).href;
  try {
    return await import(at);
  } catch {
    return fail("run this from the pocketcart-game-maker folder, through ./pcart");
  }
}

async function patiently(visit, tries = 4) {
  for (let left = tries - 1; ; left--) {
    try {
      return await visit();
    } catch (error) {
      if (!left) throw error;
    }
  }
}

export async function playAll(jobs, atOnce) {
  const { openSite, siteUrl, visitSite } = await tools();
  const source = pageSource();
  const { page, close } = await patiently(() => openSite(siteUrl()));
  const results = new Array(jobs.length);
  let next = 0;
  const worker = async (own) => {
    while (next < jobs.length) {
      const i = next++;
      const at = Date.now();
      results[i] = await own.evaluate(`(async () => { ${source}\nreturn playJob(${JSON.stringify(jobs[i])}); })()`);
      results[i].seconds = (Date.now() - at) / 1000;
    }
  };
  try {
    const pages = [page];
    for (let i = 1; i < Math.min(atOnce, jobs.length); i++) {
      const context = await page.context().browser().newContext({ serviceWorkers: "block" });
      pages.push(await context.newPage());
      await patiently(() => visitSite(pages[i], siteUrl()));
    }
    await Promise.all(pages.map(worker));
  } finally {
    await close();
  }
  return results;
}

function potterMarks() {
  const lines = [...readFileSync(join(GAME, "src", "load.s"), "utf8").matchAll(/^ +mark (\d), (\d), (\d), (\d)$/gm)];
  if (lines.length !== STAGES) fail(`src/load.s has ${lines.length} potter's marks`);
  return lines.map((line) => line.slice(1).map(Number));
}

function markTile() {
  const drawing = /^effect_mark:\n.*\n +\.byte \$\w+, \$\w+, \$(\w+),/m.exec(readFileSync(join(GAME, "src", "gfx_spr.s"), "utf8"));
  if (!drawing) fail("src/gfx_spr.s has no effect_mark");
  return parseInt(drawing[1], 16);
}

export function gameForPage() {
  const tuning = readTuning(GAME);
  const byNumber = new Map(readStages(GAME).map((stage) => [stageNumber(stage.id), stage]));
  const stages = Array.from({ length: STAGES }, (_, n) => {
    const stage = byNumber.get(n) ?? byNumber.get(0);
    return { id: stageId(n), field: Array.from(stage.field), gates: gateCells(stage), stand: stage.stand, pot: stage.pot, waves: stage.waves };
  });
  return { at: addresses(), stages, stepCost: tuning.stepCost, foes: tuning.foes, markTile: markTile() };
}

const hex = (n) => n.toString(16).padStart(2, "0");

function row(result, { options }) {
  const end = result.won ? "won" : result.lost ? "lost" : result.over ? "over" : "time";
  const seconds = (result.frames / 60).toFixed(0);
  return `${result.stage} ${options.player.padEnd(11)} opening ${String(options.opening).padEnd(2)} ${options.bake ? "bake   " : "no bake"} ${end.padEnd(4)} `
    + `${seconds.padStart(3)} s, waves ${result.waves}, jars ${result.jars}, taken ${result.taken}, hits ${result.hits}, broken ${result.broken}, `
    + `bakes ${result.bakes} (${result.chosen.filter((c) => c.startsWith("bake") || c.startsWith("wall")).length} planned), damage ${result.damage} [${result.seconds.toFixed(0)} s]`;
}

function table(results, jobs) {
  const rows = new Map();
  results.forEach((result, i) => {
    const { options } = jobs[i];
    const key = `${result.stage} ${options.player.padEnd(11)}${options.bake ? "bake   " : "no bake"}`;
    const sum = rows.get(key) ?? { plays: 0, won: 0, kept: 0, taken: 0, hits: 0, broken: 0, bakes: 0, frames: 0 };
    sum.plays++;
    sum.won += result.won;
    sum.kept += result.won ? result.jars : 0;
    for (const name of ["taken", "hits", "broken", "bakes", "frames"]) sum[name] += result[name];
    rows.set(key, sum);
  });
  for (const [key, { plays, won, kept, taken, hits, broken, bakes, frames }] of rows) {
    console.log(`${key} won ${won} of ${plays}, jars kept ${kept} of ${plays * 3}, thefts ${taken}, hits on the pot ${hits}, broken ${broken}, walls baked ${bakes}, ${Math.round(frames / plays / FULL_SPEED)} s a play`);
  }
}

function gatesText({ runs, ...head }) {
  const lines = (list, before) => list.map((v) => `${before}${JSON.stringify(v).replace(/([:,])(?=\S)/g, "$1 ").replace(/^\{(.*)\}$/, "{ $1 }")}`).join(",\n");
  const top = Object.entries(head).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value).replace(/:/g, ": ").replace(/^\{(.*)\}$/, "{ $1 }")},`).join("\n");
  const each = runs.map(({ name, steps, expect, ...rest }) => [
    "    {",
    `      "name": ${JSON.stringify(name)},`,
    ...Object.entries(rest).map(([key, value]) => `      ${JSON.stringify(key)}: ${JSON.stringify(value)},`),
    `      "steps": [\n${lines(steps, "        ")}\n      ],`,
    `      "expect": ${JSON.stringify(expect).replace(/([:,])/g, "$1 ").replace(/^\{(.*)\}$/, "{ $1 }")}`,
    "    }",
  ].join("\n"));
  return `{\n${top}\n  "runs": [\n${each.join(",\n")}\n  ]\n}\n`;
}

async function record(args, rom, game) {
  const names = args.record === "all" ? Object.keys(RECORDED) : args.record.split(",");
  for (const name of names) if (!RECORDED[name]) fail(`no recorded run ${name}; there are ${Object.keys(RECORDED).join(", ")}`);
  const marks = potterMarks();
  const codesOf = new Map(JSON.parse(readFileSync(join(GAME, "game.json"), "utf8")).cheats.map(({ id, code }) => [id, code]));
  const path = join(HERE, "gates.json");
  const gates = JSON.parse(readFileSync(path, "utf8"));
  const job = (name, replay) => {
    const { options: { from, ...options } = {}, cheats = [] } = RECORDED[name];
    return {
      rom, game, cheats: cheats.flatMap((id) => codesOf.get(id)), limit: Number(args.limit), before: TITLE_FRAMES, replay,
      options: { player: "scene", opening: 0, bake: true, shelf: 0, film: 0, look: false, delay: 0, mark: from && marks[stageNumber(from)], ...options },
    };
  };
  const results = new Map();
  const first = names.filter((name) => !RECORDED[name].replay);
  (await playAll(first.map((name) => job(name)), Number(args.jobs))).forEach((result, i) => results.set(first[i], result));
  const again = names.filter((name) => RECORDED[name].replay);
  const stepsOf = (name) => (results.get(name) ?? gates.runs.find((run) => run.name === name) ?? fail(`record ${name} first`)).steps;
  if (again.length) {
    (await playAll(again.map((name) => job(name, stepsOf(RECORDED[name].replay))), Number(args.jobs))).forEach((result, i) => results.set(again[i], result));
  }
  let broken = 0;
  for (const name of names) {
    const { options = {}, cheats } = RECORDED[name];
    const { events, steps, ...signals } = results.get(name);
    const codes = events.map(({ code }) => code);
    const [cues, effects] = [signals.cues, signals.effects].map((list) => list.map(({ code }) => code));
    const result = { ...signals, cues, effects };
    console.log(`${name}: ${steps.reduce((sum, { frames }) => sum + frames, 0)} frames, ${steps.length} steps, events ${codes.map(hex).join(" ")}`);
    if (options.shots) {
      for (const { stage, won, jars, taken, broken: pots, frames } of result.played) {
        console.log(`  ${stage} ${won ? "won " : "lost"} ${Math.round(frames / FULL_SPEED)} s, jars ${jars}, thefts ${taken}, pot broken ${pots}`);
      }
    }
    if (RECORDED[name].signals) console.log(`  panel effects ${effects.join(" ")}`);
    if (result.measured && !options.presses) console.log(`  measured ${JSON.stringify(result.measured)}`);
    const claims = Object.entries(RECORDED[name].claims(codes, result));
    for (const [claim, holds] of claims) console.log(`  ${holds ? "ok  " : "FAIL"} ${claim}`);
    if (!claims.every(([, holds]) => holds)) {
      broken++;
      continue;
    }
    const tidy = steps.map(({ hold, ...step }) => ({ frames: step.frames, ...(hold.length ? { hold } : {}), ...step }));
    const run = { name, ...(cheats ? { cheats } : {}), steps: tidy, expect: { events: codes, ...(RECORDED[name].signals ? { haptics: tally(cues), fx: tally(effects) } : {}) } };
    const at = gates.runs.findIndex((old) => old.name === name);
    if (at < 0) gates.runs.push(run);
    else gates.runs[at] = run;
  }
  gates.runs = gates.runs.filter(({ name }) => BY_HAND.includes(name) || RECORDED[name]);
  writeFileSync(path, gatesText(gates));
  if (broken) fail(`${broken} of ${names.length} runs broke a claim and were not written`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rom = readFileSync(join(GAME, "build", "emberpot.nes")).toString("base64");
  const game = gameForPage();
  if (args.record) {
    await record(args, rom, game);
    return;
  }
  const jobs = [];
  for (const stage of args.stage.split(",")) {
    for (const player of args.player.split(",")) {
      for (const bake of args.bake) {
        for (const opening of args.opening.split(",").map(Number)) {
          const shelf = args.code ? 0 : stageNumber(stage);
          const code = args.code?.replace("{stage}", hex(stageNumber(stage) + 1)) ?? (shelf ? SHELF_CHEAT : null);
          jobs.push({
            rom, game, cheats: code ? [code] : [], limit: Number(args.limit), before: TITLE_FRAMES + opening * 7,
            options: { player, opening, bake, shelf, film: Number(args.film), ...varied({ ...PLAYERS[player], ...args.weaker }, opening) },
          });
        }
      }
    }
  }
  const results = await playAll(jobs, Number(args.jobs));
  const folder = resolve(args.out);
  mkdirSync(folder, { recursive: true });
  results.forEach(({ pictures, ...result }, i) => {
    console.log(row(result, jobs[i]));
    if (args.talk) for (const line of result.said) console.log(`    ${line}`);
    const { options } = jobs[i];
    const name = `play-${result.stage}-${options.player}-${options.opening}${options.bake ? "" : "-no-bake"}`;
    writeFileSync(join(folder, `${name}.json`), JSON.stringify(result));
    for (const { frame, png } of pictures) writeFileSync(join(folder, `${name}-${String(frame).padStart(5, "0")}.png`), Buffer.from(png, "base64"));
  });
  if (results.length > 1) table(results, jobs);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => fail(e instanceof LevelError ? e.message : e.stack ?? String(e)));
}

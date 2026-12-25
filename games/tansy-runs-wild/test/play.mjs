#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Plays the scripts in test/plays/ frame by frame and records their buttons into test/gates.json.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { mesenDriver, pocketcartDriver } from "./drivers.mjs";
import { PAD, PlayError, play, readScript, rowOf } from "./script.mjs";
import { GAME, ROM, cheatCodes, groundOf, openGame } from "./state.mjs";

const GATES = join(GAME, "test", "gates.json");
const USAGE = `usage: play.mjs <run ...> | --all   [--record] [--watch] [--mesen] [--out <folder>] [--plays <folder>]
  --record-all  the same as --all --record
  --mesen       plays in Mesen: quick, but not what gates.json is recorded from`;
const LATE = 0xf0;
const MOST_ON_A_LINE = 8;
const FIRST_FOE_TILE = 0x80;
const SEED_TILES = [0x40, 0x45];
const [FOE_SHARE, SEED_SHARE] = [0.03, 0.05];
const ENOUGH_PARTS = 400;            // a share of fewer sprites than this says nothing
const CROWD_SHARES = [0.2, 0.35];    // SPEC.md 7.7, the limits of the run "crowd"
const [MOST_UNSEEN, WAITS, HELD, CLIP] = [2, 1, 5, 10];
const [PLAY, ARENA] = [3, 4];
const JUMP = -Number(readFileSync(join(GAME, "src", "tune.h"), "utf8").match(/^#define HERO_JUMP\s+(\d+)/m)[1]);

const args = process.argv.slice(2);
const has = (name) => args.includes(name);
const folder = (name, usual) => {
  const i = args.indexOf(name);
  return i < 0 ? usual : resolve(args.splice(i, 2)[1]);
};
const OUT = folder("--out", join(GAME, "test", "out"));
const PLAYS = folder("--plays", join(GAME, "test", "plays"));
const record = has("--record") || has("--record-all");
const every = has("--all") || has("--record-all");
const mesen = has("--mesen");

const fail = (message) => {
  console.error(`play: ${message}`);
  process.exit(2);
};
if (mesen && record) fail("gates.json is recorded on PocketCart, not in Mesen");

/* ---- One run ---- */

const hex = (list) => list.map((code) => code.toString(16).padStart(2, "0")).join(" ") || "none";

function inOrder(wanted, got) {
  let i = 0;
  for (const code of got) if (code === wanted[i]) i++;
  return i === wanted.length;
}

/** Counts what the picture could not hold: drop_part goes up by one for each sprite that was left out. */
class Losses {
  constructor(crowd) {
    Object.assign(this, { before: null, dropped: [0, 0, 0, 0], foes: 0, seeds: 0, gone: 0, onLine: 0, plants: 0, stood: [], did: "nothing played" });
    Object.assign(this, { crowd, shares: crowd ? CROWD_SHARES : [FOE_SHARE, SEED_SHARE], unseen: [], longest: 0 });
  }

  /** How many frames in a row each enemy in the picture has had no sprite at all. */
  watchFoes(s) {
    for (const f of s.foes) {
      const x = f.x - s.cam;
      const shown = f.kind && f.hp && f.st !== WAITS && !(f.kind === CLIP && f.st === HELD) && x >= 16 && x <= 240;
      let drawn = !shown;
      for (let i = 0; i < 256 && !drawn; i += 4) {
        const [line, tile, left] = [s.oam[i], s.oam[i + 1], s.oam[i + 3]];
        drawn = line < 239 && tile >= FIRST_FOE_TILE && Math.abs(left + 4 - x) <= 16 && line >= f.y - 40 && line < f.y;
      }
      this.unseen[f.slot] = drawn ? 0 : (this.unseen[f.slot] ?? 0) + 1;
      this.longest = Math.max(this.longest, this.unseen[f.slot]);
    }
  }

  add(s, onLine) {
    if (this.crowd && s.screen === PLAY) this.watchFoes(s);
    this.onLine = Math.max(this.onLine, onLine);
    if (s.screen === PLAY || s.screen === ARENA) {
      const now = s.dropped.map((n, i) => (this.before ? (n - this.before[i]) & 255 : 0));
      now.forEach((n, i) => { this.dropped[i] += n; });
      this.foes += now[1];
      this.seeds += now[2];
      if (s.seedGone) this.gone++;
      for (let i = 0; i < 256; i += 4) {
        const tile = s.oam[i] < 239 ? s.oam[i + 1] : 0;
        if (tile >= FIRST_FOE_TILE) this.foes++;
        else if (tile >= SEED_TILES[0] && tile <= SEED_TILES[1]) this.seeds++;
      }
    }
    this.before = s.dropped;
  }

  /** What the player did: the clock, beds and plants of the last stage played. */
  count(s) {
    if (s.screen !== PLAY && s.screen !== ARENA) return;
    this.plants += s.plants.filter((on, i) => on && !this.stood[i]).length;
    this.stood = s.plants;
    this.did = `${s.mins}:${String(s.secs).padStart(2, "0")} played, ${s.beds} beds, ${this.plants} plants of which ${s.leaves} her own leaves`;
  }

  wrong() {
    const over = (n, of, share) => of > ENOUGH_PARTS && n > share * of;
    return [
      this.onLine > MOST_ON_A_LINE && `${this.onLine} sprites on a line`,
      this.gone > 0 && `her seeds were all unseen in ${this.gone} frames`,
      this.dropped[0] > 0 && `${this.dropped[0]} parts of enemy shots were not drawn`,
      over(this.dropped[1], this.foes, this.shares[0]) && `${this.dropped[1]} of ${this.foes} enemy sprites were not drawn`,
      over(this.dropped[2], this.seeds, this.shares[1]) && `${this.dropped[2]} of ${this.seeds} seeds were not drawn`,
      this.longest > MOST_UNSEEN && `an enemy was not drawn at all for ${this.longest} frames in a row`,
    ];
  }
}

/** Moves her by the rules of data/reach.mjs from where each jump of the run began, and says where the two part. */
async function notTheSame(flights) {
  const [{ World, fly }, { readStage, stageNames }] = await Promise.all([import("../data/reach.mjs"), import("../data/stage-file.mjs")]);
  const worlds = stageNames().map((name) => {
    const { map, things } = readStage(name);
    return new World({ grid: map.grid, things });
  });
  let throws = 0;
  const wrong = flights.flatMap(({ where, dir, hold, from, path, thrown, end }) => {
    const world = worlds[from.stage];
    if (thrown) throws++;
    const start = { x: from.x + from.xSub / 256, y: from.y, vx: from.vx, vy: thrown ? from.vy : JUMP, thrown };
    const way = dir === PAD.left ? -1 : dir === PAD.right ? 1 : 0;
    const plans = thrown ? [0, 1, 2].map((until) => ({ dir: 0, until, dir2: way })) : [{ dir: way, hold }];
    const ways = plans.map((plan) => {
      const model = [];
      let onBud = 0;
      const landed = fly(world, start, plan, { each: (x, y) => model.push([x, y]), bud: () => { onBud ||= model.length; } });
      const apart = path.findIndex(([x, y], i) => x !== model[i]?.[0] || y !== model[i]?.[1]);
      const same = end === "bud" ? onBud === path.length : landed?.x === end.x && landed.y === end.y && model.length === path.length;
      return { same: same && apart < 0, apart: `frame ${apart} of ${path.length}: ${path[apart]}, and ${model[apart]} in the model of ${model.length}` };
    });
    return ways.some(({ same }) => same) ? [] : [`${where}: ${thrown ? "the throw" : "the jump"} is not that of data/reach.mjs, ${ways[0].apart}`];
  });
  console.log(`  ${flights.length} jumps and throws beside data/reach.mjs (${throws} throws), ${wrong.length} not the same`);
  return wrong;
}

async function playOne(driver, name, script, codes) {
  await driver.open(codes);
  const steps = [];
  const losses = new Losses(script.crowd);
  const started = Date.now();
  let s = nothing;
  const flights = script.agrees ? [] : null;
  const game = play(script, s, { flights, ground });
  try {
    for (let turn = game.next(); !turn.done; turn = game.next(s)) {
      const { pad, shot, views } = turn.value;
      const last = steps.at(-1);
      if (last && !last.shot && last.pad === pad && last.views === views) last.frames++;
      else steps.push({ frames: 1, pad, views });
      const seen = await driver.step(pad);
      s = stateOf(seen.bytes, s.frame + 1, seen.events);
      if (shot) {
        steps.at(-1).shot = shot;
        await driver.picture(join(OUT, `${name}-${shot}.png`));
      }
      losses.add(s, seen.onLine);
      losses.count(s);
      if (has("--watch") && s.frame % 60 === 0) watch(s);
    }
  } catch (error) {
    if (!(error instanceof PlayError)) throw error;
    const path = join(OUT, `${name}-failed.png`);
    await driver.picture(path);
    return { error: `${error.message}\n  picture: ${path}` };
  }
  const { haptics, fx, late } = await driver.sent();
  const events = s.events.filter((code) => code !== LATE);
  const wrong = [
    late > 0 && `${late} late frames`,
    ...losses.wrong(),
    ...(flights ? await notTheSame(flights) : []),
    !inOrder(script.expected, events) && `the events are ${hex(events)}, not ${hex(script.expected)}`,
  ].filter(Boolean);
  const run = {
    name, ...(script.cheats.length ? { cheats: script.cheats } : {}),
    steps: steps.map(({ frames, pad, shot, views }) => ({
      frames, ...(pad ? { hold: Object.keys(PAD).filter((button) => pad & PAD[button]) } : {}), ...(shot ? { shot } : {}), ...(views ? { views } : {}),
    })),
    expect: { events, rumbles: 0, haptics, fx },
  };
  const time = ((Date.now() - started) / 1000).toFixed(0);
  return { wrong, run, text: `${s.frame} frames in ${time} s, events ${hex(events)}, ${s.hearts} hearts, ${losses.did}, ${losses.dropped[1]} of ${losses.foes} enemy sprites not drawn` };
}

function watch(s) {
  const foes = s.foes.filter(({ kind }) => kind).map((f) => `${f.kind}:${f.st}@${f.x - s.cam},${f.y}`).join(" ");
  console.log(`  ${String(s.frame).padStart(5)}  column ${(s.x / 16).toFixed(1)} row ${rowOf(s).toFixed(1)}  ${s.hearts} hearts ${s.tries} tries  beds ${s.beds}  score ${s.score}0  `
    + `tin ${s.tin}/${s.tinCount}  boss ${s.boss}/${s.bossHp}  ${foes}`);
}

/* ---- gates.json ---- */

const flat = (value) => JSON.stringify(value).replaceAll('":', '": ').replaceAll(',"', ', "').replace(/^\{/, "{ ").replace(/\}$/, " }");

function save(good) {
  const gates = JSON.parse(readFileSync(GATES, "utf8"));
  for (const run of good) {
    const old = gates.runs.findIndex(({ name }) => name === run.name);
    if (old < 0) gates.runs.push(run);
    else gates.runs[old] = run;
  }
  const runs = gates.runs.map(({ name, cheats, steps, expect }) => [
    "    {",
    `      "name": ${JSON.stringify(name)},`,
    ...(cheats ? [`      "cheats": ${JSON.stringify(cheats)},`] : []),
    '      "steps": [',
    steps.map((step) => `        ${flat(step)}`).join(",\n"),
    "      ],",
    `      "expect": ${flat(expect)}`,
    "    }",
  ].join("\n"));
  writeFileSync(GATES, `{\n  "interface": ${gates.interface},\n  "rom": ${JSON.stringify(gates.rom)},\n  "expect": ${flat(gates.expect)},\n  "runs": [\n${runs.join(",\n")}\n  ]\n}\n`);
  console.log(`Wrote ${good.length} runs to test/gates.json.`);
}

/* ---- */

const names = every ? readdirSync(PLAYS).filter((f) => f.endsWith(".play")).map((f) => f.slice(0, -5)).sort() : args.filter((arg) => !arg.startsWith("--"));
if (!names.length) fail(USAGE);

const { at, watched, stateOf, nothing } = openGame();
const ground = await groundOf();
mkdirSync(OUT, { recursive: true });
const driver = await (mesen ? mesenDriver : pocketcartDriver)({ rom: ROM, watched, at });
const good = [];
let failures = 0;
try {
  for (const name of names) {
    const script = readScript(readFileSync(join(PLAYS, `${name}.play`), "utf8"), `test/plays/${name}.play`);
    const { codes, missing } = cheatCodes(script.cheats);
    if (missing.length) {
      console.log(`SKIP  ${name}: game.json has no cheat ${missing.join(", ")}`);
      continue;
    }
    const { error, wrong, run, text } = await playOne(driver, name, script, codes);
    if (error || wrong.length) failures++;
    else good.push(run);
    console.log(error ? `FAIL  ${name}\n  ${error}` : `${wrong.length ? "FAIL" : "ok  "}  ${name}: ${text}${wrong.map((w) => `\n  ${w}`).join("")}`);
  }
} finally {
  await driver.close();
}
if (record && good.length) save(good);
process.exit(failures ? 1 : 0);

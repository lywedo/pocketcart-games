#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Usage: reach.mjs [stage ...] or reach.mjs --table. It moves Tansy as hero.c and collide.s do, with millet only.
// Not looked at: enemies, time, and that the camera goes back 96 pixels at most.

import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ACT, BLOCK, DataError, ROWS, TOP_LINE, isSolid, readStage, stageNames, surface } from "./stage-file.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const START_COL = 3;
const HALF = 5;
const SHIN = 6;
const CROWN = 2;
const FALL_DEEP = 6;
const RISE_DEEP = 8;
const LINE_END = 224;
const KITE_HIGH = 8;
const BUD_HIGH = 8;
const GUN = 12;
const GUN_DIAGONAL = 16;
const DIAGONAL_STEP = 55 / 16;
const SEES = 7;                       // blocks: how far a seed certainly flies before it leaves the picture
const CARE = 6;                       // nobody is asked to jump from the last pixels of an edge
const HEADROOM = 36;
const NEAR = 140;

const tune = Object.fromEntries([...readFileSync(join(HERE, "..", "src", "tune.h"), "utf8").matchAll(/^#define\s+(\w+)\s+(-?\d+)\s*$/gm)].map(([, name, value]) => [name, Number(value)]));
const liftOf = (seed) => {
  const line = readFileSync(join(HERE, "seeds.txt"), "utf8").split("\n").find((text) => text.startsWith(`${seed} `));
  return Math.round(Number(line.trim().split(/\s+/).at(-1)) * 256);
};
const LIFT = liftOf("millet");
const STOP = Math.round(tune.HERO_RUN / tune.HERO_STOP_FRAMES);

// Leaves, crates and kites may be there or not, so in this world they can hold her but are never in her way.
export class World {
  constructor({ grid, roof = false, things = [] }) {
    this.long = grid[0].length;
    this.roof = roof;
    this.act = new Uint8Array(this.long * ROWS);
    this.plain = new Uint8Array(this.long * ROWS);
    this.tops = new Set();
    this.buds = new Set();
    for (let col = 0; col < this.long; col++) {
      for (let row = 0; row < ROWS; row++) {
        const block = grid[row][col];
        this.plain[col * ROWS + row] = block.kind === "air" ? 1 : 0;
        if (block.breaks) this.addTop(col, TOP_LINE + row * BLOCK);
        else this.act[col * ROWS + row] = block.act;
      }
    }
    for (const { name, col, row, option } of things) {
      if (name === "leaf") this.addTop(col, TOP_LINE + row * BLOCK);
      if (name === "bud") this.buds.add(col * 256 + TOP_LINE + (row + 1) * BLOCK);
      if (name === "kite") for (let c = col; c <= col + option; c++) this.addTop(c, TOP_LINE + (row + 1) * BLOCK - KITE_HIGH);
    }
  }

  addTop(col, line) {
    this.tops.add(col * 256 + line);
  }

  at(x, line) {
    if (line < TOP_LINE) return this.roof ? ACT.solid : 0;
    if (line >= LINE_END) return 0;
    const col = x >> 4;
    if (col < 0 || col >= this.long) return ACT.solid;
    return this.act[col * ROWS + ((line - TOP_LINE) >> 4)];
  }

  /** The line of the ground under feet on line y, or 0. was: where they were a frame ago. */
  floor(x, y, was = y) {
    let best = 0;
    for (const px of [x - tune.HERO_FOOT, x + tune.HERO_FOOT]) {
      const act = this.at(px, y);
      if (!(act & (ACT.solid | ACT.oneway))) continue;
      const top = (y & 0xf0) + (act & 3) * 4;
      const holds = act & ACT.solid
        ? y - top < FALL_DEEP && !(y >= TOP_LINE + BLOCK && this.at(px, y - BLOCK) & ACT.solid)
        : y >= top && top >= was;
      if (holds && (!best || top < best)) best = top;
    }
    return best;
  }

  /** The line of a leaf, crate or kite she comes down on between two lines, or 0. */
  held(x, was, y) {
    for (let line = (Math.max(was, TOP_LINE) + 3) & ~3; line <= y; line += 4) {
      if (this.tops.has(((x - tune.HERO_FOOT) >> 4) * 256 + line) || this.tops.has(((x + tune.HERO_FOOT) >> 4) * 256 + line)) return line;
    }
    return 0;
  }

  head(x, y) {
    const line = y - tune.HERO_HEIGHT;
    for (const px of [x - tune.HERO_FOOT, x + tune.HERO_FOOT]) {
      if (!(this.at(px, line) & ACT.solid)) continue;
      if (line < TOP_LINE) return true;
      if ((line & 15) >= 16 - RISE_DEEP && !(this.at(px, line + BLOCK) & ACT.solid)) return true;
    }
    return false;
  }

  /** Her x beside the wall she has run into on the side of dir, or -1. */
  wall(x, y, dir) {
    const inside = x & 15;
    if (dir > 0 ? inside < 16 - HALF + 1 : inside >= HALF) return -1;
    const px = dir > 0 ? x + HALF - 1 : x - HALF;
    for (const line of [y - SHIN, y - tune.HERO_HEIGHT + CROWN]) {
      if (this.at(px, line) & ACT.solid && !(line >= TOP_LINE && this.at(px - dir * 8, line) & ACT.solid)) {
        return dir > 0 ? (px & ~15) - HALF : (px | 15) + 1 + HALF;
      }
    }
    return -1;
  }
}

const steer = (vx, dir) => {
  if (!dir) return Math.sign(vx) * Math.max(0, Math.abs(vx) - STOP);
  return Math.max(-tune.HERO_RUN, Math.min(tune.HERO_RUN, vx + dir * tune.HERO_RUN_ADD));
};

// She steers to dir until a frame, then to dir2, and holds A for so many frames. Returns the ground she lands on;
// maybe() is told of every leaf on the way, because she can also fall past the place where it might be.
export function fly(world, from, { dir, until = 999, dir2 = dir, hold = 999 }, { each, maybe, bud, wind = 0 } = {}) {
  let [x8, y8, vx, vy, was] = [from.x * 256, from.y * 256, from.vx, from.vy, from.y];
  for (let frame = 0; frame < 400; frame++) {
    const way = frame < until ? dir : dir2;
    vx = steer(vx, way);
    x8 += vx + wind;
    y8 += vy;
    if (y8 < tune.HERO_CEILING * 256 && vy < 0) {
      y8 = tune.HERO_CEILING * 256;
      vy = 0;
    }
    let x = x8 >> 8;
    const y = y8 >> 8;
    if (y >= tune.HERO_FALLEN) return null;
    const beside = world.wall(x, y, Math.sign(vx + wind) || way || 1);
    if (beside >= 0) {
      x = beside;
      x8 = x * 256;
      vx = 0;
    }
    if (world.at(x, y - SHIN) & (ACT.hurts | ACT.water)) return null;
    if (vy < 0) {
      if (world.head(x, y)) vy = 0;
    } else {
      const ground = world.floor(x, y, was);
      const leaf = maybe && world.held(x, was, y);
      if (leaf && (!ground || leaf < ground)) maybe(x, leaf, vx);
      if (bud) {
        const line = (y | 15) + 1;
        const onto = [x - tune.HERO_FOOT, x + tune.HERO_FOOT].some((px) => world.buds.has((px >> 4) * 256 + line));
        if (onto && y >= line - BUD_HIGH && was <= line - BUD_HIGH) bud(x, line);
      }
      if (ground) return { x, y: ground, vx, frame: frame + 1 };
    }
    each?.(x, y, frame);
    const light = vy < 0 && (from.thrown || frame < hold);
    vy = Math.min(tune.HERO_FALL_MAX, vy + (light ? tune.HERO_RISE_GRAVITY : tune.HERO_GRAVITY));
    was = y;
  }
  return null;
}

// ---- The search ---- a place is an x, a line and how she is there: at rest, at full speed either way, or on a bud

const [REST, RIGHT, LEFT, ON_BUD] = [0, 1, 2, 3];
const keyOf = (x, y, how) => ((x << 6) | (y >> 2)) * 4 + how;
const placeOf = (key) => ({ x: key >> 8, y: ((key >> 2) & 63) * 4, how: key & 3 });
const HOLDS = [1, 5, 9, 13, 17, 999];
const TURNS = [6, 12, 18, 26];
const steering = [-1, 0, 1].flatMap((dir) => [{ dir }, ...TURNS.flatMap((until) => [-1, 0, 1].filter((dir2) => dir2 !== dir).map((dir2) => ({ dir, until, dir2 })))]);
const jumps = HOLDS.flatMap((hold) => steering.map((plan) => ({ ...plan, hold })));

const isSoft = (world, col, row) => col >= 0 && col < world.long && (world.act[col * ROWS + row] & (ACT.solid | ACT.soft)) === (ACT.solid | ACT.soft);

/** Calls grow(col, row) for every open block in which a level or a slanting seed from x takes root in a wall. */
function sower(world, grow) {
  const level = new Set();
  const slanting = new Set();
  const straight = (col, row, dir) => {
    for (let c = col + dir; Math.abs(c - col) <= SEES && c >= 0 && c < world.long; c += dir) {
      if (!(world.act[c * ROWS + row] & ACT.solid)) continue;
      if (isSoft(world, c, row)) grow(c - dir, row);
      return;
    }
  };
  const upward = (x, line, dir) => {
    let was = [x >> 4, (line - TOP_LINE) >> 4];
    for (let step = 1; step * DIAGONAL_STEP < SEES * BLOCK; step++) {
      const now = [Math.floor(x + dir * step * DIAGONAL_STEP) >> 4, (Math.floor(line - step * DIAGONAL_STEP) - TOP_LINE) >> 4];
      if (now[0] < 0 || now[0] >= world.long || now[1] < 0) return;
      if (world.act[now[0] * ROWS + now[1]] & ACT.solid) {
        if (now[0] !== was[0] && isSoft(world, now[0], was[1])) grow(was[0], was[1]);
        return;
      }
      was = now;
    }
  };
  return (x, feet) => {
    const [col, row] = [x >> 4, (feet - GUN - TOP_LINE) >> 4];
    if (row >= 0 && row < ROWS && !level.has(col * ROWS + row)) {
      level.add(col * ROWS + row);
      for (const dir of [1, -1]) straight(col, row, dir);
    }
    const square = (x >> 2) * 64 + (feet >> 2);
    if (feet - GUN_DIAGONAL < TOP_LINE || slanting.has(square)) return;
    slanting.add(square);
    for (const dir of [1, -1]) upward(x, feet - GUN_DIAGONAL, dir);
  };
}

function search(world, starts, { leaf = true, bud = true, wind = 0, from = 0, to = world.long } = {}) {
  const seen = new Map();
  const queue = [];
  const grown = new Set();
  let fresh = [];
  const winds = wind ? [0, wind] : [0];

  const note = (x, y, how) => {
    const key = keyOf(x, y, how);
    if (x >= from * BLOCK && x < to * BLOCK && !seen.has(key)) {
      seen.set(key, new Set());
      queue.push(key);
    }
    return key;
  };
  const sow = leaf ? sower(world, (col, row) => {
    const id = col * 256 + TOP_LINE + row * BLOCK;
    if (row < 1 || grown.has(id) || !world.plain[col * ROWS + row]) return;
    grown.add(id);
    fresh.push(id);
  }) : () => {};

  const inTheAir = (key, start, plans) => {
    const next = seen.get(key);
    const land = (x, y, vx) => next.add(note(x, y, vx === tune.HERO_RUN ? RIGHT : vx === -tune.HERO_RUN ? LEFT : REST));
    for (const push of winds) {
      for (const plan of plans) {
        const end = fly(world, start, plan, { each: sow, maybe: land, bud: (x, line) => next.add(note(x, line, ON_BUD)), wind: push });
        if (end) land(end.x, end.y, end.vx);
      }
    }
  };
  const stands = (x, y) => world.floor(x, y) === y || world.held(x, y, y) === y;
  const free = (x, y, dir) => world.wall(x, y, dir) < 0 && !(world.at(x, y - SHIN) & (ACT.hurts | ACT.water));
  const drop = (key, x, y, vx, dir) => inTheAir(key, { x, y, vx, vy: 0 }, steering.filter((plan) => plan.dir === dir));

  const run = (key, x, y, dir) => {
    const next = seen.get(key);
    for (const px of [x + dir, x + 2 * dir]) {
      const beside = world.wall(px, y, dir);
      if (beside >= 0) next.add(note(beside, y, REST));
      else if (!free(px, y, dir)) next.add(note(x, y, REST));
      else if (stands(px, y)) next.add(note(px, y, dir > 0 ? RIGHT : LEFT));
      else drop(key, x, y, dir * tune.HERO_RUN, dir);
    }
    let at = x * 256;
    for (let vx = tune.HERO_RUN - STOP; vx > 0; vx -= STOP) {
      at += dir * vx;
      if (!free(at >> 8, y, dir) || !stands(at >> 8, y)) return;
    }
    next.add(note(at >> 8, y, REST));
  };
  const setOff = (key, x, y, dir) => {
    const next = seen.get(key);
    if (free(x + dir, y, dir)) {
      if (stands(x + dir, y)) next.add(note(x + dir, y, REST));
      else drop(key, x, y, 0, dir);
    }
    let at = x * 256;
    for (let vx = tune.HERO_RUN_ADD; vx <= tune.HERO_RUN; vx += tune.HERO_RUN_ADD) {
      at += dir * vx;
      if (!free(at >> 8, y, dir)) return;
      if (!stands(at >> 8, y)) {
        drop(key, at >> 8, y, dir * vx, dir);
        return;
      }
    }
    next.add(note(at >> 8, y, dir > 0 ? RIGHT : LEFT));
  };

  const visit = (key) => {
    const { x, y, how } = placeOf(key);
    if (how === ON_BUD) {
      inTheAir(key, { x, y, vx: 0, vy: -LIFT, thrown: true }, steering);
      return;
    }
    sow(x, y);
    if (how === REST) for (const dir of [1, -1]) setOff(key, x, y, dir);
    else run(key, x, y, how === RIGHT ? 1 : -1);
    const early = stands(x + CARE, y) && stands(x - CARE, y);
    if (early && x % (how === REST ? 2 : 3) === 0) {
      inTheAir(key, { x, y, vx: [0, tune.HERO_RUN, -tune.HERO_RUN][how], vy: -tune.HERO_JUMP }, jumps);
    }
    const [col, row] = [x >> 4, (y - TOP_LINE) >> 4];
    const takesBud = bud && how === REST && (y & 15) === 0 && row > 0 && row < ROWS && isSoft(world, col, row) && world.plain[col * ROWS + row - 1];
    if (takesBud && !(world.at(x, y - HEADROOM) & ACT.solid)) seen.get(key).add(note(x, y, ON_BUD));
  };

  for (const { x, y } of starts) note(x, y, REST);
  while (queue.length || fresh.length) {
    while (queue.length) visit(queue.pop());
    const again = new Set();
    for (const id of fresh) {
      world.tops.add(id);
      const middle = (id >> 8) * BLOCK + BLOCK / 2;
      for (const key of seen.keys()) if (Math.abs((key >> 8) - middle) < NEAR) again.add(key);
    }
    fresh = [];
    queue.push(...again);
  }
  for (const id of grown) world.tops.delete(id);
  return { seen, leaves: grown };
}

const isFirm = (world, { x, y, how }) => how !== ON_BUD && world.floor(x, y) === y;
const rowName = (y) => `r${((y - TOP_LINE) >> 4) + 1}`;

/** Places from which no way leads to the gate, as stretches on one line. */
function deadEnds(seen, isGoal) {
  const back = new Map();
  for (const [key, next] of seen) for (const to of next) (back.get(to) ?? back.set(to, []).get(to)).push(key);
  const good = new Set([...seen.keys()].filter(isGoal));
  const queue = [...good];
  while (queue.length) {
    for (const key of back.get(queue.pop()) ?? []) {
      if (good.has(key)) continue;
      good.add(key);
      queue.push(key);
    }
  }
  const lost = [...seen.keys()].filter((key) => !good.has(key) && (key & 3) === REST).map(placeOf).sort((a, b) => a.y - b.y || a.x - b.x);
  const list = [];
  for (const { x, y } of lost) {
    const last = list.at(-1);
    if (last?.y === y && x - last.to <= BLOCK) last.to = x;
    else list.push({ y, from: x, to: x });
  }
  return list;
}

const BAIZE = "GH+&";
const HEAD_LONG = 3;
const ROLLY_DRIFTS = 0.4;             // columns for each row it falls
const SIDES = ["left", "right"];

/** The map once its statues lie on one side of their plinths and its Rollys have run from wall to wall. */
function tornUp({ blocks, map: { grid, long }, things }, side) {
  const crack = blocks.find(({ alias }) => alias === "crack");
  const torn = grid.map((row) => [...row]);
  const tear = (col, row) => {
    if (BAIZE.includes(torn[row]?.[col]?.char ?? " ")) torn[row][col] = crack;
  };
  const open = (col, row) => col >= 0 && col < long && !isSolid(grid[row][col]);
  const holds = (col, row) => row + 1 >= ROWS || isSolid(grid[row + 1][col]);
  for (const { name, col, row } of things) {
    if (name === "statue") for (let i = 0; i < HEAD_LONG; i++) tear(side === "left" ? col - 1 - i : col + 2 + i, row + 1);
    if (name !== "rolly") continue;
    let [c, r] = [col, row];
    while (open(c - 1, r) && holds(c, r)) c--;
    if (!holds(c, r)) {
      while (!holds(c, r)) r++;
      c -= Math.round((r - row) * ROLLY_DRIFTS);
      tear(c, r + 1);
    }
    for (const dir of [-1, 1]) {
      let end = c;
      while (open(end + dir, r) && holds(end + dir, r)) end += dir;
      tear(end, r + 1);
    }
  }
  return torn;
}

export function examine(stage, side) {
  const { long } = stage.map;
  const grid = side ? tornUp(stage, side) : stage.map.grid;
  const world = new World({ grid, roof: stage.head.roof.roof, things: stage.things });
  const wind = stage.head.wind[0];
  const start = { x: START_COL * BLOCK + BLOCK / 2, y: TOP_LINE + surface(grid, START_COL) * BLOCK };
  const isGoal = (key) => (key >> 8) >= stage.head.gate * BLOCK && isFirm(world, placeOf(key));
  const firmOf = (seen) => [...seen.keys()].map(placeOf).filter((place) => isFirm(world, place));
  const farthest = (places) => places.reduce((most, { x }) => Math.max(most, x >> 4), -1);

  const whole = search(world, [start], { wind });
  const result = { passed: [...whole.seen.keys()].some(isGoal), far: farthest(firmOf(whole.seen)), leaves: whole.leaves.size, needs: [], dead: [] };
  if (!result.passed) return result;
  result.dead = deadEnds(whole.seen, isGoal);

  let starts = [start];
  for (;;) {
    const bare = search(world, starts, { leaf: false, bud: false, wind });
    if ([...bare.seen.keys()].some(isGoal)) return result;
    const far = farthest(firmOf(bare.seen));
    const near = { wind, from: Math.max(0, far - 24), to: Math.min(long, far + 24) };
    const here = firmOf(bare.seen).filter(({ x, how }) => how === REST && x >> 4 > far - 24);
    const past = (options) => farthest(firmOf(search(world, here, { ...near, ...options }).seen)) > far;
    const beyond = firmOf(whole.seen).filter(({ x, how }) => how === REST && x >> 4 > far);
    const nearest = Math.min(...beyond.map(({ x }) => x >> 4));
    starts = beyond.filter(({ x }) => x >> 4 <= nearest + 1);
    result.needs.push({
      col: far + 1, leaf: past({ bud: false }), bud: past({ leaf: false }),
      low: Math.max(...here.filter(({ x }) => x >> 4 >= far - 1).map(({ y }) => y)), high: Math.min(...starts.map(({ y }) => y)),
    });
  }
}

function report(id) {
  const stage = readStage(id);
  if (!stage.blocks.some(({ alias }) => alias === "crack")) return tell(id, examine(stage));
  return SIDES.map((side) => tell(`${id}, statues to the ${side}`, examine(stage, side))).every(Boolean);
}

function tell(name, { passed, far, needs, dead, leaves }) {
  if (!passed) {
    console.log(`${name}: there is no way to the gate. The farthest ground she stands on is column ${far}.`);
    return false;
  }
  console.log(`${name}: the gate can be reached with millet only. A leaf can grow in ${leaves} places.`);
  console.log(needs.length ? `  Where a plant is needed (${needs.length}):` : "  No plant is needed anywhere.");
  for (const { col, leaf, bud, low, high } of needs) {
    const what = leaf && bud ? "a leaf or a bud" : leaf ? "a leaf" : bud ? "a bud" : "leaves and a bud together";
    console.log(`    column ${col}: ${what}, from ${rowName(low)} to ${rowName(high)}, ${(low - high) / BLOCK} blocks up`);
  }
  for (const { y, from, to } of dead) console.log(`  No way on from columns ${from >> 4} to ${to >> 4} on ${rowName(y)}.`);
  return dead.length === 0;
}

// ---- The table ----

const openGround = () => new World({ grid: Array.from({ length: ROWS }, () => new Array(64).fill({ kind: "air", act: 0 })) });

/** Her arc over open ground at full speed: how high, and how far she has come when she is back at a height. */
function arc(vy, plan, thrown = false) {
  const path = [];
  fly(openGround(), { x: 100, y: 170, vx: tune.HERO_RUN, vy, thrown }, { dir: 1, ...plan }, { each: (x, y) => path.push([x - 100, 170 - y]) });
  const peak = Math.max(...path.map(([, up]) => up));
  const top = path.findIndex(([, up]) => up === peak);
  const back = (height) => path.findIndex(([, up], frame) => frame > top && up <= height);
  return { peak, frames: back(0) + 1, across: path[back(0)][0], onto: (blocks) => (peak >= blocks * BLOCK ? path[back(blocks * BLOCK)][0] : null) };
}

function table() {
  const moves = [
    ["Hop (A for 1 frame)", arc(-tune.HERO_JUMP, { hold: 1 })],
    ["Full jump", arc(-tune.HERO_JUMP, {})],
    ["Bud", arc(-LIFT, {}, true)],
    ["Gourd bud", arc(-liftOf("gourd"), {}, true)],
  ];
  console.log("| Move | Peak | Lands at the same level after | On a surface higher by, in blocks | Landing lower |\n|---|---|---|---|---|");
  for (const [name, { peak, frames, across, onto }] of moves) {
    const higher = [1, 2, 3, 4, 5, 6, 7].map((n) => [n, onto(n)]).filter(([, px]) => px !== null).map(([n, px]) => `${n}: ${px} px`).join("; ");
    console.log(`| ${name} | ${peak} px | ${frames} frames, ${across} px | ${higher} | 1 down: ${onto(-1)} px; 2: ${onto(-2)} |`);
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  try {
    if (args.includes("--table")) table();
    else process.exitCode = (args.length ? args : stageNames()).map(report).every(Boolean) ? 0 : 1;
  } catch (e) {
    if (!(e instanceof DataError)) throw e;
    console.error(`reach: ${e.message}`);
    process.exitCode = 1;
  }
}

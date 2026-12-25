// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// What the game publishes in its memory, found by label, as one object a frame.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [FOES, PLANTS, PICKUPS] = [6, 4, 2];
const OAM = 256;

export const GAME = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ROM = join(GAME, "build", "tansy-runs-wild.nes");

const PARTS = {
  screen: "screen_id", stage: "stage_no", gate: "gate_no", mins: "stage_mins", secs: "stage_secs", score: ["score", 2], beds: "beds",
  x: ["hero_x", 2], xSub: "hero_xs", y: "hero_y", vx: ["hero_vx", -2], vy: ["hero_vy", -2], st: "hero_st", face: "hero_face",
  air: "hero_air", onPlant: "hero_on_plant", onBand: "hero_on_band", thrown: "hero_thrown", safe: "hero_safe",
  hearts: "hearts", tries: "tries", seed: "seed", tin: "tin", tinCount: "tin_n",
  leaves: "leaves_grown", boss: "boss_st", bossHp: "boss_hp", bossX: ["boss_x", -2], bossWide: "boss_w", cam: ["cam_x", 2], seedGone: "seed_gone", wind: ["foe_push", -2],
};
const LISTS = {
  plants: ["plant_on", PLANTS], plantCols: ["plant_col", PLANTS], plantRows: ["plant_row", PLANTS], dropped: ["drop_part", 4],
  kinds: ["foe_kind", FOES], states: ["foe_st", FOES], hps: ["foe_hp", FOES], flags: ["foe_flags", FOES], xl: ["foe_xl", FOES], xh: ["foe_xh", FOES],
  ys: ["foe_y", FOES], vxl: ["foe_vxl", FOES], vxh: ["foe_vxh", FOES], vyl: ["foe_vyl", FOES], vyh: ["foe_vyh", FOES],
  pickKinds: ["pick_kind", PICKUPS], pickYs: ["pick_y", PICKUPS], pickXs: ["pick_x", 2 * PICKUPS], oam: ["pc_oam", OAM],
};

const word = (low, high) => low + 256 * high;
const signed = (low, high) => (word(low, high) ^ 0x8000) - 0x8000;

/** more: labels to watch besides, as [name, bytes]; the state has them in s.more. */
export function openGame(more = []) {
  if (!existsSync(ROM)) throw new Error("build/tansy-runs-wild.nes is missing; run tools/build.mjs first");
  const labels = new Map([...readFileSync(ROM.replace(/nes$/, "lbl"), "utf8").matchAll(/^al ([0-9A-F]+) \.(\S+)/gm)].map(([, at, label]) => [label, parseInt(at, 16)]));
  const at = (label) => {
    const found = labels.get(label) ?? labels.get(`_${label}`);
    if (found === undefined) throw new Error(`build/tansy-runs-wild.lbl has no ${label}`);
    return found;
  };
  const list = [
    ...Object.entries(PARTS).map(([name, part]) => [name, ...[part, 1].flat().slice(0, 2)]),
    ...more.map(([label, size]) => [`more ${label}`, label, size]),
    ...Object.entries(LISTS).map(([name, [label, size]]) => [name, label, size]),
  ];
  const watched = list.flatMap(([, label, size]) => Array.from({ length: Math.abs(size) }, (_, i) => at(label) + i));

  function stateOf(bytes, frame, events) {
    const s = { frame, events, more: {} };
    let from = 0;
    for (const [name, , size] of list) {
      const own = bytes.slice(from, (from += Math.abs(size)));
      if (name.startsWith("more ")) s.more[name.slice(5)] = own;
      else if (Object.hasOwn(LISTS, name)) s[name] = own;
      else s[name] = size === 1 ? own[0] : size === 2 ? word(...own) : signed(...own);
    }
    s.foes = s.kinds.map((kind, i) => ({
      slot: i, kind, st: s.states[i], hp: s.hps[i], flags: s.flags[i], x: word(s.xl[i], s.xh[i]), y: s.ys[i],
      vx: signed(s.vxl[i], s.vxh[i]), vy: signed(s.vyl[i], s.vyh[i]),
    }));
    s.picks = s.pickKinds.map((kind, i) => ({ kind, x: word(s.pickXs[2 * i], s.pickXs[2 * i + 1]), y: s.pickYs[i] })).filter(({ kind }) => kind);
    return s;
  }
  return { at, watched, stateOf, nothing: stateOf(new Array(watched.length).fill(0), 0, []) };
}

/** Every stage's map as a runner sees it, in the order of stage_no. Rows are 0 to 7, as in the code. */
export async function groundOf() {
  const { ACT, ROWS, readStage, stageNames } = await import("../data/stage-file.mjs");
  return stageNames().map((name) => {
    const { grid } = readStage(name).map;
    const act = (col, row) => (row < 0 || row >= ROWS ? 0 : grid[row][col]?.act ?? ACT.solid);
    const solid = (col, row) => (act(col, row) & ACT.solid) !== 0;
    const holds = (col, row) => (act(col, row) & (ACT.solid | ACT.oneway)) !== 0;
    const pit = (col, from) => {
      for (let row = from; row < ROWS; row++) if (holds(col, row)) return false;
      return true;
    };
    const soft = (col, row) => (act(col, row) & ACT.soft) !== 0;
    const beds = grid.flatMap((line, row) => line.flatMap(({ kind, soft: bare }, col) => (kind === "bed" && bare ? [{ col, row }] : [])));
    return { solid, pit, soft, beds };
  });
}

/** The codes of the cheats of these names, and the names that game.json does not have. */
export function cheatCodes(ids) {
  const known = JSON.parse(readFileSync(join(GAME, "game.json"), "utf8")).cheats ?? [];
  const found = ids.map((id) => known.find((cheat) => cheat.id === id));
  return { codes: found.flatMap((cheat) => cheat?.code ?? []), missing: ids.filter((_, i) => !found[i]) };
}

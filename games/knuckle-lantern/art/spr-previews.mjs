// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Canvas, UI } from "./lib.mjs";
import { FIGHTER_COLS } from "./fighters.mjs";
import { FX_PAL } from "./effects.mjs";
import { NO_WEAPON, POSE_NAMES, TURNS, WEAPON_NAMES } from "./weapons.mjs";

const FX_COLS = [0x0f, ...FX_PAL];
const DECK = 0x07;
const SKY = 0x0c;
const CAST = [
  ["BAO", "BAO"], ["SKEWER", "SKEWER"], ["TOFU", "TOFU"], ["WOK", "WOK"],
  ["CHILI", "CHILI"], ["MOCHI", "MOCHI"], ["NOODLE", "NOODLE"],
];
const LINE_UP = [4, 1, 0, 2, 5, 6, 3].map((i) => CAST[i]);
const POSES = { CHILI: "POSE_CHILI", MOCHI: "POSE_MOCHI", NOODLE: "POSE_NOODLE" };
const HELD = [
  "IDLE0", "IDLE1", "WALK0", "WALK1", "WALK2", "WALK3", "RUN0", "RUN1", "RUN2", "JUMP", "FALL", "HURT_HIGH",
  "HURT_LOW", "SWING_WIND", "SWING", "THROW", "KICK", "SPIN_WIND", "SPIN_KICK", "AIR_KICK", "SLIDE", "CHARGE0",
  "SLAM_UP", "SLAM_DOWN", "GETUP", "TAUNT", "UPPER_WIND", "UPPER", "WIN0", "WIN1", "WHIRL0", "WHIRL1",
];

export function writeSpritePreviews(out, { tiles, tilesFor, heads, body, fx, weapons, hands }) {
  mkdirSync(out, { recursive: true });
  const frame = Object.fromEntries(body.map((f, i) => [f.name, { ...f, hand: hands[i] }]));
  const effect = Object.fromEntries(fx.map((e) => [e.name, e.parts]));
  const pals = (col) => {
    const own = [0x0f, ...FIGHTER_COLS[col]];
    return [own, own, own, FX_COLS];
  };

  function fighter(c, name, [head, col], x, y, left, weapon = null) {
    const f = frame[name];
    const own = tilesFor(head);
    if (weapon !== null && f.hand.pose !== NO_WEAPON) {
      const gx = left ? x - f.hand.dx : x + f.hand.dx;
      c.sprite(weapons[weapon][f.hand.pose], tiles, gx, y + f.hand.dy, left, pals(col));
    }
    c.sprite(f.parts, own, x, y, left, pals(col));
    if (f.mood !== 0xff) {
      c.sprite(heads[head][f.mood], own, left ? x - f.head[0] : x + f.head[0], y + f.head[1], left, pals(col));
    }
  }

  function sheet(file, cells, { w, h, perRow, scale, foot = 6 }) {
    const c = new Canvas(perRow * w, Math.ceil(cells.length / perRow) * h);
    cells.forEach((cell, i) => {
      const x = (i % perRow) * w;
      const y = Math.floor(i / perRow) * h;
      c.rect(x + 1, y + 7, w - 2, h - 26, SKY);
      c.rect(x + 1, y + h - 20, w - 2, 19, DECK);
      cell.draw(c, x + w / 2, y + h - foot);
    });
    const big = c.scaled(scale);
    cells.forEach((cell, i) => {
      const x = ((i % perRow) * w + 1) * scale;
      big.text(x, Math.floor(i / perRow) * h * scale + 4, cell.label, UI.label, scale > 3 ? 2 : 1);
    });
    big.write(join(out, file));
  }

  for (const cast of CAST) {
    const shown = body.filter((f) => !f.name.startsWith("POSE_") || POSES[cast[0]] === f.name);
    const cells = shown.map((f) => ({ label: f.name, draw: (c, x, y) => fighter(c, f.name, cast, x, y, false) }));
    sheet(`all-${cast[0].toLowerCase()}.png`, cells, { w: 48, h: 68, perRow: 10, scale: 3 });
  }

  const STATES = [["", "IDLE0"], ["HURT", "HURT_HIGH"], ["KO", "DOWN"], ["POSE", "TAUNT"]];
  sheet("line-up.png", STATES.flatMap(([state, n]) => LINE_UP.map((cast) => ({
    label: `${cast[0]} ${state}`,
    draw: (c, x, y) => {
      const name = state !== "POSE" ? n : cast[0] === "BAO" ? "WIN1" : POSES[cast[0]] ?? n;
      const shown = state === "POSE" && cast[0] === "BAO" ? ["BAO_CHEER", "BAO"] : cast;
      fighter(c, name, shown, x, y, cast[0] !== "BAO", cast[0] === "NOODLE" ? "PIN" : null);
    },
  }))), { w: 46, h: 72, perRow: 7, scale: 4 });

  const RIVAL_STATES = [["", "IDLE0"], ["HURT", "HURT_HIGH"], ["KO", "DOWN"], ["POSE", null]];
  sheet("rivals.png", CAST.slice(4).flatMap((cast) => RIVAL_STATES.map(([state, n]) => ({
    label: `${cast[0]} ${state}`,
    draw: (c, x, y) => fighter(c, n ?? POSES[cast[0]], cast, x, y, false, cast[0] === "NOODLE" ? "PIN" : null),
  }))), { w: 48, h: 72, perRow: 4, scale: 7 });

  const BACKS =[["DARK", 0x0f], ["BRIGHT", 0x28], ["RED", 0x16], ["WHITE", 0x30], ["NIGHT", 0x01], ["PINK", 0x25]];
  const arrows = new Canvas(BACKS.length * 40, 48);
  BACKS.forEach(([, colour], i) => {
    arrows.rect(i * 40, 0, 40, 48, colour);
    arrows.sprite(effect.GO0, tiles, i * 40 + 20, 12, false, pals("BAO"));
    arrows.sprite(effect.GO1, tiles, i * 40 + 20, 36, false, pals("BAO"));
  });
  arrows.scaled(5).write(join(out, "go.png"));

  const TURN = [["WHIRL0", false], ["WHIRL1", false], ["WHIRL0", true], ["WHIRL1", true]];
  const whirl = (cast, lift) => TURN.concat(TURN).map(([n, left], i) => ({
    label: `${i}`,
    draw: (c, x, y) => {
      fighter(c, n, cast, x, y - lift, left);
      c.sprite(effect[i & 1 ? "RING1" : "RING0"], tiles, x, y - lift - 14, false, pals(cast[1]));
      c.sprite(effect.SHADOW, tiles, x, y, false, pals(cast[1]));
    },
  }));
  sheet("whirl.png", [...whirl(CAST[0], 16), ...whirl(CAST[2], 10)], { w: 56, h: 76, perRow: 8, scale: 4 });

  for (const w of WEAPON_NAMES) {
    const cells = HELD.map((n, i) => ({
      label: n, draw: (c, x, y) => fighter(c, n, CAST[0], x, y, false, w),
    }));
    for (const n of ["IDLE0", "WALK1", "SWING_WIND", "SWING"]) {
      cells.push({ label: `${n}<`, draw: (c, x, y) => fighter(c, n, CAST[1], x, y, true, w) });
    }
    for (const n of ["IDLE0", "WALK1", "SWING_WIND", "SWING"]) {
      cells.push({ label: n, draw: (c, x, y) => fighter(c, n, CAST[2], x, y, false, w) });
    }
    sheet(`held-${w.toLowerCase()}.png`, cells, { w: 60, h: 70, perRow: 8, scale: 4 });
  }

  const poses = WEAPON_NAMES.flatMap((w) => POSE_NAMES.map((p, i) => ({
    label: `${w} ${p}`,
    draw: (c, x, y) => c.sprite(weapons[w][i], tiles, x, p === "GROUND" ? y : y - 24, false, pals("BAO")),
  })));
  const hot = Array(4).fill(FX_COLS);
  const flying = WEAPON_NAMES.flatMap((w) => TURNS.map((p) => ({
    label: `${w} ${p}`,
    draw: (c, x, y) => {
      c.sprite(effect.STREAK, tiles, x - 14, y - 24, false, hot);
      c.sprite(weapons[w][POSE_NAMES.indexOf(p)], tiles, x, y - 24, false, hot);
    },
  })));
  sheet("weapons.png", poses, { w: 56, h: 62, perRow: POSE_NAMES.length, scale: 4 });
  sheet("weapons-air.png", flying, { w: 56, h: 62, perRow: TURNS.length, scale: 4 });

  const hit = (n) => ({
    label: n,
    draw: (c, x, y) => {
      fighter(c, "SWING", CAST[0], x - 20, y, false, "PIN");
      fighter(c, "HURT_HIGH", CAST[2], x + 16, y, true);
      c.sprite(effect[n], tiles, x + 8, y - 22, false, pals("BAO"));
    },
  });
  const run = (n) => ({
    label: `${n} STREAK`,
    draw: (c, x, y) => {
      c.sprite(effect.STREAK, tiles, x - 18, y - 14, false, pals("BAO"));
      fighter(c, n, CAST[0], x, y, false);
    },
  });
  sheet("hits.png", [
    hit("BURST0"), hit("BURST1"), hit("BURST2"), hit("IMPACT1"), run("RUN0"), run("RUSH_PUNCH"),
  ], { w: 84, h: 66, perRow: 3, scale: 5 });

  const scene = new Canvas(256, 112, SKY);
  for (let y = 32; y < 112; y += 8) {
    scene.rect(0, y, 256, 8, DECK);
    scene.rect(0, y, 256, 1, 0x17);
  }
  const lying = (w, x, y) => scene.sprite(weapons[w][0], tiles, x, y, false, pals("BAO"));
  lying("PAN", 34, 100);
  lying("PIN", 224, 72);
  scene.sprite(effect.STREAK, tiles, 52, 56, false, pals("BAO"));
  fighter(scene, "RUN0", CAST[0], 72, 70, false, "PIN");
  fighter(scene, "SWING_WIND", CAST[1], 116, 72, true, "PAN");
  fighter(scene, "SWING", CAST[0], 80, 108, false, "PAN");
  fighter(scene, "HURT_HIGH", CAST[2], 118, 108, true);
  scene.sprite(effect.BURST1, tiles, 110, 86, false, pals("BAO"));
  fighter(scene, "WHIRL1", CAST[0], 176, 84, false);
  scene.sprite(effect.RING1, tiles, 176, 70, false, pals("BAO"));
  scene.sprite(effect.SHADOW, tiles, 176, 104, false, pals("BAO"));
  fighter(scene, "IDLE0", CAST[3], 214, 108, true);
  scene.sprite(effect.ICON_PAN, tiles, 12, 12, false, pals("BAO"));
  scene.sprite(effect.ICON_PIN, tiles, 32, 12, false, pals("BAO"));
  scene.scaled(5).write(join(out, "scene.png"));

  sheet("effects.png", fx.map((e) => ({
    label: e.name, draw: (c, x, y) => c.sprite(e.parts, tiles, x, y - 16, false, pals("BAO")),
  })), { w: 48, h: 48, perRow: 10, scale: 3 });

  const t = new Canvas(16 * 9 + 1, 16 * 9 + 1, UI.line);
  const own = [0x2d, ...FIGHTER_COLS.BAO];
  tiles.forEach((px, i) => t.tile(px, 1 + (i % 16) * 9, 1 + Math.floor(i / 16) * 9, 0, own, false));
  t.scaled(5).write(join(out, "tiles.png"));
}

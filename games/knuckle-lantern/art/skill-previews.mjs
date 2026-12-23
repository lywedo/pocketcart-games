// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Puts the skill sprites on the stage as built: its tile sheets, packed screens, bands and palettes.

import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readIndexed } from "../tools/pngio.mjs";
import { Canvas, UI, unpackScreen } from "./lib.mjs";
import { mostOnLine } from "./spr-lib.mjs";
import { FIGHTER_COLS } from "./fighters.mjs";
import { FX_PAL } from "./effects.mjs";

const WORLD_X = 32;
const RING = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
const RING_FLIPS = [0x00, 0x80, 0x80, 0xc0, 0xc0, 0x40, 0x40, 0x00];
const NEW = ["LBOMB0", "LBOMB1", "FLAME", "PUFF"];

function table(asm, label) {
  const lines = asm.split("\n");
  const out = [];
  for (let i = lines.indexOf(`${label}:`) + 1; lines[i]?.startsWith("    .byte"); i++) {
    out.push(...lines[i].slice(10).split(",").map((s) => {
      const v = s.trim();
      return v.startsWith("$") ? parseInt(v.slice(1), 16) : /^\d/.test(v) ? Number(v) : v;
    }));
  }
  return out;
}

function stage(root) {
  const asm = readFileSync(join(root, "src", "gfx_bg.s"), "utf8");
  const screens = ["_gfx_nt_stage_a", "_gfx_nt_stage_b"].map((n) => unpackScreen(table(asm, n)));
  const pal = table(asm, "_gfx_pal_stage");
  const raw = table(asm, "_gfx_stage_bands");
  const sheets = {};
  const sheet = (name) => {
    sheets[name] ??= readIndexed(join(root, "assets", "chr", `${name}.png`)).rows;
    return sheets[name];
  };
  const bands = [];
  for (let i = 0; i < raw.length; i += 5) {
    const bank = raw[i + 2] === 0xff ? bands.at(-1)?.bank : raw[i + 2].slice(4).toLowerCase().replace("_", "-");
    bands.push({ line: raw[i], bank });
  }
  const c = new Canvas(256, 240, 0x0f);
  for (let y = 0; y < 240; y++) {
    const band = bands.findLast((b) => b.line <= y);
    for (let x = 0; x < 256; x++) {
      const wx = x + (band.line ? WORLD_X : 0);
      const nt = screens[wx >> 8];
      const col = (wx & 255) >> 3;
      const id = nt[(y >> 3) * 32 + col];
      const rows = sheet(id < 128 ? "bg-common" : band.bank);
      const n = id & 127;
      const v = rows[(n >> 4) * 8 + (y & 7)][(n & 15) * 8 + (wx & 7)];
      const group = nt[960 + (y >> 5) * 8 + (col >> 2)];
      const p = (group >> (((y >> 4) & 1) * 4 + ((col >> 1) & 1) * 2)) & 3;
      if (v) c.set(x, y, pal[p * 4 + v]);
    }
  }
  return c;
}

export function writeSkillPreviews(out, root, { tiles, heads, body, fx }) {
  mkdirSync(out, { recursive: true });
  const frames = Object.fromEntries(body.map((f) => [f.name, f]));
  const effects = Object.fromEntries(fx.map((e) => [e.name, e.parts]));
  const pals = (col) => {
    const own = [0x0f, ...FIGHTER_COLS[col]];
    return [own, own, own, [0x0f, ...FX_PAL]];
  };
  const fxPals = pals("BAO");
  const flipped = (parts, flip) => parts.map((p) => ({
    ...p,
    dx: flip & 0x40 ? -p.dx - 8 : p.dx,
    dy: flip & 0x80 ? -p.dy - 8 : p.dy,
    attr: p.attr ^ flip,
  }));
  const put = (c, name, x, y, flip = 0) => c.sprite(flipped(effects[name], flip), tiles, x, y, false, fxPals);
  function fighter(c, name, head, col, x, y, left) {
    const f = frames[name];
    c.sprite(f.parts, tiles, x, y, left, pals(col));
    if (f.mood !== 0xff) {
      c.sprite(heads[head][f.mood], tiles, x + (left ? -1 : 1) * f.head[0], y + f.head[1], left, pals(col));
    }
  }
  const base = stage(root);
  const scene = () => {
    const c = new Canvas(256, 240);
    c.px.set(base.px);
    return c;
  };
  const save = (c, name) => c.scaled(4).write(join(out, name));

  for (const [name, r] of [["burst-near.png", 24], ["burst-far.png", 56]]) {
    const c = scene();
    fighter(c, "SWING_WIND", "BAO", "BAO", 128, 184, false);
    fighter(c, "HURT_HIGH", "SKEWER", "SKEWER", 172, 180, true);
    fighter(c, "HURT_LOW", "TOFU", "TOFU", 70, 192, false);
    RING.forEach(([dx, dy], i) => {
      put(c, "FLAME", Math.round(128 + dx * r), Math.round(164 + dy * r * 0.7), RING_FLIPS[i]);
    });
    save(c, name);
  }

  const steam = scene();
  fighter(steam, "IDLE0", "BAO", "BAO", 64, 184, false);
  for (const [x, y, head] of [[132, 176, "SKEWER"], [196, 196, "TOFU"]]) {
    fighter(steam, "HURT_HIGH", head, head, x, y, true);
    for (const [dx, dy, flip] of [[-10, -14, 0], [9, -22, 0x40], [-6, -34, 0xc0], [7, -44, 0x80]]) {
      put(steam, "PUFF", x + dx, y + dy, flip);
    }
  }
  save(steam, "steam.png");

  const rain = scene();
  fighter(rain, "WIN0", "BAO", "BAO", 122, 194, false);
  fighter(rain, "HURT_LOW", "SKEWER", "SKEWER", 60, 186, false);
  fighter(rain, "HURT_HIGH", "TOFU", "TOFU", 200, 200, true);
  const bombs = [[28, 52, 0], [84, 80, 1], [150, 62, 2], [178, 112, 3], [230, 136, 0], [96, 158, 1]];
  for (const [x, y, step] of bombs) put(rain, step & 1 ? "LBOMB1" : "LBOMB0", x, y, step === 3 ? 0x40 : 0);
  save(rain, "festival.png");

  const cells = NEW.flatMap((n) => [[n, 0], [n, 0x40], [n, 0x80], [n, 0xc0]]);
  const sheet = new Canvas(8 * 26, 2 * 2 * 26);
  cells.forEach(([n, flip], i) => {
    for (const [half, colour] of [[0, 0x0f], [1, 0x04]]) {
      const x = (i % 8) * 26;
      const y = (Math.floor(i / 8) * 2 + half) * 26;
      sheet.rect(x + 1, y + 1, 24, 24, colour);
      put(sheet, n, x + 13, y + 13, flip);
    }
  });
  const big = sheet.scaled(8);
  cells.forEach(([n, flip], i) => {
    const mark = ["", " H", " V", " HV"][flip >> 6];
    big.text((i % 8) * 208 + 12, Math.floor(i / 8) * 416 + 10, `${n}${mark}`, UI.label, 2);
  });
  big.write(join(out, "skill-sprites.png"));
  for (const n of NEW) {
    const ids = [...new Set(effects[n].map((p) => `$${p.tile.toString(16).toUpperCase()}`))];
    const pal = effects[n].map((p) => p.attr & 3);
    console.log(`  FX_${n}: tiles ${ids.join(" ")}, palette ${[...new Set(pal)]}, on a line ${mostOnLine(effects[n])}`);
  }
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shows the screens as the engine will: bands scrolled, banks stepped, colours cycled, sprites on the floor.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Canvas, SpriteBank, UI, grid, layer, slice } from "./lib.mjs";
import { BODY_MAP, FIGHTER_COLS, FRAMES, HEADS, SMEAR_MAP } from "./fighters.mjs";
import { FX, FX_MAP, FX_PAL } from "./effects.mjs";
import { BANK_BASE, COLS, bandAt } from "./bg-lib.mjs";
import { BANNER_COL, BANNER_ROW, TRAVEL, WORLD_X, shiftOf } from "./bg-scene.mjs";

// cam and travel are in floor pixels at full weight. swap shows a skill's backdrop: { bankOf, frame, pals, oneScroll }.
export function compose(screen, look, { clock = 0, cam = 0, travel = 0, stage = true, swap = null } = {}) {
  const { common, banks } = look;
  const { pals, cycles } = swap?.pals ? { pals: swap.pals, cycles: [] } : look;
  const c = new Canvas(256, 240, 0x0f);
  const now = pals.map((p) => [...p]);
  for (const cy of cycles) {
    const step = cy.colours[Math.floor(clock / cy.rate) % cy.colours.length];
    now[cy.pal].splice(1, 3, ...step);
  }
  let live = null;
  let frame = 0;
  screen.bands.forEach((b, i) => {
    if (b.bank) {
      live = banks[b.bank];
      frame = Math.floor(clock / b.rate) % b.frames;
      const other = b.strip ? null : swap?.bankOf(b.bank);
      if (other) [live, frame] = [other, swap.frame % other.frames];
    }
    const move = swap?.oneScroll && i > 0 && !b.strip ? screen.bands[2].move : b.move;
    const scroll = !stage ? Math.floor((clock * b.move) / 16) : i === 0 ? 0 : WORLD_X + shiftOf(move, cam + travel);
    const end = screen.bands[i + 1]?.line ?? 240;
    for (let y = b.line; y < end; y++) {
      const row = y >> 3;
      for (let x = 0; x < 256; x++) {
        const wx = (x + scroll) & 511;
        const id = screen.nt[row * COLS + (wx >> 3)];
        const t = id >= BANK_BASE ? live?.tiles[id - BANK_BASE]?.[frame] : common.slots[id];
        const v = t ? t[(y & 7) * 8 + (wx & 7)] : 0;
        c.px[y * 256 + x] = v ? now[screen.pal[row >> 1][wx >> 4]][v] : 0x0f;
      }
    }
  });
  return c;
}

const sprites = new SpriteBank();
const heads = Object.fromEntries(Object.entries(HEADS).map(([name, list]) => [name, list.map((text) => {
  const px = layer(grid(text), BODY_MAP);
  return slice(px, { ax: px[0].length / 2, oy: px.length, bandRow: px.length, pal: 0, bank: sprites });
})]));
const bodies = Object.fromEntries(Object.entries(FRAMES).map(([name, f]) => {
  const oy = f.rows.length;
  const opts = { ax: f.ax, oy, bandRow: f.mood === 0xff ? oy : oy + f.head[1], bank: sprites };
  const parts = [
    ...slice(layer(f.rows, BODY_MAP), { ...opts, pal: 0 }), ...slice(layer(f.rows, SMEAR_MAP), { ...opts, pal: 3 }),
  ];
  return [name, { ...f, parts }];
}));

export function fighter(c, head, cols, pose, x, y, left = false) {
  const own = [0x0f, ...FIGHTER_COLS[cols]];
  const pals = [own, own, own, [0x0f, ...FX_PAL]];
  const f = bodies[pose];
  c.sprite(f.parts, sprites.tiles, x, y, left, pals);
  if (f.mood === 0xff) return;
  c.sprite(heads[head][f.mood], sprites.tiles, x + (left ? -1 : 1) * f.head[0], y + f.head[1], left, pals);
}

export function effect(c, name, x, y) {
  const e = FX[name];
  const own = [0x0f, 0x0f, 0x37, 0x16];
  for (const [map, pal] of [...FX_MAP].reverse()) {
    const parts = slice(layer(grid(e.art), map), { ax: e.cx, oy: e.cy, bandRow: 0, alignX: 0, pal, bank: sprites });
    c.sprite(parts, sprites.tiles, x, y, false, [own, own, own, [0x0f, ...FX_PAL]]);
  }
}

const CAST = [
  ["BAO", "BAO", "SPIN_KICK", 100, 182, false],
  ["SKEWER", "SKEWER", "HURT_HIGH", 132, 182, true],
  ["TOFU", "TOFU2", "IDLE1", 204, 150, true],
];
// Who fights where, as [head, colours].
const RIVALS = {
  street: [["CHILI", "CHILI"], ["SKEWER", "SKEWER"], ["TOFU", "TOFU"]],
  roofs: [["SKEWER", "SKEWER3"], ["TOFU", "TOFU3"], ["MOCHI", "MOCHI"]],
  bridge: [["NOODLE", "NOODLE"], ["SKEWER", "SKEWER"], ["TOFU", "TOFU"]],
  gate: [["WOK", "WOK"], ["SKEWER", "SKEWER2"], ["TOFU", "TOFU"]],
};
const lineUp = (name) => [
  ["BAO", "BAO", "IDLE1", 40, 170, false],
  ...(RIVALS[name] ?? []).map(([head, cols], i) => [head, cols, "IDLE1", 100 + i * 52, [186, 150, 206][i], true]),
];
const ALONE = [["BAO", "BAO", "IDLE1", 128, 182, false]];

export function cast(c, screen, cam = 0, list = CAST) {
  const shift = (y) => shiftOf(bandAt(screen.bands, y >> 3).move, cam);
  for (const [, , , x, y] of list) effect(c, "SHADOW", x - shift(y), y);
  for (const [head, cols, pose, x, y, left] of [...list].sort((a, b) => a[4] - b[4])) {
    fighter(c, head, cols, pose, x - shift(y), y, left);
  }
}

function withHud(screen, common, count = "", next = "") {
  const nt = [...screen.nt];
  const { ids } = common;
  const text = (col, row, s) => [...s].forEach((ch, i) => (nt[row * COLS + col + i] = ch.charCodeAt(0)));
  const bar = (col, row, n, v) => {
    nt[row * COLS + col] = ids.GFX_T_BAR_L;
    for (let i = 0; i < n; i++) nt[row * COLS + col + 1 + i] = ids[`GFX_T_BAR${Math.max(0, Math.min(4, v - i * 4))}`];
    nt[row * COLS + col + 1 + n] = ids.GFX_T_BAR_R;
  };
  text(2, 1, "BAO");
  text(17, 1, "SKEWER");
  text(24, 1, "TOFU");
  bar(2, 2, 12, 37);
  bar(17, 2, 4, 9);
  bar(24, 2, 4, 14);
  if (count) {
    [...count].forEach((ch, i) => {
      nt[3 * COLS + 2 + i] = common.bigTop[ch.charCodeAt(0) - 32];
      nt[4 * COLS + 2 + i] = common.bigBot[ch.charCodeAt(0) - 32];
    });
    text(3 + count.length, 3, `HITS ${next}`);
    bar(3 + count.length, 4, 8, 32);
  }
  return { ...screen, nt };
}

function withBanner(screen, common, str, col = BANNER_COL) {
  const nt = [...screen.nt];
  const put = (i, ch) => {
    nt[BANNER_ROW * COLS + col + i] = common.bigTop[ch];
    nt[(BANNER_ROW + 1) * COLS + col + i] = common.bigBot[ch];
  };
  for (let i = 0; i < 16; i++) put(i, 0);
  [...str].forEach((ch, i) => put(((16 - str.length) >> 1) + i, ch.charCodeAt(0) - 32));
  return { ...screen, nt };
}

function withCrates(screen, ids, list) {
  const nt = [...screen.nt];
  for (const [col, row] of list) {
    nt[row * COLS + col + 4] = ids.GFX_T_CRATE_TL;
    nt[row * COLS + col + 5] = ids.GFX_T_CRATE_TR;
    nt[(row + 1) * COLS + col + 4] = ids.GFX_T_CRATE_BL;
    nt[(row + 1) * COLS + col + 5] = ids.GFX_T_CRATE_BR;
  }
  return { ...screen, nt };
}

export function sheetOf(canvases, perRow, gap = 4) {
  const { w, h } = canvases[0];
  const c = new Canvas(perRow * (w + gap) - gap, Math.ceil(canvases.length / perRow) * (h + gap) - gap, UI.line);
  canvases.forEach((one, i) => {
    const [x0, y0] = [(i % perRow) * (w + gap), Math.floor(i / perRow) * (h + gap)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.px[(y0 + y) * c.w + x0 + x] = one.px[y * w + x];
  });
  return c;
}

// The whole 512 px picture as the bands hold it, unscrolled, with the floor's strips and their periods marked below.
function wholePicture(screen, look) {
  const wide = new Canvas(512, 240, 0x0f);
  const flat = { ...screen, bands: screen.bands.map((b) => ({ ...b, move: 0 })) };
  for (const half of [0, 1]) {
    const nt = screen.nt.map((_, i) => screen.nt[(i & ~63) + ((((i & 63) + half * 32 - WORLD_X / 8) + 64) & 63)]);
    const pal = screen.pal.map((r) => r.map((_, c) => r[(c + half * 16 - WORLD_X / 16 + 32) & 31]));
    const c = compose({ ...flat, nt, pal }, look, {});
    for (let y = 40; y < 240; y++) for (let x = 0; x < 256; x++) wide.px[y * 512 + half * 256 + x] = c.px[y * 256 + x];
  }
  return wide;
}

export function writeScenes(out, { built, common, rush }) {
  mkdirSync(out, { recursive: true });
  const save = (c, name, scale = 1) => c.scaled(scale).write(join(out, name));
  const midway = [];
  for (const b of built) {
    const { scene, screen, banks, lit, steam } = b;
    const look = { common: common.bank, banks, pals: scene.pals, cycles: scene.cycles };
    const file = (what) => `${scene.name}-${what}.png`;
    const live = withHud(withCrates(screen, b.crateIds, [[6, 24], [22, 20]]), common, "3");
    const clean = withHud(screen, common);
    const shot = (of, when, who = CAST) => {
      const c = compose(of, look, when);
      cast(c, screen, when.cam ?? 0, who);
      return c;
    };
    save(shot(live, {}), file("rest"), 3);
    save(shot(clean, { cam: -24 }, lineUp(scene.name)), file("cast"), 3);
    save(sheetOf([-24, 0, 24].map((cam) => shot(live, { cam })), 3), file("camera"), 2);
    save(wholePicture(screen, look), file("whole"), 2);
    const steps = [0, 48, 96, 128, 176, TRAVEL].map((travel) => shot(clean, { travel, clock: travel }, ALONE));
    save(sheetOf(steps, 3), file("travel"), 2);
    midway.push(shot(clean, { travel: TRAVEL / 2, clock: 40 }, ALONE));
    const count = Math.max(...screen.bands.map((one) => one.frames));
    save(sheetOf(Array.from({ length: count }, (_, i) => {
      const step = { ...screen, bands: screen.bands.map((one) => ({ ...one, rate: 1 })) };
      return compose({ ...live, bands: step.bands }, look, { clock: i });
    }), 4), file("frames"), 2);

    const hot = withHud(screen, common, "16", ">24 FEST");
    const only = (bank, frame, pals) => ({ bankOf: () => bank, frame, pals, oneScroll: true });
    const skills = [
      shot(withBanner(hot, common, "LANTERN BURST!"), { swap: only(rush, 0, null) }),
      shot(withBanner(hot, common, "STEAM BLAST!"), { swap: only(steam, 0, b.steamPals) }),
      shot(withBanner(hot, common, "STEAM BLAST!"), { swap: only(steam, 1, b.steamPals) }),
      shot(hot, { travel: TRAVEL, swap: only(steam, 0, b.steamPals) }),
    ];
    save(sheetOf(skills, 2), file("rush-steam"), 2);
    const feast = withHud(screen, common, "24");
    const party = (of, frame, travel = 0) => (
      shot(of, { travel, swap: { bankOf: (name) => lit[name], frame, pals: scene.festival.pals } }));
    const each = Array.from({ length: scene.festival.frames }, (_, f) => f);
    save(sheetOf(each.map((f) => party(withBanner(feast, common, "LANTERN FESTIVAL"), f)), 4), file("festival"), 2);
    save(sheetOf(each.map((f) => party(feast, f, TRAVEL)), 4), file("festival-travelled"), 2);
  }
  save(sheetOf(midway, Math.min(2, midway.length)), "all-mid-travel.png", 2);
  save(fontSheet(common, built[0].scene.pals), "big-font.png", 5);
}

function fontSheet(common, pals) {
  const c = new Canvas(200, 57, 0x0f);
  const lines = ["ACDEFGHIKLNOPRSTUWY!.?", "0123456789 BMV", "STAGE CLEAR! FESTIVAL"];
  lines.forEach((line, n) => [...line].forEach((ch, i) => {
    [common.bigTop, common.bigBot].forEach((half, h) => {
      common.bank.slots[half[ch.charCodeAt(0) - 32]].forEach((v, k) => {
        if (v) c.px[(n * 19 + 2 + h * 8 + (k >> 3)) * c.w + i * 8 + (k & 7)] = pals[0][v];
      });
    });
  }));
  return c;
}

export function writeTitle(out, { title, common, prompt, look }) {
  const save = (c, name, scale = 1) => c.scaled(scale).write(join(out, name));
  const nt = [...title.nt];
  const text = (col, row, s) => [...s].forEach((ch, i) => (nt[row * COLS + col + i] = ch.charCodeAt(0)));
  text(prompt.col, prompt.row, "PRESS START");
  text(prompt.linkCol, prompt.linkRow, prompt.link);
  const times = [0, 47, 120, 333, 700, 1200].map((clock) => (
    compose({ ...title, nt }, { common: common.bank, ...look }, { clock, stage: false })));
  save(times[1], "title-3x.png", 3);
  save(sheetOf(times, 3), "title-times.png", 2);
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shows the screens as the engine will: bands scrolled, banks stepped, colours cycled, sprites on the deck.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Canvas, SpriteBank, UI, grid, layer, slice } from "./lib.mjs";
import { BODY_MAP, FIGHTER_COLS, FRAMES, HEADS, SMEAR_MAP } from "./fighters.mjs";
import { FX, FX_MAP, FX_PAL } from "./effects.mjs";
import { BANK_BASE, COLS, bandAt } from "./bg-lib.mjs";

export function compose(screen, look, { clock = 0, cam = 0, rush = null, stage = true, swap = null } = {}) {
  const { common, banks } = look;
  const { pals, cycles } = swap ? { pals: swap.pals, cycles: [] } : look;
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
      if (swap?.[b.bank]) [live, frame] = [swap[b.bank], swap.frame];
    }
    const move = swap?.oneScroll && i > 0 && !b.deck ? screen.bands[2].move : b.move;
    const scroll = !stage ? Math.floor((clock * b.move) / 16) : i === 0 ? 0 : 32 + Math.floor((cam * move) / 256);
    const end = screen.bands[i + 1]?.line ?? 240;
    const streaks = rush !== null && !b.deck && !(live?.name === "deck");
    for (let y = b.line; y < end; y++) {
      const row = y >> 3;
      for (let x = 0; x < 256; x++) {
        const wx = (x + scroll) & 511;
        const id = screen.nt[row * COLS + (wx >> 3)];
        let t = common.slots[id];
        if (id >= BANK_BASE) t = (streaks ? banks.rush : live)?.tiles[id - BANK_BASE]?.[streaks ? rush : frame];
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

function shiftAt(screen, cam, y) {
  const b = bandAt(screen.bands, y >> 3);
  return Math.floor((cam * b.move) / 256);
}

export function cast(c, screen, cam = 0, list = CAST) {
  for (const [, , , x, y] of list) effect(c, "SHADOW", x - shiftAt(screen, cam, y), y);
  for (const [head, cols, pose, x, y, left] of [...list].sort((a, b) => a[4] - b[4])) {
    fighter(c, head, cols, pose, x - shiftAt(screen, cam, y), y, left);
  }
}

function hud(screen, ids) {
  const nt = [...screen.nt];
  const text = (col, row, s) => [...s].forEach((ch, i) => (nt[row * COLS + col + i] = ch.charCodeAt(0)));
  const bar = (col, n, hp) => {
    nt[3 * COLS + col] = ids.GFX_T_BAR_L;
    for (let i = 0; i < n; i++) nt[3 * COLS + col + 1 + i] = ids[`GFX_T_BAR${Math.max(0, Math.min(4, hp - i * 4))}`];
    nt[3 * COLS + col + 1 + n] = ids.GFX_T_BAR_R;
  };
  text(2, 2, "BAO");
  text(17, 2, "SKEWER");
  text(24, 2, "TOFU");
  text(2, 4, "3 HITS!");
  bar(2, 12, 37);
  bar(17, 4, 9);
  bar(24, 4, 14);
  return { ...screen, nt };
}

function chainHud(screen, common, count, next, left) {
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
  [...count].forEach((ch, i) => {
    nt[3 * COLS + 2 + i] = common.bigTop[ch.charCodeAt(0) - 32];
    nt[4 * COLS + 2 + i] = common.bigBot[ch.charCodeAt(0) - 32];
  });
  text(3 + count.length, 3, `HITS ${next}`);
  bar(3 + count.length, 4, 8, left);
  return { ...screen, nt };
}

// The big font on black: what the game had on the first two lines, the added digits and letters on the third.
function fontSheet(common, pals) {
  const c = new Canvas(200, 76, 0x0f);
  const lines = ["ACDEFGHIKLNOPRSTUWY!.?123", "0456789BMV", "0123456789 BURST STEAM", "FESTIVAL BLAST!"];
  lines.forEach((line, n) => [...line].forEach((ch, i) => {
    [common.bigTop, common.bigBot].forEach((half, h) => {
      const t = common.bank.slots[half[ch.charCodeAt(0) - 32]];
      t.forEach((v, k) => {
        if (v) c.px[(n * 19 + 2 + h * 8 + (k >> 3)) * c.w + i * 8 + (k & 7)] = pals[0][v];
      });
    });
  }));
  return c;
}

function writeSkills(save, { stage, common, banks, steamPals, festPals, crateIds, bannerRow }, look) {
  const crated = withCrates(stage, { ...common.ids, ...crateIds }, [[6, 24], [22, 20]]);
  const shot = (screen, when) => {
    const c = compose(screen, look, when);
    cast(c, stage, when.cam);
    return c;
  };
  const steam = (frame) => ({ sky: banks.steam, market: banks.steam, frame, pals: steamPals, oneScroll: true });
  const fest = (frame) => ({ sky: banks["fest-sky"], market: banks["fest-market"], frame, pals: festPals });
  const hot = chainHud(crated, common, "16", ">24 FEST", 32);
  const best = chainHud(crated, common, "24", "", 32);
  const steamed = withBanner(hot, common, bannerRow, "STEAM BLAST!");
  const feast = withBanner(best, common, bannerRow, "LANTERN FESTIVAL");
  save(fontSheet(common, look.pals), "big-font.png", 5);
  save(shot(hot, { cam: 0 }), "hud-16-hits.png", 3);
  const each = Array.from({ length: banks["fest-sky"].frames }, (_, f) => f);
  const both = [steamed, hot].flatMap((s) => [0, 1].map((f) => shot(s, { cam: 6, swap: steam(f) })));
  save(sheetOf(both, 2), "steam.png", 2);
  save(shot(steamed, { cam: 0, swap: steam(0) }), "steam-3x.png", 3);
  save(sheetOf(each.map((f) => shot(feast, { cam: 0, swap: fest(f) })), 4), "festival-frames.png", 2);
  save(sheetOf(each.map((f) => shot(best, { cam: 0, swap: fest(f) })), 4), "festival-open.png", 2);
  save(sheetOf([-24, 24].map((cam) => shot(feast, { cam, swap: fest(3) })), 2), "festival-camera.png", 2);
  save(shot(feast, { cam: 0, swap: fest(3) }), "festival-3x.png", 3);
}

function withBanner(screen, common, row, str) {
  const nt = [...screen.nt];
  for (let i = 0; i < 16; i++) {
    nt[row * COLS + 12 + i] = common.bigTop[0];
    nt[(row + 1) * COLS + 12 + i] = common.bigBot[0];
  }
  [...str].forEach((ch, i) => {
    const at = 12 + ((16 - str.length) >> 1) + i;
    nt[row * COLS + at] = common.bigTop[ch.charCodeAt(0) - 32];
    nt[(row + 1) * COLS + at] = common.bigBot[ch.charCodeAt(0) - 32];
  });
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

export function writeAll(out, scene) {
  const { stage, title, common, banks, stageLook, titleLook, crateIds, prompt, bannerRow, floorTries } = scene;
  mkdirSync(out, { recursive: true });
  const look = { common: common.bank, banks, ...stageLook };
  const ids = { ...common.ids, ...crateIds };
  const live = hud(withCrates(stage, ids, [[6, 24], [22, 20]]), common.ids);
  const save = (c, name, scale = 1) => c.scaled(scale).write(join(out, name));

  const views = [-24, 0, 24].map((cam) => {
    const c = compose(live, look, { cam });
    cast(c, stage, cam);
    return c;
  });
  save(views[1], "stage-1x.png");
  save(views[1], "stage-3x.png", 3);
  save(sheetOf(views, 3), "stage-camera.png", 2);
  save(sheetOf([0, 1, 2, 3, 4, 5, 6, 7].map((i) => compose(live, look, { clock: i * 9 })), 4), "stage-frames.png", 2);
  const rush = [0, 1].map((r) => {
    const c = compose(live, look, { cam: 8, rush: r % banks.rush.frames, clock: r * 9 });
    cast(c, stage, 8);
    return c;
  });
  save(sheetOf(rush, 2), "stage-rush.png", 2);
  const banners = [["ROUND 1", {}], ["TRY AGAIN?", { cam: 24, clock: 20 }]].map(([text, when]) => (
    compose(withBanner(live, common, bannerRow, text), look, when)));
  save(sheetOf(banners, 2), "stage-banner.png", 2);

  writeSkills(save, scene, look);

  if (floorTries.length) {
    save(sheetOf(floorTries.map((cols) => {
      const c = compose(live, { ...look, pals: [...look.pals.slice(0, 3), [0x0f, ...cols]] });
      cast(c, stage);
      return c;
    }), 3), "floor-colours.png", 2);
  }

  if (title) {
    const nt = [...title.nt];
    const text = (col, row, s) => [...s].forEach((ch, i) => (nt[row * COLS + col + i] = ch.charCodeAt(0)));
    text(prompt.col, prompt.row, "PRESS START");
    text(prompt.linkCol, prompt.linkRow, prompt.link);
    const shown = { ...title, nt };
    const tl = { common: common.bank, banks, ...titleLook };
    const times = [0, 47, 120, 333, 700, 1200].map((clock) => compose(shown, tl, { clock, stage: false }));
    const face = new Canvas(80, 56, 0x0f);
    face.px.forEach((_, i) => (face.px[i] = times[0].px[(Math.floor(i / 80) + 170) * 256 + (i % 80) + 4]));
    save(face, "title-portrait.png", 10);
    save(times[1], "title-1x.png");
    save(times[1], "title-3x.png", 3);
    save(sheetOf(times, 3), "title-times.png", 2);
  }
}

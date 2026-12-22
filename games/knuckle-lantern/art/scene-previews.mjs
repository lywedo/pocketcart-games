// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { join } from "node:path";
import { Canvas, UI } from "./lib.mjs";
import { FIGHTER_COLS } from "./fighters.mjs";
import { BANNER_ROW, BG_PALS, CROWD_ROW, LANTERN_CYCLE, LANTERN_PAL, LINK_ROW, PROMPT } from "./scenery.mjs";

const GLYPHS = "ACDEFGHIKLNOPRSTUWY!.?123";

export function renderScreen(bytes, slots, step = 0) {
  const pals = BG_PALS.map((p, i) => (i === LANTERN_PAL ? [p[0], ...LANTERN_CYCLE[step]] : p));
  const c = new Canvas(256, 240);
  for (let r = 0; r < 30; r++) {
    for (let col = 0; col < 32; col++) {
      const a = bytes[960 + (r >> 2) * 8 + (col >> 2)];
      const p = (a >> (((r & 2) << 1) | (col & 2))) & 3;
      c.tile(slots[bytes[r * 32 + col]], col * 8, r * 8, 0, pals[p], false);
    }
  }
  return c;
}

function crop(src, x0, y0, w, h) {
  const c = new Canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.px[y * w + x] = src.px[(y0 + y) * src.w + x0 + x];
  return c;
}

function paste(dst, src, x0, y0) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) dst.set(x0 + x, y0 + y, src.px[y * src.w + x]);
}

function writeText(bytes, col, row, str) {
  [...str].forEach((ch, i) => {
    bytes[row * 32 + col + i] = ch.charCodeAt(0);
  });
}

export function writeBig(bytes, bg, col, str) {
  [...str].forEach((ch, i) => {
    const k = ch.charCodeAt(0) - 0x20;
    bytes[BANNER_ROW * 32 + col + i] = bg.bigTop[k];
    bytes[(BANNER_ROW + 1) * 32 + col + i] = bg.bigBot[k];
  });
}

export function hudBytes(bg, base = bg.stageBytes) {
  const bytes = [...base];
  const t = bg.ids;
  const bar = (col, row, hp, len) => {
    bytes[row * 32 + col] = t.GFX_T_BAR_L;
    for (let i = 0; i < len; i++) bytes[row * 32 + col + 1 + i] = t[`GFX_T_BAR${Math.max(0, Math.min(4, hp - i * 4))}`];
    bytes[row * 32 + col + 1 + len] = t.GFX_T_BAR_R;
  };
  writeText(bytes, 2, 2, "BAO");
  bar(2, 3, 29, 10);
  writeText(bytes, 18, 2, "SKEWER");
  bar(18, 3, 22, 5);
  writeText(bytes, 25, 2, "TOFU");
  bar(24, 4, 40, 5);
  writeText(bytes, 2, 4, "3 HITS!");
  return bytes;
}

export function writeScenePreviews(out, data, helpers, bg) {
  const { drawFighter, palettes, SCALE } = helpers;
  const { sprites, heads, body, fx } = data;
  const frame = (n) => body.find((f) => f.name === n);
  const effect = (n) => fx.find((e) => e.name === n);
  const save = (canvas, name, label) => {
    const framed = new Canvas(canvas.w, canvas.h + 12);
    paste(framed, canvas, 0, 12);
    const big = framed.scaled(SCALE);
    big.text(6, 6, label, UI.label, 2);
    big.write(join(out, name));
  };
  const slots = bg.bank.slots;

  const titleText = [...bg.titleBytes];
  writeText(titleText, PROMPT.col, PROMPT.row, "PRESS START");
  const link = "RUMBLE WITH POCKETCART LINK";
  writeText(titleText, Math.floor((32 - link.length) / 2), LINK_ROW, link);
  save(renderScreen(titleText, slots, 3), "title.png", "TITLE, WITH PROMPT AND LINK LINE AS THE ENGINE WRITES THEM");

  const stage = renderScreen(hudBytes(bg), slots, 0);
  const cast = [
    ["BAO", "BAO", "IDLE0", 96, 180, false],
    ["SKEWER", "SKEWER", "WALK1", 150, 180, true],
    ["TOFU", "TOFU2", "IDLE1", 200, 146, true],
  ];
  for (const [, col, , x, y] of cast) stage.sprite(effect("SHADOW").parts, sprites.tiles, x, y, false, palettes(FIGHTER_COLS[col]));
  for (const [head, col, fr, x, y, left] of cast) {
    drawFighter(stage, sprites.tiles, heads, frame(fr), head, x, y, left, palettes(FIGHTER_COLS[col]));
  }
  save(stage, "stage.png", "STAGE WITH A HUD MOCK-UP AND FIGHTERS ON THE DECK");

  const banners = ["ROUND 1", "FIGHT!", "K.O.!", "YOU WIN!", "TRY AGAIN?", "PAUSE"];
  const sheet = new Canvas(512, 3 * 64);
  banners.forEach((text, i) => {
    const bytes = [...bg.stageBytes];
    writeBig(bytes, bg, Math.floor((32 - text.length) / 2), text);
    paste(sheet, crop(renderScreen(bytes, slots, i), 0, 40, 256, 64), (i % 2) * 256, Math.floor(i / 2) * 64);
  });
  save(sheet, "banners.png", "BIG FONT IN THE BANNER BAND (ROWS 8-9); LANTERN STEPS 0-5");

  const fontSheet = new Canvas(GLYPHS.length * 10 + 6, 28, 0x0f);
  [...GLYPHS].forEach((ch, i) => {
    const k = ch.charCodeAt(0) - 0x20;
    fontSheet.tile(slots[bg.bigTop[k]], 4 + i * 10, 6, 0, BG_PALS[0], false);
    fontSheet.tile(slots[bg.bigBot[k]], 4 + i * 10, 14, 0, BG_PALS[0], false);
  });
  save(fontSheet, "bigfont.png", "BIG FONT");

  save(crop(renderScreen(hudBytes(bg), slots, 0), 0, 8, 256, 40), "hud.png", "HUD ROWS 2-4 (MOCK-UP)");

  const steps = new Canvas(256, 18 * LANTERN_CYCLE.length);
  LANTERN_CYCLE.forEach((_, s) => paste(steps, crop(renderScreen(bg.stageBytes, slots, s), 0, 48, 256, 16), 0, s * 18));
  save(steps, "lanterns.png", "LANTERN GLOW CYCLE, ONE STRIP PER STEP");

  const crowdSheet = new Canvas(256, 68);
  [bg.crowdA, bg.crowdB].forEach((tiles, i) => {
    const bytes = [...bg.stageBytes];
    tiles.forEach((t, k) => {
      bytes[CROWD_ROW * 32 + k] = t;
    });
    paste(crowdSheet, crop(renderScreen(bytes, slots, 0), 0, 80, 256, 32), 0, i * 36);
  });
  save(crowdSheet, "crowd.png", "CROWD ROW A ABOVE ROW B");

  const deck = renderScreen(bg.stageBytes, slots, 0);
  const t = bg.ids;
  [[t.GFX_T_CRATE_TL, 0, 0], [t.GFX_T_CRATE_TR, 8, 0], [t.GFX_T_CRATE_BL, 0, 8], [t.GFX_T_CRATE_BR, 8, 8]].forEach(
    ([id, dx, dy]) => deck.tile(slots[id], 64 + dx, 160 + dy, 0, BG_PALS[3], false),
  );
  const crateFx = effect("CRATE");
  deck.sprite(crateFx.parts, sprites.tiles, 120, 150, false, palettes(FIGHTER_COLS.BAO));
  deck.sprite(effect("SPLINTER").parts, sprites.tiles, 150, 166, false, palettes(FIGHTER_COLS.BAO));
  deck.sprite(effect("BUN").parts, sprites.tiles, 180, 168, false, palettes(FIGHTER_COLS.BAO));
  save(crop(deck, 40, 136, 176, 48), "crate.png", "CRATE TILES, FLYING CRATE, SPLINTER, BUN");
}

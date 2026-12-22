// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { BgBank, font8x8, glyphTile, grid, packScreen, unpackScreen } from "./lib.mjs";
import { BIG, HANZI, LOGO } from "./letters.mjs";
import {
  CRATE, CROWD, CROWD_BACKDROP, DECK, FLOOR_PAT, HUD, LANTERN_RUN, PEOPLE, PLAQUE_CAP, SKY, SKYLINE, SKYLINE_KEYS,
  SKYLINE_ROWS, STALL,
} from "./stage-art.mjs";

export const BG_PALS = [
  [0x0f, 0x0c, 0x28, 0x30],
  [0x0f, 0x06, 0x16, 0x27],
  [0x0f, 0x16, 0x27, 0x37],
  [0x0f, 0x07, 0x17, 0x27],
];
export const LANTERN_PAL = 1;
export const LANTERN_CYCLE = [
  [0x06, 0x16, 0x27], [0x06, 0x16, 0x28], [0x16, 0x16, 0x38], [0x16, 0x27, 0x38], [0x16, 0x16, 0x38],
  [0x06, 0x16, 0x28],
];
const SPR_DEFAULT = [[0x0f, 0x0f, 0x37, 0x16], [0x0f, 0x0f, 0x36, 0x1a], [0x0f, 0x0f, 0x37, 0x14], [0x0f, 0x16, 0x28, 0x30]];

export const BLANK = 0x20;
export const BANNER_ROW = 8;
export const CROWD_ROW = 12;
export const PROMPT = { col: 10, row: 24 };
export const LINK_ROW = 26;
const FLOOR = { col0: 0, col1: 31, row0: 16, row1: 27 };
const STALLS = [[1, "BAO BAO"], [11, "HOT SOUP"], [22, "NOODLES"]];
const CONTROLS = [[20, "B PUNCH  A KICK  A+B JUMP"], [21, "HOLD B: LANTERN SLAM"], [22, "TAP TWICE TO RUN"]];

const pixels = (text) => grid(text).map((row) => [...row].map((ch) => ("123".includes(ch) ? Number(ch) : 0)));
const mirror = (px) => px.map((r) => [...r].reverse());

function tilesOf(px, name) {
  if (px.length % 8 || px[0].length % 8 || px.some((r) => r.length !== px[0].length)) {
    throw new Error(`${name}: art must be whole tiles with rows of equal length`);
  }
  return Array.from({ length: px.length / 8 }, (_, r) => Array.from({ length: px[0].length / 8 }, (_, c) => {
    const t = new Uint8Array(64);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) t[y * 8 + x] = px[r * 8 + y][c * 8 + x];
    return t;
  }));
}

class Screen {
  constructor(bank) {
    this.bank = bank;
    this.nt = new Array(960).fill(BLANK);
    this.pal = Array.from({ length: 15 }, () => new Array(16).fill(0));
  }

  put(col, row, tile) {
    if (col >= 0 && col < 32 && row >= 0 && row < 30) this.nt[row * 32 + col] = tile;
  }

  art(col, row, px, name) {
    tilesOf(px, name).forEach((line, r) => line.forEach((t, c) => this.put(col + c, row + r, this.bank.add(t, name))));
  }

  text(col, row, str) {
    [...str].forEach((ch, i) => this.put(col + i, row, ch.charCodeAt(0)));
  }

  palette(col0, row0, col1, row1, p) {
    for (let r = row0 >> 1; r <= row1 >> 1; r++) for (let c = col0 >> 1; c <= col1 >> 1; c++) this.pal[r][c] = p;
  }

  bytes() {
    const attr = [];
    const at = (r, c) => (r < 15 ? this.pal[r][c] : 0);
    for (let ay = 0; ay < 8; ay++) {
      for (let ax = 0; ax < 8; ax++) {
        const r = ay * 2;
        const c = ax * 2;
        attr.push(at(r, c) | (at(r, c + 1) << 2) | (at(r + 1, c) << 4) | (at(r + 1, c + 1) << 6));
      }
    }
    return [...this.nt, ...attr];
  }
}

// The top half sits one pixel lower than the tile top and the bottom half ends one pixel early; the drop shadow
// stays inside each half so letters can share halves.
function bigFontTile(mask, top) {
  const t = new Uint8Array(64);
  const y0 = top ? 1 : 0;
  const on = (x, y) => y >= 0 && y < 7 && x >= 0 && x < 7 && mask[y][x] === "#";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (on(x, y - y0)) t[y * 8 + x] = top ? 3 : 2;
      else if (on(x - 1, y - y0 - 1)) t[y * 8 + x] = 1;
    }
  }
  return t;
}

function logoPixels(mask) {
  const on = (x, y) => y >= 0 && y < mask.length && x >= 0 && x < mask[y].length && mask[y][x] === "#";
  return Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    if (on(x - 1, y - 1)) return y - 1 < 5 ? 3 : 2;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (on(x - 1 + dx, y - 1 + dy)) return 1;
    return 0;
  }));
}

function hanziPixels(mask) {
  const on = (x, y) => y >= 0 && y < 14 && x >= 0 && x < 14 && mask[y][x] === "#";
  return Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    if (y === 0 || y === 15) return 2;
    return on(x - 1, y - 1) ? 3 : 1;
  }));
}

function crowdPixels(list) {
  const px = CROWD_BACKDROP.map((c) => new Array(48).fill(Number(c) || 0));
  list.forEach(([name, dy], i) => {
    const art = PEOPLE[name];
    for (let y = dy; y < 16; y++) {
      const row = art[Math.min(y - dy, art.length - 1)];
      [...row].forEach((ch, x) => {
        if (ch === "k") px[y][i * 8 + x] = 0;
        else if (ch !== ".") px[y][i * 8 + x] = Number(ch);
      });
    }
  });
  return px;
}

export function buildBackground() {
  const bank = new BgBank();
  const font = font8x8();
  for (let c = 0x20; c < 0x60; c++) bank.put(c, glyphTile(font[c]), `font ${String.fromCharCode(c)}`);
  bank.put(0, new Uint8Array(64), "blank");
  const add = (text, name) => bank.add(tilesOf(pixels(text), name)[0][0], name);
  const ids = {};

  for (let s = 0; s <= 4; s++) {
    const t = new Uint8Array(64);
    for (let x = 0; x < 8; x++) {
      t[8 + x] = 3;
      t[48 + x] = 3;
      for (let y = 2; y < 6; y++) t[y * 8 + x] = x < s * 2 ? (y === 2 ? 3 : 2) : 1;
    }
    ids[`GFX_T_BAR${s}`] = bank.add(t, `bar ${s}`);
  }
  ids.GFX_T_BAR_L = add(HUD.barL, "bar left");
  ids.GFX_T_BAR_R = add(HUD.barR, "bar right");

  const bigTop = new Array(64).fill(0);
  const bigBot = new Array(64).fill(0);
  bigTop[0] = BLANK;
  bigBot[0] = BLANK;
  for (const [ch, [top, bot]] of Object.entries(BIG)) {
    const i = String(ch).charCodeAt(0) - 0x20;
    bigTop[i] = bank.add(bigFontTile(top, true), `big ${ch} top`);
    bigBot[i] = bank.add(bigFontTile(bot, false), `big ${ch} bottom`);
  }

  const many = (text, name) => tilesOf(pixels(text), name).map((row) => row.map((t) => bank.add(t, name)));
  const lanternTiles = many(LANTERN_RUN, "lantern");
  const crowdTiles = (list) => tilesOf(crowdPixels(list), "crowd").map((row) => row.map((t) => bank.add(t, "crowd")));
  const crowdA = crowdTiles(CROWD.a);
  const crowdB = crowdTiles(CROWD.b);
  const skyline = SKYLINE_ROWS.map((row) => [...row].map((k) => (SKYLINE_KEYS[k] ? add(SKYLINE[SKYLINE_KEYS[k]], k) : BLANK)));
  const named = (set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k, add(v, k)]));
  const deck = named(DECK);
  const stall = named(STALL);
  const sky = named(SKY);
  const floorPat = FLOOR_PAT.flat().map((k) => deck[k]);
  const crate = many(CRATE, "crate");
  ids.GFX_T_CRATE_TL = crate[0][0];
  ids.GFX_T_CRATE_TR = crate[0][1];
  ids.GFX_T_CRATE_BL = crate[1][0];
  ids.GFX_T_CRATE_BR = crate[1][1];

  const lanterns = (s, row, phase) => {
    for (let c = 0; c < 32; c++) {
      const k = (((c - phase) % 4) + 4) % 4;
      s.put(c, row, lanternTiles[0][k]);
      s.put(c, row + 1, lanternTiles[1][k]);
    }
  };
  const stalls = (s, row) => {
    for (const c of [0, 10, 21, 31]) {
      s.put(c, row, stall.poleTop);
      s.put(c, row + 1, stall.pole);
    }
    for (const [c, word] of STALLS) {
      s.put(c, row, stall.signL);
      s.text(c + 1, row, word);
      s.put(c + word.length + 1, row, stall.signR);
      for (let i = 0; i < word.length + 2; i++) s.put(c + i, row + 1, stall.awning);
    }
  };
  const crowd = (s, row) => {
    for (let c = 0; c < 32; c++) for (const r of [0, 1]) s.put(c, row + r, crowdA[r][c % 6]);
  };
  const railing = (s, row) => {
    for (let c = 0; c < 32; c++) {
      const post = c % 4 === 2;
      s.put(c, row, post ? deck.railPost : deck.rail);
      s.put(c, row + 1, post ? deck.deckBackPost : deck.deckBack);
    }
  };
  const floor = (s, row0, row1) => {
    for (let r = row0; r <= row1; r++) for (let c = 0; c < 32; c++) s.put(c, r, floorPat[(r & 3) * 4 + (c & 3)]);
  };
  const stars = (s, list) => {
    for (const [c, r, k] of list) s.put(c, r, sky[k]);
  };

  const stage = new Screen(bank);
  stars(stage, [[3, 0, "star"], [12, 1, "starDim"], [20, 0, "twinkle"], [29, 1, "star"], [7, 5, "starDim"],
    [15, 5, "star"], [26, 5, "moon"], [1, 5, "twinkle"], [19, 5, "starDim"]]);
  lanterns(stage, 6, 1);
  skyline.forEach((row, r) => row.forEach((t, c) => stage.put(c, BANNER_ROW + r, t)));
  stalls(stage, 10);
  crowd(stage, CROWD_ROW);
  railing(stage, 14);
  floor(stage, FLOOR.row0, FLOOR.row1);
  for (let c = 0; c < 32; c++) stage.put(c, 28, deck.beam);
  stage.palette(0, 0, 31, 5, 0);
  stage.palette(0, 6, 31, 7, LANTERN_PAL);
  stage.palette(0, 8, 31, 9, 0);
  stage.palette(0, 10, 31, 13, 2);
  stage.palette(0, 14, 31, 29, 3);

  const title = new Screen(bank);
  stars(title, [[2, 1, "twinkle"], [9, 0, "star"], [17, 1, "starDim"], [25, 0, "star"], [30, 1, "starDim"],
    [3, 5, "star"], [28, 4, "twinkle"], [5, 7, "starDim"], [26, 6, "star"]]);
  lanterns(title, 2, 1);
  ["KNUCKLE", "LANTERN"].forEach((word, line) => {
    [...word].forEach((ch, i) => title.art(9 + i * 2, 4 + line * 2, logoPixels(LOGO[ch]), `logo ${ch}`));
  });
  skyline.forEach((row, r) => row.forEach((t, c) => title.put(c, 8 + r, t)));
  for (const c of [10, 21]) for (const r of [8, 9]) title.put(c, r, BLANK);
  title.art(11, 8, pixels(PLAQUE_CAP), "plaque left");
  title.art(20, 8, mirror(pixels(PLAQUE_CAP)), "plaque right");
  HANZI.forEach((mask, i) => title.art(12 + i * 2, 8, hanziPixels(mask), `hanzi ${i}`));
  stalls(title, 10);
  crowd(title, CROWD_ROW);
  railing(title, 14);
  floor(title, 16, 17);
  for (let c = 0; c < 32; c++) title.put(c, 18, deck.beam);
  for (const [row, line] of CONTROLS) title.text(Math.floor((32 - line.length) / 2), row, line);
  title.palette(0, 0, 31, 1, 0);
  title.palette(0, 2, 31, 3, LANTERN_PAL);
  title.palette(0, 4, 31, 7, 0);
  title.palette(8, 4, 23, 7, 2);
  title.palette(0, 8, 31, 9, 0);
  title.palette(10, 8, 21, 9, 2);
  title.palette(0, 10, 31, 13, 2);
  title.palette(0, 14, 31, 19, 3);
  title.palette(0, 20, 31, 29, 0);

  const stageBytes = stage.bytes();
  const titleBytes = title.bytes();
  const ntStage = packScreen(stageBytes);
  const ntTitle = packScreen(titleBytes);
  for (const [packed, raw, name] of [[ntStage, stageBytes, "stage"], [ntTitle, titleBytes, "title"]]) {
    if (unpackScreen(packed).join() !== raw.join()) throw new Error(`${name} screen does not round-trip`);
  }

  Object.assign(ids, { GFX_T_BLANK: BLANK });
  const defines = {
    ...Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, `0x${v.toString(16).padStart(2, "0")}`])),
    GFX_CROWD_ROW: CROWD_ROW,
    GFX_CROWD_ROWS: 2,
    GFX_BANNER_ROW: BANNER_ROW,
    GFX_TITLE_PROMPT_COL: PROMPT.col,
    GFX_TITLE_PROMPT_ROW: PROMPT.row,
    GFX_TITLE_LINK_ROW: LINK_ROW,
    GFX_LANTERN_PAL: LANTERN_PAL,
    GFX_LANTERN_STEPS: LANTERN_CYCLE.length,
    GFX_FLOOR_COL0: FLOOR.col0,
    GFX_FLOOR_COL1: FLOOR.col1,
    GFX_FLOOR_ROW0: FLOOR.row0,
    GFX_FLOOR_ROW1: FLOOR.row1,
  };

  const pal = [...BG_PALS.flat(), ...SPR_DEFAULT.flat()];
  const crowdRow = (tiles) => [0, 1].flatMap((r) => Array.from({ length: 32 }, (_, c) => tiles[r][c % 6]));
  const bg = {
    bank,
    palTitle: pal,
    palStage: pal,
    ntTitle,
    ntStage,
    stageBytes,
    titleBytes,
    bigTop,
    bigBot,
    crowdA: crowdRow(crowdA),
    crowdB: crowdRow(crowdB),
    bannerRestore: stageBytes.slice(BANNER_ROW * 32, BANNER_ROW * 32 + 64),
    lanternCycle: LANTERN_CYCLE,
    floorPat,
    defines,
    ids,
  };
  bg.drawFloor = (c, x, y, w, h) => {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const t = bank.slots[floorPat[((j >> 3) & 3) * 4 + ((i >> 3) & 3)]];
        c.set(x + i, y + j, BG_PALS[3][t[(j & 7) * 8 + (i & 7)]]);
      }
    }
  };
  bg.previews = async (out, data, helpers) => {
    const { writeScenePreviews } = await import("./scene-previews.mjs");
    writeScenePreviews(out, data, helpers, bg);
  };
  return bg;
}

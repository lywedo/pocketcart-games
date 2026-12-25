// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title for PocketCart: the flat title's street, standing still behind a live lantern. The cells that the lantern
// can reach wear its reds on black; a glow that thins out inside them hides where they end.

import { BANK_BASE, BANK_TILES, COLS, Pic, attributes } from "./bg-lib.mjs";
import { TITLE_PALS, paintTitle } from "./bg-title.mjs";
import { key } from "./lib.mjs";
import { DIM, GOLD, HAND, PAPER, TITLE_BOX } from "./live-places.mjs";
import { scene as roofs } from "./scene-roofs.mjs";

const BLACK = 0x0f;
const [RED, WARM, NEON, CREAM] = [0, 1, 2, 3];
export const LIVE_PALS = [[BLACK, ...PAPER], TITLE_PALS[1], TITLE_PALS[2], TITLE_PALS[3]];
export const LIVE_SPR_PALS = [HAND, DIM, PAPER, GOLD].map((p) => [BLACK, ...p]);
// The flame: the brightest folds of the paper swell from red to gold and back.
const breath = [0x26, 0x26, 0x26, 0x26, 0x27, 0x27, 0x27, 0x26].map((c) => [0x06, 0x16, c]);
export const LIVE_CYCLES = [{ pal: RED, rate: 16, colours: breath }, ...roofs.cycles];
const [TOP, END] = TITLE_BOX.rows;
export const LIVE_BANDS = [
  { line: 0, move: 0, bank: "logo", frames: 1, rate: 1 },
  { line: 56, move: 0, bank: TITLE_BOX.sheet, page: 0, frames: 1, rate: 1 },
  { line: TITLE_BOX.joint * 8, move: 0, bank: TITLE_BOX.sheet, page: 1, frames: 1, rate: 1, joint: true },
  { line: END * 8, move: 5, bank: "title", frames: 8, rate: 10 },
  { line: 152, move: 9, bank: null, frames: 1, rate: 1 },
  { line: 168, move: 0, bank: null, frames: 1, rate: 1 },
];

// Units of 16 pixels of the flat title's street, by where they stand here. The lantern hides what null leaves black.
const SKY = [0, 1, 4, 5, 6, null, null, null, null, null, null, null, null, null, 9, 10];
const ROOFTOPS = [0, 1, 4, 5, 6, 7, 8, null, null, null, 3, 2, 7, 8, 9, 10];
const SIGNS = [2, 3, 4, 5, 7, 6, null, null, null, null, null, 9, 11, 12, 13, 14];
const MARKET = [0, 1, 2, 4, 5, 9, null, null, null, null, null, 4, 5, 12, 13, 14];
const RED_FROM = { 4: 6, 5: 5, 6: 5, 7: 5 };
const RED_TO = { 4: 10, 5: 11, 6: 11, 7: 11 };
const MOON = { x: 208, y: 72, r: 8 };
const STARS = [[93, 69], [103, 76], [172, 70], [181, 66], [187, 76]];

const isRed = (row, col) => col >= RED_FROM[row] && col <= RED_TO[row];
const isMoon = (row, col) => row === MOON.y >> 4 && Math.abs(col * 16 + 8 - MOON.x) < 16;

// Which colour a colour of the flat street becomes: white has gone, and the lantern's cells have no night blue.
const warmed = [0, 1, 3, 3];
const reddened = [0, 0, 2, 3];

function moon(pic, { x: cx, y: cy, r }) {
  pic.each(cx - r, cy - r, 2 * r, 2 * r, (x, y) => {
    const from = (dx, dy) => Math.hypot(x + 0.5 - cx - dx, y + 0.5 - cy - dy);
    if (from(0, 0) >= r) return null;
    if (from(-3, -2) < 2 || from(2, 3) < 1.8 || from(3, -4) < 1.3) return 2;
    return from(-3, -3) > r + 0.4 ? 2 : 3;
  });
}

function glow(pic) {
  pic.each(80, 64, 112, 64, (x, y) => {
    if (pic.get(x, y) || !isRed(y >> 4, x >> 4)) return null;
    const far = Math.hypot((x + 0.5 - TITLE_BOX.stand.x) / 41, (y + 0.5 - 98) / 30);
    if (far < 1) return null;
    if (far < 1.09) return (x + y) & 1 ? 1 : null;
    if (far < 1.2) return (x + 2 * y) % 4 === 0 ? 1 : null;
    return far < 1.32 && (x + 4 * y) % 8 === 0 && y % 2 === 0 ? 1 : null;
  });
}

export function paintLiveTitle() {
  const street = paintTitle(0);
  const pic = new Pic();
  [SKY, ROOFTOPS, SIGNS, MARKET].forEach((units, i) => {
    const row = i + 4;
    units.forEach((unit, col) => {
      const red = isRed(row, col);
      if (isMoon(row, col)) pic.pal[row][col] = CREAM;
      if (red) pic.pal[row][col] = RED;
      if (unit === null) return;
      const from = street.pal[row][unit];
      if (!red) pic.pal[row][col] = from === NEON ? NEON : WARM;
      pic.each(col * 16, row * 16, 16, 16, (x, y) => {
        const v = street.get(unit * 16 + (x & 15), y);
        return red ? reddened[v] : from === 0 ? warmed[v] : v;
      });
    });
  });
  pic.each(0, 128, 256, 8, (x, y) => street.get(x, y));
  for (let col = 0; col < 16; col++) pic.pal[8][col] = street.pal[8][col];
  for (const [x, y] of STARS) pic.set(x, y, 3);
  moon(pic, MOON);
  glow(pic);
  return pic;
}

const lastLine = (t) => key(t.slice(56));

/** Gives every tile a number in its page. A number used in the line above the joint shows the same line in both. */
export function layoutLiveTitle(title) {
  const pic = paintLiveTitle();
  const pages = [new Array(BANK_TILES).fill(null), new Array(BANK_TILES).fill(null)];
  const taken = pages.map(() => new Set());
  const nt = title.nt.slice();
  const boxed = new Set();
  for (const { page, first, col, row, box: [wide, high] } of TITLE_BOX.parts) {
    for (let i = 0; i < wide * high; i++) {
      const [c, r] = [col + (i % wide), row + Math.floor(i / wide)];
      pages[page][first + i] = pic.tile(c, r);
      taken[page].add(first + i);
      if (row !== TITLE_BOX.joint - 1) nt[r * COLS + c] = BANK_BASE + first + i;
      if (row !== TITLE_BOX.joint - 1) boxed.add(r * COLS + c);
    }
  }
  const wanted = [new Map(), new Map()];
  const above = new Set();
  for (let r = TOP; r < END; r++) {
    for (let c = 0; c < 32; c++) {
      if (boxed.has(r * COLS + c)) continue;
      const page = r < TITLE_BOX.joint ? 0 : 1;
      const tile = pic.tile(c, r);
      if (!wanted[page].has(key(tile))) wanted[page].set(key(tile), { tile, at: -1 });
      if (r === TITLE_BOX.joint - 1) above.add(key(tile));
    }
  }
  const put = (page, one, at) => {
    pages[page][at] = one.tile;
    taken[page].add(at);
    one.at = at;
  };
  const short = [0, 0];
  const free = (page, other) => {
    for (let i = 0; i < BANK_TILES; i++) if (!taken[page].has(i) && !(other && taken[1 - page].has(i))) return i;
    short[page]++;
    return BANK_TILES;
  };
  for (const k of above) {
    const upper = wanted[0].get(k);
    const lower = [...wanted[1].values()].find((one) => one.at < 0 && lastLine(one.tile) === lastLine(upper.tile));
    const at = free(0, true);
    put(0, upper, at);
    if (lower) put(1, lower, at);
    else put(1, { tile: upper.tile }, at);
  }
  for (const page of [0, 1]) for (const one of wanted[page].values()) if (one.at < 0) put(page, one, free(page, false));
  if (short.some(Boolean)) throw new Error(`the live title's pages are ${short.join(" and ")} tiles too full`);
  for (let r = TOP; r < END; r++) {
    for (let c = 0; c < 32; c++) {
      if (boxed.has(r * COLS + c)) continue;
      nt[r * COLS + c] = BANK_BASE + wanted[r < TITLE_BOX.joint ? 0 : 1].get(key(pic.tile(c, r))).at;
    }
  }
  const pal = title.pal.map((r) => [...r]);
  for (let r = 4; r <= 8; r++) for (let c = 0; c < 16; c++) pal[r][c] = pic.pal[r][c];
  // The panel's white text has no palette of its own here: it takes the logo's cream.
  for (let r = 10; r < pal.length; r++) for (let c = 0; c < 16; c++) if (pal[r][c] === 0) pal[r][c] = CREAM;
  return {
    pic, pages, nt, pal, used: taken.map((s) => s.size),
    bytes: [...Array.from({ length: 960 }, (_, i) => nt[(i >> 5) * COLS + (i & 31)]), ...attributes(pal, 0)],
  };
}

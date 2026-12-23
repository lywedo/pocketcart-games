// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The common bank, tiles $00-$7F: small font, health bar, big banner font, uniform rows, stars.

import { BgBank, font8x8, glyphTile, grid, key } from "./lib.mjs";
import { BIG } from "./letters.mjs";
import { HUD } from "./stage-art.mjs";
import { BANK_TILES } from "./bg-lib.mjs";

export const BLANK = 0x20;

const toTile = (rows) => Uint8Array.from(rows.flatMap((r) => [...r.padEnd(8, ".")].map((ch) => Number(ch) || 0)));
export const rowTile = (lines) => Uint8Array.from([...lines].flatMap((ch) => new Array(8).fill(Number(ch))));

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

export function addBig({ bank, bigTop, bigBot }, letters) {
  for (const [ch, [top, bot]] of Object.entries(letters)) {
    const i = String(ch).charCodeAt(0) - 0x20;
    bigTop[i] = bank.add(bigFontTile(top, true), `big ${ch} top`);
    bigBot[i] = bank.add(bigFontTile(bot, false), `big ${ch} bottom`);
  }
}

export function commonBank() {
  const bank = new BgBank();
  const font = font8x8();
  for (let c = 0x20; c < 0x60; c++) bank.put(c, glyphTile(font[c]), `font ${String.fromCharCode(c)}`);
  bank.put(0, new Uint8Array(64), "blank");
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
  ids.GFX_T_BAR_L = bank.add(toTile(grid(HUD.barL)), "bar left");
  ids.GFX_T_BAR_R = bank.add(toTile(grid(HUD.barR)), "bar right");
  ids.GFX_T_BLANK = BLANK;

  const bigTop = new Array(64).fill(0);
  const bigBot = new Array(64).fill(0);
  bigTop[0] = BLANK;
  bigBot[0] = BLANK;
  addBig({ bank, bigTop, bigBot }, BIG);
  const add = bank.add.bind(bank);
  bank.add = (t, name) => {
    const id = add(t, name);
    if (id >= BANK_TILES) throw new Error(`the common bank is full (adding ${name})`);
    return id;
  };
  bank.has = (t) => bank.map.has(key(t));
  return { bank, ids, bigTop, bigBot };
}

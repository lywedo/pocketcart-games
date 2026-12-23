// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Checks the finished tile numbers, not the paintings, against the rules that keep band splits invisible.

import { packScreen, unpackScreen } from "./lib.mjs";
import { BANK_BASE, BANK_TILES, COLS, ROWS, bandAt } from "./bg-lib.mjs";

export const RULES = { maxBands: 10, separatorRows: 1, seamAbove: 1, seamBelow: 1, minBandLines: 16, hudRows: 5 };

const zeroLine = (t, y) => t.slice(y * 8, y * 8 + 8).every((v) => v === 0);
export const flatRows = (t) => {
  for (let y = 0; y < 8; y++) for (let x = 1; x < 8; x++) if (t[y * 8 + x] !== t[y * 8]) return false;
  return true;
};

export function checkScreen(screen, { common, banks, rules = RULES, wrap = false }) {
  const bad = [];
  const { bands, nt, name } = screen;
  const fail = (text) => bad.push(`${name}: ${text}`);
  const tilesAt = (row, col) => {
    const id = nt[row * COLS + col];
    if (id < BANK_BASE) return [common.slots[id]];
    let bank = null;
    for (const b of bands) if (b.line <= row * 8 && b.bank) bank = banks[b.bank];
    return bank?.tiles[id - BANK_BASE] ?? [undefined];
  };
  const columns = Array.from({ length: COLS }, (_, c) => c);
  const everyCol = (row, test) => columns.every((c) => tilesAt(row, c).every((t) => t && test(t)));
  // Read from the attribute bytes that ship, so a slip in packing them is caught too.
  const paletteAt = (row, col) => {
    const at = 960 + (row >> 2) * 8 + ((col & 31) >> 2);
    return (screen.bytes[col >> 5][at] >> (((row & 2) << 1) | (col & 2))) & 3;
  };
  const otherPalette = (row) => columns.find((c) => paletteAt(row, c) !== paletteAt(row, 0));
  const sameLine = (row, y) => {
    const inks = columns.map((c) => tilesAt(row, c).map((t) => (t ? [...t.slice(y * 8, y * 8 + 8)] : [-1, -2])));
    const steps = Math.max(...inks.map((frames) => frames.length));
    return Array.from({ length: steps }, (_, f) => inks.flatMap((frames) => frames[f % frames.length]))
      .every((line) => line.every((v) => v === line[0]));
  };

  if (bands.length > rules.maxBands) fail(`${bands.length} bands, at most ${rules.maxBands}`);
  if (bands[0].line !== 0) fail("the first band must start at line 0");
  bands.forEach((b, i) => {
    const next = bands[i + 1]?.line ?? ROWS * 8;
    if (b.line % 8) fail(`band ${i} starts at line ${b.line}, not on a row`);
    if (next - b.line < rules.minBandLines) fail(`band ${i} is only ${next - b.line} lines tall`);
    if (b.move < 0 || b.move > 255) fail(`band ${i} moves by ${b.move}`);
    if (b.bank && b.frames !== banks[b.bank].frames) {
      fail(`band ${i} steps ${b.frames} of ${banks[b.bank].frames} frames`);
    }
    if (i === 0) return;
    const row = b.line >> 3;
    if (b.bank) {
      for (let r = row; r < row + rules.separatorRows; r++) {
        const switched = columns.find((c) => nt[r * COLS + c] >= BANK_BASE);
        if (switched !== undefined) fail(`separator row ${r} uses a switched tile at column ${switched}`);
        const first = nt[r * COLS];
        if (!everyCol(r, flatRows) || nt.slice(r * COLS, (r + 1) * COLS).some((id) => id !== first)) {
          fail(`separator row ${r} is not the same in every column`);
        }
        const odd = otherPalette(r);
        if (odd !== undefined) {
          fail(`separator row ${r}: palette ${paletteAt(r, odd)} at column ${odd}, ${paletteAt(r, 0)} at column 0`);
        }
      }
      return;
    }
    for (let k = 1; k <= rules.seamAbove; k++) {
      if (everyCol(row - 1, (t) => zeroLine(t, 8 - k))) continue;
      const where = `seam at line ${b.line}: line ${b.line - k}`;
      if (!sameLine(row - 1, 8 - k)) fail(`${where} is not the same in every column`);
      else if (otherPalette(row - 1) !== undefined) fail(`${where} is not in one palette`);
    }
    for (let k = 0; k < rules.seamBelow; k++) {
      if (!everyCol(row, (t) => zeroLine(t, k))) fail(`seam at line ${b.line}: line ${b.line + k} is not empty`);
    }
  });
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (tilesAt(row, col).some((t) => !t)) {
        fail(`no tile at column ${col}, row ${row}`);
        row = ROWS;
        break;
      }
    }
  }
  if (wrap) {
    const jump = (row, a, b) => {
      let n = 0;
      const [ta, tb] = [tilesAt(row, a), tilesAt(row, b)];
      ta.forEach((t, f) => {
        for (let y = 0; y < 8; y++) if (t[y * 8 + 7] !== tb[f % tb.length][y * 8]) n++;
      });
      return n / ta.length;
    };
    for (let row = 0; row < ROWS; row++) {
      if (!bandAt(bands, row).move) continue;
      const inside = Math.max(...Array.from({ length: COLS - 1 }, (_, c) => jump(row, c, c + 1)));
      if (jump(row, COLS - 1, 0) > inside) fail(`row ${row} does not wrap round`);
    }
  }
  screen.bytes.forEach((raw, s) => {
    if (raw.length !== 1024) fail(`screen ${s} is ${raw.length} bytes`);
    if (unpackScreen(packScreen(raw)).join() !== raw.join()) fail(`screen ${s} does not unpack to itself`);
  });
  return bad;
}

export function checkStage(screen, { common, cycles, bannerRow, crate, floorPat, rules = RULES }) {
  const bad = [];
  for (let i = 0; i < rules.hudRows * COLS; i++) {
    if (screen.nt[i] >= BANK_BASE) bad.push(`stage: HUD row ${Math.floor(i / COLS)} uses a switched tile`);
    if (i >= COLS && common.slots[screen.nt[i]].some((v) => v)) {
      bad.push(`stage: HUD row ${Math.floor(i / COLS)} is not empty at column ${i % COLS}`);
    }
  }
  const cycled = new Set(cycles.map((c) => c.pal));
  for (let c = 12; c < 28; c++) {
    const p = screen.pal[bannerRow >> 1][c >> 1];
    if (cycled.has(p) || p !== 0) bad.push(`stage: banner column ${c} is in palette ${p}`);
  }
  if (bannerRow & 1) bad.push("stage: the banner must start on an even row");
  if (bandAt(screen.bands, bannerRow) !== bandAt(screen.bands, bannerRow + 1)) {
    bad.push("stage: the banner crosses a split");
  }
  for (const [name, frames] of Object.entries(crate)) {
    if (frames.some((t) => !zeroLine(t, 0) || !zeroLine(t, 7))) bad.push(`stage: ${name} breaks the seam rule`);
  }
  floorPat.forEach((frames, i) => {
    const edge = i & 4 ? 7 : 0;
    if (!frames || frames.some((t) => !zeroLine(t, edge))) bad.push(`stage: floor pattern ${i} breaks the seam rule`);
  });
  for (const b of screen.bands) {
    if (b.deck && !b.bank && (b.line >> 3) & 1) bad.push(`stage: a deck seam at line ${b.line} would cut a crate`);
  }
  if (common.slots.slice(BANK_TILES).some((t) => t)) bad.push("common bank: a tile is above $7F");
  return bad;
}

// The festival banks stand in for the stage's own under the same tile numbers and the same splits.
export function checkFestival(screen, { common, banks, sky, market, frames, rules = RULES }) {
  const bad = [];
  for (const [fest, own] of [[sky, banks.sky], [market, banks.market]]) {
    if (fest.frames !== frames) bad.push(`bank ${fest.name}: ${fest.frames} frames, not ${frames}`);
    if (fest.tiles.length !== own.tiles.length) {
      bad.push(`bank ${fest.name}: ${fest.tiles.length} tiles where ${own.name} has ${own.tiles.length}`);
    }
    for (const { row, col, id, hidden } of fest.torn) {
      if (hidden) continue;
      bad.push(`bank ${fest.name}: tile ${id + BANK_BASE} needs a second picture at column ${col}, row ${row}`);
    }
  }
  const bands = screen.bands.map((b) => (b.bank === "sky" || b.bank === "market" ? { ...b, frames } : b));
  const swapped = { ...screen, name: "festival stage", bands };
  return [...bad, ...checkScreen(swapped, { common, banks: { ...banks, sky, market }, rules })];
}

export function checkBackdrop(bank, frames) {
  const full = bank.tiles.length === BANK_TILES && bank.tiles.every((t) => t.length === frames);
  return full && bank.frames === frames ? [] : [`bank ${bank.name}: needs all ${BANK_TILES} tiles in ${frames} frames`];
}

export function checkBanks(banks) {
  const bad = [];
  for (const b of Object.values(banks)) {
    if (b.used > BANK_TILES) bad.push(`bank ${b.name}: ${b.used} tiles of ${BANK_TILES}`);
  }
  return bad;
}

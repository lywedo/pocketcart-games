// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Checks the finished tile numbers, not the paintings, against the rules that keep band splits invisible.

import { packScreen, unpackScreen } from "./lib.mjs";
import { BANK_BASE, BANK_TILES, COLS, ROWS, bandAt } from "./bg-lib.mjs";
import {
  BANNER_COL, BANNER_ROW, CAMERA, HUD_ROWS, STRIPS, TRAVEL, WORLD_X, columnsOf, shiftOf,
} from "./bg-scene.mjs";

export const RULES = {
  maxBands: 10, bands: 9, separatorRows: 1, seamAbove: 1, seamBelow: 1, minBandLines: 16, hudRows: HUD_ROWS,
  skyMove: 32, cycles: 3, cycleSteps: 12,
};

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
    if (b.joint) {
      const own = banks[b.bank]?.tiles;
      if (!own) fail(`the joint at line ${b.line} has no bank below it`);
      if (!everyCol(row - 1, (t) => zeroLine(t, 7))) fail(`joint at line ${b.line}: line ${b.line - 1} is not black`);
      const over = nt.slice((row - 1) * COLS, row * COLS).filter((id) => id >= BANK_BASE);
      const lit = over.find((id) => !own?.[id - BANK_BASE]?.every((t) => zeroLine(t, 7)));
      if (lit !== undefined) {
        fail(`joint at line ${b.line}: tile ${lit.toString(16)} of row ${row - 1} ends lit in the bank below`);
      }
      return;
    }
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

const TEXT_WHITE = 0x30;

function checkPalettes(name, pals, fail) {
  if (pals.length !== 4 || pals.some((p) => p.length !== 4)) {
    fail(`${name}: needs four palettes of four colours`);
    return;
  }
  if (pals.some((p) => p[0] !== pals[0][0])) fail(`${name}: the first colour of all four palettes must be the same`);
  const [, empty, full, white] = pals[0];
  if (white !== TEXT_WHITE) fail(`${name}: palette 0's third colour is the text's and must be 30`);
  if (empty >> 4 > 1) fail(`${name}: palette 0's first colour is an empty health bar and must be dark (0x or 1x)`);
  if (full >> 4 < 2) fail(`${name}: palette 0's second colour is a full health bar and must be light (2x or 3x)`);
  for (const p of pals.flat()) {
    if (p > 0x3f || (p & 15) > 13 && p !== 0x0f || p === 0x0d) fail(`${name}: ${p.toString(16)} is not a safe colour`);
  }
}

// What the floor shows at scroll `at`, as colours: tiles and attributes together.
function floorPixels({ screen, banks }, strip, at) {
  const out = [];
  for (let y = strip.top; y < strip.end; y++) {
    for (let x = 0; x < 256; x++) {
      const wx = (x + at) & 511;
      const id = screen.nt[(y >> 3) * COLS + (wx >> 3)];
      const v = banks.floor.tiles[id - BANK_BASE][0][(y & 7) * 8 + (wx & 7)];
      out.push(v ? v + screen.pal[y >> 4][wx >> 4] * 4 : 0);
    }
  }
  return out.join();
}

function checkTravel(built, rules, fail) {
  const { scene, screen } = built;
  const share = scene.floor.share ?? 1;
  for (const [i, s] of STRIPS.entries()) {
    if (s.weight % share || (s.weight / share) % 8) {
      fail(`floor strip ${i + 1}: ${share} periods do not fit its ${s.weight} px in whole tiles`);
      continue;
    }
    for (const cam of [-CAMERA, 0, CAMERA]) {
      const at = WORLD_X + shiftOf(s.weight, cam);
      if (floorPixels(built, s, at) !== floorPixels(built, s, at + s.weight)) {
        fail(`floor strip ${i + 1}: after a travel it does not look as it did at rest`);
        break;
      }
    }
  }
  const above = screen.bands.slice(1, scene.bands.length + 1);
  above.forEach((b, i) => {
    const far = WORLD_X + shiftOf(b.move, TRAVEL + CAMERA) + 4 + 255;
    if (far > 511) fail(`band ${i + 1} moves by ${b.move}: it needs ${far + 1} px of picture, the screens hold 512`);
    const half = b.joint && above[i - 1]?.joint && b.move === above[i - 1].move;
    if (i && !half && b.move <= above[i - 1].move) fail(`band ${i + 1} must move faster than the band above it`);
  });
  const slowest = STRIPS[0].weight;
  if (above.at(-1).move >= slowest) fail(`the last band above the floor must move slower than ${slowest}`);
  if (above[0].move > rules.skyMove) fail(`the banner's band moves by ${above[0].move}, at most ${rules.skyMove}`);
}

export function checkScene(built, { common, rules = RULES }) {
  const { scene, screen, banks, lit, steam, crate } = built;
  const bad = [];
  const fail = (text) => bad.push(`${scene.name}: ${text}`);
  const above = scene.bands.length;
  const wanted = rules.bands - STRIPS.length - 1;
  if (above !== wanted) fail(`${above} bands above the floor, not ${wanted}`);
  if (scene.bands[0].line !== rules.hudRows * 8) fail(`the first band must start at line ${rules.hudRows * 8}`);
  if (!scene.bands[0].bank) fail("the first band needs a bank of its own");
  for (let i = 0; i < rules.hudRows * COLS; i++) {
    if (screen.nt[i] >= BANK_BASE || common.slots[screen.nt[i]].some((v) => v)) {
      fail(`HUD row ${Math.floor(i / COLS)} is not empty at column ${i % COLS}`);
      break;
    }
  }
  for (let c = BANNER_COL; c < 32; c++) {
    const p = screen.pal[BANNER_ROW >> 1][c >> 1];
    if (p) fail(`the banner's cells must be in palette 0: column ${c} of row ${BANNER_ROW} is in palette ${p}`);
  }
  if (bandAt(screen.bands, BANNER_ROW) !== bandAt(screen.bands, BANNER_ROW + 1)) fail("the banner crosses a split");
  for (const [name, frames] of Object.entries(crate)) {
    if (frames.some((t) => !zeroLine(t, 0) || !zeroLine(t, 7))) fail(`${name} breaks the seam rule`);
  }
  if (scene.cycles.length > rules.cycles) fail(`${scene.cycles.length} palette cycles, at most ${rules.cycles}`);
  for (const [i, c] of scene.cycles.entries()) {
    if (!c.pal) fail(`cycle ${i} changes palette 0, which the HUD uses`);
    const steps = c.colours.length;
    if (steps > rules.cycleSteps) fail(`cycle ${i} has ${steps} steps, at most ${rules.cycleSteps}`);
    if (c.rate < 1 || c.colours.some((s) => s.length !== 3)) {
      fail(`cycle ${i}: a rate of 1 or more and three colours a step`);
    }
  }
  checkPalettes("palettes", scene.pals, fail);
  checkPalettes("steam palettes", built.steamPals, fail);
  checkPalettes("festival palettes", scene.festival.pals, fail);

  const full = [...Object.values(banks), ...Object.values(lit)].filter((b) => b.used > BANK_TILES);
  for (const b of full) fail(`bank ${b.name}: ${b.used} tiles of ${BANK_TILES}`);
  for (const b of [...Object.values(banks), ...Object.values(lit)]) {
    if (![1, 2, 4, 8].includes(b.frames)) fail(`bank ${b.name}: ${b.frames} frames, not 1, 2, 4 or 8`);
  }
  if (steam.tiles.some((t) => t.length !== steam.frames)) fail("the steam bank misses a frame");
  bad.push(...checkScreen(screen, { common, banks, rules }));
  if (full.length) return bad;
  const bands = screen.bands.map((b) => (b.bank in lit ? { ...b, frames: scene.festival.frames } : b));
  const festive = { ...screen, name: `${scene.name}, festival`, bands };
  bad.push(...checkScreen(festive, { common, banks: { ...banks, ...lit }, rules }));
  checkTravel(built, rules, fail);
  return bad;
}

// Not errors: places above the floor where one flat colour fills 24 x 16 pixels, which reads as an empty scene.
export function plainAreas({ scene, screen, pics }) {
  const found = [];
  for (const [i, b] of screen.bands.slice(1, scene.bands.length + 1).entries()) {
    const top = b.bank && !b.joint ? b.line + 8 : b.line;
    const end = screen.bands[i + 2].line;
    for (let y = top; y + 16 <= end; y += 8) {
      for (let x = 0; x + 24 <= columnsOf(b.move) * 8; x += 8) {
        const v = pics[0].get(x, y);
        let flat = true;
        for (let n = 0; n < 24 * 16 && flat; n++) flat = pics[0].get(x + (n % 24), y + Math.floor(n / 24)) === v;
        if (flat) found.push(`${x},${y}`);
      }
    }
  }
  return found;
}

export function checkTitle(screen, { common, banks, rules = RULES }) {
  const bad = checkScreen(screen, { common, banks, rules, wrap: true });
  for (const b of Object.values(banks)) {
    if (b.used > BANK_TILES) bad.push(`bank ${b.name}: ${b.used} tiles of ${BANK_TILES}`);
  }
  if (common.slots.slice(BANK_TILES).some((t) => t)) bad.push("common bank: a tile is above $7F");
  return bad;
}

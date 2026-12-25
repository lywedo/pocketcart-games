// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The market street: one tall street of stalls, 688 px long, with three places to fight in front of.

import { cut } from "./lib.mjs";
import { art, Pic } from "./bg-lib.mjs";
import { CRATE } from "./bg-scene.mjs";
import { SIGN_HANZI, neonMask } from "./bg-shapes.mjs";
import { HANZI } from "./street-shapes.mjs";

const [NIGHT, RED, WOOD, COOL] = [0, 1, 2, 3];
const [WIDE, TOP, EAVES, WALL, LOW, FOOT, FLOOR] = [688, 40, 64, 72, 96, 112, 120];
const area = (pic, x, y, w, h, p) => pic.palette(x >> 3, y >> 3, (x + w - 1) >> 3, (y + h - 1) >> 3, p);

// A head ends on line 94 and a coat starts on line 96: line 95 stays black, where the tile bank changes.

const HEADS = {
  aunt: art(`
    ......0000......
    .....022220.....
    ...0000000000...
    ..000000000000..
    ..000333333000..
    ..003333333300..
    ..003003300300..
    ..033333333330..
    ..033033330330..
    ..032333333230..
    ..003330033300..
    ...0333003330...
    ....03333330....
    .....022220.....`),
  cap: art(`
    ................
    .....000000.....
    ...0022222200...
    ..022322222220..
    ..022222222222 0
    ..00000000000000
    ..00333333330...
    ..03330330330...
    ..03330330330...
    ..03333333330...
    ...033300333 0..
    ...0333333330...
    ....03333330....
    .....022220.....`),
  bob: art(`
    ................
    .....000000.....
    ...0001100000...
    ..000110000000..
    ..000000000000..
    ..000333333000..
    ..003333333300..
    ..003033330300..
    ..003033330300..
    ..002333333200..
    ..003330033300..
    ..000333333000..
    ..000033330000..
    .....022220.....`),
  elder: art(`
    ................
    .....333333.....
    ...0333333330...
    ..033333333330..
    ..032223322230..
    ..033333333330..
    ..030003300030..
    .30333333333303.
    ..032233332230..
    ..022222222220..
    ...0220000220...
    ...0222222220...
    ....02222220....
    ......0220......`),
  back: art(`
    ................
    .....222222.....
    ...2211111122...
    ..210000000012..
    ..200100100102..
    ..200001000002..
    ..201000010002..
    ..200010000102..
    ..200000100002..
    ..200100001002..
    ...0000000000...
    ....00000000....
    .....033330.....
    .....022220.....`),
  cook: art(`
    ....03333330....
    ...0333333330...
    ...0333333330...
    ...0323323230...
    ....02222220....
    ...0033333300...
    ..003333333300..
    ..030003300030..
    ..033303303330..
    ..033333333330..
    ...0330000330...
    ...0333333330...
    ....03333330....
    .....022220.....`),
};

const COATS = {
  jacket: art(`
    .....033330.....
    ...0022332200...
    ..022223322220..
    .02222203222220.
    .02222200222220.
    0222222002222220
    0220222332220220
    0220222002220220
    0220222332220220
    0210222002220120
    0210222332220120
    0330222002220330
    0330222222220330
    .00.022222220.0.
    ...0111111110...
    ...0111001110...`),
  folded: art(`
    .....033330.....
    ...0011331100...
    ..011113311110..
    .01111111111110.
    .01111111111110.
    0111111111111110
    0110000000000110
    0112222222233110
    0133222222222310
    .01122222222110.
    ..000000000000..
    ...0111111110...
    ...0111111110...
    ...0333333330...
    ...0111111110...
    ...0111001110...`),
  apron: art(`
    .....033330.....
    ...0020330200...
    ..022203302220..
    .02222333322220.
    .02223333332220.
    0222033333302220
    0220033333300220
    0220033333300220
    0220032222300220
    0330032332300330
    0330032332300330
    .00.032222300.0.
    ...0033333300...
    ...0033333300...
    ...0033333300...
    ...0011111100...`),
  back: art(`
    .....033330.....
    ...0022222200...
    ..022222222220..
    .02222222222220.
    .02221222212220.
    0222212222122220
    0220222222220220
    0220222112220220
    0220221111220220
    0210222112220120
    0210222222220120
    0330222222220330
    0330222222220330
    .00.022222220.0.
    ...0111111110...
    ...0111001110...`),
};

const LEGS = art(`
  ...0111001110...
  ...0111001110...
  ...0111001110...
  ...0110000110...
  ...0330000330...
  ..02220..02220..
  ..00000..00000..`);

const swing = (f) => [0, 1, 0, -1][f & 3];

function person(pic, x, head, coat, { pal = WOOD, flip = false, cheer = false, up = 0 } = {}) {
  area(pic, x, 80, 16, 16, WOOD);
  if (cheer) {
    pic.stamp(x, 83, [".00..........00.", "0330........0330", "0330........0330", "0330........0330", "0220........0220",
      ...new Array(7).fill("030..........030")]);
  }
  pic.stamp(x, 81 - up, HEADS[head], {}, flip);
  if (up) pic.stamp(x, 94, [HEADS[head].at(-1)], {}, flip);
  area(pic, x, LOW, 16, 16, pal);
  pic.stamp(x, LOW, COATS[coat], {}, flip);
  pic.stamp(x, FOOT, LEGS);
}

const LANTERN = art(`
  .......00.......
  .....022220.....
  ...0033333300...
  ..022222222220..
  .02132233123120.
  0221322331223120
  0221322331223120
  0213222333122310
  0213222333122310
  0221322331223120
  0221322331223120
  .02132233123120.
  ..022222222220..
  ...0033333300...
  .....013310.....
  .......33.......`);

const BASKET = art(`
  00000000000000000000000000000000
  03333333333333333333333333333330
  02232232232232232232232232232210
  02122122122122122122122122122110
  02232232232232232232232232232210
  02222222222222222222222222222210
  01111111111111111111111111111110
  00000000000000000000000000000000`);

const LID = art(`
  ...............33...............
  ..............0220..............
  ..........000033330000..........
  .......0003333333333332000......
  .....00333232323232323222200....
  ....0332323232323232323222110...
  ...033222222222222222222222110..
  ..00000000000000000000000000000.`);

const BUN_TRAY = art(`
  ......0000......
  ....00333300....
  ....03323330....
  ..000333333000..
  00333002200333 00
  03323330033233 30
  33333333333333330
  02333320023333200
  0000000000000000
  3333333333333333
  2222222222222222
  0000000000000000
  1211121112111211
  1211121112111211
  1111111111111111
  0000000000000000`.replace(/(\d) (\d)/g, "$1$2"));

const POSTER = art(`
  1111100000011111
  1000033333300001
  0333333333333330
  0322232223222330
  0333333333333330
  0333330000333330
  0333302222033330
  0333022222203330
  0333023332203330
  0333022222203330
  0333302222033330
  0333330220333330
  0322333333332230
  0333322222333330
  0333333333333300
  0000000000000000`);

const POT = art(`
  0000000000000000
  0333333333333330
  0032223222322200
  0222222222222220
  0232222222222110
  0232222222222110
  0232222222222110
  0232222222222110
  0232222222222110
  0223222222221110
  0022222222211100
  .00222222211100.
  ..000000000000..
  .10000000000001.
  1100110110110011
  0000000000000000`);

const BOWLS = art(`
  ................
  ................
  .00000000000000.
  .03333333333330.
  .02232322323220.
  ..022222222220..
  .00000000000000.
  .03333333333330.
  .02232322323220.
  ..022222222220..
  .00000000000000.
  .03333333333330.
  .02232322323220.
  ..022222222110..
  0000000000000000
  0000000000000000`);

const CAT = art(`
  .0........0.....
  030......030....
  0330000003300...
  0333333333330.00
  0330333303330030
  0333330333330030
  0332333332333330
  .033333333332330
  ..03333333323330
  ..03333333233330
  ..03330333303330
  ..00000000000000`);

const DUCK = art(`
  ......3.........
  ......3.........
  ....0330........
  ...03003........
  ...0330.........
  ...0220.........
  ...02220........
  ..0223220.......
  .022332220......
  .022332220......
  .022322210......
  .022222210......
  ..0222110.......
  ...01110........`);

const PEPPER = art(`
  ..........33....
  .........33.....
  ....33.033......
  ...33333330.....
  ..0222333220....
  ..02222222220...
  ..02322222220...
  ..02332222220...
  ...0232222220...
  ...0223222210...
  ....022222210...
  .....02222110...
  ......0221110...
  .......001110...
  .........0110...
  ..........00....`);

const WOKMAN = art(`
  0000000000000000
  0222222222222220
  0212121212121210
  0222222222222220
  0000000000000000
  0333333333333330
  0232232232232230
  0322322322322320
  0232232232232230
  0223223223223220
  0322322322322320
  0000000000000000
  0111111111111110
  0101010101010100
  0111111111111110
  0000000000000000`);

function steam(pic, cx, foot, high, f = 0, colour = 3) {
  for (let up = 0; up < high; up++) {
    const mid = cx + Math.round(Math.sin(up / 3.2 - (f * Math.PI) / 2) * 2.4 + up / 9);
    const half = 1 + Math.floor(up / 7) + ((up + 60 - f * 5) % 6 < 3 ? 1 : 0);
    for (let i = -half; i <= half; i++) {
      const edge = Math.abs(i) === half;
      if (up > high * 0.55 && (mid + i + up) & 1) continue;
      if (edge && up & 1) continue;
      pic.set(mid + i, foot - up, colour);
    }
  }
}

function halo(pic, cx, cy, r, colour = 1, on = [0, 1, 2, 3]) {
  pic.each(cx - r, cy - r, r * 2 + 1, r * 2 + 1, (x, y) => {
    const d = Math.hypot(x - cx, y - cy) / r;
    if (d > 1 || !on.includes(pic.get(x, y))) return null;
    return d < 0.55 ? ((x + y) & 1 ? colour : null) : (x & 1) + (y & 1) * 2 === 0 ? colour : null;
  });
}

function lanternAt(pic, x, y, lean = 0) {
  area(pic, x, y, 16, 16, RED);
  LANTERN.forEach((row, j) => [...row].forEach((ch, i) => {
    const at = i + (j < 4 ? 0 : lean);
    if (ch !== "." && at >= 0 && at < 16) pic.set(x + at, y + j, Number(ch));
  }));
}

// Flames as tall as `tall` says, two pixels each; they change places from frame to frame.
function flames(pic, x, foot, tall, f = 0) {
  tall.forEach((_, i) => {
    const h = tall[(i + f * 2) % tall.length];
    pic.rect(x + i * 2, foot - h, 2, h, 2);
    pic.rect(x + i * 2, foot - (h >> 1), 1, h >> 1, 3);
  });
}

function plaque(pic, x, y, mask, { pal = RED, field = 2, ink = 3, rim = 3, glow = 0 } = {}) {
  area(pic, x, y, 16, 16, pal);
  pic.rect(x, y, 16, 16, rim);
  pic.rect(x + 1, y + 1, 14, 14, field);
  neonMask(pic, x + 1, y + 2, mask, ink, glow);
}

// The eaves on lines 64 to 71 share colour areas with these, though they scroll at another speed.

const CANOPIES = {
  tiles: { pal: RED, rows: ["33333333", "22222222", "02111120", "02122120", "02122120", "03222230", "00333300", "00000000"] },
  cloth: { pal: COOL, rows: ["3333333322222222", "3333333322222222", "3333333322222222", "3333333322222222",
    "3333333322222222", "3333333011111110", "0333330001111100", "0000000000000000"] },
  straw: { pal: WOOD, rows: ["33333333", "32323232", "23222322", "22212221", "12111211", "10101010", "01000100", "00000000"] },
  tin: { pal: COOL, rows: ["22222222", "21322132", "21322132", "21322132", "21322132", "10211021", "00100010", "00000000"] },
  silk: { pal: RED, rows: ["22222222", "23322222", "23322222", "22222222", "33333333", "02222220", "00222200", "00000000"] },
};

const SOFT = ["cloth", "straw", "silk"];

function canopy(pic, x, w, kind, f = 0) {
  const { pal, rows } = CANOPIES[kind];
  area(pic, x, EAVES, w, 16, pal);
  pic.each(x, WALL, w, 8, (px, y) => {
    const lifted = SOFT.includes(kind) && f & 1 && ((px >> 3) & 1) === f >> 1;
    const row = y - WALL + (lifted && y > WALL + 3 && y < WALL + 7 ? 1 : 0);
    return Number(rows[row][(px - x) % rows[0].length]);
  });
}

function inside(pic, x, w, pal = WOOD) {
  area(pic, x, 80, w, 32, pal);
  pic.each(x, 80, w, 39, (px, y) => {
    if (y < 82) return 0;
    if (y === 82) return px & 1 ? 1 : 0;
    return (px & 7) === 0 ? 0 : 1;
  });
}

function counter(pic, x, w, from = 104) {
  pic.rect(x, from - 1, w, 1, 0);
  pic.rect(x, from, w, 1, 3);
  pic.rect(x, from + 1, w, 2, 2);
  pic.rect(x, from + 3, w, 1, 0);
  pic.each(x, from + 4, w, FOOT - from - 4, (px) => ((px & 7) === 0 ? 0 : 1));
  pic.each(x, FOOT, w, 7, (px, y) => {
    const u = px & 15;
    if (u === 0 || y === FOOT || y === 118) return 0;
    if (u === 1 || y === 113) return 2;
    return u > 4 && u < 13 && y > 114 && y < 117 ? 0 : 1;
  });
}

const beam = (pic, x, w) => pic.rect(x, 95, w, 1, 0);

function steamers(pic, x, f = 0) {
  inside(pic, x, 32);
  halo(pic, x + 16, 92, 15, 2, [1]);
  pic.stamp(x, 80 + (f & 1), LID);
  pic.stamp(x, 88, BASKET);
  for (const y of [96, 104]) pic.stamp(x, y, BASKET);
  pic.rect(x, FOOT, 32, 7, 1);
  pic.each(x, FOOT, 32, 7, (px, y) => ((y - FOOT) % 3 === 2 || (px + (y > 114 ? 4 : 0)) % 8 === 0 ? 0 : 1));
  pic.rect(x + 9, 113, 14, 6, 0);
  flames(pic, x + 10, 119, [2, 4, 3, 5, 3, 4], f);
}

const KID = art(`
  ..000000...033..
  .00110000..033..
  .00000000..022..
  0001000000.022..
  0033333300.022..
  0333333330.022..
  0303303330222...
  030330333022....
  033333333022....
  .0330033022.....
  ..033330222.....
  .02222222220....
  0222222222......
  0220222222......
  0330222222......
  ...0222222......
  ...0111111......
  ...0110011......
  ...0110011......
  ...0330033......
  ..02220222......
  ................
  ................`);

function emptyHook(pic, x, f = 0) {
  area(pic, x, 80, 16, 16, COOL);
  pic.rect(x, 80, 16, 16, 0);
  for (let a = 0; a < 28; a += 2) {
    const t = (a / 28) * Math.PI * 2;
    pic.set(Math.round(x + 7.5 + Math.cos(t) * 6), Math.round(89 + Math.sin(t) * 5), 2);
  }
  pic.rect(x + 7, 80, 2, 4, 3);
  pic.stamp(x + 5 + swing(f), 84, ["..33..", ".3..3.", "....3.", ".333..", "......", "..2...", ".2.2.."]);
}

function baoStall(pic, x, f = 0) {
  canopy(pic, x, 96, "tiles");
  inside(pic, x + 32, 64);
  steamers(pic, x, f);
  person(pic, x + 32, "aunt", "apron", { up: f >> 1 });
  counter(pic, x + 32, 48);
  plaque(pic, x + 48, 80, SIGN_HANZI.bun);
  area(pic, x + 48, LOW, 16, 16, WOOD);
  pic.stamp(x + 48, LOW, BUN_TRAY);
  emptyHook(pic, x + 64, f);
  area(pic, x + 64, LOW, 16, 16, WOOD);
  pic.rect(x + 64, LOW, 16, 23, 0);
  pic.stamp(x + 64, LOW + (f & 1), KID);
  person(pic, x + 80, "cap", "jacket", { pal: RED, flip: true, up: f === 1 ? 1 : 0 });
}

function alley(pic, x, f = 0) {
  canopy(pic, x, 32, "tin");
  pic.rect(x, WALL, 32, 8, 0);
  area(pic, x, EAVES, 32, 16, COOL);
  area(pic, x, 80, 32, 32, COOL);
  const cx = x + 15.5;
  pic.each(x, WALL, 32, 47, (px, y) => {
    const dx = px - cx;
    const side = Math.abs(dx);
    const ground = 107 + Math.max(0, side - 6) * 1.1;
    const ridge = 86 - Math.max(0, side - 6) * 1.5;
    if (y > ground) {
      const from = (y - 107) * 0.9 + 5;
      if (side < from * 0.45) return (y & 3) === 3 ? 1 : y % 3 === 0 ? 3 : 2;
      return (y & 3) === 3 ? 0 : 1;
    }
    if (side < 6) return y < 86 ? 0 : y > 105 ? 3 : (px + y) & 1 && y < 93 ? 2 : 3;
    if (y < ridge) return 0;
    if (side < 7 || y < ridge + 1) return 0;
    return Math.round((y - 98) / (0.4 + side / 14)) % 5 === 0 ? 0 : 1;
  });
  pic.stamp(x + 11, 92, [
    "....00....", "..000000..", ".00000000.", "0000000000", "....0.....", "...000....", "...0000...", "..00000...",
    "..00000...", "..00000...", "..00000...", "...0.0....", "...0.0....", "...0.0....",
  ]);
  pic.stamp(x + 2, 82, ["0000000", "0222220", "0233320", "0222320", "0233320", "0232220", "0233320", "0222220", "022220.",
    "022220.", "00000.."]);
  pic.stamp(x + 24, 84, ["0000000", "0333330", "0303030", "0333330", "0303030", "0333330", "0000000"]);
  pic.line(x, 74, x + 15, 79, 1);
  pic.line(x + 16, 79, x + 31, 74, 1);
  [[5, 76], [14, 79], [24, 77]].forEach(([dx, y], i) => (
    pic.stamp(x + dx, y, [".3.", "333", "323", ".3."], f === i + 1 ? { 3: 2, 2: 1 } : {})));
}

const DINER = art(`
  .....000000.....
  ....00111100....
  ...0011111100...
  ...0110110110...
  ...0111011010...
  ...0101101110...
  ....00000000....
  .....033330.....
  ...0022222200...
  ..022222222220..
  .02221222212220.
  .02202222220220.
  .02202211220220.
  .03302211220330.
  ..000222222000..
  0000000000000000`);
const STOOL = ["0333333333333330", "0222222222222220", "0000000000000000", "..020......020..", "..020......020..",
  ".0020......0200.", ".00000....00000."];

function diner(pic, x, f = 0) {
  for (const [i, h] of [[1, 9], [6, 11], [11, 8]]) {
    pic.rect(x + i, 82, 4, h, 3);
    for (let y = 84; y < 81 + h; y += 2) pic.rect(x + i + 1, y, 2, 1, 0);
  }
  area(pic, x, LOW, 16, 16, RED);
  pic.rect(x, LOW, 16, 16, 0);
  pic.stamp(x, LOW + (f === 2 ? 1 : 0), DINER);
  pic.stamp(x, FOOT, STOOL);
}

function noodleStall(pic, x, f = 0) {
  canopy(pic, x, 80, "cloth", f);
  inside(pic, x, 80);
  plaque(pic, x, 80, SIGN_HANZI.noodle, { field: 1 });
  area(pic, x, LOW, 16, 16, COOL);
  pic.stamp(x, LOW, BOWLS);
  halo(pic, x + 32, 90, 17, 2, [1]);
  pic.stamp(x + 24, 81, HEADS.cook);
  pic.each(x + 16, 96, 32, 9, (px, y) => {
    const side = Math.abs(px - x - 31.5);
    if (side < 7) return y === 96 && side > 3 ? 0 : 2;
    return side < 8 ? 0 : null;
  });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const px = Math.round(x + 31.5 + side * (7 + i));
      pic.rect(px, 98 - i, 1, 4, 2);
      pic.set(px, 97 - i, 0);
      pic.set(px, 102 - i, 0);
    }
    pic.rect(Math.round(x + 31.5 + side * 14) - 1, 87, 3, 3, 3);
  }
  for (const [still, v] of [[18, 3], [16, 0], [14, 3], [12, 0], [10, 3]]) {
    const sag = still - [0, 2, 0, -1][f];
    for (let px = x + 18; px < x + 46; px++) {
      const u = (px - x - 31.5) / 14;
      if (still < 18 && Math.abs(u) < 0.45 && 90 + sag * (1 - u * u) < 96) continue;
      pic.set(px, Math.round(89 + sag * (1 - u * u)), v);
    }
  }
  counter(pic, x, 80, 108);
  area(pic, x, LOW, 16, 16, COOL);
  pic.stamp(x, LOW, BOWLS);
  area(pic, x + 48, 80, 16, 32, COOL);
  pic.rect(x + 48, 82, 16, 14, 0);
  steam(pic, x + 55, 95, 14, f);
  pic.stamp(x + 48, LOW, POT);
  diner(pic, x + 64, f);
  pic.rect(x + 48, FOOT, 16, 7, 0);
  flames(pic, x + 49, 119, [3, 5, 4, 6, 4, 5, 3], f);
}

function lanternPole(pic, x, { kind = "silk", low = LANTERN, f = 0, bare = false } = {}) {
  canopy(pic, x, 16, kind, f);
  pic.rect(x, 80, 16, 39, 0);
  if (bare) area(pic, x, 80, 16, 16, RED);
  else lanternAt(pic, x, 80, swing(f));
  area(pic, x, LOW, 16, 16, RED);
  pic.stamp(x, LOW, low);
  pic.rect(x, 112, 16, 7, 0);
  pic.stamp(x, 112, ["0333333333333330", "0322222222222230", "0300300300300330", "0333333333333330", "0322222222222230",
    "0300300300300330", "0000000000000000"]);
}

function plateShop(pic, x, f = 0) {
  canopy(pic, x, 80, "straw", f);
  area(pic, x, 80, 80, 32, COOL);
  pic.rect(x, 80, 80, 39, 0);
  pic.each(x, 80, 80, 15, (px, y) => {
    const [u, v] = [(px - x) & 15, (y - 80) & 15];
    const d = Math.hypot(u - 7.5, v - 7);
    if (d > 7) return v === 14 ? 1 : 0;
    if (d > 5.6) return 3;
    if (d > 4.4) return 1;
    if (f && px >= x + 48 && px < x + 64 && Math.abs(u + v - 3 - f * 6) < 2) return 3;
    return d < 2.2 ? 3 : 2;
  });
  for (const i of [0, 16, 48, 64]) {
    for (let y = LOW; y < 111; y += 4) {
      pic.rect(x + i + 1, y, 14, 1, 3);
      pic.rect(x + i + 2, y + 1, 12, 1, 2);
      pic.rect(x + i + 4, y + 2, 8, 1, 1);
    }
  }
  area(pic, x + 32, 80, 16, 32, WOOD);
  pic.rect(x + 32, 80, 16, 16, 1);
  person(pic, x + 32, "elder", "folded", { up: f === 2 ? 1 : 0 });
  counter(pic, x, 32, 112);
  counter(pic, x + 48, 32, 112);
}

function stairs(pic, x) {
  canopy(pic, x, 48, "tin");
  area(pic, x, 80, 48, 32, COOL);
  pic.rect(x, WALL, 48, 47, 0);
  pic.each(x, WALL, 48, 47, (px, y) => {
    const i = px - x;
    const step = 118 - (i >> 3) * 8;
    if (y >= step - 6) {
      if (y === step - 6) return 3;
      if (y < step - 3) return 2;
      return (i & 7) === 0 ? 0 : 1;
    }
    return (y & 7) === 7 || (px + ((y >> 3) & 1) * 4) % 8 === 0 ? 0 : i > 30 && y > 84 ? 0 : 1;
  });
  pic.rect(x, 119, 48, 1, 0);
  pic.stamp(x + 6, 100, CAT.slice(0, 6));
}

function grill(pic, x) {
  canopy(pic, x, 128, "tin");
  inside(pic, x, 128);
  for (const i of [0, 16, 32, 48]) {
    pic.rect(x + i, 81, 16, 1, 3);
    pic.stamp(x + i, 81, DUCK);
  }
  person(pic, x + 64, "cap", "apron");
  for (const i of [0, 16, 32, 48, 80]) {
    area(pic, x + i, LOW, 16, 16, RED);
    pic.rect(x + i, LOW, 16, 16, 0);
    pic.each(x + i, 96, 16, 12, (px, y) => {
      const h = [5, 9, 6, 11, 8, 4, 7, 10][px & 7];
      if (y < 108 - h) return null;
      return y > 108 - h * 0.5 ? 3 : 2;
    });
    pic.rect(x + i, 108, 16, 1, 3);
    pic.each(x + i, 109, 16, 2, (px) => (px & 1 ? 2 : 1));
    counter(pic, x + i, 16, 112);
  }
  area(pic, x + 80, 80, 16, 16, RED);
  pic.rect(x + 80, 80, 16, 15, 1);
  pic.stamp(x + 80, 79, PEPPER);
  for (const i of [96, 112]) {
    area(pic, x + i, 80, 16, 16, RED);
    pic.rect(x + i, 80, 16, 15, 2);
    pic.each(x + i, 80, 16, 15, (px, y) => (y < 82 || y > 92 ? 3 : null));
    neonMask(pic, x + i + 1, 82, i === 96 ? SIGN_HANZI.skewer.slice(0, 10) : HANZI.market, 3, 0);
    pic.stamp(x + i, 96, WOKMAN);
    counter(pic, x + i, 16, 112);
  }
}

const STARS = [
  [5, 43, 3], [20, 46, 1], [37, 43, 3], [92, 46, 1], [101, 43, 3], [252, 46, 1], [285, 43, 3], [396, 46, 1], [429, 43, 3],
  [485, 43, 3], [500, 46, 1], [517, 43, 3], [540, 46, 1],
];
const ROOF_CAT = [".3..3...", ".3333...", ".3.3.3..", ".333333.", "..333333", "..333333", "..33.333"];

const PANES = {
  round: art(`
    0000000000000000
    0222222222222220
    0222000000002220
    0220222222220220
    0202202222022020
    0202220220222020
    0202222002222020
    0202220220222020
    0202202222022020
    0220222222220220
    0222000000002220
    0222222222222220
    0000000000000000
    1111111111111111
    1010101010101010
    1111111111111111`),
  who: art(`
    0000000000000000
    0222222022222220
    0223322022000220
    0222222020000020
    0222002020000020
    0220000022000220
    0220000020000020
    0222002000000000
    0220000000000000
    0200000000000000
    0200000000000000
    0000000000000000
    0000000000000000
    1111111111111111
    1010101010101010
    1111111111111111`),
};

function teaHouse(pic, x, panes) {
  const w = panes.length * 16;
  panes.forEach((kind, i) => pic.stamp(x + i * 16, 48, PANES[kind]));
  for (let j = 0; j < 8; j++) {
    const out = [-9, -7, -5, -3, -2, 0, 2, 4][j];
    for (let px = x - out; px < x + w + out; px++) {
      pic.set(px, 41 + j, j === 0 ? 3 : j === 7 ? 2 : (px - x + 64) % 4 === 0 ? 0 : 1);
    }
  }
  for (const [px, way] of [[x - 5, -1], [x + w + 4, 1]]) {
    pic.set(px, 47, 2);
    pic.set(px + way, 46, 2);
  }
  pic.set(x + 8, 40, 3);
  pic.set(x + w - 9, 40, 3);
}

const SMALL = {
  l: ["11111111", "10000001", "10222201", "10202201", "10222201", "10000001", "11111111", "11101111"],
  d: ["11111111", "10000001", "10110101", "10101101", "10110101", "10000001", "11111111", "11101111"],
  c: ["11111111", "10000001", "10330201", "10330201", "10330201", "10000001", "11111111", "11101111"],
};

function flat(pic, x, w, top, row) {
  pic.each(x, top, w, 64 - top, (px, y) => ((y & 3) === 3 && ((px + (y & 4)) & 7) < 5 ? 0 : 1));
  pic.rect(x, top, w, 1, 3);
  pic.rect(x, top + 1, w, 1, 0);
  pic.rect(x + w - 1, top, 1, 64 - top, 0);
  if (row) for (let i = 0; i < w >> 3; i++) pic.stamp(x + i * 8, 56, SMALL[row[i % row.length]]);
}

function washing(pic, x, y, w, f = 0) {
  pic.rect(x, y - 1, 1, 12, 1);
  pic.rect(x + w, y - 1, 1, 12, 1);
  pic.rect(x, y, w, 1, 1);
  const hang = (at, rows, lean) => rows.forEach((row, j) => pic.stamp(x + at + (j > 2 ? lean : 0), y + j, [row]));
  hang(3, ["3.....3..", "333.333..", "3333333..", "3.333.3..", "..333....", "..333....", "..313...."], swing(f));
  hang(13, ["22222222", "23232323", "22222222", "22222222", "23232323", "22222222"], swing(f));
  hang(24, ["333333", "333333", "33..33", "33..33", "33..33", "11..11"], swing(f));
}

function tank(pic, x, y) {
  pic.stamp(x, y, art(`
    ......33......
    ...33333333...
    .333333333333.
    00000000000000
    .311131113111.
    .311131113111.
    .222222222222.
    .311131113111.
    .311131113111.
    .222222222222.
    ..1..1..1..1..
    ..1.1....1.1..
    ..11......11..
    ..1.1....1.1..
    ..1..1..1..1..`));
}

function tallSign(pic, x, mask, f = 0) {
  pic.rect(x, 42, 16, 22, 0);
  pic.rect(x, 42, 16, 1, 2);
  pic.rect(x, 63, 16, 1, 2);
  for (const px of [x, x + 15]) pic.each(px, 43, 1, 20, (_, y) => ((y + f) & 1 ? 2 : 0));
  neonMask(pic, x + 1, 48, mask, 3, 1);
  pic.rect(x + 4, 44, 8, 2, 2);
}

function plateSign(pic, cx, cy) {
  pic.each(cx - 20, cy - 12, 40, 24, (x, y) => {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d > 12) return null;
    if (d > 11) return 0;
    if (d > 9) return 3;
    if (d > 8) return 0;
    return d > 7 ? 2 : 1;
  });
  pic.stamp(cx - 6, cy - 3, ["...3333.....", ".33333333..3", "33.333333.33", "33333333333.", ".33333333.33", "...3333....3"]);
  for (const x of [cx - 17, cx + 15]) {
    pic.rect(x, cy - 11, 2, 21, 2);
    pic.rect(x, cy - 11, 2, 3, 3);
  }
}

function chimney(pic, x, f = 0) {
  pic.rect(x, 50, 7, 14, 1);
  pic.rect(x - 1, 49, 9, 2, 3);
  pic.rect(x + 5, 51, 2, 13, 0);
  steam(pic, x + 3, 48, 8, f);
}

function lanternString(pic, f = 0) {
  const drop = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 2, 2, 2, 1, 1, 0];
  for (let x = 0; x < WIDE; x++) pic.set(x, 40 + drop[(x >> 1) & 15], 1);
  for (let x = 16; x < WIDE; x += 32) {
    const bright = f & 1 && ((x >> 5) & 1) === f >> 1;
    pic.stamp(x - 3, 43, bright ? [".233.", "33333", "33333", ".332."] : [".222.", "23232", "23232", ".222."]);
  }
}

function marketSign(pic, x, f = 0, bare = false) {
  area(pic, x, 48, 48, 16, RED);
  pic.rect(x, 48, 48, 16, 0);
  for (let i = 0; i < 48; i += 2) {
    for (const y of [48, 63]) pic.set(x + i + (y & 1), y, f && ((i >> 1) + f) % 4 === 0 ? 2 : 3);
  }
  area(pic, x, 48, 16, 16, WOOD);
  if (!bare) {
    pic.disc(x + 8, 56.5, 7, 6, (_, y) => (y > 59 ? 2 : 3));
    pic.stamp(x + 4, 50, ["...22...", "..2..2..", ".2....2.", "........", ".0....0.", ".0....0.", "...00...", "..0000.."]);
  }
  neonMask(pic, x + 18, 50, SIGN_HANZI.bun, 3, 1);
  neonMask(pic, x + 33, 50, HANZI.market, f === 2 ? 2 : 3, 1);
  pic.rect(x, 47, 48, 1, 0);
}

function skyline(pic, blocks) {
  pic.rect(0, TOP, WIDE, 24, 0);
  for (const [x, y, v] of STARS) pic.set(x, y, v);
  pic.each(0, 48, WIDE, 16, (x, y) => (
    (x + (y & 2)) % 4 === 0 && (y & 1) === 0 && (y > 51 || (x & 4)) ? 1 : null));
  for (const [x, w, top] of blocks) {
    pic.each(x, top, w, 64 - top, (px, y) => (
      y === top && (px & 7) > 4 ? 0 : (px & 7) === 2 && (y & 3) === 2 ? 2 : (px + y) & 1 ? 1 : 0));
  }
}

function roofs(pic) {
  skyline(pic, [[0, 48, 56], [96, 16, 52], [160, 8, 56], [208, 24, 56], [248, 8, 52], [288, 8, 56],
    [344, 8, 56], [400, 40, 56], [472, 8, 52], [560, 128, 56]]);
  lanternString(pic);
  teaHouse(pic, 112, ["who", "round", "who"]);
  flat(pic, 168, 40, 52, "lcd");
  washing(pic, 168, 42, 38);
  tank(pic, 212, 44);
  flat(pic, 208, 24, 59, "");
  tallSign(pic, 232, HANZI.tea);
  flat(pic, 256, 32, 48, "ld");
  pic.stamp(264, 41, ROOF_CAT);
  flat(pic, 296, 56, 54, "dl");
  plateSign(pic, 324, 52);
  tallSign(pic, 352, HANZI.night);
  flat(pic, 368, 32, 54, "cl");
  chimney(pic, 376);
  flat(pic, 400, 40, 58, "");
  for (const x of [408, 424]) chimney(pic, x);
  teaHouse(pic, 440, ["who", "who"]);
  flat(pic, 528, 32, 50, "dl");

  marketSign(pic, 48);

  area(pic, 480, 48, 48, 16, RED);
  pic.rect(480, 48, 48, 16, 2);
  pic.rect(480, 48, 48, 1, 3);
  pic.rect(480, 63, 48, 1, 3);
  pic.stamp(480, 48, PEPPER);
  pic.stamp(512, 48, PEPPER);
  neonMask(pic, 497, 50, SIGN_HANZI.skewer, 3, 0);
}

const EDGES = {
  [NIGHT]: ["11111111", "00000000", "10101010", "01010101", "00000000", "00000000", "00000000", "00000000"],
  [RED]: ["33333333", "22222222", "21102110", "21102110", "22102210", "33203320", "00000000", "00000000"],
  [WOOD]: ["22222222", "03333330", "01000010", "00100100", "00011000", "00100100", "02222220", "00000000"],
  [COOL]: ["33333333", "22222222", "00200020", "00200020", "00200020", "00200020", "22222222", "00000000"],
};
const POTTED = ["32022023", "02222220", "22022022", "00222200", "03333330", "02333320", "20333302", "00000000"];

function eaves(pic) {
  for (let col = 0; col < pic.w >> 3; col++) {
    const pal = pic.pal[EAVES >> 4][col >> 1];
    pic.stamp(col * 8, EAVES, pal === COOL && col % 5 === 2 ? POTTED : EDGES[pal]);
  }
}

// A strip's pattern repeats after its weight in pixels, so a full travel brings it back to rest.

const STRIPS = [
  { line: 120, end: 144, weight: 96, lit: [80, 96], courses: [[128, 135, [16, 64]], [135, 143, [32, 80]]] },
  { line: 144, end: 160, weight: 112, lit: [64, 80], courses: [[144, 160, [0, 48]]] },
  { line: 160, end: 176, weight: 128, lit: [32, 80], courses: [[160, 176, [16, 96]]] },
  { line: 176, end: 208, weight: 160, lit: [0, 48], courses: [[176, 192, [64, 144]], [192, 208, [16, 112]]] },
  { line: 208, end: 240, weight: 192, lit: [], courses: [[208, 224, [64, 144]], [224, 240, [80, 176]]] },
];

function slab(piece, y0, y1, x0, x1, lit, wet) {
  piece.rect(x0, y0, x1 - x0, y1 - y0, 1);
  piece.rect(x0, y0, 1, y1 - y0, 0);
  piece.rect(x0, y1 - 1, x1 - x0, 1, 0);
  const run = ((x1 - x0) * 0.6) & ~15;
  for (let i = 2; i < run; i++) if (i < run - 5 || i & 1) piece.set(x0 + i, y0, 2);
  piece.each(x0 + 1, y1 - 3, x1 - x0 - 1, 2, (x, y) => ((x + y) & 1 ? 0 : null));
  piece.each(x0 + 2, y0 + 1, x1 - x0 - 3, y1 - y0 - 4, (x, y) => {
    const [u, v] = [x & 15, y & 7];
    if (wet(x)) return (v === 3 && u > 1 && u < 10) || (v === 6 && u > 12) ? 2 : null;
    if ((v === 2 && u > 2 && u < 6) || (v === 5 && u > 10 && u < 13)) return 0;
    return lit && ((v === 4 && u > 5 && u < 8) || (v === 1 && u === 13)) ? 2 : null;
  });
}

function paving(piece, s) {
  s.courses.forEach(([y0, y1, joints], n) => {
    const at = joints.map((x) => x % s.weight).sort((a, b) => a - b);
    at.forEach((x, i) => {
      const next = at[i + 1] ?? at[0] + s.weight;
      const [top, foot, lit] = [Math.max(y0 - s.line, s.lead ?? 0), y1 - s.line, y0 < 176];
      const wet = (px) => y0 > 143 && y0 < 208 && (i + n) % 2 === 1 && (px < s.lit[0] || px >= s.lit[1]);
      slab(piece, top, foot, x, Math.min(next, s.weight), lit, wet);
      if (next > s.weight) {
        slab(piece, top, foot, 0, next - s.weight, lit, wet);
        piece.rect(0, top, 1, foot - top - 1, 1);
        piece.set(0, foot - 2, 0);
      }
    });
  });
}

function glow(piece, s, f = 0) {
  const [from, to] = s.lit;
  if (from === undefined) return;
  const mid = (from + to) / 2;
  for (let y = Math.max(0, 128 - s.line); y < piece.h - 1; y++) {
    const line = s.line + y;
    if (line % 3 === 2) continue;
    const base = 4 + (line - 128) * 0.21;
    const half = Math.min((to - from) / 2 - 1, base * (0.62 + 0.38 * Math.sin(line * 1.9)));
    const sway = Math.round(Math.sin(line * 0.8 + (f * Math.PI) / 2) * 1.5);
    for (let x = Math.round(mid + sway - half); x < mid + sway + half; x++) {
      if (x < from || x >= to || !piece.get(x, y)) continue;
      const near = Math.abs(x + 0.5 - mid - sway) / half;
      piece.set(x, y, near < 0.45 && line % 6 < 2 ? 3 : 2);
    }
  }
}

function floorStrip(s, f = 0) {
  const piece = new Pic(s.weight, s.end - s.line);
  piece.pal = Array.from({ length: Math.ceil((s.end - s.line + 8) / 16) }, () => new Uint8Array(s.weight >> 4).fill(COOL));
  paving(piece, s);
  glow(piece, s, f);
  return piece;
}

function puddle(piece, cx, cy, f = 0) {
  const dx = swing(f) * 2;
  const pools = [[0, 0, 19, 4.5], [13, 3, 13, 3.5], [-11, 2, 10, 3]];
  const inside = (x, y, grow) => pools.some(([dx, dy, rx, ry]) => (
    ((x + 0.5 - cx - dx) / (rx + grow)) ** 2 + ((y + 0.5 - cy - dy) / (ry + grow)) ** 2 <= 1));
  piece.each(cx - 26, cy - 8, 56, 18, (x, y) => {
    if (!inside(x, y, 0)) return inside(x, y, 1) ? 0 : null;
    if (!inside(x, y - 1, 0)) return 3;
    if (y === cy + 1 && x > cx - 8 + dx && x < cx + 2 + dx) return 3;
    if (y === cy + 3 && x > cx + 6 - dx && x < cx + 18 - dx) return 1;
    if (inside(x, y, -2) && y & 1) return 1;
    return y === cy - 1 && x > cx + 3 + dx && x < cx + 12 + dx ? 1 : 2;
  });
}

function onlooker(piece, x, y) {
  const oval = (u, v, cx, cy, rx, ry) => ((u + 0.5 - cx) / rx) ** 2 + ((v + 0.5 - cy) / ry) ** 2 <= 1;
  const head = (u, v, by = 0) => oval(u, v, 16, 11.5, 10.5 + by, 8 + by);
  const puff = (u, v, by = 0) => oval(u, v, 5.5, 5, 4.6 + by, 4.2 + by) || oval(u, v, 26.5, 5, 4.6 + by, 4.2 + by);
  const coat = (u, v) => oval(u, v, 16, 28.5, 15.5, 11.5);
  piece.each(x, y, 32, 31, (px, py) => {
    const [u, v] = [px - x, py - y];
    if (head(u, v)) {
      if (!head(u, v - 1) || !head(u, v - 2) || (v < 12 && (!head(u - 1, v) || !head(u + 1, v)))) return 2;
      if (Math.abs(u - 15.5) < 1 && v < 15) return 1;
      return v > 7 && v < 20 && (Math.abs(u - 15.5) + v * 2) % 7 < 1 ? 1 : 0;
    }
    if (puff(u, v)) return !puff(u, v - 1) ? 2 : v > 7 ? 3 : (u + v) % 4 === 0 ? 1 : 0;
    if (coat(u, v) && !head(u, v, 1)) return !coat(u, v - 1) ? 3 : (u & 7) === 0 ? 1 : 2;
    return head(u, v, 1) || puff(u, v, 1) || coat(u, v + 1) ? 0 : null;
  });
}

function foreground(piece, f = 0) {
  piece.stamp(5, 2, ["....0000....", "..00333300..", ".0333223330.", "033322333330", "033333333330", "023333333320"]);
  piece.stamp(16, 3, ["...0000...", ".00333300.", "0333223330", "0332333330", "0233333320"]);
  for (const y of [8, 16, 24]) piece.stamp(0, y, BASKET);
  onlooker(piece, 96, 1 + (f >> 1));
}

function paintFloor(pic) {
  for (const s of STRIPS) {
    const piece = floorStrip(s);
    if (s.line === 120) {
      piece.each(0, 0, s.weight, 8, (x, y) => {
        if (y === 7 || x % 32 === 0) return 0;
        if (y === 0) return x % 32 < 28 ? 3 : 2;
        return y < 4 ? 2 : y === 4 ? 0 : 1;
      });
    }
    if (s.line === 176) puddle(piece, 92, 16);
    if (s.line === 208) foreground(piece);
    piece.rect(0, piece.h - 1, s.weight, 1, 0);
    for (let y = 0; y < piece.h; y++) for (let x = 0; x < 512; x++) pic.set(x, s.line + y, piece.get(x % s.weight, y));
    for (let y = (s.line + 8) & ~15; y < s.end; y += 16) {
      for (let x = 0; x < 512; x += 16) {
        const at = x % s.weight;
        const lit = s.lit.length && at >= s.lit[0] && at < s.lit[1];
        const near = s.line === 208 && (at < 48 || (at >= 96 && at < 128));
        area(pic, x, y, 16, 16, lit || near ? WOOD : COOL);
      }
    }
  }
}

function wall(pic) {
  area(pic, 0, FOOT, WIDE, 16, WOOD);
  for (const [x, w] of [[0, 32], [272, 32], [448, 32], [624, 64]]) inside(pic, x, w);
  person(pic, 0, "bob", "folded");
  canopy(pic, 0, 32, "silk");
  person(pic, 16, "elder", "jacket", { pal: COOL });
  lanternPole(pic, 32, { low: POSTER });
  baoStall(pic, 48);
  alley(pic, 144);
  noodleStall(pic, 176);
  lanternPole(pic, 256);
  canopy(pic, 272, 32, "silk");
  person(pic, 272, "bob", "jacket", { pal: COOL, cheer: true });
  person(pic, 288, "back", "back", { pal: RED });
  plateShop(pic, 304);
  stairs(pic, 384);
  lanternPole(pic, 432, { kind: "straw", low: PEPPER });
  canopy(pic, 448, 32, "straw");
  person(pic, 448, "cap", "apron", { pal: COOL });
  person(pic, 464, "bob", "folded");
  grill(pic, 480);
  lanternPole(pic, 608, { kind: "cloth", low: POSTER });
  canopy(pic, 624, 64, "cloth");
  person(pic, 624, "elder", "apron", { pal: RED });
  person(pic, 640, "back", "back", { pal: COOL });
  person(pic, 656, "cap", "folded", { pal: RED });
  person(pic, 672, "bob", "jacket", { pal: COOL });
  beam(pic, 0, WIDE);
}

export {
  BASKET, CAT, POSTER, ROOF_CAT, STRIPS, alley, area, baoStall, beam, canopy, chimney, eaves, flat, floorStrip,
  foreground, inside, lanternPole, lanternString, marketSign, noodleStall, person, plateShop, plateSign, puddle,
  skyline, stairs, swing, tallSign, tank, teaHouse, washing,
};

const STEAMER_PROP = art(`
  ......0000......
  ....00333300....
  ..003322223300..
  .03322222222330.
  0222222222222220
  0000000000000000
  0333333333333330
  0232232232232220
  0222222222222110
  0000000000000000
  0333333333333330
  0232232232232220
  0222222222222110
  0111111111111110
  0000000000000000
  .00000000000000.`);

const quarters = (picture) => {
  const rows = picture.map((r) => [...r].map((ch) => Number(ch) || 0));
  return [[0, 0], [8, 0], [0, 8], [8, 8]].map(([x, y]) => cut(rows, x, y));
};

export const STREET_PALS = [
  [0x0f, 0x0c, 0x28, 0x30],
  [0x0f, 0x06, 0x16, 0x27],
  [0x0f, 0x0c, 0x17, 0x37],
  [0x0f, 0x0c, 0x1c, 0x31],
];

export const street = {
  name: "street",
  bands: [
    { line: TOP, weight: 64, bank: "roofs", name: "roofs and signs" },
    { line: WALL, weight: 95, bank: "stalls", name: "the wall, upper half" },
    { line: LOW, weight: 95, bank: "counters", name: "the wall, lower half" },
    ...STRIPS.map((s, i) => ({ line: s.line, weight: s.weight, period: s.weight, bank: "floor", name: `floor strip ${i + 1}` })),
  ],
  wall: ["stalls", "counters"],
  fixed: { floor: [CRATE, STEAMER_PROP].flatMap(quarters) },
  pals: STREET_PALS,
  paint(pic) {
    roofs(pic);
    wall(pic);
    eaves(pic);
    pic.rect(0, EAVES + 7, WIDE, 1, 0);
    pic.rect(0, FLOOR - 1, WIDE, 1, 0);
    paintFloor(pic);
  },
};

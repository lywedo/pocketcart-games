// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Pictures for the temple bridge: roofs with upturned eaves, the fair, the dragon, boats, lotus lamps, posts.

import { art } from "./bg-lib.mjs";

export const HANZI = {
  temple: art(`
    .....##.....
    ..##########
    ..#....#....
    ..#....#....
    ..#.#######.
    ..#.#..#..#.
    ..#.#######.
    ..#.#..#..#.
    ..#.#..#..#.
    .#..#######.
    #...........`),
  fair: art(`
    .....##.....
    ....#..#....
    ...#....#...
    .##......##.
    #..######..#
    ............
    .##########.
    ....##......
    ...##...#...
    ..########..
    ..........#.`),
  luck: art(`
    .#..#######.
    ..#.........
    ####.#####..
    ...#.#...#..
    ..#..#####..
    .##.........
    #.#.#######.
    ..#.#..#..#.
    ..#.#######.
    ..#.#..#..#.
    ..#.#######.`),
  tea: art(`
    ...#....#...
    .##########.
    ...#....#...
    .....##.....
    ...##..##...
    .##......##.
    #...####...#
    .....##.....
    .##########.
    ...#.##.#...
    .##..##..##.`),};

export function hanzi(pic, x, y, name, v) {
  HANZI[name].forEach((row, j) => [...row].forEach((ch, i) => ch === "#" && pic.set(x + i, y + j, v)));
}

// A tiled roof: a level ridge, sides that sag, corners that turn up.
export function roof(pic, cx, top, half, h, lift, { rib = 2, body = 0, edge = 3, ridge = 0.35 } = {}) {
  for (let dx = -half; dx <= half; dx++) {
    const t = Math.abs(dx) / half;
    const s = Math.max(0, (t - ridge) / (1 - ridge));
    const yb = top + h - Math.round(lift * t ** 4);
    const yt = Math.min(yb, top + Math.round((h - lift) * s ** 0.7));
    for (let y = yt; y <= yb; y++) {
      pic.set(cx + dx, y, y === yb || y === yt ? edge : (dx & 1) && y > yt + 1 ? rib : body);
    }
    if (yb + 1 < top + h + 2) pic.set(cx + dx, yb + 1, 0);
  }
  pic.set(cx - half, top + h - lift - 1, edge);
  pic.set(cx + half, top + h - lift - 1, edge);
}

export const PEOPLE = [
  art(`
    ..2222..
    .222222.
    .233332.
    ..3333..
    ..0330..
    .122221.
    12222221
    12222221`),
  art(`
    .2....2.
    ..1111..
    .133331.
    ..3333..
    ..0330..
    .222222.
    21222212
    21222212`),
  art(`
    ...22...
    ..2222..
    22222222
    ..3333..
    ..3333..
    .111111.
    11133111
    11111111`),
  art(`
    ........
    ..1111..
    .113333.
    ..3333..
    ..0330..
    .222222.
    22233222
    22233222`),
];

export function person(pic, x, y, kind, end = 96, map = {}) {
  PEOPLE[kind & 3].forEach((row, j) => {
    if (y + j < end) pic.stamp(x, y + j, [row], map);
  });
}

export function smallLantern(pic, x, y, lean = 0) {
  pic.rect(x + 2, y, 2, 1, 3);
  [".2222.", "223322", "223322", ".2222."].forEach((row, j) => pic.stamp(x + (j > 1 ? lean : 0), y + 1 + j, [row]));
  pic.set(x + 2 + lean, y + 5, 3);
  pic.set(x + 3 + lean, y + 5, 3);
  pic.set(x + 2 + lean, y + 6, 2);
}

export const DRAGON_HEAD = art(`
  .....3....3...........
  .....33...33..........
  ......33...33....33...
  .2.22.33333333..3333..
  222222322223333333303.
  .22222333302333333333.
  2222223330033333333333
  .222222333333322222223
  2222222233333220000000
  .222222333332030303030
  2222222333332000000000
  .222222233333203030300
  2222222333333322222220
  .2.22.2333333333333333
  ..2...2.3.33333333333.
  .......3..3.3.3.......`);

export const DANCER = art(`
  3.1111.3
  2.3333.2
  2.3333.2
  .222222.
  ..2222..
  ..2..2..`);

export function outlined(pic, x, y, rows) {
  const dark = rows.map((r) => r.replace(/[123]/g, "0"));
  for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pic.stamp(x + i, y + j, dark);
  pic.stamp(x, y, rows);
}

export function dragon(pic, x0, x1, base, f) {
  for (let x = x0; x < x1; x++) {
    const k = x + 32 - f * 8;
    const y = base + Math.round(3.4 * Math.sin((k / 32) * Math.PI * 2));
    const thin = Math.min(4, 2 + ((x - x0) >> 3));
    for (let d = -thin - 2; d <= thin; d++) pic.set(x, y + d, 0);
    if ((k & 3) < 2) pic.set(x, y - thin - 1, 2);
    for (let d = -thin; d < thin; d++) {
      const scale = ((k + d * 2) & 3) === 0;
      pic.set(x, y + d, d === -thin || d >= thin - 1 ? 3 : scale ? 3 : 2);
    }
    if ((x & 15) === 8) for (let q = y + thin; q < 94; q++) pic.rect(x, q, 1, 1, 3);
  }
  pic.stamp(x0 - 6, base - 5 + (f & 1), art(`
    3.3.....
    .33.3...
    22333...
    .2223333
    22333...
    .33.3...
    3.3.....`));
}

export const LOTUS = art(`
  .........33.........
  ........3333........
  ........3333........
  ...2....0330....2...
  ..222.2203302.2222..
  2.222222.33.222222.2
  22222222222222222222
  .222202222222202222.
  ..2222220220222222..
  ....111111111111....`);

export const FAR_POST = art(`
  .....333333.....
  ....33333333....
  ...3333333333...
  ...3333333333...
  ...3333333333...
  ....33333333....
  .....333333.....
  ....00000000....
  ...2222222222...
  ....11111111....
  ....21111112....
  ....21111112....
  ....21111112....
  ....21111112....
  ....21111112....
  ...2222222222...`);

export const GLOBE = art(`
  .....333333.....
  ....33333333....
  ...3333333333...
  ...3333333333...
  ...3333333333...
  ...3333333333...
  ....33333333....
  .....222222.....`);

export const BOATMAN = art(`
  ...3333...
  .33333333.
  ...3333...
  ..222222..
  .22222222.
  .22222222.
  ...2222...
  ...2..2...
  ...2..2...`);

export const PASSENGER = art(`
  .2222.
  223322
  .3333.
  222222
  222222
  222222`);

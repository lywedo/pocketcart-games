// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Bao's portrait for the title, 72x48: 0 black, 1 red, 2 warm shade, 3 skin and light.

import { Pic } from "./bg-lib.mjs";

const W = 72;
const H = 48;

function poly(pic, points, v) {
  const ys = points.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const cuts = [];
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length];
      if (ay <= y + 0.5 !== by <= y + 0.5) cuts.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      for (let x = Math.ceil(cuts[i] - 0.5); x < cuts[i + 1] - 0.5; x++) pic.set(x, y, v);
    }
  }
}

export function portrait(blink) {
  const p = new Pic(W, H);
  p.each(0, 0, W, H, (x, y) => {
    const a = Math.atan2(y - 28, x - 33);
    const far = Math.hypot(y - 28, x - 33);
    return Math.sin(a * 15) > 0.55 && far > 26 ? 2 : 1;
  });

  p.disc(15, 11, 11, 10.5, 0);
  p.disc(43, 9, 11, 10.5, 0);
  for (const [x, y] of [[11, 7], [39, 5]]) {
    p.line(x - 3, y + 3, x, y - 1, 1);
    p.line(x, y - 1, x + 4, y - 2, 1);
  }
  p.disc(29, 25, 22, 19, 0);

  poly(p, [[8, 48], [14, 42], [26, 39], [40, 39], [48, 42], [52, 48]], 0);
  poly(p, [[10, 48], [15, 43], [27, 40], [39, 40], [47, 43], [50, 48]], 1);
  poly(p, [[25, 40], [41, 40], [38, 46], [28, 46]], 2);

  p.disc(31, 28, 17, 14.5, 3);
  p.disc(13.5, 30, 4, 5, 3);
  p.disc(13.5, 30.5, 2, 3, 2);
  p.each(14, 30, 36, 14, (x, y) => (
    p.get(x, y) === 3 && ((x - 34) / 16) ** 2 + ((y - 25.5) / 14.5) ** 2 > 1 ? 2 : null));

  poly(p, [[10, 26], [11, 12], [28, 7], [46, 12], [50, 26], [46, 21], [42, 17], [39, 23], [33, 16], [28, 23], [22, 17],
    [18, 25], [15, 28]], 0);
  p.line(20, 11, 27, 9, 1);
  p.line(28, 9, 33, 9, 1);
  poly(p, [[8, 14], [20, 7], [22, 10], [10, 18]], 1);
  poly(p, [[36, 6], [49, 10], [48, 14], [35, 10]], 1);
  p.line(10, 14, 19, 9, 3);
  p.line(38, 8, 47, 11, 3);

  for (const [x, w] of [[21, 8], [36, 8]]) {
    if (blink) {
      p.rect(x, 29, w, 2, 0);
      continue;
    }
    p.rect(x + 1, 24, w - 2, 1, 0);
    p.rect(x, 25, w, 8, 0);
    p.rect(x + 1, 33, w - 2, 1, 0);
    p.rect(x + 1, 26, 2, 6, 3);
    p.rect(x + 5, 26, 2, 2, 3);
    p.rect(x + 3, 30, 1, 2, 1);
  }
  p.line(19, 21, 28, 24, 0);
  p.line(19, 20, 28, 23, 0);
  p.line(36, 24, 45, 20, 0);
  p.line(36, 23, 45, 19, 0);
  p.rect(31, 32, 2, 1, 2);
  p.rect(18, 35, 4, 2, 2);
  p.rect(42, 35, 4, 2, 2);
  poly(p, [[25, 36], [39, 34], [38, 39], [34, 41], [28, 40]], 0);
  p.rect(27, 37, 10, 1, 3);
  p.rect(29, 39, 6, 1, 1);

  const fist = [[52, 22], [56, 17], [68, 17], [72, 21], [72, 34], [68, 39], [56, 39], [51, 34]];
  poly(p, [[52, 48], [54, 36], [70, 36], [72, 48]], 0);
  poly(p, [[54, 48], [56, 38], [68, 38], [70, 48]], 3);
  for (const y of [40, 43, 46]) p.rect(55, y, 14, 1, 2);
  poly(p, fist.map(([x, y]) => [x + (x < 60 ? -1 : 1), y + (y < 28 ? -1 : 1)]), 0);
  poly(p, fist, 3);
  for (const x of [56, 61, 66]) p.rect(x, 18, 1, 10, 0);
  p.rect(52, 28, 20, 1, 0);
  poly(p, [[51, 29], [66, 29], [68, 32], [65, 35], [52, 34]], 3);
  p.line(52, 35, 65, 36, 0);
  p.line(66, 35, 68, 32, 0);
  p.rect(53, 25, 3, 2, 2);
  p.rect(58, 25, 3, 2, 2);
  p.rect(63, 25, 3, 2, 2);
  p.rect(68, 25, 3, 2, 2);
  p.rect(56, 37, 14, 1, 2);
  for (const [i, v] of [[1, 0], [0, 2]]) {
    p.rect(i, i, W - i * 2, 1, v);
    p.rect(i, H - 1 - i, W - i * 2, 1, v);
    p.rect(i, i, 1, H - i * 2, v);
    p.rect(W - 1 - i, i, 1, H - i * 2, v);
  }
  return p;
}

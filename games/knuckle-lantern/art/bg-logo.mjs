// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title's logo: nine block letters of 24x24 pixels, and 灯笼擂台 on a lacquered board.

import { HANZI } from "./letters.mjs";

// Outlines on a 21x18 grid; a second ring cuts a hole.
const SHAPES = {
  K: [[[0, 0], [8, 0], [8, 6], [13, 0], [21, 0], [14, 8], [21, 18], [13, 18], [8, 11], [8, 18], [0, 18]]],
  N: [[[0, 0], [8, 0], [13, 9], [13, 0], [21, 0], [21, 18], [13, 18], [8, 9], [8, 18], [0, 18]]],
  U: [[[0, 0], [8, 0], [8, 13], [13, 13], [13, 0], [21, 0], [21, 15], [18, 18], [3, 18], [0, 15]]],
  C: [[[3, 0], [18, 0], [21, 3], [21, 7], [13, 7], [13, 5], [8, 5], [8, 13], [13, 13], [13, 11], [21, 11], [21, 15],
    [18, 18], [3, 18], [0, 15], [0, 3]]],
  L: [[[0, 0], [8, 0], [8, 13], [20, 13], [20, 18], [0, 18]]],
  E: [[[0, 0], [20, 0], [20, 5], [8, 5], [8, 7], [17, 7], [17, 11], [8, 11], [8, 13], [20, 13], [20, 18], [0, 18]]],
  A: [[[5, 0], [16, 0], [21, 18], [13, 18], [12, 14], [9, 14], [8, 18], [0, 18]],
    [[9, 10], [12, 10], [11, 5], [10, 5]]],
  T: [[[0, 0], [21, 0], [21, 5], [15, 5], [15, 18], [6, 18], [6, 5], [0, 5]]],
  R: [[[0, 0], [17, 0], [21, 3], [21, 9], [18, 11], [21, 18], [13, 18], [10, 12], [8, 12], [8, 18], [0, 18]],
    [[8, 5], [13, 5], [13, 8], [8, 8]]],
};

function filled(rings) {
  const rows = Array.from({ length: 18 }, () => new Uint8Array(21));
  for (let y = 0; y < 18; y++) {
    for (let x = 0; x < 21; x++) {
      let inside = false;
      for (const ring of rings) {
        ring.forEach(([ax, ay], i) => {
          const [bx, by] = ring[(i + 1) % ring.length];
          const [px, py] = [x + 0.5, y + 0.5];
          if (ay <= py !== by <= py && px < ax + ((py - ay) / (by - ay)) * (bx - ax)) inside = !inside;
        });
      }
      rows[y][x] = inside ? 1 : 0;
    }
  }
  return rows;
}
const MASKS = Object.fromEntries(Object.entries(SHAPES).map(([ch, rings]) => [ch, filled(rings)]));

// Cream at the top to orange at the foot, a red block behind, and a glint that crosses in the last steps.
export function logoLetter(pic, x0, y0, ch, step, steps) {
  const m = MASKS[ch];
  const on = (x, y) => m[y]?.[x] === 1;
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      let v = 0;
      for (let k = 1; k <= 3 && !v; k++) if (on(x - k, y - 1 - k) || on(x - k + 1, y - 1 - k)) v = 1;
      if (on(x, y - 1)) {
        const rim = !on(x - 1, y - 1) || !on(x, y - 2);
        const foot = y - 1 > 10 || (y - 1 > 7 && (x + y) & 1);
        v = rim ? 3 : foot ? 2 : 3;
        const edge = !on(x + 1, y - 1) || !on(x, y);
        if (edge) v = 2;
        const at = x + (y - 1) * 0.6;
        const sweep = (step - (steps - 5)) * 9 - 4;
        if (step >= steps - 5 && at >= sweep && at < sweep + 5) v = 3;
      } else if (v && (on(x + 1, y - 1) || on(x, y))) v = 0;
      pic.set(x0 + x, y0 + y, v);
    }
  }
}

export function logoBoard(pic, x0, y0) {
  pic.rect(x0, y0, 40, 48, 1);
  for (const [i, v] of [[0, 0], [1, 2], [2, 3], [3, 0]]) {
    pic.rect(x0 + i, y0 + i, 40 - i * 2, 1, v);
    pic.rect(x0 + i, y0 + 47 - i, 40 - i * 2, 1, v === 3 ? 2 : v);
    pic.rect(x0 + i, y0 + i, 1, 48 - i * 2, v);
    pic.rect(x0 + 39 - i, y0 + i, 1, 48 - i * 2, v === 3 ? 2 : v);
  }
  for (const [x, y] of [[0, 0], [38, 0], [0, 46], [38, 46]]) pic.rect(x0 + x, y0 + y, 2, 2, 0);
  HANZI.forEach((rows, n) => {
    const [x, y] = [x0 + 5 + (n & 1) * 16, y0 + 7 + (n >> 1) * 18];
    for (const [d, v] of [[1, 0], [0, 3]]) {
      rows.forEach((row, j) => [...row].forEach((c, i) => c === "#" && pic.set(x + i + d, y + j + d, v)));
    }
  });
}

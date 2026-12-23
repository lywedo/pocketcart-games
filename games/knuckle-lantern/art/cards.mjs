// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The story cards' pictures. art/README.md gives the shape of an entry and the names.

import { Pic } from "./bg-lib.mjs";
import { MOON, SIGN_HANZI, lantern } from "./bg-shapes.mjs";
import {
  EATERS, HANZI, Pen, baoReady, baoSmall, bun, chili, grain, mochi, noodle, oldLantern, plate, runner, wok, wokArms,
  wokSeat,
} from "./card-shapes.mjs";

const TEXT = { col: 2, row: 19 };
const GLOW = (dim, mid, hot) => [
  [dim, mid, hot], [dim, mid, hot], [dim, mid, 0x38], [dim, mid, 0x38], [dim, mid === 0x27 ? 0x28 : mid, 0x38],
  [dim, mid, 0x38],
];

function railing(pic, x0, x1, y) {
  for (let x = x0; x < x1; x++) {
    pic.set(x, y + 1, 2);
    pic.set(x, y + 3, (x & 7) < 6 ? 2 : 0);
    pic.set(x, y + 4, (x & 7) < 6 ? 1 : 0);
  }
}
const rail = (pic) => railing(pic, 0, 256, 144);

// The portrait's panel: columns 1 to 14, rows 1 to 17.
function panel(pic) {
  pic.palette(0, 0, 15, 17, 1);
  pic.each(8, 8, 112, 136, (x, y) => (grain(x, y, [3, 5, 7, 9, 11, 13, 14, 16][Math.min(7, (y >> 3) - 1)]) ? 1 : 0));
  return new Pen(pic, 8, 8, [8, 8, 120, 144]);
}

// A bank holds only what its card draws. So that a stage card and its beaten card share one, both draw the cells of
// both faces at `at`, in a palette that is all black, on an earlier row of the strip; its last row must not differ.
function rival(pic, face, beaten, { cols, rows, at, pal }) {
  const [calm, sore] = [false, true].map((b) => {
    const one = new Pic(256, 240);
    face(panel(one), b);
    return one;
  });
  face(panel(pic), beaten);
  const wide = 32 - at[0];
  let n = 0;
  for (const row of rows) {
    for (const col of cols) {
      for (const from of [calm, sore]) {
        const [c, r] = [at[0] + (n % wide), at[1] + Math.floor(n / wide)];
        pic.each(c * 8, r * 8, 8, 8, (x, y, i, j) => from.get(col * 8 + i, row * 8 + j));
        n++;
      }
    }
  }
  pic.palette(at[0], at[1], 31, at[1] + 1, pal);
}
const BLACK = [0x0f, 0x0f, 0x0f, 0x0f];

// ---- Bao's stall: intro-1 and end-2 use the same two strips, so whatever one shows the other must show too.

function spark(p, cx, cy) {
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    for (let q = 4; q <= 14; q += q < 8 ? 2 : 1) {
      const v = q > 12 ? 3 : q > 7 ? 2 : 1;
      if (q === 11) continue;
      p.set(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), v);
    }
  }
}

function festivalSky(pic) {
  pic.palette(0, 0, 31, 7, 3);
  pic.palette(10, 0, 21, 7, 1);
  const p = new Pen(pic);
  for (let y = 0; y < 72; y++) {
    for (let x = 80; x < 176; x++) {
      const far = Math.hypot((x - 127.5) / 1.12, y - 36);
      if (far < 44 && grain(x, y, far < 36 ? 6 : 2)) pic.set(x, y, 1);
    }
  }
  p.rect(127, 0, 2, 10, 2);
  oldLantern(p, 128, 36);
  for (const x0 of [0, 32, 192, 224]) {
    for (let x = 0; x < 32; x++) p.set(x0 + x, 1 + Math.round(5 * Math.sin((x / 32) * Math.PI)), 1);
    for (const [x, y] of [[4, 4], [20, 6]]) {
      p.rect(x0 + x + 1, y, 6, 1, 1);
      p.rect(x0 + x, y + 1, 8, 6, 2);
      p.rect(x0 + x + 2, y + 1, 3, 6, 3);
      p.rect(x0 + x + 1, y + 7, 6, 1, 1);
      p.rect(x0 + x + 3, y + 8, 2, 2, 2);
    }
  }
  spark(p, 20, 49);
  spark(p, 220, 47);
  spark(p, 60, 47);
}

function steamer(p, x, y, w = 32) {
  p.rect(x, y, w, 8, 0);
  p.rect(x, y, w, 7, 2);
  p.rect(x, y, w, 1, 3);
  p.rect(x, y + 5, w, 1, 1);
  for (let i = 3; i < w; i += 8) p.rect(x + i, y + 2, 1, 3, 1);
  p.rect(x, y, 1, 8, 0);
  p.rect(x + w - 1, y, 1, 8, 0);
}

function awning(p, x0, x1, y, h) {
  for (let x = x0; x < x1; x++) {
    const dark = (x >> 3) & 1;
    const dip = [0, 2, 3, 4, 4, 3, 2, 0][x & 7];
    p.rect(x, y, 1, 2, 2);
    p.rect(x, y + 2, 1, h + dip, dark ? 1 : 3);
  }
}

function stall(pic) {
  pic.palette(0, 8, 31, 17, 2);
  pic.palette(0, 8, 3, 13, 0);
  pic.palette(28, 8, 31, 13, 0);
  const p = new Pen(pic);
  for (const x0 of [0, 224]) {
    for (let j = 0; j < 8; j++) p.rect(x0 + (x0 ? 0 : 0), 72 + j, 32, 1, j < 2 ? 2 : 1);
    for (let x = 0; x < 32; x += 16) {
      p.rect(x0 + x + 3, 86, 10, 12, 2);
      p.rect(x0 + x + 5, 88, 6, 8, 3);
      p.rect(x0 + x + 7, 86, 2, 12, 1);
    }
    railing(pic, x0, x0 + 32, 104);
  }
  pic.each(40, 80, 176, 24, (x, y) => (grain(x, y, 4) ? 1 : 0));
  awning(p, 32, 224, 64, 14);
  for (const x of [32, 216]) {
    p.rect(x + 2, 86, 4, 26, 2);
    p.rect(x + 2, 86, 1, 26, 3);
  }
  p.shape([[116, 66, 1], [140, 66, 1], [140, 83, 1], [116, 83, 1]], 1, 2);
  p.rect(116, 66, 24, 17, 2);
  p.rect(117, 67, 22, 15, 1);
  SIGN_HANZI.bun.forEach((row, j) => [...row].forEach((ch, i) => ch === "#" && p.set(122 + i, 69 + j, 3)));

  baoSmall(new Pen(pic, 112, 80, [96, 80, 160, 104]));
  for (const x0 of [48, 80, 144, 176]) {
    const tall = x0 === 48 || x0 === 176;
    for (let t = 0; t < (tall ? 2 : 1); t++) steamer(p, x0, 96 - t * 8);
    if (tall) for (const x of [x0 + 4, x0 + 20]) p.ink([[x, 87], [x + 3, 84], [x, 82], [x + 3, 79]], 2, 3);
    else for (const x of [x0 + 2, x0 + 17]) bun(p, x, 88, 12);
  }
  p.rect(32, 104, 192, 2, 3);
  p.rect(32, 106, 192, 5, 2);
  p.rect(32, 110, 192, 1, 1);
  for (let x = 32; x < 224; x += 16) p.rect(x + 7, 107, 2, 2, 1);
}

const PINK_NIGHT = [0x0f, 0x04, 0x25, 0x3c];
const intro1 = {
  name: "intro-1",
  strips: [{ line: 0 }, { line: 64 }],
  pals: [[0x0f, 0x06, 0x27, 0x30], [0x0f, 0x06, 0x27, 0x38], [0x0f, 0x16, 0x27, 0x37], PINK_NIGHT],
  cycle: { pal: 1, rate: 10, colours: GLOW(0x06, 0x27, 0x37) },
  text: TEXT,
  paint(pic) {
    festivalSky(pic);
    stall(pic);
    for (const [y, from] of [[112, 72], [120, 72], [128, 80], [136, 104]]) {
      pic.each(48, y, 160, 8, (px, py, i, j) => pic.get(80 + (i & 15), from + j));
    }
    const p = new Pen(pic);
    for (let y = 112; y < 144; y += 8) for (const x of [0, 224]) if (y > 119 || x) steamer(p, x, y);
    rail(pic);
  },
};

const end2 = {
  ...intro1,
  name: "end-2",
  strips: [{ line: 0 }, { line: 64 }, { line: 112 }],
  pals: [[0x0f, 0x06, 0x27, 0x30], [0x0f, 0x16, 0x27, 0x37], [0x0f, 0x16, 0x37, 0x30],[0x0f, 0x15, 0x35, 0x30]],
  cycle: { pal: 1, rate: 14, colours: GLOW(0x16, 0x27, 0x37) },
  big: [{ col: 1, row: 2, text: "THE END" }],
  paint(pic) {
    festivalSky(pic);
    pic.palette(0, 2, 9, 3, 0);
    stall(pic);
    pic.palette(4, 8, 27, 13, 1);
    pic.each(0, 112, 256, 32, (px, y) => (grain(px, y, y < 128 ? 4 : 8) ? 1 : 0));
    let x = 0;
    for (const [name, wide, pal, inset] of [["skewer", 32, 2, 0], ["chili", 32, 2, 0], ["mochi", 48, 3, 0],
      ["wok", 64, 3, 0], ["noodle", 48, 2, 8], ["tofu", 32, 3, 0]]) {
      EATERS[name](new Pen(pic, x + inset, 112, [x, 112, x + wide, 144]));
      pic.palette(x >> 3, 14, ((x + wide) >> 3) - 1, 17, pal);
      x += wide;
    }
    rail(pic);
  },
};

// ---- Wok under his sign: intro-2 and stage-4 share this strip, 16 columns by 12 rows.

const wokBack = (pic, x, wide) => pic.each(x, 32, wide, 64, (px, y) => (
  grain(px, y, [4, 6, 8, 10, 12, 14, 16, 16][(y - 32) >> 3]) ? 1 : 0));

function wokBlock(pic, col) {
  const x = col * 8;
  pic.palette(col, 0, col + 15, 11, 1);
  pic.palette(col, 0, col + 3, 3, 0);
  pic.palette(col + 12, 0, col + 15, 3, 0);
  wokBack(pic, x, 128);
  [["gold", 0], ["wok", 96]].forEach(([name, dx]) => {
    const p = new Pen(pic, x + dx, 0);
    p.rect(0, 1, 32, 31, 1);
    p.rect(0, 2, 32, 29, 3);
    p.rect(1, 3, 30, 27, 2);
    HANZI[name].forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === "3") p.rect(i * 2 + (name === "gold" ? 1 : 0), 4 + j * 2, 2, 2, 0);
    }));
  });
  wok(new Pen(pic, x + 16, 2, [x, 0, x + 128, 96]));
}

const WOK_PAL = [0x0f, 0x16, 0x36, 0x30];
const intro2 = {
  name: "intro-2",
  strips: [{ line: 0, near: 3 }, { line: 96 }],
  pals: [[0x0f, 0x07, 0x28, 0x30], WOK_PAL, [0x0f, 0x1a, 0x36, 0x14], [0x0f, 0x16, 0x27, 0x38]],
  cycle: { pal: 3, rate: 10, colours: GLOW(0x16, 0x27, 0x38) },
  text: TEXT,
  big: [{ col: 1, row: 1, text: "GOLDEN" }, { col: 26, row: 1, text: "WOK" }],
  paint(pic) {
    pic.palette(0, 4, 31, 13, 1);
    wokBack(pic, 0, 256);
    wokBlock(pic, 8);
    const p = new Pen(pic, 0, 0, [0, 96, 256, 144]);
    p.rect(0, 96, 256, 16, 1);
    p.shape([[34, 114, 1], [48, 100], [86, 92], [128, 90], [170, 92], [208, 100], [222, 114, 1]], 3, 3);
    p.fill([[108, 88, 1], [148, 88, 1], [128, 110, 1]], 1);
    p.ink([[106, 92], [128, 112, 1], [150, 92]], 3);
    for (const x of [94, 158]) p.oval(x, 104, 3, 3, 1);
    pic.palette(0, 14, 31, 17, 0);
    pic.palette(12, 14, 15, 17, 2);
    pic.palette(16, 14, 19, 17, 3);
    pic.palette(20, 14, 23, 17, 2);
    p.rect(0, 112, 256, 32, 0);
    for (let x = 0; x < 256; x += 32) {
      if (x >= 96 && x < 192) continue;
      awning(p, x, x + 32, 112, 6);
      p.rect(x + 1, 126, 30, 18, 1);
      if ((x >> 5) & 1) {
        SIGN_HANZI.noodle.forEach((row, j) => [...row].forEach((ch, i) => ch === "#" && p.set(x + 9 + i, 129 + j, 2)));
      } else {
        p.rect(x + 4, 129, 10, 9, 2);
        p.rect(x + 8, 129, 1, 9, 1);
        p.rect(x + 4, 133, 10, 1, 1);
        p.rect(x + 18, 128, 10, 16, 0);
        p.rect(x + 19, 129, 8, 2, 2);
      }
    }
    for (let x = 100; x < 186; x++) p.rect(x, 117, 1, 2, x < 128 || x > 159 ? 2 : 3);
    p.rect(143, 119, 2, 4, 2);
    oldLantern(p, 144, 132, 0.36);
    const street = [0, 112, 256, 144];
    runner(new Pen(pic, 98, 118, street, 0.66), "tofu", false);
    runner(new Pen(pic, 165, 118, street, 0.66), "skewer", true);
    rail(pic);
  },
};

// The stall with its lights out: posts, shelves and cold steamers at both sides.
function darkStall(p) {
  for (const x0 of [0, 208]) {
    p.rect(x0, 16, 48, 128, (x, y) => (grain(x, y, 3) ? 1 : 0));
    for (const y of [64, 104]) {
      p.rect(x0, y, 48, 3, 2);
      p.rect(x0, y + 3, 48, 3, 1);
      p.rect(x0, y + 6, 48, 2, 0);
      for (let t = 1; t < 4; t++) {
        if (y === 64 && t === 3) continue;
        const top = y - t * 8;
        p.rect(x0 + 8, top, 32, 8, 0);
        p.rect(x0 + 9, top, 30, 7, 1);
        p.rect(x0 + 9, top, 30, 1, 2);
        for (let x = 12; x < 38; x += 8) p.rect(x0 + x, top + 3, 1, 3, 0);
      }
    }
    for (let y = 112; y < 144; y += 16) {
      p.rect(x0, y, 48, 15, 1);
      p.rect(x0, y + 15, 48, 1, 0);
      p.rect(x0, y, 48, 1, 2);
      for (let x = 7; x < 48; x += 16) p.rect(x0 + x, y + 1, 1, 14, 0);
    }
  }
}

const intro3 = {
  name: "intro-3",
  strips: [{ line: 0 }, { line: 88 }],
  pals: [[0x0f, 0x06, 0x27, 0x30], [0x0f, 0x16, 0x27, 0x37], [0x0f, 0x0c, 0x1c, 0x3c], [0x0f, 0x06, 0x16, 0x27]],
  text: TEXT,
  paint(pic) {
    pic.palette(0, 0, 31, 17, 2);
    pic.palette(6, 4, 25, 17, 1);
    const p = new Pen(pic);
    darkStall(p);
    pic.each(48, 16, 160, 16, (x, y) => (grain(x, y, 3) ? 1 : 0));
    pic.each(48, 32, 160, 112, (x, y) => {
      const far = Math.hypot((x >> 3) - 15.5, (y >> 3) - 9);
      return grain(x, y, Math.max(3, Math.min(10, Math.round(16 - far * 1.2)))) ? 1 : 0;
    });
    awning(p, 0, 256, 0, 6);
    const hook = [[118, 8], [118, 16], [123, 21], [119, 27], [113, 26], [112, 22]];
    const cord = [[115, 26], [106, 24], [98, 28], [90, 25]];
    p.ink(hook, 6);
    p.ink(cord, 4);
    p.ink(cord, 2, 3);
    for (const y of [22, 29]) p.ink([[90, 25], [85, y]], 1, 3);
    p.ink(hook, 3, 3);
    baoReady(new Pen(pic, 62, 30, [48, 32, 208, 144], 1.24));
    rail(pic);
  },
};

// ---- The stage cards: the portrait on the left, the place on the right.

const titles = (n, name) => [{ col: 17, row: 1, text: `STAGE ${n}` }, { col: 17, row: 3, text: name }];

const stage1 = {
  name: "stage-1",
  strips: [{ line: 0, near: 3 }, { line: 96, near: 3 }],
  pals: [[0x0f, 0x06, 0x27, 0x30], [0x0f, 0x16, 0x27, 0x37], BLACK, [0x0f, 0x06, 0x16, 0x28]],
  cycle: { pal: 3, rate: 9, colours: GLOW(0x06, 0x16, 0x28) },
  text: TEXT,
  big: titles(1, "MARKET STREET"),
  paint(pic, f, beaten = false) {
    pic.palette(16, 6, 31, 17, 3);
    rival(pic, chili, beaten, { cols: [5, 6, 9, 10], rows: [9, 10],at: [24, 6], pal: 2 });
    plate(new Pen(pic), 136, 48, ["night", "market"]);
    const p = new Pen(pic, 0, 0, [136, 72, 248, 144]);
    for (let x = 128; x < 256; x += 16) {
      p.ink([[x, 80], [x + 8, 83], [x + 16, 80]], 1, 2);
      lantern(pic, x + 1, 82, 0);
    }
    pic.rect(128, 72, 8, 40, 0);
    pic.rect(248, 72, 8, 40, 0);
    for (let n = 0; n < 3; n++) {
      const x = 144 + n * 32;
      pic.palette(x >> 3, 12, (x >> 3) + 3, 17, n & 1 ? 0 : 3);
      awning(p, x, x + 32, 98, 5);
      p.rect(x + 1, 109, 30, 14, 1);
      p.ball(x + 16, 116, 6, 6, 3, 1);
      p.rect(x + 10, 108, 12, 4, 2);
      p.rect(x + 13, 115, 2, 2, 0);
      p.rect(x + 18, 115, 2, 2, 0);
      p.rect(x, 124, 32, 2, 3);
      p.rect(x, 126, 32, 18, 2);
      p.rect(x + 4, 130, 24, 10, 1);
    }
    rail(pic);
  },
};

// The small places are 112 wide, from column 17; what repeats does so every 8 or 16 pixels.
function roofs(pic) {
  const p = new Pen(pic, 136, 72, [136, 48, 248, 144]);
  for (let x = 0; x < 112; x += 32) {
    if (x > 32) {
      p.rect(x + 6, -15, 14, 2, 1);
      p.rect(x + 2, -12, 24, 3, 1);
      p.rect(x + 8, -12, 12, 1, 2);
    }
    p.rect(x + 12, -6, 18, 3, 1);
    p.rect(x + 16, -6, 8, 1, 2);
  }
  p.stamp(72, -24, MOON);
  p.rect(0, 24, 112, 24, (x, y) => (grain(x, y, 6) ? 1 : 0));
  for (let x = 0; x < 112; x += 32) {
    p.rect(x, 29, 14, 16, 0);
    p.rect(x + 18, 25, 12, 21, 0);
    for (let y = 34; y < 46; y += 8) {
      p.rect(x + 3, y, 2, 3, 3);
      p.rect(x + 9, y, 2, 3, 2);
      p.rect(x + 21, y, 2, 3, 3);
      p.rect(x + 25, y, 2, 3, 3);
    }
  }
  p.poly([[16, 33], [30, 24], [44, 33]], 2);
  p.rect(16, 33, 28, 2, 0);
  p.rect(17, 35, 26, 13, 2);
  p.rect(17, 35, 6, 13, 1);
  p.rect(17, 39, 26, 1, 0);
  p.rect(17, 43, 26, 5, 0);
  for (const x of [19, 38]) p.rect(x, 43, 3, 5, 2);
  p.rect(0, 48, 112, 2, 3);
  p.rect(0, 50, 112, 4, 2);
  p.rect(0, 54, 112, 2, 0);
  p.rect(0, 56, 112, 16, (x, y) => {
    const [i, j] = [(x + ((y >> 3) & 1 ? 4 : 0)) & 7, y & 7];
    if (Math.hypot(i - 3.5, j - 1) > 4.6) return 0;
    return Math.hypot(i - 3.5, j - 1) > 3.4 ? 2 : 1;
  });
}

function bridge(pic) {
  const p = new Pen(pic, 136, 72, [136, 72, 248, 144]);
  pic.palette(16, 14, 31, 17, 1);
  p.poly([[20, 13], [28, 10], [36, 4], [76, 4], [84, 10], [92, 13], [92, 16], [20, 16]], 3);
  p.rect(24, 13, 64, 3, 2);
  p.rect(36, 1, 40, 3, 2);
  for (let x = 32; x < 80; x += 8) p.rect(x + 3, 5, 2, 8, 2);
  p.rect(32, 19, 48, 5, 2);
  p.rect(40, 17, 32, 8, 3);
  p.rect(42, 19, 28, 4, 1);
  for (const x of [32, 72]) {
    p.rect(x, 16, 8, 24, 2);
    p.rect(x + 1, 16, 2, 24, 3);
  }
  for (let x = 0; x < 112; x += 16) {
    p.rect(x, 26, 16, 2, 3);
    p.rect(x, 32, 16, 1, 2);
    p.rect(x + 3, 24, 3, 14, 2);
    p.rect(x + 3, 23, 3, 2, 3);
    p.rect(x, 36, 16, 4, 2);
    p.rect(x, 36, 16, 1, 3);
  }
  for (let x = 0; x < 112; x++) {
    const i = x & 31;
    const top = 44 + Math.round(12 * (1 - Math.sqrt(Math.max(0, 1 - ((i - 15.5) / 13) ** 2))));
    const pier = i < 3 || i > 28;
    for (let y = 40; y < 56; y++) p.set(x, y, pier || y < top ? (y === 40 ? 3 : (y & 7) === 7 ? 0 : 1) : 0);
    for (let y = 56; y < 72; y++) {
      p.set(x, y, (x + ((y >> 2) & 1) * 8) % 16 < 9 && y % 4 === 1 ? 1 : y % 4 === 3 && x % 8 < 5 ? 1 : 0);
    }
  }
}

const stage2 = {
  name: "stage-2",
  strips: [{ line: 0, near: 3 }, { line: 72, near: 3 }],
  pals: [[0x0f, 0x04, 0x25, 0x30], [0x0f, 0x14, 0x25, 0x30], [0x0f, 0x01, 0x11, 0x28], BLACK],
  cycle: { pal: 2, rate: 16, colours: [[0x01, 0x11, 0x28], [0x01, 0x11, 0x28], [0x01, 0x11, 0x38]] },
  text: TEXT,
  big: titles(2, "THE ROOFTOPS"),
  paint(pic, f, beaten = false) {
    pic.palette(16, 6, 31, 17, 2);
    rival(pic, mochi, beaten, { cols: [5, 6, 7, 8, 9, 10], rows: [12, 13], at: [16, 10], pal: 3 });
    plate(new Pen(pic), 136, 48, ["roof", "top"]);
    roofs(pic);
    rail(pic);
  },
};

const stage3 = {
  name: "stage-3",
  strips: [{ line: 0, near: 3 }, { line: 80, near: 3 }],
  pals: [[0x0f, 0x06, 0x28, 0x30], [0x0f, 0x1c, 0x28, 0x36], BLACK, [0x0f, 0x06, 0x16, 0x28]],
  cycle: { pal: 3, rate: 10, colours: GLOW(0x06, 0x16, 0x28) },
  text: TEXT,
  big: titles(3, "TEMPLE BRIDGE"),
  paint(pic, f, beaten = false) {
    pic.palette(16, 6, 31, 17, 3);
    const face = (pen, sore) => noodle(Object.assign(pen, { ox: 10 }), sore);
    rival(pic, face, beaten, { cols: [5, 6, 9, 10], rows: [7, 8],at: [24, 6], pal: 2 });
    plate(new Pen(pic), 136, 48, ["temple", "fair"]);
    bridge(pic);
    rail(pic);
  },
};

// The Golden Wok's gate with the stolen lantern, 112 x 48.
function gate(p) {
  p.rect(0, 0, 112, 48, 1);
  p.rect(26, 14, 60, 34, 0);
  for (let x = 0; x < 112; x += 8) {
    if (x > 23 && x < 88) continue;
    p.rect(x, 24, 7, 7, 0);
    p.rect(x, 32, 3, 7, 0);
    p.rect(x + 4, 32, 4, 7, 0);
  }
  for (const x of [16, 88]) {
    p.rect(x - 1, 12, 10, 36, 0);
    p.rect(x, 12, 8, 36, 2);
    p.rect(x + 1, 12, 2, 36, 3);
    p.rect(x - 2, 40, 12, 8, 0);
    p.rect(x - 1, 41, 10, 7, 3);
  }
  p.poly([[0, 9], [10, 4], [24, 1], [88, 1], [102, 4], [112, 9], [112, 15], [0, 15]], 0);
  p.poly([[1, 9], [11, 5], [24, 2], [88, 2], [101, 5], [111, 9], [111, 12], [1, 12]], 3);
  for (let x = 4; x < 112; x += 8) p.rect(x, 5, 1, 7, 2);
  p.rect(10, 12, 92, 4, 2);
  p.rect(40, 16, 32, 32, (x, y) => (grain(x, y, 3) ? 1 : 0));
  oldLantern(p, 56, 32, 0.44);
}

const stage4 = {
  name: "stage-4",
  strips: [{ line: 0, near: 3 }, { line: 96, near: 3 }],
  pals: [[0x0f, 0x07, 0x28, 0x30], WOK_PAL, [0x0f, 0x06, 0x16, 0x28], [0x0f, 0x16, 0x27, 0x38]],
  cycle: { pal: 3, rate: 10, colours: GLOW(0x16, 0x27, 0x38) },
  text: TEXT,
  big: titles(4, "THE GOLDEN WOK"),
  paint(pic) {
    wokBlock(pic, 0);
    pic.palette(0, 12, 15, 17, 1);
    pic.rect(0, 96, 128, 48, 1);
    wokArms(new Pen(pic, 0, 96, [0, 96, 128, 144]));
    pic.palette(16, 8, 31, 17, 2);
    pic.palette(22, 14, 25, 17, 3);
    pic.each(136, 64, 112, 32, (x, y) => (grain(x, y, [4, 6, 8, 10][(y - 64) >> 3]) ? 1 : 0));
    gate(new Pen(pic, 136, 96, [136, 96, 248, 144]));
    rail(pic);
  },
};

// The Golden Wok's front: a lattice window, two red pillars, the dark doorway and the steps.
function doorstep(p) {
  p.rect(0, 0, 256, 128, (x, y) => (grain(x, y, 5) ? 1 : 0));
  p.rect(64, 0, 128, 128, (x, y) => (grain(x, y, y < 32 ? 2 : y < 72 ? 4 : 6) ? 1 : 0));
  p.rect(0, 0, 64, 8, 2);
  p.rect(0, 6, 64, 2, 3);
  p.rect(0, 24, 40, 56, 0);
  p.rect(0, 24, 40, 2, 2);
  p.rect(0, 78, 40, 2, 2);
  p.rect(38, 24, 2, 56, 2);
  for (let y = 32; y < 72; y += 8) {
    for (let x = 0; x < 32; x += 16) {
      p.rect(x + 1, y + 1, 6, 6, 3);
      p.rect(x + 9, y + 1, 6, 6, 2);
    }
  }
  for (const x of [48, 192]) {
    p.rect(x, 8, 16, 120, 0);
    p.rect(x + 1, 8, 14, 120, 2);
    p.rect(x + 3, 8, 2, 120, 3);
    p.rect(x + 12, 8, 3, 120, 1);
    p.rect(x, 112, 16, 16, 0);
    p.rect(x, 113, 16, 14, 3);
    p.rect(x, 118, 16, 2, 2);
  }
  for (const y of [128, 136]) {
    p.rect(0, y, 256, 2, 3);
    p.rect(0, y + 2, 256, 5, 2);
    p.rect(0, y + 7, 256, 1, 0);
    for (let x = y === 128 ? 15 : 7; x < 256; x += 16) p.rect(x, y + 2, 1, 5, 1);
  }
}

const end1 = {
  name: "end-1",
  strips: [{ line: 0 }, { line: 72 }],
  pals: [[0x0f, 0x07, 0x28, 0x30], WOK_PAL, [0x0f, 0x06, 0x16, 0x28], [0x0f, 0x16, 0x27, 0x38]],
  cycle: { pal: 3, rate: 12, colours: GLOW(0x16, 0x27, 0x38) },
  text: TEXT,
  paint(pic) {
    pic.palette(0, 0, 31, 17, 2);
    pic.palette(8, 0, 23, 15, 1);
    pic.palette(26, 0, 31, 11, 3);
    const p = new Pen(pic);
    doorstep(p);
    pic.each(208, 0, 48, 96, (x, y) => {
      const far = Math.hypot((x >> 3) - 32, (y >> 3) - 5);
      return grain(x, y, Math.max(3, Math.min(8, Math.round(13 - far * 1.7)))) ? 1 : 0;
    });
    p.rect(249, 0, 2, 14, 2);
    oldLantern(p, 250, 42);
    const clip = [64, 0, 192, 128];
    wokSeat(new Pen(pic, 68, 80, clip, 0.94));
    wok(new Pen(pic, 86, 10, clip, 0.82), "sorry", new Pen(pic, 92, 7, clip, 0.82, [0.28, 48, 40]));
    for (const [x, y] of [[172, 58], [181, 54]]) p.ink([[x, y], [x + 3, y - 5], [x, y - 10], [x + 3, y - 15]], 2, 3);
    rail(pic);
  },
};

const beat = (card, name, big, pals) => ({
  ...card,
  name,
  big,
  pals: pals.map((p) => [0x0f, ...p]),
  cycle: undefined,
  paint: (pic, f) => card.paint(pic, f, true),
});

export const cards = [
  intro1, intro2, intro3, stage1, stage2, stage3, stage4,
  beat(stage1, "beat-chili", [{ col: 17, row: 2, text: "OUCH!" }],
    [[0x01, 0x21, 0x30], [0x0c, 0x00, 0x37], BLACK.slice(1), [0x0c, 0x01, 0x11]]),
  beat(stage2, "beat-mochi", [{ col: 17, row: 2, text: "OOPS!" }],
    [[0x01, 0x21, 0x30], [0x02, 0x22, 0x30], [0x0c, 0x01, 0x11], BLACK.slice(1)]),
  beat(stage3, "beat-noodle", [{ col: 17, row: 2, text: "TOO LATE!" }],
    [[0x01, 0x21, 0x30], [0x0c, 0x10, 0x36], BLACK.slice(1), [0x0c, 0x01, 0x11]]),
  end1, end2,
];

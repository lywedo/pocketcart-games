// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Preview pictures: console colours to PNG, whole-number scaling, and a smooth copy at the width of a phone.

import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

// Preview colours only; they match PocketCart's default palette.
export const NES_RGB = [
  [82, 82, 82], [0, 0, 180], [0, 0, 160], [61, 0, 177], [105, 0, 116], [91, 0, 0], [95, 0, 0], [64, 24, 0],
  [16, 47, 0], [8, 74, 8], [0, 103, 0], [0, 66, 18], [0, 40, 109], [0, 0, 0], [0, 0, 0], [0, 0, 0],
  [231, 213, 196], [0, 64, 255], [34, 14, 220], [107, 71, 255], [159, 0, 215], [215, 10, 104], [188, 25, 0],
  [177, 84, 0], [91, 106, 0], [3, 140, 0], [0, 171, 0], [0, 136, 44], [0, 114, 164], [0, 0, 0], [0, 0, 0],
  [0, 0, 0], [248, 248, 248], [60, 171, 255], [129, 121, 255], [197, 91, 255], [242, 72, 255], [255, 73, 223],
  [255, 109, 71], [247, 180, 0], [255, 224, 0], [117, 227, 0], [43, 244, 3], [46, 184, 120], [24, 226, 229],
  [120, 120, 120], [0, 0, 0], [0, 0, 0], [255, 255, 255], [190, 242, 255], [184, 184, 248], [216, 184, 248],
  [255, 182, 255], [255, 195, 255], [255, 209, 199], [255, 218, 154], [248, 237, 136], [221, 255, 131],
  [184, 248, 184], [172, 248, 245], [176, 255, 255], [248, 216, 248], [0, 0, 0], [0, 0, 0],
];

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TRUE_COLOUR = 2;

function chunk(kind, body) {
  const named = Buffer.concat([Buffer.from(kind, "latin1"), body]);
  const out = Buffer.alloc(named.length + 8);
  out.writeUInt32BE(body.length, 0);
  named.copy(out, 4);
  out.writeUInt32BE(crc32(named), named.length + 4);
  return out;
}

export function writePng(path, { w, h, rgb }) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header[8] = 8;
  header[9] = TRUE_COLOUR;
  const raw = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  writeFileSync(path, Buffer.concat([
    SIGNATURE, chunk("IHDR", header), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0)),
  ]));
}

export function picture(numbers, w, colours = NES_RGB) {
  const rgb = new Uint8Array(numbers.length * 3);
  numbers.forEach((n, i) => rgb.set(colours[n], i * 3));
  return { w, h: numbers.length / w, rgb };
}

export function crop({ w, rgb }, x0, y0, cw, ch) {
  const out = new Uint8Array(cw * ch * 3);
  for (let y = 0; y < ch; y++) out.set(rgb.subarray(((y0 + y) * w + x0) * 3, ((y0 + y) * w + x0 + cw) * 3), y * cw * 3);
  return { w: cw, h: ch, rgb: out };
}

export function enlarge({ w, h, rgb }, n) {
  const out = new Uint8Array(w * n * h * n * 3);
  for (let y = 0; y < h * n; y++) {
    for (let x = 0; x < w * n; x++) {
      const from = (Math.floor(y / n) * w + Math.floor(x / n)) * 3;
      out.set(rgb.subarray(from, from + 3), (y * w * n + x) * 3);
    }
  }
  return { w: w * n, h: h * n, rgb: out };
}

// Each new pixel is the average of the area it covers.
export function resize({ w, h, rgb }, width) {
  const scale = w / width;
  const height = Math.round(h / scale);
  const out = new Uint8Array(width * height * 3);
  const share = (i, size) => {
    const [a, b] = [i * scale, Math.min(size, (i + 1) * scale)];
    const parts = [];
    for (let k = Math.floor(a); k < b; k++) parts.push([Math.min(k, size - 1), Math.min(b, k + 1) - Math.max(a, k)]);
    return parts;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sum = [0, 0, 0];
      let area = 0;
      for (const [j, hy] of share(y, h)) {
        for (const [i, wx] of share(x, w)) {
          area += hy * wx;
          for (let c = 0; c < 3; c++) sum[c] += rgb[(j * w + i) * 3 + c] * hy * wx;
        }
      }
      sum.forEach((v, c) => (out[(y * width + x) * 3 + c] = Math.round(v / area)));
    }
  }
  return { w: width, h: height, rgb: out };
}

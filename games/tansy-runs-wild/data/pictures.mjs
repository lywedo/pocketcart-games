// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The format draw.s reads: rows, then a zero. A row is its number of sprites, its top measured from the feet,
// and three bytes a sprite: left edge measured from the middle, tile, flip and palette.

const MOST_SPRITES = 12;
const MOST_IN_A_ROW = 4;
const HALF_MOST = 32;           // INSIDE in draw.s

const isByte = (v) => Number.isInteger(v) && v >= -128 && v < 128;

export function packPicture(parts, name = "a picture") {
  if (parts.length > MOST_SPRITES) throw new Error(`${name} has ${parts.length} sprites; draw.s keeps room for ${MOST_SPRITES}`);
  const rows = [];
  for (const part of parts) {
    if (!isByte(part.dx) || !isByte(part.dy)) throw new Error(`${name}: a sprite at ${part.dx}, ${part.dy} is too far from the middle`);
    if (part.dx < -HALF_MOST || part.dx > HALF_MOST - 8) throw new Error(`${name}: a sprite at ${part.dx} leaves the ${HALF_MOST} pixels each side of the middle`);
    if (part.dy % 2) throw new Error(`${name}: a sprite's top is on the odd line ${part.dy}`);
    const last = rows.at(-1);
    if (last?.dy === part.dy && last.parts.length < MOST_IN_A_ROW) last.parts.push(part);
    else rows.push({ dy: part.dy, parts: [part] });
  }
  const bytes = rows.flatMap(({ dy, parts: row }) => [row.length, dy & 0xff, ...row.flatMap((p) => [p.dx & 0xff, p.tile, (p.flip ?? 0) | (p.palette ?? 0)])]);
  return [...bytes, 0];
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// x is to the right and y towards the viewer, both from the middle; z is up from the ground.

const code = (ink) => ink.charCodeAt(0);

export function carve(s, ink, inside) {
  for (let z = 0; z < s.high; z++) {
    for (let y = 0; y < s.deep; y++) {
      for (let x = 0; x < s.wide; x++) {
        if (inside(x + 0.5 - s.wide / 2, y + 0.5 - s.deep / 2, z + 0.5)) s.set(x, y, z, ink === "." ? 0 : code(ink));
      }
    }
  }
  return s;
}

export function skin(s, inkAt) {
  const ends = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const painted = [];
  for (let z = 0; z < s.high; z++) {
    for (let y = 0; y < s.deep; y++) {
      for (let x = 0; x < s.wide; x++) {
        if (!s.get(x, y, z) || ends.every(([dx, dy, dz]) => s.get(x + dx, y + dy, z + dz))) continue;
        const ink = inkAt(x + 0.5 - s.wide / 2, y + 0.5 - s.deep / 2, z + 0.5);
        if (ink) painted.push([x, y, z, code(ink)]);
      }
    }
  }
  for (const [x, y, z, ink] of painted) s.set(x, y, z, ink);
  return s;
}

/** Breaks the top off a round thing: an uneven edge above `low`, `ink` inside, and shards on the ground. */
export function breakOpen(s, ink, { low, wall, shards }) {
  const edge = (x, y) => low + 11 * Math.abs((((Math.atan2(x, y) / Math.PI + 1) * 3.5) % 1) - 0.5) * 2 + (y < 0 ? 5 : 0);
  carve(s, ".", (x, y, z) => z > edge(x, y) || (z > low / 2 && Math.hypot(x, y) < wall(z) - 2.6));
  carve(s, ink, (x, y, z) => z > low / 3 && Math.hypot(x, y) < wall(z) - 1.2 && s.get(Math.floor(x + s.wide / 2), Math.floor(y + s.deep / 2), Math.floor(z)));
  for (const [own, x0, y0, size] of shards) {
    carve(s, own, (x, y, z) => {
      const [a, b] = [x - x0, y - y0];
      return Math.abs(a) + Math.abs(b) * 1.3 + Math.abs(a - b) * 0.4 < size && z < 2.4 - Math.abs(a) * 0.15;
    });
  }
  return s;
}

export const egg = (s, ink, [x, y, z], [rx, ry, rz]) => carve(s, ink, (a, b, c) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 + ((c - z) / rz) ** 2 <= 1);

export function limb(s, ink, from, to, thick, end = thick) {
  const way = to.map((v, i) => v - from[i]);
  const length = way.reduce((sum, v) => sum + v * v, 0) || 1;
  return carve(s, ink, (...at) => {
    const t = Math.min(1, Math.max(0, at.reduce((sum, v, i) => sum + (v - from[i]) * way[i], 0) / length));
    return at.reduce((sum, v, i) => sum + (v - from[i] - way[i] * t) ** 2, 0) <= (thick + (end - thick) * t) ** 2;
  });
}

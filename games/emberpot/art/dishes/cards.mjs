// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The full screens between the stages. Words are written by the game on dark cloth, so tile 0 is dark.

import { TILE } from "./brush.mjs";
import { dishes } from "./all.mjs";
import { PIECE_BOX, PIECE_PAGE, paintDawn, paintDishCard, paintFrame, paintKiln, paintPieceFrame, paintSleep } from "./pages.mjs";
import { TILES_PER_KB } from "./sheets.mjs";
import { KETTLE_BOX, paintLiveTitle, paintTitle } from "./title.mjs";
import { KETTLE, LID, MOON, PAL_LID } from "../spr/colours.mjs";
import { spriteColours } from "../spr/index.mjs";

const COLS = 32;
const ROWS = 30;
const DARK = 3;
const ROOM = 128;
const SCREEN_KB = 2;
const CARD_KB = 12;
const TITLE_FRAMES = 2;

/** paint(phase) gives { paper, palettes }: colour numbers, and the palette of each of the 16 by 15 squares. */
function compose({ name, phases = 1, paint, colours, box }) {
  const drawn = Array.from({ length: phases }, (_, phase) => paint(phase));
  const dark = new Uint8Array(TILE * TILE).fill(DARK);
  const known = new Map([[Array(phases).fill(dark.join("")).join("|"), 0]]);
  const tiles = [Array(phases).fill(dark)];
  const names = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const [x, y] = box ? [i % COLS - box.left, Math.floor(i / COLS) - box.top] : [-1, -1];
    if (x >= 0 && y >= 0 && x < box.columns && y < box.rows) {
      names.push((box.first ?? ROOM) + y * box.columns + x);
      continue;
    }
    const cut = drawn.map(({ paper }) => paper.tile((i % COLS) * TILE, Math.floor(i / COLS) * TILE));
    const key = cut.map((tile) => tile.join("")).join("|");
    if (!known.has(key)) {
      known.set(key, tiles.length);
      tiles.push(cut);
    }
    names.push(known.get(key));
  }
  const room = box?.first ?? ROOM;
  if (tiles.length > room) throw new Error(`card ${name}: ${tiles.length} tiles, room for ${room}`);
  const { palettes } = drawn[0];
  const attributes = Array.from({ length: 64 }, (_, i) => {
    const [row, col] = [(i >> 3) * 2, (i & 7) * 2];
    return [[0, 0], [0, 1], [1, 0], [1, 1]].reduce((sum, [y, x], k) => sum | ((palettes[(row + y) * 16 + col + x] ?? 0) << (k * 2)), 0);
  });
  return { name, tiles, colours, screen: [...names, ...attributes] };
}

const coloursOf = ({ tones: [{ floor, back }], sprites }) => [...back, ...spriteColours(sprites)].flatMap((three) => [floor, ...three]);
const [cobalt] = dishes;
const home = coloursOf(cobalt);
const NIGHT = [0x31, 0x12, 0x07];
const ending = home.map((c, i) => (i > 12 && i < 16 ? NIGHT[i - 13] : c));

const BOX_PALETTE = 3;
const FREE_PALETTE = 1;
const homeWith = (own) => home.map((c, i) => (i & 3 && own[i >> 2] ? own[i >> 2][(i & 3) - 1] : c));

const title = compose({ name: "title", phases: TITLE_FRAMES, paint: paintTitle, colours: home });
const liveTitle = compose({ name: "title_live", phases: TITLE_FRAMES, paint: paintLiveTitle, colours: homeWith({ [BOX_PALETTE]: KETTLE, [4 + PAL_LID]: LID }), box: KETTLE_BOX });
const frame = compose({ name: "frame", paint: paintFrame, colours: home });
// src/live_card.s copies the colours of what it shows to the box: the jar's lie there already.
const piece = compose({ name: "piece", paint: paintPieceFrame, colours: homeWith({ [BOX_PALETTE]: MOON, [FREE_PALETTE]: KETTLE }), box: PIECE_BOX });
const dishCards = dishes.map((dish) => compose({
  name: `dish_${dish.number}`, paint: () => paintDishCard(dish.band, dish.card), colours: coloursOf(dish),
}));
const endings = [paintDawn, paintKiln, paintSleep].map((paint, i) => compose({ name: `ending_${i + 1}`, paint, colours: ending }));

/** Places are screens of 2 KB in the sheet. */
function sheetOf(list) {
  const tiles = new Map();
  for (const [card, place] of list) {
    card.tiles.forEach((cut, number) => cut.forEach((tile, phase) => {
      tiles.set((place + phase) * SCREEN_KB * TILES_PER_KB + number, tile);
    }));
  }
  return tiles;
}

const dishCard = (i) => ({ ...(dishCards[i] ?? dishCards[0]), bank: `CHR_BG_CARD + ${(dishCards[i] ? i : 0) * SCREEN_KB}` });
const framed = { ...frame, bank: `CHR_BG_TITLE + ${TITLE_FRAMES * SCREEN_KB}` };

export const report = [title, frame, ...dishCards, ...endings, liveTitle, piece].map(({ name, tiles }) => `${name} ${tiles.length}`);

/** screens is in the order of the CARD_ numbers. */
export const cards = {
  title: {
    kilobytes: PIECE_PAGE + SCREEN_KB,
    tiles: sheetOf([[title, 0], [frame, TITLE_FRAMES], [liveTitle, TITLE_FRAMES + 1], [piece, PIECE_PAGE / SCREEN_KB]]),
  },
  card: { kilobytes: CARD_KB, tiles: sheetOf([...dishCards.map((card, i) => [card, i]), ...endings.map((card, i) => [card, 3 + i])]) },
  screens: [
    { ...title, bank: "CHR_BG_TITLE" }, framed, framed, framed, framed,
    dishCard(0), dishCard(1), dishCard(2),
    ...endings.map((card, i) => ({ ...card, bank: `CHR_BG_CARD + ${(3 + i) * SCREEN_KB}` })),
    { ...liveTitle, bank: `CHR_BG_TITLE + ${(TITLE_FRAMES + 1) * SCREEN_KB}` },
    { ...piece, bank: `CHR_BG_TITLE + ${PIECE_PAGE}` },
  ],
};

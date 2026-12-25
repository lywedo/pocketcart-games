/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef LIVE_H
#define LIVE_H

/* live.s: the solids that PocketCart draws while the game runs. live_on is 0 everywhere else, and after LIVE_FIND it
   says whether the others may be called. */
enum {
  LIVE_FIND, LIVE_TITLE_OPEN, LIVE_TITLE_TICK, LIVE_TITLE_PUNCH, LIVE_STAGE_OPEN, LIVE_STAGE_TICK,
  LIVE_CARD_OPEN, LIVE_CARD_TICK, LIVE_KEEP_TICK, LIVE_COUNT
};
void __fastcall__ live(unsigned char what);
extern unsigned char live_on;

/* live_cards.s: the card to open, and the sprite colours that its solids then need. */
extern unsigned char live_card, live_pal[16];

#endif

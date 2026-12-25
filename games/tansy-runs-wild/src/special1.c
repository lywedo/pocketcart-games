/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What only stage 1 has besides its boss: the Quilt Barn, and a word for whoever stands puzzled on soft ground. */

#include <string.h>
#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"
#include "terraces.h"

#define NOWHERE     0xff
#define RING_WIDE   3           /* the barn's beds stand in a ring of three by three */
#define RING_BEDS   8
#define CYCLE_ON    3           /* the byte that starts a palette cycle */
#define GLOW_FRAMES 192
#define TIP_LOOKS   16          /* frames from look to look */
#define TIP_AFTER   15          /* looks at her on soft ground */
#define TIP_FRAMES  150

static unsigned char quilt_col, quilt_row, quilt_left, glow, first, ticks, puzzled;
static unsigned int  x;

void terraces_open(void) {
    quilt_col = NOWHERE;
}

static void quilt_whole(void) {
    map_set(quilt_col + 1, quilt_row + 1, stage_block[SH_NAMED + NB_AWAKE]);
    stage_block[SB_CYCLES + SB_CYCLE + CYCLE_ON] = 1;
    glow = GLOW_FRAMES;
    x = ((unsigned int)quilt_col << 4) + 24;
    fx_add(BIT_SCORE | (SCORE_QUILT / 10), x, 120);
    add_score(SCORE_QUILT / 10);
    sfx_play(SFX_QUILT);
    cue(CUE_ROW);
    pc_fx(FX_BLOOM);
    pc_event(EV_QUILT);
}

void __fastcall__ terraces_bed(unsigned char col, unsigned char row) {
    if ((unsigned char)(col - quilt_col) < RING_WIDE && (unsigned char)(row - quilt_row) < RING_WIDE && --quilt_left == 0) {
        quilt_whole();
    }
}

void __fastcall__ terraces_thing(unsigned char kind) {
    if (kind == THING_QUILT) {
        quilt_col = thing_col;
        quilt_row = thing_row;
        quilt_left = RING_BEDS;
    }
}

/* The hearts and the gates share the flower's colours, so the glow ends. */
static void glow_ends(void) {
    stage_block[SB_CYCLES + SB_CYCLE + CYCLE_ON] = 0;
    first = stage_block[SB_CYCLES + SB_CYCLE];
    memcpy(pc_pal + first, stage_block + SB_PAL + first, 3);
    pc_pal_dirty = 1;
}

/* Only a bud leads up the stone banks, and hard stone shows no leaf where a seed would take root. */
static void tip(void) {
    if (hero_thrown) {
        puzzled = 0;
        return;
    }
    if ((++ticks & (TIP_LOOKS - 1)) || hero_air || screen_id != SC_PLAY) {
        return;
    }
    first = map_prop(hero_x, hero_y);
    if ((first & (BP_KIND | BP_SOFT)) == (BK_SOLID | BP_SOFT) && ++puzzled == TIP_AFTER) {
        puzzled = 0;
        hud_say("HOP+DOWN+B", TIP_FRAMES);
    }
}

void terraces_step(void) {
    if (glow && --glow == 0) {
        glow_ends();
    }
    tip();
}

unsigned char terraces_think(void) {
    return 0;
}

unsigned char __fastcall__ terraces_shot(unsigned char, unsigned char) {
    return 0;
}

void terraces_gone(void) {
}

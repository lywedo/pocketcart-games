/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What a seed grows where it lands: leaves, buds, and the word to special.c for beds and crates. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "sound.h"
#include "tune.h"

#define AWAY     8              /* columns left of the camera's at which a ready plant is given up */
#define ROOM_BUDS 2             /* alive in an arena whose band moves */
#define YOUNG    20             /* frames */
#define SHOWN    200           /* plant_age stops here */
#define NOBODY   0xff

unsigned char plant_on[PLANTS];
unsigned char plant_col[PLANTS], plant_row[PLANTS], plant_age[PLANTS], plant_side[PLANTS];
unsigned int  plant_life[PLANTS];
unsigned char leaves_grown, leaf_told;
unsigned char grow_side;
unsigned int  bud_wait;

static unsigned char plant_half[PLANTS];            /* the column of a gourd leaf's second block, or 0 */
static unsigned char turn, p, n, grows, gap, volley, newest;
static unsigned int  least;

void plants_open(void) {
    for (p = 0; p < PLANTS; ++p) {
        plant_on[p] = 0;
        plant_half[p] = 0;
    }
    turn = gap = newest = 0;
    bud_wait = 0;
}

unsigned char __fastcall__ block_kind(unsigned char col, unsigned char row) {
    return map_prop(((unsigned int)col << 4) | 8, (row << 4) + 96 + 8) & BP_KIND;
}

unsigned char __fastcall__ stage_at(unsigned char col, unsigned char row) {
    static const unsigned char *pattern;
    pattern = stage_block + SB_PATTERNS + ((unsigned int)stage_block[SB_COLS + col] << 3);
    return pattern[row];
}

/* Puts a block of plant p into its row, in the stage or on the machine. */
static void __fastcall__ put(unsigned char col, unsigned char block) {
    if (plant_on[p] & PL_BAND) {
        band_set(col, plant_row[p], block);
    } else {
        map_set(col, plant_row[p], block);
    }
}

/* Puts back what the stage has in column col of plant p. */
static void __fastcall__ clear(unsigned char col) {
    static unsigned char block;
    block = plant_on[p] & PL_BAND ? BL_AIR : stage_at(col, plant_row[p]);
    put(col, (stage_block[SB_PROP + block] & BP_KIND) == BK_AIR ? block : BL_AIR);
}

/* Draws plant p with step GROW_ of its picture. */
static void __fastcall__ show(unsigned char grow) {
    if (plant_on[p] & PL_SPRITE) {
        return;
    }
    if ((plant_on[p] & PL_WHAT) >= PL_BUD) {
        put(plant_col[p], BL_BUD + grow);
        return;
    }
    if (plant_side[p] == LAND_WALL_L) {
        put(plant_col[p], BL_LEAF_L + grow);
        if (plant_half[p]) {
            put(plant_half[p], BL_GOURD_L);
        }
    } else {
        put(plant_col[p], BL_LEAF_R + grow);
        if (plant_half[p]) {
            put(plant_half[p], BL_GOURD_R);
        }
    }
}

/* An enemy at work on plant p would go on with the next one that gets its place. */
static void let_go(void) {
    static unsigned char i, slot;
    slot = p + 1;
    for (i = 0; i < FOES; ++i) {
        if (foe_plant[i] == slot) {
            foe_plant[i] = 0;
        }
        if (foe_kind[i] == FOE_TOM && foe_mem[i][2] == slot) {
            foe_mem[i][2] = 0;
        }
    }
}

void __fastcall__ plant_cut(unsigned char slot) {
    p = slot;
    if (!(plant_on[p] & PL_SPRITE)) {
        clear(plant_col[p]);
        if (plant_half[p]) {
            clear(plant_half[p]);
        }
    }
    plant_on[p] = 0;
    plant_half[p] = 0;
    let_go();
}

/* shots.s and foemove.s ask this too. */
unsigned char __fastcall__ plant_at(unsigned char col, unsigned char row) {
    static unsigned char i;
    for (i = 0; i < PLANTS; ++i) {
        if (plant_on[i] && plant_row[i] == row && (plant_col[i] == col || (plant_half[i] && plant_half[i] == col))) {
            return i + 1;
        }
    }
    return 0;
}

/* Plant p gets the whole time of its kind. */
static void full_time(void) {
    n = plant_on[p] & PL_WHAT;
    n = n == PL_GOURD || n == PL_GBUD ? SEED_GOURD : SEED_MILLET;
    plant_life[p] = seed_tab[SD_LIFE_LO + n] | ((unsigned int)seed_tab[SD_LIFE_HI + n] << 8);
}

void __fastcall__ plant_water(unsigned char slot) {
    p = slot;
    full_time();
    if (plant_age[p] >= PLANT_OPEN_FRAMES) {
        show(GROW_OPEN);
    }
}

/* A free place, or that of the plant with the least time left, but never of the one she stands on. The newest comes
   last: with Deep roots all have the same time. */
static void find_place(void) {
    n = NOBODY;
    least = 0xffff;
    p = newest;
    do {
        p = (p + 1) & (PLANTS - 1);
        if (!plant_on[p]) {
            n = p;
            break;
        }
        if (p + 1 != hero_on_plant && !(plant_on[p] & PL_READY) && plant_life[p] < least) {
            least = plant_life[p];
            n = p;
        }
    } while (p != newest);
    if (n != NOBODY) {
        newest = n;
    }
}

unsigned char __fastcall__ plant_add(unsigned char col, unsigned char row, unsigned char what) {
    find_place();
    if (n == NOBODY) {
        return 0;
    }
    if (plant_on[n]) {
        plant_cut(n);
    }
    p = n;
    plant_on[p] = what;
    plant_col[p] = col;
    plant_row[p] = row;
    plant_age[p] = 0;
    plant_side[p] = grow_side;
    plant_half[p] = 0;
    full_time();
    if (what == PL_GOURD) {     /* not on a machine: its grid ends there */
        n = grow_side == LAND_WALL_L ? col + 1 : col - 1;
        if (block_kind(n, row) == BK_AIR && !foe_in(n, row)) {
            plant_half[p] = n;
        }
    }
    if ((what & PL_WHAT) >= PL_BUD) {
        bud_wait = 0;
    }
    show(GROW_OPENING);
    return p + 1;
}

static void __fastcall__ puff_at(unsigned char col, unsigned char row) {
    fx_add(BIT_PUFF, ((unsigned int)col << 4) | 8, (row << 4) + 96 + 12);
    sfx_play(SFX_TICK);
}

/* In an arena whose band moves the buds are sprites, and the older of two makes room for a third.
   It stays when it is as young: one volley of mustard must not take the bud under her feet. */
static unsigned char room_for_bud(void) {
    static unsigned char oldest;
    grows |= PL_SPRITE;
    n = 0;
    least = 0xffff;
    for (p = 0; p < PLANTS; ++p) {
        if (plant_on[p] & PL_SPRITE) {
            ++n;
            if (plant_life[p] < least) {
                least = plant_life[p];
                oldest = p;
            }
        }
    }
    if (n >= ROOM_BUDS) {
        if (plant_age[oldest] < YOUNG) {
            return 0;
        }
        plant_cut(oldest);
    }
    return 1;
}

/* Air, and no enemy, in the block where a plant of the kind in grows would stand. */
static unsigned char __fastcall__ is_free(unsigned char col, unsigned char row) {
    if (grows & PL_BAND) {
        return band_map[(row << 3) + col] == BL_AIR;
    }
    return row && block_kind(col, row) == BK_AIR && !foe_in(col, row);
}

void __fastcall__ seed_landed(unsigned char col, unsigned char row, unsigned char side) {
    static unsigned char birth, slot;
    if (side == LAND_BREAK) {
        crate_hit(col, row);
        return;
    }
    if (side == LAND_BED) {
        bed_opens(col, row);
        return;
    }
    grows = seed_tab[SD_GROWS + shot_kind[shot_landed]];
    if (side == LAND_BAND) {
        grows |= PL_BAND;
        side = col ? LAND_WALL_L : LAND_WALL_R;
    }
    slot = plant_at(col, row);
    if (slot) {
        p = slot - 1;
        if (side == LAND_GROUND || (plant_on[p] & PL_WHAT) < PL_BUD) {
            plant_water(p);
            return;
        }
    }
    birth = (unsigned char)pc_frames - shot_t[shot_landed];
    if (slot || shot_barren[shot_landed] || !is_free(col, row) || (side != LAND_GROUND && gap && birth != volley)) {
        if (grows & PL_BAND) {
            fx_add(BIT_PUFF, shot_x[shot_landed], shot_y[shot_landed]);
        } else {
            puff_at(col, row);
        }
        return;
    }
    if (side == LAND_GROUND) {
        grows += PL_BUD - PL_LEAF;
        if (band_on && !room_for_bud()) {
            puff_at(col, row);
            return;
        }
    }
    grow_side = side;
    if (!plant_add(col, row, grows)) {
        puff_at(col, row);
        return;
    }
    sfx_play(SFX_SPROUT);
    if (side == LAND_GROUND) {
        return;
    }
    gap = PLANT_GAP;
    volley = birth;
    if (leaves_grown != 255) {
        ++leaves_grown;
    }
    cue(CUE_LEAF);
    if (!leaf_told) {
        leaf_told = 1;
        pc_event(EV_LEAF);
    }
}

void plants_step(void) {
    if (gap) {
        --gap;
    }
    if (band_on) {
        ++bud_wait;
    }
    turn = (turn + 1) & (PLANTS - 1);
    p = turn;
    if (!plant_on[p]) {
        return;
    }
    if (plant_age[p] < SHOWN) {
        plant_age[p] += PLANTS;
        if (plant_age[p] >= PLANT_OPEN_FRAMES && plant_age[p] < PLANT_OPEN_FRAMES + PLANTS) {
            show(GROW_OPEN);
        }
    }
    if (plant_on[p] & PL_READY) {
        if (plant_col[p] + AWAY < (unsigned char)(cam_x >> 4)) {
            plant_cut(p);
        }
        return;
    }
    if (pc_switch[SW_DEEP_ROOTS]) {
        return;
    }
    least = plant_life[p] - PLANTS;
    plant_life[p] = least;
    if (least >= PLANT_WARN_FRAMES) {
        return;
    }
    if (least >= PLANT_WARN_FRAMES - PLANTS) {
        show(GROW_DROOP);
        sfx_play(SFX_WILT);
    } else if (least < PLANTS) {
        plant_cut(p);
    }
}

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* Beds, crates, pickups and ready plants. What only one stage has is in special1.c, special2.c and special3.c. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"

#define CRATES      4
#define BEHIND      112         /* pixels left of the camera at which a pickup is given up */
#define FALLS       3           /* a pickup's speed */
#define REACH_X     10
#define PICK_HIGH   8
#define LINE_LOST   224
#define HIGHEST     128
#define NOWHERE     0xff
#define ROW_CUE     5
#define PIECES      4
#define PETAL_FULL  4           /* a petal in colour is this many blocks after the bare one */

unsigned char hero_hidden;
unsigned char gust;
signed char   shot_push;
int           foe_push, hero_push;
unsigned char pick_kind[PICKUPS], pick_y[PICKUPS], pick_t[PICKUPS];
unsigned int  pick_x[PICKUPS];
unsigned char beds_unhurt;

static unsigned char crate_col[CRATES], crate_row[CRATES], crate_hits[CRATES], crate_opt[CRATES];
static unsigned char crate_next, pick_next;
static unsigned char bed_tens, bed_row, first_col;
static unsigned int  kept_score;
static unsigned char kept_beds, kept_tin, kept_tin_n, kept_seed;
static unsigned char beyond;                        /* beds opened right of the next checkpoint: they come back bare */
static unsigned char i, n;
static unsigned int  x;

void special_keep(void) {
    kept_score = score;
    kept_beds = beds - beyond;
    beyond = 0;
    kept_tin = tin;
    kept_tin_n = tin_n;
    kept_seed = seed;
}

void __fastcall__ special_open(unsigned char again) {
    for (i = 0; i < CRATES; ++i) {
        crate_col[i] = NOWHERE;
    }
    crate_next = pick_next = 0;
    beds_unhurt = bed_tens = bed_row = 0;
    hero_hidden = 0;
    shot_push = 0;
    foe_push = hero_push = 0;
    first_col = beyond = 0;
    if (!again) {
        special_keep();
        return;
    }
    score = kept_score;
    beds = kept_beds;
    tin = kept_tin;
    tin_n = kept_tin_n;
    seed = kept_seed;
    if (gate_no != GATE_START && gate_no != GATE_BOSS) {
        first_col = stage_head.checkpoints[gate_no - 1];
    }
}

/* ---- Pickups ---- */

void __fastcall__ pick_drop(unsigned char kind, unsigned int at, unsigned char y, unsigned char option) {
    n = pick_kind[0] ? 1 : 0;
    if (pick_kind[n]) {
        n = pick_next;
        pick_next ^= 1;
    }
    while ((map_prop(at, y - 1) & BP_KIND) == BK_SOLID && y >= HIGHEST) {
        y = (y - 1) & 0xf0;
    }
    pick_kind[n] = kind;
    pick_x[n] = at;
    pick_y[n] = y;
    pick_t[n] = option;
}

static void take_tin(void) {
    n = pick_t[i];
    if (tin != n) {
        tin = n;
        tin_n = 0;
    }
    n = seed_tab[SD_TIN + tin];
    tin_n += n;
    if (tin_n > n + n) {
        tin_n = n + n;
    }
    seed = tin;
    sfx_play(SFX_TIN);
    pc_fx(FX_POWER);
}

static void take_pick(void) {
    switch (pick_kind[i]) {
    case THING_BERRY:
        if (hearts < HERO_HEARTS) {
            ++hearts;
        }
        sfx_play(SFX_BERRY);
        break;
    case THING_CUP:
        hearts = HERO_HEARTS;
        sfx_play(SFX_BERRY);
        break;
    case THING_RIBBON:
        if (tries < 9) {
            ++tries;
        }
        sfx_play(SFX_TRY);
        break;
    default:
        take_tin();
    }
    fx_add(BIT_SPARKLE, pick_x[i], pick_y[i] - 8);
    pick_kind[i] = 0;
    cue(HAPTIC_PICKUP);
    pc_event(EV_PICKUP);
}

static void pick_step(void) {
    x = pick_x[i];
    if (x + BEHIND < cam_x) {
        pick_kind[i] = 0;
        return;
    }
    n = map_prop(x, pick_y[i]) & BP_KIND;
    if (n != BK_SOLID && n != BK_ONEWAY && n != BK_PLANT) {
        pick_y[i] += FALLS;
        if (pick_y[i] >= LINE_LOST) {
            pick_kind[i] = 0;
            return;
        }
    } else {
        pick_y[i] &= 0xf0;
    }
    if (hero_x + REACH_X > x && hero_x < x + REACH_X && pick_y[i] > hero_y - HERO_HEIGHT && pick_y[i] - PICK_HIGH < hero_y
        && hero_st < HS_DOWN) {
        take_pick();
    }
}

/* ---- Crates ---- */

static void open_crate(unsigned char slot) {
    n = crate_opt[slot];
    x = ((unsigned int)crate_col[slot] << 4) | 8;
    i = (crate_row[slot] << 4) + 96 + 16;
    map_set(crate_col[slot], crate_row[slot], BL_AIR);
    crate_col[slot] = NOWHERE;
    slot = n;
    pick_drop(slot == OPT_BERRY ? THING_BERRY : THING_TIN, x, i, slot);
    for (n = 0; n < PIECES; ++n) {
        fx_add(BIT_PIECE, x, i - 8);
    }
    sfx_play(SFX_BREAK);
    cue(HAPTIC_KO);
}

void __fastcall__ crate_hit(unsigned char col, unsigned char row) {
    for (i = 0; i < CRATES; ++i) {
        if (crate_col[i] == col && crate_row[i] == row) {
            n = seed_tab[SD_DAMAGE + shot_kind[shot_landed]];
            if (crate_hits[i] <= n) {
                open_crate(i);
                return;
            }
            crate_hits[i] -= n;
            break;
        }
    }
    fx_add(BIT_PUFF, ((unsigned int)col << 4) | 8, (row << 4) + 96 + 8);
    sfx_play(SFX_CLANG);
}

/* ---- Beds ---- */

void __fastcall__ bed_opens(unsigned char col, unsigned char row) {
    n = stage_at(col, row);
    map_set(col, row, n < BL_STAGE ? BL_BLOOM : n + PETAL_FULL);
    x =((unsigned int)col << 4) | 8;
    i = (row << 4) + 96;
    sfx_play(SFX_BLOOM);
    if (col < first_col) {
        return;
    }
    if (beds < stage_head.beds) {
        ++beds;
        if (gate_no < GATE_BOSS - 1 && stage_head.checkpoints[gate_no] && col >= stage_head.checkpoints[gate_no]) {
            ++beyond;
        }
    }
    if (seeds_fired > ROW_SEEDS) {
        bed_tens = bed_row = 0;
    }
    seeds_fired = 0;
    if (bed_tens < SCORE_BED_MAX / 10) {
        bed_tens += SCORE_BED / 10;
    }
    add_score(bed_tens);
    fx_add(BIT_SCORE | bed_tens, x, i);
    if (++bed_row == ROW_CUE) {
        cue(CUE_ROW);
    }
    if (++beds_unhurt >= BERRY_BEDS) {
        beds_unhurt = 0;
        pick_drop(THING_BERRY, x, i, 0);
    }
    over_bed(col, row);
}

/* ---- What comes with the camera ---- */

void __fastcall__ thing_start(unsigned char kind) {
    x = ((unsigned int)thing_col << 4) | 8;
    switch (kind) {
    case THING_CRATE:
        map_set(thing_col, thing_row, stage_block[SH_NAMED + NB_CRATE]);
        crate_col[crate_next] = thing_col;
        crate_row[crate_next] = thing_row;
        crate_opt[crate_next] = thing_opt;
        crate_hits[crate_next] = CRATE_HITS;
        crate_next = (crate_next + 1) & (CRATES - 1);
        break;
    case THING_BUD:
    case THING_LEAF:
        grow_side = thing_opt;
        n = plant_add(thing_col, thing_row, kind == THING_BUD ? PL_BUD : PL_LEAF);
        if (n) {
            plant_on[n - 1] |= PL_READY;
        }
        break;
    default:
        if (kind <= THING_TIN) {
            pick_drop(kind, x, (thing_row << 4) + 96 + 16, thing_opt);
        } else {
            over_thing(kind);
        }
    }
}

void special_step(void) {
    over_step();
    for (i = 0; i < PICKUPS; ++i) {
        if (pick_kind[i]) {
            pick_step();
        }
    }
}

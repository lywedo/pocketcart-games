/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What the Trim Crew decides, and the five kinds that more than one stage has. The others are in foes2.c and turf.s.
   Two of six slots think in a frame, so each thinks in every third. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "foes.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"

/* A stage's sheet may not have every pose yet; the first one stands in. */
#ifndef POSE_SNIPS_CUT
#define POSE_SNIPS_CUT POSE_SNIPS_WALK
#endif
#ifndef POSE_NIBS_CLIMB
#define POSE_NIBS_CLIMB POSE_NIBS_CRAWL
#endif
#ifndef POSE_NIBS_EAT
#define POSE_NIBS_EAT POSE_NIBS_CRAWL
#endif
#ifndef POSE_NIBS_SLEEP
#define POSE_NIBS_SLEEP POSE_NIBS_CRAWL
#endif
#ifndef POSE_WHIRR_STALL
#define POSE_WHIRR_STALL POSE_WHIRR_LEVEL
#endif
#ifndef POSE_MAGPIE_PERCH
#define POSE_MAGPIE_PERCH POSE_MAGPIE_DIVE
#endif
#ifndef POSE_MAGPIE_CARRY
#define POSE_MAGPIE_CARRY POSE_MAGPIE_DIVE
#endif
#ifndef POSE_SNIPS_BEATEN
#define POSE_SNIPS_BEATEN 0
#define POSE_NIBS_BEATEN 0
#define POSE_ROLLY_BEATEN 0
#define POSE_WHIRR_BEATEN 0
#define POSE_MAGPIE_BEATEN 0
#endif
#ifndef POSE_TOM_BEATEN
#define POSE_TOM_BEATEN 0
#define POSE_HUFF_BEATEN 0
#endif
#ifndef POSE_DRENCHER_BEATEN
#define POSE_DRENCHER_BEATEN 0
#define POSE_EDGER_BEATEN 0
#define POSE_CLIP_BEATEN 0
#endif

#define BEATEN_FOR   9
#define PIECES       5
#define DIPS_DOWN   1          /* what a Whirr does: foe_mem[2] */
#define DIPS_UP      2
#define FLIES_IN     1          /* what a Magpie does: foe_mem[0] */
#define DIVES        2
#define SNATCHED     1          /* foe_mem[2] */
#define GROUND_ROWS  5          /* a perch is above this row */
#define NEAR_X       8
#define NEAR_Y       6
#define CLIMB_HI     2          /* the speed at which a Magpie flies up to a perch */
#define DIVE_LOW     12         /* it aims this far above her feet */
#define DIVE_LEAST   16
#define DIVE_MOST    88
#define WARNS_AT     240        /* place on the screen where a Magpie waits */

unsigned char foe_kind[FOES], foe_st[FOES], foe_t[FOES], foe_hp[FOES], foe_flags[FOES], foe_pic[FOES];
unsigned char foe_face[FOES], foe_opt[FOES], foe_mem[FOES][3];

#pragma bss-name (push, "ZEROPAGE")
unsigned char f, kind, n, m;
unsigned int  x, d;
unsigned char *mem;
#pragma bss-name (pop)

static unsigned char first;

static const unsigned char beaten_pose[] = {
    0, POSE_SNIPS_BEATEN, POSE_NIBS_BEATEN, POSE_ROLLY_BEATEN, POSE_WHIRR_BEATEN, POSE_MAGPIE_BEATEN,
    POSE_TOM_BEATEN, POSE_HUFF_BEATEN, POSE_DRENCHER_BEATEN, POSE_EDGER_BEATEN, POSE_CLIP_BEATEN, 0
};

void where(void) {
    x = foe_xl[f] | ((unsigned int)foe_xh[f] << 8);
}

unsigned char __fastcall__ foe_in(unsigned char col, unsigned char row) {
    static unsigned char i, y, k;
    static unsigned int  at;
    y = (row << 4) + 96;
    at = (unsigned int)col << 4;
    for (i = 0; i < CREW; ++i) {
        k = foe_kind[i];
        if (!k || foe_y[i] <= y || foe_y[i] - foe_tab[FT_HEIGHT + k] >= y + 16) {
            continue;
        }
        d = (foe_xl[i] | ((unsigned int)foe_xh[i] << 8)) + foe_tab[FT_HALF_W + k] - at;
        if (d < 16 + 2 * foe_tab[FT_HALF_W + k]) {
            return 1;
        }
    }
    return 0;
}

unsigned char __fastcall__ foe_harmless(unsigned char slot) {
    return foe_st[slot] == FS_HELD && foe_mem[slot][1] == BUSY_SLEEPS;
}

void __fastcall__ fshot_on_plant(unsigned char shot, unsigned char plant) {
    if (over_shot(shot, plant)) {
        return;
    }
    if (fshot_kind[shot] == FSH_DROP) {
        plant_water(plant);
    } else if (!(plant_on[plant] & PL_READY)) {
        plant_cut(plant);
    }
}

/* ---- Hits ---- */

void beaten(void) {
    kind = foe_kind[f];
    foe_hp[f] = 0;
    foe_st[f] = FS_HELD;
    foe_t[f] = BEATEN_FOR;
    foe_flags[f] |= FF_SAFE;
    foe_pic[f] = beaten_pose[kind];
    where();
    n = foe_tab[FT_SCORE + kind];
    if (hero_on_plant || hero_thrown) {
        n += n;
    }
    add_score(n);
    fx_add(BIT_SCORE | n, x, foe_y[f] - foe_tab[FT_HEIGHT + kind]);
    sfx_play(SFX_BREAK);
    cue(HAPTIC_KO);
}

static void falls_apart(void) {
    where();
    m = foe_y[f] - (foe_tab[FT_HEIGHT + kind] >> 1);
    for (n = 0; n < PIECES; ++n) {
        fx_add(BIT_PIECE, x, m);
    }
    fx_add(BIT_SPRIG, x, m);
    if (kind == FOE_MAGPIE && foe_opt[f]) {
        pick_drop(THING_TIN, x, foe_y[f], foe_opt[f]);
    }
    foe_kind[f] = FOE_NONE;
    over_gone();
}

static void take_hits(void) {
    n = hit_foe[f] & ~HIT_BACK;
    if (n >= foe_hp[f] || pc_switch[SW_ONE_POP]) {
        beaten();
        return;
    }
    foe_hp[f] -= n;
    sfx_play(SFX_HIT);
    cue(HAPTIC_LIGHT);
}

/* ---- Moves that several kinds share ---- */

void __fastcall__ warns(unsigned char frames) {
    foe_st[f] = FS_WARN;
    foe_t[f] = frames;
    where();
    fx_add(BIT_STAR, x, foe_y[f] - foe_tab[FT_HEIGHT + kind] - 6);
    sfx_play(SFX_WARN);
}

void __fastcall__ held(unsigned char why, unsigned char frames) {
    foe_st[f] = FS_HELD;
    foe_t[f] = frames;
    mem[1] = why;
}

unsigned char time_up(void) {
    if (foe_t[f] > EVERY) {
        foe_t[f] -= EVERY;
        return 0;
    }
    foe_t[f] = 0;
    return 1;
}

void face_her(void) {
    where();
    if ((hero_x < x) != foe_face[f]) {
        foe_turn(f);
    }
}

unsigned char meets(void) {
    if (!(foe_bump[f] & BUMP_PLANT)) {
        return 0;
    }
    foe_bump[f] &= ~BUMP_PLANT;
    n = foe_plant[f];
    if (!n || !plant_on[n - 1] || (plant_on[n - 1] & PL_READY)) {
        return 0;
    }
    return n;
}

void __fastcall__ speed_x(unsigned int speed) {
    d = foe_face[f] ? -speed : speed;
    foe_vxl[f] = d;
    foe_vxh[f] = d >> 8;
}

/* The high byte goes in first by itself: cc65 -Oirs loses it in "low | (high << 8)" with fixed places in the table. */
void own_speed(void) {
    d = foe_tab[FT_SPEED_HI + kind];
    d = (d << 8) + foe_tab[FT_SPEED_LO + kind];
    speed_x(d);
}

void __fastcall__ speed_y(unsigned int speed) {
    foe_vyl[f] = speed;
    foe_vyh[f] = speed >> 8;
}

/* ---- The kinds ---- */

static void snips(void) {
    switch (foe_st[f]) {
    case FS_WALK:
        n = foe_bump[f] & BUMP_PLANT ? foe_plant[f] : 0;
        if (n && (plant_on[n - 1] & PL_WHAT) >= PL_BUD) {
            foe_bump[f] = 0;
            foe_st[f] = FS_THROWN;
            speed_y(-BUD_LIFTS_FOE);
            sfx_play(SFX_SPRING);
            return;
        }
        if (meets()) {
            foe_pic[f] = POSE_SNIPS_CUT;
            held(BUSY_CUTS, foe_tab[FT_WAIT + FOE_SNIPS]);
            return;
        }
        if (time_up()) {
            foe_t[f] = FOE_LOOKS_AGAIN;
            face_her();
        }
        return;
    case FS_THROWN:
        if (foe_bump[f] & BUMP_LAND) {
            foe_bump[f] = 0;
            foe_st[f] = FS_WALK;
            if (foe_hp[f] <= 1) {
                beaten();
            } else {
                --foe_hp[f];
                sfx_play(SFX_HIT);
            }
        }
        return;
    case FS_HELD:
        if (time_up()) {
            n = foe_plant[f];
            if (n && plant_on[n - 1] && !(plant_on[n - 1] & PL_READY)) {
                plant_cut(n - 1);
                sfx_play(SFX_WILT);
            }
            foe_pic[f] = POSE_SNIPS_WALK;
            foe_st[f] = FS_WALK;
        }
    }
}

static void nibs(void) {
    if (foe_st[f] == FS_WALK) {
        foe_pic[f] = foe_vyl[f] | foe_vyh[f] ? POSE_NIBS_CLIMB : POSE_NIBS_CRAWL;
        if (meets()) {
            foe_pic[f] = POSE_NIBS_EAT;
            held(BUSY_EATS, foe_tab[FT_WAIT + FOE_NIBS]);
        }
        return;
    }
    if (foe_st[f] != FS_HELD || !time_up()) {
        return;
    }
    if (mem[1] == BUSY_EATS) {
        n = foe_plant[f];
        if (n && plant_on[n - 1]) {
            plant_cut(n - 1);
            foe_pic[f] = POSE_NIBS_SLEEP;
            held(BUSY_SLEEPS, NIBS_SLEEPS);
            return;
        }
    }
    mem[1] = 0;
    foe_st[f] = FS_WALK;
}

/* The engine looks only ahead of an enemy: a leaf level with the edge it falls from is below that. */
unsigned char falls_on(void) {
    if (!(foe_vyl[f] | foe_vyh[f])) {
        return 0;
    }
    where();
    n = plant_at(x >> 4, ((unsigned char)(foe_y[f] - 1) >> 4) - 5);
    return n && !(plant_on[n - 1] & PL_READY);
}

static void rolly(void) {
    if (foe_st[f] == FS_WARN) {
        foe_xl[f] ^= 1;
        if (time_up()) {
            foe_st[f] = FS_WALK;
        }
        return;
    }
    if (foe_st[f] != FS_WALK) {
        return;
    }
    if (mem[0] == NOT_YET) {
        mem[0] = 1;
        warns(foe_tab[FT_WARN + FOE_ROLLY]);
        return;
    }
    if (meets() || falls_on()) {
        plant_cut(n - 1);
        sfx_play(SFX_WILT);
    }
}

static void whirr(void) {
    if (foe_st[f] == FS_WARN) {
        foe_xl[f] ^= 1;
        if (time_up()) {
            foe_st[f] = FS_WALK;
            foe_t[f] = WHIRR_DIP_FRAMES;
            mem[2] = DIPS_DOWN;
            face_her();
            speed_y(WHIRR_DIP_SPEED);
        }
        return;
    }
    if (foe_st[f] == FS_HELD) {
        if (time_up()) {
            foe_pic[f] = POSE_WHIRR_LEVEL;
            foe_st[f] = FS_WALK;
            foe_t[f] = mem[0];
        }
        return;
    }
    if (foe_st[f] != FS_WALK) {
        return;
    }
    if (meets()) {
        plant_cut(n - 1);
        sfx_play(SFX_WILT);
        mem[0] = foe_t[f];
        foe_pic[f] = POSE_WHIRR_STALL;
        held(BUSY_STALLS, WHIRR_STALLS);
        return;
    }
    if (!foe_t[f]) {
        foe_t[f] = foe_tab[FT_WAIT + FOE_WHIRR];
        return;
    }
    if (!time_up()) {
        return;
    }
    if (mem[2] == DIPS_DOWN) {
        mem[2] = DIPS_UP;
        foe_t[f] = WHIRR_DIP_FRAMES;
        speed_y(-WHIRR_DIP_SPEED);
    } else if (mem[2] == DIPS_UP) {
        mem[2] = 0;
        foe_t[f] = foe_tab[FT_WAIT + FOE_WHIRR];
        speed_y(0);
        face_her();
    } else {
        warns(foe_tab[FT_WARN + FOE_WHIRR]);
    }
}

/* ---- Magpie ---- */

/* The highest leaf in the picture: slot + 1. */
static unsigned char find_perch(void) {
    static unsigned char i, best;
    best = 0;
    m = GROUND_ROWS;
    for (i = 0; i < PLANTS; ++i) {
        if (!plant_on[i] || (plant_on[i] & PL_WHAT) >= PL_BUD || plant_row[i] >= m) {
            continue;
        }
        d = ((unsigned int)plant_col[i] << 4) - cam_x;
        if (d < 240) {
            best = i + 1;
            m = plant_row[i];
        }
    }
    return best;
}

/* From here down to her and up again: the bottom of the curve is 64 frames away, or 32 when she is near. */
static void dive(void) {
    face_her();
    n = hero_y - DIVE_LOW;
    n = n > foe_y[f] + DIVE_LEAST ? n - foe_y[f] : DIVE_LEAST;
    if (n > DIVE_MOST) {
        n = DIVE_MOST;
    }
    d = hero_x < x ? x - hero_x : hero_x - x;
    if (d < 96) {
        speed_y((unsigned int)n << 4);
        mem[1] = n + (n >> 1);
    } else {
        speed_y((unsigned int)n << 3);
        mem[1] = (n >> 2) + (n >> 3);
    }
    own_speed();
    mem[0] = DIVES;
    foe_pic[f] = foe_opt[f] ? POSE_MAGPIE_CARRY : POSE_MAGPIE_DIVE;
    foe_st[f] = FS_WALK;
}

/* One step toward the leaf in mem[2]. Gone leaf: it dives from where it is. */
static void fly_in(void) {
    n = mem[2] - 1;
    if (!plant_on[n]) {
        mem[2] = 0;
        dive();
        return;
    }
    where();
    d = ((unsigned int)plant_col[n] << 4) + 8 - x;
    m = plant_row[n] * 16 + 96;
    if (d + NEAR_X < 2 * NEAR_X) {
        foe_vxl[f] = foe_vxh[f] = 0;
        d = 0;
    }
    if ((unsigned char)(m - foe_y[f] + NEAR_Y) < 2 * NEAR_Y) {
        foe_y[f] = m;
        speed_y(0);
        if (!d) {
            mem[2] = 0;
            foe_pic[f] = POSE_MAGPIE_PERCH;
            held(BUSY_PERCHES, foe_tab[FT_WAIT + FOE_MAGPIE]);
        }
        return;
    }
    speed_y(m < foe_y[f] ? -(CLIMB_HI << 8) : CLIMB_HI << 8);
}

static void magpie(void) {
    if (foe_st[f] == FS_WARN) {
        foe_xl[f] ^= 1;
        if (time_up()) {
            foe_st[f] = FS_WALK;
            mem[2] = find_perch();
            if (mem[2]) {
                mem[0] = FLIES_IN;
            } else {
                dive();
            }
        }
        return;
    }
    if (foe_st[f] == FS_HELD) {
        if (time_up()) {
            dive();
        }
        return;
    }
    if (foe_st[f] != FS_WALK) {
        return;
    }
    if (mem[0] == NOT_YET) {
        where();
        if (x - cam_x < WARNS_AT) {
            warns(foe_tab[FT_WARN + FOE_MAGPIE]);
        }
        return;
    }
    if (mem[0] == FLIES_IN) {
        fly_in();
        return;
    }
    d = (foe_vyl[f] | ((unsigned int)(unsigned char)foe_vyh[f] << 8)) - mem[1];
    speed_y(d);
}

static void steals(void) {
    if (foe_mem[f][2] || foe_hp[f] == 0) {
        return;
    }
    foe_mem[f][2] = SNATCHED;
    sfx_play(SFX_TICK);
    cue(HAPTIC_LIGHT);
    foe_pic[f] = POSE_MAGPIE_CARRY;
    if (!tin || pc_switch[SW_FULL_TINS]) {
        return;
    }
    if (tin_n > MAGPIE_TAKES) {
        tin_n -= MAGPIE_TAKES;
    } else {
        tin_n = tin = seed = 0;
    }
}

/* ---- One frame ---- */

static void think(void) {
    kind = foe_kind[f];
    if (!kind || kind >= FOE_KINDS || foe_st[f] == FS_WAIT) {
        return;
    }
    if (!foe_hp[f]) {
        if (time_up()) {
            falls_apart();
        }
        return;
    }
    mem = foe_mem[f];
    if (over_think()) {
        return;
    }
    switch (kind) {
    case FOE_SNIPS:
        snips();
        return;
    case FOE_NIBS:
        nibs();
        return;
    case FOE_ROLLY:
        rolly();
        return;
    case FOE_WHIRR:
        whirr();
        return;
    case FOE_MAGPIE:
        magpie();
    }
}

void foes_think(void) {
    for (f = 0; f < CREW; ++f) {
        if (hit_foe[f] && foe_hp[f] && foe_kind[f]) {
            take_hits();
        }
    }
    if (hero_hit == HH_THIEF) {
        f = hero_hit_by;
        steals();
    } else if (hero_hit == HH_FOE && hero_hit_by < CREW) {
        f = hero_hit_by;
        if (!(foe_flags[f] & FF_FLIES) && foe_st[f] == FS_WALK) {
            foe_turn(f);
            foe_t[f] = FOE_LOOKS_AGAIN;
        }
    }
    f = first;
    if (f < CREW) {
        think();
    }
    f = first + EVERY;
    if (f < CREW) {
        think();
    }
    if (++first == EVERY) {
        first = 0;
    }
}

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The Bellows Kite. It has a home at one wall, swoops out over the mound and back, and hangs there with its rope slack.
   Every third swoop ends at the other wall. What breaks is its winch, and only while the rope is slack. */

#include <string.h>
#include "pcart.h"
#include "boss.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"
#include "washday.h"

#define BK           BOSS_KITE
#define BOX          (FOES - 1)
#define LEGS         (FOES - 2)
#define ROPE_A       (FOES - 3)
#define ROPE_B       (FOES - 4)
#define MIDDLE       128
#define HOME_L       40         /* the right one is as far from the other wall */
#define HOMES_APART  176
#define TURNS_AT     98         /* pixels from home, over the hood */
#define SWOOPS       3
#define HANGS_Y      150
#define WINCH_COL    7
#define WINCH_ROW    1
#define WINCH_X      112
#define WINCH_Y      112
#define WINCH_WIDE   32
#define WINCH_HIGH   16
#define SHUT         0
#define OPEN         2          /* the shut blocks follow the open ones in data/blocks.txt */
#define SHELTER      100        /* below this line the mound keeps the wind off */
#define HURTS_HALF_W 12
#define HURTS_HIGH   36
#define PEG_FIRST    16        /* pixels from home; the next ones: shot-every in data/bosses.txt */
#define PEG_DRIFT    18         /* so far the wind takes one on its way to her head when she stands on the ground */
#define PEG_WARN     20        /* pixels */
#define WINCES       6
#define FALLS_FOR    110
#define FLOOR        192
#define SPLINTERS_UP 5
#define TIN_AT_HALF  SEED_GOURD

#define FLY   0                 /* what box and legs show: POSE_KITE_BOX_, and five more when it is torn */
#define FILL  1
#define BLOW  2
#define SLACK 3
#define WINCE 4
#define TORN  5

static const unsigned char leg_pose[] = {
    POSE_KITE_LEGS_PUMP, POSE_KITE_LEGS_LONG, POSE_KITE_LEGS_SHORT, POSE_KITE_LEGS_HANG, POSE_KITE_LEGS_LONG
};

/* The blocks of the map are the shut ones. */
static void __fastcall__ winch(unsigned char open) {
    j = open;
    for (i = WINCH_COL; i < WINCH_COL + 2; ++i) {
        map_set(i, WINCH_ROW, stage_at(i, WINCH_ROW) - j);
    }
}

void washday_boss_open(void) {
    memset(foe_xh, 0, FOES);
    kite_side = 1;
    kite_y = kite_arc();
    kite_t = boss_tab[BT_WARN + BK];
    part_show(ROPE_A, PART_KITE_ROPE, 0);
    part_show(ROPE_B, PART_KITE_ROPE, 0);
    part_show(LEGS, PART_KITE_LEGS, 0);
    part_show(BOX, PART_KITE_BOX, 0);
    foe_mem[LEGS][0] = HURTS_HALF_W;
    foe_mem[LEGS][1] = HURTS_HIGH;
    kite_place();
}

static void starts(void) {
    boss_st = BS_ATTACK;
    foe_flags[LEGS] = 0;
    weak_w = 0;
    a = hero_x;
    wind_way = WIND_RIGHT;
    if (kite_side) {
        wind_way = WIND_LEFT;
        a = -a;
    }
    peg_at = PEG_FIRST;
    if (hero_y == FLOOR && a >= HOME_L + PEG_DRIFT) {
        peg_at = a - HOME_L - PEG_DRIFT;
    }
    blowing = 1;
    winch(SHUT);
    sfx_play(SFX_GUST);
}

static void hangs(void) {
    kite_far = 0;
    kite_back = 0;
    boss_st = BS_SLACK;
    kite_t = boss_tab[(torn ? BT_REST_B : BT_REST_A) + BK];
    foe_flags[LEGS] = FF_SAFE;
    blowing = 0;
    winch(OPEN);
    weak_x = WINCH_X;
    weak_y = WINCH_Y;
    weak_w = WINCH_WIDE;
    weak_h = WINCH_HIGH;
    sfx_play(SFX_CLANG);
}

/* b = the line it flies to. On its way out it drops pegs at the same places each time, and its wind carries them: one
   falls on the top leaf of its own side, and only on the way to the other wall one falls on that of the other side. */
static void swoops(void) {
    i = torn ? BT_SPEED_B_LO : BT_SPEED_A_LO;
    kite_step = boss_tab[i + BOSSES + BK];
    kite_step = (kite_step << 8) + boss_tab[i + BK];
    pose = BLOW;
    if (kite_back) {
        if (kite_far < kite_step) {
            hangs();
        } else {
            kite_far -= kite_step;
        }
    } else {
        kite_far += kite_step;
        a = kite_far >> 8;
        if (a >= peg_at) {
            peg_at += boss_tab[BT_SHOT_EVERY + BK];
            foe_shoot(LEGS, FSH_PEG, FDIR_DOWN);
            sfx_play(SFX_SHOT);
        } else if (a + PEG_WARN >= peg_at) {
            pose = FILL;
        }
        if (kite_n < SWOOPS - 1) {
            if (a >= TURNS_AT) {
                kite_back = 1;
                ++kite_n;
            }
        } else if (a >= HOMES_APART) {
            kite_n = 0;
            kite_side ^= 1;
            hangs();
        }
    }
    b = kite_arc();
}

static void falls(void) {
    boss_falls(BK);
    kite_t = FALLS_FOR;
    blowing = 0;
    foe_flags[LEGS] = FF_SAFE;
    foe_pic[BOX] = POSE_KITE_BOX_BROKEN;
    for (i = ROPE_B; i <= ROPE_A; ++i) {
        part_show(i, PART_KITE_SCRAP, kite_y);
        foe_pic[i] = POSE_KITE_SCRAP_BELLOWS;
        foe_xl[i] = kite_x;
    }
}

static void take_hits(void) {
    if (!boss_hits) {
        return;
    }
    if (boss_hit_dir != HD_LEVEL) {
        sfx_play(SFX_CLANG);
        return;
    }
    if (boss_hurt() == HURT_LAST) {
        falls();
        return;
    }
    wince = WINCES;
    if (!torn && boss_hp <= boss_tab[BT_HALF + BK]) {
        torn = TORN;
        cue(CUE_BOSS);
        pick_drop(THING_TIN, kite_x, kite_y, TIN_AT_HALF);
    }
}

/* The box drops, two of its legs fly apart, and the winch bursts. */
static void breaks_up(void) {
    a = FALLS_FOR - kite_t;
    if (!(kite_t & 7)) {
        fx_add(BIT_PIECE, WINCH_X + (kite_t & 24), WINCH_Y);
        fx_add(BIT_PUFF, kite_x, kite_y);
        sfx_play(SFX_BREAK);
    }
    kite_y += a >> 4;
    if (kite_y > FLOOR) {
        kite_y = FLOOR;
    }
    a = (a >> 2) - SPLINTERS_UP;
    ++foe_xl[ROPE_A];
    --foe_xl[ROPE_B];
    for (i = ROPE_B; i <= ROPE_A; ++i) {
        foe_y[i] += a;
        if (foe_y[i] > FLOOR) {
            foe_kind[i] = FOE_NONE;
        }
    }
    if (hero_st < HS_HURT && !hero_air) {
        hero_cheer();
    }
    if (!--kite_t) {
        play_next = GO_WON;
    }
}

void washday_boss_step(void) {
    take_hits();
    if (boss_st == BS_DOWN) {
        breaks_up();
        kite_place();
        return;
    }
    pose = FLY;
    if (boss_st == BS_ATTACK) {
        swoops();
    } else {
        if (boss_st == BS_SLACK) {
            pose = SLACK;
            b = HANGS_Y;
        } else {
            b = kite_y;
            if (kite_t == boss_tab[BT_WARN + BK]) {
                boss_warns("  THE KITE");
            }
        }
        if (!--kite_t) {
            starts();
        }
    }
    if (kite_y < b) {
        kite_y += (unsigned char)(b - kite_y + 1) >> 1;
    } else {
        kite_y -= (unsigned char)(kite_y - b + 1) >> 1;
    }
    if (wince) {
        --wince;
        pose = WINCE;
    }
    foe_pic[BOX] = pose + torn;
    foe_pic[LEGS] = leg_pose[pose];
    if ((hero_x < MIDDLE) == kite_side && hero_y > SHELTER) {
        hero_push = 0;
    }
    kite_place();
    boss_x = kite_x;
    boss_w = 0;
}

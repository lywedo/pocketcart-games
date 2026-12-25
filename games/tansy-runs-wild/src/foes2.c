/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What only stage 2 has in its enemies' slots: Straw Tom and Huff, and the kites she rides. */

#include "pcart.h"
#include "engine.h"
#include "foes.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"
#include "washday.h"

#define KITE_RUSH   384         /* 8.8, with a gust */
#define KITE_SEEN   232         /* the engine gives up what is far outside the picture, so a kite waits here */
#define CHEST       12
#define HAT_TURNS   48          /* frames: shots.s */
#define HAT_STEEP   40          /* 1/16 pixel */
#define TOM_SEES    112
#define TOM_NEAR    48
#define TOM_HELPLESS 120
#define HUFF_FAR    128
#define HUFF_ABOVE  40
#define HUFF_BELOW  80
#define HUFF_OPEN   20
#define HUFF_BLOWS  60
#define PUFFS_FROM  16

/* d = how far she is in front of enemy f, whose place is x. More than 255 also when she is behind it. */
static unsigned char far_off(void) {
    where();
    d = foe_face[f] ? x - hero_x : hero_x - x;
    return d >> 8 ? 255 : (unsigned char)d;
}

/* ---- Kites ---- mem[0] is the column of its post. It drifts to and fro, and a gust takes it to the far end. */

static void flies(void) {
    where();
    a = (x - 8) >> 4;
    if (!mem[0]) {
        mem[0] = a;
    }
    b = mem[0];
    m = blowing ? wind_way == WIND_LEFT : foe_face[f];
    if (!m) {
        b += foe_opt[f];
        if (x - cam_x >= KITE_SEEN) {
            b = 0;
        }
    }
    if ((a < b) == m) {
        if (blowing) {
            speed_x(0);
            return;
        }
        m ^= 1;
    }
    foe_face[f] = m;
    if (blowing) {
        speed_x(KITE_RUSH);
    } else {
        own_speed();
    }
}

/* ---- Straw Tom ---- mem[0] is the shot slot of his hat + 1, mem[2] the plant that caught it + 1. */

/* The hat goes where her chest is now, so it can also be sent up at a leaf or down at a sheet. */
static void throws_hat(void) {
    n = foe_shoot(f, FSH_HAT, foe_face[f]);
    if (!n) {
        foe_st[f] = FS_WALK;
        return;
    }
    mem[0] = n--;
    foe_pic[f] = POSE_TOM_BARE;
    held(BUSY_SLEEPS, 0);
    a = 0;
    m = hero_y - CHEST - fshot_y[n];
    if (m >= 128) {
        m = -m;
        a = 1;
    }
    b = m >> 1;
    m = b + (b >> 2);
    if (far_off() >= TOM_NEAR) {
        m >>= 1;
    }
    if (m > HAT_STEEP) {
        m = HAT_STEEP;
    }
    fshot_vy[n] = a ? -m : m;
}

static void tom(void) {
    n = foe_st[f];
    if (n == FS_WALK) {
        foe_pic[f] = POSE_TOM_STAND;
        face_her();
        if (time_up() && !hero_hidden && far_off() < TOM_SEES) {
            foe_pic[f] = POSE_TOM_GRAB;
            warns(foe_tab[FT_WARN + FOE_TOM]);
        }
        return;
    }
    if (n == FS_WARN) {
        if (time_up()) {
            throws_hat();
        }
        return;
    }
    n = mem[0];
    if (n) {
        if (fshot_on[n - 1] && fshot_kind[n - 1] == FSH_HAT) {
            return;
        }
        mem[0] = 0;
    } else if (!time_up()) {
        return;
    }
    n = mem[2];
    if (n && plant_on[n - 1] && !(plant_on[n - 1] & PL_READY)) {
        plant_cut(n - 1);
    }
    mem[2] = 0;
    foe_st[f] = FS_WALK;
    foe_t[f] = foe_tab[FT_WAIT + FOE_TOM];
}

/* A plant that a hat meets on its way out holds it, and its owner stands bare. On its way home the hat shears them. */
unsigned char __fastcall__ washday_shot(unsigned char shot, unsigned char plant) {
    a = shot;
    b = plant;
    if (fshot_kind[a] != FSH_HAT) {
        return 0;
    }
    if (fshot_t[a] >= HAT_TURNS) {
        fshot_on[a] = 1;
        return 0;
    }
    ++a;
    ++b;
    for (i = 0; i < CREW; ++i) {
        if (foe_kind[i] == FOE_TOM && foe_mem[i][0] == a && foe_hp[i]) {
            foe_mem[i][0] = 0;
            foe_mem[i][2] = b;
            foe_pic[i] = POSE_TOM_HELPLESS;
            foe_t[i] = TOM_HELPLESS;
        }
    }
    sfx_play(SFX_SPRING);
    return 1;
}

/* ---- Huff ---- */

static void blows(void) {
    huff_left = foe_face[f];
    huff_blows = EVERY;
    j = far_off();
    i = PUFFS_FROM + ((HUFF_BLOWS - foe_t[f]) << 1);
    fx_add(BIT_PUFF, huff_left ? x - i : x + i, foe_y[f] - 8 + (i >> 2));
    if (j < HUFF_FAR && (unsigned char)(hero_y - foe_y[f] + HUFF_ABOVE) < HUFF_ABOVE + HUFF_BELOW && !shielded()) {
        huff_t = EVERY;
    }
}

static void huff(void) {
    n = foe_st[f];
    if (n == FS_WALK) {
        foe_pic[f] = POSE_HUFF_SHUT;
        face_her();
        if (time_up() && far_off() < HUFF_FAR) {
            foe_pic[f] = POSE_HUFF_FILL;
            warns(foe_tab[FT_WARN + FOE_HUFF]);
        }
        return;
    }
    if (n == FS_WARN) {
        if (foe_t[f] <= HUFF_OPEN) {
            foe_pic[f] = POSE_HUFF_OPEN;
        }
        if (time_up()) {
            foe_pic[f] = POSE_HUFF_BLOW;
            foe_st[f] = FS_SHOOT;
            foe_t[f] = HUFF_BLOWS;
            sfx_play(SFX_GUST);
        }
        return;
    }
    blows();
    if (time_up()) {
        foe_st[f] = FS_WALK;
        foe_t[f] = foe_tab[FT_WAIT + FOE_HUFF];
    }
}

unsigned char washday_think(void) {
    if (kind == FOE_TOM) {
        tom();
    } else if (kind == FOE_HUFF) {
        huff();
    } else if (kind == FOE_KITE) {
        flies();
    } else {
        return 0;
    }
    return 1;
}

void washday_gone(void) {
}

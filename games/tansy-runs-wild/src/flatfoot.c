/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* Old Flatfoot: a machine made of background that rolls from edge to edge, with its seat as a sprite. */

#include "pcart.h"
#include "boss.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"
#include "terraces.h"

/* The order of the parts in art/bosses.mjs. A stage's sheet may have the seat and the puff only. */
#define KIND_SEAT    FOE_PART
#define KIND_PUFF    (FOE_PART + 1)
#ifdef POSE_FLATFOOT_SEAT_UP
#define SEAT_UP      POSE_FLATFOOT_SEAT_UP
#define SEAT_DOWN    POSE_FLATFOOT_SEAT_DOWN
#define SEAT_RATTLE  POSE_FLATFOOT_SEAT_RATTLE
#define SEAT_BUCK    POSE_FLATFOOT_SEAT_BUCK
#define SEAT_BROKEN  POSE_FLATFOOT_SEAT_BROKEN
#define KIND_DUST    (FOE_PART + 2)
#define KIND_CHUNK   (FOE_PART + 3)
#else
#define SEAT_UP      POSE_SEAT_UP
#define SEAT_DOWN    POSE_SEAT_UP
#define SEAT_RATTLE  POSE_SEAT_UP
#define SEAT_BUCK    POSE_SEAT_UP
#define SEAT_BROKEN  POSE_SEAT_UP
#define KIND_DUST    KIND_PUFF
#define KIND_CHUNK   KIND_PUFF
#endif

#define FF           BOSS_FLATFOOT
#define SEAT         (FOES - 1)
#define DUST         (FOES - 2) /* behind the drums; two chunks fly from here when it breaks */
#define CHUNK        (FOES - 3)
#define DUST_LINE    191
#define CHUNK_UP     5          /* pixels a frame at the start, one less every fourth frame */
#define CHUNK_OUT    2
#define WIDE         64
#define LEFT_STOP    0
#define RIGHT_STOP   192
#define DECK         128
#define UNDER        2          /* her feet may sink this far below the deck before its side hurts */
#define FLOOR        192
#define SIDE_IN      3
#define NO_ROOM      20         /* between the machine and the edge of the picture: there it hurls her over itself */
#define OVER_HOP     1536
#define SEAT_FROM    24         /* from the machine's left edge to the weak box */
#define SEAT_WIDE    16
#define SEAT_TOP     102
#define SEAT_HIGH    20
#define SEAT_HALF    8
#define SEAT_TALL    24
#define DUCKS_FOR    6          /* frames the seat stays down after a hit */
#define BUCKS_FOR    30
#define REST_AFTER   30
#define FALLS_FOR    110
#define BUD_COL      7
#define BUD_ROW      5
#define ROOM         72
#define TIN_AT_HALF  SEED_MUSTARD

static unsigned char timer, right, part, ride_t, ride_hits, duck_t, half_done, i, fraction;
static int           speed;
static unsigned int  sum;

void terraces_boss_open(void) {
    boss_w = WIDE;
    timer = boss_tab[BT_WARN + FF];
    band_x = RIGHT_STOP;
    boss_x = RIGHT_STOP;
    part_show(SEAT, KIND_SEAT, DECK);
    foe_face[SEAT] = 1;
    foe_pic[SEAT] = SEAT_RATTLE;
    part_place(SEAT, RIGHT_STOP + WIDE / 2);
}

/* The low bytes and the high bytes of a table lie one after the other. */
static void set_speed(void) {
    i = boss_hp <= boss_tab[BT_HALF + FF] ? BT_SPEED_B_LO : BT_SPEED_A_LO;
    speed = boss_tab[i + FF] | ((unsigned int)boss_tab[i + BOSSES + FF] << 8);
}

static void roll(void) {
    sum = fraction + (unsigned char)speed;
    fraction = sum;
    part = (speed >> 8) + (sum >> 8);
    if (right) {
        band_x += part;
        if (band_x < RIGHT_STOP) {
            return;
        }
        band_x = RIGHT_STOP;
    } else {
        band_x -= part;
        if (band_x > LEFT_STOP) {
            return;
        }
        band_x = LEFT_STOP;
    }
    right ^= 1;
    foe_face[SEAT] ^= 1;
    foe_kind[DUST] = FOE_NONE;
    boss_st = BS_REST;
    timer = boss_tab[(boss_hp <= boss_tab[BT_HALF + FF] ? BT_REST_B : BT_REST_A) + FF];
    sfx_play(SFX_CLANG);
    pc_fx(FX_SHAKE);
}

/* Whatever grows where the machine rolls is flat. */
static void flatten(void) {
    for (i = 0; i < PLANTS; ++i) {
        if (plant_on[i] && (unsigned int)((plant_col[i] << 4) + 12 - band_x) < WIDE + 8) {
            plant_cut(i);
            sfx_play(SFX_WILT);
        }
    }
}

static void bud_comes(void) {
    if (bud_wait < BUD_BY_ITSELF || (band_x < BUD_COL * 16 + 24 && band_x > BUD_COL * 16 - WIDE - 8)) {
        return;
    }
    if (plant_add(BUD_COL, BUD_ROW, PL_BUD | PL_SPRITE)) {
        sfx_play(SFX_SPROUT);
    }
}

static void touch_her(void) {
    if (hero_on_band || hero_y <= DECK + UNDER) {
        return;
    }
    i = hero_st == HS_DUCK ? HERO_DUCK_HEIGHT : HERO_HEIGHT;
    if (hero_y - i >= FLOOR) {
        return;
    }
    if ((unsigned int)(hero_x + hero_w - SIDE_IN - band_x) >= WIDE + 2 * (hero_w - SIDE_IN)) {
        return;
    }
    i = (int)hero_x < band_x + WIDE / 2;
    hero_hurt(i);
    if (hero_st < HS_DOWN && hero_thrown != THROWN_OVER && (i ? band_x < NO_ROOM : band_x > RIGHT_STOP - NO_ROOM)) {
        hero_toss(i ^ 1);
        hero_vy = -OVER_HOP;
        hero_thrown = THROWN_OVER;
        hero_safe = HERO_SAFE_FRAMES;
    }
}

/* She is thrown to the side that has more room, behind the machine if there is any. */
static void bucks(void) {
    boss_st = BS_BUCK;
    timer = BUCKS_FOR;
    ride_t = ride_hits = 0;
    foe_pic[SEAT] = SEAT_BUCK;
    foe_kind[DUST] = FOE_NONE;
    sfx_play(SFX_SPRING);
    cue(CUE_BOSS);
    if (right) {
        i = band_x > ROOM;
    } else {
        i = band_x > RIGHT_STOP - ROOM;
    }
    hero_toss(i);
}

static void falls(void) {
    boss_falls(FF);
    timer = FALLS_FOR;
    foe_pic[SEAT] = SEAT_BROKEN;
    foe_kind[DUST] = FOE_NONE;
}

static void take_hits(void) {
    if (!hero_on_band) {
        return;
    }
    ride_hits += boss_hits;
    switch (boss_hurt()) {
    case HURT_LAST:
        falls();
        return;
    case HURT_SOME:
        duck_t = DUCKS_FOR;
        if (!half_done && boss_hp <= boss_tab[BT_HALF + FF]) {
            half_done = 1;
            cue(CUE_BOSS);
            pick_drop(THING_TIN, boss_x + WIDE / 2, DECK - SEAT_TALL, TIN_AT_HALF);
        }
    }
}

static void ride(void) {
    if (!hero_on_band) {
        ride_t = 0;
        return;
    }
    if (++ride_t >= boss_tab[BT_RIDE + FF] || ride_hits >= boss_tab[BT_HITS + FF]) {
        bucks();
    }
}

/* Two halves of a drum fly apart: up, over and down. */
static void chunks(void) {
    if (!foe_kind[CHUNK]) {
        return;
    }
    part = (FALLS_FOR / 2 - timer) >> 2;
    for (i = CHUNK; i <= DUST; ++i) {
        if (i == CHUNK) {
            part_place(i, foe_xl[i] - CHUNK_OUT);
        } else {
            part_place(i, foe_xl[i] + CHUNK_OUT);
        }
        foe_y[i] += part - CHUNK_UP;
    }
}

static void breaks_up(void) {
    if ((timer & 7) == 0) {
        i = (timer & 0x38) + 4;
        fx_add(BIT_PIECE, boss_x + i, DECK + (timer & 31));
        fx_add(BIT_PUFF, boss_x + WIDE - i, FLOOR - (timer & 31));
        sfx_play(SFX_BREAK);
    }
    if (timer == FALLS_FOR / 2) {
        band_on = 2;
        foe_kind[SEAT] = FOE_NONE;
        part_show(CHUNK, KIND_CHUNK, FLOOR - WIDE / 2);
        part_show(DUST, KIND_CHUNK, FLOOR - WIDE / 2);
        part_place(CHUNK, boss_x + WIDE / 4);
        part_place(DUST, boss_x + 3 * WIDE / 4);
        sfx_play(SFX_BOSS_DOWN);
    }
    chunks();
    if (hero_st < HS_HURT && !hero_air) {
        hero_cheer();
    }
    if (--timer == 0) {
        play_next = GO_WON;
    }
}

void terraces_boss_step(void) {
    if (boss_st == BS_DOWN) {
        breaks_up();
        return;
    }
    take_hits();
    switch (boss_st) {
    case BS_DOWN:
        return;
    case BS_WARN:
        if (timer == boss_tab[BT_WARN + FF]) {
            boss_warns("  FLATFOOT");
        }
        if (--timer == 0) {
            boss_st = BS_MOVE;
        }
        break;
    case BS_MOVE:
        part_show(DUST, KIND_DUST, DUST_LINE);
        foe_face[DUST] = right ^ 1;
        set_speed();
        roll();
        part_place(DUST, right ? band_x - SEAT_HALF : band_x + WIDE + SEAT_HALF);
        ride();
        break;
    case BS_REST:
        if (--timer == 0) {
            boss_st = BS_MOVE;
        }
        ride();
        break;
    case BS_BUCK:
        if (--timer == 0) {
            boss_st = band_x == LEFT_STOP || band_x == RIGHT_STOP ? BS_REST : BS_MOVE;
            timer = REST_AFTER;
        }
        break;
    }
    if (duck_t) {
        --duck_t;
    }
    if (boss_st != BS_BUCK && boss_st != BS_WARN) {
        foe_pic[SEAT] = duck_t ? SEAT_DOWN : SEAT_UP;
    }
    boss_x = band_x;
    part_place(SEAT, band_x + WIDE / 2);
    flatten();
    bud_comes();
    touch_her();
    weak_x = band_x + SEAT_FROM;
    weak_y = SEAT_TOP;
    weak_w = SEAT_WIDE;
    weak_h = SEAT_HIGH;
}

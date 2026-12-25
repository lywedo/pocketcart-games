/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What only stage 2 has besides its enemies: gusts, washing lines that sag, sheets that hide her. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"
#include "washday.h"

#define CHEST       12
#define NOWHERE     0xff
#define SAG_AFTER   40          /* frames on a line */
#define SAG_BY      4           /* pixels: ACT.sag of data/stage-file.mjs */
#define FIRST_CALM  90          /* frames from the edge of a windy place to its first gust */
#define SHOWN_FOR   50          /* the washing knows of a gust this long before it pushes */
#define GUST_SEEDS  8           /* 1/16 pixel */
#define HUFF_PUSH   192         /* 8.8 */
#define HUFF_SEEDS  12
#define PUFF_STEP   4           /* pixels a frame */
#define PUFF_EVERY  3
#define PUFF_LINES  4
#define UNSEEN      2           /* a hero_safe that does not blink */
#define KIND_SUB    (BP_KIND | BP_SUB)

static const unsigned char puff_y[PUFF_LINES] = { 124, 164, 108, 148 };

void washday_open(void) {
    sag[0] = sag[1] = NOWHERE;
}

/* ---- Gusts ---- */

/* The list is read before she is there, so a new wind waits at its column. */
void __fastcall__ washday_thing(unsigned char kind) {
    if (kind == THING_GUST) {
        next_way = thing_opt;
        next_col = thing_col;
    }
}

/* A row of puffs runs across the picture and shows which way it blows. */
static void puffs(void) {
    puff_x += wind_way == WIND_LEFT ? -PUFF_STEP : PUFF_STEP;
    if (puff_x < PUFF_STEP) {
        puff_line = (puff_line + 1) & (PUFF_LINES - 1);
    }
    if (++puff_n >= PUFF_EVERY) {
        puff_n = 0;
        fx_add(BIT_PUFF, cam_x + puff_x, puff_y[puff_line]);
    }
}

static void wind(void) {
    if (next_col && (unsigned char)(hero_x >> 4) >= next_col) {
        next_col = 0;
        wind_way = next_way;
        wind_t = FIRST_CALM;
        blowing = 0;
    }
    gust = 0;
    hero_push = 0;
    foe_push = 0;
    shot_push = 0;
    if (gate_no == GATE_BOSS) {
        gust = blowing;
    } else if (wind_way) {
        --wind_t;
        if (!wind_t) {
            blowing ^= 1;
            wind_t = blowing ? stage_head.wind_on : stage_head.wind_off;
            if (blowing) {
                puff_x = 0;
                sfx_play(SFX_GUST);
            }
        }
        gust = blowing || wind_t < SHOWN_FOR;
    }
    if (blowing) {
        foe_push = stage_head.wind_push;
        shot_push = GUST_SEEDS;
        if (wind_way == WIND_LEFT) {
            foe_push = -foe_push;
            shot_push = -GUST_SEEDS;
        }
        if (hero_air || gate_no == GATE_BOSS) {
            hero_push = foe_push;
        }
        puffs();
    }
    if (huff_t) {
        --huff_t;
        hero_push += huff_left ? -HUFF_PUSH : HUFF_PUSH;
    }
    if (huff_blows) {
        --huff_blows;
        shot_push += huff_left ? -HUFF_SEEDS : HUFF_SEEDS;
    }
}

/* ---- Washing lines ---- */

static unsigned char __fastcall__ line_at(unsigned char col) {
    i = map_prop((unsigned int)col << 4, probe_top) & KIND_SUB;
    return i == (BK_SPECIAL | SUB_LINE) || i == (BK_SPECIAL | SUB_SAG);
}

static void __fastcall__ sags(unsigned char col) {
    if (col != sag[0] && col != sag[1]) {
        map_set(col, sag_row, stage_block[SH_NAMED + NB_SAG]);
    }
}

/* The columns a and b hang now, and no others. */
static void hang(void) {
    for (i = 0; i < 2; ++i) {
        if (sag[i] != NOWHERE && sag[i] != a && sag[i] != b) {
            map_set(sag[i], sag_row, stage_at(sag[i], sag_row));
        }
    }
    if (a != NOWHERE) {
        sags(a);
        if (b != a) {
            sags(b);
        }
    }
    sag[0] = a;
    sag[1] = b;
}

static void tight(void) {
    if (sag[0] != NOWHERE) {
        a = b = NOWHERE;
        hang();
    }
}

static void lines(void) {
    if (hero_air || hero_ride || hero_st >= HS_HURT || (probe_prop & BP_KIND) != BK_SPECIAL) {
        line_t = 0;
        tight();
        return;
    }
    if (line_t < SAG_AFTER) {
        ++line_t;
        return;
    }
    a = (hero_x - HERO_FOOT) >> 4;
    b = (hero_x + HERO_FOOT) >> 4;
    if (!line_at(a) || (a != b && !line_at(b))) {
        if (sag[0] != NOWHERE) {
            hero_y -= SAG_BY;
            tight();
        }
        return;
    }
    if (sag[0] == NOWHERE) {
        sag_row = probe_row;
        hero_y += SAG_BY;
    } else if (a == sag[0] && b == sag[1]) {
        return;
    }
    hang();
}

/* ---- Sheets ---- A hat passes in front of one. */

static void hides(void) {
    hero_hidden = (map_prop(hero_x, hero_y - CHEST) & KIND_SUB) == (BK_SPECIAL | SUB_SHEET);
    if (!hero_hidden || hero_safe) {
        return;
    }
    for (i = 0; i < FSHOTS; ++i) {
        if (fshot_on[i]) {
            hero_safe = UNSEEN;
            return;
        }
    }
}

void washday_step(void) {
    wind();
    if (gate_no != GATE_BOSS) {
        lines();
        hides();
    }
}

void __fastcall__ washday_bed(unsigned char, unsigned char) {
}

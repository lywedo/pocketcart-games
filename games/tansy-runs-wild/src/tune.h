/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* Keep to plain "#define NAME number" lines: tools read them. Speeds and gravity are in 1/256 pixel a frame. */

#ifndef TUNE_H
#define TUNE_H

/* ---- HERO ---- */
#define HERO_HEIGHT       20
#define HERO_DUCK_HEIGHT  12
#define HERO_FOOT         4
#define HERO_RUN          384
#define HERO_RUN_ADD      32
#define HERO_STOP_FRAMES  8
#define HERO_JUMP         1312
#define HERO_RISE_GRAVITY 64
#define HERO_GRAVITY      128
#define HERO_FALL_MAX     1152
#define HERO_EDGE_GRACE   6
#define HERO_EARLY_JUMP   6
#define HERO_CEILING      52
#define HERO_FALLEN       240
#define HERO_HEARTS       4
#define HERO_KNOCK_BACK   24
#define HERO_KNOCK_HOP    512
#define HERO_TOSS         72
#define HERO_TOSS_RUN     768
#define HERO_TOSS_HOP     1280
#define HERO_SAFE_FRAMES  90
#define HERO_SUNK_FRAMES  30
#define HERO_DOWN_FRAMES  48
#define HERO_DOWN_HOP     1024
#define HERO_TRIES        3
#define TRY_FIRST_POINTS  15000
#define TRY_EVERY_POINTS  30000

/* ---- PLANTS ---- Life and lift of each seed's plants are in data/seeds.txt. */
#define PLANT_RULE        1
#define PLANT_GAP         16
#define PLANT_OPEN_FRAMES 10
#define PLANT_WARN_FRAMES 90
#define HINT_WAIT         240
#define HINT_LEAVES       5

/* ---- FOES ---- Health, speed, waits and warnings are in data/foes.txt. */
#define BUD_LIFTS_FOE     1280
#define FOE_LOOKS_AGAIN   60
#define NIBS_SLEEPS       240
#define WHIRR_STALLS      30
#define WHIRR_DIP_FRAMES  48
#define WHIRR_DIP_SPEED   256
#define MAGPIE_TAKES      5
#define CRATE_HITS        3

/* ---- BOSSES ---- Health, speeds, rests and rides are in data/bosses.txt. */
#define BUD_BY_ITSELF     600

/* ---- SCORE ---- */
#define SCORE_BED         50
#define SCORE_BED_MAX     300
#define SCORE_QUILT       500
#define SCORE_HEART       500
#define SCORE_TIME        100
#define SCORE_TIME_STEP   5
#define SCORE_GREEN       2000
#define SCORE_FULL_BLOOM  5000
#define GREEN_PERCENT     70
#define BERRY_BEDS        10
#define BEDS_IN_ALL       112
#define ROW_SEEDS         2

/* ---- DRAW ---- */
#define DRAW_BITS_UNTIL   40
#define DRAW_BITS_LIVE    48

#endif

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "core.h"
#include "tune.h"

#define FOE(kind, hp, speed, wet, baked, cracked, half, points, flags, mind, warn, rest, pal) \
    hp, speed, wet, baked, cracked, half, points, flags, mind, warn, rest, pal
#define HEAT(level, speed, gap, shot) speed, gap, shot
#define RULE(ground, ember, seed) ember, seed
#define GLAZE(name, time, embers, gap) time, embers, gap
#define FIGHT(name, hits, away, look, mark, reach, hold, jerk, jerk_hits, leave, bluff, ants, twice) \
    hits, away, look, mark, reach, hold, jerk, jerk_hits, leave, bluff, ants, twice

const unsigned char foe_stats[8 * FS_BYTES] = {
    FOE(ANT,     1, 10, 60, 180, 60, 3,  2, MF_THIEF,                       MIND_WALK,   0,  0, 1),
    FOE(BEETLE,  2, 12, 30,  60, 30, 6,  5, MF_BIG | MF_THIEF,              MIND_WALK,   0,  0, 1),
    FOE(CRICKET, 2, 10, 60,   0, 60, 5, 10, MF_BIG,                         MIND_SHOOT, 36, 20, 2),
    FOE(MOTH,    1,  9,  0,   0,  0, 5,  6, MF_BIG | MF_THIEF,              MIND_FLY,    0,  0, 2),
    FOE(MOUSE,   1, 32,  1,   0,  1, 5,  8, MF_BIG | MF_THIEF,              MIND_DASH,  50, 48, 1),
    FOE(SNAIL,   3,  5, 40,  90, 40, 7, 10, MF_BIG | MF_BREAK | MF_SHELL,   MIND_WALK,   0,  0, 2),
    FOE(FROG,    2, 20,  0,   0,  0, 6,  8, MF_BIG | MF_THIEF,              MIND_HOP,   12, 50, 2),
    FOE(PINCER,  4, 16, 40,  40, 40, 8, 15, MF_BIG | MF_BREAK,              MIND_SIDE,  40, 20, 1)
};

const unsigned char heat_table[10 * HT_BYTES] = {
    HEAT(0, 16, 90, 150),
    HEAT(1, 16, 80, 140),
    HEAT(2, 17, 75, 130),
    HEAT(3, 18, 70, 120),
    HEAT(4, 18, 64, 110),
    HEAT(5, 19, 60, 100),
    HEAT(6, 20, 56,  90),
    HEAT(7, 20, 52,  85),
    HEAT(8, 21, 48,  80),
    HEAT(9, 22, 44,  75)
};

const unsigned char most_big = 5, most_ants = 3, wave_calm = 240, side_slow = 6, restless_chew = 120;

const unsigned char shot_rule[32] = {
    RULE(FLOOR,        SA_PASS,  SA_PASS),
    RULE(WET,          SA_BAKE,  SA_CLEAR),
    RULE(BAKED,        SA_CRACK, SA_BOUNCE),
    RULE(CRACKED,      SA_SMASH, SA_SMASH),
    RULE(BRICK,        SA_STOP,  SA_STOP),
    RULE(SLANT_A,      SA_TURN,  SA_TURN),
    RULE(SLANT_B,      SA_TURN,  SA_TURN),
    RULE(STREAM_RIGHT, SA_PASS,  SA_PASS),
    RULE(STREAM_DOWN,  SA_PASS,  SA_PASS),
    RULE(STREAM_LEFT,  SA_PASS,  SA_PASS),
    RULE(STREAM_UP,    SA_PASS,  SA_PASS),
    RULE(VENT,         SA_PASS,  SA_PASS),
    RULE(GLAZE_POT,    SA_POT,   SA_POT_LOST),
    RULE(SHARDS,       SA_PASS,  SA_PASS),
    RULE(STAND,        SA_STAND, SA_STAND),
    RULE(KNOB,         SA_STOP,  SA_STOP)
};

const unsigned char step_cost[16] = { 1, 4, 8, 5, 255, 255, 255, 1, 1, 1, 1, 3, 4, 3, 255, 255 };
const unsigned char slack = 1;

const unsigned char pot_tune[PT_BYTES] = { 20, 2, 6, 4, 12, 2, 2, 60, 75, 5, 5, 3, 9, 6 };
const unsigned char jar_tune[JT_BYTES] = { 5, 10, 24, 3, 40 };

const unsigned char glaze_tune[5 * GT_BYTES] = {
    GLAZE(NONE,    0, 0, 0),
    GLAZE(RED,   225, 4, 7),
    GLAZE(BLACK, 225, 0, 0),
    GLAZE(ICE,    90, 0, 0),
    GLAZE(MOON,    0, 0, 0)
};
const unsigned char glaze_back = 25;

const unsigned char seed_speed = 40;
const unsigned char vent_tune[VT_BYTES] = { 60, 60, 180 };

const unsigned char cat_moves[3 * CM_BYTES] = {
    FIGHT(PAW,  21, 60,  0, 50, 2, 70, 20, 3, 2,  0, 4, 0),
    FIGHT(TAIL, 22, 60,  0, 54, 3, 72, 20, 3, 3,  0, 4, 0),
    FIGHT(EYES, 26, 36, 40, 40, 2, 60, 20, 3, 2, 64, 4, 7)
};

const unsigned int score_tune[SC_BYTES] = { 20, 50, 1, 100, 300 };
const unsigned int mend_every = 2000;

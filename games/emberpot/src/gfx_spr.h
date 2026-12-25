/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef GFX_SPR_H
#define GFX_SPR_H

enum { FR_SIDE, FR_SIDE_2, FR_UP, FR_DOWN, FR_SPECIAL, FR_HURT, FOE_FRAMES };
extern const unsigned char * const gfx_foe[];

#define FOE_SETS 5
#define FOE_SET_LIVE 4
extern const unsigned char foe_set_bank[FOE_SETS];
extern const unsigned char foe_set_base[FOE_SETS * 8];
extern unsigned char foe_base[8];

enum { POT_SIDE, POT_SIDE_2, POT_UP, POT_UP_2, POT_DOWN, POT_DOWN_2, POT_BURST, POT_BURST_2, POT_FRAMES };
extern const unsigned char * const gfx_pot[POT_FRAMES];

enum { ONE_EMBER, ONE_EMBER_2, ONE_SEED, ONE_SEED_2, ONE_JAR_TOP, ONE_JAR_FOOT, ONE_LUMP, ONES };
extern const unsigned char one_tile[ONES], one_attr[ONES];

enum {
    EF_SPARK, EF_SPARK_2, EF_PUFF, EF_PUFF_2, EF_CRASH, EF_CRASH_2, EF_SCORCH,
    EF_ARROW_RIGHT, EF_ARROW_DOWN, EF_ARROW_LEFT, EF_ARROW_UP,
    EF_HALO, EF_MARK, EF_PUPIL, EF_STEAM, EF_POINTS_200, EF_POINTS_DOUBLE, EFFECTS
};
extern const unsigned char * const gfx_effect[EFFECTS];

#endif

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SCENE_H
#define SCENE_H

#define BLOCKS 104
extern unsigned char block_tile[BLOCKS * 4], block_pal[BLOCKS];

enum {
    BLK_FLOOR,
    BLK_WET, BLK_WET_2, BLK_BAKED, BLK_BAKED_2, BLK_CRACKED, BLK_BRICK, BLK_SLANT_A, BLK_SLANT_B,
    BLK_RIGHT, BLK_DOWN, BLK_LEFT, BLK_UP,
    BLK_VENT, BLK_VENT_WARN, BLK_VENT_STEAM,
    BLK_POT_RAW, BLK_POT_WARM, BLK_POT_READY,
    BLK_SHARDS,
    BLK_JAR, BLK_JAR_AWAKE, BLK_STAND, BLK_STAND_FOOT,
    BLK_GATE,
    BLK_ART = 32,
    BLK_CAT = 32,
    BLK_CAT_ART = 48
};

/* Added to BLK_CAT. field_row draws up to three blocks in number order, which fixes the order here. */
#define CAT_ARM    0
#define CAT_PAW    3
#define CAT_TAIL_R 0
#define CAT_TAIL_L 6
#define CAT_EYES   12

extern const unsigned char ground_block[16];

enum { DISH_COBALT, DISH_CELADON, DISH_ROAD, DISHES };
enum { PIC_A, PIC_B, PIC_C, PIC_CAT, PICS };
#define PIC_BYTES 616

extern unsigned char load_dish, load_pic, load_tone, load_foes;
void scene_load(void);
void scene_step(void);
void __fastcall__ scene_shake(unsigned char frames);
void __fastcall__ scene_pose(unsigned char pose);

enum { LOOK_PLAIN, LOOK_ICE, LOOK_LAST_WAVE, LOOK_DARK };
void __fastcall__ scene_look(unsigned char look);
void __fastcall__ scene_pot(unsigned char coat);

#define HUD_ROW  2
#define HUD_COL  2
#define HUD_CHAR(c) ((unsigned char)((c) + 0x60))
enum {
    ICON_JAR = 0xc0, ICON_JAR_GONE, ICON_JAR_OUT, ICON_MEND, ICON_LUMP, ICON_LUMP_NONE,
    ICON_GLAZE_RED, ICON_GLAZE_BLACK, ICON_GLAZE_ICE, ICON_GLAZE_MOON,
    ICON_WAVE_DONE, ICON_WAVE_NOW, ICON_WAVE_NEXT,
    ICON_ARROW_RIGHT, ICON_ARROW_DOWN, ICON_ARROW_LEFT, ICON_ARROW_UP,
    ICON_PAW,
    ICON_FOE = 0xd8
};

enum {
    CARD_TITLE, CARD_MARK, CARD_STAGE, CARD_RESULT, CARD_LOST,
    CARD_DISH_1, CARD_DISH_2, CARD_DISH_3, CARD_END_1, CARD_END_2, CARD_END_3,
    CARD_TITLE_LIVE, CARD_PIECE, CARDS
};
/* 0, or how far the words stand to the right of their place, beside a large solid. */
extern unsigned char card_aside;
void __fastcall__ card_load(unsigned char card);
void __fastcall__ card_step(unsigned char card);

#endif

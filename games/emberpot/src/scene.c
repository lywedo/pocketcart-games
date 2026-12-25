/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "pcart.h"
#include "chr.h"
#include "core.h"
#include "scene.h"
#include "gfx_spr.h"

#define FIRST_PPU  0x20
#define SECOND_PPU 0x24
#define FIELD_ROWS 12
#define FIELD_COLS 14
#define HALF_COLOURS 16

enum { PH_SOLID, PH_UPPER, PH_LOWER, PH_FRAMES, PH_HOLD, PH_SEAM, PH_BYTES };
#define PIC_BLOCKS PH_BYTES
#define PIC_PALS   (PIC_BLOCKS + BLOCKS * 4)
#define PIC_UNDER  (PIC_PALS + BLOCKS / 4)

#define SHINE_COLOUR 5
#define SHINE_STEPS  6
#define SHINE_REST   210
#define POT_COLOUR   18
#define COATS        6
#define CARD_CLOCK   0x20

#define ROLL_LEFT   24
#define ROLL_RIGHT  232
#define ROLL_TOP    15
#define ROLL_BOTTOM 129
#define PART_FIRST  4
#define PART_BYTES  4

/* Written by art/make-bg.mjs. */
extern const unsigned char *const pic_at[DISHES * PICS], *const plate_at[DISHES], *const card_at[CARDS];
extern const unsigned char dish_colours[][HALF_COLOURS], shine_colours[][SHINE_STEPS], card_bank[CARDS];
extern const unsigned char sprite_colours[DISHES][HALF_COLOURS];

/* In scene_step.s. */
extern unsigned char step_seen, step_held, step_hold, step_phase, step_shake, step_x;
extern unsigned char step_upper, step_lower, step_upper_mask, step_lower_mask;
extern unsigned char shine[SHINE_STEPS], shine_wait, shine_at, shine_plain;
void bands_load(void);
void bands_show(void);

#pragma bss-name (push, "XBSS")
unsigned char block_tile[BLOCKS * 4], block_pal[BLOCKS];
static unsigned char head[PH_BYTES];
static unsigned char packed[BLOCKS / 4];
#pragma bss-name (pop)

unsigned char load_dish, load_pic, load_tone, load_foes;
unsigned char foe_base[8];

static unsigned char roll_x, roll_y, roll_dir;

/* By direction: right, down, left, up. */
static const unsigned char roll_frame[4] = { POT_SIDE, POT_DOWN, POT_SIDE, POT_UP };

const unsigned char ground_block[16] = {
    BLK_FLOOR, BLK_WET, BLK_BAKED, BLK_CRACKED, BLK_BRICK, BLK_SLANT_A, BLK_SLANT_B,
    BLK_RIGHT, BLK_DOWN, BLK_LEFT, BLK_UP,
    BLK_VENT, BLK_POT_RAW, BLK_SHARDS, BLK_STAND, BLK_FLOOR
};

/* Plain, red, black, ice, moon, gold; plain is the dish's own. */
static const unsigned char coat_colour[COATS] = { 0, 0x15, 0x00, 0x2c, 0x10, 0x28 };

void scene_load(void) {
    static unsigned char row, i, at, bits;
    static const unsigned char *from;

    from = pic_at[(unsigned char)(load_dish * PICS) + load_pic];
    pc_far_copy(head, from, PH_BYTES, PC_FAR1);
    pc_far_copy(block_tile, from + PIC_BLOCKS, BLOCKS * 4, PC_FAR1);
    pc_far_copy(packed, from + PIC_PALS, BLOCKS / 4, PC_FAR1);
    for (i = 0; i < BLOCKS; ++i) {
        if (!(i & 3)) {
            bits = packed[i >> 2];
        }
        block_pal[i] = bits & 3;
        bits >>= 2;
    }
    from += PIC_UNDER;
    at = 1;
    for (row = 0; row < FIELD_ROWS; ++row) {
        pc_far_copy(under + at, from, FIELD_COLS, PC_FAR1);
        from += FIELD_COLS;
        at += 16;
    }
    pc_far_screen(plate_at[load_dish], PC_FAR0, FIRST_PPU);
    pc_far_screen(plate_at[load_dish], PC_FAR0, SECOND_PPU);

    memcpy(pc_pal + HALF_COLOURS, sprite_colours[load_dish], HALF_COLOURS);
    scene_look(LOOK_PLAIN);
    pc_chr(0, head[PH_SOLID]);
    pc_chr(1, CHR_BG_HUD);
    pc_chr(2, CHR_SPR_POT);
    pc_chr(3, CHR_SPR_FX);
    pc_chr(4, foe_set_bank[load_foes]);
    pc_chr(5, foe_set_bank[load_foes] + 1);
    memcpy(foe_base, foe_set_base + (load_foes << 3), sizeof foe_base);

    step_upper = head[PH_UPPER];
    step_lower = head[PH_LOWER];
    step_upper_mask = (head[PH_FRAMES] & 0x0f) - 1;
    step_lower_mask = (head[PH_FRAMES] >> 4) - 1;
    step_hold = load_pic == PIC_CAT ? 0 : head[PH_HOLD];
    step_phase = step_held = step_shake = step_x = 0;
    step_seen = pc_frames;
    bands_load();
}

void __fastcall__ scene_shake(unsigned char frames) {
    step_shake = frames;
}

void __fastcall__ scene_pose(unsigned char pose) {
    step_phase = pose;
    bands_show();
}

void __fastcall__ scene_look(unsigned char look) {
    static unsigned char set;
    set = (unsigned char)(((load_dish << 1) + load_tone) << 2) + look;
    memcpy(pc_pal, dish_colours[set], HALF_COLOURS);
    memcpy(shine, shine_colours[set], SHINE_STEPS);
    /* The console has one shared backdrop: colour 0 of the sprites is the same cell. */
    pc_pal[HALF_COLOURS] = pc_pal[0];
    shine_plain = pc_pal[SHINE_COLOUR];
    shine_at = 0;
    shine_wait = SHINE_REST;
    pc_pal_dirty = 1;
}

void __fastcall__ scene_pot(unsigned char coat) {
    pc_pal[POT_COLOUR] = coat ? coat_colour[coat] : sprite_colours[load_dish][POT_COLOUR - HALF_COLOURS];
    pc_pal_dirty = 1;
}

void __fastcall__ card_load(unsigned char card) {
    pc_screen_off();
    pc_split_begin();
    pc_far_copy(pc_pal, card_at[card], sizeof pc_pal, PC_FAR0);
    pc_pal_dirty = 1;
    pc_chr(0, card_bank[card]);
    pc_chr(1, CHR_BG_HUD);
    pc_chr(2, CHR_SPR_POT);
    roll_x = ROLL_LEFT;
    roll_y = ROLL_TOP;
    roll_dir = DIR_RIGHT;
    pc_far_screen(card_at[card] + sizeof pc_pal, PC_FAR0, FIRST_PPU);
}

/* The pot rolls round the rim of the title's dish, clockwise. */
static void roll(void) {
    static const unsigned char *part;
    static unsigned char n, dx, turned;
    switch (roll_dir) {
    case DIR_RIGHT:
        if (++roll_x == ROLL_RIGHT) {
            roll_dir = DIR_DOWN;
        }
        break;
    case DIR_DOWN:
        if (++roll_y == ROLL_BOTTOM) {
            roll_dir = DIR_LEFT;
        }
        break;
    case DIR_LEFT:
        if (--roll_x == ROLL_LEFT) {
            roll_dir = DIR_UP;
        }
        break;
    default:
        if (--roll_y == ROLL_TOP) {
            roll_dir = DIR_RIGHT;
        }
    }
    part = gfx_pot[roll_frame[roll_dir] + ((unsigned char)pc_frames >> 3 & 1)];
    turned = roll_dir == DIR_LEFT ? SPR_FLIP_H : 0;
    n = part[0];
    part += PART_FIRST;
    pc_oam_begin();
    do {
        dx = turned ? -8 - part[0] : part[0];
        pc_spr(roll_x + dx, roll_y + part[1], part[2], part[3] ^ turned);
        part += PART_BYTES;
    } while (--n);
}

void __fastcall__ card_step(unsigned char card) {
    if (card == CARD_TITLE) {
        pc_chr(0, ((unsigned char)pc_frames & CARD_CLOCK) ? CHR_BG_TITLE + 2 : CHR_BG_TITLE);
        roll();
    }
}

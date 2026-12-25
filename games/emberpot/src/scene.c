/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "pcart.h"
#include "chr.h"
#include "core.h"
#include "scene.h"
#include "sound.h"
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
#define LIVE_WIDER  8
#define KETTLE_END  133
#define ASIDE       5
#define OVERLAY_BYTES 0x340
/* The Cat's sheets without the tiles of the paw and the tail. One solid tail serves both ways. */
#define LIVE_CAT    (CHR_BG_CATLIVE_1 - CHR_BG_CAT_1)
#define TAIL_RIGHT  ((BLK_CAT + CAT_TAIL_R) * 4)
#define TAIL_LEFT   ((BLK_CAT + CAT_TAIL_L) * 4)
#define PART_FIRST  4
#define PART_BYTES  4

/* Written by art/make-bg.mjs. dish_colours and shine_colours lie in PC_FAR0, with the screens. */
extern const unsigned char *const pic_at[DISHES * PICS], *const plate_at[DISHES], *const card_at[CARDS];
extern const unsigned char dish_colours[][HALF_COLOURS], shine_colours[][SHINE_STEPS], card_bank[CARDS];
extern const unsigned char sprite_colours[DISHES][HALF_COLOURS];

/* In scene_step.s. */
extern unsigned char step_seen, step_held, step_hold, step_phase, step_shake, step_x;
extern unsigned char step_upper, step_lower, step_upper_mask, step_lower_mask;
extern unsigned char shine[SHINE_STEPS], shine_wait, shine_at, shine_plain;
void bands_load(void);
void bands_show(void);

/* In live_title.s and live_card.s. Both run at PIECE_RUN, one at a time; the linker names the places in PC_FAR2. */
void title_live(void);
void __fastcall__ piece_live(unsigned char card);
extern const unsigned char _TITLE_LOAD__[], _PIECE_LOAD__[];
extern unsigned char _PIECE_RUN__[];

#pragma bss-name (push, "XBSS")
unsigned char block_tile[BLOCKS * 4], block_pal[BLOCKS];
static unsigned char head[PH_BYTES];
static unsigned char packed[BLOCKS / 4];
#pragma bss-name (pop)

unsigned char load_dish, load_pic, load_tone, load_foes;
unsigned char foe_base[8];

unsigned char roll_x, roll_y, roll_dir, card_aside;
static unsigned char roll_left, roll_right, title_bank;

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
    i = row = 0;
    do {
        bits = packed[row];
        ++row;
        do {
            block_pal[i] = bits & 3;
            bits >>= 2;
            ++i;
        } while (i & 3);
    } while (i != BLOCKS);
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
    at = live ? FOE_SET_LIVE : load_foes;
    pc_chr(4, foe_set_bank[at]);
    pc_chr(5, foe_set_bank[at] + 1);
    memcpy(foe_base, foe_set_base + (at << 3), sizeof foe_base);

    step_upper = head[PH_UPPER];
    step_lower = head[PH_LOWER];
    if (live && load_pic == PIC_CAT) {
        step_upper += LIVE_CAT;
        step_lower += LIVE_CAT;
        if (load_dish == DISH_CELADON) {
            memcpy(block_tile + TAIL_LEFT, block_tile + TAIL_RIGHT, TAIL_LEFT - TAIL_RIGHT);
        }
    }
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
    pc_far_copy(pc_pal, dish_colours[set], HALF_COLOURS, PC_FAR0);
    pc_far_copy(shine, shine_colours[set], SHINE_STEPS, PC_FAR0);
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
    pc_chr(1, CHR_BG_HUD);
    pc_chr(2, CHR_SPR_POT);
    roll_left = ROLL_LEFT;
    roll_right = ROLL_RIGHT;
    card_aside = 0;
    if (live) {
        pc_far_copy(_PIECE_RUN__, card ? _PIECE_LOAD__ : _TITLE_LOAD__, OVERLAY_BYTES, PC_FAR2);
        if (card == CARD_TITLE) {
            card = CARD_TITLE_LIVE;
            roll_left -= LIVE_WIDER;
            roll_right += LIVE_WIDER;
            pc_chr(1, CHR_BG_KETTLE);
            pc_chr(3, CHR_SPR_FX);
            pc_split(KETTLE_END, 0, CHR_BG_HUD);
        } else if (card >= CARD_STAGE && card <= CARD_LOST) {
            card = CARD_PIECE;
            card_aside = ASIDE;
        }
    }
    pc_far_copy(pc_pal, card_at[card], sizeof pc_pal, PC_FAR0);
    pc_pal_dirty = 1;
    title_bank = card_bank[card];
    pc_chr(0, title_bank);
    roll_x = roll_left;
    roll_y = ROLL_TOP;
    roll_dir = DIR_RIGHT;
    pc_far_screen(card_at[card] + sizeof pc_pal, PC_FAR0, FIRST_PPU);
}

static void roll_draw(void) {
    static const unsigned char *part;
    static unsigned char n, dx, turned;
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

/* The pot rolls round the rim of the title's dish, clockwise. */
static void roll(void) {
    switch (roll_dir) {
    case DIR_RIGHT:
        if (++roll_x == roll_right) {
            roll_dir = DIR_DOWN;
        }
        break;
    case DIR_DOWN:
        if (++roll_y == ROLL_BOTTOM) {
            roll_dir = DIR_LEFT;
        }
        break;
    case DIR_LEFT:
        if (--roll_x == roll_left) {
            roll_dir = DIR_UP;
        }
        break;
    default:
        if (--roll_y == ROLL_TOP) {
            roll_dir = DIR_RIGHT;
        }
    }
}

void __fastcall__ card_step(unsigned char card) {
    if (card == CARD_TITLE) {
        pc_chr(0, ((unsigned char)pc_frames & CARD_CLOCK) ? title_bank + 2 : title_bank);
        roll();
        if (live) {
            title_live();
            if (pc_pad_new & (PAD_A | PAD_B)) {
                sfx_play(pc_pad_new & PAD_B ? SFX_EMBER : SFX_HOP);
            }
        } else {
            roll_draw();
        }
    } else if (card_aside) {
        piece_live(card);
    }
}

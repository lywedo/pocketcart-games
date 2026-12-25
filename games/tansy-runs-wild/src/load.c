/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "chr.h"
#include "engine.h"
#include "gen_data.h"
#include "pcart.h"

#define COLUMN      16
#define SCREEN_COLS 16
#define START_COL   3
#define TANSY_AT    96          /* her place on the screen when a stage opens */
#define CAM_BACK    96
#define RING_BEHIND 13          /* columns of the ring left of the camera's */
#define LINE_TOP    96
#define ACT_SOLID   0x80
#define FIRST       0x20        /* the two halves of the picture, for pc_far_screen() */
#define SECOND      0x24

#pragma bss-name (push, "XBSS")
unsigned char stage_block[STAGE_BLOCK];
static const struct load_entry *entry;
static const unsigned char *from;
static const unsigned char *pattern;
static unsigned char i, count, col;
#pragma bss-name (pop)

extern unsigned int  cam_min, cam_max;
extern unsigned char col_next;
void scroll_open(void);
void __fastcall__ things_open(unsigned char first);
void shots_open(void);
void draw_open(void);

static void __fastcall__ take(unsigned int at, unsigned int size) {
    pc_far_copy(stage_block + at, from, size, entry->block_bank);
    from += size;
}

/* The block without its unused room; data/make-data.mjs writes it in this order. */
static void take_block(void) {
    from = entry->block;
    take(0, SB_TL);
    count = stage_block[SH_BLOCKS];
    for (i = 0; i < SB_TABLES; ++i) {
        take(SB_TL + i * SB_BLOCKS, count);
    }
    take(SB_COLS, stage_head.length);
    take(SB_KINDS, *(unsigned int *)(stage_block + SH_END) - SB_KINDS);
}

static void stand_at_gate(unsigned char gate) {
    col = gate == GATE_START || gate == GATE_BOSS ? START_COL : stage_head.checkpoints[gate - 1];
    pattern = stage_block + SB_PATTERNS + ((unsigned int)stage_block[SB_COLS + col] << 3);
    for (i = 0; i < ROW_COUNT && !(stage_block[SB_ACT + pattern[i]] & ACT_SOLID); ++i) {
    }
    hero_x = ((unsigned int)col << 4) + COLUMN / 2;
    hero_y = LINE_TOP + (i << 4);
    hero_xs = hero_ys = 0;
    hero_vx = hero_vy = 0;
}

static void open_camera(void) {
    cam_max = (unsigned int)(stage_head.length - SCREEN_COLS) << 4;
    cam_x = hero_x < TANSY_AT ? 0 : hero_x - TANSY_AT;
    if (cam_x > cam_max) {
        cam_x = cam_max;
    }
    cam_min = cam_x < CAM_BACK ? 0 : cam_x - CAM_BACK;
    col = cam_x >> 4;
    col_next = col < RING_BEHIND ? 0 : col - RING_BEHIND;
}

void __fastcall__ stage_load(unsigned char stage, unsigned char gate) {
    entry = load_tab + stage * 2;
    if (gate == GATE_BOSS) {
        ++entry;
    }
    take_block();
    if (gate != GATE_START && gate != GATE_BOSS && !stage_head.checkpoints[gate - 1]) {
        gate_no = --gate;
    }
    memset(foe_kind, 0, FOES);
    memset(foe_hp, 0, FOES);
    memset(plant_on, 0, PLANTS);
    memset(pick_kind, 0, PICKUPS);
    gust = 0;
    weak_w = 0;

    stand_at_gate(gate);
    open_camera();
    pc_palette(stage_block + SB_PAL);
    pc_chr(0, stage_head.chr_still);
    pc_chr(1, CHR_BG_C_STRIP);
    pc_chr(3, entry->chr_common);
    pc_far_screen(entry->left, entry->left_bank, FIRST);
    pc_far_screen(entry->right, entry->right_bank, SECOND);
    scroll_open();
    /* A crate right before the gate is within her reach from there. */
    things_open(gate == GATE_START || gate == GATE_BOSS ? 0 : stage_head.checkpoints[gate - 1] - 1);
    shots_open();
    draw_open();
}

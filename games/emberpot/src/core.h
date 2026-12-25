/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef CORE_H
#define CORE_H

/* Section 12.2 of SPEC.md gives every array's encoding and its only writer. */

enum {
    G_FLOOR, G_WET, G_BAKED, G_CRACKED, G_BRICK, G_SLANT_A, G_SLANT_B,
    G_RIGHT, G_DOWN, G_LEFT, G_UP,
    G_VENT, G_POT, G_SHARDS, G_STAND, G_KNOB
};

#define CELLS   192
#define NO_CELL 0xff
#define CELL_X(cell) ((unsigned char)(((cell) << 4) + 8))
#define CELL_Y(cell) ((unsigned char)(((cell) & 0xf0) + 40))

extern unsigned char field[CELLS], under[CELLS], special[CELLS];
void field_load(void);
void __fastcall__ field_set(unsigned char cell, unsigned char ground);
void __fastcall__ field_redraw(unsigned char cell);
void field_flush(void);
extern unsigned char field_waiting;

/* Returns 0 and draws nothing when the queue has no room. first 0xFF puts the ground's own blocks back. */
extern unsigned char row_n;
unsigned char __fastcall__ field_row(unsigned char cell, unsigned char first);
extern unsigned char cover_on, cover_x0[2], cover_x1[2], cover_y0[2], cover_y1[2];

extern unsigned char log_n, log_cell[8], log_ground[8];

#define NO_WAY 255
extern unsigned char path_home[CELLS], path_exit[CELLS];
extern unsigned char goal_n, goal_cell[8];
void path_dirty(void);
void __fastcall__ path_step(unsigned char rows);
void path_build_now(void);

#define MOVERS   12
#define FOE_SLOT 2

enum { DIR_RIGHT, DIR_DOWN, DIR_LEFT, DIR_UP, DIR_NONE };
enum { K_ANT, K_BEETLE, K_CRICKET, K_MOTH, K_MOUSE, K_SNAIL, K_FROG, K_PINCER, K_POT, KINDS };
enum { MS_OFF, MS_ENTER, MS_WALK, MS_CHEW, MS_WAIT, MS_DASH, MS_HOP, MS_FLY, MS_BEATEN };

#define MF_BIG   0x01
#define MF_THIEF 0x02
#define MF_BREAK 0x04
#define MF_SHELL 0x08
#define MF_JAR   0x10
#define MF_SLOW  0x20
#define MF_GOLD  0x40
#define MF_BLINK 0x80

#define ME_CENTRE  0x01
#define ME_BLOCKED 0x02
#define ME_TIMER   0x04
#define ME_LANDED  0x08
#define ME_CHEWED  0x10
#define ME_GONE    0x20
#define ME_EDGE    0x40

extern unsigned char m_kind[MOVERS], m_x[MOVERS], m_y[MOVERS], m_sub[MOVERS], m_dir[MOVERS], m_speed[MOVERS];
extern unsigned char m_hp[MOVERS], m_state[MOVERS], m_timer[MOVERS], m_flags[MOVERS], m_ev[MOVERS], m_hit[MOVERS];
extern unsigned char m_next[MOVERS], m_frame[MOVERS], m_z[MOVERS];

void move_all(void);
unsigned char __fastcall__ cell_free(unsigned char cell);
unsigned char __fastcall__ row_load(unsigned char cell);
unsigned char __fastcall__ mover_at(unsigned char cell);
unsigned char __fastcall__ way_best(unsigned char mover);
extern unsigned char slow_x, slow_y, slow_all;

#define SHOTS     8
#define SEED_SHOT 4
#define SF_HEAVY  0x01
#define SF_PIERCE 0x02
#define SF_BACK   0x04

extern unsigned char s_on[SHOTS], s_x[SHOTS], s_y[SHOTS], s_dir[SHOTS], s_flags[SHOTS], s_who[SHOTS];
extern unsigned char fire_flags;
unsigned char __fastcall__ shot_fire(unsigned char mover);
void shots_clear(void);
void shots_step(void);
void touch_step(void);

enum {
    R_BAKE, R_CRACK, R_SMASH, R_POT, R_POT_LOST, R_BOUNCE, R_TURN, R_STAND, R_JAR,
    R_FOE, R_SHELL, R_PLAYER, R_CAT, R_TAKE_JAR, R_TAKE_POT, R_SHARDS
};

/* A shot makes at most one ground and one mover report a frame, a pot two: 8 + 8 + 4. */
#define REPORTS 20
extern unsigned char rep_n, rep_lost;
extern unsigned char rep_what[REPORTS], rep_cell[REPORTS], rep_who[REPORTS], rep_arg[REPORTS];

#define JARS 3
enum { J_HOME, J_CARRIED, J_LOOSE, J_FLYING, J_ON_LID, J_LOST };
extern unsigned char j_state[JARS], j_x[JARS], j_y[JARS], j_who[JARS], j_cell[JARS], j_awake[JARS];

#define EFFECT_ROOM 8
void draw_begin(void);
/* Instead of draw_begin: the effects of the last frame stay asked for. */
void draw_again(void);
void __fastcall__ draw_effect(unsigned char id);
extern unsigned char ef_x, ef_y;
void draw_all(void);
extern unsigned char draw_left_out;

/* 1: the host draws solids, so the pot and the enemies turn. live_kick: the lid jumps for that many frames, up to 7. */
extern unsigned char live, live_kick, live_yaw[MOVERS];
#pragma zpsym("live")
unsigned char live_ready(void);
/* The Cat's paw or tail of this frame, after cat_update. */
void live_cat(void);

#endif

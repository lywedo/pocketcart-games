/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef GAME_H
#define GAME_H

#include "pcart.h"
#include "gfx.h"
#include "sound.h"

#define NF 3
#define NFX 15

#define RA_FLIP 0x40
#define RA_BIG 0x80
#define RA_HIDE 0x20
#define RA_FLIPV 0x80
#define FL_LOW 0x04
#define FL_LIVE 0x08
#define NONE 0xff

#define X_MIN 24
#define X_MAX 232
#define AIR_MIN 32
#define AIR_MAX 224
#define Y_MIN 136
#define Y_MAX 214

#define EV_KO 0x10
#define EV_CLEAR 0x11

#define HAPTIC_BAO_DOWN 0x10
#define HAPTIC_WHIRL 0x11
#define HAPTIC_PAN 0x12
#define HAPTIC_BURST 0x13
#define HAPTIC_STEAM 0x14
#define HAPTIC_FEST 0x15

#define SW_IRON_BAO 0
#define SW_ONE_PUNCH 1
#define SW_BOSS_NOW 2
#define SW_PAN 3
#define SW_ENDLESS 4

#define HP_BAO 96

/* From T_WOK on: the ones who end a stage. */
enum { T_BAO, T_SKEWER, T_TOFU, T_WOK, T_CHILI, T_MOCHI, T_NOODLE, T_COUNT };
enum {
  S_IDLE, S_WALK, S_RUN, S_TAUNT, S_ATK, S_JUMP, S_CHARGE, S_SLAM, S_HURT, S_AIR, S_DOWN, S_GETUP, S_KO,
  S_WIN, S_ENTER
};
enum {
  E_NONE, E_IMPACT, E_SPARK, E_DUST, E_SWEAT, E_DIZZY, E_SHOCK, E_SPLINTER, E_DIGIT, E_GLOW, E_BUN, E_CRATE, E_BIG,
  E_BLAST, E_BURST, E_RING, E_STREAK, E_FLAME, E_PUFF, E_BOMB, E_GO, E_MOTE
};
enum { K_LIGHT, K_HEAVY, K_LAUNCH, K_DOWN, K_TRIP, K_SLAM, K_WHIRL, K_FLING };
enum {
  M_JAB, M_CROSS, M_UPPER, M_KICK, M_SPIN, M_AIRK, M_RUSH, M_SLIDE,
  M_SKP, M_SKK, M_TOJ, M_TOR, M_WK1, M_WK2, M_WK3, M_WKH,
  M_WHIRL, M_TWH, M_WLAND, M_THROW, M_PIN1, M_PIN2, M_PAN, M_EPIN, M_EPAN, M_COUNT
};
enum { G_TITLE, G_CARD, G_FIGHT, G_PAUSE, G_CLEAR, G_WINBAN, G_RESULTS, G_LOSE, G_TRY, G_LEAVE, G_GONE };

extern unsigned char f_on[NF], f_type[NF], f_x[NF], f_xs[NF], f_y[NF], f_z[NF], f_zs[NF];
extern unsigned char f_vx[NF], f_vz[NF], f_jit[NF];
extern unsigned char f_face[NF], f_st[NF], f_t[NF], f_mv[NF], f_frame[NF], f_rattr[NF], f_head[NF], f_pal[NF];
extern unsigned char f_hp[NF], f_freeze[NF], f_flash[NF], f_jug[NF], f_hitm[NF], f_inv[NF];
extern unsigned char f_bnc[NF], f_armor[NF], f_air[NF], f_ko[NF], f_dz[NF], f_fly[NF];
extern unsigned char f_ai[NF], f_ait[NF], f_aty[NF], f_tx[NF];

extern unsigned char fx_t[NFX], fx_age[NFX], fx_x[NFX], fx_xs[NFX], fx_y[NFX], fx_ys[NFX];
extern unsigned char fx_v[NFX], fx_img[NFX], fx_fl[NFX];
extern unsigned char fx_vx[NFX], fx_vy[NFX];

extern unsigned char rnd_shake;
extern unsigned int rng;

extern unsigned char gs, gt, fight_on, left_in_round, tok;
extern unsigned char combo, combo_t, best_combo;
extern unsigned int dmg_taken;
extern unsigned char jobs, jobs2;
extern unsigned char final_ko;

#define J_BAN0 0x01
#define J_BAN1 0x02
#define J_BAR0 0x04
#define J_BAR1 0x08
#define J_BAR2 0x10
#define J_NAMES 0x20
#define J_COMBO 0x40
#define J_MSG 0x80
#define J2_TAG 0x01
#define J2_WINDOW 0x02
#define J2_CRATE 0x04

/* render.s */
void rnd_draw(void);
void __fastcall__ phys_move(unsigned char i);
void fx_step(void);
unsigned char rnd8(void);

/* title.s: the lantern of the title takes the whole sprite list. Open it with the screen off, then tick it. */
void lantern_open(void);
void lantern_tick(void);
void lantern_punch(void);

/* props.s: the posts that pass on a walk, whose colours take palette 1, and the lantern under STAGE CLEAR. */
void post_open(void);
void keep_open(void);
void keep_close(void);

/* stage.c */
#define STAGES 4
enum { GO_NONE, GO_WAIT, GO_ARROW };
extern unsigned char stage, part, go;
void stage_start(void);
void part_clear(void);
void go_arrow(void);
void go_blink(void);
void go_tick(void);

/* fight.c */
void fight_reset(void);
void fight_update(void);
void fight_leave(void);
void fight_win_pose(void);
void shake(unsigned char amp, unsigned char step);
void shake_tick(void);
extern unsigned char shake_amp;
extern unsigned char fi;
#pragma zpsym ("fi")

/* hot.s */
unsigned char __fastcall__ fx_spawn(unsigned char type);
unsigned char __fastcall__ fx_keep(unsigned char type);
extern unsigned char fx_hint;
void __fastcall__ set_st(unsigned char s);
void friction(void);
void clamp_x(void);
unsigned char air_step(void);
void phys(void);
extern unsigned char cr_st[2], cr_col[2], cr_row[2], cr_job[2];

/* weapon.c */
void wpn_clear(void);

/* chain.c */
extern unsigned char sk;
#pragma zpsym ("sk")
extern unsigned char ban_t;
void chain_reset(void);
void chain_stop(void);
void chain_count(void);
void chain_tag(void);
void chain_window(void);

/* hud.s. The banner's text must stay as it is until both rows are on screen. */
void __fastcall__ banner(const char *text);
void banner_off(void);
void __fastcall__ ban_row(unsigned char lower);
/* These write at hud_at, which holds HUD_AT(column, row). hud_put takes tiles from tb, hud_bar draws hud_n tiles. */
#define HUD_AT(col, row) ((unsigned char)((row) * 32 + (col)))
extern unsigned char hud_at, hud_n;
#pragma zpsym ("hud_at")
#pragma zpsym ("hud_n")
void __fastcall__ hud_put(unsigned char n);
void __fastcall__ hud_text(const char *text);
void __fastcall__ hud_bar(unsigned char level);

/* main.c */
extern const char * const names[T_COUNT];
extern const unsigned char bar_tile[5];
extern unsigned char tb[32];
void __fastcall__ pal_backdrop(unsigned char col);
extern unsigned char flash_t, hype, hold_jobs;

#endif

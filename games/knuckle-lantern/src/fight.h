/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */
/* What the fight's own files share: scratch variables, the hit in progress, whirls and weapons. */

#ifndef FIGHT_H
#define FIGHT_H

#include "game.h"
#include "scene.h"

extern unsigned char u, d, e, t, st, mv, k, ci, att, vic, wi;
#pragma zpsym ("u")
#pragma zpsym ("d")
#pragma zpsym ("e")
#pragma zpsym ("t")
#pragma zpsym ("st")
#pragma zpsym ("mv")
#pragma zpsym ("k")
#pragma zpsym ("ci")
#pragma zpsym ("att")
#pragma zpsym ("vic")
#pragma zpsym ("wi")

/* Who caused a blow: an enemy, Bao, or one of his skills, which adds nothing to the chain. */
enum { SRC_ENEMY, SRC_BAO, SRC_SKILL };

/* The hit apply_hit() deals. hs and hc replace its sound and its cue when they are not 0. */
extern unsigned char hk, hd, hy, hdir, bao_src, hs, hc;
extern unsigned char w, tol, jug_max;
#pragma zpsym ("hk")
#pragma zpsym ("hd")
#pragma zpsym ("hy")
#pragma zpsym ("w")
#pragma zpsym ("tol")
extern unsigned char ex, ey, ev, efl, evx, evy;
extern unsigned char buf_a, buf_b, buf_j, air_used;

#define NEG(v) ((v) & 0x80)

/* Cue strengths, weakest first. */
enum { Q_NONE, Q_PICKUP, Q_LIGHT, Q_WHIRL, Q_PAN, Q_HEAVY, Q_SLAM, Q_KO, Q_BURST, Q_STEAM, Q_FEST };
extern unsigned char cue;
#pragma zpsym ("cue")

enum { AI_CLOSE, AI_READY, AI_STRUCK, AI_BACK, AI_FETCH };

void dust(void);
void streak(void);
void face_nearest(void);
void __fastcall__ start_move(unsigned char m);
void apply_hit(void);
void crate_scan(void);
void ai_move(void);
void dizzy_off(void);
extern const unsigned char bit_tab[3];

void fight_clear(void);
void tok_reset(void);
void __fastcall__ spawn(unsigned char from_right);
/* Set by stage.c for a part: the next in the enemy list and how many more are to come. */
extern unsigned char rbase, reinf;
extern unsigned char cr_fx[2], cr_bun, bun_fx;
enum { CR_NONE, CR_STANDS, CR_FLIES, CR_BROKEN, CR_BREAKS, CR_DROPS, CR_SETTLES };

/* stage.c. Tables with one entry a leg; leg is stage * 2 + part. */
#define LEGS 8
#define ARM_PIN 1
#define ARM_PAN 2
#define ARM_CRATE_PIN 4
extern unsigned char leg, part;
extern const unsigned char leg_react[LEGS], leg_cool[LEGS], leg_back[LEGS], leg_fetch[LEGS], leg_dodge[LEGS];
extern const unsigned char leg_arms[LEGS];
/* Leaves an enemy's type in u and his colours in k. */
void __fastcall__ enemy_pick(unsigned char at);

/* chain.c */
void chain_hit(void);
void chain_end(void);
void chain_tick(void);

/* hit.s: can_hit() asks about vic; hit_scan() calls hit_land() for each blow that reaches somebody. */
unsigned char can_hit(void);
void hit_scan(void);
void fighter_clear(void);

/* whirl.c */
void whirl_start(void);
void whirl_step(void);

/* weapon.c. fi is the fighter where a function has no argument. */
#define NW 2
#define FOREVER 0xff
enum { W_NONE, W_GROUND, W_HELD, W_FALL, W_FLY };
extern unsigned char w_st[NW], w_kind[NW], w_hits[NW], w_own[NW], w_t[NW];
extern unsigned char w_x[NW], w_xs[NW], w_y[NW], w_z[NW], w_zs[NW], w_vx[NW], w_vz[NW];
extern unsigned char f_wpn[NF], f_dodge[NF];
#pragma zpsym ("w_st")
#pragma zpsym ("w_kind")
#pragma zpsym ("w_hits")
#pragma zpsym ("w_own")
#pragma zpsym ("w_t")
#pragma zpsym ("w_x")
#pragma zpsym ("w_xs")
#pragma zpsym ("w_y")
#pragma zpsym ("w_z")
#pragma zpsym ("w_zs")
#pragma zpsym ("w_vx")
#pragma zpsym ("w_vz")
#pragma zpsym ("f_wpn")
#pragma zpsym ("f_dodge")
void wpn_stage(void);
/* Puts a new rolling pin in fi's hand if there is a place for one. */
void wpn_pull(void);
void wpn_update(void);
void __fastcall__ wpn_new(unsigned char kind);
void wpn_crate(void);
void wpn_drop(void);
void wpn_wear(void);
void wpn_throw(void);
unsigned char wpn_seek(void);
void wpn_fetch(void);
void __fastcall__ wpn_swing(unsigned char next);

/* wdraw.s: returns 1 when a falling weapon reaches the deck. */
unsigned char __fastcall__ wpn_move(unsigned char i);

#endif

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What the C modules share among themselves. Gameplay may change it freely. */

#ifndef GAME_H
#define GAME_H

#define FONT_FIRST 0x80         /* a letter's tile is its character code plus this */

/* ---- main.c ---- */
#define GO_ON    0              /* what the play loop does next */
#define GO_LOST  1
#define GO_ARENA 2
#define GO_WON   3
#define GO_TITLE 4

extern unsigned char play_next;                     /* GO_ */
extern unsigned int  score;                         /* points / 10 */
extern unsigned char beds, stage_mins, stage_secs;  /* beds planted and time spent in this stage */
extern unsigned char all_beds, all_mins, all_secs;  /* the same of all stages won since the title */
extern unsigned char tries_lost;                    /* since the title */

void frame(void);                                   /* shows the frame, plays the sound and sends the cue */
void __fastcall__ rest(unsigned char frames);
void fade_out(void);
void __fastcall__ cue(unsigned char what);          /* HAPTIC_ or CUE_: the strongest of a frame is sent */
void __fastcall__ add_score(unsigned int tens);

/* ---- hero.c ---- */
#define THROWN_OVER 2                               /* by a machine, over itself: its sides do not stop her */
extern unsigned char hero_thrown;                   /* by a bud, until she lands */
extern unsigned char seeds_fired;                   /* since the last bed */
extern unsigned char shot_barren[SHOTS];            /* this seed cannot take root (PLANT_RULE 1) */

void hero_open(void);
void __fastcall__ hero_hurt(unsigned char left);    /* costs a heart and throws her to the right, or to the left */
void __fastcall__ hero_toss(unsigned char left);    /* a longer throw that costs nothing */
void hero_cheer(void);

/* ---- plants.c ---- */
extern unsigned char leaves_grown;                  /* since the game began; stops at 255 */
extern unsigned char leaf_told;                     /* the first leaf of this stage has been reported */
extern unsigned char grow_side;                     /* LAND_WALL_ of the next leaf */
extern unsigned int  bud_wait;                      /* frames since a bud last came up in an arena */

void plants_open(void);
void __fastcall__ plant_water(unsigned char slot);  /* its full time again */
unsigned char __fastcall__ block_kind(unsigned char col, unsigned char row);    /* BK_ of a block in play */
unsigned char __fastcall__ stage_at(unsigned char col, unsigned char row);      /* the block the stage file has there */

/* ---- foes.c ---- */
unsigned char __fastcall__ foe_in(unsigned char col, unsigned char row);        /* does an enemy stand in this block? */
unsigned char __fastcall__ foe_harmless(unsigned char slot);

/* ---- special.c ---- */
extern unsigned char beds_unhurt;                   /* planted since she was last hit, up to BERRY_BEDS */
extern int           hero_push;                     /* 8.8, added to her way while it is not 0: a stage's wind */

void __fastcall__ special_open(unsigned char again);    /* a stage opens; again: a try was lost, what was kept comes back */
void special_keep(void);                            /* she passes a gate: what is done now stays done */
void __fastcall__ crate_hit(unsigned char col, unsigned char row);
void __fastcall__ bed_opens(unsigned char col, unsigned char row);
void __fastcall__ pick_drop(unsigned char kind, unsigned int x, unsigned char y, unsigned char option);

/* ---- boss.c ---- */
void boss_open(void);

/* ---- hud.c ---- */
void __fastcall__ hud_text(unsigned char x, unsigned char y, const char *text);     /* screen off only */
void __fastcall__ hud_number(unsigned char x, unsigned char y, unsigned int number, unsigned char digits);      /* screen off only */
void __fastcall__ hud_trim(unsigned char y);        /* screen off: one row of the printed border, the lower half when y is odd */
void hud_open(void);                                /* screen off: draws the whole strip */
void __fastcall__ hud_say(const char *text, unsigned char frames);      /* at most 11 letters; 0 frames: until hud_hush() */
void hud_hush(void);

/* ---- story.c: only after over_load(OVER_CARDS) ---- */
void title_show(void);
void intro_show(void);
void card_show(void);                               /* of stage_no */
void results_show(void);
unsigned char over_show(void);                      /* 1: CONTINUE */
void end_show(void);

#endif

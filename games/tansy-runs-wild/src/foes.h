/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What foes.c offers to the enemies that only one stage has. */

#ifndef FOES_H
#define FOES_H

#define EVERY        3          /* frames between two thoughts of one enemy */
#define CREW         (FOES - 1) /* the slots that think */
#define NOT_YET      0          /* mem[0] of an enemy that has just woken */

/* Why an enemy is FS_HELD: mem[1]. A stage's own reasons start at BUSY_OWN. */
#define BUSY_CUTS    1
#define BUSY_EATS    2
#define BUSY_SLEEPS  3          /* she may touch it */
#define BUSY_STALLS  4
#define BUSY_PERCHES 5
#define BUSY_OWN     6

/* The enemy whose turn it is. n, m, x and d are free for a thought, but the helpers change them as they say. */
extern unsigned char f;         /* its slot */
extern unsigned char kind;      /* FOE_ */
extern unsigned char *mem;      /* foe_mem[f] */
extern unsigned char n, m;
extern unsigned int  x, d;
#pragma zpsym ("f")
#pragma zpsym ("kind")
#pragma zpsym ("mem")
#pragma zpsym ("n")
#pragma zpsym ("m")
#pragma zpsym ("x")
#pragma zpsym ("d")

void where(void);                                   /* x = its place */
void __fastcall__ warns(unsigned char frames);      /* FS_WARN with star and sound. Changes x */
void __fastcall__ held(unsigned char why, unsigned char frames);        /* FS_HELD */
unsigned char time_up(void);                        /* counts foe_t[f] down; 1 in the thought in which it runs out */
void face_her(void);                                /* changes x */
unsigned char meets(void);                          /* n = the plant it has run into, slot + 1; 0 when it can harm none */
unsigned char falls_on(void);                       /* the same for a plant under it while it falls */
void __fastcall__ speed_x(unsigned int speed);      /* 8.8, the way it faces. Changes d */
void own_speed(void);                               /* the same with the speed of its kind in data/foes.txt */
void __fastcall__ speed_y(unsigned int speed);      /* 8.8, down */
void beaten(void);                                  /* score, pose and the frames before it falls apart. Changes n, x */

#endif

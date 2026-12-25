/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The code that takes turns at $6000. notes/gameplay.md says how to work in a piece and what it may use. */

#ifndef OVER_H
#define OVER_H

#define OVER_CARDS  0
#define OVER_STAGES 1           /* plus the stage's number */

void __fastcall__ over_load(unsigned char piece);   /* the code from the far bank, every variable of the piece at 0 */

/* The way from home into the piece that is there. The names below stand behind these in the order of over.s. */
void over_open(void);                               /* a stage or an arena opens: gate_no says which */
void over_step(void);                               /* every frame, before the pickups */
void __fastcall__ over_thing(unsigned char kind);   /* a THING_ that home does not know; thing_col, thing_row, thing_opt */
void __fastcall__ over_bed(unsigned char col, unsigned char row);                       /* a bed has opened and counted */
unsigned char over_think(void);                     /* foes.h: before home's own thought. 1: that was all */
unsigned char __fastcall__ over_shot(unsigned char shot, unsigned char plant);          /* an enemy's shot met a plant. 1: that was all */
void over_gone(void);                               /* foes.h: a beaten enemy has just fallen apart */
void over_boss_open(void);                          /* boss.h: the arena is loaded, boss_st is BS_WARN */
void over_boss_step(void);                          /* boss.h: every frame of the arena */

/* Stage 1: special1.c, flatfoot.c */
void terraces_open(void);
void terraces_step(void);
void __fastcall__ terraces_thing(unsigned char kind);
void __fastcall__ terraces_bed(unsigned char col, unsigned char row);
unsigned char terraces_think(void);
unsigned char __fastcall__ terraces_shot(unsigned char shot, unsigned char plant);
void terraces_gone(void);
void terraces_boss_open(void);
void terraces_boss_step(void);

/* Stage 2: foes2.c, special2.c, kite.c */
void washday_open(void);
void washday_step(void);
void __fastcall__ washday_thing(unsigned char kind);
void __fastcall__ washday_bed(unsigned char col, unsigned char row);
unsigned char washday_think(void);
unsigned char __fastcall__ washday_shot(unsigned char shot, unsigned char plant);
void washday_gone(void);
void washday_boss_open(void);
void washday_boss_step(void);

/* Stage 3: turf.s, statue.s, special3.c, thebaron.s */
void lawn_open(void);
void lawn_step(void);
void __fastcall__ lawn_thing(unsigned char kind);
void __fastcall__ lawn_bed(unsigned char col, unsigned char row);
unsigned char lawn_think(void);
unsigned char __fastcall__ lawn_shot(unsigned char shot, unsigned char plant);
void lawn_gone(void);
void lawn_boss_open(void);
void lawn_boss_step(void);

#endif

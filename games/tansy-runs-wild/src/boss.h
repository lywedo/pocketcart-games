/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What boss.c offers to flatfoot.c, kite.c and thebaron.s. */

#ifndef BOSS_H
#define BOSS_H

#define HURT_NOT  0
#define HURT_SOME 1
#define HURT_LAST 2             /* boss_hp is 0 now; what follows is the boss's own */

void __fastcall__ part_place(unsigned char slot, int x);                /* foe_x of a part */
void __fastcall__ part_show(unsigned char slot, unsigned char part, unsigned char y);   /* harmless, not hit by seeds, pose 0 */
void __fastcall__ boss_warns(const char *name);     /* for the first frame of BS_WARN; at most 10 letters */
unsigned char boss_hurt(void);                      /* takes boss_hits off boss_hp and returns HURT_ */
void __fastcall__ boss_falls(unsigned char boss);   /* BS_DOWN with sound, score and event; boss: a BOSS_ number */

#endif

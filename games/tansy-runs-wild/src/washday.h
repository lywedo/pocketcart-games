/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The last include of every C file of stage 2: from here on its code, tables and variables go to the stage's piece. */

#pragma code-name ("STAGE2")
#pragma rodata-name ("STAGE2")
#pragma data-name ("STAGE2")
#pragma bss-name ("STAGE2BSS")

#define WIND_RIGHT  1           /* wind_way, and the option of a THING_GUST; 0 is calm */
#define WIND_LEFT   2

/* In the zero page: washday.s */
extern unsigned char wind_way, blowing;             /* where the wind goes in this place; a gust pushes now */
extern unsigned char huff_t, huff_blows, huff_left; /* frames of a Huff's wind on her, on the seeds; its way */
extern unsigned char next_way, next_col, puff_x, puff_n, puff_line, line_t, sag_row, sag[2];
extern unsigned int  wind_t;
extern unsigned char i, j, a, b;                    /* free for every function that calls none of this stage's own */
extern unsigned char kite_t, kite_side, kite_back;  /* the boss's: its clock, its wall (1: right), on the way back */
extern unsigned char kite_n, kite_x, kite_y;        /* swoops from this wall, its middle, the line of its feet */
extern unsigned int  kite_far, kite_step;           /* 8.8: from its wall, a frame */
extern unsigned char peg_at, pose, torn, wince;     /* where the next peg falls, in pixels from its wall */

unsigned char shielded(void);   /* a plant stands between enemy f and her, and the wind wears it out. Changes i */
unsigned char kite_arc(void);   /* sets kite_x by kite_far and returns the line of its feet there */
void kite_place(void);          /* every part of the boss by kite_x and kite_y */

#pragma zpsym ("wind_way")
#pragma zpsym ("blowing")
#pragma zpsym ("huff_t")
#pragma zpsym ("huff_blows")
#pragma zpsym ("huff_left")
#pragma zpsym ("next_way")
#pragma zpsym ("next_col")
#pragma zpsym ("puff_x")
#pragma zpsym ("puff_n")
#pragma zpsym ("puff_line")
#pragma zpsym ("line_t")
#pragma zpsym ("sag_row")
#pragma zpsym ("sag")
#pragma zpsym ("wind_t")
#pragma zpsym ("i")
#pragma zpsym ("j")
#pragma zpsym ("a")
#pragma zpsym ("b")
#pragma zpsym ("kite_t")
#pragma zpsym ("kite_side")
#pragma zpsym ("kite_back")
#pragma zpsym ("kite_n")
#pragma zpsym ("kite_x")
#pragma zpsym ("kite_y")
#pragma zpsym ("kite_far")
#pragma zpsym ("kite_step")
#pragma zpsym ("peg_at")
#pragma zpsym ("pose")
#pragma zpsym ("torn")
#pragma zpsym ("wince")

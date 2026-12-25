/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The last include of every C file of stage 3: from here on its code, tables and variables go to the stage's piece. */

#pragma code-name ("STAGE3")
#pragma rodata-name ("STAGE3")
#pragma data-name ("STAGE3")
#pragma bss-name ("STAGE3BSS")

/* In the zero page: lawn.s */
extern unsigned char crack;                         /* the number of the cracked block */
extern unsigned char statue_col, statue_row;        /* 0: none stands there */
#pragma zpsym ("crack")
#pragma zpsym ("statue_col")
#pragma zpsym ("statue_row")

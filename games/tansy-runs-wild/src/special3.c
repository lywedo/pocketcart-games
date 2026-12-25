/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What only stage 3 has besides its enemies. The cracks and the statue itself are in statue.s. */

#include "pcart.h"
#include "engine.h"
#include "gen_data.h"
#include "over.h"
#include "lawn.h"

void lawn_open(void) {
    crack = stage_block[SH_NAMED + NB_CRACK];
}

void __fastcall__ lawn_thing(unsigned char kind) {
    if (kind == THING_STATUE) {
        statue_col = thing_col;
        statue_row = thing_row;
    }
}

void __fastcall__ lawn_bed(unsigned char, unsigned char) {
}

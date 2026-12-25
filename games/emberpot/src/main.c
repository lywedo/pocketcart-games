/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

unsigned char state, stage;

/* From the first stage until the title is due again. */
static void game_run(void) {
    static unsigned char fresh;

    fresh = 1;
    game_new();
    if (!(stage % DISH_STAGES)) {
        dish_card_run();
    }
    stage_card_run();
    while (stage_begin()) {
        if (fresh) {
            fresh = 0;
            tell(EV_START);
        }
        while (state == ST_PLAY || state == ST_PAUSE) {
            play_frame();
        }
        if (state == ST_LOST) {
            if (!lost_run()) {
                return;
            }
            fresh = 1;
            game_new();
            continue;
        }
        result_run();
        if (++stage == STAGES) {
            ending_run();
            return;
        }
        if (!(stage % DISH_STAGES)) {
            if (mends < pot_tune[PT_MENDS_MAX]) {
                ++mends;
            }
            dish_card_run();
        }
        stage_card_run();
    }
}

void main(void) {
    snd_init();
    live = live_ready();
    for (;;) {
        stage = 0;
        title_run();
        game_run();
    }
}

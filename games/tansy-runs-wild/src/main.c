/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The flow: title, stages, gates, tries, pause; and the order of one frame. */

#include <string.h>
#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"

#define SECOND      60
#define PALETTE      32
#define DARKEST      0x0f
#define FADE_STEPS   4
#define FADE_FRAMES  4
#define SAY_FRAMES   90
#define TITLE_HELD   60         /* frames of Select that leave a paused game */
#define PAUSE_HEARD  15         /* frames: a paused driver plays no effect either */
#define LOST_HEARD   40         /* frames in the dark, for the last note of the song */
#define TRIES_MOST   9
#define TRIES_COUNTED 99
#define SCORE_TOP    0xffff
#define LAST_TRY_AT  60000u
#define CUE_AGAIN    6
#define CUES_OWN     CUE_LEAF
#define CUES_COMMON  9
#define CHECKPOINTS  2

unsigned char screen_id;
unsigned char stage_no, gate_no;
unsigned char play_next;
unsigned int  score;
unsigned char beds, stage_mins, stage_secs;
unsigned char all_beds, all_mins, all_secs, tries_lost;

#pragma bss-name (push, "XBSS")
static unsigned char pal_was[PALETTE];
#pragma bss-name (pop)

static unsigned char ticks, i, col, held, told;
static unsigned int  next_try;
static unsigned char cue_now, cue_rank, cue_last, cue_wait;
static const unsigned char *pattern;

/* The common cues from 0, then the game's own from CUE_LEAF. */
static const unsigned char ranks[] = { 0, 1, 0, 6, 9, 8, 3, 11, 7, 2, 5, 4, 10, 12 };

void __fastcall__ cue(unsigned char what) {
    i = ranks[what < CUES_OWN ? what : what - CUES_OWN + CUES_COMMON];
    if (i > cue_rank && (what != cue_last || !cue_wait)) {
        cue_rank = i;
        cue_now = what;
    }
}

void frame(void) {
    if (cue_wait) {
        --cue_wait;
    }
    if (cue_now) {
        pc_haptic(cue_now);
        cue_last = cue_now;
        cue_wait = CUE_AGAIN;
        cue_now = cue_rank = 0;
    }
    pc_frame();
    snd_update();
}

void __fastcall__ rest(unsigned char frames) {
    while (frames) {
        frame();
        --frames;
    }
}

static void darker(void) {
    for (i = 0; i < PALETTE; ++i) {
        pc_pal[i] = pc_pal[i] < 0x10 ? DARKEST : pc_pal[i] - 0x10;
    }
    pc_pal_dirty = 1;
}

void fade_out(void) {
    for (held = 0; held < FADE_STEPS; ++held) {
        darker();
        rest(FADE_FRAMES);
    }
}

void __fastcall__ add_score(unsigned int tens) {
    score += tens;
    if (score < tens) {
        score = SCORE_TOP;
    }
    if (score >= next_try) {
        next_try = next_try < LAST_TRY_AT ? next_try + TRY_EVERY_POINTS / 10 : SCORE_TOP;
        if (tries < TRIES_MOST) {
            ++tries;
        }
        sfx_play(SFX_TRY);
    }
}

/* ---- One frame of play ---- */

static void play_frame(void) {
    hero_step();
    shots_step();
    things_step();
    foes_think();
    foes_move();
    special_step();
    boss_step();
    hits_step();
    plants_step();
    scroll_step();
    draw_all();
    hud_step();
    frame();
}

/* Ties the ribbon on the gate in column col. */
static void ribbon(void) {
    pattern = stage_block + SB_PATTERNS + ((unsigned int)stage_block[SB_COLS + col] << 3);
    for (i = 0; i < ROW_COUNT; ++i) {
        if (pattern[i] == BL_CHECK) {
            map_set(col, i, BL_CHECK_ON);
        }
    }
}

static void pass_gates(void) {
    if (screen_id != SC_PLAY || hero_st >= HS_HURT) {
        return;
    }
    i = hero_x >> 4;
    if (i >= stage_head.gate) {
        play_next = GO_ARENA;
        return;
    }
    if (gate_no >= CHECKPOINTS) {
        return;
    }
    col = stage_head.checkpoints[gate_no];
    if (!col || i < col) {
        return;
    }
    ++gate_no;
    ribbon();
    if (hearts < HERO_HEARTS) {
        ++hearts;
    }
    special_keep();
    hud_say("CHECKPOINT", SAY_FRAMES);
    sfx_play(SFX_GATE);
    pc_event(EV_GATE);
    pc_fx(FX_GATE);
}

static void count_time(void) {
    if (++ticks < SECOND) {
        return;
    }
    ticks = 0;
    if (++stage_secs == 60) {
        stage_secs = 0;
        if (stage_mins < 99) {
            ++stage_mins;
        }
    }
}

static void pause_game(void) {
    memcpy(pal_was, pc_pal, PALETTE);
    darker();
    sfx_play(SFX_PAUSE);
    hud_say("PAUSE", 0);
    held = 0;
    col = PAUSE_HEARD;
    do {
        if (col && !--col) {
            snd_pause(1);
        }
        hud_step();
        frame();
        if (pc_pad & PAD_SELECT) {
            if (++held == TITLE_HELD) {
                play_next = GO_TITLE;
            }
        } else {
            held = 0;
        }
    } while (play_next == GO_ON && !(pc_pad_new & PAD_START));
    pc_palette(pal_was);
    snd_pause(0);
    hud_hush();
}

/* The room stands still while it grows light, and the strip fills in. */
static void fade_in(void) {
    memcpy(pal_was, pc_pal, PALETTE);
    for (held = FADE_STEPS * FADE_FRAMES + FADE_FRAMES; held; --held) {
        if ((held & (FADE_FRAMES - 1)) == 0) {
            pc_palette(pal_was);
            for (col = held / FADE_FRAMES - 1; col; --col) {
                darker();
            }
        }
        scroll_step();
        draw_all();
        if (!pc_ppu_mask) {
            pc_screen_on();
        }
        hud_step();
        frame();
    }
}

/* ---- Rooms ---- again: a try was lost */

static void __fastcall__ open_room(unsigned char again) {
    screen_id = 0;
    pc_screen_off();
    over_load(OVER_STAGES + stage_no);
    stage_load(stage_no, gate_no);
    hearts = HERO_HEARTS;
    hero_open();
    plants_open();
    special_open(again);
    over_open();
    boss_open();
    hud_open();
    if (gate_no != GATE_START && gate_no != GATE_BOSS) {
        col = stage_head.checkpoints[gate_no - 1];
        ribbon();
    }
    music_play(stage_head.song);
    if (gate_no == GATE_BOSS) {
        foes_move();
    }
    fade_in();
    screen_id = gate_no == GATE_BOSS ? SC_ARENA : SC_PLAY;
    play_next = GO_ON;
}

static void play_room(void) {
    while (play_next == GO_ON) {
        play_frame();
        pass_gates();
        count_time();
        if ((pc_pad_new & PAD_START) && hero_st < HS_DOWN) {
            pause_game();
        }
    }
    fade_out();
}

static void take_cards(void) {
    pc_screen_off();
    over_load(OVER_CARDS);
}

static void fresh_bag(void) {
    tries = HERO_TRIES;
    score = 0;
    next_try = TRY_FIRST_POINTS / 10;
    seed = tin = tin_n = 0;
    pc_event(EV_START);
}

static void fresh_stage(void) {
    beds = 0;
    stage_mins = stage_secs = ticks = 0;
    leaf_told = 0;
}

/* Plays a stage until it is won: 1. Or back to the title: 0. */
static unsigned char play_stage(void) {
    static unsigned char again;
    fresh_stage();
    again = 0;
    for (;;) {
        open_room(again);
        if (gate_no == GATE_BOSS) {
            pc_event(EV_ARENA);
        }
        play_room();
        again = 0;
        switch (play_next) {
        case GO_WON:
            return 1;
        case GO_TITLE:
            return 0;
        case GO_ARENA:
            gate_no = GATE_BOSS;
            break;
        case GO_LOST:
            pc_event(EV_TRY_LOST);
            cue(CUE_TRY);
            rest(LOST_HEARD);
            if (tries_lost < TRIES_COUNTED) {
                ++tries_lost;
            }
            again = 1;
            if (--tries) {
                break;
            }
            pc_event(EV_LOSE);
            take_cards();
            if (!over_show()) {
                return 0;
            }
            fresh_bag();
            fresh_stage();
            gate_no = GATE_START;
            again = 0;
        }
    }
}

/* The cheat that picks a stage also plays the stages behind the last finished one. */
static unsigned char is_last(void) {
    return stage_no == STAGES - 1 || (stage_no == LAST_STAGE && !pc_switch[SW_PICK_STAGE]);
}

static void add_up(void) {
    all_beds += beds;
    all_mins += stage_mins;
    all_secs += stage_secs;
    if (all_secs >= 60) {
        all_secs -= 60;
        ++all_mins;
    }
    if (all_mins > 99) {
        all_mins = 99;
    }
}

static void play_game(void) {
    leaves_grown = 0;
    all_beds = all_mins = all_secs = tries_lost = 0;
    fresh_bag();
    if (!told && !stage_no && gate_no == GATE_START) {
        told = 1;
        intro_show();
    }
    for (;;) {
        card_show();
        if (!play_stage()) {
            return;
        }
        take_cards();
        add_up();
        results_show();
        if (is_last()) {
            end_show();
            return;
        }
        ++stage_no;
        gate_no = GATE_START;
    }
}

void main(void) {
    snd_init();
    for (;;) {
        take_cards();
        title_show();
        play_game();
    }
}

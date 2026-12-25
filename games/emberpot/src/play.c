/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"
#include "profile.h"

#define BUSY_REPORTS 2
#define BUSY_CELLS   4
#define HINT_STAGES  2
#define HINT_AT      1200
#define HUSH_TIME    17

#define TOLD   8
#define PANELS 4
#define NO_PANEL 0

#define EFFECTS_KEPT 6
#define EFFECT_TIME  12
#define EFFECT_TURN  6
#define POINTS_TIME  40

unsigned int score;
unsigned char stage_over, end_wait, jars_then;

static unsigned char baked, returned;
static unsigned int next_mend;

#pragma bss-name (push, "ZEROPAGE")
unsigned char ef_id, ef_cell, best_cue;
static unsigned char fx_n, i, what, cell, who, arg;
#pragma bss-name (pop)

#pragma bss-name (push, "XBSS")
static unsigned int clock;
static unsigned char hinted, base_look;
static unsigned char told[TOLD], told_at, told_n;
static unsigned char panels[PANELS], panel_at, panel_n;
static unsigned char fx_id[EFFECTS_KEPT], fx_x[EFFECTS_KEPT], fx_y[EFFECTS_KEPT], fx_time[EFFECTS_KEPT];
static unsigned char fx_next;
#pragma bss-name (pop)

static const unsigned char cue_code[CQS] = {
    0, HAPTIC_LIGHT, CUE_BAKE, CUE_SMASH, HAPTIC_PICKUP, HAPTIC_KO, HAPTIC_HURT, CUE_TAKEN, CUE_BROKEN,
    CUE_MENDED, HAPTIC_WIN, HAPTIC_BOSS, CUE_SLAP
};

static void effects_start(void) {
    for (i = 0; i != EFFECTS_KEPT; ++i) {
        fx_time[i] = 0;
    }
    fx_next = fx_n = 0;
}

void effect_keep(void) {
    static unsigned char at;
    at = fx_next;
    if (!fx_time[at]) {
        ++fx_n;
    }
    fx_id[at] = ef_id;
    fx_x[at] = ef_x;
    fx_y[at] = ef_y;
    fx_time[at] = ef_id >= EF_POINTS_200 ? POINTS_TIME : EFFECT_TIME;
    if (++at == EFFECTS_KEPT) {
        at = 0;
    }
    fx_next = at;
}

void effect_cell(void) {
    ef_x = CELL_X(ef_cell);
    ef_y = CELL_Y(ef_cell);
    effect_keep();
}

/* The first three drawings have a second one, which EF_ puts right behind them. */
static void effects_draw(void) {
    i = EFFECTS_KEPT;
    do {
        --i;
        arg = fx_time[i];
        if (arg) {
            --arg;
            fx_time[i] = arg;
            if (!arg) {
                --fx_n;
            }
            what = fx_id[i];
            cell = fx_y[i];
            if (what < EF_SCORCH) {
                if (arg < EFFECT_TURN) {
                    ++what;
                }
            } else if (arg & 1) {
                --cell;
                fx_y[i] = cell;
            }
            ef_x = fx_x[i];
            ef_y = cell;
            draw_effect(what);
        }
    } while (i);
}

void __fastcall__ look(unsigned char base) {
    base_look = base;
    look_again();
}

void look_again(void) {
    scene_look(slow_all ? LOOK_ICE : base_look);
}

void game_new(void) {
    score = 0;
    gold_rims = 0;
    next_mend = mend_every;
    mends = pot_tune[PT_MENDS];
}

unsigned char stage_begin(void) {
    pc_screen_off();
    pc_oam_begin();
    stage_load(stage);
    if (!stage_rec[SR_COUNT]) {
        return 0;
    }
    load_dish = stage / DISH_STAGES;
    load_pic = stage_rec[SR_PIC] & 3;
    load_tone = stage_rec[SR_PIC] >> 2 & 1;
    load_foes = stage_rec[SR_SETS] & 15;
    scene_load();
    field_load();
    shots_clear();
    effects_start();
    jars_start();
    foes_start();
    pots_start();
    glazes_start();
    cat_start();
    waves_start();
    vents_start();
    hud_start();
    look(LOOK_PLAIN);
    music_play(stage_rec[SR_SETS] >> 4);
    snd_tense(0);
    panel_scene();
    if (cat_fight == FIGHT_EYES) {
        panel(NO_PANEL);
        panel(FX_DIM);
    }
    baked = returned = hinted = 0;
    clock = 0;
    stage_over = end_wait = 0;
    state = ST_PLAY;
    if (!stage) {
        hud_message(MSG_START);
    }
    path_build_now();
    while (field_waiting) {
        field_flush();
        pc_frame();
    }
    pc_screen_on();
    return 1;
}

void __fastcall__ stage_end(unsigned char next, unsigned char frames) {
    if (!stage_over) {
        stage_over = next;
        jars_then = jars_left;
        end_wait = frames;
    }
}

/* The sound stops a moment later than the game, or nobody would hear SFX_PAUSE. */
static void pause_frame(void) {
    static unsigned char hush;
    if (pc_pad_new & PAD_START) {
        hush = 0;
        if (state == ST_PAUSE) {
            state = ST_PLAY;
            snd_pause(0);
        } else {
            state = ST_PAUSE;
            hush = HUSH_TIME;
        }
        hud_pause();
        sfx_play(SFX_PAUSE);
    }
    if (hush && !--hush) {
        snd_pause(1);
    }
    draw_again();
    hud_step();
    draw_all();
    snd_update();
    pc_frame();
}

/* Told once, and only to somebody who has not pressed A by then. */
static void hint(void) {
    if (hinted || stage >= HINT_STAGES) {
        return;
    }
    if (pot_used_a) {
        hinted = 1;
    } else if (++clock == HINT_AT) {
        hinted = 1;
        hud_message(MSG_HINT_A);
    }
}

void play_frame(void) {
    if (state == ST_PAUSE || pc_pad_new & PAD_START) {
        pause_frame();
        return;
    }
    MARK(1);
    draw_begin();
    pot_update();
    foes_think();
    MARK(2);
    move_all();
    MARK(3);
    shots_step();
    touch_step();
    MARK(4);
    if (rep_n) {
        reports_apply();
    }
    jars_update();
    glazes_update();
    waves_update();
    vents_update();
    if (cat_fight) {
        cat_update();
        if (live) {
            live_cat();
        }
    }
    if (fx_n) {
        effects_draw();
    }
    MARK(5);
    path_step(rep_n > BUSY_REPORTS || field_waiting > BUSY_CELLS ? 1 : 2);
    MARK(6);
    hint();
    hud_step();
    field_flush();
    scene_step();
    MARK(7);
    draw_all();
    MARK(0);
    cues_send();
    snd_update();
    pc_frame();
    if (end_wait && !--end_wait) {
        state = stage_over;
    }
}

void reports_apply(void) {
    i = 0;
    do {
        cell = rep_cell[i];
        who = rep_who[i];
        arg = rep_arg[i];
        switch (rep_what[i]) {
        case R_FOE:
            foe_twice = cell >= SEED_SHOT;
            foe_hurt(who, arg);
            if (cell >= SEED_SHOT && m_state[who] == MS_BEATEN) {
                hud_message(MSG_RETURN);
            }
            break;
        case R_PLAYER:
            pot_hurt();
            break;
        case R_BAKE:
            if (!baked) {
                baked = 1;
                tell(EV_FIRST_BAKE);
            }
            sfx_play(SFX_BAKE);
            cue(CQ_BAKE);
            effect_at(cell, EF_SPARK);
            foes_rewall(cell);
            break;
        case R_CRACK:
            sfx_play(SFX_CRACK);
            effect_at(cell, EF_SPARK);
            break;
        case R_SMASH:
            sfx_play(SFX_SMASH);
            cue(CQ_SMASH);
            effect_at(cell, arg == G_WET ? EF_PUFF : EF_CRASH);
            foes_rewall(cell);
            break;
        case R_BOUNCE:
            sfx_play(SFX_BOUNCE);
            effect_at(cell, EF_SPARK);
            if (!returned) {
                returned = 1;
                tell(EV_FIRST_RETURN);
            }
            break;
        case R_TURN:
            effect_at(cell, EF_SPARK);
            break;
        case R_POT:
            glaze_bake(cell);
            break;
        case R_POT_LOST:
            glaze_lost(cell);
            break;
        case R_TAKE_POT:
            glaze_take(cell);
            break;
        case R_STAND:
            if (arg) {
                jar_knock(cell);
                break;
            }
            who = jar_in(cell);
            if (who == JARS) {
                break;
            }
        case R_JAR:
            jar_wake(who);
            break;
        case R_SHELL:
            sfx_play(SFX_SHELL);
            break;
        case R_CAT:
            effect_at(cell, EF_SPARK);
            cat_hit();
            break;
        case R_TAKE_JAR:
            jar_home(who);
            break;
        case R_SHARDS:
            effect_at(cell, EF_PUFF);
            foe_twice = 1;
            foe_hurt(who, arg);
            break;
        }
    } while (++i != rep_n);
}

void __fastcall__ score_add(unsigned int tens) {
    score += tens;
    if (score >= next_mend) {
        next_mend += mend_every;
        if (mends < pot_tune[PT_MENDS_MAX]) {
            ++mends;
            sfx_play(SFX_MEND);
        }
    }
}

void __fastcall__ tell(unsigned char event) {
    if (told_n < TOLD) {
        told[(told_at + told_n) & (TOLD - 1)] = event;
        ++told_n;
    }
}

void __fastcall__ panel(unsigned char code) {
    if (panel_n < PANELS) {
        panels[(panel_at + panel_n) & (PANELS - 1)] = code;
        ++panel_n;
    }
}

void panel_scene(void) {
    panel(FX_CLEAR);
    panel(cat_fight ? PFX_CAT : PFX_COBALT + load_dish);
}

void cues_send(void) {
    if (told_n) {
        pc_event(told[told_at]);
        told_at = (told_at + 1) & (TOLD - 1);
        --told_n;
    }
    if (best_cue) {
        pc_haptic(cue_code[best_cue]);
        best_cue = CQ_NONE;
    }
    if (panel_n) {
        if (panels[panel_at] != NO_PANEL) {
            pc_fx(panels[panel_at]);
        }
        panel_at = (panel_at + 1) & (PANELS - 1);
        --panel_n;
    }
}

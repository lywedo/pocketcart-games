/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define BEFORE_FIRST 60
#define WARNING      60
#define SECOND       60
#define GATES        6
#define NEXT_KINDS   3
#define CALM_BLINK   16
#define ENTRY_BLINK  8
#define SETTLE       60
#define ENTRY_BYTES  2

#define VENTS        9
#define VENT_GROUPS  4
#define VENT_ROUND   (MOVERS - FOE_SLOT)
#define VENT_MODE    0x18
#define VENT_MODE_1  0x08

unsigned char wave, waves;
unsigned char next_kinds[NEXT_KINDS];

static unsigned char left, calm, all_in;
/* patience starts again with every entry: a full field can keep the last enemy of a wave out for ever. */
static unsigned int wait, patience;
static unsigned char vent_n, vent_turn, steaming;
static unsigned char vent_cell[VENTS], vent_state[VENTS], vent_wait[VENTS], scalded[MOVERS];
static const unsigned char vent_look[VT_BYTES] = { BLK_VENT_WARN, BLK_VENT_STEAM, 0 };

#pragma bss-name (push, "XBSS")
static unsigned char at, next_gates;
unsigned char wave_entry;
#pragma bss-name (pop)

#define WAVES (stage_rec + SR_WAVES)

static const unsigned char gate_bit[GATES] = { 1, 2, 4, 8, 16, 32 };

static void entry_read(void) {
    wave_entry = WAVES[at];
    wait = (unsigned int)(WAVES + 1)[at] << 2;
}

static void wave_look(void) {
    static unsigned char i, n, look, kind;
    next_gates = 0;
    for (n = 0; n != NEXT_KINDS; ++n) {
        next_kinds[n] = KINDS;
    }
    n = 0;
    i = at;
    do {
        look = WAVES[i];
        next_gates |= gate_bit[(look & WV_GATE) >> 3];
        kind = look & WV_KIND;
        if (n != NEXT_KINDS && kind != next_kinds[0] && kind != next_kinds[1]) {
            next_kinds[n] = kind;
            ++n;
        }
        i += ENTRY_BYTES;
    } while (!(look & (WV_LAST | WV_END)));
}

void waves_start(void) {
    static unsigned char i;
    wave = waves = at = calm = all_in = patience = 0;
    left = stage_rec[SR_COUNT];
    for (i = left << 1; i; ) {
        i -= ENTRY_BYTES;
        if (WAVES[i] & WV_LAST) {
            ++waves;
        }
    }
    if (left) {
        entry_read();
        wait += BEFORE_FIRST;
    }
}

/* Of the gate in this cell. */
static void __fastcall__ arrow(unsigned char gate) {
    static unsigned char cell, in, step;
    cell = gate;
    in = gate_way(cell);
    step = ((unsigned char)pc_frames & 7) << 1;
    ef_x = CELL_X(cell);
    ef_y = CELL_Y(cell);
    switch (in) {
    case DIR_RIGHT:
        ef_x += step;
        break;
    case DIR_DOWN:
        ef_y += step;
        break;
    case DIR_LEFT:
        ef_x -= step;
        break;
    default:
        ef_y -= step;
    }
    draw_effect(EF_ARROW_RIGHT + in);
}

static void arrows(void) {
    static unsigned char i;
    if (!((unsigned char)pc_frames & CALM_BLINK)) {
        return;
    }
    for (i = 0; i != GATES; ++i) {
        if (next_gates & gate_bit[i]) {
            arrow((stage_rec + SR_GATE)[i]);
        }
    }
}

static void wave_won(void) {
    all_in = patience = 0;
    ++wave;
    foes_restless(0);
    tell(EV_WAVE);
    sfx_play(SFX_WAVE);
    if (!left) {
        tell(EV_STAGE);
        cue(CQ_WIN);
        stage_end(ST_RESULT, SETTLE);
        return;
    }
    calm = wave_calm;
    entry_read();
    wave_look();
    hud_message(MSG_NEXT);
}

static void entered(void) {
    if (wave_entry & (WV_LAST | WV_END)) {
        all_in = 1;
    }
    patience = jar_tune[JT_RESTLESS] * SECOND;
    at += ENTRY_BYTES;
    if (!--left || all_in) {
        return;
    }
    entry_read();
    if (!wait) {
        wait = wave_gap;
    }
}

void waves_update(void) {
    if (patience && !--patience) {
        foes_restless(1);
    }
    if (all_in) {
        if (!(foes_big | foes_ants) && !stage_over && !cat_fight) {
            wave_won();
        }
        return;
    }
    if (calm) {
        arrows();
        if (--calm) {
            return;
        }
        if (wave + 1 == waves) {
            hud_message(MSG_LAST);
            look(LOOK_LAST_WAVE);
            snd_tense(1);
        }
        return;
    }
    if (!left) {
        return;
    }
    if (wait) {
        --wait;
        if (wait < WARNING && (unsigned char)wait & ENTRY_BLINK) {
            arrow((stage_rec + SR_GATE)[(wave_entry & WV_GATE) >> 3]);
        }
        return;
    }
    if (foe_enter()) {
        entered();
    }
}

void waves_go_on(void) {
    if (!all_in) {
        return;
    }
    all_in = 0;
    if (!left) {
        at = 0;
        left = stage_rec[SR_COUNT];
    }
    patience = 0;
    foes_restless(0);
    entry_read();
    wait += BEFORE_FIRST;
}

/* In the order in which the groups blow. */
void vents_start(void) {
    static unsigned char mode, i, cell, line, delay;
    mode = stage_rec[SR_PIC] & VENT_MODE;
    vent_n = steaming = i = 0;
    /* The round has to begin with the first vent: a group ends before the next one starts, and each has its sound. */
    vent_turn = VENT_ROUND - 1;
    line = NO_CELL;
    delay = 0;
    do {
        cell = i;
        if (mode == VR_COLUMNS * VENT_MODE_1) {
            cell = i << 4 | i >> 4;
        }
        if (cell < CELLS && field[cell] == G_VENT && vent_n != VENTS) {
            if (line == NO_CELL || (mode != VR_TOGETHER * VENT_MODE_1 && (i ^ line) & 0xf0)) {
                delay = delay == VENT_GROUPS * SECOND ? SECOND : delay + SECOND;
                line = i;
            }
            vent_cell[vent_n] = cell;
            vent_state[vent_n] = VT_REST;
            vent_wait[vent_n] = delay;
            ++vent_n;
        }
    } while (++i);
}

static void __fastcall__ scald(unsigned char mover) {
    static unsigned char who;
    who = mover;
    if (special[CELL_AT(m_x[who], m_y[who])] != BLK_VENT_STEAM) {
        scalded[who] = 0;
    } else if (!who) {
        pot_hurt();
    } else if (!scalded[who]) {
        scalded[who] = foe_twice = 1;
        foe_hurt(who, 1);
    }
}

static void __fastcall__ bake_beside(unsigned char vent) {
    static unsigned char way, cell;
    for (way = 0; way != 4; ++way) {
        cell = vent + way_cell[way];
        if (cell < CELLS && field[cell] == G_WET) {
            field_set(cell, G_BAKED);
            foes_rewall(cell);
            effect_at(cell, EF_SPARK);
            sfx_play(SFX_BAKE);
            return;
        }
    }
}

/* One vent and one mover a frame, so the times are in rounds of VENT_ROUND frames. */
void vents_update(void) {
    static unsigned char cell, now;
    if (!vent_n) {
        return;
    }
    if (++vent_turn == VENT_ROUND) {
        vent_turn = 0;
    }
    if (steaming) {
        scald(vent_turn + FOE_SLOT);
        if (vent_turn & 1) {
            scald(0);
        }
    }
    if (vent_turn >= vent_n) {
        return;
    }
    cell = vent_cell[vent_turn];
    now = vent_state[vent_turn];
    if (now == VT_STEAM) {
        bake_beside(cell);
    }
    if (vent_wait[vent_turn] > VENT_ROUND) {
        vent_wait[vent_turn] -= VENT_ROUND;
        return;
    }
    if (now == VT_STEAM) {
        --steaming;
    }
    if (++now == VT_BYTES) {
        now = VT_WARN;
    }
    if (now == VT_STEAM) {
        if (!steaming) {
            sfx_play(SFX_STEAM);
        }
        ++steaming;
    }
    vent_state[vent_turn] = now;
    vent_wait[vent_turn] = vent_tune[now];
    special[cell] = vent_look[now];
    field_redraw(cell);
}

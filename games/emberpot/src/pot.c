/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define POT        0
#define FIELD_TOP  32
#define BURST_TIME 90
#define BURST_TURN 8
#define SHAKE_TIME 10
#define COAT_PLAIN 0
#define COAT_GOLD  5

/* glaze_time and golden count turns of 4 frames. */
#define TURN         3
#define SECOND_TURNS 15
#define GLAZE_POTS   2
#define KIND_BITS    7
#define READY        3

unsigned char mends, lumps, chips, glaze, glaze_time, glaze_seconds;
unsigned char pot_used_a, pot_broke;

#pragma bss-name (push, "ZEROPAGE")
static unsigned char at, gap, want_a, want_b;
#pragma bss-name (pop)
static unsigned char safe, golden, seams, coat, turn;

#pragma bss-name (push, "XBSS")
static unsigned char pot_cell[GLAZE_POTS], pot_kind[GLAZE_POTS], pot_heat[GLAZE_POTS], pot_back[GLAZE_POTS];
static unsigned char part, one;
#pragma bss-name (pop)

static const unsigned char pad_way[16] = {
    DIR_NONE, DIR_RIGHT, DIR_LEFT, DIR_LEFT, DIR_DOWN, DIR_DOWN, DIR_DOWN, DIR_DOWN,
    DIR_UP, DIR_UP, DIR_UP, DIR_UP, DIR_UP, DIR_UP, DIR_UP, DIR_UP
};
static const unsigned char way_pad[4] = { PAD_RIGHT, PAD_DOWN, PAD_LEFT, PAD_UP };

/* From the pot's middle into the first cell that it does not lean over. */
static const unsigned char reach_x[4] = { 20, 0, 256 - 21, 0 };
static const unsigned char reach_y[4] = { 0, 20, 0, 256 - 21 };

static void __fastcall__ stand_in(unsigned char cell) {
    at = cell;
    m_x[POT] = CELL_X(at);
    m_y[POT] = CELL_Y(at);
    m_state[POT] = MS_WALK;
    m_frame[POT] = POT_SIDE;
    m_flags[POT] = m_sub[POT] = m_z[POT] = m_timer[POT] = m_speed[POT] = 0;
    chips = pot_tune[PT_CHIPS];
    gap = want_a = want_b = safe = golden = 0;
}

void pots_start(void) {
    m_kind[POT] = K_POT;
    m_dir[POT] = stage_rec[SR_FACE] & 3;
    stand_in(stage_rec[SR_POT]);
    lumps = stage_rec[SR_HEAT] >> 4;
    pot_used_a = pot_broke = seams = 0;
    coat = COAT_PLAIN;
    scene_pot(COAT_PLAIN);
}

void pot_lump(void) {
    if (lumps < pot_tune[PT_LUMPS]) {
        ++lumps;
        sfx_play(SFX_SCOOP);
        cue(CQ_PICKUP);
    }
}

static unsigned char may_build(void) {
    return field[at] == G_FLOOR && !IS_GATE(at) && jar_in(at) == JARS && mover_at(at) == NO_CELL;
}

/* 0: nothing to do there yet, so the press stays remembered. */
static unsigned char act(void) {
    static unsigned char jar;
    at = m_y[POT] + reach_y[m_dir[POT]];
    if (at < FIELD_TOP) {
        return 0;
    }
    at = (unsigned char)(at - FIELD_TOP) & 0xf0 | (unsigned char)(m_x[POT] + reach_x[m_dir[POT]]) >> 4;
    if (at >= CELLS) {
        return 0;
    }
    if (jar_on_lid != JARS) {
        if (field[at] == G_STAND ? stand_taken(at) : !may_build()) {
            return 0;
        }
        jar_set(at);
        return 1;
    }
    switch (field[at]) {
    case G_STAND:
        jar = jar_in(at);
        if (jar == JARS) {
            return 0;
        }
        jar_lift(jar);
        return 1;
    case G_WET:
        if (lumps >= pot_tune[PT_LUMPS] && !pc_switch[SW_ENDLESS_CLAY]) {
            sfx_play(SFX_SHELL);
            hud_message(MSG_CLAY_FULL);
            return 1;
        }
        ++lumps;
        field_set(at, G_FLOOR);
        foes_rewall(at);
        effect_at(at, EF_PUFF);
        sfx_play(SFX_SCOOP);
        cue(CQ_PICKUP);
        return 1;
    case G_CRACKED:
        if (!lumps) {
            return 0;
        }
        --lumps;
        field_set(at, G_BAKED);
        foes_rewall(at);
        effect_at(at, EF_SPARK);
        sfx_play(SFX_PATCH);
        return 1;
    case G_FLOOR:
        if (!lumps || !may_build()) {
            return 0;
        }
        --lumps;
        field_set(at, G_WET);
        sfx_play(SFX_SET);
        return 1;
    }
    return 0;
}

static void shoot(void) {
    static unsigned char i, room, wait;
    room = pot_tune[PT_EMBERS];
    wait = pot_tune[PT_EMBER_GAP];
    fire_flags = golden ? SF_PIERCE : 0;
    if (pc_switch[SW_ALWAYS_RED] || glaze == GZ_RED) {
        room = glaze_tune[GZ_RED * GT_BYTES + GT_EMBERS];
        wait = glaze_tune[GZ_RED * GT_BYTES + GT_GAP];
    } else if (glaze == GZ_BLACK) {
        fire_flags |= SF_HEAVY;
    }
    for (i = 0; i != SEED_SHOT; ++i) {
        if (s_on[i] && !--room) {
            return;
        }
    }
    if (shot_fire(POT)) {
        gap = wait;
        want_b = 0;
        live_kick = 7;
        sfx_play(SFX_EMBER);
    }
}

static void in_pieces(void) {
    m_frame[POT] = m_timer[POT] & BURST_TURN ? POT_BURST_2 : POT_BURST;
    if (m_ev[POT] & ME_TIMER && mends) {
        --mends;
        stand_in(floor_near(stand_cell[0]));
        m_flags[POT] = MF_GOLD;
        golden = pot_tune[PT_GOLD];
        seams = 1;
        effect_at(CELL_AT(m_x[POT], m_y[POT]), EF_CRASH);
        tell(EV_MENDED);
        cue(CQ_MENDED);
        panel(PFX_MENDED);
        sfx_play(SFX_MEND);
    }
}

static void steer(void) {
    static unsigned char way, held;
    held = pc_pad & 15;
    if (!held) {
        m_speed[POT] = 0;
        return;
    }
    m_speed[POT] = pot_tune[PT_SPEED];
    way = pad_way[pc_pad_new & 15];
    if (way == DIR_NONE) {
        if (held & way_pad[m_dir[POT]]) {
            return;
        }
        way = pad_way[held];
    }
    m_dir[POT] = way;
}

void pot_update(void) {
    if (m_state[POT] != MS_WALK) {
        in_pieces();
        return;
    }
    if (safe && !--safe) {
        m_flags[POT] &= ~MF_BLINK;
    }
    steer();

    if (pc_pad_new & PAD_A) {
        want_a = pot_tune[PT_MEMORY];
        pot_used_a = 1;
    }
    if (want_a) {
        --want_a;
        if (act()) {
            want_a = 0;
        }
    }
    if (pc_switch[SW_ENDLESS_CLAY]) {
        lumps = pot_tune[PT_LUMPS];
    }

    if (gap) {
        --gap;
    }
    if (jar_on_lid != JARS) {
        want_b = 0;
        if (pc_pad_new & PAD_B) {
            ef_x = m_x[POT];
            ef_y = m_y[POT];
            effect(EF_PUFF);
            sfx_play(SFX_SHELL);
        }
        return;
    }
    if (pc_pad_new & PAD_B) {
        want_b = pot_tune[PT_MEMORY];
    }
    if (want_b) {
        --want_b;
    } else if (!(pc_pad & PAD_B)) {
        return;
    }
    if (!gap) {
        shoot();
    }
}

static void glaze_ends(void) {
    glaze = glaze_time = glaze_seconds = 0;
    if (slow_all) {
        slow_all = 0;
        look_again();
    }
}

void pot_hurt(void) {
    if (stage_over || safe || golden || m_state[POT] != MS_WALK || pc_switch[SW_IRON_POT]) {
        return;
    }
    if (jar_on_lid != JARS) {
        jar_drop(POT);
    }
    scene_shake(SHAKE_TIME);
    panel(FX_SHAKE);
    if (--chips) {
        safe = pot_tune[PT_SAFE];
        m_flags[POT] |= MF_BLINK;
        sfx_play(SFX_CHIP);
        cue(CQ_HURT);
        return;
    }
    pot_broke = 1;
    m_state[POT] = MS_WAIT;
    m_timer[POT] = BURST_TIME;
    m_flags[POT] = 0;
    glaze_ends();
    tell(EV_BROKEN);
    cue(CQ_BROKEN);
    sfx_play(SFX_BURST);
    if (!mends) {
        stage_end(ST_LOST, BURST_TIME);
    }
}

void glazes_start(void) {
    static unsigned char kinds;
    glaze_ends();
    kinds = stage_rec[SR_FACE] >> 2;
    pot_cell[0] = pot_cell[1] = NO_CELL;
    one = part = turn = 0;
    for (at = 0; at != CELLS; ++at) {
        if (field[at] == G_POT && one != GLAZE_POTS) {
            pot_cell[one] = at;
            pot_kind[one] = kinds & KIND_BITS;
            pot_heat[one] = pot_back[one] = 0;
            kinds >>= 3;
            ++one;
        }
    }
}

/* A new raw pot waits until its place is free. */
static void pots_come_back(void) {
    for (one = 0; one != GLAZE_POTS; ++one) {
        at = pot_cell[one];
        if (at != NO_CELL && pot_back[one] && !--pot_back[one]) {
            if (may_build()) {
                field_set(at, G_POT);
            } else {
                pot_back[one] = 1;
            }
        }
    }
}

void glazes_update(void) {
    static unsigned char want;
    if (++turn & TURN) {
        return;
    }
    if (golden && !--golden) {
        m_flags[POT] &= ~MF_GOLD;
    }
    if (++part == SECOND_TURNS) {
        part = 0;
        pots_come_back();
        if (glaze_seconds) {
            --glaze_seconds;
        }
    }
    if (glaze && !--glaze_time) {
        glaze_ends();
    }
    want = golden ? golden & 2 ? COAT_GOLD : COAT_PLAIN
        : pc_switch[SW_ALWAYS_RED] ? GZ_RED
        : glaze ? glaze
        : seams ? COAT_GOLD : COAT_PLAIN;
    if (want != coat) {
        coat = want;
        scene_pot(want);
    }
}

static void __fastcall__ find(unsigned char cell) {
    at = cell;
    one = at != pot_cell[0];
}

static void gone(void) {
    pot_heat[one] = 0;
    pot_back[one] = glaze_back;
    special[at] = 0;
    field_redraw(at);
}

void __fastcall__ glaze_bake(unsigned char cell) {
    find(cell);
    if (pot_heat[one] == READY) {
        return;
    }
    effect_at(at, EF_SPARK);
    if (++pot_heat[one] == READY) {
        special[at] = BLK_POT_READY;
        sfx_play(SFX_READY);
        panel(PFX_READY);
    } else {
        special[at] = BLK_POT_WARM;
        sfx_play(SFX_BAKE);
    }
    field_redraw(at);
}

void __fastcall__ glaze_lost(unsigned char cell) {
    find(cell);
    gone();
    effect_at(at, EF_CRASH);
    sfx_play(SFX_SMASH);
}

void __fastcall__ glaze_take(unsigned char cell) {
    static unsigned char kind, left;
    find(cell);
    field_set(at, G_FLOOR);
    gone();
    tell(EV_GLAZE);
    cue(CQ_PICKUP);
    panel(FX_POWER);
    sfx_play(SFX_GLAZE);
    kind = pot_kind[one];
    if (kind == GZ_MOON) {
        if (!jar_return() && mends < pot_tune[PT_MENDS_MAX]) {
            ++mends;
            sfx_play(SFX_MEND);
        }
        return;
    }
    if (kind == GZ_BLACK && pc_switch[SW_ALWAYS_RED]) {
        return;
    }
    glaze_ends();
    glaze = kind;
    glaze_time = glaze_tune[(unsigned char)(kind * GT_BYTES) + GT_TIME];
    part = 0;
    for (left = glaze_time; left >= SECOND_TURNS; left -= SECOND_TURNS) {
        ++glaze_seconds;
    }
    if (kind == GZ_ICE) {
        slow_all = 1;
        look_again();
    }
}

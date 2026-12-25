/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define DECISIONS   2
#define CLIMB_TIME  16
#define FALL_TIME   8
#define LOOK_TIME   16
#define SHORT_LOOK  8
#define PATIENCE    6
#define LIFT_TIME   12
#define KNOCK_TIME  60
#define FAR_ENOUGH  5
#define TOO_NEAR    2
#define FIRST_SEED  0x55
#define KIND_COUNT  8
/* Drawing the Cat costs what three big enemies cost. */
#define CAT_BIG     2

#define ROUND       (MOVERS - FOE_SLOT)
#define FIRST_WAIT  2
#define SORE_TIME   2

#define SECOND      60
#define ASLEEP      128
#define STAND_CELLS 4
#define GATES       6
#define FIRST_COL   1
#define LAST_COL    14
#define NEAR_CELLS  26
#define HALO_BLINK  8
#define TWINKLE     7

const unsigned char way_cell[4] = { 1, 16, 0xff, 0xf0 };

unsigned char foes_big, foes_ants, foe_twice, wave_gap;
unsigned char jar_on_lid, jars_left, stand_cell[STAND_CELLS];

#pragma bss-name (push, "ZEROPAGE")
unsigned char hurt_who, hurt_by;
static unsigned char me, cell, row, way, to;
static unsigned char leaves, all_carried, restless;
/* For whoever decides; no decision calls another one that uses the same name. */
static unsigned char flags, ground, time, n, at, next, cost, best, found;
static unsigned char budget;                    /* decisions left in this frame; a costly one takes them all */
static unsigned char j, spot;
#pragma bss-name (pop)

static unsigned char first_asked, round_at, seed, beaten;
/* 1: the only jar left to get is on the lid, so the pot itself is the goal. */
static unsigned char hunted;

#pragma bss-name (push, "XBSS")
unsigned char shove_way;
/* Counted once in a round over all the slots, so in units of ROUND frames. */
static unsigned char shot_wait[MOVERS], sore[MOVERS];
/* stuck: looks in a row that found every way taken. */
static unsigned char quits[MOVERS], stuck[MOVERS];
static unsigned char kind_speed[KIND_COUNT];
static unsigned char hop_long, hop_short, wait_shot;
unsigned char jar_at[JARS];
/* The pot, then the jars at home: what a cricket aims at. */
static unsigned char aim_at[JARS + 1];
static unsigned char stand_n, awake, woken, second, flying;
static unsigned char across, up;
/* Loose jars that are no goal as long as there is another one. */
static unsigned char passed[JARS];
#pragma bss-name (pop)

static const unsigned char kind_row[KIND_COUNT] = {
    0, FS_BYTES, 2 * FS_BYTES, 3 * FS_BYTES, 4 * FS_BYTES, 5 * FS_BYTES, 6 * FS_BYTES, 7 * FS_BYTES
};
#define STAT(column) ((foe_stats + (column))[row])

static const unsigned char can_walk[16] = { 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0 };
static const unsigned char can_land[16] = { 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0 };

/* Outside a gate, by the way in. */
static const unsigned char enter_x[4] = { 0xf8, 0, 8, 0 };
static const unsigned char enter_y[4] = { 0, 0xf8, 0, 8 };

/* At most two columns aside: that still ends in a brick border column, so only the rows need a check. */
static const unsigned char near_cell[NEAR_CELLS] = {
    1, 16, 0xff, 0xf0, 17, 0xef, 15, 0xf1, 2, 32, 0xfe, 0xe0,
    18, 0xee, 14, 0xf2, 33, 0xdf, 31, 0xe1, 34, 0xde, 30, 0xe2, 48, 0xd0
};

static unsigned char coin(void) {
    if (seed & 1) {
        seed = seed >> 1 ^ 0xb8;
    } else {
        seed >>= 1;
    }
    return seed & 1;
}

unsigned char __fastcall__ gate_way(unsigned char gate) {
    static unsigned char col;
    col = gate & 15;
    if (col == FIRST_COL) {
        return DIR_RIGHT;
    }
    if (col == LAST_COL) {
        return DIR_LEFT;
    }
    return gate < 16 ? DIR_DOWN : DIR_UP;
}

unsigned char __fastcall__ jar_in(unsigned char where) {
    static unsigned char want;
    want = where;
    if (want == jar_at[0]) {
        return 0;
    }
    if (want == jar_at[1]) {
        return 1;
    }
    return want == jar_at[2] ? 2 : JARS;
}

static unsigned char is_free(void) {
    return field[spot] == G_FLOOR && !IS_GATE(spot) && jar_in(spot) == JARS;
}

unsigned char __fastcall__ floor_near(unsigned char where) {
    static unsigned char from, i;
    from = where;
    for (i = 0; i != NEAR_CELLS; ++i) {
        spot = from + near_cell[i];
        if (spot < CELLS && is_free()) {
            return spot;
        }
    }
    for (spot = 0; spot != CELLS; ++spot) {
        if (is_free()) {
            return spot;
        }
    }
    return from;
}

#pragma code-name (push, "XDATA")

/* Makes the passed jars goals again; 0: there were none. */
static unsigned char passed_back(void) {
    if (!(passed[0] | passed[1] | passed[2])) {
        return 0;
    }
    passed[0] = 0;
    passed[1] = 0;
    passed[2] = 0;
    return 1;
}

#pragma code-name (pop)

static void goals_changed(void) {
    static unsigned char carried, others;
    goal_n = carried = others = 0;
    jars_left = JARS;
    for (next = 0; next != JARS; ++next) {
        spot = NO_CELL;
        (aim_at + 1)[next] = NO_CELL;
        switch (j_state[next]) {
        case J_HOME:
            spot = j_cell[next];
            (aim_at + 1)[next] = spot;
            break;
        case J_LOOSE:
            spot = CELL_AT(j_x[next], j_y[next]);
            break;
        case J_CARRIED:
            carried = 1;
            break;
        case J_LOST:
            --jars_left;
            break;
        default:
            others = 1;
        }
        jar_at[next] = spot;
        if (j_state[next] != J_LOOSE) {
            passed[next] = 0;
        }
        if (spot != NO_CELL && !passed[next]) {
            goal_cell[goal_n] = spot;
            ++goal_n;
        }
    }
    all_carried = hunted = 0;
    if (!goal_n) {
        if (passed_back()) {
            goals_changed();
            return;
        }
        all_carried = carried && !others;
        if (jar_on_lid != JARS) {
            hunted = 1;
            goal_cell[0] = CELL_AT(m_x[0], m_y[0]);
            goal_n = 1;
        } else {
            for (; goal_n != stand_n; ++goal_n) {
                spot = stand_cell[goal_n];
                goal_cell[goal_n] = spot;
            }
        }
    }
    path_dirty();
}

static void stand_look(void) {
    time = BLK_STAND;
    if (j_state[j] == J_HOME) {
        time = BLK_JAR;
        if (j == awake) {
            time = BLK_JAR_AWAKE;
        }
    }
    spot = j_cell[j];
    special[spot] = time;
    field_redraw(spot);
}

static void light_out(void) {
    static unsigned char kept;
    if (awake != JARS) {
        kept = j;
        j = awake;
        awake = JARS;
        slow_x = 0;
        spot = ASLEEP + jar_tune[JT_ASLEEP];
        j_awake[j] = spot;
        if (j_state[j] == J_HOME) {
            stand_look();
        }
        j = kept;
    }
}

/* The jar j to the middle of spot. */
static void jar_to_spot(void) {
    time = CELL_X(spot);
    j_x[j] = time;
    time = CELL_Y(spot);
    j_y[j] = time;
}

void jars_start(void) {
    stand_n = woken = flying = 0;
    second = SECOND;
    awake = jar_on_lid = JARS;
    slow_x = slow_all = 0;
    for (j = 0; j != GATES; ++j) {
        spot = (stage_rec + SR_GATE)[j];
        if (spot != NO_CELL) {
            special[spot] = BLK_GATE;
            field_redraw(spot);
        }
    }
    j = 0;
    for (at = 0; at != CELLS; ++at) {
        if (field[at] != G_STAND) {
            continue;
        }
        stand_cell[j] = at;
        if (j < JARS) {
            j_cell[j] = spot = at;
            jar_to_spot();
            j_state[j] = J_HOME;
            j_awake[j] = 0;
            stand_look();
        } else {
            special[at] = BLK_STAND_FOOT;
            field_redraw(at);
        }
        ++j;
    }
    stand_n = j;
    goals_changed();
}

/* Of the jar j. */
static void __fastcall__ jar_off(unsigned char state) {
    static unsigned char was;
    was = j_state[j];
    j_state[j] = state;
    if (was == J_HOME) {
        stand_look();
    }
    goals_changed();
}

void __fastcall__ jar_lift(unsigned char jar) {
    j = jar;
    jar_on_lid = j;
    j_who[j] = 0;
    jar_off(J_ON_LID);
    sfx_play(SFX_LIFT);
    cue(CQ_PICKUP);
}

unsigned char __fastcall__ stand_taken(unsigned char stand) {
    static unsigned char k, want;
    want = stand;
    for (k = 0; k != JARS; ++k) {
        if (j_cell[k] == want && (j_state[k] == J_HOME || j_state[k] == J_FLYING)) {
            return 1;
        }
    }
    return 0;
}

/* Every j_cell is a stand at all times, so that a jar on its way home never comes down on a wall. */
static unsigned char __fastcall__ stand_stays(unsigned char stand) {
    static unsigned char k, old;
    old = stand;
    for (k = 0; k != stand_n; ++k) {
        if (stand_cell[k] == old) {
            return 1;
        }
    }
    return old == j_cell[0] || old == j_cell[1] || old == j_cell[2];
}

static void jar_down(void) {
    spot = j_cell[j];
    j_state[j] = J_HOME;
    jar_to_spot();
    if (field[spot] != G_STAND) {
        field_set(spot, G_STAND);
    }
    stand_look();
    goals_changed();
}

void __fastcall__ jar_set(unsigned char where) {
    static unsigned char old;
    j = jar_on_lid;
    old = j_cell[j];
    jar_on_lid = JARS;
    j_cell[j] = where;
    if (!stand_stays(old)) {
        special[old] = 0;
        field_set(old, G_FLOOR);
    }
    jar_down();
    sfx_play(SFX_HOME);
}

void __fastcall__ jar_home(unsigned char jar) {
    static unsigned char i;
    j = jar;
    if (j_state[j] != J_LOOSE) {
        return;
    }
    /* Two jars cannot fill the three stands or more that every stage has. */
    for (i = 0; stand_taken(j_cell[j]); ++i) {
        spot = stand_cell[i];
        j_cell[j] = spot;
    }
    j_state[j] = J_FLYING;
    flying = 1;
    score_add(score_tune[SC_JAR_BACK]);
    ef_x = j_x[j];
    ef_y = j_y[j];
    effect(EF_POINTS_200);
    goals_changed();
}

unsigned char jar_return(void) {
    for (j = 0; j != JARS; ++j) {
        if (j_state[j] == J_LOST) {
            j_x[j] = m_x[0];
            j_y[j] = m_y[0];
            j_state[j] = J_LOOSE;
            jar_home(j);
            return 1;
        }
    }
    return 0;
}

void __fastcall__ jar_wake(unsigned char jar) {
    j = jar;
    if (j_awake[j]) {
        return;
    }
    light_out();
    awake = j;
    second = SECOND;
    j_awake[j] = jar_tune[JT_AWAKE];
    if (j_state[j] == J_HOME) {
        stand_look();
    }
    sfx_play(SFX_WAKE);
    if (!woken) {
        woken = 1;
        tell(EV_FIRST_WAKE);
    }
}

void __fastcall__ jar_knock(unsigned char where) {
    j = jar_in(where);
    if (j == JARS || j_state[j] != J_HOME || pc_switch[SW_STUCK_JARS]) {
        return;
    }
    floor_near(j_cell[j]);
    jar_to_spot();
    effect_at(spot, EF_PUFF);
    jar_off(J_LOOSE);
    sfx_play(SFX_SMASH);
}

void __fastcall__ jar_drop(unsigned char mover) {
    static unsigned char who;
    who = mover;
    time = m_flags[who] & ~MF_JAR;
    m_flags[who] = time;
    for (j = 0; j_who[j] != who || (j_state[j] != J_CARRIED && j_state[j] != J_ON_LID); ) {
        if (++j == JARS) {
            return;
        }
    }
    time = m_x[who];
    j_x[j] = time;
    time = m_y[who];
    j_y[j] = time;
    spot = CELL_AT(m_x[who], time);
    ground = field[spot];
    if (who < FOE_SLOT || !can_walk[ground]) {
        floor_near(spot);
        jar_to_spot();
    }
    if (who < FOE_SLOT) {
        jar_on_lid = JARS;
    }
    j_state[j] = J_LOOSE;
    goals_changed();
}

/* From now to goal, one step nearer. */
static unsigned char __fastcall__ hop_to(unsigned char goal) {
    static unsigned char aim, step;
    aim = goal;
    step = jar_tune[JT_HOP];
    if (at < aim) {
        return (unsigned char)(aim - at) > step ? at + step : aim;
    }
    return (unsigned char)(at - aim) > step ? at - step : aim;
}

static void jars_fly(void) {
    static unsigned char x, y;
    flying = 0;
    for (j = 0; j != JARS; ++j) {
        if (j_state[j] != J_FLYING) {
            continue;
        }
        x = CELL_X(j_cell[j]);
        y = CELL_Y(j_cell[j]);
        at = j_x[j];
        at = hop_to(x);
        j_x[j] = at;
        ef_x = at;
        at = j_y[j];
        at = hop_to(y);
        j_y[j] = at;
        ef_y = at;
        if (ef_x != x || at != y) {
            flying = 1;
            if (!((unsigned char)pc_frames & TWINKLE)) {
                effect(EF_SPARK);
            }
            continue;
        }
        jar_down();
        tell(EV_BACK);
        cue(CQ_PICKUP);
        sfx_play(SFX_HOME);
    }
}

void jars_update(void) {
    static unsigned char left;
    if (!--second) {
        second = SECOND;
        if (hunted) {
            goals_changed();
        }
        for (j = 0; j != JARS; ++j) {
            left = j_awake[j];
            if (left) {
                --left;
                if (left == ASLEEP) {
                    left = 0;
                }
                j_awake[j] = left;
                if (j == awake && !left) {
                    light_out();
                }
            }
        }
    }
    if (awake != JARS) {
        slow_x = j_x[awake];
        slow_y = j_y[awake];
        if ((unsigned char)pc_frames & HALO_BLINK) {
            ef_x = slow_x;
            ef_y = slow_y;
            draw_effect(EF_HALO);
        }
    }
    if (flying) {
        jars_fly();
    }
}

void foes_start(void) {
    for (me = 0; me != MOVERS; ++me) {
        m_state[me] = 0;
        m_ev[me] = 0;
        sore[me] = 0;
        shot_wait[me] = 0;
    }
    first_asked = round_at = FOE_SLOT;
    foes_big = foes_ants = foe_twice = beaten = restless = 0;
    seed = FIRST_SEED;
    n = stage_rec[SR_HEAT] & 15;
    n += (unsigned char)(n << 1);
    wave_gap = (heat_table + HT_GAP)[n];
    wait_shot = (heat_table + HT_SHOT)[n] / ROUND;
    n = (heat_table + HT_SPEED)[n];
    for (me = 0; me != KIND_COUNT; ++me) {
        row = kind_row[me];
        time = (unsigned int)STAT(FS_SPEED) * n >> 4;
        kind_speed[me] = time;
    }
    hop_short = 16 * 16 / kind_speed[K_FROG] + 1;
    hop_long = 32 * 16 / kind_speed[K_FROG] + 1;
}

unsigned char foe_enter(void) {
    to = (stage_rec + SR_GATE)[(wave_entry & WV_GATE) >> 3];
    n = wave_entry & WV_KIND;
    if (n == K_ANT) {
        if (foes_ants == most_ants) {
            return 0;
        }
    } else {
        time = most_big;
        if (cat_fight) {
            time = CAT_BIG;
        }
        if (foes_big >= time || !cell_free(to)) {
            return 0;
        }
    }
    for (me = FOE_SLOT; m_state[me] != MS_OFF; ) {
        if (++me == MOVERS) {
            return 0;
        }
    }
    if (n) {
        ++foes_big;
    } else {
        ++foes_ants;
    }
    m_kind[me] = n;
    row = kind_row[n];
    n = kind_speed[n];
    m_speed[me] = n;
    n = STAT(FS_HP);
    m_hp[me] = n;
    n = STAT(FS_FLAGS);
    if (restless) {
        n = (n & ~MF_BREAK) | MF_THIEF;
    }
    m_flags[me] = n;
    m_next[me] = to;
    way = gate_way(to);
    m_dir[me] = way;
    n = CELL_X(to) + enter_x[way];
    m_x[me] = n;
    n = CELL_Y(to) + enter_y[way];
    m_y[me] = n;
    m_sub[me] = 0;
    m_z[me] = 0;
    m_ev[me] = 0;
    m_frame[me] = 0;
    sore[me] = 0;
    quits[me] = 0;
    stuck[me] = 0;
    m_timer[me] = CLIMB_TIME;
    m_state[me] = MS_ENTER;
    shot_wait[me] = FIRST_WAIT;
    return 1;
}

static void __fastcall__ foe_gone(unsigned char kind) {
    if (kind == K_ANT) {
        --foes_ants;
    } else {
        --foes_big;
        if (passed_back()) {
            goals_changed();
        }
    }
}

/* The jar j. */
static void jar_gone(void) {
    if (stage_over == ST_RESULT) {
        j_state[j] = J_LOOSE;
        jar_home(j);
        return;
    }
    if (j == awake) {
        light_out();
    }
    jar_off(J_LOST);
    tell(EV_GONE);
    sfx_play(SFX_GONE);
    if (!jars_left) {
        stage_end(ST_LOST, SECOND);
    }
}

static void foe_out(void) {
    m_state[me] = MS_OFF;
    foe_gone(m_kind[me]);
    if (!(m_flags[me] & MF_JAR)) {
        return;
    }
    for (j = 0; j != JARS; ++j) {
        if (j_state[j] == J_CARRIED && j_who[j] == me) {
            jar_gone();
            return;
        }
    }
}

#pragma code-name (push, "XDATA")

void __fastcall__ jar_shove(unsigned char jar) {
    j = jar;
    if (pc_switch[SW_STUCK_JARS]) {
        return;
    }
    to = jar_at[j];
    at = to & 15;
    if (shove_way == DIR_UP ? to < 16 : at == (shove_way == DIR_RIGHT ? LAST_COL : FIRST_COL)) {
        jar_gone();
        return;
    }
    to += way_cell[shove_way];
    ground = field[to];
    if (ground >= G_WET && ground <= G_CRACKED) {
        field_set(to, G_FLOOR);
        effect_at(to, EF_CRASH);
    }
    spot = to;
    if (!is_free()) {
        floor_near(to);
    }
    jar_to_spot();
    jar_off(J_LOOSE);
}

/* A breaker stands on the loose jar j. Without this it would walk to and fro between two of them. */
static void jar_passed(void) {
    if (!passed[j]) {
        passed[j] = 1;
        goals_changed();
    }
}

#pragma code-name (pop)

static void __fastcall__ rest(unsigned char frames) {
    m_timer[me] = frames;
    m_state[me] = MS_WAIT;
}

static void brace(void) {
    m_frame[me] = FR_SPECIAL;
    rest(STAT(FS_WARN));
}

static void wind_up(void) {
    brace();
    sfx_play(SFX_WIND);
}

/* Frames for the wall in ground; 0: this kind has to go round. */
static void wall_time(void) {
    time = ground == G_BAKED ? STAT(FS_CHEW_BAKED) : ground == G_CRACKED ? STAT(FS_CHEW_CRACKED) : STAT(FS_CHEW_WET);
    if (!time && restless) {
        time = restless_chew;
    }
}

static void chew(void) {
    m_state[me] = MS_CHEW;
    m_timer[me] = time;
    if (STAT(FS_MIND) != MIND_SHOOT) {
        m_frame[me] = FR_SPECIAL;
    }
    effect_at(m_next[me], EF_PUFF);
}

static unsigned char at_jar(void) {
    if (!(flags & (MF_THIEF | MF_BREAK))) {
        return 0;
    }
    /* NO_CELL lies beside no cell of the field. */
    for (j = 0; ; ) {
        to = jar_at[j];
        if (!(flags & MF_THIEF)) {
            if (to == cell) {
                jar_passed();
            }
            to = (aim_at + 1)[j];
        }
        switch ((unsigned char)(to - cell)) {
        case 0:
            way = m_dir[me];
            break;
        case 1:
            way = DIR_RIGHT;
            break;
        case 16:
            way = DIR_DOWN;
            break;
        case 0xff:
            way = DIR_LEFT;
            break;
        case 0xf0:
            way = DIR_UP;
            break;
        default:
            if (++j == JARS) {
                return 0;
            }
            continue;
        }
        break;
    }
    budget = 0;
    m_dir[me] = way;
    m_frame[me] = FR_SIDE;
    if (stage_over || pc_switch[SW_STUCK_JARS]) {
        quits[me] = 1;
        rest(LIFT_TIME);
        return 1;
    }
    if (!(flags & MF_THIEF)) {
        jar_knock(to);
        rest(KNOCK_TIME);
        return 1;
    }
    flags |= MF_JAR;
    m_flags[me] = flags;
    j_who[j] = me;
    jar_off(J_CARRIED);
    rest(LIFT_TIME);
    tell(EV_TAKEN);
    cue(CQ_TAKEN);
    panel(PFX_TAKEN);
    sfx_play(SFX_TAKEN);
    hud_message(MSG_TAKEN);
    return 1;
}

static void go(void) {
    m_dir[me] = way;
    m_next[me] = to;
    stuck[me] = 0;
}

static void wait_turn(void) {
    n = stuck[me];
    if (n != PATIENCE) {
        ++n;
        stuck[me] = n;
    }
    rest(SHORT_LOOK);
}

static void way_round(void) {
    static unsigned char back;
    best = NO_WAY;
    found = DIR_NONE;
    back = m_dir[me] ^ 2;
    for (n = 0; n != 4; ++n) {
        next = cell + way_cell[n];
        if (next >= CELLS || !can_walk[field[next]]) {
            continue;
        }
        cost = leaves ? path_exit[next] : path_home[next];
        if (n == back && cost < NO_WAY - 2) {
            cost += 2;
        }
        if (cost < best && cell_free(next)) {
            best = cost;
            found = n;
        }
    }
    way = found;
}

static void walk(void) {
    if (leaves) {
        /* way_best reads the map of the way out for MF_JAR only, and passes claimed cells without MF_BIG. */
        n = flags | MF_JAR;
        if (stuck[me] == PATIENCE) {
            n &= ~MF_BIG;
        }
        m_flags[me] = n;
    }
    way = way_best(me);
    m_flags[me] = flags;
    if (way == DIR_NONE) {
        if (path_home[cell] == NO_WAY) {
            quits[me] = 1;
        }
        wait_turn();
        return;
    }
    to = cell + way_cell[way];
    if (leaves) {
        n = path_exit[cell];
        if (path_exit[to] > n) {
            wait_turn();
            return;
        }
    }
    ground = field[to];
    time = 0;
    if (!can_walk[ground]) {
        if (ground == G_STAND) {
            rest(LOOK_TIME);
            return;
        }
        wall_time();
        if (STAT(FS_MIND) == MIND_DASH && time != restless_chew && (time || coin())) {
            time = 0;
        } else if (!time) {
            way_round();
            if (way == DIR_NONE) {
                rest(LOOK_TIME);
                return;
            }
            to = cell + way_cell[way];
        }
    }
    go();
    if (STAT(FS_MIND) == MIND_SIDE) {
        n = kind_speed[K_PINCER];
        if (way & 1) {
            n = side_slow;
        }
        m_speed[me] = n;
    }
    if (time) {
        chew();
    }
}

static unsigned char in_line(void) {
    for (n = 0; n != JARS + 1; ++n) {
        at = aim_at[n];
        if (at == NO_CELL || at == cell) {
            continue;
        }
        next = at ^ cell;
        if (!(next & 0xf0)) {
            way = at > cell ? DIR_RIGHT : DIR_LEFT;
        } else if (!(next & 0x0f)) {
            way = at > cell ? DIR_DOWN : DIR_UP;
        } else {
            continue;
        }
        at -= way_cell[way];
        if (at != cell && field[at] == G_STAND && jar_in(at) == JARS) {
            continue;                           /* an empty stand cell would stop the seed */
        }
        return 1;
    }
    return 0;
}

/* From cell to at: next cells to the side found, cost cells to the side time. */
static void measure(void) {
    found = DIR_RIGHT;
    n = cell & 15;
    next = (at & 15) - n;
    if (next & 0x80) {
        next = -next;
        found = DIR_LEFT;
    }
    time = DIR_DOWN;
    n = cell >> 4;
    cost = (at >> 4) - n;
    if (cost & 0x80) {
        cost = -cost;
        time = DIR_UP;
    }
}

static unsigned char into_line(void) {
    static unsigned char i;
    best = CELLS;
    for (i = 0; i != JARS + 1; ++i) {
        at = aim_at[i];
        if (at == NO_CELL) {
            continue;
        }
        measure();
        if (next && next < best) {
            best = next;
            way = found;
        }
        if (cost && cost < best) {
            best = cost;
            way = time;
        }
    }
    if (best == CELLS) {
        return 0;
    }
    to = cell + way_cell[way];
    return to < CELLS && can_walk[field[to]] && path_home[to] > TOO_NEAR && cell_free(to);
}

/* 0: it still has to walk. It aims at the pot, then at jars at home: a seed does nothing to one on the floor. */
static unsigned char aim(void) {
    static unsigned char close;
    aim_at[0] = m_state[0] == MS_WALK ? CELL_AT(m_x[0], m_y[0]) : NO_CELL;
    close = path_home[cell] <= FAR_ENOUGH;
    if (in_line()) {
        if (!shot_wait[me]) {
            m_dir[me] = way;
            brace();
            return 1;
        }
        if (!close) {
            return 0;
        }
        m_dir[me] = way;
    } else if (!close) {
        return 0;
    } else if (into_line()) {
        go();
        return 1;
    } else if (path_home[cell] > TOO_NEAR + 1) {
        return 0;
    }
    m_frame[me] = FR_SIDE;
    rest(LOOK_TIME);
    return 1;
}

static void spit(void) {
    fire_flags = 0;
    if (shot_fire(me)) {
        sfx_play(SFX_SEED);
    }
    m_frame[me] = FR_SIDE;
    shot_wait[me] = wait_shot;
    rest(STAT(FS_REST));
}

static void fly_ask(void) {
    if (at == NO_CELL) {
        return;
    }
    measure();
    if (!next) {
        found = DIR_NONE;
    }
    if (!cost) {
        time = DIR_NONE;
    }
    cost += next;
    if (cost < best) {
        best = cost;
        across = found;
        up = time;
    }
}

static unsigned char fly_way(void) {
    if (next == DIR_NONE) {
        return 0;
    }
    way = next;
    to = cell + way_cell[way];
    return cell_free(to);
}

static void fly(void) {
    static unsigned char i;
    best = NO_WAY;
    if (leaves) {
        for (i = 0; i != GATES; ++i) {
            at = (stage_rec + SR_GATE)[i];
            fly_ask();
        }
    } else {
        for (i = 0; i != JARS; ++i) {
            at = jar_at[i];
            fly_ask();
        }
        if (best == NO_WAY) {
            at = goal_cell[0];
            fly_ask();
            if (best < (unsigned char)(2 - hunted)) {
                rest(LOOK_TIME);
                return;
            }
        }
    }
    if (coin()) {
        n = across;
        across = up;
        up = n;
    }
    next = across;
    if (fly_way()) {
        go();
        return;
    }
    next = up;
    if (fly_way() || stuck[me] == PATIENCE) {
        go();
    } else {
        wait_turn();
    }
}

static void hop(void) {
    static unsigned char best_time;
    budget = 0;
    best = NO_WAY;
    for (n = 0; n != 4; ++n) {
        next = cell;
        time = hop_short;
        for (;;) {
            next += way_cell[n];
            if (next >= CELLS || !(next & 15) || (next & 15) == 15) {
                break;
            }
            ground = field[next];
            if (can_land[ground] || (restless && (ground == G_BAKED || ground == G_CRACKED))) {
                cost = leaves ? path_exit[next] : path_home[next];
                if (cost < best && cell_free(next)) {
                    best = cost;
                    way = n;
                    to = next;
                    best_time = time;
                }
            }
            if (time == hop_long) {
                break;
            }
            time = hop_long;
        }
    }
    if (best == NO_WAY) {
        m_frame[me] = FR_SIDE;
        rest(LOOK_TIME);
        return;
    }
    go();
    m_state[me] = MS_HOP;
    m_timer[me] = best_time;
    sfx_play(SFX_HOP);
}

static void dash(void) {
    rest(STAT(FS_REST));
    m_state[me] = MS_DASH;
}

static void decide(void) {
    cell = m_next[me];
    flags = m_flags[me];
    leaves = flags & MF_JAR | all_carried | quits[me];
    if (leaves) {
        if (IS_GATE(cell)) {
            way = gate_way(cell) ^ 2;
            to = cell + way_cell[way];
            go();
            return;
        }
    } else if (at_jar()) {
        return;
    }
    switch (STAT(FS_MIND)) {
    case MIND_FLY:
        fly();
        return;
    case MIND_SHOOT:
        if (!leaves && !restless && aim()) {
            return;
        }
        break;
    case MIND_HOP:
        if (m_frame[me] == FR_SPECIAL) {
            hop();
        } else {
            brace();
        }
        return;
    case MIND_DASH:
        if (m_state[me] != MS_DASH) {
            dash();
        }
        break;
    }
    walk();
}

static void stopped(void) {
    ground = m_hit[me];
    if (ground == G_WET || ground == G_BAKED || ground == G_CRACKED || ground == G_POT) {
        wall_time();
        if (time) {
            chew();
            return;
        }
    }
    n = m_dir[me] ^ 2;
    m_dir[me] = n;
    n = m_next[me] + way_cell[n];
    m_next[me] = n;
    if (STAT(FS_MIND) == MIND_DASH) {
        effect_at(n, EF_PUFF);
        wind_up();
    }
}

static void timed(void) {
    n = m_state[me];
    if (n == MS_DASH) {
        wind_up();
        return;
    }
    if (n != MS_WAIT) {
        return;
    }
    n = m_frame[me];
    switch (STAT(FS_MIND)) {
    case MIND_FLY:
        m_state[me] = MS_FLY;
        return;
    case MIND_DASH:
        dash();
        m_frame[me] = FR_SIDE;
        return;
    case MIND_HOP:
        if (n != FR_SPECIAL) {
            brace();
            return;
        }
        break;
    case MIND_SHOOT:
        if (n == FR_SPECIAL) {
            spit();
            return;
        }
        break;
    }
    m_state[me] = MS_WALK;
}

void foes_think(void) {
    static unsigned char left, waits;

    me = round_at;
    n = shot_wait[me];
    if (n) {
        --n;
        shot_wait[me] = n;
    }
    n = sore[me];
    if (n) {
        --n;
        sore[me] = n;
        if (!n) {
            n = m_flags[me] & ~MF_BLINK;
            m_flags[me] = n;
        }
    }
    if (++me == MOVERS) {
        me = FOE_SLOT;
    }
    round_at = me;

    budget = DECISIONS;
    waits = 0;
    me = first_asked;
    left = ROUND;
    do {
        at = m_ev[me];
        if (at) {
            n = m_state[me];
            if (n != MS_BEATEN && n != MS_OFF) {
                n = m_kind[me];
                row = kind_row[n];
                if (at & ME_EDGE) {
                    foe_out();
                } else if (at & ME_TIMER) {
                    timed();
                } else if (at & ME_LANDED) {
                    m_frame[me] = FR_SIDE;
                    rest(STAT(FS_REST));
                } else if (at & ME_CHEWED) {
                    m_frame[me] = FR_SIDE;
                    effect_at(m_next[me], EF_CRASH);
                    foes_rewall(m_next[me]);
                } else if (!budget) {
                    if (!waits) {
                        waits = me;
                    }
                } else {
                    --budget;
                    if (at & ME_BLOCKED) {
                        stopped();
                    } else {
                        decide();
                    }
                }
            }
        }
        if (++me == MOVERS) {
            me = FOE_SLOT;
        }
    } while (--left);
    if (waits) {
        first_asked = waits;
    }
}

void foe_hit(void) {
    static unsigned char points, twice;
    twice = foe_twice;
    foe_twice = 0;
    points = m_state[hurt_who];
    if (points == MS_OFF || points == MS_BEATEN) {
        return;
    }
    points = m_hp[hurt_who];
    if (points > hurt_by) {
        points -= hurt_by;
        m_hp[hurt_who] = points;
        points = m_flags[hurt_who] | MF_BLINK;
        m_flags[hurt_who] = points;
        sore[hurt_who] = SORE_TIME;
        sfx_play(SFX_HIT);
        cue(CQ_LIGHT);
        return;
    }
    if (m_flags[hurt_who] & MF_JAR) {
        jar_drop(hurt_who);
    }
    points = m_kind[hurt_who];
    foe_gone(points);
    row = kind_row[points];
    points = hurt_by == CRUSHED ? 0 : STAT(FS_POINTS);
    ef_x = m_x[hurt_who];
    ef_y = m_y[hurt_who];
    effect(EF_CRASH);
    if (twice) {
        points <<= 1;
        effect(EF_POINTS_DOUBLE);
    }
    score_add(points);
    m_hp[hurt_who] = 0;
    m_z[hurt_who] = 0;
    points = m_flags[hurt_who] & ~MF_BLINK;
    m_flags[hurt_who] = points;
    m_state[hurt_who] = MS_BEATEN;
    m_timer[hurt_who] = FALL_TIME;
    sfx_play(SFX_BEAT);
    cue(CQ_KO);
    if (++beaten == pot_tune[PT_LUMP_EVERY]) {
        beaten = 0;
        pot_lump();
    }
}

void __fastcall__ foes_rewall(unsigned char where) {
    static unsigned char wall, i, old_row;
    wall = where;
    old_row = row;
    for (i = FOE_SLOT; i != MOVERS; ++i) {
        if (m_next[i] == wall && m_state[i] == MS_CHEW) {
            ground = m_kind[i];
            row = kind_row[ground];
            ground = field[wall];
            time = 0;
            if (!can_walk[ground]) {
                wall_time();
            }
            m_timer[i] = time;
            if (!time) {
                m_state[i] = MS_WALK;
                m_frame[i] = FR_SIDE;
            }
        }
    }
    row = old_row;
}

void __fastcall__ foes_restless(unsigned char on) {
    static unsigned char i;
    restless = on;
    if (restless) {
        for (i = FOE_SLOT; i != MOVERS; ++i) {
            n = (m_flags[i] & ~MF_BREAK) | MF_THIEF;
            m_flags[i] = n;
        }
    }
}

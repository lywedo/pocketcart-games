/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define FIRST_REST 120
#define SHAKE_TIME 10
#define CLAWS      8
#define SETTLE     60
#define FIRST_COL  1
#define LAST_COL   14
#define LAST_LEFT  (LAST_COL - 2)
#define ROW        16
#define LAST_ROW   (11 * ROW)
#define STRENGTH   2
#define MARK_BLINK 4
#define RULES      0xff

#define EYE_LEFT   0x14
#define EYE_RIGHT  0x1a
#define PUPIL_1    73
#define PUPIL_2    169
#define PUPIL_Y    56
#define MIDDLE     7
#define LOOK_FROM  20
#define SHUT_FROM  31
#define SHUT_TO    23

/* top, bottom and row are the cell in column 0. at is the column of the blow that falls now, end the last one. */
#pragma bss-name (push, "ZEROPAGE")
unsigned char cat_fight, cat_left, cat_state, cat_timer, cat_hits, cat_way;
static unsigned char move_row, left, right, top, bottom;
static unsigned char at, end, row, block, i, n, cell;
#pragma bss-name (pop)

#pragma bss-name (push, "XBSS")
static unsigned char turn, jar, dice, bluff, seen, eyes, again, group;
static unsigned char strength, solid, shards, sore;
static unsigned char slap, slapped[JARS];
#pragma bss-name (pop)

#define MOVE(column) ((cat_moves + (column))[move_row])

void cat_start(void) {
    cat_fight = stage_rec[SR_PIC] >> 5 & 3;
    if (!cat_fight) {
        return;
    }
    move_row = (unsigned char)(cat_fight - 1) * CM_BYTES;
    cat_left = MOVE(CM_HITS);
    group = MOVE(CM_ANTS);
    cat_hits = turn = jar = dice = again = eyes = slap = sore = 0;
    slapped[0] = slapped[1] = slapped[2] = 0;
    cat_state = CS_AWAY;
    cat_timer = FIRST_REST;
    cue(CQ_BOSS);
}

/* The pot and a jar, in turn. */
static void choose(void) {
    cell = CELL_AT(m_x[0], m_y[0]);
    if (turn) {
        for (i = JARS; i; --i) {
            if (++jar >= JARS) {
                jar = 0;
            }
            n = jar_at[jar];
            if (n != NO_CELL) {
                cell = n;
                break;
            }
        }
    }
    turn ^= 1;
    left = cell & 15;
    top = cell & 0xf0;
    if (cat_fight == FIGHT_TAIL) {
        cat_way = left > MIDDLE ? DIR_RIGHT : DIR_LEFT;
        left = FIRST_COL;
        right = LAST_COL;
        if (top == LAST_ROW) {
            top -= ROW;
        }
        bottom = top + ROW;
        return;
    }
    cat_way = DIR_UP;
    if (left != FIRST_COL) {
        --left;
    }
    if (left > LAST_LEFT) {
        left = LAST_LEFT;
    }
    if (top) {
        top -= ROW;
    }
    if (top > LAST_ROW - 2 * ROW) {
        top = LAST_ROW - 2 * ROW;
    }
    right = left + 2;
    bottom = top + 2 * ROW;
}

static void mark(void) {
    cat_state = CS_MARK;
    cat_timer = MOVE(CM_MARK);
    sfx_play(SFX_MARK);
}

static void marks_draw(void) {
    if ((unsigned char)pc_frames & MARK_BLINK) {
        return;
    }
    n = 4;
    do {
        --n;
        ef_x = n & 1 ? (unsigned char)(right << 4) + 12 : (unsigned char)(left << 4) + 4;
        ef_y = n & 2 ? bottom + 44 : top + 36;
        draw_effect(EF_MARK);
    } while (n);
    if (cat_fight == FIGHT_TAIL) {
        ef_x = cat_way == DIR_RIGHT ? CELL_X(FIRST_COL) : CELL_X(LAST_COL);
        ef_y = bottom + 32;
        draw_effect(EF_ARROW_RIGHT + cat_way);
    }
}

static void __fastcall__ eyes_show(unsigned char open) {
    n = open;
    if (eyes == n) {
        return;
    }
    row_n = 2;
    block = n ? BLK_CAT + CAT_EYES : RULES;
    field_row(EYE_LEFT, block);
    if (n) {
        block += 2;
    }
    field_row(EYE_RIGHT, block);
    eyes = n;
}

static void __fastcall__ pupils_draw(unsigned char column) {
    if (eyes) {
        n = column;
        ef_y = PUPIL_Y;
        ef_x = PUPIL_1 + n;
        draw_effect(EF_PUPIL);
        ef_x = PUPIL_2 + n;
        draw_effect(EF_PUPIL);
    }
}

static unsigned char __fastcall__ inside(unsigned char where) {
    n = where;
    if (n < top || n >= (unsigned char)(bottom + ROW)) {
        return 0;
    }
    n &= 15;
    return n >= at && n <= end;
}

/* Everything from column at to column end. */
static void strike(void) {
    i = MOVERS;
    do {
        --i;
        if (m_state[i] > MS_ENTER && m_state[i] != MS_BEATEN && inside(CELL_AT(m_x[i], m_y[i]))) {
            if (i) {
                foe_hurt(i, CRUSHED);
            } else {
                pot_hurt();
            }
        }
    } while (i);
    solid = 0;
    for (cell = top | at; ; ) {
        i = jar_in(cell);
        if (i != JARS && slapped[i] != slap) {
            slapped[i] = slap;
            shove_way = cat_way;
            jar_shove(i);
        }
        n = field[cell];
        if (n == G_WET) {
            field_set(cell, G_FLOOR);
            effect_at(cell, EF_PUFF);
        } else if (n == G_BAKED) {
            field_set(cell, G_CRACKED);
            ++solid;
        } else if (n == G_CRACKED) {
            field_set(cell, G_SHARDS);
            effect_at(cell, EF_CRASH);
            ++solid;
        } else if (n == G_SHARDS) {
            field_set(cell, G_FLOOR);
            shards = 1;
        }
        if ((cell & 15) != end) {
            ++cell;
        } else if (cell >= bottom) {
            break;
        } else {
            cell += ROW + at - end;
        }
    }
    for (i = FOE_SLOT; i != MOVERS; ++i) {
        if (m_state[i] == MS_CHEW && inside(m_next[i])) {
            foes_rewall(m_next[i]);
        }
    }
}

/* From here on in $6000: the home bank has no room for all of it. */
#pragma code-name (push, "XDATA")

static void jerk(void) {
    scene_pose(1);
    cat_state = CS_JERK;
    cat_timer = MOVE(CM_JERK);
}

static void one_hit(void) {
    if (stage_over) {
        return;
    }
    ++cat_hits;
    if (!--cat_left) {
        stage_end(ST_RESULT, 0);
        jerk();
        tell(EV_CAT);
        score_add(score_tune[SC_CAT]);
        sfx_play(SFX_MEOW);
    } else if (!--group) {
        group = MOVE(CM_ANTS);
        waves_go_on();
    }
}

void cat_hit(void) {
    if (cat_state != CS_HOLD || sore) {
        sfx_play(SFX_SHELL);
        return;
    }
    sore = CAT_SORE;
    sfx_play(SFX_HIT);
    cue(CQ_LIGHT);
    one_hit();
}

static void lands(void) {
    scene_shake(SHAKE_TIME);
    scene_pose(1);
    panel(FX_QUAKE);
    cue(CQ_SLAP);
    sfx_play(SFX_SLAP);
    cat_state = CS_HOLD;
    cat_timer = MOVE(CM_HOLD);
    if (shards) {
        jerk();
        for (i = MOVE(CM_JERK_HITS); i; --i) {
            one_hit();
        }
    }
}

static void cover(void) {
    cover_y1[0] = row >> 4;
    cover_on = 1;
}

/* The tail with its tip in column at. From the left its three cells begin outside for two steps. */
static unsigned char tail_draw(void) {
    row_n = 3;
    if (cat_way == DIR_RIGHT) {
        cover_x1[0] = at;
        block = BLK_CAT + CAT_TAIL_R;
        cell = at - 2;
        if (at == FIRST_COL) {
            ++cell;
            ++block;
            row_n = 2;
        }
    } else {
        cover_x0[0] = at;
        block = BLK_CAT + CAT_TAIL_L;
        cell = at;
    }
    cover();
    return field_row(top + cell, block) && field_row(bottom + cell, block + 3);
}

static void sweep(void) {
    if (cat_timer || !tail_draw()) {
        return;
    }
    cat_timer = MOVE(CM_REACH);
    end = at;
    strike();
    if (solid == 2) {
        --strength;
    }
    if (shards || !strength || at == (cat_way == DIR_RIGHT ? LAST_COL : FIRST_COL)) {
        lands();
    } else {
        at += way_cell[cat_way];
    }
}

/* The blow falls in the frame after the last row: both in one would be the longest frame of the game. */
static void paw_down(void) {
    if (row > bottom) {
        row = bottom;
        at = left;
        end = right;
        strike();
        lands();
        return;
    }
    row_n = 3;
    for (i = MOVE(CM_REACH); i; --i) {
        if (row == top) {
            block = BLK_CAT + CAT_PAW;
        }
        if (!field_row(row | left, block)) {
            return;
        }
        cover();
        row += ROW;
        if (row > bottom) {
            return;
        }
        if (block != BLK_CAT + CAT_ARM) {
            block += 3;
        }
    }
}

static void reach(void) {
    cat_state = CS_REACH;
    cat_timer = shards = row = 0;
    ++slap;
    cover_x0[0] = left;
    cover_x1[0] = right;
    cover_y0[0] = 0;
    block = BLK_CAT + CAT_ARM;
    if (cat_fight == FIGHT_TAIL) {
        strength = STRENGTH;
        cover_y0[0] = top >> 4;
        row = bottom;
        at = cat_way == DIR_RIGHT ? FIRST_COL : LAST_COL;
    }
}

static void gone(void) {
    cover_on = 0;
    cat_state = CS_AWAY;
    cat_timer = MOVE(CM_AWAY);
    if (!cat_left) {
        tell(EV_STAGE);
        cue(CQ_WIN);
        end_wait = SETTLE;
        return;
    }
    n = MOVE(CM_TWICE);
    again = n && cat_hits >= n && !again;
    if (again && !stage_over) {
        choose();
        mark();
    }
}

static void paw_up(void) {
    row_n = 3;
    for (i = MOVE(CM_LEAVE); i; --i) {
        if (!field_row(row | left, RULES)) {
            return;
        }
        if (!row) {
            gone();
            return;
        }
        row -= ROW;
        cover();
    }
}

/* One column back: its cells in one frame, the tail's new end in the next. */
static void tail_back(void) {
    if (cat_timer) {
        if (cat_timer == MOVE(CM_LEAVE) - 1) {
            tail_draw();
        }
        return;
    }
    row_n = 1;
    field_row(top | at, RULES);
    field_row(bottom | at, RULES);
    if (at == (cat_way == DIR_RIGHT ? FIRST_COL : LAST_COL)) {
        gone();
        return;
    }
    at -= way_cell[cat_way];
    cat_timer = MOVE(CM_LEAVE);
}

void cat_update(void) {
    if (cat_timer) {
        --cat_timer;
    }
    if (sore) {
        --sore;
    }
    switch (cat_state) {
    case CS_AWAY:
        if (cat_timer || stage_over) {
            return;
        }
        choose();
        if (cat_fight != FIGHT_EYES) {
            mark();
            return;
        }
        seen = cell & 15;
        dice += (unsigned char)(dice << 2) + 13 + (unsigned char)pc_frames;
        bluff = dice < MOVE(CM_BLUFF);
        cat_state = CS_LOOK;
        cat_timer = MOVE(CM_LOOK);
        return;
    case CS_LOOK:
        eyes_show(!bluff || cat_timer < SHUT_TO || cat_timer > SHUT_FROM);
        pupils_draw(cat_timer < LOOK_FROM ? seen : MIDDLE);
        if (!cat_timer) {
            if (bluff) {
                choose();
            }
            mark();
        }
        return;
    case CS_MARK:
        if (cat_timer) {
            marks_draw();
            pupils_draw(seen);
        } else if (eyes) {
            eyes_show(0);
        } else {
            reach();
        }
        return;
    case CS_REACH:
        if (cat_fight == FIGHT_TAIL) {
            sweep();
        } else {
            paw_down();
        }
        return;
    case CS_HOLD:
        if (cat_timer == MOVE(CM_HOLD) - CLAWS) {
            scene_pose(0);
        }
    case CS_JERK:
        if (!cat_timer) {
            scene_pose(0);
            cat_state = CS_LEAVE;
        }
        return;
    default:
        if (cat_fight == FIGHT_TAIL) {
            tail_back();
        } else {
            paw_up();
        }
    }
}

#pragma code-name (pop)

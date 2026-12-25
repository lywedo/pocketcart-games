/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define LINE        28
#define PART        7
#define PARTS       (LINE / PART)
#define ALL_PARTS   ((1 << PARTS) - 1)
#define BLANK       HUD_CHAR(' ')
#define DIGIT       HUD_CHAR('0')
#define TENS        10

#define AT_JARS   0
#define AT_MENDS  4
#define AT_LUMPS  7
#define AT_GLAZE  10
#define AT_WAVES  14
#define AT_SCORE  18
#define AT_STAGE  25
#define DIGITS    5
#define WAVES     3
#define PART_LEFT  1
#define PART_MID   2
#define PART_RIGHT 4
#define PART_END   8

enum { ASK_JARS, ASK_MENDS, ASK_LUMPS, ASK_GLAZE, ASK_WAVES, ASKS };

/* \1 to \3 are the enemies of the next wave. */
static const char *const text[MSG_LAST + 1] = {
    "",
    "B: FIRE   A: CLAY",
    "A: TAKE OR SET CLAY",
    "NEXT  \1 \2 \3",
    "PAUSE",
    "JAR TAKEN!",
    "RETURN!",
    "NO ROOM FOR MORE CLAY",
    "LAST WAVE"
};
static const unsigned char text_size[MSG_LAST + 1] = { LINE, 17, 19, 11, 5, 10, 7, 21, 9 };
static const unsigned char text_at[MSG_LAST + 1] = { 0, 5, 4, 9, 11, 9, 10, 4, 9 };
/* Turns of 8 frames; 0 stays until something else is said. */
static const unsigned char stays[MSG_LAST + 1] = { 0, 23, 24, 30, 0, 12, 12, 8, 15 };

#pragma bss-name (push, "ZEROPAGE")
static const char *words;
static unsigned char put_at, i, c, size;
#pragma bss-name (pop)

static unsigned char said, later, turns, dirty, asked;

/* pc_tiles does the same in four times the cycles. */
#define LINE_AT (0x2000 + 32 * HUD_ROW + HUD_COL)
#define PACKET  4
#define put(byte) (pc_vbuf[put_at] = (byte), ++put_at)

#pragma bss-name (push, "XBSS")
static unsigned char status[LINE + 1];
static unsigned char shown_mends, shown_lumps, shown_wave, shown_seconds;
static unsigned int shown_score;
static unsigned char kept, kept_turns;
#pragma bss-name (pop)

static void ask_jars(void) {
    for (i = 0; i != JARS; ++i) {
        c = j_state[i];
        c = c == J_LOST ? ICON_JAR_GONE : c == J_HOME ? ICON_JAR : ICON_JAR_OUT;
        if (status[AT_JARS + i] != c) {
            status[AT_JARS + i] = c;
            dirty |= PART_LEFT;
        }
    }
}

/* c, below 100, at i and i + 1. */
static void number(void) {
    status[i] = BLANK;
    if (c >= TENS) {
        status[i] = DIGIT;
        do {
            c -= TENS;
            ++status[i];
        } while (c >= TENS);
    }
    ++i;
    status[i] = DIGIT + c;
}

static void ask_glaze(void) {
    c = glaze_seconds;
    if (shown_seconds == c) {
        return;
    }
    shown_seconds = c;
    dirty |= PART_MID;
    i = AT_GLAZE + 1;
    if (c) {
        status[AT_GLAZE] = ICON_GLAZE_RED - GZ_RED + glaze;
        number();
    } else {
        status[AT_GLAZE] = status[AT_GLAZE + 1] = status[AT_GLAZE + 2] = BLANK;
    }
}

static void ask_waves(void) {
    c = cat_fight ? cat_left : wave;
    if (shown_wave == c) {
        return;
    }
    shown_wave = c;
    dirty |= PART_RIGHT;
    if (cat_fight) {
        status[AT_WAVES] = ICON_PAW;
        i = AT_WAVES + 1;
        number();
        return;
    }
    for (i = 0; i != WAVES; ++i) {
        status[AT_WAVES + i] = i < c ? ICON_WAVE_DONE : i == c ? ICON_WAVE_NOW : i < waves ? ICON_WAVE_NEXT : BLANK;
    }
}

static void ask(void) {
    if (++asked >= ASKS) {
        asked = 0;
    }
    switch (asked) {
    case ASK_JARS:
        ask_jars();
        break;
    case ASK_WAVES:
        ask_waves();
        break;
    case ASK_GLAZE:
        ask_glaze();
        break;
    case ASK_MENDS:
        if (shown_mends != mends) {
            shown_mends = mends;
            status[AT_MENDS + 1] = DIGIT + mends;
            dirty |= PART_LEFT;
        }
        break;
    default:
        if (shown_lumps != lumps) {
            shown_lumps = lumps;
            status[AT_LUMPS] = lumps ? ICON_LUMP : ICON_LUMP_NONE;
            status[AT_LUMPS + 1] = DIGIT + lumps;
            dirty |= PART_MID;
        }
    }
}

/* Running after the real score needs no division, which would cost a quarter of a frame. */
static void count_up(void) {
    if ((unsigned int)(score - shown_score) >= TENS) {
        shown_score += TENS;
        i = AT_SCORE + DIGITS - 2;
    } else {
        ++shown_score;
        i = AT_SCORE + DIGITS - 1;
    }
    for (;;) {
        c = status[i] + 1;
        if (c <= DIGIT + 9 || i == AT_SCORE) {
            break;
        }
        status[i] = DIGIT;
        --i;
    }
    status[i] = c;
    dirty |= PART_RIGHT | PART_END;
}

void hud_start(void) {
    for (i = 0; i != LINE; ++i) {
        status[i] = BLANK;
    }
    status[LINE] = 0;
    for (i = 0; i != DIGITS + 1; ++i) {
        status[AT_SCORE + i] = DIGIT;
    }
    status[AT_MENDS] = ICON_MEND;
    shown_mends = shown_lumps = shown_wave = 0xff;
    asked = said = later = turns = kept_turns = shown_seconds = 0;
    kept = MSG_PAUSE;
    shown_score = 0;
    while (shown_score != score) {
        count_up();
    }
    status[AT_STAGE] = DIGIT + 1 + load_dish;
    status[AT_STAGE + 1] = HUD_CHAR('-');
    status[AT_STAGE + 2] = DIGIT + 1 + (unsigned char)(stage - load_dish * DISH_STAGES);
    do {
        ask();
    } while (asked);
    dirty = 0;
    pc_text(HUD_COL, HUD_ROW, (const char *)status);
}

static unsigned char __fastcall__ put_part(unsigned char from) {
    static unsigned char left;
    i = from;
    put_at = pc_vbuf_len;
    if (put_at > PC_VBUF_SIZE - PART - PACKET) {
        return 0;
    }
    put(LINE_AT >> 8);
    put((LINE_AT & 0xff) + i);
    put(PART);
    words = said ? text[said] : (const char *)status;
    size = text_size[said];
    i -= text_at[said];
    left = PART;
    do {
        c = BLANK;
        if (i < size) {
            c = words[i];
            if (c < BLANK) {
                if (c < ' ') {
                    --c;
                    c = next_kinds[c];
                    c = c == KINDS ? BLANK : ICON_FOE + c;
                } else {
                    c = HUD_CHAR(c);
                }
            }
        }
        put(c);
        ++i;
    } while (--left);
    pc_vbuf[put_at] = 0;
    pc_vbuf_len = put_at;
    return 1;
}

/* Either looks for a change or draws a part: never both in one frame. */
void hud_step(void) {
    static unsigned char bit, from;
    if (turns && !((unsigned char)pc_frames & 7) && !--turns) {
        said = MSG_NONE;
        hud_message(later);
    }
    if (!dirty) {
        if (shown_score != score) {
            count_up();
        } else {
            ask();
        }
        return;
    }
    /* From the right, so that the wave dots go before the words beside them come. */
    from = LINE - PART;
    for (bit = PART_END; !(dirty & bit); bit >>= 1) {
        from -= PART;
    }
    if (put_part(from)) {
        dirty &= ~bit;
    }
}

void __fastcall__ hud_message(unsigned char msg) {
    /* A cricket beaten by its own seed may be the last of its wave, and both are said in one frame. */
    if (msg == MSG_NEXT && said == MSG_RETURN) {
        later = msg;
        return;
    }
    later = MSG_NONE;
    said = msg;
    turns = stays[said];
    dirty = ALL_PARTS;
}

void hud_pause(void) {
    i = said;
    said = kept;
    kept = i;
    i = turns;
    turns = kept_turns;
    kept_turns = i;
    dirty = ALL_PARTS;
}

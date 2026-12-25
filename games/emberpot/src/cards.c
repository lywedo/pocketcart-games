/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "game.h"

#define WIDE         32
#define NAME         18
#define DIGITS       6
#define TENS         10
#define BOXES        4
#define SYMBOLS      8
#define BLANK        HUD_CHAR(' ')
#define DIGIT        HUD_CHAR('0')

#define CARD_TIME    90
#define PICTURE_TIME 420
#define LAST_TIME    1200
#define HOP_TIME     20
#define RESULT_LAST  130
#define RESULT_STEPS (JARS + 3)
#define CARRY_STAGE  2
#define WIDE_LINE    6
#define WIDE_FROM    22

#define ANY_KEY (PAD_START | PAD_A | PAD_B)

/* Every line of a page: column, row, letters, 0. A column 0 ends the page. */
#pragma rodata-name (push, "FAR0")
static const char page_title[] =
    "\012\022PRESS START\0"
    "\005\024SELECT: POTTER'S MARK\0"
    "\007\026B: FIRE   A: CLAY\0";
static const char page_link[] = "\011\030LINK EXTRAS ON\0";
static const char page_best[] = "\012\031BEST\0";
static const char page_mark[] =
    "\011\006POTTER'S MARK\0"
    "\005\025START: OPEN   B: BACK\0";
static const char page_wrong[] = "\005\022NO STAGE HAS THIS MARK\0";
static const char page_carry[] = "\006\026A AT A JAR: CARRY IT\0";
static const char page_clear[] = "\012\007STAGE CLEAR\0" "\010\015WALLS\0" "\010\023SCORE\0" "\010\025BEST\0";
static const char page_clay[] = "\014\020CLAY RIM\0";
static const char page_glazed[] = "\013\020GLAZED RIM\0";
static const char page_gold[] = "\010\020GOLD RIM\0";
static const char page_lost[] = "\010\023SCORE\0" "\010\025BEST\0" "\004\030START: AGAIN   B: TITLE\0";
static const char page_jars[] = "\006\006THE LAST JAR IS GONE\0";
static const char page_pieces[] = "\006\006THE POT IS IN PIECES\0";
static const char page_dish_1[] =
    "\010\024THE COBALT PLATE\0" "\005\026THE POTTER IS ASLEEP.\0" "\003\030KEEP THREE JARS TILL DAWN.\0";
static const char page_dish_2[] =
    "\010\024THE CELADON POND\0" "\002\026GLAZE STILL RUNS IN STREAMS.\0" "\004\030THE TOY BOX STANDS OPEN.\0";
static const char page_dish_3[] =
    "\005\024THE THREE-COLOUR ROAD\0" "\004\026THE KILN BREATHES STEAM.\0" "\010\030DAWN IS NOT FAR.\0";
static const char page_end_1[] = "\004\024MORNING AT THE WORKSHOP.\0" "\007\026THE JARS ARE SAFE.\0";
static const char page_end_2[] = "\003\024THE POTTER OPENS THE KILN.\0" "\005\026SOMEBODY KEPT IT WARM.\0";
static const char page_end_3[] = "\002\024THE CAT SLEEPS BY THE JARS.\0" "\006\026GOOD NIGHT, EMBERPOT.\0";
static const char page_score[] = "\002\030SCORE\0" "\021\030GOLD RIMS\0";
#pragma rodata-name (pop)

extern const char stage_names[];

#pragma code-name (push, "XDATA")
#pragma rodata-name (push, "XDATA")

unsigned char gold_rims;

#pragma bss-name (push, "XBSS")
static char line[WIDE + 1];
static unsigned char x, y, i, n, c, at_x;
static unsigned char box[BOXES];
static unsigned int best, wait, code, points;
static unsigned char now, skip, kinds_seen;
#pragma bss-name (pop)

static const char *const dish_page[DISHES] = { page_dish_1, page_dish_2, page_dish_3 };
static const char *const end_page[3] = { page_end_1, page_end_2, page_end_3 };
static const unsigned char symbol[SYMBOLS] = {
    ICON_JAR, ICON_LUMP, ICON_GLAZE_RED, ICON_GLAZE_ICE, ICON_GLAZE_MOON, ICON_WAVE_NOW, ICON_ARROW_UP, ICON_PAW
};

/* line goes to x, y, with the picture on or off. Beside a large solid only the widest lines keep their place. */
static void show(void) {
    at_x = x;
    if (card_aside && y != WIDE_LINE && y < WIDE_FROM) {
        at_x += card_aside;
    }
    if (pc_ppu_mask) {
        pc_put(at_x, y, line);
    } else {
        pc_text(at_x, y, line);
    }
}

/* under is free on every card: scene_load fills it again. */
static void __fastcall__ say(const char *page) {
    pc_far_copy(under, page, CELLS, PC_FAR0);
    for (i = 0; under[i]; ++i) {
        x = under[i];
        ++i;
        y = under[i];
        ++i;
        for (n = 0; under[i]; ++i) {
            line[n] = HUD_CHAR(under[i]);
            ++n;
        }
        line[n] = 0;
        show();
    }
}

static void __fastcall__ show_one(unsigned char tile) {
    line[0] = tile;
    line[1] = 0;
    show();
}

static void __fastcall__ show_tens(unsigned int tens) {
    line[DIGITS] = 0;
    line[DIGITS - 1] = DIGIT;
    for (i = DIGITS - 1; i; ) {
        --i;
        line[i] = DIGIT + tens % TENS;
        tens /= TENS;
    }
    show();
}

static void show_number(void) {
    x = 14;
    line[0] = DIGIT + 1 + stage / DISH_STAGES;
    line[1] = HUD_CHAR('-');
    line[2] = DIGIT + 1 + stage % DISH_STAGES;
    line[3] = 0;
    show();
}

/* The number, the name and the mark, from row y on. */
static void show_stage(void) {
    show_number();
    y += 2;
    pc_far_copy(line, stage_names + stage * NAME, NAME, PC_FAR3);
    for (n = NAME; line[n - 1] == ' '; --n) {
        ;
    }
    line[n] = 0;
    x = WIDE / 2 - (n >> 1);
    while (n) {
        --n;
        line[n] = HUD_CHAR(line[n]);
    }
    show();
    if (stage) {
        y += 3;
        code = stage_mark[stage];
        for (x = 18; x != 10; x -= 2) {
            show_one(symbol[(unsigned char)code & 7]);
            code >>= 3;
        }
    }
}

static void __fastcall__ open_card(unsigned char card) {
    now = card;
    card_load(card);
    pc_oam_begin();
}

static void card_frame(void) {
    card_step(now);
    cues_send();
    snd_update();
    pc_frame();
}

/* Until a key or the end of the time. */
static void __fastcall__ stay(unsigned int frames) {
    pc_screen_on();
    for (wait = frames; wait; --wait) {
        card_frame();
        if (pc_pad_new & ANY_KEY) {
            return;
        }
    }
}

/* 0: back to the title. */
static unsigned char mark_run(void) {
    static unsigned char at, wrong;
    state = ST_MARK;
    open_card(CARD_MARK);
    say(page_mark);
    pc_screen_on();
    at = wrong = 0;
    for (;;) {
        /* One line of the queue a frame holds all four boxes and the arrow below. */
        y = 13;
        for (i = 0; i != BOXES * 3; ++i) {
            line[i] = BLANK;
        }
        line[i] = 0;
        for (i = 0; i != BOXES; ++i) {
            line[(unsigned char)(i * 3)] = symbol[box[i]];
        }
        x = 11;
        show();
        y = 15;
        for (i = 0; i != BOXES; ++i) {
            line[(unsigned char)(i * 3)] = i == at ? ICON_ARROW_UP : BLANK;
        }
        show();
        card_frame();
        c = pc_pad_new;
        if (!c) {
            continue;
        }
        if (wrong) {
            wrong = 0;
            y = 18;
            x = 5;
            for (i = 0; i != 22; ++i) {
                line[i] = BLANK;
            }
            line[i] = 0;
            show();
            card_frame();
        }
        if (c & PAD_B) {
            return 0;
        }
        if (c & (PAD_START | PAD_A)) {
            code = 0;
            for (i = 0; i != BOXES; ++i) {
                code = code << 3 | box[i];
            }
            for (i = 1; i != STAGES; ++i) {
                if (stage_mark[i] == code) {
                    stage = i;
                    return 1;
                }
            }
            sfx_play(SFX_SHELL);
            wrong = 1;
            say(page_wrong);
            continue;
        }
        sfx_play(SFX_MOVE);
        if (c & PAD_RIGHT) {
            ++at;
        }
        if (c & PAD_LEFT) {
            --at;
        }
        at &= BOXES - 1;
        if (c & PAD_UP) {
            ++box[at];
        }
        if (c & PAD_DOWN) {
            --box[at];
        }
        box[at] &= SYMBOLS - 1;
    }
}

void title_run(void) {
    tell(EV_TITLE);
    do {
        state = ST_TITLE;
        open_card(CARD_TITLE);
        say(page_title);
        if (pc_link) {
            say(page_link);
        }
        if (best) {
            say(page_best);
            x = 15;
            show_tens(best);
        }
        music_play(SONG_TITLE);
        panel(FX_CLEAR);
        pc_screen_on();
        do {
            card_frame();
            c = pc_pad_new;
            if (pc_switch[SW_OPEN_SHELF]) {
                if (c & PAD_RIGHT && stage != STAGES - 1) {
                    ++stage;
                } else if (c & PAD_LEFT && stage) {
                    --stage;
                }
                y = live ? 27 : 14;
                show_number();
            }
        } while (!(c & (PAD_START | PAD_SELECT)));
        sfx_play(SFX_OK);
    } while (!(c & PAD_START) && !mark_run());
}

void dish_card_run(void) {
    state = ST_CARD;
    c = stage / DISH_STAGES;
    open_card(CARD_DISH_1 + c);
    say(dish_page[c]);
    stay(PICTURE_TIME);
}

void stage_card_run(void) {
    state = ST_CARD;
    open_card(CARD_STAGE);
    y = 7;
    show_stage();
    stage_load(stage);
    kinds_seen = 0;
    c = 0;
    if ((stage_rec[SR_PIC] & 3) == PIC_CAT) {
        line[0] = ICON_PAW;
        line[1] = BLANK;
        c = 2;
    }
    for (i = 0; i != stage_rec[SR_COUNT]; ++i) {
        n = stage_rec[SR_WAVES + (unsigned char)(i << 1)] & WV_KIND;
        if (!(kinds_seen >> n & 1)) {
            kinds_seen |= 1 << n;
            line[c] = ICON_FOE + n;
            line[c + 1] = BLANK;
            c += 2;
        }
    }
    line[c] = 0;
    x = WIDE / 2 - (c >> 1);
    y = 17;
    show();
    if (stage == CARRY_STAGE) {
        say(page_carry);
    }
    stay(CARD_TIME);
}

static unsigned char walls_standing(void) {
    n = 0;
    for (i = 0; i != CELLS; ++i) {
        c = field[i];
        if (c == G_BAKED || c == G_CRACKED) {
            ++n;
        }
    }
    return n;
}

static void show_scores(void) {
    if (score > best) {
        best = score;
    }
    x = 18;
    y = 19;
    show_tens(score);
    y = 21;
    show_tens(best);
}

void result_run(void) {
    static unsigned char step, walls;
    walls = walls_standing();
    open_card(CARD_RESULT);
    y = 5;
    show_number();
    say(page_clear);
    panel_scene();
    music_play(SONG_CLEAR);
    pc_screen_on();
    points = skip = 0;
    for (step = 0; step != RESULT_STEPS; ++step) {
        x = 18;
        if (step < jars_left) {
            points += score_tune[SC_JAR_HOME];
            score_add(score_tune[SC_JAR_HOME]);
            y = 10;
            show_tens(points);
            x = 8 + (step << 1);
            show_one(ICON_JAR);
            sfx_play(SFX_HOME);
        } else if (step < JARS) {
            continue;
        } else if (step == JARS) {
            points = 0;
            for (n = walls; n; --n) {
                points += score_tune[SC_WALL];
                score_add(score_tune[SC_WALL]);
            }
            y = 13;
            show_tens(points);
        } else if (step == JARS + 1) {
            if (jars_left != JARS) {
                say(jars_left == 1 ? page_clay : page_glazed);
            } else if (pot_broke) {
                say(page_glazed);
            } else {
                ++gold_rims;
                score_add(score_tune[SC_GOLD_RIM]);
                say(page_gold);
                x = 18;
                show_tens(score_tune[SC_GOLD_RIM]);
                panel(FX_PARTY);
            }
        } else {
            show_scores();
        }
        for (wait = skip ? 1 : step == RESULT_STEPS - 1 ? RESULT_LAST : HOP_TIME; wait; --wait) {
            card_frame();
            if (pc_pad_new & ANY_KEY) {
                skip = 1;
                break;
            }
        }
    }
}

unsigned char lost_run(void) {
    open_card(CARD_LOST);
    say(jars_then ? page_pieces : page_jars);
    say(page_lost);
    show_scores();
    y = 10;
    show_stage();
    music_play(SONG_LOST);
    tell(EV_LOSE);
    panel_scene();
    pc_screen_on();
    do {
        card_frame();
        c = pc_pad_new;
    } while (!(c & (PAD_START | PAD_B)));
    return c & PAD_START;
}

void ending_run(void) {
    static unsigned char page;
    state = ST_END;
    tell(EV_WIN);
    if (score > best) {
        best = score;
    }
    for (page = 0; page != 3; ++page) {
        open_card(CARD_END_1 + page);
        say(end_page[page]);
        if (!page) {
            music_play(SONG_DAWN);
        }
        panel_scene();
        if (page == 2) {
            say(page_score);
            x = 8;
            show_tens(score);
            x = 27;
            c = gold_rims;
            if (c >= TENS) {
                c -= TENS;
                show_one(DIGIT + 1);
            }
            ++x;
            show_one(DIGIT + c);
            panel(FX_PARTY);
            stay(LAST_TIME);
        } else {
            stay(PICTURE_TIME);
        }
    }
}

#pragma rodata-name (pop)
#pragma code-name (pop)

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The screens without play: title, story, stage card, results, game over, ending. */

#include <string.h>
#include "pcart.h"
#include "chr.h"
#include "engine.h"
#include "game.h"
#include "gen_bg.h"
#include "gen_data.h"
#include "gen_spr.h"
#include "sound.h"
#include "tune.h"

#define VALLEY_RATE  16
#define CARD_FRAMES  120
#define PAGE_FRAMES  480        /* a page of the story that is left alone */
#define STEPS        6
#define STEP_FRAMES  8
#define INTROS       3          /* cards 0 to 2, then those of the stages, then the endings */
#define FIRST_ENDING 6
#define CARDS_ALL    8
#define BANKS_A_CARD (CARD_INTRO_2 - CARD_INTRO_1)
#define LINES        3
#define TITLE_BLINK  32
#define RESULT_WAIT  600
#define COUNT_STEP   10         /* points / 10 a frame, while the bonus is counted */
#define RESULT_FEET  208
#define OVER_FEET    112
#define LINK_BUZZES  2
#define GATES        4
#define ANY_KEY      (PAD_A | PAD_B | PAD_START)

/* One of the pieces that take turns in work RAM: see over.h. */
#pragma code-name ("CARDS")
#pragma rodata-name ("CARDS")
#pragma bss-name ("CARDSBSS")

static const char start_text[] = "PRESS START";
static const char no_start[] = "           ";
static const char how_1[] = "B SHOOT  A JUMP";
static const char how_2[] = "DOWN+B IN AIR GROWS A SPRING";
static const char link_text[] = "BUZZ AND GLOW ON POCKETCART";
static const char stage_text[] = "STAGE";
static const char gate_text[] = "GATE";
static const char stage_names[][15] = { "THE TERRACES", "WASHDAY RIDGE", "THE GREAT LAWN" };
static const char clear_text[] = "THE MACHINE IS BROKEN";
static const char beds_text[] = "BEDS";
static const char of_text[] = "/";
static const char time_text[] = "TIME";
static const char colon_text[] = ":";
static const char hearts_text[] = "HEARTS";
static const char bonus_text[] = "BONUS";
static const char zero_text[] = "0";
static const char patchy_text[] = "PATCHY";
static const char green_text[] = "GREEN";
static const char bloom_text[] = "FULL BLOOM";
static const char over_text[] = "GAME OVER";
static const char continue_text[] = "CONTINUE";
static const char title_text[] = "TITLE";
static const char mark_text[] = ">";
static const char no_mark[] = " ";
static const char red_rows[] = { 0x0f, 0x0f, 0x0f, 0x0f, 0x0f, 0x0f, 0x0f, 0x0f, 0 };   /* colour squares of the border */

/* The pages of the story lie at home, code and all: the bank that keeps this piece is full. */
#pragma rodata-name (push, "RODATA")

/* The three lines of a page lie one after the other, each with its 0. */
static const char intro_1_text[] = "EVERY SPRING TANSY CARRIES\0SEED FROM HILL TO HILL.\0IT IS A FAMILY JOB.";
static const char intro_2_text[] = "THIS SPRING THE HILLS ARE\0GONE. BARON BAIZE HAS MOWN\0THEM. HE LIKES THINGS FLAT.";
static const char intro_3_text[] = "TANSY HAS ONE BAG LEFT,\0A BRASS POPPER, AND VERY\0POOR AIM. IT WILL DO.";
static const char ending_1_text[] = "BAIZE: THERE IS A DAISY\0ON MY LAWN. THERE ARE\0NINE THOUSAND DAISIES.";
static const char ending_2_text[] = "HE KEPT ONE SMALL SQUARE.\0THE REST RAN WILD.\0THE END";

static const char *const card_texts[CARDS_ALL] = { intro_1_text, intro_2_text, intro_3_text, 0, 0, 0, ending_1_text, ending_2_text };
static const unsigned char *const card_screens[CARDS_ALL] = {
    intro_1_screen, intro_2_screen, intro_3_screen, card_1_screen, card_2_screen, card_3_screen, ending_1_screen, ending_2_screen
};
/* 0: those of the title */
static const unsigned char *const card_colours[CARDS_ALL] = { 0, pal_lawn, 0, 0, pal_washday, pal_lawn, pal_lawn, 0 };
/* 0: nobody stands there */
static const unsigned char card_x[CARDS_ALL] = { INTRO_1_X, 0, 0, CARD_1_X, CARD_2_X, CARD_3_X, 0, ENDING_2_X };
static const unsigned char card_feet[CARDS_ALL] = { INTRO_1_FEET, 0, 0, CARD_1_FEET, CARD_2_FEET, CARD_3_FEET, 0, ENDING_2_FEET };

static const char all_text[] = "THE HILLS ARE WILD AGAIN";
static const char lost_text[] = "TRIES LOST";
static const char score_text[] = "SCORE";

#pragma rodata-name (pop)

static unsigned char n, blink, leaning, lean_wait, card, step, step_t;
static const char   *words;
static unsigned int  wait, bonus, shown, limit;
static unsigned int  far_at, middle_at, front_at;

void draw_open(void);
void title_tansy(void);         /* solids.s: nothing without the solid chip */

static void __fastcall__ blank(unsigned char screen) {
    pc_screen_off();
    pc_split_begin();
    pc_scroll_x = 0;
    pc_palette(pal_title);
    pc_chr(0, CHR_BG_A_TITLE);
    pc_chr(1, CHR_BG_C_STRIP);
    pc_fill(0);
    hud_trim(0);
    hud_trim(1);
    hud_trim(28);
    hud_trim(29);
    pc_text(0, 30, red_rows);
    pc_text(24, 31, red_rows);
    draw_open();
    wall_hint = 0;
    screen_id = screen;
}

static void __fastcall__ picture(const unsigned char *screen) {
    pc_far_screen(screen, BG_SCREENS_BANK, 0x20);
    pc_far_screen(screen, BG_SCREENS_BANK, 0x24);
}

/* The valley under the logo. The splits have to be set again before every frame. */
static void valley(void) {
    far_at += TITLE_SPEED_FAR;
    middle_at += TITLE_SPEED_MIDDLE;
    front_at += TITLE_SPEED_FRONT;
    if (--lean_wait == 0) {
        lean_wait = VALLEY_RATE;
        leaning = (leaning + 2) & 6;
    }
    pc_split_begin();
    pc_split(TITLE_LINE_FAR, far_at >> 8, CHR_BG_A_TITLE + TITLE_VALLEY + leaning);
    pc_split(TITLE_LINE_MIDDLE, middle_at >> 8, PC_KEEP);
    pc_split(TITLE_LINE_FRONT, front_at >> 8, PC_KEEP);
    pc_split(TITLE_LINE_TEXT, 0, CHR_BG_C_STRIP);
}

static void pick_text(void) {
    hud_number(16, 25, stage_no + 1, 1);
    hud_number(23, 25, gate_no, 1);
}

/* The cheat: Left and Right choose the stage, Up and Down the gate. */
static void pick(void) {
    if (blink == 1) {
        hud_text(10, 25, stage_text);
        hud_text(18, 25, gate_text);
    }
    if ((pc_pad_new & PAD_RIGHT) && stage_no + 1 < STAGES) {
        ++stage_no;
    } else if ((pc_pad_new & PAD_LEFT) && stage_no) {
        --stage_no;
    } else if (pc_pad_new & PAD_UP) {
        gate_no = (gate_no + 1) & (GATES - 1);
    } else if (pc_pad_new & PAD_DOWN) {
        gate_no = (gate_no - 1) & (GATES - 1);
    }
    pick_text();
}

void title_show(void) {
    blank(SC_TITLE);
    pc_chr(1, CHR_BG_A_TITLE + TITLE_LOGO);
    picture(title_screen);
    hud_text(10, 24, start_text);
    hud_text(8, 26, how_1);
    hud_text(2, 27, how_2);
    if (pc_link >= LINK_BUZZES) {
        hud_text(2, 28, link_text);
    }
    stage_no = 0;
    gate_no = GATE_START;
    far_at = middle_at = front_at = 0;
    leaning = 0;
    lean_wait = VALLEY_RATE;
    valley();
    pc_screen_on();
    pc_event(EV_TITLE);
    pc_fx(FX_CLEAR);
    music_play(SONG_TITLE);
    blink = 0;
    do {
        ++blink;
        if ((blink & (TITLE_BLINK - 1)) == 0) {
            hud_text(10, 24, blink & TITLE_BLINK ? no_start : start_text);
        }
        if (pc_switch[SW_PICK_STAGE]) {
            pick();
        }
        valley();
        title_tansy();
        frame();
    } while (!(pc_pad_new & PAD_START));
    sfx_play(SFX_MENU);
}

/* Tansy alone, on a screen without play. */
static void __fastcall__ stand(unsigned char x, unsigned char feet, unsigned char pose) {
    memset(foe_kind, 0, FOES);
    memset(plant_on, 0, PLANTS);
    memset(pick_kind, 0, PICKUPS);
    memset(shot_on, 0, SHOTS);
    memset(fshot_on, 0, FSHOTS);
    cam_x = 0;
    hero_x = x;
    hero_y = feet;
    hero_safe = hero_hidden = 0;
    hero_pic = pose;
    hero_arm = PIC_NONE;
    draw_all();
}

/* Draws a card with the screen off. */
static void __fastcall__ lay(unsigned char which, unsigned char screen) {
    card = which;
    blank(screen);
    if (card_colours[card]) {
        pc_far_copy(pc_pal, card_colours[card], sizeof pc_pal, BG_SCREENS_BANK);
    }
    pc_chr(0, CHR_BG_B_CARDS + CARD_INTRO_1 + card * BANKS_A_CARD);
    picture(card_screens[card]);
}

void card_show(void) {
    lay(INTROS + stage_no, SC_CARD);
    stand(card_x[card], card_feet[card], PIC_CHEER_2);
    hud_text(12, 21, stage_text);
    hud_number(18, 21, stage_no + 1, 1);
    hud_text(16 - (strlen(stage_names[stage_no]) >> 1), 23, stage_names[stage_no]);
    pc_screen_on();
    pc_fx(FX_STAGE_1 + stage_no);
    for (n = CARD_FRAMES; n; --n) {
        frame();
        if (pc_pad_new & ANY_KEY) {
            break;
        }
    }
}

static void count_bonus(void) {
    bonus = hearts * (SCORE_HEART / 10);
    limit = stage_mins * 60 + stage_secs;
    while (limit + SCORE_TIME_STEP <= stage_head.par) {
        limit += SCORE_TIME_STEP;
        bonus += SCORE_TIME / 10;
    }
    if (beds == stage_head.beds) {
        bonus += SCORE_FULL_BLOOM / 10;
    } else if (beds * 100 >= stage_head.beds * GREEN_PERCENT) {
        bonus += SCORE_GREEN / 10;
    }
}

static void stamp(void) {
    if (beds == stage_head.beds) {
        hud_text(11, 21, bloom_text);
        pc_event(EV_FULL_BLOOM);
        pc_fx(FX_BLOOM);
        sfx_play(SFX_QUILT);
    } else if (beds * 100 >= stage_head.beds * GREEN_PERCENT) {
        hud_text(13, 21, green_text);
    } else {
        hud_text(13, 21, patchy_text);
    }
}

static void cheers(void) {
    stand(CARD_1_X, RESULT_FEET, wait & 16 ? PIC_CHEER_1 : PIC_CHEER_2);
    frame();
}

void results_show(void) {
    blank(SC_RESULT);
    count_bonus();
    hud_text(6, 6, clear_text);
    hud_text(8, 10, beds_text);
    hud_number(18, 10, beds, 2);
    hud_text(20, 10, of_text);
    hud_number(21, 10, stage_head.beds, 2);
    hud_text(8, 12, time_text);
    hud_number(18, 12, stage_mins, 2);
    hud_text(20, 12, colon_text);
    hud_number(21, 12, stage_secs, 2);
    hud_text(8, 14, hearts_text);
    hud_number(22, 14, hearts, 1);
    hud_text(8, 17, bonus_text);
    hud_text(22, 17, zero_text);
    stand(CARD_1_X, RESULT_FEET, PIC_CHEER_1);
    pc_screen_on();
    pc_event(EV_RESULTS);
    cue(HAPTIC_WIN);
    music_play(SONG_CLEAR);
    shown = 0;
    while (shown != bonus) {
        shown += COUNT_STEP;
        if (shown > bonus) {
            shown = bonus;
        }
        hud_number(17, 17, shown, 5);
        sfx_play(SFX_TICK);
        frame();
    }
    add_score(bonus);
    stamp();
    wait = RESULT_WAIT;
    do {
        cheers();
        --wait;                 /* not in the condition: cc65 then tests the low byte only */
    } while (wait && !(pc_pad_new & ANY_KEY));
}

unsigned char over_show(void) {
    blank(SC_OVER);
    hud_text(11, 9, over_text);
    hud_text(12, 16, continue_text);
    hud_text(12, 18, title_text);
    hud_text(10, 16, mark_text);
    stand(CARD_1_X, OVER_FEET, PIC_DOWN);
    pc_screen_on();
    music_play(SONG_OVER);
    n = 1;
    do {
        frame();
        if (pc_pad_new & (PAD_UP | PAD_DOWN | PAD_SELECT)) {
            n ^= 1;
            hud_text(10, 16, n ? mark_text : no_mark);
            hud_text(10, 18, n ? no_mark : mark_text);
            sfx_play(SFX_MENU);
        }
    } while (!(pc_pad_new & (PAD_START | PAD_A)));
    return n;
}

#pragma code-name (push, "CODE")

/* A page of the story. 1: Start, and the rest is skipped. */
static unsigned char __fastcall__ page(unsigned char which, unsigned char screen) {
    lay(which, screen);
    words = card_texts[card];
    for (n = 0; n < LINES; ++n) {
        hud_text((unsigned char)(33 - strlen(words)) >> 1, CARD_TEXT_ROW + n * CARD_TEXT_STEP, words);
        words += strlen(words) + 1;
    }
    step = step_t = 0;
    if (card_x[card]) {
        stand(card_x[card], card_feet[card], PIC_RUN_1);
    }
    pc_screen_on();
    for (wait = PAGE_FRAMES; wait; --wait) {
        frame();
        if (pc_pad_new & ANY_KEY) {
            sfx_play(SFX_MENU);
            return pc_pad_new & PAD_START;
        }
        if (card_x[card] && ++step_t == STEP_FRAMES) {
            step_t = 0;
            if (++step == STEPS) {
                step = 0;
            }
            stand(card_x[card], card_feet[card], PIC_RUN_1 + step);
        }
    }
    fade_out();
    return 0;
}

void intro_show(void) {
    if (!page(0, SC_CARD) && !page(1, SC_CARD)) {
        page(INTROS - 1, SC_CARD);
    }
}

/* The whole game: every stage that was won, added up in main.c. */
static void final_show(void) {
    blank(SC_END);
    hud_text(4, 6, all_text);
    hud_text(8, 10, beds_text);
    hud_number(17, 10, all_beds, 3);
    hud_text(20, 10, of_text);
    hud_number(21, 10, BEDS_IN_ALL, 3);
    hud_text(8, 12, time_text);
    hud_number(19, 12, all_mins, 2);
    hud_text(21, 12, colon_text);
    hud_number(22, 12, all_secs, 2);
    hud_text(8, 14, lost_text);
    hud_number(22, 14, tries_lost, 2);
    hud_text(8, 17, score_text);
    hud_number(18, 17, score, 5);
    hud_text(23, 17, zero_text);
    hud_text(10, 21, start_text);
    wait = 0;
    stand(CARD_1_X, RESULT_FEET, PIC_CHEER_1);
    pc_screen_on();
    pc_event(EV_WIN);
    do {
        ++wait;
        cheers();
    } while (!(pc_pad_new & PAD_START));
}

void end_show(void) {
    music_play(SONG_END);
    cue(HAPTIC_WIN);
    pc_fx(FX_BLOOM);
    if (!page(FIRST_ENDING, SC_END)) {
        page(FIRST_ENDING + 1, SC_END);
    }
    final_show();
}

#pragma code-name (pop)

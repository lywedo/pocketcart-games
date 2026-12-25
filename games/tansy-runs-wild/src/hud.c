/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The status strip, one field a frame, and the text of the plain screens. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "tune.h"

#define TEXT_MOST  32
#define ROW        2
#define COLOURS_AT 30           /* the row where the colour squares of the picture begin */

#define AT_HEARTS  2
#define AT_SEED    6
#define AT_COUNT   8
#define AT_SCORE   11
#define AT_BEDS    19
#define AT_HAT     26
#define AT_TRIES   28

#define T_HEART    0x81
#define T_NO_HEART 0x82
#define T_SEEDS    0x83
#define T_BED      0x85
#define T_HAT      0x86
#define T_FULL     0x88
#define T_HALF     0x89
#define T_EMPTY    0x8a
#define T_BAR_LEFT 0x8b
#define T_BAR_RIGHT 0x8c
#define T_TRIM     0x8d
#define T_TINS     0x8f         /* seed 1 has its picture two tiles after this, seed 2 four */
#define T_ZERO     0xb0
#define T_SPACE    0xa0

#define SAY_MOST   11
#define DIGITS     5
#define BAR        6
#define UNSEEN     0xff

enum { F_HEARTS, F_SEED, F_SCORE, F_BEDS, F_TRIES, FIELDS };

#pragma bss-name (push, "XBSS")
static unsigned char text_buf[TEXT_MOST + 1];
static unsigned char say_buf[SAY_MOST];
static unsigned char seen[FIELDS];
static unsigned char digit_buf[DIGITS + 2];
static unsigned int  seen_score, left;
static unsigned int  sum;
#pragma bss-name (pop)

static unsigned char at, n, field, place, say_t, say_on, say_new;

static const unsigned char colours[] = { 0xcf, 0xbf, 0x0f, 0x0f, 0xcf, 0x0f, 0x8f, 0x0f, 0 };
static const unsigned char colours_boss[] = { 0xcf, 0xbf, 0xcf, 0xff, 0xff, 0x0f, 0x8f, 0x0f, 0 };
static const unsigned int tens[DIGITS] = { 10000, 1000, 100, 10, 1 };

static void __fastcall__ put(unsigned char x, unsigned char y) {
    if (pc_ppu_mask) {
        pc_put(x, y, (const char *)text_buf);
    } else {
        pc_text(x, y, (const char *)text_buf);
    }
}

void __fastcall__ hud_text(unsigned char x, unsigned char y, const char *text) {
    for (at = 0; at < TEXT_MOST && text[at]; ++at) {
        text_buf[at] = text[at] + FONT_FIRST;
    }
    text_buf[at] = 0;
    put(x, y);
}

/* The digit of left at place, and left without it. */
static unsigned char next_digit(void) {
    n = T_ZERO;
    while (left >= tens[place]) {
        left -= tens[place];
        ++n;
    }
    ++place;
    return n;
}

void __fastcall__ hud_number(unsigned char x, unsigned char y, unsigned int number, unsigned char digits) {
    left = number;
    place = DIGITS - digits;
    at = 0;
    while (place < DIGITS) {
        text_buf[at] = next_digit();
        ++at;
    }
    place = 0;
    text_buf[at] = 0;
    put(x, y);
}

/* Two digits of a number below 100 at text_buf[at]. */
static void __fastcall__ two(unsigned char number) {
    n = T_ZERO;
    while (number >= 10) {
        number -= 10;
        ++n;
    }
    text_buf[at] = n;
    text_buf[at + 1] = number + T_ZERO;
    at += 2;
}

static unsigned char __fastcall__ send(unsigned char x) {
    return pc_tiles(x, ROW, text_buf, at);
}

static unsigned char put_hearts(void) {
    for (at = 0; at < HERO_HEARTS; ++at) {
        text_buf[at] = at < hearts ? T_HEART : T_NO_HEART;
    }
    return send(AT_HEARTS);
}

/* The picture of the seed in use and how many are left. */
static unsigned char put_seed(void) {
    at = 2;
    if (seed) {
        text_buf[0] = T_TINS + seed + seed;
        two(tin_n);
    } else {
        text_buf[0] = T_SEEDS;
        text_buf[2] = text_buf[3] = '-' + FONT_FIRST;
        at = 4;
    }
    text_buf[1] = text_buf[0] + 1;
    text_buf[at] = T_SPACE;
    ++at;
    return send(AT_SEED);
}

static unsigned char put_bar(void) {
    n = 0;
    left = 0;
    sum = boss_hp << 2;
    sum += sum << 1;            /* 12 half blocks */
    at = boss_tab[BT_HP + stage_head.boss];
    while (left < sum) {
        left += at;
        ++n;
    }
    text_buf[0] = T_BAR_LEFT;
    for (at = 1; at <= BAR; ++at) {
        if (n >= 2) {
            text_buf[at] = T_FULL;
            n -= 2;
        } else {
            text_buf[at] = n ? T_HALF : T_EMPTY;
            n = 0;
        }
    }
    text_buf[at] = T_BAR_RIGHT;
    ++at;
    return send(AT_SCORE);
}

static unsigned char put_beds(void) {
    text_buf[0] = T_BED;
    at = 1;
    two(beds);
    text_buf[at] = '/' + FONT_FIRST;
    ++at;
    two(stage_head.beds);
    return send(AT_BEDS);
}

static unsigned char put_tries(void) {
    text_buf[0] = tries + T_ZERO;
    at = 1;
    return send(AT_TRIES);
}

static void put_score(void) {
    if (!place) {
        if (seen_score == score) {
            return;
        }
        seen_score = score;
        left = score;
    }
    digit_buf[place] = next_digit();
    if (place < DIGITS) {
        return;
    }
    place = 0;
    digit_buf[DIGITS] = T_ZERO;
    digit_buf[DIGITS + 1] = T_SPACE;
    if (!pc_tiles(AT_SCORE, ROW, digit_buf, DIGITS + 2)) {
        seen_score = ~score;
    }
}

/* The fields are drawn again in the frames that follow. */
void hud_hush(void) {
    say_on = say_new = say_t = 0;
    for (n = 0; n < FIELDS; ++n) {
        seen[n] = UNSEEN;
    }
    seen_score = ~score;
    place = 0;
}

void __fastcall__ hud_say(const char *text, unsigned char frames) {
    at = 0;
    while (text[at]) {
        say_buf[at] = text[at] + FONT_FIRST;
        ++at;
    }
    while (at < SAY_MOST) {
        say_buf[at] = T_SPACE;
        ++at;
    }
    say_on = say_new = 1;
    say_t = frames;
    place = 0;
}

void __fastcall__ hud_trim(unsigned char y) {
    n = T_TRIM + ((y & 1) << 1);
    for (at = 0; at < TEXT_MOST; ++at) {
        text_buf[at] = n + (at & 1);
    }
    text_buf[at] = 0;
    pc_text(0, y, (const char *)text_buf);
}

void hud_open(void) {
    hud_trim(0);
    hud_trim(1);
    for (at = 0; at < TEXT_MOST; ++at) {
        text_buf[at] = T_SPACE;
    }
    text_buf[AT_SEED] = T_SEEDS;
    text_buf[AT_SEED + 1] = T_SEEDS + 1;
    text_buf[AT_HAT] = T_HAT;
    text_buf[AT_HAT + 1] = T_HAT + 1;
    pc_text(0, ROW, (const char *)text_buf);
    pc_text(0, COLOURS_AT, (const char *)(boss_st ? colours_boss : colours));
    field = 0;
    hud_hush();
}

void hud_step(void) {
    if (say_t && --say_t == 0) {
        hud_hush();
    }
    if (say_new) {
        if (pc_tiles(AT_COUNT, ROW, say_buf, SAY_MOST)) {
            say_new = 0;
        }
        return;
    }
    if (!place && ++field >= FIELDS) {
        field = 0;
    }
    switch (field) {
    case F_HEARTS:
        if (seen[F_HEARTS] != hearts && put_hearts()) {
            seen[F_HEARTS] = hearts;
        }
        return;
    case F_TRIES:
        if (seen[F_TRIES] != tries && put_tries()) {
            seen[F_TRIES] = tries;
        }
        return;
    }
    if (say_on) {
        return;
    }
    switch (field) {
    case F_SEED:
        n = seed ? tin_n | seed << 6 : 0;
        if (seen[F_SEED] != n && put_seed()) {
            seen[F_SEED] = seed ? tin_n | seed << 6 : 0;
        }
        return;
    case F_BEDS:
        if (seen[F_BEDS] != beds && put_beds()) {
            seen[F_BEDS] = beds;
        }
        return;
    }
    if (!boss_st) {
        put_score();
    } else if (seen[F_SCORE] != boss_hp && put_bar()) {
        seen[F_SCORE] = boss_hp;
    }
}

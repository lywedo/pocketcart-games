/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "game.h"
#include "scene.h"
#include "story.h"
#include "gfx_bg.h"
#include "live.h"

#define STRIPS 4
#define NO_LINE 0xff
#define FADE_STEPS 4
#define FADE_RATE 3
#define FAST 10
#define PAGE_WAIT 480
#define PAGE_LEN 100
#define BLACK 0x0f
#define TEXT_BANK PC_FAR3

struct strip {
  unsigned char line, bank, frames, rate;
};

struct card {
  const unsigned char *screen;
  unsigned char far_bank, common, text_col, text_row;
  struct strip strips[STRIPS];
  unsigned char spr_slots[4];
  const unsigned char *sprites;
  unsigned char spr_count;
  unsigned char pal[32];
  unsigned char cyc_pal, cyc_steps, cyc_rate, cyc_cols[24];
};

struct page {
  unsigned char card;
  char text[PAGE_LEN];
};

enum {
  C_INTRO1, C_INTRO2, C_INTRO3, C_STAGE1, C_STAGE2, C_STAGE3, C_STAGE4, C_BEATEN1, C_BEATEN2, C_BEATEN3,
  C_ENDING1, C_ENDING2
};
enum { P_INTRO = 0, P_STAGE1 = 3, P_ENDING = 10 };

#pragma rodata-name (push, "FAR3")
/* From P_STAGE1 a stage's card and the words of its beaten rival take turns. */
static const struct page pages[] = {
  { C_INTRO1, "LANTERN FESTIVAL NIGHT.\nONE PAPER LANTERN HAS HUNG\nOVER BAO'S BUN STALL FOR\nTHREE GENERATIONS." },
  { C_INTRO2, "BOSS WOK WANTS EVERY STALL\nUNDER HIS GOLDEN WOK SIGN.\nTONIGHT HIS CREW RAN OFF\nWITH THE LANTERN." },
  { C_INTRO3, "NO LANTERN, NO STALL.\nTHAT IS THE RULE OF THE\nSTREET. BAO ROLLS UP HIS\nSLEEVES." },
  { C_STAGE1, "CHILI:\nFRESH OFF THE GRILL!" },
  { C_BEATEN1, "CHILI:\nOW, OW! THE LANTERN? MOCHI\nTOOK IT UP OVER THE ROOFS!" },
  { C_STAGE2, "MOCHI:\nCATCH ME IF YOU CAN,\nBUN BOY!" },
  { C_BEATEN2, "MOCHI:\nFINE, FINE! NOODLE HAS IT,\nDOWN AT THE TEMPLE BRIDGE." },
  { C_STAGE3, "NOODLE:\nNOBODY CROSSES MY BRIDGE." },
  { C_BEATEN3, "NOODLE:\nTOO LATE. WOK IS HANGING\nIT OVER HIS OWN GATE." },
  { C_STAGE4, "WOK:\nONE STREET. ONE SIGN.\nONE WOK." },
  { C_ENDING1, "WOK:\n...YOUR BUNS WERE ALWAYS\nBETTER THAN MINE ANYWAY." },
  { C_ENDING2, "THE LANTERN IS BACK OVER\nBAO'S STALL. TONIGHT THE\nBUNS ARE ON THE HOUSE,\nEVEN FOR WOK'S CREW." },
};
#pragma rodata-name (pop)

#pragma rodata-name (push, "XDATA")
static const char prompt[] = "A:NEXT  START:SKIP";
#pragma rodata-name (pop)

#pragma bss-name (push, "XBSS")
static struct card card;
static struct page page;
static unsigned char base[32];
static unsigned char strip_t[STRIPS], strip_f[STRIPS];
static unsigned char cyc_t, cyc_f;
static unsigned char press, leave, moving, solids, pos, row, col, glyph;
static unsigned int waited;

#pragma code-name (push, "XDATA")

static void set_strips(void) {
  static unsigned char i;
  static const struct strip *s;
  s = card.strips;
  pc_chr(1, s->bank + 2 * strip_f[0]);
  pc_split_begin();
  for (i = 1; i < STRIPS; ++i) {
    ++s;
    if (s->line == NO_LINE) {
      break;
    }
    pc_split(s->line, 0, s->bank + 2 * strip_f[i]);
  }
}

static void animate(void) {
  static unsigned char i, moved;
  static const struct strip *s;
  moved = 0;
  s = card.strips;
  for (i = 0; i < STRIPS && s->line != NO_LINE; ++i) {
    if (s->frames > 1 && ++strip_t[i] >= s->rate) {
      strip_t[i] = 0;
      if (++strip_f[i] >= s->frames) {
        strip_f[i] = 0;
      }
      moved = 1;
    }
    ++s;
  }
  if (moved) {
    set_strips();
  }
  if (card.cyc_steps && ++cyc_t >= card.cyc_rate) {
    cyc_t = 0;
    if (++cyc_f >= card.cyc_steps) {
      cyc_f = 0;
    }
    memcpy(pc_pal + 1 + 4 * card.cyc_pal, card.cyc_cols + 3 * cyc_f, 3);
    pc_pal_dirty = 1;
  }
}

static void frame(void) {
  if (moving) {
    animate();
  }
  if (solids) {
    live(LIVE_CARD_TICK);
  }
  pc_frame();
  snd_update();
  if (pc_pad_new & PAD_START) {
    leave = 1;
  }
  if (pc_pad_new & (PAD_A | PAD_B)) {
    press = 1;
  }
}

/* Shows base with level steps of brightness taken off, long enough to be seen. */
static void __fastcall__ dim(unsigned char level) {
  static unsigned char i, c, drop;
  drop = level << 4;
  for (i = 0; i < 32; ++i) {
    c = base[i];
    pc_pal[i] = (c & 0x30) < drop ? BLACK : c - drop;
  }
  pc_pal_dirty = 1;
  for (i = 0; i < FADE_RATE; ++i) {
    frame();
  }
}

static void picture_off(void) {
  static unsigned char level;
  moving = 0;
  if (pc_ppu_mask) {
    memcpy(base, pc_pal, 32);
    for (level = 1; level <= FADE_STEPS; ++level) {
      dim(level);
    }
  }
  solids = 0;
  pc_screen_off();
  snd_update();
  scene_close();
  pc_oam_begin();
}

static void show_card(void) {
  static unsigned char level;
  picture_off();
  pc_far_copy(&card, gfx_cards + (unsigned int)page.card * sizeof(card), sizeof(card), GFX_CARDS_FAR_BANK);
  pc_far_screen(card.screen, card.far_bank, 0x20);
  snd_update();
  pc_text(card.text_col + 5, card.text_row + 8, prompt);
  pc_far_copy(pc_oam, card.sprites, (unsigned int)card.spr_count << 2, card.far_bank);
  pc_chr(0, card.common);
  memcpy(pc_chr_slot + 2, card.spr_slots, 4);
  memset(strip_t, 0, STRIPS);
  memset(strip_f, 0, STRIPS);
  cyc_t = 0;
  cyc_f = 0;
  set_strips();
  memcpy(base, card.pal, 32);
  if (live_on) {
    live_card = page.card;
    live(LIVE_CARD_OPEN);
    memcpy(base + 16, live_pal, 16);
    solids = 1;
  }
  memset(pc_pal, BLACK, 32);
  pc_pal_dirty = 1;
  pc_screen_on();
  snd_update();
  for (level = FADE_STEPS; level; ) {
    --level;
    dim(level);
  }
  moving = 1;
}

static void type_one(void) {
  glyph = page.text[pos];
  if (glyph == '\n') {
    row += 2;
    col = card.text_col;
  } else {
    if (glyph != ' ') {
      pc_tiles(col, row, &glyph, 1);
    }
    ++col;
  }
  ++pos;
}

static void __fastcall__ show_page(unsigned char n) {
  pc_far_copy(&page, pages + n, sizeof(page), TEXT_BANK);
  show_card();
  pos = 0;
  row = card.text_row;
  col = card.text_col;
  while (page.text[pos] && !leave) {
    for (n = press ? FAST : 1; n && page.text[pos]; --n) {
      type_one();
    }
    frame();
  }
  press = 0;
  for (waited = 0; waited < PAGE_WAIT && !press && !leave; ++waited) {
    frame();
  }
  if (press || leave) {
    sfx_play(SFX_MENU);
  }
  press = 0;
}

static unsigned char __fastcall__ show_pages(unsigned char first, unsigned char last) {
  static unsigned char n, end;
  n = first;
  end = last;
  leave = 0;
  press = 0;
  while (n <= end && !leave) {
    show_page(n);
    ++n;
  }
  picture_off();
  return leave;
}

unsigned char story_intro(void) {
  return show_pages(P_INTRO, P_STAGE1);
}

unsigned char __fastcall__ story_stage_card(unsigned char stage) {
  stage = P_STAGE1 + 2 * stage;
  return show_pages(stage, stage);
}

unsigned char __fastcall__ story_between(unsigned char next_stage) {
  next_stage = P_STAGE1 + 2 * next_stage;
  return show_pages(next_stage - 1, next_stage);
}

unsigned char story_ending(void) {
  return show_pages(P_ENDING, P_ENDING + 1);
}

#pragma code-name (pop)
#pragma bss-name (pop)

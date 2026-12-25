/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* The four stages of two parts each: who fights where, and the walk to the right between the parts. */

#include "fight.h"
#include "live.h"

/* Bao walks no further right than this while the world moves instead. */
#define WALK_X 128
#define GO_X 222
#define GO_Y 128
#define PART_HEAL 32

#pragma bss-name (push, "XBSS")
unsigned char stage, part, leg, go;
static unsigned char go_t, go_fx, walk_x, i, n;
#pragma bss-name (pop)

#pragma rodata-name (push, "XDATA")

/* A leg is one part of one stage: stage * 2 + part. The first two of a list walk in together; the next comes when
   one of them is out. leg_at is where a leg's list starts. */
static const unsigned char en_t[] = {
  T_SKEWER, T_SKEWER,
  T_SKEWER, T_SKEWER, T_CHILI,
  T_TOFU, T_SKEWER, T_TOFU,
  T_SKEWER, T_TOFU, T_MOCHI,
  T_SKEWER, T_TOFU, T_SKEWER,
  T_TOFU, T_SKEWER, T_NOODLE,
  T_TOFU, T_SKEWER,
  T_WOK, T_SKEWER, T_TOFU, T_TOFU
};
static const unsigned char en_c[] = {
  COL_SKEWER, COL_SKEWER2,
  COL_SKEWER2, COL_SKEWER, COL_CHILI,
  COL_TOFU3, COL_SKEWER3, COL_TOFU2,
  COL_SKEWER3, COL_TOFU3, COL_MOCHI,
  COL_SKEWER, COL_TOFU, COL_SKEWER2,
  COL_TOFU, COL_SKEWER, COL_NOODLE,
  COL_TOFU, COL_SKEWER2,
  COL_WOK, COL_SKEWER2, COL_TOFU, COL_TOFU2
};
static const unsigned char leg_at[LEGS] = { 0, 2, 5, 8, 11, 14, 17, 19 };
static const unsigned char leg_n[LEGS]  = { 2, 3, 3, 3, 3, 3, 2, 4 };

/* Frames before a blow, between turns, and of standing off after one. */
const unsigned char leg_react[LEGS] = { 24, 22, 19, 18, 16, 14, 14, 12 };
const unsigned char leg_cool[LEGS]  = { 70, 60, 44, 36, 28, 22, 22, 18 };
const unsigned char leg_back[LEGS]  = { 42, 40, 36, 34, 32, 30, 30, 30 };
/* Chances in 256: an enemy goes for a weapon, an enemy keeps clear of a whirl. */
const unsigned char leg_fetch[LEGS] = { 40, 51, 80, 102, 115, 128, 140, 153 };
const unsigned char leg_dodge[LEGS] = { 0, 0, 50, 64, 80, 90, 100, 115 };

const unsigned char leg_arms[LEGS] = {
  ARM_PIN, 0, ARM_PAN | ARM_CRATE_PIN, 0, ARM_PIN, ARM_CRATE_PIN, ARM_PIN | ARM_PAN, 0
};

static const unsigned char leg_col[LEGS * 2] = { 6, 24, 9, 21, 4, 26, 7, 23, 8, 22, 5, 25, 6, 20, 8, 23 };
static const unsigned char leg_row[LEGS * 2] = { 18, 24, 22, 18, 22, 18, 18, 24, 24, 20, 20, 24, 18, 22, 24, 18 };

#pragma rodata-name (pop)
#pragma code-name (push, "XDATA")

static void crates_new(void) {
  cr_bun = rnd8() & 1;
  n = leg << 1;
  for (i = 0; i < 2; ++i) {
    cr_col[i] = leg_col[n];
    cr_row[i] = leg_row[n];
    ++n;
    if (!part) {
      cr_st[i] = CR_STANDS;
      cr_job[i] = 1;
      jobs2 |= J2_CRATE;
    } else {
      ex = (cr_col[i] << 3) + 8;
      ey = (cr_row[i] << 3) - (i ? 104 : 88);
      evy = 80;
      cr_fx[i] = fx_keep(E_CRATE);
      cr_st[i] = CR_DROPS;
    }
  }
}

static void part_start(void) {
  pc_chr(5, gfx_spr_slots[stage + 1][3]);
  leg = (stage << 1) + part;
  tok_reset();
  rbase = leg_at[leg];
  reinf = leg_n[leg] - 2;
  left_in_round = reinf + 2;
  final_ko = 0;
  fi = 1;
  spawn(1);
  fi = 2;
  spawn(0);
  crates_new();
}

void stage_start(void) {
  part = 0;
  go = GO_NONE;
  fight_clear();
  leg = stage << 1;
  wpn_stage();
  part_start();
}

void __fastcall__ enemy_pick(unsigned char at) {
  u = en_t[at];
  k = en_c[at];
}

void part_clear(void) {
  final_ko = 0;
  chain_stop();
  chain_end();
  banner("K.O.!");
  ban_t = 50;
  scene_rush(14);
  pal_backdrop(0x30);
  flash_t = 3;
  hype = 120;
  go = GO_WAIT;
  go_t = 0;
}

void go_arrow(void) {
  ex = GO_X;
  ey = GO_Y;
  go_fx = fx_keep(E_GO);
  go = GO_ARROW;
  walk_x = f_x[0];
  pc_chr(5, CHR_SPR_WALK + (live_on ? 0 : stage));  /* the live heads of all posts share the first page */
  sfx_play(SFX_GO);
}

static void __fastcall__ crate_pop(unsigned char which) {
  if (cr_st[which] == CR_STANDS) {
    cr_fx[which] = NONE;
    cr_st[which] = CR_BREAKS;
    cr_job[which] = 2;
    jobs2 |= J2_CRATE;
  }
}

/* What lies or flies about goes with the floor. */
static void slide(void) {
  for (i = 0; i < NFX; ++i) {
    if (!fx_t[i] || i == go_fx) {
      continue;
    }
    d = scn_slide[scn_row[fx_y[i] >> 3]];
    if (d) {
      e = fx_x[i];
      if (e < 12) {
        fx_t[i] = 0;
        if (i == bun_fx) {
          bun_fx = NONE;
        }
      } else {
        fx_x[i] = e - d;
      }
    }
  }
  for (i = 0; i < NW; ++i) {
    if (w_st[i] && w_st[i] != W_HELD) {
      e = w_x[i];
      if (e < 12) {
        w_st[i] = W_NONE;
      } else {
        w_x[i] = e - scn_slide[scn_row[w_y[i] >> 3]];
      }
    }
  }
}

static void walk_on(void) {
  e = f_x[0];
  u = walk_x < WALK_X ? WALK_X : walk_x;
  if (e > u) {
    n = e - u;
    if (u > WALK_X) {
      --u;
      ++n;
    }
    f_x[0] = u;
    walk_x = u;
    while (n) {
      --n;
      t = scene_walk(f_y[0] >> 3);
      slide();
      if (t) {
        fx_t[go_fx] = 0;
        go = GO_NONE;
        part = 1;
        t = f_hp[0] + PART_HEAL;
        f_hp[0] = t > HP_BAO ? HP_BAO : t;
        jobs |= J_BAR0;
        part_start();
        return;
      }
    }
    return;
  }
  walk_x = e;
}

void go_blink(void) {
  if (go_fx < NFX) {
    u = ((unsigned char)pc_frames >> 3) & 3;
    fx_img[go_fx] = u == 3 ? NONE : FX_GO0 + (u & 1);
  }
}

/* Once a frame of the fight, after fight_update(). */
void go_tick(void) {
  if (go == GO_WAIT) {
    if (f_on[1] | f_on[2]) {
      return;
    }
    ++go_t;
    if (go_t == 1) {
      crate_pop(0);
    } else if (go_t == 12) {
      crate_pop(1);
    } else if (go_t == 20) {
      go_arrow();
      post_open();
      banner("GO!");
      ban_t = 50;
    }
  } else if (go == GO_ARROW) {
    go_blink();
    walk_on();
  }
}

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* Hits in a row, the skills they set off, and their place on the HUD. */

#include "fight.h"

#define VOLLEYS 4
#define VOLLEY_GAP 24
#define BURST_REACH 72

enum { SK_NONE, SK_BURST, SK_STEAM, SK_FEST };

#define COUNT_COL 2
#define TAG_COL 5
#define TAG_LEN 14
#define WIN_TILES 8
/* In frames; the bar loses a quarter of a tile every 4. */
#define WINDOW (WIN_TILES * 16)

unsigned char combo, combo_t, best_combo, ban_t;
static unsigned char level, due, fresh, win_at, volley, n, j;

#pragma bss-name (push, "ZEROPAGE")
unsigned char sk;
static unsigned char sk_t;
#pragma bss-name (pop)

/* Indexed by the number of skills this chain has set off. */
static const unsigned char ch_at[4] = { 8, 16, 24, 255 };
static const char ch_tag[4][TAG_LEN + 1] = { "HITS >8 BURST ", "HITS >16 STEAM", "HITS >24 FEST ", "HITS          " };

/* Indexed by skill. */
static const char * const sk_name[4] = { "", "LANTERN BURST!", "STEAM BLAST!", "LANTERN FESTIVAL" };
static const unsigned char sk_cue[4] = { 0, Q_BURST, Q_STEAM, Q_FEST };
static const unsigned char sk_sfx[4] = { 0, SFX_BURST, SFX_STEAM, SFX_FEST };
static const unsigned char sk_dmg[4] = { 0, 8, 14, 7 };
static const unsigned char sk_stop[4] = { 0, 8, 12, 4 };
static const unsigned char sk_len[4] = { 0, 30, 44, 12 };
static const unsigned char sk_safe[4] = { 0, 10, 16, 10 };
static const unsigned char sk_flash[4] = { 0, 0x27, 0x30, 0x25 };
static const unsigned char fest_flash[VOLLEYS] = { 0x16, 0x28, 0x2c, 0x30 };

static const unsigned char ring_vx[8] = { 82, 58, 0, 0xc6, 0xae, 0xc6, 0, 58 };
static const unsigned char ring_vy[8] = { 0, 0xdc, 0xce, 0xdc, 0, 36, 50, 36 };
static const unsigned char ring_x[8] = { 20, 14, 0, 0xf2, 0xec, 0xf2, 0, 14 };
static const unsigned char ring_y[8] = { 0xf2, 0xe4, 0xde, 0xe4, 0xf2, 0xfe, 2, 0xfe };
static const unsigned char ring_fl[8] = {
  0, 0, RA_FLIP, RA_FLIP, RA_FLIP | RA_FLIPV, RA_FLIP | RA_FLIPV, RA_FLIPV, RA_FLIPV
};

static const unsigned char tick_note[15] = { 0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33 };

void chain_end(void) {
  combo = 0;
  combo_t = 0;
  level = 0;
  jobs |= J_COMBO;
  jobs2 |= J2_TAG;
}

/* The fight is over: a skill under way gives the stage back at once. */
void chain_stop(void) {
  if (sk) {
    scene_look(LOOK_STAGE);
  }
  sk = SK_NONE;
  due = 0;
  combo_t = 0;
}

void chain_reset(void) {
  sk = SK_NONE;
  due = 0;
  fresh = 0;
  ban_t = 0;
  combo = 0;
  combo_t = 0;
  level = 0;
}

void chain_hit(void) {
  if (sk == SK_FEST) {
    return;
  }
  combo_t = WINDOW;
  if (bao_src == SRC_SKILL) {
    return;
  }
  ++combo;
  if (combo > best_combo) {
    best_combo = combo;
  }
  fresh = 1;
  if (combo == ch_at[level]) {
    ++level;
    due = level;
  }
}

static void freeze_all(void) {
  for (j = 0; j < NF; ++j) {
    f_freeze[j] = n;
  }
}

static void __fastcall__ flash(unsigned char col) {
  pal_backdrop(col);
  flash_t = 4;
}

static void show_name(void) {
  banner(sk_name[sk]);
  ban_t = 50;
}

/* Makes room for a skill's own effects; what the game keeps hold of stays. */
static void clear_effects(void) {
  for (j = 0; j < NFX; ++j) {
    u = fx_t[j];
    if (u != E_DIZZY && u != E_GLOW && u != E_BUN && u != E_CRATE) {
      fx_t[j] = 0;
    }
  }
  fx_hint = NFX - 1;
}

static void skill_start(void) {
  cue = sk_cue[sk];
  sfx_play(sk_sfx[sk]);
  n = sk_stop[sk];
  freeze_all();
  if (sk == SK_BURST) {
    scene_rush(10);
    shake(3, 3);
  } else {
    scene_look(sk == SK_STEAM ? LOOK_STEAM : LOOK_FEST);
    scn_left = sk == SK_STEAM ? 31 : 255;
    shake(sk == SK_STEAM ? 4 : 2, 4);
  }
  flash(sk_flash[sk]);
}

/* A skill also reaches fighters that no other blow may touch: lying, rising or walking in. */
static void __fastcall__ skill_hit(unsigned char who) {
  if (who >= NF || !f_on[who] || f_ko[who]) {
    return;
  }
  vic = who;
  u = f_x[vic];
  e = f_x[0];
  hdir = 0;
  d = u - e;
  if (u < e) {
    hdir = 1;
    d = e - u;
  }
  hd = sk_dmg[sk];
  hk = K_FLING;
  if (sk == SK_BURST) {
    if (d > BURST_REACH) {
      return;
    }
  } else if (sk == SK_STEAM) {
    hk = K_SLAM;
  } else if (volley < VOLLEYS) {
    hk = K_HEAVY;
  }
  if (f_type[vic] == T_WOK) {
    hd >>= 1;
    if (hk != K_FLING || sk == SK_BURST) {
      hk = K_HEAVY;
    }
  }
  st = f_st[vic];
  if (hk == K_HEAVY && (st == S_DOWN || st == S_GETUP)) {
    hk = K_DOWN;
  }
  fi = vic;
  dizzy_off();
  att = NONE;
  bao_src = SRC_SKILL;
  hy = 16;
  apply_hit();
  if (f_hp[vic]) {
    f_freeze[vic] = f_freeze[0];
  }
  f_jug[vic] = 0;
  f_fly[vic] = 1;
  if (hk == K_SLAM) {
    f_vz[vic] = 72;
  }
}

/* Half of the ring: the frame everyone leaves the hitstop is already a heavy one. */
static void __fastcall__ flames(unsigned char from) {
  for (j = from; j < 8; j += 2) {
    ex = f_x[0] + ring_x[j];
    ey = f_y[0] + ring_y[j];
    evx = ring_vx[j];
    evy = ring_vy[j];
    efl = ring_fl[j];
    fx_spawn(E_FLAME);
  }
}

static void __fastcall__ puff(unsigned char who) {
  if (f_on[who]) {
    ex = f_x[who] - 8 + (sk_t & 15);
    ey = f_y[who] - 20;
    ey -= f_z[who];
    evy = -28;
    efl = (sk_t & 4) ? RA_FLIP : 0;
    fx_spawn(E_PUFF);
  }
}

/* Every other bomb falls on an enemy; the rest fall anywhere on the deck, behind the fighters. */
static void bomb(void) {
  j = n >> 3;
  if (!(n & 4) || !f_on[j + 1] || f_ko[j + 1]) {
    ex = (rnd8() & 127) + 32;
    ex += rnd8() & 63;
    ey = (rnd8() & 63) + 44;
    efl = FL_LOW;
  } else {
    ++j;
    ex = f_x[j];
    ey = f_y[j] - 108;
  }
  evy = 80;
  fx_spawn(E_BOMB);
}

static void blast(void) {
  flash(fest_flash[volley]);
  ++volley;
  if (volley > 1 && cue < Q_HEAVY) {
    cue = Q_HEAVY;
  }
  sfx_play(SFX_BOOM);
  n = 4;
  if (volley == VOLLEYS) {
    n = 14;
    shake(4, 4);
  } else {
    shake(2, 4);
  }
  freeze_all();
}

static void skill_done(void) {
  if (sk == SK_FEST) {
    scn_left = 1;
    chain_end();
  }
  sk = SK_NONE;
}

static void skill_step(void) {
  f_inv[0] = sk_safe[sk];
  n = sk_t;
  ++sk_t;
  if (!n) {
    skill_start();
    return;
  }
  if (sk == SK_FEST) {
    if (!volley) {
      if (n == 1) {
        show_name();
      }
    } else if (n < 3) {
      skill_hit(n);
      return;
    }
    if (volley == VOLLEYS) {
      if (n == sk_len[SK_FEST]) {
        skill_done();
      }
    } else if (n == VOLLEY_GAP) {
      blast();
      sk_t = 1;
    } else if (n < 20 && !(n & 3)) {
      bomb();
    }
    return;
  }
  if (n == 1) {
    clear_effects();
    if (sk == SK_BURST) {
      ex = f_x[0];
      ey = f_y[0] - 14;
      fx_spawn(E_BURST);
    } else {
      show_name();
    }
  } else if (n < 4) {
    skill_hit(n - 1);
  } else if (n == sk_len[sk]) {
    skill_done();
  } else if (sk == SK_BURST) {
    if (n == 4) {
      show_name();
    } else if ((n & 0xfe) == 8) {
      flames(n & 1);
    }
  } else if (n < 24 && (n & 6) == 4) {
    puff((n & 1) + 1);
  }
}

void chain_tick(void) {
  if (ban_t && !--ban_t) {
    banner_off();
  }
  if (fresh) {
    fresh = 0;
    if (combo >= 2) {
      jobs |= J_COMBO;
      if (combo == 2 || (level && combo == ch_at[level - 1])) {
        jobs2 |= J2_TAG;
      }
      n = combo - 2;
      if (n > 6) {
        n = (n >> 1) + 3;
      }
      sfx_tick(tick_note[n > 14 ? 14 : n]);
    }
  }
  if (sk) {
    skill_step();
  } else if (due && fight_on) {
    sk = due;
    due = 0;
    sk_t = 0;
    volley = 0;
    skill_step();
  } else if (combo_t) {
    if (pc_switch[SW_ENDLESS]) {
      combo_t = WINDOW;
    } else if (!(f_freeze[0] | f_freeze[1] | f_freeze[2]) && !--combo_t) {
      chain_end();
    }
  }
  if (combo >= 2 && combo_t >> 2 != win_at) {
    jobs2 |= J2_WINDOW;
  }
}

/* The digits of the count, two rows tall, and a spark on them. */
void chain_count(void) {
  tb[0] = ' ';
  tb[1] = ' ';
  tb[2] = ' ';
  tb[3] = ' ';
  if (combo >= 2) {
    n = combo;
    j = '0' - 0x20;
    while (n >= 10) {
      n -= 10;
      ++j;
    }
    if (j != '0' - 0x20) {
      tb[0] = gfx_big_top[j];
      tb[2] = gfx_big_bot[j];
    }
    n += '0' - 0x20;
    tb[1] = gfx_big_top[n];
    tb[3] = gfx_big_bot[n];
    ex = COUNT_COL * 8 + 10;
    ey = 34;
    efl = FL_LOW;
    fx_spawn(combo >= 8 ? E_BLAST : E_SPARK);
  }
  hud_at = HUD_AT(COUNT_COL, 3);
  hud_put(2);
  tb[0] = tb[2];
  tb[1] = tb[3];
  hud_at = HUD_AT(COUNT_COL, 4);
  hud_put(2);
}

/* The next skill; without a chain, blanks for it and for the window's bar. */
void chain_tag(void) {
  static const char blank[TAG_LEN + 1] = "              ";
  win_at = 0;
  hud_at = HUD_AT(TAG_COL, 3);
  if (combo < 2) {
    hud_text(blank);
    hud_at = HUD_AT(TAG_COL, 4);
    hud_text(blank);
    return;
  }
  hud_text(ch_tag[level]);
}

void chain_window(void) {
  if (combo < 2) {
    return;
  }
  win_at = combo_t >> 2;
  hud_at = HUD_AT(TAG_COL, 4);
  hud_n = WIN_TILES;
  hud_bar(win_at);
}

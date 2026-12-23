/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "fight.h"

#define LIE_TIME 24
#define FLY_MAX 50

const unsigned char wpn_icons[W_COUNT] = { FX_ICON_PIN, FX_ICON_PAN };
const unsigned char wpn_digits = FX_DIGIT0;

static const unsigned char wear[W_COUNT] = { 5, 3 };

#pragma bss-name (push, "ZEROPAGE")
unsigned char w_st[NW], w_kind[NW], w_hits[NW], w_own[NW], w_t[NW];
unsigned char w_x[NW], w_xs[NW], w_y[NW], w_z[NW], w_zs[NW], w_vx[NW], w_vz[NW];
unsigned char f_wpn[NF], f_dodge[NF];
static unsigned char j, n;
#pragma bss-name (pop)

void wpn_clear(void) {
  for (j = 0; j < NW; ++j) {
    w_st[j] = W_NONE;
  }
  for (j = 0; j < NF; ++j) {
    f_wpn[j] = 0;
    f_dodge[j] = 0;
  }
}

static void __fastcall__ take(unsigned char who) {
  w_st[wi] = W_HELD;
  w_own[wi] = who;
  f_wpn[who] = wi + 1;
}

/* Lays a weapon at ex, ey; does nothing when both places are taken. */
void __fastcall__ wpn_new(unsigned char kind) {
  for (wi = 0; wi < NW; ++wi) {
    if (!w_st[wi]) {
      w_st[wi] = W_GROUND;
      w_kind[wi] = kind;
      w_hits[wi] = wear[kind];
      w_x[wi] = ex;
      w_y[wi] = ey;
      w_z[wi] = 0;
      w_vx[wi] = 0;
      w_t[wi] = 0;
      return;
    }
  }
}

static void cheat_pan(void) {
  if (f_wpn[0] || f_st[0] > S_RUN || f_ko[0]) {
    return;
  }
  for (wi = 0; wi < NW; ++wi) {
    if (w_hits[wi] == FOREVER && w_st[wi]) {
      if (w_st[wi] == W_GROUND) {
        take(0);
      }
      return;
    }
  }
  for (wi = 0; wi < NW; ++wi) {
    if (w_st[wi] <= W_GROUND) {
      w_kind[wi] = W_PAN;
      w_hits[wi] = FOREVER;
      take(0);
      return;
    }
  }
}

void wpn_stage(void) {
  wpn_clear();
  if (pc_switch[SW_PAN]) {
    cheat_pan();
  }
  n = leg_arms[leg];
  if (n & ARM_PIN) {
    ex = 148;
    ey = 196;
    wpn_new(W_PIN);
  }
  if (n & ARM_PAN) {
    ex = 76;
    ey = 156;
    wpn_new(W_PAN);
  }
}

void wpn_pull(void) {
  for (wi = 0; wi < NW; ++wi) {
    if (w_st[wi] <= W_GROUND && w_hits[wi] != FOREVER) {
      w_kind[wi] = W_PIN;
      w_hits[wi] = wear[W_PIN];
      take(fi);
      return;
    }
  }
}

void wpn_crate(void) {
  if (ex < X_MIN) {
    ex = X_MIN;
  } else if (ex > X_MAX) {
    ex = X_MAX;
  }
  wpn_new((leg_arms[leg] & ARM_CRATE_PIN) ? W_PIN : W_PAN);
  if (wi < NW) {
    w_st[wi] = W_FALL;
    w_z[wi] = 8;
    w_vz[wi] = 40;
  }
}

static void drop_at(void) {
  w_st[j] = W_FALL;
  w_vz[j] = 40;
  w_t[j] = 0;
}

void wpn_drop(void) {
  j = f_wpn[vic];
  if (j) {
    --j;
    f_wpn[vic] = 0;
    w_x[j] = f_x[vic];
    w_y[j] = f_y[vic];
    w_z[j] = f_z[vic] + 16;
    w_vx[j] = hdir ? -10 : 10;
    drop_at();
  }
}

/* A weapon worn out by this hit breaks on the next frame, which is a lighter one. */
void wpn_wear(void) {
  j = f_wpn[att];
  if (j) {
    --j;
    n = w_hits[j];
    if (n != FOREVER && n) {
      w_hits[j] = n - 1;
    }
  }
}

void wpn_throw(void) {
  j = f_wpn[0];
  if (!j) {
    return;
  }
  --j;
  f_wpn[0] = 0;
  w_st[j] = W_FLY;
  n = w_hits[j];
  if (n != FOREVER) {
    w_hits[j] = n - 1;
  }
  w_own[j] = 0;
  w_t[j] = 0;
  w_x[j] = f_x[0];
  w_y[j] = f_y[0];
  w_z[j] = 18;
  w_vx[j] = f_face[0] ? -64 : 64;
  sfx_play(SFX_THROW);
}

void __fastcall__ wpn_swing(unsigned char next) {
  start_move(w_kind[f_wpn[0] - 1] ? M_PAN : next ? M_PIN2 : M_PIN1);
}

static void smash(void) {
  if (w_st[wi] == W_HELD) {
    n = w_own[wi];
    f_wpn[n] = 0;
    ex = f_face[n] ? f_x[n] - 12 : f_x[n] + 12;
    ey = f_y[n] - 20;
    ey -= f_z[n];
  } else {
    ex = w_x[wi];
    ey = w_y[wi] - 8;
    ey -= w_z[wi];
  }
  w_st[wi] = W_NONE;
  for (n = 0; n < 3; ++n) {
    evx = n == 1 ? 24 : n ? -20 : 4;
    evy = -44 + (n << 3);
    fx_spawn(E_SPLINTER);
  }
  sfx_play(SFX_BREAK);
}

static void fly_end(void) {
  if (!w_hits[wi]) {
    smash();
    return;
  }
  j = wi;
  w_vx[j] = NEG(w_vx[j]) ? 12 : -12;
  drop_at();
}

static void fly(void) {
  wpn_move(wi);
  n = w_own[wi];
  if (n) {
    d = f_y[3 - n];
    e = w_y[wi];
    if (e < d) {
      ++w_y[wi];
    } else if (e > d) {
      --w_y[wi];
    }
  }
  n = w_x[wi];
  if (n < X_MIN || n > X_MAX || w_t[wi] > FLY_MAX) {
    sfx_play(SFX_BOUNCE);
    fly_end();
    return;
  }
  for (vic = 1; vic < NF; ++vic) {
    if (w_own[wi] == vic || f_z[vic] > 36 || !can_hit()) {
      continue;
    }
    d = f_x[vic];
    d -= n;
    if ((unsigned char)(d + 14) > 28) {
      continue;
    }
    d = f_y[vic];
    d -= w_y[wi];
    if ((unsigned char)(d + 14) > 28) {
      continue;
    }
    att = NONE;
    bao_src = 1;
    hy = 18;
    hdir = w_vx[wi] >> 7;
    if (!w_kind[wi]) {
      hk = K_DOWN;
      hd = 12;
      hs = SFX_KNOCK;
      hc = Q_HEAVY;
      apply_hit();
      fly_end();
      return;
    }
    hk = K_LAUNCH;
    hd = 16;
    hs = SFX_CLANG;
    hc = Q_PAN;
    apply_hit();
    k = 3 - vic;
    if (w_own[wi] || !f_on[k] || f_ko[k]) {
      fly_end();
      return;
    }
    w_own[wi] = vic;
    w_t[wi] = 0;
    w_vx[wi] = f_x[k] < n ? -64 : 64;
    return;
  }
}

void wpn_update(void) {
  if (pc_switch[SW_PAN]) {
    cheat_pan();
  }
  for (wi = 0; wi < NW; ++wi) {
    st = w_st[wi];
    if (!st) {
      continue;
    }
    if (st == W_FLY) {
      if (!(++w_t[wi] & 3)) {
        n = w_vx[wi] >> 7;
        ex = w_x[wi];
        ex = n ? ex + 16 : ex - 16;
        ey = w_y[wi] - 18;
        efl = n ? RA_FLIP : 0;
        fx_spawn(E_STREAK);
      }
      fly();
      continue;
    }
    n = w_hits[wi];
    if (!n) {
      smash();
      continue;
    }
    if (n == FOREVER && !pc_switch[SW_PAN]) {
      w_hits[wi] = wear[W_PAN];
    }
    if (st == W_FALL) {
      ++w_t[wi];
      n = w_x[wi];
      if (n < X_MIN + 8 || n > X_MAX - 8) {
        w_vx[wi] = 0;
      }
      if (wpn_move(wi)) {
        w_st[wi] = W_GROUND;
        w_t[wi] = LIE_TIME;
        sfx_play(SFX_LAND);
      }
    } else if (st == W_GROUND) {
      if (w_t[wi]) {
        --w_t[wi];
        continue;
      }
      if (!fight_on || f_wpn[0] || f_st[0] > S_RUN) {
        continue;
      }
      d = f_x[0];
      d -= w_x[wi];
      if ((unsigned char)(d + 13) > 26) {
        continue;
      }
      d = f_y[0];
      d -= w_y[wi];
      if ((unsigned char)(d + 10) > 20) {
        continue;
      }
      take(0);
      sfx_play(SFX_PICKUP);
      if (!cue) {
        cue = Q_PICKUP;
      }
    }
  }
}

/* Finds a weapon on the deck that fighter fi could go for, and leaves its place in wi. */
static unsigned char seek(void) {
  for (wi = 0; wi < NW; ++wi) {
    if (w_st[wi] != W_GROUND || w_hits[wi] == FOREVER) {
      continue;
    }
    d = f_x[fi];
    d -= w_x[wi];
    if (NEG(d)) {
      d = -d;
    }
    if (d <= 80) {
      return 1;
    }
  }
  return 0;
}

unsigned char wpn_seek(void) {
  if (f_type[fi] == T_WOK || f_wpn[fi] || !seek()) {
    return 0;
  }
  d = leg_fetch[leg];
  return f_type[fi] == T_NOODLE || rnd8() < d;
}

void wpn_fetch(void) {
  if (!f_ait[fi] || !seek()) {
    f_ai[fi] = AI_CLOSE;
    f_ait[fi] = 0;
    return;
  }
  --f_ait[fi];
  f_tx[fi] = w_x[wi];
  f_aty[fi] = w_y[wi];
  tol = 4;
  ai_move();
  if (f_y[fi] == w_y[wi] && !f_vx[fi] && !w_t[wi]) {
    take(fi);
    sfx_play(SFX_PICKUP);
    f_ai[fi] = AI_CLOSE;
    f_ait[fi] = 20;
  }
}

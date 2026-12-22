/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include "fight.h"

#define HANG 16
#define SPIN_END 28
#define LAST_HIT 24
#define TOFU_HOP 10
#define DODGE_TIME 40

static unsigned char land, ring;
static const unsigned char dodge_p[3] = { 0, 64, 115 };

static void whirl_hit(void) {
  sfx_play(SFX_WHIRL);
  ex = f_x[fi];
  ey = f_y[fi] - 14;
  ey -= f_z[fi];
  ring = fx_spawn(E_RING);
  att = fi;
  bao_src = 0;
  jug_max = 3;
  vic = 0;
  if (!fi) {
    bao_src = 1;
    jug_max = 5;
    vic = 1;
  }
  for (; vic < NF; ++vic) {
    if (!can_hit()) {
      continue;
    }
    d = f_y[vic];
    d -= f_y[fi];
    if ((unsigned char)(d + 12) > 24) {
      continue;
    }
    u = f_z[fi];
    e = f_z[vic];
    if ((unsigned char)(e + 40) < u || e > (unsigned char)(u + 28)) {
      continue;
    }
    d = f_x[vic];
    d -= f_x[fi];
    if ((unsigned char)(d + 28) > 56) {
      continue;
    }
    hdir = d >> 7;
    hy = 18;
    if (fi) {
      hk = land ? K_DOWN : K_LIGHT;
      hd = land ? 7 : 4;
    } else if (land) {
      hk = K_FLING;
      hd = 8;
      scene_rush(8);
    } else {
      hk = f_type[vic] == T_WOK ? K_LIGHT : K_WHIRL;
      hd = 3;
      hc = Q_WHIRL;
    }
    apply_hit();
    if (fi) {
      break;
    }
  }
  jug_max = 3;
  if (!fi) {
    w = 30;
    crate_scan();
  }
}

void whirl_start(void) {
  buf_a = 0;
  buf_b = 0;
  buf_j = 0;
  air_used = 1;
  f_vz[0] = f_z[0] < 16 ? 30 : 14;
  start_move(M_WHIRL);
  sfx_play(SFX_WHIRL);
  if (round_no) {
    for (k = 1; k < NF; ++k) {
      if (f_on[k] && f_st[k] <= S_TAUNT && f_type[k] != T_WOK && rnd8() < dodge_p[round_no]) {
        f_dodge[k] = DODGE_TIME;
      }
    }
  }
}

void whirl_step(void) {
  if (fi) {
    if (t < TOFU_HOP) {
      f_frame[fi] = FR_CHARGE0;
      return;
    }
    if (t == TOFU_HOP) {
      f_vz[fi] = 40;
      f_vx[fi] = f_face[fi] ? -28 : 28;
    }
  } else {
    if (t < HANG) {
      f_vz[0] += (t & 1) ? 2 : 3;
    }
    if (pc_pad & PAD_RIGHT) {
      f_vx[0] = 16;
    } else if (pc_pad & PAD_LEFT) {
      f_vx[0] = -16;
    } else {
      friction();
    }
  }
  if (t >= SPIN_END) {
    f_frame[fi] = FR_FALL;
  } else {
    f_frame[fi] = (t & 2) ? FR_WHIRL1 : FR_WHIRL0;
    if (!(t & 3)) {
      f_face[fi] ^= 1;
    }
  }
  land = air_step();
  clamp_x();
  u = ring;
  if (u < NFX && fx_t[u] == E_RING) {
    fx_x[u] = f_x[fi];
    d = f_y[fi] - 14;
    fx_y[u] = d - f_z[fi];
  }
  if (land) {
    dust();
    sfx_play(SFX_LAND);
    if (t < LAST_HIT) {
      whirl_hit();
    }
    f_vx[fi] = 0;
    start_move(M_WLAND);
    if (!fi && !(pc_pad & (PAD_LEFT | PAD_RIGHT))) {
      face_nearest();
    }
    return;
  }
  if (fi) {
    if (t == 16) {
      whirl_hit();
    } else if (t == LAST_HIT) {
      land = 1;
      whirl_hit();
    }
  } else if (t == LAST_HIT) {
    land = 1;
    whirl_hit();
  } else if (t == 3 || t == 10 || t == 17) {
    whirl_hit();
  }
}

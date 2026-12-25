/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* cc65 compiles signed-char arrays and comparisons against array elements badly, so velocities are
   stored as unsigned bytes (two's complement) and elements are copied to zero-page temps first. */

#include "fight.h"

unsigned char f_on[NF], f_type[NF], f_x[NF], f_xs[NF], f_y[NF], f_z[NF], f_zs[NF];
unsigned char f_vx[NF], f_vz[NF], f_jit[NF];
unsigned char f_face[NF], f_st[NF], f_t[NF], f_mv[NF], f_frame[NF], f_rattr[NF], f_head[NF], f_pal[NF];
unsigned char f_hp[NF], f_freeze[NF], f_flash[NF], f_jug[NF], f_hitm[NF], f_inv[NF];
unsigned char f_bnc[NF], f_armor[NF], f_air[NF], f_ko[NF], f_dz[NF], f_fly[NF];
unsigned char f_ai[NF], f_ait[NF], f_aty[NF], f_tx[NF];
static unsigned char f_stun[NF], pend[NF], pend_y[NF];

unsigned char fx_t[NFX], fx_age[NFX], fx_x[NFX], fx_xs[NFX], fx_y[NFX], fx_ys[NFX];
unsigned char fx_v[NFX], fx_img[NFX], fx_fl[NFX], fx_vx[NFX], fx_vy[NFX];

unsigned char rnd_shake;
const unsigned char rnd_shadow = FX_SHADOW;

unsigned char tok, left_in_round, final_ko;
unsigned int dmg_taken;
unsigned char shake_amp;
unsigned char cr_st[2], cr_col[2], cr_row[2], cr_job[2];
unsigned char ex, ey, ev, efl, evx, evy;

static unsigned char shake_step, shake_cnt, fclk;
static unsigned char wave_n, wave_c, slam_x, slam_y;
static unsigned char tok_cool, tok_last;
unsigned char reinf, rbase, cr_fx[2], cr_bun, bun_fx;
static unsigned char bun_y, glow_fx;
static unsigned char b_hold, a_age, b_age, tap_dir, tap_t, running, charged;
unsigned char buf_a, buf_b, buf_j, air_used;
unsigned char hdir, bao_src, hs, hc, jug_max;
static unsigned char tok_roll;

#pragma bss-name (push, "ZEROPAGE")
unsigned char fi;
unsigned char u, d, e, t, st, mv, k, ci, att, vic, wi, w, tol, hk, hd, hy, cue;
#pragma bss-name (pop)

/* - IMP SPK DST SWT DIZ SHK SPL DIG GLW BUN CRT BIG BLS BST RNG STK FLM PUF BMB GO MOT */
const unsigned char fxt_life[]  = {
  0, 12,  8, 12, 20,  0, 12, 26, 22,  0,  0,  0,  8,  6, 12,  8,  6, 14, 24, 20, 0, 62
};
const unsigned char fxt_base[]  = { 0, FX_IMPACT0, FX_SPARK0, FX_DUST0, FX_SWEAT, FX_DIZZY0, FX_SHOCK0,
                                    FX_SPLINTER, FX_DIGIT0, FX_GLOW, FX_BUN, FX_CRATE, FX_IMPACT1, FX_IMPACT1,
                                    FX_BURST0, FX_RING0, FX_STREAK, FX_FLAME, FX_PUFF, FX_LBOMB0, FX_GO0, FX_EMBER };
const unsigned char fxt_shift[] = {
  0,  2,  2,  2,  7,  3,  2,  7,  7,  7,  7,  7,  2,  2,  2,  2,  7,  7,  7,  2, 7,  7
};
const unsigned char fxt_mask[]  = {
  0,  3,  1,  3,  0,  1,  3,  0,  0,  0,  0,  0,  1,  1,  3,  1,  0,  0,  0,  1, 0,  0
};
const unsigned char fxt_grav[]  = {
  0,  0,  0,  0,  3,  0,  0,  4,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 0,  0
};
const unsigned char fxt_fl[] = {
  0, 3, 3, 3 | FL_LOW, 3 | FL_LOW, 3 | FL_LOW, 3 | FL_LOW | FL_LIVE, 3 | FL_LOW, 3, 3, 3, 3 | FL_LIVE, 3, 3 | FL_LOW,
  3, 3, 3 | FL_LOW, 3, 3, 3 | FL_LIVE, 3, 3 | FL_LOW
};
static const unsigned char cue_code[] = {
  0, HAPTIC_PICKUP, HAPTIC_LIGHT, HAPTIC_WHIRL, HAPTIC_PAN, HAPTIC_HEAVY, HAPTIC_SLAM, HAPTIC_KO,
  HAPTIC_BURST, HAPTIC_STEAM, HAPTIC_FEST
};

static const unsigned char wave_d[4] = { 18, 38, 58, 78 };
static const unsigned char burst_vx[3] = { 0xd0, 48, 0 };
static const unsigned char burst_vy[3] = { 0xe0, 0xe0, 36 };

/* Columns follow the M_ list: eight for Bao, eight for enemies, then whirls, throw and weapon swings.
   A move whose active window starts at NEVER deals its hits by itself, or deals none. */
#define NEVER 255
static const unsigned char mv_len[M_COUNT] = {
  13, 15, 26, 16, 28, 60, 26, 30,   34, 42, 24, 44, 24, 20, 32, 64,   255, 255, 12, 18, 16, 24, 34, 36, 42
};
const unsigned char mv_a0[M_COUNT] = {
  3, 3, 5, 4, 6, 2, 3, 2,   16, 20, 9, 12, 10, 4, 6, 24,   NEVER, NEVER, NEVER, NEVER, 4, 5, 10, 14, 14
};
const unsigned char mv_a1[M_COUNT] = {
  5, 5, 8, 7, 10, 59, 12, 18,   19, 24, 11, 28, 12, 6, 9, 54,   0, 0, 0, 0, 7, 9, 14, 18, 18
};
static const unsigned char mv_can[M_COUNT] = {
  5, 6, 0, 8, 0, 0, 0, 0,   0, 0, 0, 0, 13, 8, 0, 0,   0, 0, 0, 0, 8, 0, 0, 0, 0
};
const unsigned char mv_reach[M_COUNT] = {
  34, 36, 34, 38, 42, 36, 36, 36,   36, 44, 32, 34, 38, 38, 38, 36,   0, 0, 0, 0, 46, 46, 44, 46, 44
};
const unsigned char mv_zhi[M_COUNT] = {
  20, 20, 44, 16, 28, 24, 16, 4,   10, 10, 10, 10, 10, 10, 10, 10,   0, 0, 0, 0, 28, 28, 34, 10, 10
};
static const unsigned char mv_dmg[M_COUNT] = {
  3, 4, 7, 5, 9, 8, 8, 6,   5, 7, 5, 7, 7, 7, 10, 14,   0, 0, 0, 0, 7, 9, 14, 10, 14
};
static const unsigned char mv_lunge[M_COUNT] = {
  10, 14, 12, 10, 20, 0, 48, 56,   8, 8, 12, 44, 8, 10, 12, 60,   0, 0, 0, 0, 12, 18, 16, 14, 16
};
static const unsigned char mv_hy[M_COUNT] = {
  20, 20, 26, 12, 18, 14, 18, 6,   20, 14, 20, 18, 20, 20, 24, 20,   0, 0, 0, 0, 20, 22, 22, 22, 22
};
static const unsigned char mv_kind[M_COUNT] = {
  K_LIGHT, K_LIGHT, K_LAUNCH, K_LIGHT, K_HEAVY, K_DOWN, K_LAUNCH, K_TRIP,
  K_LIGHT, K_HEAVY, K_LIGHT, K_HEAVY, K_LIGHT, K_LIGHT, K_DOWN, K_DOWN,
  0, 0, 0, 0, K_LIGHT, K_DOWN, K_LAUNCH, K_HEAVY, K_DOWN
};
static const unsigned char mv_nb[M_COUNT] = {
  M_CROSS, M_UPPER, NONE, M_UPPER, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE, M_WK2, M_WK3, NONE, NONE,
  NONE, NONE, NONE, NONE, M_PIN2, NONE, NONE, NONE, NONE
};
static const unsigned char mv_na[M_COUNT] = {
  M_KICK, M_SPIN, NONE, M_SPIN, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE, NONE,
  NONE, NONE, NONE, NONE, M_KICK, NONE, NONE, NONE, NONE
};
static const unsigned char mv_fw[M_COUNT] = {
  FR_IDLE1, FR_JAB, FR_UPPER_WIND, FR_IDLE1, FR_SPIN_WIND, FR_JUMP, FR_RUN0, FR_SLIDE,
  FR_UPPER_WIND, FR_SPIN_WIND, FR_CHARGE0, FR_CHARGE1, FR_IDLE1, FR_JAB, FR_UPPER_WIND, FR_CHARGE0,
  FR_WHIRL0, FR_WHIRL0, FR_GETUP, FR_THROW, FR_SWING_WIND, FR_SWING_WIND, FR_SWING_WIND, FR_SWING_WIND, FR_SWING_WIND
};
static const unsigned char mv_fa[M_COUNT] = {
  FR_JAB, FR_CROSS, FR_UPPER, FR_KICK, FR_SPIN_KICK, FR_AIR_KICK, FR_RUSH_PUNCH, FR_SLIDE,
  FR_CROSS, FR_KICK, FR_JAB, FR_RUSH_PUNCH, FR_JAB, FR_CROSS, FR_UPPER, FR_RUSH_PUNCH,
  FR_WHIRL0, FR_WHIRL0, FR_GETUP, FR_THROW, FR_SWING, FR_SWING, FR_SWING, FR_SWING, FR_SWING
};
static const unsigned char mv_fr[M_COUNT] = {
  FR_IDLE0, FR_IDLE0, FR_UPPER, FR_IDLE0, FR_SPIN_WIND, FR_AIR_KICK, FR_IDLE0, FR_GETUP,
  FR_IDLE0, FR_IDLE0, FR_IDLE0, FR_IDLE0, FR_IDLE0, FR_IDLE0, FR_UPPER, FR_IDLE0,
  FR_WHIRL0, FR_WHIRL0, FR_GETUP, FR_THROW, FR_SWING, FR_SWING, FR_SWING, FR_SWING, FR_SWING
};

/*                                     LIGHT HEAVY LAUNCH DOWN TRIP SLAM WHIRL FLING */
static const unsigned char k_stop[]  = { 4, 7, 9, 7, 7, 9, 4, 9 };
static const unsigned char k_shake[] = { 1, 2, 2, 2, 1, 4, 1, 3 };
static const unsigned char k_stun[]  = { 14, 20 };
/* A whirl draws its victim in a little, so the next turn still reaches. */
static const unsigned char k_kb[]    = { 16, 40, 24, 24, 16, 20, 0xfc, 44 };
static const unsigned char k_vz[]    = { 0, 0, 56, 36, 28, 72, 30, 56 };

#pragma rodata-name (push, "XDATA")
/*                                       BAO SKW TOFU WOK CHI MOC NOO */
static const unsigned char ty_hp[]    = { HP_BAO, 58, 46, 180, 84, 80, 96 };
static const unsigned char ty_speed[] = { 24, 12, 22, 16, 18, 24, 15 };
static const unsigned char ty_range[] = { 0, 34, 26, 32, 34, 26, 34 };
static const unsigned char ty_head[]  = {
  HEAD_BAO * 3, HEAD_SKEWER * 3, HEAD_TOFU * 3, HEAD_WOK * 3, HEAD_CHILI * 3, HEAD_MOCHI * 3, HEAD_NOODLE * 3
};
static const unsigned char ty_pose[]  = {
  FR_WIN0, FR_TAUNT, FR_TAUNT, FR_TAUNT, FR_POSE_CHILI, FR_POSE_MOCHI, FR_POSE_NOODLE
};
/* The move a fighter opens with from a few steps away, and how often in 256. */
static const unsigned char ty_open[]  = { 0, 0, M_TWH, 0, M_TOR, M_TWH, 0 };
static const unsigned char ty_opens[] = { 0, 0, 90, 0, 150, 160, 0 };
#pragma rodata-name (pop)
#define COOL_HIT 22
static const unsigned char run_tab[4] = { FR_RUN0, FR_RUN1, FR_RUN2, FR_RUN1 };
const unsigned char bit_tab[3] = { 1, 2, 4 };

void dust(void) {
  ex = f_x[fi];
  ey = f_y[fi] - 4;
  fx_spawn(E_DUST);
}

void streak(void) {
  ex = f_x[fi];
  if (f_face[fi]) {
    ex += 18;
    efl = RA_FLIP;
  } else {
    ex -= 18;
  }
  ey = f_y[fi] - 10;
  fx_spawn(E_STREAK);
}

void shake(unsigned char amp, unsigned char step) {
  if (amp >= shake_amp) {
    shake_amp = amp;
    shake_step = step;
    shake_cnt = step;
  }
}

void shake_tick(void) {
  u = shake_amp;
  if (u) {
    if (!((unsigned char)pc_frames & 1)) {
      u = -u;
    }
    pc_scroll_x = u;
    rnd_shake = -u;
    if (!--shake_cnt) {
      shake_cnt = shake_step;
      --shake_amp;
    }
  } else {
    pc_scroll_x = 0;
    rnd_shake = 0;
  }
}

void dizzy_off(void) {
  u = f_dz[fi];
  if (u) {
    fx_t[u - 1] = 0;
    f_dz[fi] = 0;
  }
}

void glow_off(void) {
  if (glow_fx != NONE) {
    fx_t[glow_fx] = 0;
    glow_fx = NONE;
  }
}

void face_nearest(void) {
  e = 64;
  for (k = 1; k < NF; ++k) {
    if (!f_on[k] || f_ko[k] || f_st[k] >= S_DOWN) {
      continue;
    }
    d = f_y[k];
    d -= f_y[0];
    if ((unsigned char)(d + 24) > 48) {
      continue;
    }
    d = f_x[k];
    d -= f_x[0];
    u = d;
    if (NEG(u)) {
      u = -u;
    }
    if (u < e) {
      e = u;
      f_face[0] = d >> 7;
    }
  }
}

void __fastcall__ start_move(unsigned char m) {
  if (!fi && f_st[0] != S_ATK && !(pc_pad & (PAD_LEFT | PAD_RIGHT))) {
    face_nearest();
  }
  f_mv[fi] = m;
  set_st(S_ATK);
  f_hitm[fi] = 0;
  if (!f_air[fi]) {
    f_vx[fi] = 0;
  }
}

void start_jump(void) {
  buf_j = 0;
  buf_a = 0;
  buf_b = 0;
  set_st(S_JUMP);
  f_vz[0] = 64;
  air_used = 0;
  f_air[0] = 0;
  u = running ? 36 : 22;
  if (pc_pad & PAD_RIGHT) {
    f_face[0] = 0;
  } else if (pc_pad & PAD_LEFT) {
    f_face[0] = 1;
    u = -u;
  } else {
    u = 0;
  }
  f_vx[0] = u;
  sfx_play(SFX_WHOOSH);
}

void bao_input(void) {
  if (a_age != 255) {
    ++a_age;
  }
  if (b_age != 255) {
    ++b_age;
  }
  u = pc_pad_new;
  if (u & (PAD_A | PAD_B)) {
    d = 0;
    if ((u & (PAD_A | PAD_B)) == (PAD_A | PAD_B)) {
      d = 1;
    } else if (u & PAD_A) {
      if (b_age < 3) {
        d = 1;
      }
    } else if (a_age < 3) {
      d = 1;
    }
    if (u & PAD_A) {
      a_age = 0;
    }
    if (u & PAD_B) {
      b_age = 0;
    }
    if (d) {
      buf_j = 8;
      buf_a = 0;
      buf_b = 0;
    } else {
      if (u & PAD_A) {
        buf_a = 8;
      }
      if (u & PAD_B) {
        buf_b = 8;
      }
    }
  }
  if (pc_pad & PAD_B) {
    if (b_hold != 255) {
      ++b_hold;
    }
  } else {
    b_hold = 0;
  }
  u &= PAD_LEFT | PAD_RIGHT;
  if (u) {
    if (tap_t && u == tap_dir) {
      running = 1;
    }
    tap_dir = u;
    tap_t = 14;
  } else if (tap_t) {
    --tap_t;
  }
  if (!(pc_pad & tap_dir)) {
    running = 0;
  }
}

void bao_walk(void) {
  d = 0;
  u = running ? 40 : 24;
  if (pc_pad & PAD_RIGHT) {
    f_face[0] = 0;
    d = 1;
  } else if (pc_pad & PAD_LEFT) {
    f_face[0] = 1;
    d = 1;
    u = -u;
  }
  f_vx[0] = d ? u : 0;
  if ((pc_pad & PAD_UP) && f_y[0] > Y_MIN) {
    --f_y[0];
    d = 1;
  }
  if ((pc_pad & PAD_DOWN) && f_y[0] < Y_MAX) {
    ++f_y[0];
    d = 1;
  }
  u = (running && f_vx[0]) ? S_RUN : d ? S_WALK : S_IDLE;
  st = f_st[0];
  if (u != st) {
    if (u == S_RUN) {
      ex = f_face[0] ? f_x[0] + 8 : f_x[0] - 8;
      ey = f_y[0] - 4;
      fx_spawn(E_DUST);
    }
    if (u == S_WALK && st == S_RUN) {
      f_st[0] = u;
    } else {
      set_st(u);
    }
  }
}

void bao_ctl(void) {
  st = f_st[0];
  if (st <= S_RUN) {
    if (buf_j) {
      start_jump();
    } else if (buf_b) {
      buf_b = 0;
      if (f_wpn[0]) {
        wpn_swing(0);
      } else {
        start_move(running ? M_RUSH : M_JAB);
      }
    } else if (buf_a) {
      buf_a = 0;
      start_move(running ? M_SLIDE : M_KICK);
    } else if (b_hold >= 14) {
      set_st(S_CHARGE);
      f_vx[0] = 0;
      charged = 0;
      sfx_play(SFX_CHARGE);
    } else {
      bao_walk();
    }
  } else if (st == S_ATK) {
    mv = f_mv[0];
    t = f_t[0];
    u = mv_can[mv];
    if (t < 3 && buf_j && (mv == M_JAB || mv == M_KICK || mv >= M_PIN1)) {
      start_jump();
    } else if (t < 3 && buf_j && mv == M_AIRK) {
      whirl_start();
    } else if (u && t >= u) {
      if (buf_b && mv_nb[mv] != NONE) {
        buf_b = 0;
        if (f_wpn[0]) {
          wpn_swing(mv == M_PIN1);
        } else {
          start_move(mv == M_PIN1 ? M_CROSS : mv_nb[mv]);
        }
      } else if (buf_a && mv_na[mv] != NONE) {
        buf_a = 0;
        start_move(mv_na[mv]);
      }
    }
  } else if (st == S_JUMP) {
    if (!air_used) {
      if (buf_b | buf_j) {
        whirl_start();
      } else if (buf_a) {
        buf_a = 0;
        air_used = 1;
        f_air[0] = 1;
        start_move(M_AIRK);
      }
    }
  } else if (st == S_CHARGE) {
    if (!(pc_pad & PAD_B)) {
      glow_off();
      if (f_wpn[0]) {
        start_move(M_THROW);
      } else if (charged) {
        set_st(S_SLAM);
        f_vz[0] = 52;
        f_bnc[0] = 0;
        sfx_play(SFX_WHOOSH_BIG);
      } else {
        set_st(S_IDLE);
      }
    } else {
      if (!((unsigned char)pc_frames & 7)) {
        sfx_play(SFX_CHARGE);
      }
      if (b_hold >= 30 && !charged && !f_wpn[0]) {
        charged = 1;
        ex = f_x[0];
        ey = f_y[0] - 20;
        glow_fx = fx_keep(E_GLOW);
      }
    }
  }
  if (buf_a) {
    --buf_a;
  }
  if (buf_b) {
    --buf_b;
  }
  if (buf_j) {
    --buf_j;
  }
}

#define PEND_SWEAT 0x80
#define PEND_SPARKS 0x40
#define PEND_BURST 0x20

/* The frame a blow lands is the heaviest one, so its number, sweat, burst and flying sparks come a frame later. */
void popup(void) {
  for (vic = 0; vic < NF; ++vic) {
    u = pend[vic];
    if (!u) {
      continue;
    }
    pend[vic] = 0;
    ex = f_x[vic];
    if (u & PEND_SPARKS) {
      ey = pend_y[vic];
      for (k = 0; k < 3; ++k) {
        evx = burst_vx[k];
        evy = burst_vy[k];
        fx_spawn(E_SPARK);
      }
    } else if (u & PEND_BURST) {
      ey = pend_y[vic];
      ex = f_face[vic] ? ex - 6 : ex + 6;
      fx_hint = NFX - 4;
      fx_spawn(E_BURST);
      fx_hint = NFX - 1;
      ex = f_x[vic];
    }
    ey = f_y[vic] - 28;
    ey -= f_z[vic];
    if (u & PEND_SWEAT) {
      evx = f_face[vic] ? 10 : -10;
      evy = -24;
      fx_spawn(E_SWEAT);
      u &= 0x1f;
    }
    ey -= 8;
    evy = -12;
    if (u > 10) {
      ex -= 4;
      ev = 1;
      fx_spawn(E_DIGIT);
      ex += 8;
      evy = -12;
      u -= 10;
    }
    ev = u - 1;
    fx_spawn(E_DIGIT);
    return;
  }
}

void apply_hit(void) {
  hold_jobs = 1;
  u = f_hp[vic];
  if (vic) {
    if (pc_switch[SW_ONE_PUNCH]) {
      u = 0;
    }
  } else if (pc_switch[SW_IRON_BAO]) {
    hd = 0;
  }
  u = u > hd ? u - hd : 0;
  f_hp[vic] = u;
  if (!vic) {
    pc_haptic(u ? HAPTIC_HURT : HAPTIC_BAO_DOWN);
    jobs |= J_BAR0;
    dmg_taken += hd;
    if (!u || !pc_switch[SW_ENDLESS]) {
      chain_end();
    }
    glow_off();
  } else {
    d = hc;
    if (!u) {
      d = Q_KO;
    } else if (!d && !att) {
      d = hk == K_LIGHT ? Q_LIGHT : Q_HEAVY;
    }
    /* One blow can hit two enemies: the frame sends only its strongest cue. */
    if (d > cue) {
      cue = d;
    }
    jobs |= vic == 1 ? J_BAR1 : J_BAR2;
    if (bao_src) {
      chain_hit();
    }
  }
  d = 0;
  if (f_type[vic] == T_WOK && hk == K_LIGHT) {
    if (f_armor[vic] >= 2 && f_hp[vic]) {
      d = 1;
    }
    ++f_armor[vic];
  } else {
    f_armor[vic] = 0;
  }
  t = k_stop[hk];
  if (!f_hp[vic]) {
    t = (vic && left_in_round == 1) ? 22 : 14;
  }
  if (att != NONE) {
    f_freeze[att] = t;
    u = f_vx[att];
    f_vx[att] = (u >> 1) | (u & 0x80);
  }
  f_freeze[vic] = d ? 3 : t;
  pend[vic] = hd + 1;
  f_flash[vic] = 1;
  f_ai[vic] = AI_CLOSE;
  f_dodge[vic] = 0;
  if (vic == tok) {
    tok = NONE;
    tok_cool = COOL_HIT;
  }

  ex = hdir ? f_x[vic] + 6 : f_x[vic] - 6;
  ey = f_y[vic] - hy;
  ey -= f_z[vic];
  if ((hk == K_LIGHT || hk == K_WHIRL) && f_hp[vic]) {
    fx_spawn(E_SPARK);
    sfx_play(hs ? hs : SFX_HIT);
  } else {
    /* The hit-effect sprites of a Lantern Burst all go to its flames. */
    if (hk != K_SLAM && sk != 1) {
      /* Lower slots are drawn first, so this keeps the impact ahead of the sparks that follow it. */
      fx_hint = NFX - 4;
      if (hk == K_FLING || hs == SFX_CLANG || !f_hp[vic]) {
        pend[vic] |= PEND_BURST;
      } else {
        fx_spawn(E_BIG);
        pend[vic] |= PEND_SPARKS;
      }
      pend_y[vic] = ey;
      fx_hint = NFX - 1;
      if ((hk == K_LAUNCH || hk == K_FLING || !f_hp[vic]) && flash_t < 2) {
        pal_backdrop(0x07);
        flash_t = 2;
      }
    }
    pend[vic] |= PEND_SWEAT;
    if (f_hp[vic] && hk != K_SLAM) {
      sfx_play(hs ? hs : hk == K_HEAVY ? SFX_HIT_HEAVY : SFX_LAUNCH);
    }
  }
  hs = 0;
  hc = 0;
  shake(k_shake[hk], 4);
  if (d) {
    return;
  }

  if (f_wpn[vic] && (hk != K_LIGHT || !f_hp[vic])) {
    wpn_drop();
  }
  f_face[vic] = hdir ^ 1;
  f_air[vic] = 0;
  f_fly[vic] = 0;
  u = k_kb[hk];
  if (!f_hp[vic]) {
    f_ko[vic] = 1;
    f_jug[vic] = 0;
    f_bnc[vic] = 0;
    st = S_AIR;
    f_vz[vic] = t == 22 ? 80 : 64;
    u = 36;
    sfx_play(SFX_KO);
    if (vic) {
      pc_event(EV_KO);
      hype = 60;
      if (!--left_in_round) {
        final_ko = 1;
        shake(3, 7);
      } else {
        scene_rush(14);
        shake(2, 6);
      }
    } else {
      shake(3, 7);
    }
  } else if (f_z[vic] || f_st[vic] == S_AIR) {
    ++f_jug[vic];
    st = S_AIR;
    if (hk >= K_WHIRL) {
      f_vz[vic] = k_vz[hk];
      f_bnc[vic] = 0;
    } else {
      f_vz[vic] = 44;
      u = 20;
    }
  } else if (k_vz[hk]) {
    st = S_AIR;
    f_vz[vic] = k_vz[hk];
    f_bnc[vic] = 0;
    if (hk == K_DOWN || hk == K_TRIP || hk == K_WHIRL) {
      f_bnc[vic] = 1;
    }
    f_jug[vic] = 0;
  } else {
    st = S_HURT;
    f_stun[vic] = k_stun[hk];
    f_vz[vic] = 0;
    f_frame[vic] = (f_frame[vic] == FR_HURT_HIGH) ? FR_HURT_LOW : FR_HURT_HIGH;
  }
  /* A lying body takes most of a line's sprites; upright for the hit stop, it leaves room for the burst. */
  if (hk == K_FLING || !f_hp[vic]) {
    f_frame[vic] = FR_HURT_HIGH;
  }
  f_st[vic] = st;
  f_t[vic] = 0;
  f_vx[vic] = hdir ? -u : u;
}

void crate_break(void) {
  hold_jobs = 1;
  k = cr_fx[ci];
  if (k < NFX) {
    ex = fx_x[k];
    ey = fx_y[k];
    fx_t[k] = 0;
  } else {
    ex = (cr_col[ci] << 3) + 8;
    ey = (cr_row[ci] << 3) + 8;
  }
  cr_st[ci] = CR_BROKEN;
  for (d = 0; d < 4; ++d) {
    evx = (d & 1) ? 20 + d : -20 - d;
    evy = -40 + (d << 3);
    fx_spawn(E_SPLINTER);
  }
  sfx_play(SFX_CRATE);
  shake(2, 4);
  if (ci == cr_bun) {
    ey = (cr_row[ci] << 3) + 12;
    bun_y = ey + 4;
    bun_fx = fx_keep(E_BUN);
  } else {
    ey = (cr_row[ci] << 3) + 16;
    wpn_crate();
  }
}

void crate_scan(void) {
  for (ci = 0; ci < 2; ++ci) {
    if (cr_st[ci] != CR_STANDS) {
      continue;
    }
    u = 8 << ci;
    if (f_hitm[0] & u) {
      continue;
    }
    ex = (cr_col[ci] << 3) + 8;
    u = (cr_row[ci] << 3) + 16;
    d = f_face[0] ? f_x[0] - ex : ex - f_x[0];
    d += 6;
    if (d > w) {
      continue;
    }
    d = f_y[0] - u;
    if ((unsigned char)(d + 12) > 24) {
      continue;
    }
    f_hitm[0] |= 8 << ci;
    cr_st[ci] = CR_FLIES;
    cr_job[ci] = 2;
    jobs2 |= J2_CRATE;
    ey = u - 8;
    evx = f_face[0] ? -64 : 64;
    u = fx_keep(E_CRATE);
    cr_fx[ci] = u;
    fx_spawn(E_IMPACT);
    sfx_play(SFX_HIT_HEAVY);
    f_freeze[0] = 4;
    shake(1, 4);
  }
}

void crates(void) {
  for (ci = 0; ci < 2; ++ci) {
    u = cr_st[ci];
    if (u == CR_BREAKS) {
      /* Not on the frame of a hit or of its number: together they are too much for one frame. */
      if (!hold_jobs && fx_hint == NFX - 1) {
        crate_break();
      }
      continue;
    }
    k = cr_fx[ci];
    if (u == CR_DROPS) {
      d = (cr_row[ci] << 3) + 8;
      if (k >= NFX || fx_y[k] >= d) {
        ex = (cr_col[ci] << 3) + 8;
        ey = d + 6;
        fx_spawn(E_DUST);
        sfx_play(SFX_BOUNCE);
        shake(1, 4);
        if (k < NFX) {
          fx_y[k] = d;
          fx_vy[k] = 0;
        }
        cr_st[ci] = CR_SETTLES;
        cr_job[ci] = 1;
        jobs2 |= J2_CRATE;
      }
      continue;
    }
    if (u == CR_SETTLES) {
      if (!cr_job[ci]) {
        if (k < NFX) {
          fx_t[k] = 0;
        }
        cr_st[ci] = CR_STANDS;
      }
      continue;
    }
    if (u != CR_FLIES) {
      continue;
    }
    if (k >= NFX) {
      cr_st[ci] = CR_BREAKS;
      continue;
    }
    u = fx_x[k];
    if (fx_t[k] != E_CRATE || u < X_MIN || u > X_MAX) {
      cr_st[ci] = CR_BREAKS;
      continue;
    }
    for (vic = 1; vic < NF; ++vic) {
      if (!can_hit()) {
        continue;
      }
      d = u;
      d -= f_x[vic];
      if ((unsigned char)(d + 14) > 28) {
        continue;
      }
      d = (cr_row[ci] << 3) + 16;
      d -= f_y[vic];
      if ((unsigned char)(d + 14) > 28) {
        continue;
      }
      att = NONE;
      bao_src = 1;
      hk = K_LAUNCH;
      hd = 10;
      hy = 14;
      hdir = fx_vx[k] >> 7;
      apply_hit();
      cr_st[ci] = CR_BREAKS;
      break;
    }
  }
}

void hit_land(void) {
  u = f_hitm[att];
  if (mv >= M_PIN1) {
    if (!(u & 7)) {
      wpn_wear();
    }
    hs = SFX_KNOCK;
    if (mv == M_PAN || mv == M_EPAN) {
      hs = SFX_CLANG;
      if (!att) {
        hc = Q_PAN;
      }
    }
  }
  u |= bit_tab[vic];
  f_hitm[att] = u;
  hk = mv_kind[mv];
  hd = mv_dmg[mv];
  hy = mv_hy[mv];
  hdir = f_face[att];
  apply_hit();
}

void wave_pair(void) {
  d = wave_d[wave_n];
  ey = slam_y + 20;
  u = slam_x;
  e = d + 8;
  if (u >= e) {
    ex = u - d;
    evx = -32;
    fx_spawn(E_BLAST);
  }
  e = 248 - d;
  if (u < e) {
    ex = u + d;
    evx = 32;
    fx_spawn(E_BLAST);
  }
  ++wave_n;
  wave_c = 3;
}

void slam_hit(void) {
  slam_x = f_x[0];
  slam_y = f_y[0];
  wave_n = 0;
  wave_c = 2;
  hype = 90;
  ex = f_face[0] ? slam_x - 12 : slam_x + 12;
  ey = slam_y - 6;
  fx_spawn(E_BIG);
  ex = slam_x;
  ey = slam_y + 10;
  fx_spawn(E_SHOCK);
  if (flash_t < 3) {
    pal_backdrop(0x37);
    flash_t = 3;
  }
  shake(4, 4);
  scene_rush(10);
  if (cue < Q_SLAM) {
    cue = Q_SLAM;
  }
  att = 0;
  bao_src = 1;
  hk = K_SLAM;
  hd = 12;
  hy = 16;
  for (vic = 1; vic < NF; ++vic) {
    if (!can_hit() || f_z[vic] > 24) {
      continue;
    }
    d = f_y[vic];
    d -= f_y[0];
    if ((unsigned char)(d + 18) > 36) {
      continue;
    }
    d = f_x[vic];
    d -= f_x[0];
    if ((unsigned char)(d + 88) > 176) {
      continue;
    }
    hdir = d >> 7;
    apply_hit();
  }
  sfx_play(SFX_SLAM);
}

void bodies(void) {
  if (!f_on[1] || !f_on[2]) {
    return;
  }
  for (vic = 1; vic < NF; ++vic) {
    k = 3 - vic;
    if (f_st[k] != S_AIR || f_fly[k] || f_z[k] > 28 || f_st[vic] == S_AIR || !can_hit()) {
      continue;
    }
    u = f_vx[k];
    if (NEG(u)) {
      u = -u;
    }
    if (u < 16) {
      continue;
    }
    d = f_x[k];
    d -= f_x[vic];
    if ((unsigned char)(d + 16) > 32) {
      continue;
    }
    d = f_y[k];
    d -= f_y[vic];
    if ((unsigned char)(d + 10) > 20) {
      continue;
    }
    f_fly[k] = 1;
    hdir = f_vx[k] >> 7;
    att = NONE;
    bao_src = 1;
    hk = K_HEAVY;
    hd = 4;
    hy = 16;
    apply_hit();
  }
}

void atk_step(void) {
  mv = f_mv[fi];
  if (mv == M_WHIRL || mv == M_TWH) {
    whirl_step();
    return;
  }
  u = mv_a0[mv];
  if (t == u) {
    u = mv_lunge[mv];
    if (u) {
      f_vx[fi] = f_face[fi] ? -u : u;
    }
    sfx_play(mv >= M_PIN1 ? SFX_SWING : mv_kind[mv] == K_LIGHT ? SFX_WHOOSH : SFX_WHOOSH_BIG);
  }
  if (mv == M_THROW) {
    if (t == 5) {
      wpn_throw();
    }
  } else if ((mv == M_RUSH || mv == M_SLIDE) && (t & 3) == 3) {
    if (t <= mv_a1[mv]) {
      streak();
    }
  }
  if (f_air[fi]) {
    if (air_step()) {
      f_air[fi] = 0;
      dust();
      sfx_play(SFX_LAND);
      set_st(S_IDLE);
      return;
    }
  } else {
    u = mv_a1[mv];
    if (t > u) {
      friction();
    }
    phys();
    if (mv == M_WKH && t < 56) {
      u = f_x[fi];
      if (u <= X_MIN || u >= X_MAX) {
        f_t[fi] = mv_len[mv] - 8;
        f_vx[fi] = 0;
        dust();
      }
    }
    clamp_x();
  }
  if (fi) {
    u = mv_can[mv];
    if (u && t == u && f_hitm[fi] && mv_nb[mv] != NONE) {
      start_move(mv_nb[mv]);
      return;
    }
  }
  u = mv_a0[mv];
  if (t < u) {
    f_frame[fi] = mv == M_THROW && t < 5 ? FR_SWING_WIND : mv_fw[mv];
  } else {
    u = mv_a1[mv] + 3;
    f_frame[fi] = t <= u ? mv_fa[mv] : mv_fr[mv];
  }
  u = mv_len[mv];
  if (t >= u) {
    set_st(S_IDLE);
  }
}

void air_fly(void) {
  if (f_ko[fi]) {
    f_frame[fi] = FR_TUMBLE;
    if (!(t & 3)) {
      f_face[fi] ^= 1;
    }
  } else {
    f_frame[fi] = (!NEG(f_vz[fi]) && t < 12) ? FR_LAUNCHED : FR_TUMBLE;
  }
  /* Launched and tumbling frames lie sideways, so airborne bodies keep 8 px further from the walls. */
  u = f_x[fi];
  d = f_vx[fi];
  if ((u < AIR_MIN && NEG(d)) || (u > AIR_MAX && d && !NEG(d))) {
    if (NEG(d)) {
      d = -d;
    }
    if (d >= 16) {
      d >>= 1;
      f_vx[fi] = u < 128 ? d : -d;
      dust();
      shake(1, 4);
      sfx_play(SFX_BOUNCE);
    } else {
      f_vx[fi] = 0;
    }
    f_x[fi] = u < 128 ? AIR_MIN : AIR_MAX;
  } else if (u < AIR_MIN) {
    f_x[fi] = u + 2;
  } else if (u > AIR_MAX) {
    f_x[fi] = u - 2;
  }
  if (air_step()) {
    u = f_vz[fi];
    if (!f_bnc[fi] && NEG(u) && u < 0xec) {
      f_bnc[fi] = 1;
      u = -u;
      f_vz[fi] = u >> 1;
      dust();
      sfx_play(SFX_BOUNCE);
      shake(1, 4);
    } else {
      f_vz[fi] = 0;
      f_jug[fi] = 0;
      set_st(f_ko[fi] ? S_KO : S_DOWN);
      dust();
      sfx_play(SFX_LAND);
      if (fi && !f_dz[fi]) {
        ex = f_x[fi];
        ey = f_y[fi] - 16;
        u = fx_keep(E_DIZZY) + 1;
        f_dz[fi] = u;
      }
    }
  }
}

void walk_to(void) {
  d = f_tx[fi];
  u = f_x[fi];
  u += tol;
  if (u < d) {
    u = w;
  } else {
    u -= tol;
    u -= tol;
    if (u > d) {
      u = -w;
    } else {
      u = 0;
    }
  }
  f_vx[fi] = u;
}

void ai_move(void) {
  w = ty_speed[f_type[fi]];
  if (tok != fi && f_ai[fi] != AI_FETCH) {
    w -= w >> 2;
  }
  walk_to();
  d = 0;
  if (f_vx[fi]) {
    d = 1;
  }
  if (f_type[fi] == T_TOFU || f_type[fi] == T_MOCHI || (fclk & 1)) {
    u = f_aty[fi];
    if (f_y[fi] < u) {
      ++f_y[fi];
      d = 1;
    } else if (f_y[fi] > u) {
      --f_y[fi];
      d = 1;
    }
  }
  u = d ? S_WALK : S_IDLE;
  if (u != f_st[fi]) {
    set_st(u);
  }
}

void ai_target(void) {
  u = f_x[0];
  e = f_x[fi];
  if (e >= u) {
    d = X_MAX - w;
    if (u <= d) {
      f_tx[fi] = u + w;
      return;
    }
    if (u <= X_MAX - 28) {
      f_tx[fi] = X_MAX;
      return;
    }
  } else {
    d = X_MIN + w;
    if (u < d) {
      if (u >= X_MIN + 28) {
        f_tx[fi] = X_MIN;
        return;
      }
      f_tx[fi] = u + w;
      return;
    }
  }
  f_tx[fi] = u - w;
}

void ai_strike(void) {
  f_ai[fi] = AI_STRUCK;
  u = rnd8();
  d = f_type[fi];
  if (f_wpn[fi]) {
    start_move(w_kind[f_wpn[fi] - 1] ? M_EPAN : M_EPIN);
  } else if (d == T_CHILI && u < 140) {
    start_move(M_TOR);
  } else if (d == T_SKEWER || d == T_CHILI || d == T_NOODLE) {
    start_move((u & 1) ? M_SKK : M_SKP);
  } else if (d == T_TOFU || d == T_MOCHI) {
    start_move(u < 90 ? M_TOR : M_TOJ);
  } else {
    start_move(u < 80 ? M_WKH : M_WK1);
  }
}

/* A fighter that saw the whirl start keeps out of its reach, and the one whose turn it is hits the landing. */
void ai_dodge(void) {
  --f_dodge[fi];
  u = f_x[0];
  u -= f_x[fi];
  d = NEG(u);
  if (d) {
    u = -u;
  }
  e = 0;
  if (u < 36) {
    e = d ? 28 : -28;
  }
  f_vx[fi] = e;
  d = f_mv[0];
  u = (f_type[fi] == T_SKEWER && !f_wpn[fi]) ? 14 : 20;
  if ((tok == fi || tok == NONE) && f_st[0] == S_ATK && ((d == M_WHIRL && f_t[0] >= u) || d == M_WLAND)) {
    tok = fi;
    f_dodge[fi] = 0;
    f_vx[fi] = 0;
    f_ai[fi] = AI_STRUCK;
    if (f_wpn[fi]) {
      ai_strike();
    } else {
      start_move(f_type[fi] == T_TOFU || f_type[fi] == T_MOCHI ? M_TOR : M_SKK);
    }
    return;
  }
  u = e ? S_WALK : S_IDLE;
  if (u != f_st[fi]) {
    set_st(u);
  }
}

void ai_ctl(void) {
  st = f_st[fi];
  if (st > S_TAUNT) {
    return;
  }
  u = f_x[0];
  e = f_x[fi];
  d = 0;
  if (e >= u) {
    d = 1;
  }
  f_face[fi] = d;
  if (st == S_TAUNT) {
    f_vx[fi] = 0;
    return;
  }
  if (f_dodge[fi]) {
    ai_dodge();
    return;
  }
  tol = 3;
  if (tok == fi) {
    u = f_ai[fi];
    if (u == AI_CLOSE) {
      w = ty_range[f_type[fi]];
      if (f_wpn[fi]) {
        w += 6;
      }
      ai_target();
      f_aty[fi] = f_y[0];
      ai_move();
      d = f_y[fi];
      d -= f_y[0];
      if ((unsigned char)(d + 3) > 6) {
        return;
      }
      u = f_x[fi];
      u -= f_tx[fi];
      if ((unsigned char)(u + 4) <= 8) {
        f_ai[fi] = AI_READY;
        f_ait[fi] = leg_react[leg];
        f_vx[fi] = 0;
        set_st(S_IDLE);
        return;
      }
      k = f_type[fi];
      d = ty_opens[k];
      if (tok_roll < d && !f_wpn[fi] && (k > T_WOK || stage)) {
        u = f_x[fi];
        u -= f_x[0];
        if (NEG(u)) {
          u = -u;
        }
        if ((unsigned char)(u - 40) < 20) {
          f_ai[fi] = AI_STRUCK;
          start_move(ty_open[k]);
        }
      }
    } else if (u == AI_READY) {
      w = ty_range[f_type[fi]];
      if (f_wpn[fi]) {
        w += 6;
      }
      ai_target();
      d = f_x[fi];
      d -= f_tx[fi];
      e = f_ait[fi] - 1;
      f_ait[fi] = e;
      if ((unsigned char)(d + 10) > 20) {
        f_ai[fi] = AI_CLOSE;
      } else if (!e) {
        ai_strike();
      }
    } else if (u == AI_STRUCK) {
      f_ai[fi] = AI_BACK;
      f_ait[fi] = leg_back[leg];
      if (f_type[fi] == T_MOCHI) {
        set_st(S_JUMP);
        f_vz[fi] = 54;
        f_vx[fi] = f_face[fi] ? 30 : -30;
        sfx_play(SFX_WHOOSH);
      }
    } else {
      w = 64;
      ai_target();
      f_aty[fi] = f_y[fi];
      ai_move();
      e = f_ait[fi] - 1;
      f_ait[fi] = e;
      if (!e) {
        tok = NONE;
        tok_cool = leg_cool[leg];
        f_ai[fi] = AI_CLOSE;
      }
    }
    return;
  }
  if (f_ai[fi] == AI_FETCH) {
    wpn_fetch();
    return;
  }
  if (!f_ait[fi]) {
    if (wpn_seek()) {
      f_ai[fi] = AI_FETCH;
      f_ait[fi] = 120;
      return;
    }
    u = rnd8();
    if (f_type[fi] == T_NOODLE && !f_wpn[fi] && u < 128) {
      wpn_pull();
      set_st(S_TAUNT);
      f_vx[fi] = 0;
      return;
    }
    f_ait[fi] = (u & 31) + 40;
    d = f_y[0] - 16;
    d += u >> 3;
    if (d < Y_MIN) {
      d = Y_MIN;
    } else if (d > Y_MAX) {
      d = Y_MAX;
    }
    f_aty[fi] = d;
    if (u < 20 && st == S_IDLE) {
      set_st(S_TAUNT);
      f_vx[fi] = 0;
      return;
    }
  } else {
    e = f_ait[fi] - 1;
    f_ait[fi] = e;
  }
  w = 60;
  tol = 12;
  ai_target();
  k = 3 - fi;
  if (f_on[k] && !f_ko[k]) {
    e = f_y[k];
    u = f_aty[fi];
    u -= e;
    if ((unsigned char)(u + 15) < 31) {
      d = f_y[fi];
      if (d < e) {
        d = e - 16;
        if (d < Y_MIN) {
          d = e + 16;
        }
      } else {
        d = e + 16;
        if (d > Y_MAX) {
          d = e - 16;
        }
      }
      f_aty[fi] = d;
    }
  }
  u = f_x[0];
  k = 0;
  if (f_x[fi] < u) {
    k = 1;
  }
  if (f_tx[fi] < u) {
    k ^= 1;
  }
  if (k) {
    e = f_y[0];
    d = f_y[fi];
    if (d < e) {
      d = e - 20;
      if (d < Y_MIN) {
        d = e + 20;
      }
    } else {
      d = e + 20;
      if (d > Y_MAX) {
        d = e - 20;
      }
    }
    f_aty[fi] = d;
    u = f_y[fi];
    u -= e;
    if ((unsigned char)(u + 15) < 31) {
      f_tx[fi] = f_x[fi];
    }
  }
  ai_move();
}

void tok_update(void) {
  if (tok != NONE) {
    return;
  }
  if (tok_cool) {
    --tok_cool;
    return;
  }
  if (f_st[0] >= S_HURT) {
    return;
  }
  for (u = 0; u < 2; ++u) {
    tok_last = tok_last == 1 ? 2 : 1;
    if (f_on[tok_last] && f_st[tok_last] <= S_TAUNT && f_ai[tok_last] != AI_FETCH) {
      tok = tok_last;
      tok_roll = rnd8();
      f_ai[tok] = AI_CLOSE;
      return;
    }
  }
}

void __fastcall__ spawn(unsigned char from_right) {
  enemy_pick(rbase);
  ++rbase;
  f_on[fi] = 1;
  f_type[fi] = u;
  f_hp[fi] = ty_hp[u];
  f_head[fi] = ty_head[u];
  f_pal[fi] = fi;
  f_x[fi] = from_right ? 250 : 6;
  f_y[fi] = from_right ? 160 : 196;
  f_tx[fi] = from_right ? 200 : 48;
  f_aty[fi] = f_y[fi];
  f_face[fi] = from_right;
  f_ai[fi] = AI_CLOSE;
  f_ait[fi] = 0;
  fighter_clear();
  set_st(S_ENTER);
  d = (fi << 2) + 17;
  pc_pal[d] = gfx_fighter_cols[k][0];
  pc_pal[d + 1] = gfx_fighter_cols[k][1];
  pc_pal[d + 2] = gfx_fighter_cols[k][2];
  pc_pal_dirty = 1;
  jobs |= J_NAMES | (fi == 1 ? J_BAR1 : J_BAR2);
  k = f_type[fi];
  if (k >= T_WOK) {
    banner(names[k]);
    ban_t = 60;
    if (k == T_WOK) {
      pc_haptic(HAPTIC_BOSS);
      music_play(SONG_BOSS);
    } else if (k == T_NOODLE) {
      wpn_pull();
    }
  }
}

void fstep(void) {
  st = f_st[fi];
  t = ++f_t[fi];
  if (st == S_IDLE) {
    f_frame[fi] = ((unsigned char)pc_frames & 16) ? FR_IDLE1 : FR_IDLE0;
    phys();
    clamp_x();
  } else if (st == S_WALK) {
    f_frame[fi] = FR_WALK0 + ((t >> 3) & 3);
    phys();
    clamp_x();
  } else if (st == S_ATK) {
    atk_step();
  } else if (st == S_RUN) {
    f_frame[fi] = run_tab[(t >> 2) & 3];
    phys();
    clamp_x();
  } else if (st == S_HURT) {
    friction();
    phys();
    clamp_x();
    u = f_stun[fi];
    if (t >= u) {
      set_st(S_IDLE);
    }
  } else if (st == S_AIR) {
    air_fly();
  } else if (st == S_JUMP) {
    f_frame[fi] = NEG(f_vz[fi]) ? FR_FALL : FR_JUMP;
    if (air_step()) {
      dust();
      sfx_play(SFX_LAND);
      set_st(S_IDLE);
    }
    clamp_x();
  } else if (st == S_DOWN || st == S_KO) {
    f_frame[fi] = FR_DOWN;
    if (f_vx[fi] && !(t & 3)) {
      dust();
    }
    friction();
    phys();
    clamp_x();
    if (st == S_DOWN) {
      if (t >= 40) {
        dizzy_off();
        set_st(S_GETUP);
      }
    } else if (fi && (t >= 100 || (go && t >= 60))) {
      dizzy_off();
      f_on[fi] = 0;
      jobs |= J_NAMES | (fi == 1 ? J_BAR1 : J_BAR2);
      if (reinf) {
        --reinf;
        spawn(f_x[0] < 128);
      }
    }
  } else if (st == S_GETUP) {
    f_frame[fi] = FR_GETUP;
    if (t >= 16) {
      set_st(S_IDLE);
      f_inv[fi] = 30;
    }
  } else if (st == S_ENTER) {
    f_frame[fi] = FR_WALK0 + ((t >> 3) & 3);
    w = ty_speed[f_type[fi]];
    tol = 3;
    walk_to();
    if (!f_vx[fi]) {
      set_st(f_type[fi] >= T_WOK ? S_TAUNT : S_IDLE);
    }
    phys();
  } else if (st == S_CHARGE) {
    f_frame[fi] = (t & 4) ? FR_CHARGE1 : FR_CHARGE0;
  } else if (st == S_SLAM) {
    if (!f_bnc[fi]) {
      u = f_vz[fi];
      if (NEG(u)) {
        f_frame[fi] = FR_SLAM_DOWN;
        if (u > 0xa0) {
          f_vz[fi] = 0xa0;
        }
      } else {
        f_frame[fi] = FR_SLAM_UP;
      }
      if (air_step()) {
        f_bnc[fi] = 1;
        f_t[fi] = 0;
        slam_hit();
      }
    } else if (t >= 18) {
      set_st(S_IDLE);
    }
  } else if (st == S_TAUNT) {
    f_frame[fi] = ty_pose[f_type[fi]];
    if (t > 40) {
      set_st(S_IDLE);
    }
  } else if (st == S_WIN) {
    f_frame[fi] = (t & 16) ? FR_WIN1 : FR_WIN0;
  }
}

void attach(void) {
  for (fi = 1; fi < NF; ++fi) {
    u = f_dz[fi];
    if (u) {
      --u;
      fx_x[u] = f_x[fi];
      fx_y[u] = f_y[fi] - 16;
    }
  }
  u = glow_fx;
  if (u != NONE) {
    fx_x[u] = f_face[0] ? f_x[0] + 8 : f_x[0] - 8;
    fx_y[u] = f_y[0] - 10;
    fx_img[u] = ((unsigned char)pc_frames & 2) ? NONE : FX_GLOW;
  }
  u = bun_fx;
  if (u != NONE && !f_z[0]) {
    d = f_x[0];
    d -= fx_x[u];
    k = f_y[0];
    k -= bun_y;
    if ((unsigned char)(d + 12) < 24 && (unsigned char)(k + 10) < 20) {
      fx_t[u] = 0;
      bun_fx = NONE;
      u = f_hp[0] + 24;
      f_hp[0] = u > HP_BAO ? HP_BAO : u;
      jobs |= J_BAR0;
      sfx_play(SFX_PICKUP);
      if (!cue) {
        cue = Q_PICKUP;
      }
    }
  }
}

void attrs(void) {
  for (fi = 0; fi < NF; ++fi) {
    if (!f_on[fi]) {
      continue;
    }
    u = f_pal[fi];
    d = f_flash[fi];
    if (d && (d <= 2 || (d & 1))) {
      u = 3;
    }
    st = f_st[fi];
    t = f_t[fi];
    if (st == S_ATK && (t & 4)) {
      d = f_mv[fi];
      if ((d == M_WKH && t < 24) || (d >= M_EPIN && t < 14)) {
        u = 3;
      }
    }
    if (f_face[fi]) {
      u |= RA_FLIP;
    }
    if (f_type[fi] == T_WOK) {
      u |= RA_BIG;
    }
    if (!fi && sk) {
      if ((unsigned char)pc_frames & 4) {
        u |= 3;
      }
    } else if ((f_inv[fi] & 2) ||(st == S_KO && fi && t >= 60 && (t & 2))) {
      u |= RA_HIDE;
    }
    f_rattr[fi] = u;
  }
}

void fight_reset(void) {
  best_combo = 0;
  dmg_taken = 0;
}

void tok_reset(void) {
  tok = NONE;
  tok_cool = 60;
  tok_last = 2;
}

/* Everything as a stage begins, with Bao about to walk in from the left. */
void fight_clear(void) {
  for (k = 0; k < NFX; ++k) {
    fx_t[k] = 0;
  }
  for (k = 0; k < NF; ++k) {
    pend[k] = 0;
  }
  fclk = 0;
  wave_n = 4;
  final_ko = 0;
  chain_reset();
  bun_fx = NONE;
  glow_fx = NONE;
  shake_amp = 0;
  buf_a = 0;
  buf_b = 0;
  buf_j = 0;
  running = 0;
  fi = 0;
  f_on[0] = 1;
  f_type[0] = T_BAO;
  f_head[0] = HEAD_BAO * 3;
  f_pal[0] = 0;
  f_hp[0] = HP_BAO;
  f_x[0] = 8;
  f_tx[0] = 104;
  f_y[0] = 176;
  f_face[0] = 0;
  fighter_clear();
  set_st(S_ENTER);
  pc_pal[17] = gfx_fighter_cols[COL_BAO][0];
  pc_pal[18] = gfx_fighter_cols[COL_BAO][1];
  pc_pal[19] = gfx_fighter_cols[COL_BAO][2];
  jug_max = 3;
  jobs |= J_BAR0;
}

/* Bao walks out of the picture on the right. */
void fight_leave(void) {
  fi = 0;
  f_face[0] = 0;
  f_tx[0] = 252;
  set_st(S_ENTER);
  glow_off();
}

void fight_win_pose(void) {
  fi = 0;
  set_st(S_WIN);
  f_head[0] = HEAD_BAO_CHEER * 3;
  f_vx[0] = 0;
  glow_off();
}

void fight_update(void) {
  ++fclk;
  fx_hint = NFX - 1;
  if (fight_on) {
    bao_input();
  }
  chain_tick();
  popup();
  for (fi = 0; fi < NF; ++fi) {
    if (!f_on[fi]) {
      continue;
    }
    u = f_freeze[fi];
    if (u) {
      f_freeze[fi] = --u;
      if (f_flash[fi]) {
        ++f_flash[fi];
        f_jit[fi] = (u & 1) ? 1 : 0xff;
      }
      continue;
    }
    f_flash[fi] = 0;
    f_jit[fi] = 0;
    if (f_inv[fi]) {
      --f_inv[fi];
    }
    if (fight_on) {
      if (fi) {
        ai_ctl();
      } else {
        bao_ctl();
      }
    }
    fstep();
  }
  if (fight_on) {
    hit_scan();
    crates();
    /* A frame with a hit is full: these can wait for the next. */
    if (!hold_jobs) {
      bodies();
      tok_update();
    }
  }
  wpn_update();
  if (wave_n < 4 && !--wave_c) {
    wave_pair();
  }
  fx_step();
  attach();
  if (cue) {
    pc_haptic(cue_code[cue]);
    cue = 0;
  }
  attrs();
}

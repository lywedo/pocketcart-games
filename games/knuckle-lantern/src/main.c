/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "game.h"
#include "scene.h"

#define WORLD_COL (GFX_WORLD_X0 / 8)
#define RUSH_KO 24

unsigned char gs, gt, round_no, fight_on;
unsigned char jobs, jobs2;

extern const unsigned char ty_hp[];
void shake_tick(void);

static unsigned char ban[32];
static unsigned char tb[32];
unsigned char flash_t, hype, hold_jobs;
static unsigned char i, n, c, ch, slow, again, posed;
static unsigned char tm_f, tm_s, tm_m;
static const char *msg_text;

#pragma bss-name (push, "ZEROPAGE")
static const unsigned char *bs;
#pragma bss-name (pop)

static const struct scene title_scene = {
  gfx_title_bands, gfx_title_cycles, GFX_TITLE_BANDS, GFX_TITLE_CYCLES, 1, SCENE_TITLE
};
static const struct scene stage_scene = {
  gfx_stage_bands, gfx_stage_cycles, GFX_STAGE_BANDS, GFX_STAGE_CYCLES, GFX_STAGE_ABOVE_DECK, SCENE_STAGE
};

static const char * const names[4] = { "BAO", "SKEWER", "TOFU", "WOK" };
static const unsigned char bar_tile[5] = { GFX_T_BAR0, GFX_T_BAR1, GFX_T_BAR2, GFX_T_BAR3, GFX_T_BAR4 };
static const unsigned char bar_scale[4] = { 0, 71, 90, 23 };
static const char round_txt[3][8] = { "ROUND 1", "ROUND 2", "ROUND 3" };

void banner(const char *s) {
  bs = (const unsigned char *)s;
  n = strlen(s);
  c = gfx_big_top[0];
  ch = gfx_big_bot[0];
  for (i = 0; i < 16; ++i) {
    ban[i] = c;
    ban[16 + i] = ch;
  }
  c = (16 - n) >> 1;
  for (i = 0; i < n; ++i) {
    ch = bs[i] - 0x20;
    ban[c] = gfx_big_top[ch];
    ban[16 + c] = gfx_big_bot[ch];
    ++c;
  }
  jobs |= J_BAN0 | J_BAN1;
}

void banner_off(void) {
  memcpy(ban, gfx_banner_restore + GFX_BANNER_COL, 16);
  memcpy(ban + 16, gfx_banner_restore + 32 + GFX_BANNER_COL, 16);
  jobs |= J_BAN0 | J_BAN1;
}

void bar(unsigned char slot) {
  if (!slot) {
    c = f_hp[0] >> 1;
    n = 12;
    i = 2;
  } else {
    i = slot == 1 ? 17 : 24;
    if (!f_on[slot]) {
      memset(tb, ' ', 6);
      pc_tiles(i, 3, tb, 6);
      return;
    }
    c = ((unsigned int)f_hp[slot] * bar_scale[f_type[slot]] + 255) >> 8;
    n = 4;
  }
  tb[0] = GFX_T_BAR_L;
  for (slot = 1; slot <= n; ++slot) {
    if (c >= 4) {
      tb[slot] = GFX_T_BAR4;
      c -= 4;
    } else {
      tb[slot] = bar_tile[c];
      c = 0;
    }
  }
  tb[n + 1] = GFX_T_BAR_R;
  pc_tiles(i, 3, tb, n + 2);
}

void put_name(unsigned char slot) {
  memset(tb, ' ', 6);
  if (f_on[slot]) {
    memcpy(tb, names[f_type[slot]], strlen(names[f_type[slot]]));
  }
  pc_tiles(slot == 1 ? 17 : 24, 2, tb, 6);
}

void combo_text(void) {
  memset(tb, ' ', 8);
  if (combo >= 2) {
    n = combo;
    c = '0';
    while (n >= 10) {
      n -= 10;
      ++c;
    }
    i = 0;
    if (c > '0') {
      tb[i++] = c;
    }
    tb[i++] = '0' + n;
    memcpy(tb + i, " HITS!", 6);
  }
  pc_tiles(2, 4, tb, 8);
}

void crate_tiles(void) {
  const unsigned char *floor;
  for (i = 0; i < 2; ++i) {
    if (!cr_job[i]) {
      continue;
    }
    c = cr_col[i] + WORLD_COL;
    n = cr_row[i];
    if (cr_job[i] == 1) {
      tb[0] = GFX_T_CRATE_TL;
      tb[1] = GFX_T_CRATE_TR;
      tb[2] = GFX_T_CRATE_BL;
      tb[3] = GFX_T_CRATE_BR;
    } else {
      floor = gfx_floor_box + ((unsigned int)(n - GFX_FLOOR_ROW0) << 5) + c;
      tb[0] = floor[0];
      tb[1] = floor[1];
      tb[2] = floor[32];
      tb[3] = floor[33];
    }
    pc_tiles(c, n, tb, 2);
    pc_tiles(c, n + 1, tb + 2, 2);
    cr_job[i] = 0;
    return;
  }
  jobs2 &= ~J2_CRATE;
}

/* One HUD job a frame after the banner keeps the NMI copy under 60 bytes and the CPU cost flat. */
void ppu_jobs(void) {
  if (jobs & J_BAN0) {
    pc_tiles(GFX_BANNER_COL, GFX_BANNER_ROW, ban, 16);
    jobs &= ~J_BAN0;
  }
  if (jobs & J_BAN1) {
    pc_tiles(GFX_BANNER_COL, GFX_BANNER_ROW + 1, ban + 16, 16);
    jobs &= ~J_BAN1;
  }
  if (pc_vbuf_len >= 30) {
    return;
  }
  if (jobs & J_BAR0) {
    bar(0);
    jobs &= ~J_BAR0;
  } else if (jobs & J_BAR1) {
    bar(1);
    jobs &= ~J_BAR1;
  } else if (jobs & J_BAR2) {
    bar(2);
    jobs &= ~J_BAR2;
  } else if (jobs & J_NAMES) {
    put_name(1);
    put_name(2);
    jobs &= ~J_NAMES;
  } else if (jobs & J_COMBO) {
    combo_text();
    jobs &= ~J_COMBO;
  } else if (jobs & J_MSG) {
    if (msg_text) {
      pc_put(5, 4, msg_text);
    } else {
      memset(tb, ' ', 22);
      pc_tiles(5, 4, tb, 22);
    }
    jobs &= ~J_MSG;
  } else if (jobs2 & J2_CRATE) {
    crate_tiles();
  }
}

void __fastcall__ pal_backdrop(unsigned char col) {
  pc_pal[0] = col;
  pc_pal[4] = col;
  pc_pal[8] = col;
  pc_pal[12] = col;
  pc_pal[16] = col;
  pc_pal[20] = col;
  pc_pal[24] = col;
  pc_pal[28] = col;
  pc_pal_dirty = 1;
}

void ambient(void) {
  if (hype) {
    --hype;
  }
  if (flash_t && !--flash_t) {
    pal_backdrop(gfx_pal_stage[0]);
  }
}

static void load_scene(const unsigned char *left, const unsigned char *right, unsigned char look) {
  pc_far_screen(left, GFX_NT_FAR_BANK, 0x20);
  pc_far_screen(right, GFX_NT_FAR_BANK, 0x24);
  pc_chr(0, GFX_BANK_COMMON);
  memcpy(pc_chr_slot + 2, gfx_spr_slots[look], 4);
}

void clear_sprites(void) {
  for (i = 0; i < NF; ++i) {
    f_on[i] = 0;
  }
  for (i = 0; i < NFX; ++i) {
    fx_t[i] = 0;
  }
  wpn_clear();
  shake_amp = 0;
  shake_tick();
  rnd_draw();
}

void title_enter(void) {
  pc_screen_off();
  pc_palette(gfx_pal_title);
  load_scene(gfx_nt_title_a, gfx_nt_title_b, 0);
  if (pc_link >= 2) {
    pc_text(GFX_TITLE_LINK_COL, GFX_TITLE_LINK_ROW, "RUMBLE WITH POCKETCART LINK");
  }
  clear_sprites();
  scene_open(&title_scene);
  jobs = 0;
  jobs2 = 0;
  pc_screen_on();
  pc_event(EV_TITLE);
  music_play(SONG_TITLE);
  gs = G_TITLE;
  gt = 0;
}

void round_enter(void) {
  pc_screen_off();
  pc_palette(gfx_pal_stage);
  load_scene(gfx_nt_stage_a, gfx_nt_stage_b, round_no + 1);
  /* A star of the sky here would touch the first enemy's name. */
  pc_text(22, 1, " ");
  pc_text(2, 2, "BAO");
  jobs = 0;
  jobs2 = 0;
  fight_round();
  if (again) {
    banner("FIGHT!");
    sfx_play(SFX_FIGHT);
  } else {
    banner(round_txt[round_no]);
  }
  fight_on = 0;
  posed = 0;
  flash_t = 0;
  hype = 0;
  fight_update();
  shake_tick();
  scene_open(&stage_scene);
  rnd_draw();
  pc_screen_on();
  if (round_no == 2) {
    pc_haptic(HAPTIC_BOSS);
    music_play(SONG_BOSS);
  } else {
    music_play(SONG_FIGHT);
  }
  gs = G_CARD;
  gt = 0;
}

void game_start(unsigned char retry) {
  rng = 0xA5C3;
  fight_reset();
  round_no = pc_switch[SW_BOSS_NOW] ? 2 : 0;
  tm_f = 0;
  tm_s = 0;
  tm_m = 0;
  again = retry;
  sfx_play(SFX_START);
  pc_event(EV_START);
  round_enter();
}

void card_tick(void) {
  fight_update();
  if (again) {
    if (gt < 40) {
      return;
    }
  } else if (gt == 36) {
    strcpy((char *)tb, names[f_type[1]]);
    strcat((char *)tb, "  ");
    strcat((char *)tb, names[f_type[2]]);
    banner((const char *)tb);
    return;
  } else if (gt == 62) {
    banner("FIGHT!");
    sfx_play(SFX_FIGHT);
    return;
  } else if (gt < 90) {
    return;
  }
  banner_off();
  again = 0;
  fight_on = 1;
  gs = G_FIGHT;
}

void fight_tick(void) {
  if (pc_pad_new & PAD_START) {
    gs = G_PAUSE;
    gt = 0;
    banner("PAUSE");
    sfx_play(SFX_PAUSE);
    return;
  }
  fight_update();
  if (++tm_f == 60) {
    tm_f = 0;
    if (++tm_s == 60) {
      tm_s = 0;
      ++tm_m;
    }
  }
  if (final_ko) {
    fight_on = 0;
    gs = G_CLEAR;
    gt = 0;
    banner("K.O.!");
    pal_backdrop(0x30);
    scene_rush(RUSH_KO);
    flash_t = 4;
    hype = 150;
    combo_t = 0;
  } else if (!f_hp[0]) {
    fight_on = 0;
    gs = G_LOSE;
    gt = 0;
    slow = 0;
    banner("K.O.");
    music_play(SONG_NONE);
    pal_backdrop(0x16);
    scene_rush(RUSH_KO);
    flash_t = 3;
  }
}

void clear_tick(void) {
  fight_update();
  if (!posed && gt >= 60 && f_z[0] == 0 && f_st[0] != S_AIR) {
    posed = gt;
    fight_win_pose();
    pc_event(EV_CLEAR);
    pc_haptic(HAPTIC_WIN);
    music_play(SONG_CLEAR);
  }
  if (posed && gt == (unsigned char)(posed + 120)) {
    if (round_no == 2) {
      gs = G_WINBAN;
      gt = 0;
      banner("YOU WIN!");
      pc_event(EV_WIN);
      pc_haptic(HAPTIC_WIN);
      music_play(SONG_WIN);
    } else {
      ++round_no;
      n = f_hp[0] + 24;
      f_hp[0] = n > ty_hp[0] ? ty_hp[0] : n;
      round_enter();
    }
  }
}

void put_num(unsigned char x, unsigned char y, unsigned int v) {
  i = 5;
  tb[5] = 0;
  do {
    n = 0;
    while (v >= 10) {
      v -= 10;
      ++n;
    }
    tb[--i] = '0' + (unsigned char)v;
    v = n;
  } while (v);
  pc_text(x, y, (const char *)tb + i);
}

void results_enter(void) {
  pc_screen_off();
  pc_fill(' ');
  banner("YOU WIN!");
  pc_tiles(8, 6, ban, 16);
  pc_tiles(8, 7, ban + 16, 16);
  jobs = 0;
  jobs2 = 0;
  pc_text(8, 11, "TIME");
  tb[0] = tm_m > 9 ? '9' : '0' + tm_m;
  tb[1] = ':';
  n = tm_s;
  c = '0';
  while (n >= 10) {
    n -= 10;
    ++c;
  }
  tb[2] = c;
  tb[3] = '0' + n;
  tb[4] = 0;
  pc_text(21, 11, (const char *)tb);
  pc_text(8, 13, "BEST COMBO");
  put_num(21, 13, best_combo);
  pc_text(8, 15, "DAMAGE TAKEN");
  put_num(21, 15, dmg_taken);
  pc_text(2, 22, "START: PLAY AGAIN   B: TITLE");
  for (i = 1; i < NF; ++i) {
    f_on[i] = 0;
  }
  for (i = 0; i < NFX; ++i) {
    fx_t[i] = 0;
  }
  wpn_clear();
  f_x[0] = 128;
  f_y[0] = 172;
  shake_amp = 0;
  shake_tick();
  scene_close();
  rnd_draw();
  pc_screen_on();
  gs = G_RESULTS;
  gt = 0;
}

void lose_tick(void) {
  if (gt < 48) {
    if (++slow >= 3) {
      slow = 0;
      fight_update();
    }
  } else {
    fight_update();
  }
  if (gt == 72) {
    banner("TRY AGAIN?");
    msg_text = "START: RETRY  B: TITLE";
    jobs |= J_MSG;
    pc_event(EV_LOSE);
    music_play(SONG_LOSE);
    gs = G_TRY;
  }
}

void main(void) {
  snd_init();
  title_enter();
  for (;;) {
    pc_frame();
    snd_update();
    ++gt;
    switch (gs) {
    case G_TITLE:
      if (!(gt & 15)) {
        pc_put(GFX_TITLE_PROMPT_COL, GFX_TITLE_PROMPT_ROW, (gt & 16) ? "PRESS START" : "           ");
      }
      scene_tick();
      if (pc_pad_new & PAD_START) {
        game_start(0);
      }
      continue;
    case G_CARD:
      card_tick();
      break;
    case G_FIGHT:
      fight_tick();
      break;
    case G_PAUSE:
      if (gt == 8) {
        snd_pause(1);
      }
      if (pc_pad_new & PAD_START) {
        banner_off();
        snd_pause(0);
        sfx_play(SFX_PAUSE);
        gs = G_FIGHT;
      }
      ppu_jobs();
      continue;
    case G_CLEAR:
      clear_tick();
      break;
    case G_WINBAN:
      fight_update();
      if (gt == 150) {
        results_enter();
      }
      break;
    case G_RESULTS:
      fight_update();
      if (pc_pad_new & PAD_START) {
        game_start(0);
      } else if (pc_pad_new & PAD_B) {
        sfx_play(SFX_MENU);
        title_enter();
      }
      rnd_draw();
      continue;
    case G_LOSE:
      lose_tick();
      break;
    default:
      fight_update();
      if (pc_pad_new & PAD_START) {
        msg_text = 0;
        game_start(1);
      } else if (pc_pad_new & PAD_B) {
        msg_text = 0;
        sfx_play(SFX_MENU);
        title_enter();
      }
      break;
    }
    if (gs == G_TITLE || gs == G_RESULTS) {
      continue;
    }
    shake_tick();
    ambient();
    scene_tick();
    /* A hit frame is the heaviest one; its bar and text updates can wait a frame. */
    if (hold_jobs) {
      hold_jobs = 0;
    } else {
      ppu_jobs();
    }
    rnd_draw();
  }
}

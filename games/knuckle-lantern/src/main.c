/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#include <string.h>
#include "fight.h"
#include "live.h"
#include "story.h"

#define WORLD_COL (GFX_WORLD_X0 / 8)
#define RUSH_KO 24
#define NAME_ROW 1
#define BAR_ROW 2

unsigned char gs, gt, fight_on;
unsigned char jobs, jobs2;

void shake_tick(void);

unsigned char tb[32];
unsigned char flash_t, hype, hold_jobs;
static unsigned char i, n, c, slow, again, posed;
static unsigned char tm_f, tm_s, tm_m;
static const char *msg_text;

static const struct scene title_scene = {
  gfx_title_bands, gfx_title_cycles, GFX_TITLE_BANDS, GFX_TITLE_CYCLES, 1, SCENE_TITLE
};
static const unsigned char * const stage_cycles[3] = {
  scn_block + GFX_SC_CYCLE_TABLE, scn_block + GFX_SC_CYCLE_TABLE + GFX_CYCLE_BYTES,
  scn_block + GFX_SC_CYCLE_TABLE + 2 * GFX_CYCLE_BYTES
};
static const struct scene stage_scene = {
  scn_block + GFX_SC_BAND_TABLE, stage_cycles, GFX_STAGE_BANDS, 0, GFX_STAGE_ABOVE_DECK, SCENE_STAGE
};

const char * const names[T_COUNT] = { "BAO", "SKEWER", "TOFU", "WOK", "CHILI", "MOCHI", "NOODLE" };
const unsigned char bar_tile[5] = { GFX_T_BAR0, GFX_T_BAR1, GFX_T_BAR2, GFX_T_BAR3, GFX_T_BAR4 };
/* 4096 / full health, rounded up. */
static const unsigned char bar_scale[T_COUNT] = { 0, 71, 90, 23, 49, 52, 43 };
static char stage_txt[] = "STAGE 1";

/* Work RAM runs code as fast as the home program does, which has no room to spare. */
#pragma code-name (push, "XDATA")

void bar(unsigned char slot) {
  if (!slot) {
    hud_at = HUD_AT(2, BAR_ROW);
    hud_n = 12;
    hud_bar(f_hp[0] >> 1);
    return;
  }
  hud_at = slot == 1 ? HUD_AT(17, BAR_ROW) : HUD_AT(24, BAR_ROW);
  if (!f_on[slot]) {
    hud_text("      ");
    return;
  }
  hud_n = 4;
  hud_bar(((unsigned int)f_hp[slot] * bar_scale[f_type[slot]] + 255) >> 8);
}

void put_name(unsigned char slot) {
  memset(tb, ' ', 6);
  if (f_on[slot]) {
    memcpy(tb, names[f_type[slot]], strlen(names[f_type[slot]]));
  }
  hud_at = slot == 1 ? HUD_AT(17, NAME_ROW) : HUD_AT(24, NAME_ROW);
  hud_put(6);
}

/* One row a frame. cr_job is 1 to draw a crate, 2 for the floor where it stood; the lower rows are 3 and 4. */
void crate_tiles(void) {
  unsigned char lower;
  const unsigned char *floor;
  for (i = 0; i < 2; ++i) {
    if (!cr_job[i]) {
      continue;
    }
    c = cr_col[i] + WORLD_COL;
    n = cr_row[i];
    lower = cr_job[i] > 2;
    n += lower;
    if (cr_job[i] & 1) {
      tb[0] = lower ? GFX_T_CRATE_BL : GFX_T_CRATE_TL;
      tb[1] = lower ? GFX_T_CRATE_BR : GFX_T_CRATE_TR;
    } else {
      floor = scn_block + GFX_SC_FLOOR_BOX + ((unsigned int)(n - GFX_FLOOR_ROW0) << 5) + c;
      tb[0] = floor[0];
      tb[1] = floor[1];
    }
    pc_tiles(c, n, tb, 2);
    cr_job[i] = lower ? 0 : cr_job[i] + 2;
    return;
  }
  jobs2 &= ~J2_CRATE;
}

/* One job a frame keeps the NMI copy short and the CPU cost flat. */
void ppu_jobs(void) {
  if (jobs & J_BAN0) {
    ban_row(0);
    jobs &= ~J_BAN0;
  } else if (jobs & J_BAN1) {
    ban_row(1);
    jobs &= ~J_BAN1;
  } else if (jobs & J_COMBO) {
    chain_count();
    jobs &= ~J_COMBO;
  } else if (jobs & J_BAR0) {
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
  } else if (jobs2 & J2_TAG) {
    chain_tag();
    jobs2 &= ~J2_TAG;
  } else if (jobs2 & J2_WINDOW) {
    chain_window();
    jobs2 &= ~J2_WINDOW;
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
    pal_backdrop(scn_dark);
  }
  /* Two at most drift about, and none start during a chain, whose effects need the slots. */
  if (!((unsigned char)pc_frames & 31) && !combo && !hold_jobs) {
    ex = rnd8();
    ey = 96 + (rnd8() & 63);
    ev = stage > 1 ? 0 : FX_WISP - FX_EMBER;
    evx = (ex & 7) - 4;
    evy = -9;
    fx_hint = NFX - 1;
    fx_spawn(E_MOTE);
  }
}

static void __fastcall__ load_banks(unsigned char look) {
  pc_chr(0, GFX_BANK_COMMON);
  memcpy(pc_chr_slot + 2, gfx_spr_slots[look], 4);
}

static void load_stage(void) {
  static const struct gfx_scene *s;
  s = gfx_scenes + stage;
  pc_far_screen(s->left, s->screen_bank, 0x20);
  pc_far_screen(s->right, s->screen_bank, 0x24);
  pc_far_copy(scn_block, s->block, GFX_SC_SIZE, s->block_bank);
  pc_palette(scn_block + GFX_SC_PAL_STAGE);
  load_banks(stage + 1);
  if (live_on) {
    live(LIVE_STAGE_OPEN);
  }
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

#pragma rodata-name (push, "XDATA")
static const struct scene live_scene = {
  scn_block + GFX_SC_BAND_TABLE, stage_cycles, GFX_TITLE_LIVE_BANDS, GFX_TITLE_LIVE_CYCLES, 1, SCENE_TITLE
};
#pragma rodata-name (pop)

void title_enter(void) {
  pc_screen_off();
  pc_palette(gfx_pal_title);
  pc_far_screen(gfx_nt_title_a, GFX_NT_FAR_BANK, 0x20);
  pc_far_screen(gfx_nt_title_b, GFX_NT_FAR_BANK, 0x24);
  load_banks(0);
  if (live_on) {
    pc_far_copy(scn_block, gfx_title_live, GFX_TITLE_LIVE_BYTES, GFX_NT_FAR_BANK);
    pc_palette(scn_block + GFX_SC_PAL_STAGE);
    pc_far_screen(gfx_nt_title_live, GFX_NT_FAR_BANK, 0x20);
  }
  if (pc_link >= 2) {
    pc_text(GFX_TITLE_LINK_COL, GFX_TITLE_LINK_ROW, "RUMBLE WITH POCKETCART LINK");
  }
  clear_sprites();
  if (live_on) {
    live(LIVE_TITLE_OPEN);
    scene_open(&live_scene);
  } else {
    lantern_open();
    scene_open(&title_scene);
  }
  jobs = 0;
  jobs2 = 0;
  pc_screen_on();
  pc_event(EV_TITLE);
  music_play(SONG_TITLE);
  gs = G_TITLE;
  gt = 0;
}

void stage_enter(void) {
  pc_screen_off();
  load_stage();
  pc_text(2, NAME_ROW, "BAO");
  jobs = 0;
  jobs2 = 0;
  scene_open(&stage_scene);
  stage_start();
  if (again) {
    f_x[0] = 60;
    banner("FIGHT!");
    sfx_play(SFX_FIGHT);
  } else {
    stage_txt[6] = '1' + stage;
    banner(stage_txt);
  }
  fight_on = 0;
  posed = 0;
  flash_t = 0;
  hype = 0;
  fight_update();
  shake_tick();
  rnd_draw();
  pc_screen_on();
  music_play(SONG_FIGHT);
  gs = G_CARD;
  gt = 0;
}

/* A retry goes back to the start of the stage Bao fell in; the clock and the counts of the run go on. */
void game_start(unsigned char retry) {
  sfx_play(SFX_START);
  pc_event(EV_START);
  if (!retry) {
    fight_reset();
    stage = pc_switch[SW_BOSS_NOW] ? STAGES - 1 : 0;
    tm_f = 0;
    tm_s = 0;
    tm_m = 0;
    music_play(SONG_TITLE);
    if (stage) {
      story_stage_card(stage);
    } else {
      story_intro();
    }
  }
  rng = 0xA5C3;
  again = retry;
  stage_enter();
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
  if (go) {
    go_tick();
  } else if (final_ko && !part) {
    part_clear();
  } else if (final_ko) {
    fight_on = 0;
    gs = G_CLEAR;
    gt = 0;
    banner("K.O.!");
    chain_stop();
    scene_rush(RUSH_KO);
    pal_backdrop(0x30);
    flash_t = 4;
    hype = 150;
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
    banner("STAGE CLEAR!");
    keep_open();
    pc_event(EV_CLEAR);
    pc_haptic(HAPTIC_WIN);
    music_play(SONG_CLEAR);
  }
  if (posed && gt == (unsigned char)(posed + 120)) {
    gt = 0;
    if (stage == STAGES - 1) {
      gs = G_WINBAN;
      banner("YOU WIN!");
      pc_event(EV_WIN);
      pc_haptic(HAPTIC_WIN);
      music_play(SONG_WIN);
    } else {
      gs = G_LEAVE;
      fight_on = 1;
      fi = 0;
      set_st(S_IDLE);
      f_head[0] = HEAD_BAO * 3;
      banner_off();
      keep_close();
      go_arrow();
    }
  }
}

void leave_tick(void) {
  fight_update();
  go_blink();
  if (f_x[0] >= X_MAX - 2 && f_st[0] <= S_RUN && (pc_pad & PAD_RIGHT)) {
    fight_on = 0;
    fight_leave();
    gs = G_GONE;
  }
}

void gone_tick(void) {
  fight_update();
  go_blink();
  if (f_x[0] >= 246) {
    ++stage;
    music_play(SONG_TITLE);
    story_between(stage);
    again = 0;
    stage_enter();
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
  pc_palette(scn_block + GFX_SC_PAL_STAGE);
  keep_close();
  load_banks(stage + 1);
  scene_close();
  banner("YOU WIN!");
  ban_row(0);
  ban_row(1);
  /* This screen does not start 4 columns in, as the stage does. */
  pc_vbuf[1] -= 4;
  pc_vbuf[20] -= 4;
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
  live(LIVE_FIND);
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
      if (pc_pad_new & (PAD_A | PAD_B)) {
        if (live_on) {
          live(LIVE_TITLE_PUNCH);
        } else {
          lantern_punch();
        }
        sfx_play(SFX_HIT);
      }
      if (live_on) {
        live(LIVE_TITLE_TICK);
      } else {
        lantern_tick();
      }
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
    case G_LEAVE:
      leave_tick();
      break;
    case G_GONE:
      gone_tick();
      break;
    case G_WINBAN:
      fight_update();
      if (gt == 150) {
        story_ending();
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
    /* A hit frame is the heaviest one; its bar and text updates can wait a frame. On the others the picture's own
       motion waits for those updates, though never for more than three frames. */
    scn_calm = CALM_NONE;
    if (hold_jobs) {
      hold_jobs = 0;
      scn_calm = CALM_ALL;
    } else if ((jobs | jobs2) && ((unsigned char)pc_frames & 3)) {
      scn_calm = CALM_MOTION;
    }
    scene_tick();
    if (scn_calm == CALM_MOTION) {
      ppu_jobs();
    } else if (live_on && !scn_calm && fx_hint == NFX - 1) {
      /* The hint has moved in a frame that started an effect: those are full enough. */
      live(LIVE_STAGE_TICK);
    }
    rnd_draw();
  }
}

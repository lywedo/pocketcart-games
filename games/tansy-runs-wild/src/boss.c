/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* What every boss needs. The bosses themselves are in the stages' pieces: flatfoot.c, kite.c, thebaron.s. */

#include <string.h>
#include "pcart.h"
#include "boss.h"
#include "engine.h"
#include "game.h"
#include "gen_data.h"
#include "over.h"
#include "sound.h"
#include "tune.h"

#define ONE_POP 4               /* what a hit counts with the cheat */

unsigned char boss_st, boss_hp, boss_w;
unsigned int  boss_x;
unsigned int  weak_x;
unsigned char weak_y, weak_w, weak_h;

static unsigned char hits;

void __fastcall__ part_place(unsigned char slot, int x) {
    foe_xl[slot] = x;
    foe_xh[slot] = (unsigned int)x >> 8;
}

void __fastcall__ part_show(unsigned char slot, unsigned char part, unsigned char y) {
    foe_kind[slot] = part;
    foe_st[slot] = FS_WALK;
    foe_flags[slot] = FF_SAFE;
    foe_pic[slot] = 0;
    foe_hp[slot] = 0;
    foe_y[slot] = y;
}

void __fastcall__ boss_warns(const char *name) {
    hud_say(name, boss_tab[BT_WARN + stage_head.boss]);
    sfx_play(SFX_WARN);
    cue(HAPTIC_BOSS);
    pc_fx(FX_DANGER);
}

unsigned char boss_hurt(void) {
    hits = boss_hits;
    if (!hits) {
        return HURT_NOT;
    }
    if (pc_switch[SW_ONE_POP]) {
        hits = ONE_POP;
    }
    if (hits >= boss_hp) {
        boss_hp = 0;
        return HURT_LAST;
    }
    boss_hp -= hits;
    sfx_play(SFX_BOSS_HIT);
    cue(HAPTIC_LIGHT);
    return HURT_SOME;
}

void __fastcall__ boss_falls(unsigned char boss) {
    boss_hp = 0;
    boss_st = BS_DOWN;
    weak_w = 0;
    memset(fshot_on, 0, FSHOTS);
    sfx_play(SFX_BOSS_DOWN);
    pc_fx(FX_QUAKE);
    cue(CUE_BOSS);
    pc_event(EV_BOSS_DOWN);
    add_score(boss_tab[BT_SCORE_LO + boss] | ((unsigned int)boss_tab[BT_SCORE_HI + boss] << 8));
    music_play(SONG_NONE);
}

void boss_open(void) {
    boss_st = BS_OFF;
    boss_hp = 0;
    if (gate_no == GATE_BOSS) {
        boss_st = BS_WARN;
        boss_hp = boss_tab[BT_HP + stage_head.boss];
        over_boss_open();
    }
}

void boss_step(void) {
    if (boss_st) {
        if (hero_st == HS_DOWN) {
            boss_hits = 0;          /* a win after her last heart would be taken away again */
        }
        over_boss_step();
    }
}

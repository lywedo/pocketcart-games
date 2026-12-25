/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* Tansy: buttons, movement, states and pictures. data/reach.mjs moves her by the same rules: change both together. */

#include "pcart.h"
#include "engine.h"
#include "game.h"
#include "gen_spr.h"
#include "sound.h"
#include "tune.h"

#define STOP         (HERO_RUN / HERO_STOP_FRAMES)
#define KNOCK_FRAMES (HERO_KNOCK_BACK * 256 / HERO_RUN)
#define TOSS_FRAMES  (HERO_TOSS * 256 / HERO_TOSS_RUN)
#define TOSS_SAFE    24             /* until she is below the deck and beside the machine */
#define EDGE_LEFT    10             /* her place on the screen stays between these */
#define EDGE_RIGHT   246
#define SEEK_TOP     96
#define SEEK_END     224
#define SEEK_COLS    14
#define SPRITE_BUD   12            /* half a bud and her foot */
#define BUD_TOP      8
#define BAND_ENDS    197            /* with her feet here her shin is still beside the machine, which has its own grid */
#define STEP_FRAMES  6
#define STEPS        6
#define LAND_FRAMES  5
#define KICK_FRAMES  4
#define HINT_LOOKS   16

unsigned int  hero_x;
unsigned char hero_xs, hero_y, hero_ys;
int           hero_vx, hero_vy;
unsigned char hero_st;
unsigned char hero_face, hero_aim;
unsigned char hero_air, hero_on_plant, hero_on_band;
unsigned char hero_safe;
unsigned char hero_pic, hero_arm;
unsigned char hearts, tries, seed, tin, tin_n;
unsigned char wall_hint;
unsigned char hero_thrown;
unsigned char seeds_fired;
unsigned char shot_barren[SHOTS];

extern unsigned char feet_was;

static unsigned char flags, slot, prop, i;
static unsigned char edge_t, early_t, fire_t, land_t, still_t, free_t, step_t, step;
static unsigned char dropping, sunk, seek, floor_y, first_seed;
static unsigned char firm_y;
static unsigned int  firm_x, seek_x;
static unsigned int  sum, shift;
static int           own_vx, blown_vx;

void hero_open(void) {
    hero_st = HS_STAND;
    hero_air = hero_on_plant = hero_thrown = 0;
    hero_face = hero_aim = 0;
    hero_safe = hero_hit = 0;
    hero_pic = PIC_STAND_1;
    hero_arm = PIC_ARM_FWD;
    edge_t = early_t = fire_t = land_t = still_t = free_t = step_t = step = 0;
    dropping = sunk = seek = 0;
    wall_hint = 0;
    seeds_fired = 0;
    firm_x = hero_x;
    firm_y = hero_y;
    for (i = 0; i < SHOTS; ++i) {
        shot_barren[i] = 0;
    }
}

static void __fastcall__ thrown_away(unsigned char left) {
    hero_st = HS_HURT;
    hero_vx = left ? -HERO_RUN : HERO_RUN;
    hero_thrown = 0;
    floor_y = hero_air ? 0 : hero_y;
    hero_air = 1;
    edge_t = early_t = 0;
}

static void goes_down(void) {
    hero_st = HS_DOWN;
    free_t = HERO_DOWN_FRAMES;
    hero_vx = 0;
    hero_vy = -HERO_DOWN_HOP;
    hero_air = 1;
    music_play(SONG_LOST);
}

/* Returns 0 when it was the last one. */
static unsigned char lose_heart(void) {
    beds_unhurt = 0;
    cue(HAPTIC_HURT);
    if (!pc_switch[SW_EVERGREEN]) {
        --hearts;
    }
    if (hearts) {
        if (hearts == 1) {
            pc_fx(FX_DANGER);
        }
        hero_safe = HERO_SAFE_FRAMES;
        return 1;
    }
    goes_down();
    return 0;
}

void __fastcall__ hero_hurt(unsigned char left) {
    if (hero_safe || hero_st >= HS_DOWN) {
        return;
    }
    sfx_play(SFX_HURT);
    if (lose_heart()) {
        thrown_away(left);
        hero_vy = -HERO_KNOCK_HOP;
        free_t = KNOCK_FRAMES;
    }
}

void __fastcall__ hero_toss(unsigned char left) {
    if (hero_st >= HS_DOWN) {
        return;
    }
    thrown_away(left);
    floor_y = 0;
    hero_vx = left ? -HERO_TOSS_RUN : HERO_TOSS_RUN;
    hero_vy = -HERO_TOSS_HOP;
    free_t = TOSS_FRAMES;
    hero_safe = TOSS_FRAMES + TOSS_SAFE;
}

void hero_cheer(void) {
    hero_st = HS_CHEER;
    hero_vx = 0;
    step_t = step = 0;
}

static void fall_in(void) {
    sfx_play(SFX_FALL);
    hero_pic = hero_arm = PIC_NONE;
    flags = 0;
    if (!lose_heart()) {
        hero_y = HERO_FALLEN;
        free_t = HERO_SUNK_FRAMES;
        sunk = 1;
        return;
    }
    hero_st = HS_HURT;
    sunk = 1;
    free_t = HERO_SUNK_FRAMES;
    hero_xs = hero_ys = 0;
    hero_vx = hero_vy = 0;
    hero_thrown = 0;
    if (firm_x - cam_x - EDGE_LEFT > EDGE_RIGHT - EDGE_LEFT) {
        hero_y = HERO_FALLEN;
        seek = SEEK_COLS;
        seek_x = (cam_x | 15) + EDGE_LEFT;
        return;
    }
    hero_x = firm_x;
    hero_y = firm_y;
}

/* One column a frame, from the left edge of the picture: the lowest solid ground in it that has room for her. */
static void find_firm(void) {
    --seek;
    slot = 2;
    for (i = SEEK_TOP; i < SEEK_END; i += 16) {
        prop = map_prop(seek_x, i) & BP_KIND;
        if (prop == BK_SOLID) {
            if (slot >= 2) {
                firm_x = seek_x;
                firm_y = i;
                seek = 0;
            }
            slot = 0;
        } else if (prop == BK_HURT || prop == BK_WATER) {
            slot = 0;
        } else {
            ++slot;
        }
    }
    seek_x += 16;
}

static void __fastcall__ take_hit(unsigned char what) {
    if (what == HH_FOE) {
        if (foe_harmless(hero_hit_by)) {
            return;
        }
        hero_hurt(hero_x < (foe_xl[hero_hit_by] | ((unsigned int)foe_xh[hero_hit_by] << 8)));
    } else if (what == HH_SHOT) {
        hero_hurt(fshot_vx[hero_hit_by] < 0);
    } else if (what == HH_BOSS) {
        hero_hurt(hero_x < boss_x + (boss_w >> 1));
    }
}

/* ---- Movement ---- */

static void steer(void) {
    if (hero_st != HS_DUCK) {
        if (pc_pad & PAD_RIGHT) {
            hero_face = 0;
            hero_vx += HERO_RUN_ADD;
            if (hero_vx > HERO_RUN) {
                hero_vx = HERO_RUN;
            }
            return;
        }
        if (pc_pad & PAD_LEFT) {
            hero_face = 1;
            hero_vx -= HERO_RUN_ADD;
            if (hero_vx < -HERO_RUN) {
                hero_vx = -HERO_RUN;
            }
            return;
        }
    }
    if (hero_vx > 0) {
        hero_vx -= STOP;
        if (hero_vx < 0) {
            hero_vx = 0;
        }
    } else if (hero_vx) {
        hero_vx += STOP;
        if (hero_vx > 0) {
            hero_vx = 0;
        }
    }
}

/* Is there no ceiling where her head would be if she stood up? */
static unsigned char can_stand(void) {
    prop = map_prop(hero_x - HERO_FOOT, hero_y - HERO_HEIGHT + 2) & BP_KIND;
    if (prop == BK_SOLID) {
        return 0;
    }
    prop = map_prop(hero_x + HERO_FOOT, hero_y - HERO_HEIGHT + 2) & BP_KIND;
    return prop != BK_SOLID;
}

static void jump(void) {
    if (hero_air) {
        if (!edge_t) {
            return;
        }
    } else if (hero_st == HS_DUCK) {
        if ((flags & (PR_FEET_SOLID | PR_FEET_ONEWAY)) == PR_FEET_ONEWAY) {
            dropping = 1;
            early_t = 0;
            hero_y += 2;
            hero_vy = HERO_GRAVITY;
            hero_air = 1;
            hero_on_plant = 0;
            edge_t = 0;
            return;
        }
        if (!can_stand()) {
            return;
        }
    }
    early_t = edge_t = 0;
    hero_vy = -HERO_JUMP;
    hero_ys = 0;
    hero_air = 1;
    hero_on_plant = 0;
    hero_thrown = 0;
    sfx_play(SFX_JUMP);
}

static void stay_in(void) {
    sum = hero_x - cam_x;
    if (sum < EDGE_LEFT || sum >= 0x8000) {
        hero_x = cam_x + EDGE_LEFT;
        hero_vx = 0;
    } else if (sum > EDGE_RIGHT) {
        hero_x = cam_x + EDGE_RIGHT;
        hero_vx = 0;
    }
}

static void move(void) {
    if (hero_vx) {
        sum = hero_xs + (unsigned char)hero_vx;
        hero_xs = sum;
        hero_x += (hero_vx >> 8) + (sum >> 8);
    }
    if (hero_on_band) {
        hero_x += band_dx;
    }
    if (hero_vy) {
        sum = hero_ys + (unsigned char)hero_vy;
        hero_ys = sum;
        hero_y += (unsigned char)(hero_vy >> 8) + (unsigned char)(sum >> 8);
        if (hero_y < HERO_CEILING && hero_vy < 0) {
            hero_y = HERO_CEILING;
            hero_ys = 0;
            hero_vy = 0;
        }
    }
    stay_in();
}

/* A bud throws her, from the line of the ground it stands on. */
static void __fastcall__ throw_her(unsigned char bud) {
    slot = (plant_on[bud] & PL_WHAT) == PL_GBUD ? SEED_GOURD : SEED_MILLET;
    hero_y = 96 + 16 + (plant_row[bud] << 4);
    hero_ys = 0;
    hero_vy = -(int)(seed_tab[SD_LIFT_LO + slot] | ((unsigned int)seed_tab[SD_LIFT_HI + slot] << 8));
    hero_air = 1;
    hero_thrown = 1;
    hero_on_plant = 0;
    edge_t = early_t = 0;
    sfx_play(SFX_SPRING);
    cue(CUE_THROW);
}

/* The arena's buds stand in front of a moving band, so no lookup finds them. */
static unsigned char on_sprite_bud(void) {
    for (i = 0; i < PLANTS; ++i) {
        if (!(plant_on[i] & PL_SPRITE)) {
            continue;
        }
        prop = 96 + BUD_TOP + (plant_row[i] << 4);
        if (hero_y < prop || feet_was > prop) {
            continue;
        }
        sum = hero_x - ((unsigned int)plant_col[i] << 4) - 8 + SPRITE_BUD;
        if (sum < 2 * SPRITE_BUD) {
            return i + 1;
        }
    }
    return 0;
}

static void land(void) {
    hero_y = probe_top;
    hero_ys = 0;
    hero_vy = 0;
    hero_on_plant = 0;
    if ((probe_prop & BP_KIND) == BK_PLANT) {
        slot = plant_at(probe_col, probe_row);
        if (slot && (plant_on[slot - 1] & PL_WHAT) >= PL_BUD) {
            throw_her(slot - 1);
            return;
        }
        hero_on_plant = slot;
    }
    edge_t = HERO_EDGE_GRACE;
    if (hero_air) {
        hero_air = 0;
        hero_thrown = 0;
        land_t = LAND_FRAMES;
        sfx_play(SFX_LAND);
    }
    if ((flags & PR_FEET_SOLID) && !hero_on_band && !(probe_prop & BP_BREAK)) {
        slot = hero_x & 15;
        if (slot >= HERO_FOOT && slot < 16 - HERO_FOOT) {
            firm_x = hero_x;
            firm_y = hero_y;
        }
    }
}

/* Looks at what is around her new place. Returns 0 when she has left the ground for good in this frame. */
static void touch(void) {
    flags = hero_probe();
    if ((flags & PR_FRONT) && hero_thrown != THROWN_OVER) {
        shift = band_on && hero_y <= BAND_ENDS ? band_x : 0;
        if (hero_vx > 0 || (hero_vx == 0 && hero_face == 0)) {
            hero_x = ((hero_x + hero_w - 1 - shift) & 0xfff0) - hero_w + shift;
        } else {
            hero_x = ((hero_x - hero_w - shift) | 15) + 1 + hero_w + shift;
        }
        hero_vx = 0;
        hero_xs = 0;
        stay_in();
    }
    if (hero_vy < 0) {
        if (flags & PR_HEAD) {
            hero_vy = 0;
        }
    } else {
        if (band_on) {
            slot = on_sprite_bud();
            if (slot) {
                throw_her(slot - 1);
                return;
            }
        }
        if (dropping) {
            flags &= ~PR_FEET_ONEWAY;
        }
        if (flags & (PR_FEET_SOLID | PR_FEET_ONEWAY)) {
            land();
            return;
        }
    }
    dropping = 0;
    hero_on_plant = 0;
    hero_air = 1;
    if (hero_vy < 0 && (hero_thrown || (pc_pad & PAD_A))) {
        hero_vy += HERO_RISE_GRAVITY;
    } else {
        hero_vy += HERO_GRAVITY;
        if (hero_vy > HERO_FALL_MAX) {
            hero_vy = HERO_FALL_MAX;
        }
    }
}

/* The push is in her speed while the walls are looked up, and out of it again when none has stopped her. */
static void go(void) {
    own_vx = hero_vx;
    if (hero_push) {
        hero_vx += hero_push;
    }
    blown_vx = hero_vx;
    move();
    touch();
    if (hero_vx == blown_vx) {
        hero_vx = own_vx;
    }
}

/* ---- Seeds ---- */

static void shoot(void) {
    hero_aim = AIM_FWD;
    if (pc_pad & PAD_UP) {
        hero_aim = pc_pad & (PAD_LEFT | PAD_RIGHT) ? AIM_DIAG : AIM_UP;
    } else if (hero_air && (pc_pad & PAD_DOWN)) {
        hero_aim = AIM_DOWN;
    }
    if (fire_t) {
        --fire_t;
    }
    if (pc_pad_new & PAD_B) {
        first_seed = 1;
    }
    if (fire_t || !(pc_pad & PAD_B) || !shot_fire(seed, hero_aim)) {
        return;
    }
    fire_t = seed_tab[SD_RATE + seed];
    sfx_play(SFX_POP);
    if (seeds_fired != 255) {
        ++seeds_fired;
    }
#if PLANT_RULE
    for (i = 0; i < SHOTS; ++i) {
        if (shot_on[i] && !shot_t[i]) {
            shot_barren[i] = !first_seed;
        }
    }
#endif
    first_seed = 0;
    if (seed && !pc_switch[SW_FULL_TINS] && --tin_n == 0) {
        seed = tin = 0;
    }
}

/* ---- Pictures ---- Only the poses that stand, run, jump, fall and land have a separate arm. */

static void look(void) {
    prop = fire_t && fire_t > (unsigned char)(seed_tab[SD_RATE + seed] - KICK_FRAMES);
    hero_arm = PIC_ARM_FWD + (hero_aim << 1) + prop;
    if (hero_air) {
        hero_st = HS_AIR;
        land_t = 0;
        if (hero_thrown && hero_vy < 0 && !prop) {
            hero_arm = PIC_NONE;
            hero_pic = PIC_TUMBLE;
            return;
        }
        hero_pic = hero_vy < 0 ? PIC_JUMP : PIC_FALL;
        return;
    }
    if ((pc_pad & PAD_DOWN) || (hero_st == HS_DUCK && !can_stand())) {
        hero_st = HS_DUCK;
        hero_arm = PIC_NONE;
        hero_pic = prop ? PIC_DUCK_KICK : PIC_DUCK;
        return;
    }
    if (hero_vx) {
        hero_st = HS_RUN;
        if (++step_t >= STEP_FRAMES) {
            step_t = 0;
            if (++step >= STEPS) {
                step = 0;
            }
        }
        if ((hero_vx < 0) != hero_face) {
            hero_arm = PIC_NONE;
            hero_pic = PIC_TURN;
        } else {
            hero_pic = PIC_RUN_1 + step;
        }
        return;
    }
    hero_st = HS_STAND;
    if (land_t) {
        --land_t;
        hero_pic = PIC_LAND;
        return;
    }
    ++step_t;
    hero_pic = PIC_STAND_1 + ((step_t >> 5) & 1);
}

/* A player who stands still in front of a soft wall is shown where a seed would take root. */
static void hint(void) {
    if (pc_pad || hero_air || leaves_grown >= HINT_LEAVES) {
        still_t = 0;
        wall_hint = 0;
        return;
    }
    if (++still_t < HINT_WAIT) {
        return;
    }
    still_t = HINT_WAIT - HINT_LOOKS;
    prop = map_prop(hero_face ? hero_x - 12 : hero_x + 12, hero_y - 12);
    wall_hint = (prop & (BP_KIND | BP_SOFT)) == (BK_SOLID | BP_SOFT);
}

/* ---- One frame ---- */

static void helpless(void) {
    if (free_t) {
        --free_t;
    }
    if (hero_st == HS_CHEER) {
        ++step_t;
        go();
        hero_pic = hero_air ? PIC_FALL : PIC_CHEER_1 + ((step_t >> 4) & 1);
        return;
    }
    if (hero_st == HS_DOWN) {
        if (!free_t) {
            play_next = GO_LOST;
        }
        if (sunk) {
            hero_pic = PIC_NONE;
            return;
        }
        if (hero_air && hero_y < HERO_FALLEN) {
            go();
        }
        hero_pic = hero_air ? PIC_HURT : PIC_DOWN;
        return;
    }
    if (sunk) {
        hero_pic = PIC_NONE;
        hero_safe = HERO_SAFE_FRAMES;
        if (seek) {
            find_firm();
        }
        if (!free_t) {
            hero_x = firm_x;
            hero_y = firm_y;
            sunk = 0;
            hero_air = 0;
            hero_st = HS_STAND;
        }
        return;
    }
    hero_pic = PIC_HURT;
    if (floor_y) {
        prop = map_prop(hero_vx < 0 ? hero_x - 8 : hero_x + 8, floor_y) & BP_KIND;
        if (prop == BK_AIR || prop == BK_WATER || prop == BK_HURT) {
            hero_vx = 0;
        }
    }
    go();
    if (!free_t) {
        hero_st = hero_air ? HS_AIR : HS_STAND;
        hero_thrown = 0;
    } else if (hero_st != HS_DOWN) {
        hero_st = HS_HURT;
    }
}

void hero_step(void) {
    if (hero_safe) {
        --hero_safe;
    } else if (hero_hit) {
        take_hit(hero_hit);
    }
    if (hero_st >= HS_HURT) {
        hero_arm = PIC_NONE;
        helpless();
    } else {
        if ((pc_pad_new & PAD_SELECT) && tin) {
            seed = seed ? 0 : tin;
            sfx_play(SFX_MENU);
        }
        steer();
        if (early_t) {
            --early_t;
        }
        if (pc_pad_new & PAD_A) {
            early_t = HERO_EARLY_JUMP + 2;
        }
        if (early_t && (!hero_air || edge_t)) {
            jump();
        }
        if (hero_air && edge_t) {
            --edge_t;
        }
        go();
        if (hero_ride && hero_vy >= 0) {
            hero_air = 0;
        }
        shoot();
        look();
        hint();
    }
    if (hero_y >= HERO_FALLEN && hero_st < HS_DOWN && !sunk) {
        fall_in();
    } else if (flags & (PR_HURT | PR_WATER)) {
        if (flags & PR_WATER) {
            if (hero_st < HS_DOWN && !sunk) {
                fall_in();
            }
        } else {
            hero_hurt(!hero_face);
        }
    }
}

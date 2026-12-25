/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef GAME_H
#define GAME_H

#include "pcart.h"
#include "chr.h"
#include "core.h"
#include "scene.h"
#include "sound.h"
#include "gfx_spr.h"
#include "tune.h"

#define STAGES      18
#define DISH_STAGES 6

enum { ST_TITLE, ST_MARK, ST_CARD, ST_PLAY, ST_PAUSE, ST_RESULT, ST_LOST, ST_END };
extern unsigned char state, stage, wave, waves;
extern unsigned char mends, lumps, chips, glaze, glaze_time;
extern unsigned int score;
enum { GZ_NONE, GZ_RED, GZ_BLACK, GZ_ICE, GZ_MOON };

#define SR_HEAT    0
#define SR_PIC     1
#define SR_SETS    2
#define SR_POT     3
#define SR_FACE    4
#define SR_GATE    5
#define SR_COUNT  11
#define SR_GROUND 12
#define SR_WAVES  96
#define SR_BYTES 176
enum { VR_NONE, VR_TOGETHER, VR_ROWS, VR_COLUMNS };
#define WV_KIND 0x07
#define WV_GATE 0x38
#define WV_LAST 0x40
#define WV_END  0x80
extern unsigned char stage_rec[SR_BYTES];
void __fastcall__ stage_load(unsigned char n);
extern const unsigned int stage_mark[STAGES];

#define CELL_AT(x, y) \
    ((unsigned char)((unsigned char)((unsigned char)((y) - 32) & 0xf0) | (unsigned char)((unsigned char)(x) >> 4)))
/* No other look may be put on a gate. */
#define IS_GATE(cell) (special[cell] == BLK_GATE)

void game_new(void);
/* Returns 0, with the picture off, when the stage's record has no enemies: that stage is not made yet. */
unsigned char stage_begin(void);
/* Only the first call of a stage counts, and stage_over is next from then on. 0 frames: until end_wait is set. */
void __fastcall__ stage_end(unsigned char next, unsigned char frames);
/* jars_then: the jars left when the stage was won or lost. */
extern unsigned char stage_over, end_wait, jars_then;
void play_frame(void);

/* The look that the field goes back to when ice-crack ends. */
void __fastcall__ look(unsigned char base);
void look_again(void);

/* The busiest calls take their arguments in the zero page: the C stack would cost a third of their time. */

/* A drawing that stays for a moment; set ef_x and ef_y first. */
#define effect(id) (ef_id = (id), effect_keep())
#define effect_at(at, id) (ef_cell = (at), ef_id = (id), effect_cell())
extern unsigned char ef_id, ef_cell;
#pragma zpsym("ef_id")
#pragma zpsym("ef_cell")
void effect_keep(void);
void effect_cell(void);

void pots_start(void);
void pot_update(void);
void pot_hurt(void);
void pot_lump(void);
extern unsigned char pot_used_a, pot_broke;

extern const unsigned char way_cell[4];
unsigned char __fastcall__ gate_way(unsigned char cell);

void foes_start(void);
void foes_think(void);
/* The kind and the gate of wave_entry; 0 when there is no room yet. */
unsigned char foe_enter(void);
extern unsigned char wave_entry, wave_gap;
/* foe_twice, set before the call and cleared by it, doubles the points. */
#define foe_hurt(mover, damage) (hurt_who = (mover), hurt_by = (damage), foe_hit())
extern unsigned char hurt_who, hurt_by;
#pragma zpsym("hurt_who")
#pragma zpsym("hurt_by")
void foe_hit(void);
/* As damage: beaten at once, without points. */
#define CRUSHED 0xff
extern unsigned char foe_twice;
void __fastcall__ foes_rewall(unsigned char cell);
void __fastcall__ foes_restless(unsigned char on);
extern unsigned char foes_big, foes_ants;

void jars_start(void);
void jars_update(void);
void __fastcall__ jar_wake(unsigned char jar);
void __fastcall__ jar_knock(unsigned char cell);
void __fastcall__ jar_drop(unsigned char mover);
void __fastcall__ jar_home(unsigned char jar);
void __fastcall__ jar_lift(unsigned char jar);
void __fastcall__ jar_set(unsigned char cell);
/* Sends one lost jar home from the pot; 0 when none is lost. */
unsigned char jar_return(void);
/* Moves a jar that stands or lies one cell on in the direction shove_way, or out of the field. */
void __fastcall__ jar_shove(unsigned char jar);
extern unsigned char shove_way;
/* The cell of each jar that stands or lies in the field, else NO_CELL. */
extern unsigned char jar_at[JARS];
/* Returns JARS for none; so does jar_on_lid. */
unsigned char __fastcall__ jar_in(unsigned char cell);
/* 1: a jar stands on this stand, or is on its way there. */
unsigned char __fastcall__ stand_taken(unsigned char cell);
unsigned char __fastcall__ floor_near(unsigned char cell);
extern unsigned char jar_on_lid, jars_left, stand_cell[4];

void waves_start(void);
void waves_update(void);
/* In a Cat stage: the next group of the list, or the first one again. */
void waves_go_on(void);
void vents_start(void);
void vents_update(void);
/* Up to three kinds of the wave that comes next; KINDS for none. */
extern unsigned char next_kinds[3];

void glazes_start(void);
void glazes_update(void);
void __fastcall__ glaze_bake(unsigned char cell);
void __fastcall__ glaze_lost(unsigned char cell);
void __fastcall__ glaze_take(unsigned char cell);
extern unsigned char glaze_seconds;

void cat_start(void);
void cat_update(void);
void cat_hit(void);
enum { FIGHT_NONE, FIGHT_PAW, FIGHT_TAIL, FIGHT_EYES };
extern unsigned char cat_fight, cat_left;
#pragma zpsym("cat_fight")
#pragma zpsym("cat_left")

void hud_start(void);
void hud_step(void);
enum { MSG_NONE, MSG_START, MSG_HINT_A, MSG_NEXT, MSG_PAUSE, MSG_TAKEN, MSG_RETURN, MSG_CLAY_FULL, MSG_LAST };
void __fastcall__ hud_message(unsigned char msg);
/* Changes the line with MSG_PAUSE, and at the next call back. */
void hud_pause(void);

void reports_apply(void);
void __fastcall__ score_add(unsigned int tens);

/* Leaves the stage to begin with in stage. */
void title_run(void);
void stage_card_run(void);
void result_run(void);
unsigned char lost_run(void);
void dish_card_run(void);
void ending_run(void);
extern unsigned char gold_rims;

enum {
    EV_WAVE = 0x10, EV_STAGE, EV_TAKEN, EV_GONE, EV_BACK, EV_BROKEN, EV_MENDED, EV_GLAZE, EV_CAT,
    EV_FIRST_BAKE, EV_FIRST_RETURN, EV_FIRST_WAKE
};
enum { CUE_BAKE = 0x10, CUE_SMASH, CUE_TAKEN, CUE_BROKEN, CUE_MENDED, CUE_SLAP };
enum { PFX_COBALT = 16, PFX_CELADON, PFX_ROAD, PFX_CAT, PFX_TAKEN, PFX_MENDED, PFX_READY };

void __fastcall__ tell(unsigned char event);
void __fastcall__ panel(unsigned char code);
void panel_scene(void);
void cues_send(void);

/* The weakest first: one cue goes out a frame, the strongest. */
enum {
    CQ_NONE, CQ_LIGHT, CQ_BAKE, CQ_SMASH, CQ_PICKUP, CQ_KO, CQ_HURT, CQ_TAKEN, CQ_BROKEN,
    CQ_MENDED, CQ_WIN, CQ_BOSS, CQ_SLAP, CQS
};
#define cue(rank) do { if (best_cue < (rank)) { best_cue = (rank); } } while (0)
extern unsigned char best_cue;
#pragma zpsym("best_cue")

enum { SW_IRON_POT, SW_STUCK_JARS, SW_ENDLESS_CLAY, SW_ALWAYS_RED, SW_OPEN_SHELF };

/* test/play.mjs reads these, and every m_, s_, j_, log_, goal_ and cover_ array, so none may move to $6000. */
extern unsigned char cat_state, cat_timer, cat_hits;
#pragma zpsym("cat_state")
#pragma zpsym("cat_timer")
#pragma zpsym("cat_hits")
enum { CS_AWAY, CS_LOOK, CS_MARK, CS_REACH, CS_HOLD, CS_JERK, CS_LEAVE };

#endif

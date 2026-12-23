/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SCENE_H
#define SCENE_H

#ifndef __CC65__
#define __fastcall__
#endif

enum { SCENE_NONE, SCENE_STAGE, SCENE_TITLE };

/* The scene block of the stage being played, laid out by GFX_SC_*. Fill it before scene_open(). */
extern unsigned char scn_block[];

/* scene.s reads this by position. above: how many bands, the HUD included, lie above the deck. A stage takes its
   cycle_count from the block. */
struct scene {
  const unsigned char *bands;
  const unsigned char * const *cycles;
  unsigned char band_count, cycle_count, above, kind;
};

/* Screen off only: starts a picture's bands, tile animation and palette cycles, with the camera in the middle. */
void __fastcall__ scene_open(const struct scene *s);
/* Screen off only: a plain screen with no bands. */
void scene_close(void);

/* Once a frame, after shake_tick() and before rnd_draw(). While scn_calm is CALM_MOTION a stage's camera, tile frames
   and palette cycles stand still; with CALM_ALL the shake and the backdrops wait too. */
void scene_tick(void);
enum { CALM_NONE, CALM_MOTION, CALM_ALL = 0x80 };
extern unsigned char scn_calm;

/* The backdrop from the HUD down to the deck turns into speed lines for this many frames, 254 at most.
   Does nothing while a skill's backdrop shows. */
void __fastcall__ scene_rush(unsigned char frames);

/* Walking on: moves every band by its own weight until the floor under a row of tiles has gone one pixel left, and
   leaves in scn_slide how far each band went. Returns 1 when the whole travel is over. */
unsigned char __fastcall__ scene_walk(unsigned char row);
extern unsigned char scn_row[32], scn_slide[];
/* Not 0 while a travel is under way. */
extern unsigned char scn_travel;
#pragma zpsym ("scn_travel")

/* A skill's backdrop with its own palettes, for scn_left frames; LOOK_STAGE puts the stage back at once. */
enum { LOOK_STAGE, LOOK_STEAM, LOOK_FEST };
void __fastcall__ scene_look(unsigned char look);
/* scn_dark: the backdrop colour to return to after a flash. */
extern unsigned char scn_left, scn_dark;
#pragma zpsym ("scn_left")
#pragma zpsym ("scn_dark")

#endif

/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SCENE_H
#define SCENE_H

#ifndef __CC65__
#define __fastcall__
#endif

enum { SCENE_NONE, SCENE_STAGE, SCENE_TITLE };

/* scene.s reads this by position. above: how many bands, the HUD included, lie above the deck. */
struct scene {
  const unsigned char *bands;
  const unsigned char * const *cycles;
  unsigned char band_count, cycle_count, above, kind;
};

/* Screen off only: starts a picture's bands, tile animation and palette cycles, with the camera in the middle. */
void __fastcall__ scene_open(const struct scene *s);
/* Screen off only: a plain screen with no bands. */
void scene_close(void);

/* Once a frame, after shake_tick() and before rnd_draw(). */
void scene_tick(void);

/* The backdrop from the HUD down to the deck turns into speed lines for this many frames, 254 at most.
   Does nothing while a skill's backdrop shows. */
void __fastcall__ scene_rush(unsigned char frames);

/* A skill's backdrop with its own palettes, for scn_left frames; LOOK_STAGE puts the stage back at once. */
enum { LOOK_STAGE, LOOK_STEAM, LOOK_FEST };
void __fastcall__ scene_look(unsigned char look);
/* scn_dark: the backdrop colour to return to after a flash. */
extern unsigned char scn_left, scn_dark;
#pragma zpsym ("scn_left")
#pragma zpsym ("scn_dark")

#endif

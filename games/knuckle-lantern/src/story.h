/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef STORY_H
#define STORY_H

#ifndef __CC65__
#define __fastcall__
#endif

/* Each of these fades out the picture that is on, shows its cards with its own pc_frame() loop, and returns with the
   picture faded out and off, no sprites and no bands. The answer is 1 when the player left with Start.
   Stages count from 0. The music that is playing goes on; start another before the call. */

/* The three intro pages and the first stage's card. */
unsigned char story_intro(void);
unsigned char __fastcall__ story_stage_card(unsigned char stage);
/* The words of the rival just beaten, then the card of next_stage, 1 to 3. */
unsigned char __fastcall__ story_between(unsigned char next_stage);
unsigned char story_ending(void);

#endif

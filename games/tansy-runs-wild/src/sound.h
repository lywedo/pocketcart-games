/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SOUND_H
#define SOUND_H

#ifndef __CC65__
#define __fastcall__
#endif

#define SONG_NONE     0
#define SONG_TITLE    1
#define SONG_TERRACES 2
#define SONG_WASHDAY  3
#define SONG_LAWN     4
#define SONG_BOSS     5
#define SONG_BARON    6
#define SONG_CLEAR    7
#define SONG_LOST     8
#define SONG_OVER     9
#define SONG_END      10

#define SFX_POP       0
#define SFX_TICK      1
#define SFX_SPROUT    2
#define SFX_SPRING    3
#define SFX_BLOOM     4
#define SFX_QUILT     5
#define SFX_WILT      6
#define SFX_JUMP      7
#define SFX_LAND      8
#define SFX_HIT       9
#define SFX_BREAK     10
#define SFX_CLANG     11
#define SFX_HURT      12
#define SFX_FALL      13
#define SFX_TIN       14
#define SFX_BERRY     15
#define SFX_TRY       16
#define SFX_GATE      17
#define SFX_WARN      18
#define SFX_SHOT      19
#define SFX_GUST      20
#define SFX_BOSS_HIT  21
#define SFX_BOSS_DOWN 22
#define SFX_MENU      23
#define SFX_PAUSE     24

void snd_init(void);
void snd_update(void);                              /* once a frame, right after pc_frame() */
void __fastcall__ music_play(unsigned char song);   /* SONG_NONE stops */
void __fastcall__ sfx_play(unsigned char id);
void __fastcall__ snd_pause(unsigned char on);      /* on: silence until off */

#endif

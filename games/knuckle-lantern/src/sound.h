/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SOUND_H
#define SOUND_H

#ifndef __CC65__
#define __fastcall__
#endif

enum { SONG_NONE, SONG_TITLE, SONG_FIGHT, SONG_BOSS, SONG_CLEAR, SONG_WIN, SONG_LOSE };
enum { SFX_WHOOSH, SFX_WHOOSH_BIG, SFX_HIT, SFX_HIT_HEAVY, SFX_LAUNCH, SFX_BOUNCE, SFX_LAND, SFX_KO,
       SFX_SLAM, SFX_CHARGE, SFX_CRATE, SFX_PICKUP, SFX_MENU, SFX_START, SFX_FIGHT, SFX_PAUSE,
       SFX_WHIRL, SFX_SWING, SFX_KNOCK, SFX_CLANG, SFX_BREAK, SFX_THROW,
       SFX_TICK, SFX_BURST, SFX_STEAM, SFX_FEST, SFX_BOOM, SFX_GO, SFX_COUNT };
void snd_init(void);
void snd_update(void);                           /* once per frame, right after pc_frame() */
void __fastcall__ music_play(unsigned char song); /* SONG_NONE stops; CLEAR, WIN and LOSE play once */
void __fastcall__ sfx_play(unsigned char id);
void __fastcall__ sfx_tick(unsigned char semis);  /* SFX_TICK, raised by that many semitones */
void __fastcall__ snd_pause(unsigned char on);    /* on: total silence until off */

#endif

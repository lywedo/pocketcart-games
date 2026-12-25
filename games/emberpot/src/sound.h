/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

#ifndef SOUND_H
#define SOUND_H

void snd_init(void);
void snd_update(void);
void __fastcall__ snd_pause(unsigned char on);
void __fastcall__ snd_tense(unsigned char on);

enum {
    SONG_NONE, SONG_TITLE, SONG_COBALT, SONG_CELADON, SONG_ROAD, SONG_CAT, SONG_CLEAR, SONG_LOST, SONG_DAWN, SONGS
};
void __fastcall__ music_play(unsigned char song);

/* In order of strength: a running effect gives its channel up only to an equal or a stronger one. */
enum {
    SFX_NONE,
    SFX_MOVE, SFX_OK, SFX_PAUSE,
    SFX_EMBER, SFX_SHELL, SFX_HIT,
    SFX_SCOOP, SFX_SET, SFX_PATCH,
    SFX_SEED, SFX_HOP, SFX_WIND, SFX_SNAP,
    SFX_STEAM, SFX_READY, SFX_GLAZE, SFX_WAKE,
    SFX_BEAT, SFX_BOUNCE,
    SFX_BAKE, SFX_CRACK, SFX_SMASH,
    SFX_LIFT, SFX_HOME, SFX_WAVE, SFX_MEND, SFX_CHIP,
    SFX_MARK, SFX_SLAP, SFX_MEOW,
    SFX_BURST, SFX_GONE, SFX_TAKEN,
    SFX_COUNT
};
void __fastcall__ sfx_play(unsigned char id);

#endif

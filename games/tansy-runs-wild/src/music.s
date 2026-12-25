; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "engine.inc"

.export snd_vol_data, snd_arp_data, snd_pit_data
.export snd_inst_vol, snd_inst_arp, snd_inst_pit, snd_inst_tone
.export snd_song_lo, snd_song_hi, snd_stream_lo, snd_stream_hi
.export snd_period, snd_kick_lo, snd_kick_hi
.export snd_sfx_use, snd_sfx_first

.repeat 6, oct
    .ident(.sprintf("C%d", oct + 2)) = oct * 12
    .ident(.sprintf("Cs%d", oct + 2)) = oct * 12 + 1
    .ident(.sprintf("D%d", oct + 2)) = oct * 12 + 2
    .ident(.sprintf("Ds%d", oct + 2)) = oct * 12 + 3
    .ident(.sprintf("E%d", oct + 2)) = oct * 12 + 4
    .ident(.sprintf("F%d", oct + 2)) = oct * 12 + 5
    .ident(.sprintf("Fs%d", oct + 2)) = oct * 12 + 6
    .ident(.sprintf("G%d", oct + 2)) = oct * 12 + 7
    .ident(.sprintf("Gs%d", oct + 2)) = oct * 12 + 8
    .ident(.sprintf("A%d", oct + 2)) = oct * 12 + 9
    .ident(.sprintf("As%d", oct + 2)) = oct * 12 + 10
    .ident(.sprintf("B%d", oct + 2)) = oct * 12 + 11
.endrepeat

REST = $60
TIE  = $61

D12 = $30
D25 = $70
D50 = $B0
TRI = $90
NOI = $30

STAY = $40
MARK = $80
BELL = 16                       ; added to a noise colour: the short, ringing kind

; Lengths are in ticks: six to a beat, so a long and a short step of the walk are 4 and 2. In effects a tick is a frame.
_len .set 0
.macro n p1, l1, p2, l2, p3, l3, p4, l4, p5, l5, p6, l6, p7, l7, p8, l8, p9, l9
    .if l1 <> _len
        .assert l1 >= 1 && l1 <= 64, error, "a length must be 1 to 64 ticks"
        .byte $7F + l1
        _len .set l1
    .endif
    .byte p1
    .ifnblank p2
        n p2, l2, p3, l3, p4, l4, p5, l5, p6, l6, p7, l7, p8, l8, p9, l9
    .endif
.endmacro

.macro PAT name
name:
    _len .set 0
.endmacro

.macro INS inst
    .assert inst < 64, error, "an instrument chosen by INS must be below 64"
    .byte $C0 + inst
.endmacro

.macro TRANS semis
    .byte $68, <(semis)
.endmacro

.macro CALL pattern, times
    .ifblank times
        .byte $64, 1, <(pattern), >(pattern)
    .else
        .byte $64, times, <(pattern), >(pattern)
    .endif
    _len .set 0
.endmacro

.macro AT semis, pattern, times
    TRANS semis
    CALL pattern, times
.endmacro

; The triangle's own: it sounds an octave below a pulse of the same period.
.macro LOW semis, pattern, times
    TRANS semis + 12
    CALL pattern, times
.endmacro

.macro RET
    .byte $65
    _len .set 0
.endmacro

.macro JUMP target
    .byte $63, <(target), >(target)
    _len .set 0
.endmacro

.macro END
    .byte $62
    _len .set 0
.endmacro

.macro KEY semis
    .byte $6C, <(semis)
.endmacro

.macro TEMPO bpm, ticks
    _frames .set 923118 / (bpm * ticks)
    .byte $69, >_frames, <_frames
.endmacro

.macro GATE_JUMP target
    .byte $6A, <(target), >(target)
    _len .set 0
.endmacro

.macro GATE_LOOK
    .byte $6B
.endmacro

.macro SEQ name, base
name = * - base
.endmacro

_ninst .set 0
.macro INST name, vseq, aseq, pseq, duty, cut
    .assert cut > 0 && cut < 16, error, "a cut is 1 to 15"
name = _ninst
    .ident(.sprintf("_iv%d", _ninst)) = vseq
    .ident(.sprintf("_ia%d", _ninst)) = aseq
    .ident(.sprintf("_ip%d", _ninst)) = pseq
    .ident(.sprintf("_it%d", _ninst)) = duty - cut
    _ninst .set _ninst + 1
.endmacro

_nsong .set 0
.macro SONG id, bpm, ticks, pulse1, pulse2, triangle, noise
    .assert id = _nsong, error, "songs stand in the order of sound.h"
    .ident(.sprintf("_song%d", id)) = *
    _frames .set 923118 / (bpm * ticks)
    .byte >_frames, <_frames
    .addr pulse1, pulse2, triangle, noise
    _nsong .set _nsong + 1
.endmacro

_nstream .set 0
_nsfx .set 0
.macro STREAM label
    .ident(.sprintf("_stream%d", _nstream)) = label
    _nstream .set _nstream + 1
.endmacro
.macro SFX id, strength, pulse, triangle, noise
    .assert id = _nsfx, error, "effects stand in the order of sound.h"
    .assert strength > 0 && strength < 32, error, "a strength is 1 to 31"
    .ident(.sprintf("_first%d", id)) = _nstream
    _use .set strength
    .ifnblank pulse
        STREAM pulse
        _use .set _use | $80
    .endif
    .ifnblank triangle
        STREAM triangle
        _use .set _use | $40
    .endif
    .ifnblank noise
        STREAM noise
        _use .set _use | $20
    .endif
    .ident(.sprintf("_use%d", id)) = _use
    _nsfx .set _nsfx + 1
.endmacro

.segment "FAR2"

; Pulse periods from C2 to B7, then the 32 noise colours as if they were notes.
snd_period:
    .word 1709, 1613, 1523, 1437, 1356, 1280, 1208, 1140, 1076, 1016, 959, 905
    .word 854, 806, 761, 718, 678, 640, 604, 570, 538, 507, 479, 452
    .word 427, 403, 380, 359, 338, 319, 301, 284, 268, 253, 239, 225
    .word 213, 201, 189, 179, 169, 159, 150, 142, 134, 126, 119, 112
    .word 106, 100, 94, 89, 84, 79, 75, 70, 66, 63, 59, 56
    .word 52, 49, 47, 44, 41, 39, 37, 35, 33, 31, 29, 27
.assert * - snd_period = 72 * 2, error, "sound.s expects the noise colours after six octaves"
.repeat 16, i
    .word i
.endrepeat
.repeat 16, i
    .word $80 + i
.endrepeat

; The skin drum: triangle periods, the last frame first, about 65, 85, 120, 175 and 217 Hz.
snd_kick_lo: .lobytes 860, 657, 465, 319, 257
snd_kick_hi: .hibytes 860, 657, 465, 319, 257

snd_vol_data:
SEQ v_silent, snd_vol_data
    .byte 0 + STAY
SEQ v_reed, snd_vol_data
    .byte 7, 11, 13, 13, 12, 12, 11, 11, 11, 10 + STAY
SEQ v_breath, snd_vol_data
    .byte 3, 5, 7, 8, 9, 10, 10, 11 + STAY
SEQ v_pluck, snd_vol_data
    .byte 15, 13, 11, 10, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0 + STAY
SEQ v_snap, snd_vol_data
    .byte 15, 12, 9, 6, 4, 2, 1, 0 + STAY
SEQ v_fade, snd_vol_data
    .byte 15, 15, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 8, 8
    .byte 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0 + STAY
SEQ v_string, snd_vol_data
    .byte 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 0 + STAY
SEQ v_clap, snd_vol_data
    .byte 15, 7, 13, 8, 5, 3, 1, 0 + STAY
SEQ v_on, snd_vol_data
    .byte 15 + STAY
.assert * - snd_vol_data < 256, error, "volume envelopes pass 256 bytes"

snd_arp_data:
    .byte 0
SEQ a_chiff, snd_arp_data
    .byte 12, 0, MARK, 0
SEQ a_maj, snd_arp_data
    .byte 0, 0, 4, 4, 7, MARK, 0
SEQ a_min, snd_arp_data
    .byte 0, 0, 3, 3, 7, MARK, 0
SEQ a_maj3, snd_arp_data
    .byte 0, 0, 3, 3, 8, MARK, 0
SEQ a_maj5, snd_arp_data
    .byte 0, 0, 5, 5, 9, MARK, 0
SEQ a_min5, snd_arp_data
    .byte 0, 0, 5, 5, 8, MARK, 0
SEQ a_up, snd_arp_data
    .byte 0, 2, 4, 5, 7, 8, 10, 12, MARK, 0
SEQ a_boing, snd_arp_data
    .byte 0, 3, 6, 9, 12, 14, 16, 17, 15, 17, 19, 17, 15, 17, 19, 21, MARK, 0
SEQ a_drop, snd_arp_data
    .byte 0, <-5, <-9, <-12, <-15, MARK, 0
SEQ a_sag, snd_arp_data
    .byte 0, 0, <-1, <-1, <-2, <-3, <-4, <-5, <-7, <-9, MARK, 0
SEQ a_fall, snd_arp_data
    .byte 0, <-1, <-1, <-2, <-3, <-3, <-4, <-5, <-6, <-7, <-7, <-8, <-9, <-10, <-11, <-12, <-13, <-14
    .byte <-15, <-16, <-17, <-18, <-19, <-20, <-21, <-22, <-23, <-24, MARK, 0
SEQ a_clang, snd_arp_data
a_clang_turn = * - snd_arp_data
    .byte 0, 6, 13, 9, MARK, a_clang_turn
SEQ n_seed, snd_arp_data
    .byte 1, 2, MARK, 0
SEQ n_clap, snd_arp_data
    .byte 6, 4, 5, 6, MARK, 0
SEQ n_knock, snd_arp_data
    .byte BELL + 6, BELL + 7, 9, MARK, 0
SEQ n_tick, snd_arp_data
    .byte BELL + 3, 3, 4, MARK, 0
SEQ n_thud, snd_arp_data
    .byte 9, 11, 12, 13, 14, MARK, 0
SEQ n_crash, snd_arp_data
    .byte 2, 4, 3, 5, 4, 6, 5, 7, 6, 8, MARK, 0
SEQ n_fork, snd_arp_data
    .byte BELL + 2, 1, BELL + 4, 2, 3, MARK, 0
SEQ n_puff, snd_arp_data
    .byte 7, 5, 4, 5, 6, 8, 10, MARK, 0
SEQ n_wind, snd_arp_data
n_wind_turn = * - snd_arp_data
    .byte 8, 8, 8, 7, 7, 7, 7, 8, 8, 8, 9, 9, 9, 9, MARK, n_wind_turn
.assert * - snd_arp_data < 256, error, "arpeggios pass 256 bytes"

snd_pit_data:
    .byte 0
SEQ p_vib, snd_pit_data
    .byte 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
p_vib_turn = * - snd_pit_data
    .byte 1, 1, 2, 1, 1, 0, <-1, <-1, <-2, <-1, <-1, 0, MARK, p_vib_turn
SEQ p_scoop, snd_pit_data
    .byte 9, 6, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, MARK, p_vib_turn
SEQ p_pluck, snd_pit_data
    .byte <-3, <-2, <-1, 0, MARK, 0
SEQ p_droop, snd_pit_data
    .byte 0, 0, 1, 2, 3, 5, 7, 9, 11, 14, 17, 20, 24, 28, 32, 37, 42, 48
p_droop_end = * - snd_pit_data
    .byte 54, MARK, p_droop_end
.assert * - snd_pit_data < 256, error, "pitch envelopes pass 256 bytes"

;    name       volume         arpeggio  pitch     tone  quieter by
INST I_REED,    v_reed,        a_chiff,  p_vib,    D50,  1
INST I_REED_SC, v_reed,        0,        p_scoop,  D50,  1
INST I_REED_Q,  v_breath,      0,        p_vib,    D50,  4
INST I_PIPE,    v_reed,        0,        p_vib,    D25,  2
INST I_WHISTLE, v_breath,      0,        p_scoop,  D50,  2
INST I_SAD,     v_reed,        0,        p_droop,  D50,  2
INST I_PLUCK,   v_pluck,       0,        p_pluck,  D25,  4
INST I_PLUCK_L, v_pluck,       0,        p_pluck,  D25,  1
INST I_PLUCK_S, v_pluck,       0,        p_pluck,  D12,  4
INST I_HARM,    v_reed,        0,        0,        D25,  6
INST I_MAJ,     v_pluck,       a_maj,    0,        D25,  5
INST I_MIN,     v_pluck,       a_min,    0,        D25,  5
INST I_MAJ3,    v_pluck,       a_maj3,   0,        D25,  5
INST I_MAJ5,    v_pluck,       a_maj5,   0,        D25,  5
INST I_MIN5,    v_pluck,       a_min5,   0,        D25,  5
INST I_BASS,    v_string,      0,        0,        TRI,  1
INST I_BASS_S,  v_string + 9,  0,        0,        TRI,  1
INST I_BASS_L,  v_on,          0,        0,        TRI,  1
INST I_THUD,    v_string + 9,  a_drop,   0,        TRI,  1
INST I_POP,     v_string + 16, a_drop,   0,        TRI,  1
INST I_BELL_T,  v_string + 6,  0,        0,        TRI,  1
INST I_HOP,     v_snap,        a_up,     0,        D50,  9
INST I_BOING,   v_fade + 6,    a_boing,  0,        D25,  2
INST I_SAG,     v_fade + 14,   a_sag,    0,        D50,  3
INST I_FALL,    v_fade,        a_fall,   0,        D50,  2
INST I_PING,    v_fade,        0,        0,        D50,  2
INST I_PING_S,  v_snap,        0,        0,        D50,  3
INST I_TINK,    v_snap,        0,        0,        D12,  1
INST I_TINK_L,  v_fade + 4,    0,        0,        D12,  1
INST I_CLANG,   v_fade + 8,    a_clang,  0,        D12,  2
INST I_OUCH,    v_snap,        a_sag,    0,        D25,  1
INST I_BUZZ,    v_on,          0,        0,        D12,  5
; A drum's pitch column is the frames of skin drum under it, so an effect must not play a drum that has any.
INST SK,        v_snap,        n_seed,   5,        NOI,  8
INST SH,        v_snap,        n_seed,   0,        NOI,  10
INST SA,        v_snap,        n_seed,   0,        NOI,  7
INST CL,        v_clap,        n_clap,   0,        NOI,  5
INST KN,        v_snap,        n_knock,  0,        NOI,  7
INST N_POP,     v_snap + 3,    n_clap,   0,        NOI,  2
INST N_TICK,    v_snap + 1,    n_tick,   0,        NOI,  5
INST N_THUD,    v_snap,        n_thud,   0,        NOI,  7
INST N_BANG,    v_fade + 8,    n_thud,   0,        NOI,  1
INST N_HIT,     v_snap,        n_clap,   0,        NOI,  2
INST N_FORK,    v_snap,        n_fork,   0,        NOI,  3
INST N_CRASH,   v_fade + 4,    n_crash,  0,        NOI,  2
INST N_PUFF,    v_snap,        n_puff,   0,        NOI,  5
INST N_WIND_1,  v_on,          n_wind,   0,        NOI,  12
INST N_WIND_2,  v_on,          n_wind,   0,        NOI,  10
INST N_WIND_3,  v_on,          n_wind,   0,        NOI,  8

snd_inst_vol:
.repeat _ninst, i
    .byte .ident(.sprintf("_iv%d", i))
.endrepeat
snd_inst_arp:
.repeat _ninst, i
    .byte .ident(.sprintf("_ia%d", i))
.endrepeat
snd_inst_pit:
.repeat _ninst, i
    .byte .ident(.sprintf("_ip%d", i))
.endrepeat
snd_inst_tone:
.repeat _ninst, i
    .byte .ident(.sprintf("_it%d", i))
.endrepeat

; ---------------------------------------------------------------- The main tune, in C, and what goes under it

PAT tune_a
    n E5,6, D5,4, C5,6, G4,2, C5,6
    n F5,6, E5,4, D5,6, A4,2, D5,6
    n G5,6, F5,4, G5,6, E5,2, C5,6
    n D5,10, C5,2, D5,6, REST,6
    n E5,6, D5,4, C5,6, G4,2, C5,6
    n F5,6, E5,4, D5,6, A4,2, D5,6
    n A5,4, G5,2, F5,4, E5,2, D5,6, B4,6
    RET

PAT tune_b
    n A5,10, C6,2, A5,6, F5,6
    n E5,10, G5,2, C5,12
    n F5,10, E5,2, D5,6, F5,6
    n D5,10, B4,2, G4,12
    n A4,4, C5,2, F5,6, C5,4, F5,2, A5,6
    n G5,10, F5,2, G5,6, E5,6
    n D5,4, Fs5,2, A5,6, Fs5,4, G5,2, A5,6
    n G5,6, F5,4, D5,2, B4,6, D5,6
    RET

PAT strum
    n REST,6, C4,4, C4,2, REST,6, C4,4, C4,2
    RET

PAT strum_fg
    n REST,6, C4,4, C4,2, REST,6, D4,4, D4,2
    RET

PAT roll_maj
    n C4,4, E4,2, G4,4, E4,2, C4,4, E4,2, G4,4, E4,2
    RET

PAT roll_min
    n C4,4, Ds4,2, G4,4, Ds4,2, C4,4, Ds4,2, G4,4, Ds4,2
    RET

PAT roll_fg
    n A3,4, C4,2, F4,4, C4,2, B3,4, D4,2, G4,4, D4,2
    RET

PAT strums_a
    INS I_MAJ
    AT 0, strum
    INS I_MIN
    AT 2, strum
    INS I_MAJ
    AT 0, strum
    INS I_MAJ5
    AT 2, strum
    INS I_MAJ
    AT 0, strum
    INS I_MIN
    AT 2, strum
    INS I_MAJ5
    AT 0, strum_fg
    INS I_MAJ
    CALL strum
    RET

PAT rolls_a
    INS I_PLUCK
    AT 0, roll_maj
    AT 2, roll_min
    AT 0, roll_maj
    AT -5, roll_maj
    AT 0, roll_maj
    AT 2, roll_min
    AT 0, roll_fg
    CALL roll_maj
    RET

PAT harm_a
    n C5,6, B4,4, G4,6, E4,2, G4,6
    n D5,6, C5,4, A4,6, F4,2, A4,6
    n E5,6, D5,4, E5,6, C5,2, G4,6
    n B4,10, A4,2, B4,6, REST,6
    n C5,6, B4,4, G4,6, E4,2, G4,6
    n D5,6, C5,4, A4,6, F4,2, A4,6
    n F5,4, E5,2, D5,4, C5,2, B4,6, G4,6
    n E4,12, REST,12
    RET

PAT strums_b
    INS I_MAJ5
    AT 0, strum
    INS I_MAJ
    CALL strum
    INS I_MIN
    AT 2, strum
    INS I_MAJ5
    CALL strum
    AT 0, strum
    INS I_MAJ
    CALL strum
    AT 2, strum
    INS I_MAJ5
    CALL strum
    RET

PAT rolls_b
    INS I_PLUCK
    AT 5, roll_maj
    AT 0, roll_maj
    AT 2, roll_min
    AT -5, roll_maj
    AT 5, roll_maj
    AT 0, roll_maj
    AT 2, roll_maj
    AT -5, roll_maj
    RET

PAT step
    n C3,12, G2,6, C3,4, G2,2
    RET

PAT step_up
    n C3,12, G2,6, A2,4, B2,2
    RET

PAT lows_a
    LOW 0, step
    LOW 2, step
    LOW 0, step
    LOW -5, step
    LOW 0, step
    LOW 2, step
    TRANS 12
    n F2,12, G2,12
    CALL step_up
    RET

PAT lows_b
    LOW 5, step
    LOW 0, step
    LOW 2, step
    LOW -5, step
    LOW 5, step
    LOW 0, step
    LOW 2, step
    LOW -5, step
    RET

PAT walk
    n SK,4, SH,2, SA,4, SH,2, SK,4, SH,2, CL,4, SH,2
    RET

PAT walk_end
    n SK,4, SH,2, SA,4, SH,2, SK,6, CL,4, CL,2
    RET

PAT amble
    n SK,6, SA,4, SH,2, SH,6, SA,4, SH,2
    RET

; ---------------------------------------------------------------- TITLE: B flat, 104, 8 calm bars and the tune

title_p1:
    KEY -2
PAT title_p1_loop
    INS I_REED_Q
    n E5,18, D5,6, C5,12, G4,12
    n A4,12, C5,6, D5,6, E5,24
    n F5,18, E5,6, D5,12, A4,12
    n B4,12, D5,12, G5,12, F5,12
    INS I_REED
    CALL tune_a
    n C5,18, G5,4, Gs5,2
    CALL tune_b
    CALL tune_a
    n C5,12, REST,12
    JUMP title_p1_loop

PAT harp
    n C4,2, E4,2, G4,2, C5,2, G4,2, E4,2
    RET

PAT harp_min
    n C4,2, Ds4,2, G4,2, C5,2, G4,2, Ds4,2
    RET

PAT harp_low
    n C4,2, F4,2, A4,2, C5,2, A4,2, F4,2
    RET


title_p2:
    KEY -2
PAT title_p2_loop
    INS I_PLUCK_S
    AT 0, harp, 4
    CALL harp_low, 2
    CALL harp, 2
    AT 2, harp_min, 4
    AT -5, harp, 4
    CALL rolls_a
    CALL strums_b
    CALL rolls_a
    JUMP title_p2_loop

title_tri:
    KEY -2
PAT title_tri_loop
    INS I_BASS_L
    TRANS 12
    n C3,22, REST,2, A2,22, REST,2, F2,22, REST,2, C3,22, REST,2
    n D3,22, REST,2, D3,22, REST,2, G2,22, REST,2, G2,12, G2,10, REST,2
    INS I_BASS
    CALL lows_a
    CALL lows_b
    CALL lows_a
    JUMP title_tri_loop

PAT shutter
    n REST,42, KN,4, KN,2
    RET

PAT light_step
    n REST,6, SH,4, SH,2
    RET

PAT stroll
    CALL amble, 7
    CALL walk_end
    RET

title_noi:
    CALL shutter, 2
    CALL light_step, 8
    CALL stroll, 3
    JUMP title_noi

; ---------------------------------------------------------------- TERRACES: C major, 138, 2 bars and a loop of 32

terr_p1:
    n REST,48
PAT terr_p1_loop
    INS I_REED
    CALL tune_a
    n C5,18, G5,4, Gs5,2
    CALL tune_b
    INS I_REED_Q
    n REST,36, G5,12
    n A5,18, G5,6, G5,24
    n A5,12, F5,12, C6,18, B5,6
    n A5,24, B5,12, G5,4, F5,2, D5,6
    INS I_REED
    CALL tune_a
    n C5,12, REST,6, G4,4, B4,2
    JUMP terr_p1_loop

terr_p2:
    INS I_MAJ
    CALL strum, 2
PAT terr_p2_loop
    CALL strums_a
    CALL rolls_b
    TRANS 0
    INS I_PLUCK_L
    n A4,4, B4,2, C5,6, E5,4, D5,2, C5,6
    n B4,4, C5,2, B4,6, G4,4, A4,2, B4,6
    n A4,4, G4,2, F4,6, A4,4, C5,2, F5,6
    n E5,4, D5,2, C5,6, G4,12
    n F5,4, E5,2, D5,6, A4,4, D5,2, F5,6
    n E5,4, D5,2, C5,6, A4,4, C5,2, E5,6
    n D5,4, C5,2, A4,6, Fs4,4, A4,2, D5,6
    n D5,4, B4,2, G4,6, B4,4, D5,2, F5,6
    INS I_HARM
    CALL harm_a
    JUMP terr_p2_loop

terr_tri:
    INS I_BASS
    LOW 0, step
    CALL step_up
PAT terr_tri_loop
    CALL lows_a
    CALL lows_b
    LOW -3, step
    LOW 4, step
    LOW 5, step
    LOW 0, step
    LOW 2, step
    LOW -3, step
    LOW 2, step
    LOW -5, step
    CALL lows_a
    JUMP terr_tri_loop

terr_noi:
    CALL walk
    CALL walk_end
PAT terr_noi_loop
    CALL walk, 3
    CALL walk_end
    JUMP terr_noi_loop

; ---------------------------------------------------------------- BOSS: D minor, 152, a loop of 24 bars

boss_p1:
    INS I_PIPE
    n D5,4, A4,2, D5,6, F5,4, E5,2, D5,6
    n A4,4, Gs4,2, A4,6, REST,6, A4,4, A4,2
    n As4,4, A4,2, As4,6, D5,4, C5,2, As4,6
    n A4,4, Gs4,2, A4,6, Cs5,6, E5,6
    n D5,4, A4,2, D5,6, F5,4, E5,2, F5,6
    n F5,4, D5,2, As4,6, F5,4, G5,2, F5,6
    n E5,4, D5,2, Cs5,6, A4,4, Cs5,2, E5,6
    n D5,6, REST,18
    INS I_REED_SC
    n D5,18, Ds5,6, D5,6, As4,6, G4,12
    n A4,18, As4,6, A4,6, F4,6, D4,12
    INS I_PIPE
    n G4,4, A4,2, As4,6, D5,4, C5,2, As4,6
    n F5,4, E5,2, D5,6, A4,6, D5,6
    n Gs4,4, B4,2, E5,6, D5,4, B4,2, Gs4,6
    n A4,4, Cs5,2, E5,6, G5,4, E5,2, Cs5,6
    n D4,4, D4,2, REST,6, A4,4, D5,2, F5,6
    n D5,4, A4,2, REST,18
    n G4,4, G4,2, REST,6, As4,4, D5,2, G5,6
    n D5,4, As4,2, REST,18
    n A4,4, A4,2, REST,6, Cs5,4, E5,2, A5,6
    n G5,4, E5,2, REST,18
    n As5,6, A5,6, G5,6, E5,6
    n Cs5,6, E5,6, A4,12
    JUMP boss_p1

boss_p2:
    INS I_MIN5
    AT -3, strum, 2
    AT 2, strum
    INS I_MAJ3
    AT 1, strum
    INS I_MIN5
    AT -3, strum
    INS I_MAJ3
    AT 2, strum
    AT 1, strum
    INS I_MIN5
    AT -3, strum
    INS I_PLUCK
    AT -5, roll_min, 2
    AT -10, roll_min, 2
    AT -5, roll_min
    AT -10, roll_min
    AT -8, roll_maj
    AT -3, roll_maj
    TRANS 0
    INS I_PLUCK_L
    n A3,4, A3,2, REST,18, F4,4, F4,2, REST,18
    n D4,4, D4,2, REST,18, G4,4, G4,2, REST,18
    n E4,4, E4,2, REST,18, Cs5,4, Cs5,2, REST,18
    n G5,6, F5,6, E5,6, Cs5,6
    n A4,6, Cs5,6, E4,12
    JUMP boss_p2

PAT stomp
    n C3,6, G2,6, C3,6, Ds3,4, D3,2
    RET

PAT knock
    n C3,4, C3,2, REST,18
    RET

boss_tri:
    INS I_BASS
    LOW 2, stomp, 2
    LOW -5, stomp
    LOW -3, step
    LOW 2, stomp
    LOW -2, step
    LOW -3, step
    LOW 2, stomp
    LOW -5, stomp, 2
    LOW 2, stomp, 2
    LOW -5, stomp
    LOW 2, stomp
    LOW 4, step
    LOW -3, step
    LOW 2, knock, 2
    LOW -5, knock, 2
    LOW -3, knock, 2
    TRANS 12
    n G2,6, A2,6, As2,6, Cs3,6
    n A2,12, E2,6, A2,6
    JUMP boss_tri

PAT boss_beat
    n SK,4, SH,2, CL,4, SH,2, SK,4, SK,2, CL,4, SH,2
    RET

PAT boss_fill
    n SK,6, CL,4, CL,2, SK,6, CL,2, CL,2, CL,2
    RET

PAT boss_drive
    CALL boss_beat, 7
    CALL boss_fill
    RET

PAT boss_creep
    n SK,4, SK,2, REST,6, SH,4, SH,2, SA,6
    RET

boss_noi:
    CALL boss_drive, 2
    CALL boss_creep, 6
    n SK,6, SK,6, SK,6, SK,6
    CALL boss_fill
    JUMP boss_noi

; ---------------------------------------------------------------- WASHDAY: G major, 144, a loop of 24 bars

wash_p1:
    INS I_WHISTLE
    n A5,30, B5,6, G5,12
    n E5,36, D5,6, E5,6
    n D5,30, E5,6, G5,12
    n A4,42, REST,6
    n A5,30, B5,6, D6,12
    n C6,30, B5,6, G5,12
    n A5,18, G5,6, E5,12, Fs5,12
    n G5,36, REST,12
    INS I_PIPE
    n REST,12, E5,4, G5,2, E5,6
    n REST,12, E5,4, G5,2, A5,6
    n REST,12, D5,4, G5,2, D5,6
    n REST,12, D5,4, G5,2, B5,6
    INS I_WHISTLE
    n Cs5,18, E5,6, G5,18, E5,6
    n Fs5,18, A5,6, D6,12, REST,12
    JUMP wash_p1

PAT open_fifth
    n C4,4, G4,2, C5,18
    RET

wash_p2:
    INS I_PLUCK
    AT 2, open_fifth
    AT -5, open_fifth
    AT 0, open_fifth, 2
    AT -5, open_fifth, 2
    AT 2, open_fifth, 3
    AT -5, open_fifth
    AT -3, open_fifth
    AT 4, open_fifth
    AT -3, open_fifth
    TRANS 0
    n C4,4, G4,8, D4,4, A4,8
    AT -5, open_fifth, 2
    AT 0, open_fifth, 2
    AT -5, open_fifth, 2
    AT -3, open_fifth, 2
    AT 2, open_fifth, 2
    JUMP wash_p2

PAT drift
    n C3,18, G2,6
    RET

wash_tri:
    INS I_BASS
    LOW 2, drift
    LOW -5, drift
    LOW 0, drift, 2
    LOW -5, drift, 2
    LOW 2, drift, 3
    LOW -5, drift
    LOW -3, drift
    LOW 4, drift
    LOW -3, drift
    TRANS 12
    n C3,12, D3,12
    LOW -5, drift, 2
    LOW 0, drift, 2
    LOW -5, drift, 2
    LOW -3, drift, 2
    LOW 2, drift, 2
    JUMP wash_tri

wash_noi:
    n SK,2, SH,2, SH,2, SA,2, SH,2, SH,2
    n SH,2, SH,2, SA,2, SA,2, SH,2, SH,2
    JUMP wash_noi

; ---------------------------------------------------------------- LAWN: C major, 116, a march; past the gate the main tune
; The noise voice looks for the gate half a phrase ahead, so that all four voices jump at the end of the phrase.

lawn_p1:
    GATE_JUMP lawn_tune_p1
    INS I_PIPE
    n G5,6, C5,6, E5,3, D5,3, C5,6
    n A5,6, F5,6, E5,6, REST,6
    GATE_JUMP lawn_tune_p1
    n F5,6, B4,6, D5,3, C5,3, B4,6
    n G5,6, E5,6, C5,6, REST,6
    GATE_JUMP lawn_tune_p1
    n G5,6, C5,6, E5,3, D5,3, C5,6
    n C6,6, B5,6, A5,6, REST,6
    GATE_JUMP lawn_tune_p1
    n Fs5,6, D5,6, A5,3, G5,3, Fs5,6
    n G5,6, G4,6, G4,6, REST,6
    GATE_JUMP lawn_tune_p1
    n D5,6, F5,6, G5,3, F5,3, D5,6
    n E5,6, G5,6, C6,6, REST,6
    GATE_JUMP lawn_tune_p1
    n D5,6, F5,6, G5,3, F5,3, D5,6
    n E5,6, E5,6, E5,6, REST,6
    GATE_JUMP lawn_tune_p1
    n A5,6, C6,3, A5,3, F5,6, A5,6
    n G5,6, C6,3, G5,3, E5,6, REST,6
    GATE_JUMP lawn_tune_p1
    n F5,6, A5,3, F5,3, D5,6, B4,6
    n C5,6, C5,6, C5,6, REST,6
    JUMP lawn_p1
PAT lawn_tune_p1
    INS I_REED
    CALL tune_a
    n C5,18, G5,4, Gs5,2
    CALL tune_b
    CALL tune_a
    n C5,12, REST,6, G4,4, B4,2
    JUMP lawn_tune_p1

PAT pah
    n REST,6, C4,6
    RET

lawn_p2:
    GATE_JUMP lawn_tune_p2
    INS I_MAJ
    AT 0, pah, 2
    INS I_MAJ5
    AT 0, pah
    INS I_MAJ
    CALL pah
    GATE_JUMP lawn_tune_p2
    INS I_MAJ5
    AT 2, pah, 2
    INS I_MAJ
    AT 0, pah, 2
    GATE_JUMP lawn_tune_p2
    CALL pah, 2
    INS I_MIN5
    AT 4, pah, 2
    GATE_JUMP lawn_tune_p2
    INS I_MAJ
    AT 2, pah, 2
    INS I_MAJ5
    CALL pah, 2
    GATE_JUMP lawn_tune_p2
    CALL pah, 2
    INS I_MAJ
    AT 0, pah, 2
    GATE_JUMP lawn_tune_p2
    INS I_MAJ5
    AT 2, pah, 2
    INS I_MAJ
    AT 0, pah, 2
    GATE_JUMP lawn_tune_p2
    INS I_MAJ5
    AT 0, pah, 2
    INS I_MAJ
    CALL pah, 2
    GATE_JUMP lawn_tune_p2
    INS I_MIN
    AT 2, pah
    INS I_MAJ5
    CALL pah
    INS I_MAJ
    AT 0, pah, 2
    JUMP lawn_p2
PAT lawn_tune_p2
    CALL strums_a
    CALL rolls_b
    TRANS 0
    INS I_HARM
    CALL harm_a
    JUMP lawn_tune_p2

PAT oom
    n C3,6, REST,6, G2,6, REST,6
    RET

lawn_tri:
    GATE_JUMP lawn_tune_tri
    INS I_BASS_S
    LOW 0, oom
    n F2,6, REST,6, C3,6, REST,6
    GATE_JUMP lawn_tune_tri
    LOW -5, oom
    LOW 0, oom
    GATE_JUMP lawn_tune_tri
    CALL oom
    LOW -3, oom
    GATE_JUMP lawn_tune_tri
    LOW 2, oom
    LOW -5, oom
    GATE_JUMP lawn_tune_tri
    CALL oom
    LOW 0, oom
    GATE_JUMP lawn_tune_tri
    LOW -5, oom
    LOW 0, oom
    GATE_JUMP lawn_tune_tri
    LOW 5, oom
    LOW 0, oom
    GATE_JUMP lawn_tune_tri
    n D3,6, REST,6, G2,6, REST,6
    n C3,6, G2,6, C3,6, REST,6
    JUMP lawn_tri
PAT lawn_tune_tri
    INS I_BASS
    CALL lows_a
    CALL lows_b
    CALL lows_a
    JUMP lawn_tune_tri

PAT file_past
    n SK,6, SA,3, SA,3, SK,6, SA,6
    RET

lawn_noi:
    GATE_JUMP lawn_tune_noi
    CALL file_past
    GATE_LOOK
    CALL file_past
    GATE_JUMP lawn_tune_noi
    CALL file_past
    GATE_LOOK
    n SK,6, SA,6, SA,6, REST,6
    JUMP lawn_noi
PAT lawn_tune_noi
    CALL walk, 3
    CALL walk_end
    JUMP lawn_tune_noi

; ---------------------------------------------------------------- BARON: the march in C minor, 160, falling over its feet

PAT haste
    n G5,3, C5,3, Ds5,2, D5,2, C5,2, Gs5,3, F5,3, Ds5,3, REST,3
    n F5,3, B4,3, D5,2, C5,2, B4,2, G5,3, Ds5,3, C5,3, REST,3
    n G5,3, C5,3, Ds5,2, D5,2, C5,2, C6,3, B5,3, Gs5,3, REST,3
    n Fs5,3, D5,3, A5,2, G5,2, Fs5,2, G5,3, G4,3
    RET

PAT stuck
    n G5,3, C5,3, Ds5,2, D5,2, C5,2
    RET

baron_p1:
    KEY 0
    INS I_PIPE
    CALL haste
    n G4,3, REST,3
    KEY 2
    CALL haste
    KEY 3
    CALL stuck, 3
    n C6,2, B5,2, As5,2, A5,2, Gs5,2, G5,2
    KEY -6
    CALL haste
    n G4,3, REST,3
    KEY 0
    INS I_REED_SC
    n C5,12, Ds5,12
    n D5,12, B4,12
    n C5,6, B4,6, As4,6, A4,6
    n Gs4,12, G4,12
    JUMP baron_p1

PAT pahs
    n REST,3, C4,3, REST,3, C4,3
    RET

PAT haste_p2
    INS I_MIN
    AT 0, pahs
    INS I_MIN5
    n REST,3, C4,3
    INS I_MIN
    n REST,3, C4,3
    INS I_MAJ5
    AT 2, pahs
    INS I_MIN
    AT 0, pahs, 2
    INS I_MIN5
    CALL pahs
    INS I_MAJ
    AT 2, pahs
    INS I_MAJ5
    n REST,3, C4,3
    RET

baron_p2:
    KEY 0
    CALL haste_p2
    n REST,3, C4,3
    KEY 2
    CALL haste_p2
    KEY 3
    INS I_MIN
    CALL pahs, 4
    KEY -6
    CALL haste_p2
    n REST,3, C4,3
    KEY 0
    INS I_MIN
    CALL pahs, 2
    INS I_MAJ5
    AT 2, pahs, 2
    TRANS 0
    INS I_PLUCK_L
    n G4,6, G4,6, Fs4,6, F4,6
    INS I_MAJ3
    CALL pahs
    INS I_MAJ5
    AT 2, pahs
    JUMP baron_p2

PAT ooms
    n C3,3, REST,3, G2,3, REST,3
    RET

PAT haste_tri
    LOW 0, ooms, 2
    LOW -5, ooms
    LOW 0, ooms, 2
    LOW 5, ooms
    LOW 2, ooms
    TRANS 7
    n C3,3, REST,3
    RET

baron_tri:
    INS I_BASS_S
    KEY 0
    CALL haste_tri
    n G2,3, REST,3
    KEY 2
    CALL haste_tri
    KEY 3
    LOW 0, ooms, 4
    KEY 6
    CALL haste_tri
    n G2,3, REST,3
    KEY 0
    LOW 0, ooms, 2
    LOW -5, ooms, 2
    TRANS 12
    INS I_BASS
    n Ds3,6, D3,6, Cs3,6, C3,6
    n Gs2,12, G2,12
    JUMP baron_tri

PAT quick
    n SK,3, SH,3, CL,3, SH,3
    RET

baron_noi:
    CALL quick, 8
    CALL quick, 7
    n SK,3, CL,3
    CALL quick, 3
    n CL,2, CL,2, CL,2, CL,2, CL,2, CL,2
    CALL quick, 12
    n CL,6, CL,6, CL,6, CL,6
    n SK,6, SK,6, CL,3, CL,3, CL,3, CL,3
    JUMP baron_noi

; ---------------------------------------------------------------- END: C major, 8 bars at 96, then 25 at 132

end_p1:
    INS I_REED_Q
    CALL tune_a
    n C5,18, G4,4, B4,2
    INS I_REED
    CALL tune_a
    n C5,18, G5,4, Gs5,2
    CALL tune_b
    CALL tune_a
    n C5,12, E5,4, G5,2, A5,4, B5,2
    n C6,6, G5,6, C6,24
    END

end_p2:
    INS I_PLUCK_S
    AT 0, harp, 2
    AT 2, harp_min, 2
    AT 0, harp, 2
    AT -5, harp, 2
    AT 0, harp, 2
    AT 2, harp_min, 2
    AT 0, harp_low
    AT 2, harp_low
    AT 0, harp, 2
    INS I_HARM
    CALL harm_a
    CALL rolls_b
    CALL strums_a
    TRANS 0
    INS I_HARM
    n E5,6, E5,6, E5,24
    END

end_tri:
    TRANS 12
    INS I_BASS_L
    n C3,22, REST,2, D3,22, REST,2, C3,22, REST,2, G2,22, REST,2
    n C3,22, REST,2, D3,22, REST,2, F2,12, G2,10, REST,2, C3,22, REST,2
    INS I_BASS
    CALL lows_a
    CALL lows_b
    CALL lows_a
    n C3,6, G2,6, C3,24
    END

; A tempo is taken when it is read, a note ahead: the rest before it is short.
end_noi:
    n REST,64, REST,64, REST,62, REST,2
    TEMPO 132, 6
    CALL walk, 7
    CALL walk_end
    CALL walk, 7
    CALL walk_end
    CALL walk, 7
    CALL walk_end
    n SK,6, SK,6, CL,24
    END

; ---------------------------------------------------------------- Short endings

clear_p1:
    INS I_REED
    n E5,6, D5,4, C5,6, G4,2, C5,6
    n A5,4, G5,2, A5,4, B5,2, C6,24
    END

clear_p2:
    INS I_HARM
    n C5,6, B4,4, G4,6, E4,2, G4,6
    n F5,4, E5,2, F5,4, G5,2, E5,24
    END

clear_tri:
    INS I_BASS
    LOW 0, step
    n F2,6, G2,6, C3,6, G2,6, C3,12
    END

clear_noi:
    CALL walk
    n SK,6, SK,6, CL,4, CL,2, CL,12
    END

lost_p1:
    INS I_PIPE
    n G5,2, E5,2, C5,2, A4,2, Fs4,2
    INS I_SAD
    n F4,9
    END

lost_p2:
    INS I_HARM
    n E5,2, C5,2, A4,2, Fs4,2, Ds4,2, D4,9
    END

lost_tri:
    TRANS 12
    INS I_BASS_S
    n REST,10, G2,9
    END

lost_noi:
    n KN,2, KN,2, KN,2, KN,2, KN,2, SK,9
    END

over_p1:
    INS I_REED_Q
    n E5,6, D5,4, C5,6, G4,2, A4,6
    n A4,12, B4,6, D5,6, C5,24
    END

over_p2:
    INS I_PLUCK_S
    n A3,12, E4,6, C4,6
    n F3,6, C4,6, G3,6, D4,6
    n C4,4, E4,4, G4,4, C5,12
    END

over_tri:
    TRANS 12
    INS I_BASS_L
    n A2,24, F2,12, G2,12, C3,20
    END

; ---------------------------------------------------------------- Effects

PAT fx_pop_t
    INS I_POP
    n G4,4
    END
PAT fx_pop_n
    n N_POP,2
    END

PAT fx_tick_n
    n N_TICK,4
    END

PAT fx_sprout_p
    INS I_PLUCK_L
    n G4,4, C5,4, E5,9
    END

PAT fx_spring_p
    INS I_BOING
    n C4,18
    END
PAT fx_spring_t
    INS I_THUD
    n C4,7
    END

PAT fx_bloom_p
    INS I_PING
    n C5,3, G5,14
    END

PAT fx_quilt_p
    INS I_TINK_L
    n C5,4, E5,4, G5,4, C6,4, E6,4, G6,6
    INS I_PING
    n C6,6, E6,6, G6,26
    END
PAT fx_quilt_t
    INS I_BELL_T
    n C4,12, G4,14, E4,12, C5,20
    END
PAT fx_quilt_n
    n SA,4, SH,4, SA,4, SH,4, SA,4, SH,6, SA,6, SH,6, SA,8
    END

PAT fx_wilt_p
    INS I_SAG
    n E4,16
    END

PAT fx_jump_p
    INS I_HOP
    n D4,8
    END

PAT fx_land_n
    n N_THUD,5
    END

PAT fx_hit_p
    INS I_TINK
    n E6,2, A5,4
    END
PAT fx_hit_n
    n N_HIT,6
    END

PAT fx_break_p
    INS I_TINK
    n E6,3, B5,2, G6,3, D6,4, As5,3, F6,5, C6,7
    END
PAT fx_break_n
    n N_CRASH,6, N_FORK,5, N_FORK,4, N_FORK,6, N_TICK,6
    END

PAT fx_clang_p
    INS I_CLANG
    n Ds5,10
    END
PAT fx_clang_n
    n N_FORK,6
    END

PAT fx_hurt_p
    INS I_OUCH
    n G5,5
    INS I_SAG
    n D5,14
    END
PAT fx_hurt_t
    INS I_THUD
    n A3,8
    END
PAT fx_hurt_n
    n N_HIT,8
    END

PAT fx_fall_p
    INS I_FALL
    n C6,32
    END
PAT fx_fall_n
    n REST,30, N_THUD,8
    END

PAT fx_tin_p
    INS I_TINK
    n G5,3
    INS I_TINK_L
    n D6,14
    END
PAT fx_tin_n
    n SA,3, SA,3, SA,3, SA,6
    END

PAT fx_berry_p
    INS I_PING
    n E5,5, G5,5, C6,18
    END
PAT fx_berry_t
    INS I_BELL_T
    n C4,5, E4,5, G4,16
    END

PAT fx_try_p
    INS I_PING
    n C5,5, E5,5, G5,5, E5,5, G5,5, C6,26
    END
PAT fx_try_t
    INS I_BELL_T
    n C4,15, G3,10, C4,16
    END

PAT fx_gate_p
    INS I_PLUCK_L
    n G4,6, C5,6, D5,6, G5,22
    END
PAT fx_gate_t
    INS I_BASS_S
    n G2,12, C3,12
    END
PAT fx_gate_n
    n CL,6, CL,8
    END

PAT fx_warn_p
    INS I_BUZZ
    n A4,4, REST,2, A4,7
    END

PAT fx_shot_p
    INS I_SAG
    n G4,8
    END
PAT fx_shot_n
    n N_PUFF,8
    END

PAT fx_gust_n
    n N_WIND_1,16, N_WIND_2,20, N_WIND_3,40, N_WIND_2,30, N_WIND_3,24, N_WIND_2,16, N_WIND_1,14
    END

PAT fx_boss_hit_p
    INS I_CLANG
    n G4,9
    END
PAT fx_boss_hit_t
    INS I_THUD
    n E4,9
    END
PAT fx_boss_hit_n
    n N_BANG,10
    END

PAT fx_boss_down_p
    INS I_CLANG
    n G4,12, E4,10, C4,14
    INS I_FALL
    n G5,30
    END
PAT fx_boss_down_t
    INS I_THUD
    n E4,12, C4,10, A3,14, REST,11, F3,12
    END
PAT fx_boss_down_n
    n N_BANG,12, N_CRASH,10, N_BANG,14, N_FORK,5, N_FORK,6, N_BANG,20, N_FORK,4, N_FORK,4
    n N_TICK,8
    END

PAT fx_menu_p
    INS I_TINK
    n C6,5
    END

PAT fx_pause_p
    INS I_TINK
    n G5,4, C5,8
    END

; ---------------------------------------------------------------- Lists

SONG SONG_NONE,     1,   255, 0, 0, 0, 0
SONG SONG_TITLE,    104, 6,   title_p1, title_p2, title_tri, title_noi
SONG SONG_TERRACES, 138, 6,   terr_p1, terr_p2, terr_tri, terr_noi
SONG SONG_WASHDAY,  144, 6,   wash_p1, wash_p2, wash_tri, wash_noi
SONG SONG_LAWN,     116, 6,   lawn_p1, lawn_p2, lawn_tri, lawn_noi
SONG SONG_BOSS,     152, 6,   boss_p1, boss_p2, boss_tri, boss_noi
SONG SONG_BARON,    160, 6,   baron_p1, baron_p2, baron_tri, baron_noi
SONG SONG_CLEAR,    138, 6,   clear_p1, clear_p2, clear_tri, clear_noi
SONG SONG_LOST,     138, 6,   lost_p1, lost_p2, lost_tri, lost_noi
SONG SONG_OVER,     104, 6,   over_p1, over_p2, over_tri, 0
SONG SONG_END,      96,  6,   end_p1, end_p2, end_tri, end_noi

; A running effect gives a channel up only to an equal or a stronger one.
;   effect         strength  pulse           triangle        noise
SFX SFX_POP,       2,        ,               fx_pop_t,       fx_pop_n
SFX SFX_TICK,      2,        ,               ,               fx_tick_n
SFX SFX_SPROUT,    5,        fx_sprout_p
SFX SFX_SPRING,    6,        fx_spring_p,    fx_spring_t
SFX SFX_BLOOM,     7,        fx_bloom_p
SFX SFX_QUILT,     13,       fx_quilt_p,     fx_quilt_t,     fx_quilt_n
SFX SFX_WILT,      1,        fx_wilt_p
SFX SFX_JUMP,      1,        fx_jump_p
SFX SFX_LAND,      1,        ,               ,               fx_land_n
SFX SFX_HIT,       5,        fx_hit_p,       ,               fx_hit_n
SFX SFX_BREAK,     8,        fx_break_p,     ,               fx_break_n
SFX SFX_CLANG,     6,        fx_clang_p,     ,               fx_clang_n
SFX SFX_HURT,      16,       fx_hurt_p,      fx_hurt_t,      fx_hurt_n
SFX SFX_FALL,      16,       fx_fall_p,      ,               fx_fall_n
SFX SFX_TIN,       9,        fx_tin_p,       ,               fx_tin_n
SFX SFX_BERRY,     10,       fx_berry_p,     fx_berry_t
SFX SFX_TRY,       15,       fx_try_p,       fx_try_t
SFX SFX_GATE,      14,       fx_gate_p,      fx_gate_t,      fx_gate_n
SFX SFX_WARN,      4,        fx_warn_p
SFX SFX_SHOT,      3,        fx_shot_p,      ,               fx_shot_n
SFX SFX_GUST,      3,        ,               ,               fx_gust_n
SFX SFX_BOSS_HIT,  11,       fx_boss_hit_p,  fx_boss_hit_t,  fx_boss_hit_n
SFX SFX_BOSS_DOWN, 20,       fx_boss_down_p, fx_boss_down_t, fx_boss_down_n
SFX SFX_MENU,      3,        fx_menu_p
SFX SFX_PAUSE,     17,       fx_pause_p

snd_song_lo:
.repeat _nsong, i
    .lobytes .ident(.sprintf("_song%d", i))
.endrepeat
snd_song_hi:
.repeat _nsong, i
    .hibytes .ident(.sprintf("_song%d", i))
.endrepeat
snd_stream_lo:
.repeat _nstream, i
    .lobytes .ident(.sprintf("_stream%d", i))
.endrepeat
snd_stream_hi:
.repeat _nstream, i
    .hibytes .ident(.sprintf("_stream%d", i))
.endrepeat

.segment "RODATA"

snd_sfx_use:
.repeat _nsfx, i
    .byte .ident(.sprintf("_use%d", i))
.endrepeat
snd_sfx_first:
.repeat _nsfx, i
    .byte .ident(.sprintf("_first%d", i))
.endrepeat

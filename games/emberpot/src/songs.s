; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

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

D12 = $30
D25 = $70
D50 = $B0
TRI = $90
NOI = $30

STAY = $40
MARK = $80
BELL = 16                       ; added to a noise colour: the short, ringing kind

; Lengths are in ticks, four to a beat unless a song says otherwise. In effects a tick is a frame.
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

.macro TEMPO bpm, ticks
    _frames .set 923118 / (bpm * ticks)
    .byte $69, >_frames, <_frames
.endmacro

.macro KEY semis
    .byte $6A, <(semis)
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
.macro SONG bpm, ticks, pulse1, pulse2, triangle, noise
    .ident(.sprintf("_song%d", _nsong)) = *
    _frames .set 923118 / (bpm * ticks)
    .assert _frames >= 768, error, "a tick must last three frames"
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
.macro SFX pulse, triangle, noise
    .ident(.sprintf("_first%d", _nsfx)) = _nstream
    _use .set 0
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
    .ident(.sprintf("_use%d", _nsfx)) = _use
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

; The hollow of a wood block: triangle periods, the last frame first, about 330, 415 and 555 Hz.
snd_kick_lo: .lobytes 168, 134, 100
snd_kick_hi: .hibytes 168, 134, 100

snd_vol_data:
    .byte 0 + STAY              ; a rest and an idle voice stand at place 0
SEQ v_box, snd_vol_data
    .byte 15, 13, 12, 11, 10, 10, 9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6
    .byte 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3
    .byte 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0 + STAY
SEQ v_glint, snd_vol_data
    .byte 15, 12, 10, 9, 9, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 4
    .byte 3, 3, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0 + STAY
SEQ v_silk, snd_vol_data
    .byte 12, 15, 13, 11, 10, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0 + STAY
SEQ v_tok, snd_vol_data
    .byte 15, 9, 4, 1, 0 + STAY
SEQ v_glass, snd_vol_data
    .byte 5, 8, 10, 11, 11, 10, 10, 10, 9, 9, 9, 8, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0 + STAY
SEQ v_crash, snd_vol_data
    .byte 15, 12, 14, 10, 12, 9, 11, 8, 9, 7, 8, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0 + STAY
SEQ v_breeze, snd_vol_data
    .byte 2, 4, 6, 7, 8, 9, 9, 10, 10, 10, 9, 9, 8, 8, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0 + STAY
.assert * - snd_vol_data < 256, error, "volume envelopes pass 256 bytes"

snd_arp_data:
    .byte 0
SEQ a_tine, snd_arp_data
    .byte 24, 0, MARK, 0
SEQ a_nail, snd_arp_data
    .byte 12, 0, MARK, 0
SEQ a_scoop, snd_arp_data
    .byte 0, 1, 3, 6, 10, 14, 17, 19, MARK, 0
SEQ a_pat, snd_arp_data
    .byte 0, <-6, <-10, <-13, <-15, MARK, 0
SEQ a_ping, snd_arp_data
    .byte 0, 0, 5, 5, 12, MARK, 0
SEQ a_open, snd_arp_data
a_open_turn = * - snd_arp_data
    .byte 0, 0, 7, 7, 14, 14, MARK, a_open_turn
SEQ a_chirp, snd_arp_data
a_chirp_turn = * - snd_arp_data
    .byte 0, 0, 3, MARK, a_chirp_turn
SEQ a_leap, snd_arp_data
    .byte 0, 5, 9, 12, 14, 15, 14, 12, 9, 5, MARK, 0
SEQ a_sag, snd_arp_data
    .byte 0, 0, <-1, <-2, <-3, <-5, <-7, <-9, <-12, MARK, 0
SEQ a_crunch, snd_arp_data
a_crunch_turn = * - snd_arp_data
    .byte 0, 6, 1, 11, MARK, a_crunch_turn
SEQ a_lift, snd_arp_data
    .byte 0, 0, 1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10, 11, 12, MARK, 0
SEQ a_mew, snd_arp_data
    .byte 0, 2, 3, 5, 6, 7, 8, 8, 9, 9, 9, 9, 8, 8, 7, 7, 6, 5, 5, 4, 3, 2, 1, 0, <-1, <-2, <-3, <-5, MARK, 0
SEQ n_puff, snd_arp_data
    .byte 5, 6, 8, MARK, 0
SEQ n_puff_2, snd_arp_data
    .byte 6, 7, 9, MARK, 0
SEQ n_wood_hi, snd_arp_data
    .byte BELL + 2, BELL + 3, MARK, 0
SEQ n_wood_lo, snd_arp_data
    .byte BELL + 3, BELL + 4, MARK, 0
SEQ n_dry, snd_arp_data
    .byte 1, MARK, 0
SEQ n_wet, snd_arp_data
    .byte 8, 10, 12, 13, MARK, 0
SEQ n_boom, snd_arp_data
    .byte 7, 10, 12, 13, 14, MARK, 0
SEQ n_shards, snd_arp_data
    .byte 1, 3, 2, 4, 1, 3, 2, 5, 3, 4, 2, 5, 4, 6, MARK, 0
SEQ n_rub, snd_arp_data
n_rub_turn = * - snd_arp_data
    .byte 9, 8, 7, 7, 8, 9, 10, MARK, n_rub_turn
SEQ n_hiss, snd_arp_data
n_hiss_turn = * - snd_arp_data
    .byte 3, 2, 2, 3, 4, 3, MARK, n_hiss_turn
.assert * - snd_arp_data < 256, error, "arpeggios pass 256 bytes"

snd_pit_data:
    .byte 0
SEQ p_silk, snd_pit_data
    .byte <-5, <-3, <-2, <-1, 0, MARK, 0
SEQ p_sour, snd_pit_data
    .byte 0, 1, 2, 3, 5, 7, 9, 12, 15
p_sour_end = * - snd_pit_data
    .byte 18, MARK, p_sour_end
.assert * - snd_pit_data < 256, error, "pitch envelopes pass 256 bytes"

;    name       volume        arpeggio   pitch   tone  quieter by
INST I_BOX,     v_box,        a_tine,    0,      D12,  1
INST I_BOX_Q,   v_box,        a_nail,    0,      D12,  5
INST I_SILK,    v_silk,       0,         p_silk, D25,  2
INST I_SILK_Q,  v_silk,       0,         0,      D25,  6
INST I_TIP,     v_tok,        a_nail,    0,      D25,  5
INST I_SOUR,    v_glint,      0,         p_sour, D25,  2
INST I_GUT,     v_silk,       0,         0,      TRI,  1
INST I_GUT_L,   v_box,        0,         0,      TRI,  1
INST I_GUT_S,   v_silk + 13,  0,         0,      TRI,  1
INST I_TOCK,    v_tok,        a_pat,     0,      TRI,  1
INST I_PAT,     v_silk + 14,  a_pat,     0,      TRI,  1
INST I_BLUP,    v_silk + 14,  a_scoop,   0,      TRI,  1
INST I_HUM,     v_glass,      0,         0,      TRI,  1
INST I_DIP,     v_silk + 6,   a_sag,     0,      TRI,  1
INST I_SCOOP,   v_silk + 5,   a_scoop,   0,      D50,  3
INST I_CLICK,   v_tok,        0,         0,      D12,  2
INST I_GLINT,   v_glint,      0,         0,      D12,  1
INST I_PING,    v_glint,      a_ping,    0,      D12,  1
INST I_GLASS,   v_glass,      a_open,    0,      D12,  1
INST I_CHIRP,   v_glass + 3,  a_chirp,   0,      D12,  4
INST I_LEAP,    v_silk + 1,   a_leap,    0,      D50,  5
INST I_OUCH,    v_tok,        a_sag,     0,      D25,  2
INST I_FAIL,    v_silk + 1,   a_sag,     0,      D25,  2
INST I_CRUNCH,  v_silk + 1,   a_crunch,  0,      D25,  1
INST I_LIFT,    v_glass + 2,  a_lift,    0,      D25,  3
INST I_MEW,     v_glass + 2,  a_mew,     0,      D25,  1
INST I_BELL,    v_silk + 1,   0,         0,      D50,  1
; A drum's pitch column is the frames of hollow wood under it, so an effect must not play a drum that has any.
INST LO,        v_tok,        n_wood_lo, 3,      NOI,  6
INST HI,        v_tok,        n_wood_hi, 0,      NOI,  7
INST TK,        v_tok,        n_dry,     0,      NOI,  11
INST N_PUFF_1,  v_tok,        n_puff,    0,      NOI,  8
INST N_PUFF_2,  v_tok,        n_puff_2,  0,      NOI,  8
INST N_CRACK,   v_tok,        n_dry,     0,      NOI,  1
INST N_CLACK,   v_tok,        n_wood_hi, 0,      NOI,  1
INST N_TOCK,    v_tok,        n_wood_lo, 0,      NOI,  2
INST N_WET,     v_tok,        n_wet,     0,      NOI,  4
INST N_SNAP,    v_tok,        n_puff,    0,      NOI,  2
INST N_RUB,     v_breeze + 3, n_rub,     0,      NOI,  2
INST N_HISS,    v_breeze,     n_hiss,    0,      NOI,  3
INST N_SHARDS,  v_crash,      n_shards,  0,      NOI,  1
INST N_BOOM,    v_crash,      n_boom,    0,      NOI,  1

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

; ---------------------------------------------------------------- TITLE, Night Bench: F major, 80, three-four, 16 bars

PAT bench_p1
    n C6,6, A5,2, F5,4
    n G5,6, A5,2, G5,4
    n D6,6, A5,2, F5,4
    n F5,6, G5,2, As5,4
    n A5,6, C6,2, F6,4
    n D6,6, As5,2, G5,4
    n E5,4, G5,4, As5,4
    n A5,4, G5,8
    RET

title_p1:
    INS I_BOX
    CALL bench_p1
    n F5,6, A5,2, D6,4
    n C6,8, E5,4
    n D6,6, C6,2, As5,4
    n A5,12
    n As5,6, A5,2, G5,4
    n As5,4, G5,4, E5,4
    n F5,12
    n REST,4, C6,2, A5,2, F5,4
    JUMP title_p1

PAT rock_maj
    n C4,2, G4,2, E5,2, G4,2, C5,2, G4,2
    RET

PAT rock_min
    n C4,2, G4,2, Ds5,2, G4,2, C5,2, G4,2
    RET

PAT bench_p2
    AT -7, rock_maj
    AT -12, rock_maj
    AT -10, rock_min
    AT -14, rock_maj
    AT -7, rock_maj
    AT -5, rock_min
    AT -12, rock_maj, 2
    RET

title_p2:
    INS I_BOX_Q
    CALL bench_p2
    AT -10, rock_min
    AT -15, rock_min
    AT -14, rock_maj
    AT -7, rock_maj
    AT -5, rock_min
    AT -12, rock_maj
    AT -7, rock_maj, 2
    JUMP title_p2

PAT bench_tri
    n F2,12, E2,12, D2,12, As2,12
    n A2,12, G2,12, C3,12, C3,8, E2,4
    RET

title_tri:
    TRANS 12
    INS I_GUT_L
    CALL bench_tri
    n D2,12, A2,12, As2,12, F2,12
    n G2,12, C3,12, F2,12, F2,12
    JUMP title_tri

PAT clock
    n REST,4, TK,4, TK,4
    RET

title_noi:
    CALL clock, 16
    JUMP title_noi

; ---------------------------------------------------------------- COBALT: A minor, 126, a loop of 24 bars in steps of 3 + 3 + 2

PAT cobalt_1
    n E5,6, A5,6, E5,4
    n D5,6, E5,6, C5,4
    n D5,6, G5,6, D5,4
    n C5,6, D5,6, B4,4
    RET

cobalt_p1:
    INS I_SILK
    CALL cobalt_1
    n C5,6, F5,6, A5,4
    n G5,6, C5,6, E5,4
    n D5,6, F5,6, A5,4
    n G5,4, E5,8, B4,2, D5,2
    CALL cobalt_1
    n A5,6, G5,6, F5,4
    n G5,6, E5,6, B4,4
    n D5,4, F5,4, E5,4, B4,4
    n A4,12, REST,4
    INS I_BOX
    n A5,12, C6,4
    n B5,12, G5,4
    n G5,12, B5,4
    n A5,8, E5,8
    n F5,4, G5,4, A5,8
    n G5,4, A5,4, B5,8
    n E5,4, Gs5,4, B5,8
    n D6,6, B5,6, Gs5,4
    JUMP cobalt_p1

PAT pick_min
    n C4,2, G4,2, C5,2, C4,2, G4,2, C5,2, Ds4,2, G4,2
    RET

PAT pick_maj
    n C4,2, G4,2, C5,2, C4,2, G4,2, C5,2, E4,2, G4,2
    RET

PAT pick_dm_em
    n D3,2, A3,2, D4,2, F4,2, E3,2, B3,2, E4,2, G4,2
    RET

cobalt_p2:
    INS I_SILK_Q
    AT -3, pick_min, 2
    AT -5, pick_maj, 2
    AT -7, pick_maj
    AT 0, pick_maj
    AT -10, pick_min
    AT -8, pick_min
    AT -3, pick_min, 2
    AT -5, pick_maj, 2
    AT -7, pick_maj
    AT -8, pick_min
    AT 0, pick_dm_em
    AT -3, pick_min
    AT -7, pick_maj
    AT -5, pick_maj
    AT -8, pick_min
    AT -3, pick_min
    AT -7, pick_maj
    AT -5, pick_maj
    AT -8, pick_maj, 2
    JUMP cobalt_p2

PAT skip
    n C3,6, C3,6, G2,4
    RET

PAT skip_up
    n C3,6, G2,6, C3,4
    RET

cobalt_tri:
    INS I_GUT
    LOW -3, skip, 2
    LOW -5, skip, 2
    LOW 5, skip
    LOW 0, skip
    LOW 2, skip
    LOW 4, skip_up
    LOW -3, skip, 2
    LOW -5, skip, 2
    LOW 5, skip
    LOW 4, skip
    TRANS 12
    n D3,8, E3,8
    LOW -3, skip_up
    LOW -7, skip
    LOW -5, skip
    LOW 4, skip
    LOW -3, skip
    LOW -7, skip
    LOW -5, skip
    LOW 4, skip_up, 2
    JUMP cobalt_tri

PAT blocks
    n LO,4, TK,2, HI,4, TK,2, HI,4
    RET

cobalt_noi:
    CALL blocks, 3
    n LO,4, TK,2, HI,4, HI,2, HI,2, HI,2
    JUMP cobalt_noi

; ---------------------------------------------------------------- CELADON: G major, 108, six ticks a beat, a loop of 24 bars

celadon_p1:
    INS I_BOX
    n B5,12, G5,4, A5,2, D6,6
    n Fs5,12, D5,4, E5,2, B5,6
    n E5,12, G5,4, A5,2, C6,6
    n B5,4, G5,2, E5,6, D5,12
    n E5,6, G5,6, B5,12
    n A5,6, C6,4, B5,2, A5,12
    n Fs5,6, A5,4, D6,2, A5,6, Fs5,6
    n D5,12, REST,6, D5,4, Fs5,2
    n B5,12, G5,4, A5,2, D6,6
    n Fs5,12, D5,4, E5,2, B5,6
    n C6,4, B5,2, A5,6, G5,12
    n E5,12, B5,6, G5,6
    n C6,6, A5,6, E5,6, A5,6
    n Fs5,6, G5,4, A5,2, D6,12
    n B5,6, A5,4, G5,2, D5,6, E5,6
    n G5,18, REST,6
    INS I_SILK
    n E5,6, B5,6, G5,6, Fs5,4, E5,2
    n G5,12, E5,12
    n C5,6, G5,6, E5,6, D5,4, C5,2
    n D5,18, B4,4, D5,2
    n E5,6, A5,6, C6,6, B5,4, A5,2
    n B5,18, G5,6
    n E5,4, G5,2, C6,6, G5,12
    n A5,6, Fs5,6, D5,12
    JUMP celadon_p1

PAT ripple_maj
    n C3,2, G3,2, C4,2, D4,2, E4,2, G4,2
    n C5,2, G4,2, E4,2, D4,2, C4,2, G3,2
    RET

PAT ripple_min
    n C3,2, G3,2, C4,2, Ds4,2, G4,2, As4,2
    n C5,2, As4,2, G4,2, Ds4,2, C4,2, G3,2
    RET

celadon_p2:
    INS I_SILK_Q
    AT -5, ripple_maj
    AT -1, ripple_min
    AT 0, ripple_maj
    AT -5, ripple_maj
    AT 4, ripple_min
    AT -3, ripple_min
    AT 2, ripple_maj, 2
    AT -5, ripple_maj
    AT -1, ripple_min
    AT 0, ripple_maj
    AT 4, ripple_min
    AT -3, ripple_min
    AT 2, ripple_maj
    AT -5, ripple_maj, 2
    AT 4, ripple_min, 2
    AT 0, ripple_maj
    AT -5, ripple_maj
    AT -3, ripple_min
    AT 4, ripple_min
    AT 0, ripple_maj
    AT 2, ripple_maj
    JUMP celadon_p2

PAT wade
    n C3,10, C3,2, G2,12
    RET

celadon_tri:
    INS I_GUT_L
    LOW -5, wade
    LOW -1, wade
    LOW 0, wade
    LOW -5, wade
    LOW 4, wade
    LOW -3, wade
    LOW 2, wade, 2
    LOW -5, wade
    LOW -1, wade
    LOW 0, wade
    LOW 4, wade
    LOW -3, wade
    LOW 2, wade
    LOW -5, wade, 2
    LOW 4, wade, 2
    LOW 0, wade
    LOW -5, wade
    LOW -3, wade
    LOW 4, wade
    LOW 0, wade
    LOW 2, wade
    JUMP celadon_tri

celadon_noi:
    n LO,6, TK,4, TK,2, HI,6, TK,4, HI,2
    JUMP celadon_noi

; ---------------------------------------------------------------- ROAD: B minor, 138, a trot, a loop of 24 bars

PAT road_1
    n B4,4, Fs5,2, Fs5,2, Fs5,4, E5,4
    n D5,4, E5,2, Cs5,2, B4,8
    RET

road_p1:
    INS I_SILK
    CALL road_1
    n Cs5,4, E5,2, E5,2, E5,4, D5,4
    n Cs5,4, D5,2, Cs5,2, A4,8
    n B4,4, D5,2, D5,2, G5,4, B5,4
    n A5,6, Fs5,2, D5,8
    n G5,4, E5,2, G5,2, B5,4, G5,4
    n Fs5,4, E5,2, D5,2, Cs5,4, As4,4
    CALL road_1
    n Cs5,4, E5,2, E5,2, A5,4, G5,4
    n E5,4, Fs5,2, E5,2, Cs5,8
    n D5,4, G5,2, G5,2, B5,4, A5,4
    n Fs5,4, As5,2, As5,2, Cs6,8
    n D6,6, Cs6,2, B5,4, Fs5,4
    n B5,12, REST,4
    INS I_BOX
    n D6,12, A5,4
    n Fs5,8, A5,4, B5,4
    n Cs6,12, A5,4
    n E5,8, A5,4, G5,4
    n B5,8, D6,8
    n B5,4, A5,4, G5,8
    n As5,6, Fs5,2, Cs5,4, Fs5,4
    n Fs5,4, G5,2, Fs5,2, Cs5,4, As4,4
    JUMP road_p1

PAT trot_min
    n C4,4, G4,2, G4,2, Ds4,4, G4,2, G4,2
    RET

PAT trot_maj
    n C4,4, G4,2, G4,2, E4,4, G4,2, G4,2
    RET

road_p2:
    INS I_SILK_Q
    AT -1, trot_min, 2
    AT -3, trot_maj, 2
    AT -5, trot_maj
    AT 2, trot_maj
    AT -8, trot_min
    AT -6, trot_maj
    AT -1, trot_min, 2
    AT -3, trot_maj, 2
    AT -5, trot_maj
    AT -6, trot_maj
    AT -1, trot_min, 2
    AT 2, trot_maj, 2
    AT -3, trot_maj, 2
    AT -5, trot_maj, 2
    AT -6, trot_maj, 2
    JUMP road_p2

PAT load
    n C3,6, C3,2, G2,4, C3,4
    RET

road_tri:
    INS I_GUT
    LOW -1, load, 2
    LOW -3, load, 2
    LOW -5, load
    LOW 2, load
    LOW 4, load
    LOW -6, load
    LOW -1, load, 2
    LOW -3, load, 2
    LOW -5, load
    LOW -6, load
    LOW -1, load, 2
    LOW 2, load, 2
    LOW -3, load, 2
    LOW -5, load, 2
    LOW -6, load, 2
    JUMP road_tri

road_noi:
    n LO,4, HI,2, HI,2, TK,4, HI,2, HI,2
    JUMP road_noi

; ---------------------------------------------------------------- CAT, Someone Is on the Table: D minor, 112, 16 bars that stop dead

cat_p1:
    INS I_TIP
    n REST,16
    n REST,10, A5,2, Gs5,2, A5,2
    n REST,16
    n REST,16
    INS I_SILK
    n D5,6, As4,2, D5,4, F5,4
    n D5,6, C5,2, D5,8
    n As4,4, A4,4, G4,4, Fs4,4
    n F4,4, REST,12
    n F4,6, F4,2, A4,4, G4,4
    n F4,6, E4,2, G4,4, E4,4
    n F4,6, A4,2, D5,4, E5,4
    n F5,4, E5,4, REST,8
    n D5,6, F5,2, As5,4, A5,4
    n G5,6, E5,2, Cs5,4, G4,4
    INS I_TIP
    n F5,4, F5,4, Fs5,4, G5,4
    n Cs6,16
    JUMP cat_p1

PAT toes
    n REST,4, C4,2, REST,6, C4,2, REST,2
    RET

cat_p2:
    INS I_TIP
    AT 5, toes, 3
    TRANS 0
    n D4,4, Cs4,4, REST,8
    AT 7, toes
    AT 5, toes
    n REST,16, REST,16
    AT 9, toes
    AT 7, toes
    AT 9, toes
    TRANS 0
    n B3,4, Cs4,4, REST,8
    AT 5, toes
    AT 4, toes
    TRANS 0
    n A4,4, A4,4, A4,4, As4,4
    n G4,16
    JUMP cat_p2

cat_tri:
    TRANS 12
    INS I_GUT_S
    n D3,6, D3,2, F3,4, E3,4
    n D3,6, A2,2, C3,4, Cs3,4
    n D3,6, D3,2, F3,4, G3,4
    n Gs3,4, A3,4, REST,8
    n G3,6, G3,2, As3,4, A3,4
    n G3,6, D3,2, F3,4, Fs3,4
    n G3,4, F3,4, E3,4, Ds3,4
    n D3,4, REST,12
    n D3,6, D3,2, F3,4, E3,4
    n D3,6, A2,2, C3,4, Cs3,4
    n D3,6, D3,2, F3,4, G3,4
    n Gs3,4, A3,4, REST,8
    n As2,6, As2,2, D3,4, F3,4
    n A2,6, A2,2, Cs3,4, E3,4
    n D3,4, D3,4, Ds3,4, E3,4
    n A2,16
    JUMP cat_tri

PAT tiptoe
    n REST,4, HI,6, TK,2, HI,4
    RET

cat_noi:
    CALL tiptoe, 3
    n HI,4, HI,4, REST,8
    CALL tiptoe, 2
    n HI,4, HI,4, HI,4, HI,4
    n HI,4, REST,12
    CALL tiptoe, 3
    n HI,4, HI,4, REST,8
    CALL tiptoe, 2
    n HI,2, HI,2, HI,2, HI,2, HI,2, HI,2, HI,2, HI,2
    n LO,16
    JUMP cat_noi

; ---------------------------------------------------------------- DAWN: F major, 92, three-four, 24 bars, once; the title tune in its middle

dawn_p1:
    INS I_BOX
    n F5,12
    n A5,8, C6,4
    n D6,12
    n C6,8, G5,4
    INS I_SILK
    CALL bench_p1
    n D6,6, F6,2, D6,4
    n E6,8, C6,4
    n C6,6, D6,2, C6,4
    n A5,8, D6,4
    n D6,6, C6,2, As5,4
    n G5,6, As5,2, G5,4
    n A5,6, G5,2, F5,4
    n C6,12
    INS I_BOX
    n D6,6, C6,2, As5,4
    n A5,6, G5,2, F5,4
    n G5,8, E5,4
    n F5,12
    END

dawn_p2:
    INS I_BOX_Q
    n REST,24
    AT -10, rock_min
    AT -12, rock_maj
    CALL bench_p2
    AT -14, rock_maj
    AT -12, rock_maj
    AT -15, rock_min
    AT -10, rock_min
    AT -5, rock_min
    AT -12, rock_maj
    AT -7, rock_maj, 2
    AT -14, rock_maj
    AT -7, rock_maj
    AT -12, rock_maj
    TRANS 0
    n F3,2, C4,2, F4,2, A4,6
    END

dawn_tri:
    TRANS 12
    INS I_GUT_L
    n REST,24, D3,12, E2,12
    CALL bench_tri
    n As2,12, C3,12, A2,12, D3,12
    n G2,12, C3,12, F2,12, F2,8, A2,4
    TEMPO 84, 4
    n As2,12, A2,10, REST,2
    TEMPO 72, 4
    n C3,12, F2,12
    END

dawn_noi:
    n REST,48
    CALL clock, 16
    END

; ---------------------------------------------------------------- Short endings

clear_p1:
    INS I_BOX
    n C6,2, A5,2, F5,2, A5,2, D6,4, B5,2, D6,2, E6,12
    END

clear_p2:
    INS I_SILK_Q
    n F4,2, A4,2, C5,4, G4,2, B4,2, D5,4, C4,2, G4,2, C5,8
    END

clear_tri:
    TRANS 12
    INS I_GUT
    n F2,8, G2,8, C3,12
    END

clear_noi:
    n LO,4, HI,2, HI,2, LO,4, HI,2, HI,2, LO,12
    END

lost_p1:
    INS I_SILK
    n E5,4, C5,2, A4,2
    INS I_SOUR
    n B4,4, G4,8
    END

lost_p2:
    INS I_SILK_Q
    n A3,4, E4,4, E3,4, B3,8
    END

lost_tri:
    TRANS 12
    INS I_GUT_L
    n A2,8, E2,12
    END

lost_noi:
    n HI,8, LO,12
    END

; ---------------------------------------------------------------- Effects

PAT fx_move_p
    INS I_CLICK
    n B5,4
    END

PAT fx_ok_p
    INS I_GLINT
    n E5,4, B5,12
    END

PAT fx_pause_p
    INS I_GLINT
    n B5,5, E5,12
    END

PAT fx_ember_1
    n N_PUFF_1,4
    END

PAT fx_ember_2
    n N_PUFF_2,4
    END

PAT fx_shell_t
    INS I_TOCK
    n E4,5
    END

PAT fx_hit_p
    INS I_OUCH
    n E5,5
    END
PAT fx_hit_n
    n N_SNAP,5
    END

PAT fx_scoop_p
    INS I_SCOOP
    n D4,9
    END
PAT fx_scoop_t
    INS I_BLUP
    n D3,8
    END

PAT fx_set_t
    INS I_PAT
    n G3,8
    END
PAT fx_set_n
    n N_WET,6
    END

PAT fx_patch_n
    n N_RUB,9, N_RUB,14
    END

PAT fx_seed_p
    INS I_CHIRP
    n E6,7, REST,2, E6,9
    END

PAT fx_hop_p
    INS I_LEAP
    n G3,12
    END
PAT fx_hop_t
    INS I_BLUP
    n G2,8
    END

PAT fx_wind_n
    n N_TOCK,5, N_TOCK,5, N_TOCK,4, N_TOCK,4, N_TOCK,3, N_TOCK,3, N_TOCK,4
    END

PAT fx_snap_p
    INS I_CLICK
    n Cs6,4, REST,3, Cs6,5
    END
PAT fx_snap_n
    n N_CLACK,7, N_CLACK,5
    END

PAT fx_steam_n
    n N_HISS,28
    END

PAT fx_ready_p
    INS I_GLINT
    n G5,8, D6,24
    END

PAT fx_glaze_p
    INS I_GLINT
    n G5,4, B5,4, D6,4, G6,20
    END
PAT fx_glaze_t
    INS I_HUM
    n G4,30
    END

PAT fx_wake_p
    INS I_GLASS
    n E5,40
    END

PAT fx_beat_p
    INS I_SCOOP
    n A4,6
    INS I_CLICK
    n E6,5
    END
PAT fx_beat_n
    n N_SNAP,6, N_CLACK,5
    END

PAT fx_bounce_p
    INS I_PING
    n A5,20
    END

PAT fx_bake_p
    INS I_GLINT
    n B6,24
    END

PAT fx_crack_n
    n N_CRACK,5
    END

PAT fx_smash_p
    INS I_GLINT
    n G6,3, Ds6,2, As6,4, E6,3, Cs6,5, Fs6,3, C6,8
    END
PAT fx_smash_n
    n N_SHARDS,7, N_SHARDS,24
    END

PAT fx_lift_p
    INS I_LIFT
    n D4,18
    END
PAT fx_lift_t
    INS I_BLUP
    n A2,8
    END

PAT fx_home_p
    INS I_BELL
    n C5,6, G5,6
    INS I_GLINT
    n C6,24
    END
PAT fx_home_t
    INS I_HUM
    n C4,12, E4,24
    END

PAT fx_wave_p
    INS I_BELL
    n D5,10, A5,22
    END
PAT fx_wave_t
    INS I_GUT_L
    n D3,30
    END
PAT fx_wave_n
    n N_TOCK,4, N_TOCK,4, N_TOCK,4, N_CLACK,6
    END

PAT fx_mend_p
    INS I_GLINT
    n E6,4, Gs6,4, B6,6, E6,4, Gs6,4, B6,24
    END
PAT fx_mend_t
    INS I_HUM
    n E4,31
    END

PAT fx_chip_p
    INS I_CRUNCH
    n Fs5,12
    INS I_FAIL
    n B4,14
    END
PAT fx_chip_t
    INS I_PAT
    n A3,9
    END
PAT fx_chip_n
    n N_CRACK,3, N_SNAP,6
    END

PAT fx_mark_p
    INS I_BELL
    n F4,7, B4,7, F4,7, B4,12
    END

PAT fx_slap_p
    INS I_FAIL
    n E4,16
    END
PAT fx_slap_t
    INS I_DIP
    n E3,16
    END
PAT fx_slap_n
    n N_BOOM,24
    END

PAT fx_meow_p
    INS I_MEW
    n G4,30
    END

PAT fx_burst_p
    INS I_CRUNCH
    n E5,10
    INS I_GLINT
    n Fs6,3, C6,4, Gs6,3, D6,5, As5,4, E6,3, A5,5
    INS I_FAIL
    n Ds4,20
    END
PAT fx_burst_t
    INS I_DIP
    n G3,14, C3,20
    END
PAT fx_burst_n
    n N_BOOM,8, N_SHARDS,9, N_SHARDS,11, N_BOOM,24
    END

PAT fx_gone_p
    INS I_SOUR
    n Fs5,14, Ds5,14, A4,30
    END
PAT fx_gone_t
    INS I_GUT_L
    n B2,28, F2,30
    END

PAT fx_taken_p
    INS I_BELL
    n A5,7, Ds5,7, A5,7, Ds5,7, A5,7, Ds5,12
    END
PAT fx_taken_t
    INS I_GUT_S
    n A3,14, A3,14, A3,14
    END

; ---------------------------------------------------------------- Lists, in the order of sound.h

SONG 1,   255, 0, 0, 0, 0
SONG 80,  4,   title_p1, title_p2, title_tri, title_noi
SONG 126, 4,   cobalt_p1, cobalt_p2, cobalt_tri, cobalt_noi
SONG 108, 6,   celadon_p1, celadon_p2, celadon_tri, celadon_noi
SONG 138, 4,   road_p1, road_p2, road_tri, road_noi
SONG 112, 4,   cat_p1, cat_p2, cat_tri, cat_noi
SONG 132, 4,   clear_p1, clear_p2, clear_tri, clear_noi
SONG 100, 4,   lost_p1, lost_p2, lost_tri, lost_noi
SONG 92,  4,   dawn_p1, dawn_p2, dawn_tri, dawn_noi
.assert _nsong = 9, error, "sound.h has 9 songs"

;   pulse         triangle      noise
SFX
SFX fx_move_p
SFX fx_ok_p
SFX fx_pause_p
SFX ,             ,             fx_ember_1
STREAM fx_ember_2
SFX ,             fx_shell_t
SFX fx_hit_p,     ,             fx_hit_n
SFX fx_scoop_p,   fx_scoop_t
SFX ,             fx_set_t,     fx_set_n
SFX ,             ,             fx_patch_n
SFX fx_seed_p
SFX fx_hop_p,     fx_hop_t
SFX ,             ,             fx_wind_n
SFX fx_snap_p,    ,             fx_snap_n
SFX ,             ,             fx_steam_n
SFX fx_ready_p
SFX fx_glaze_p,   fx_glaze_t
SFX fx_wake_p
SFX fx_beat_p,    ,             fx_beat_n
SFX fx_bounce_p
SFX fx_bake_p
SFX ,             ,             fx_crack_n
SFX fx_smash_p,   ,             fx_smash_n
SFX fx_lift_p,    fx_lift_t
SFX fx_home_p,    fx_home_t
SFX fx_wave_p,    fx_wave_t,    fx_wave_n
SFX fx_mend_p,    fx_mend_t
SFX fx_chip_p,    fx_chip_t,    fx_chip_n
SFX fx_mark_p
SFX fx_slap_p,    fx_slap_t,    fx_slap_n
SFX fx_meow_p
SFX fx_burst_p,   fx_burst_t,   fx_burst_n
SFX fx_gone_p,    fx_gone_t
SFX fx_taken_p,   fx_taken_t
.assert _nsfx = 34, error, "sound.h has 33 effects after SFX_NONE"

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

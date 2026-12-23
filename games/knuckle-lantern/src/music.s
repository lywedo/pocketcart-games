; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.export snd_vol_data, snd_arp_data, snd_pit_data
.export snd_inst_vol, snd_inst_arp, snd_inst_pit, snd_inst_duty, snd_inst_att
.export snd_song_tempo, snd_song_frac, snd_songs
.export snd_sfx_prio, snd_sfx_lo, snd_sfx_hi

.repeat 8, oct
    .ident(.sprintf("C%d", oct + 1)) = oct * 12
    .ident(.sprintf("Cs%d", oct + 1)) = oct * 12 + 1
    .ident(.sprintf("D%d", oct + 1)) = oct * 12 + 2
    .ident(.sprintf("Ds%d", oct + 1)) = oct * 12 + 3
    .ident(.sprintf("E%d", oct + 1)) = oct * 12 + 4
    .ident(.sprintf("F%d", oct + 1)) = oct * 12 + 5
    .ident(.sprintf("Fs%d", oct + 1)) = oct * 12 + 6
    .ident(.sprintf("G%d", oct + 1)) = oct * 12 + 7
    .ident(.sprintf("Gs%d", oct + 1)) = oct * 12 + 8
    .ident(.sprintf("A%d", oct + 1)) = oct * 12 + 9
    .ident(.sprintf("As%d", oct + 1)) = oct * 12 + 10
    .ident(.sprintf("B%d", oct + 1)) = oct * 12 + 11
.endrepeat

T32  = 1
T16  = 2
T16D = 3
T8   = 4
T8D  = 6
T4   = 8
T4D  = 12
T2   = 16
T2D  = 24
T1   = 32

REST = $60
TIE  = $61

D12 = $30
D25 = $70
D50 = $B0

SEQ_MARK = $80

_len .set 0

.macro n p1, l1, p2, l2, p3, l3, p4, l4, p5, l5, p6, l6, p7, l7, p8, l8
    .ifnblank l1
        .if l1 <> _len
            .assert l1 >= 1 && l1 <= 64, error, "note length must be 1 to 64 ticks"
            .byte $7F + l1
            _len .set l1
        .endif
    .endif
    .assert _len <> 0, error, "give a length after a label, a call or a loop"
    .byte p1
    .ifnblank p2
        n p2, l2, p3, l3, p4, l4, p5, l5, p6, l6, p7, l7, p8, l8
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
    .byte $64, times, <(pattern), >(pattern)
    _len .set 0
.endmacro

.macro RET
    .byte $65
.endmacro

.macro JUMP target
    .byte $63, <(target), >(target)
.endmacro

.macro LOOP times
    .byte $66, times
    _len .set 0
.endmacro

.macro NEXT
    .byte $67
.endmacro

.macro END
    .byte $62
.endmacro

.macro SEQ name, base
name = * - base
    _seq_loop .set * - base
.endmacro

.macro SEQ_LOOP_HERE base
    _seq_loop .set * - base
.endmacro

.macro SEQ_HOLD base
    .local last
    last = * - 1 - base
    .byte SEQ_MARK, last
.endmacro

.macro SEQ_LOOP
    .byte SEQ_MARK, _seq_loop
.endmacro

_ninst .set 0
.macro INST name, vseq, aseq, pseq, duty, att
name = _ninst
    .ident(.sprintf("_iv%d", _ninst)) = vseq
    .ident(.sprintf("_ia%d", _ninst)) = aseq
    .ident(.sprintf("_ip%d", _ninst)) = pseq
    .ident(.sprintf("_id%d", _ninst)) = duty
    .ident(.sprintf("_it%d", _ninst)) = att
    _ninst .set _ninst + 1
.endmacro

.macro SFX id, prio, on_pulse, on_tri, on_noise
    .ident(.sprintf("_sp%d", id)) = prio
    .ident(.sprintf("_s0_%d", id)) = on_pulse
    .ident(.sprintf("_s1_%d", id)) = on_tri
    .ident(.sprintf("_s2_%d", id)) = on_noise
.endmacro

.segment "FAR1"

snd_vol_data:
SEQ v_silent, snd_vol_data
    .byte 0
    SEQ_HOLD snd_vol_data
SEQ v_on, snd_vol_data
    .byte 15
    SEQ_HOLD snd_vol_data
SEQ v_ramp1, snd_vol_data
    .byte 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0
    SEQ_HOLD snd_vol_data
SEQ v_ramp2, snd_vol_data
    .byte 15, 15, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 8, 8
    .byte 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0
    SEQ_HOLD snd_vol_data
SEQ v_fast, snd_vol_data
    .byte 15, 12, 9, 6, 3, 1, 0
    SEQ_HOLD snd_vol_data
SEQ v_lead, snd_vol_data
    .byte 15, 14, 13, 12, 12, 11, 11, 11, 11, 10, 10, 10, 10, 10, 10, 10, 9
    SEQ_HOLD snd_vol_data
SEQ v_pluck, snd_vol_data
    .byte 15, 11, 9, 8, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0
    SEQ_HOLD snd_vol_data
SEQ v_swell, snd_vol_data
    .byte 4, 5, 6, 7, 8, 9, 10, 11, 12
    SEQ_HOLD snd_vol_data
SEQ v_trem, snd_vol_data
    .byte 12, 12, 7, 7
    SEQ_LOOP
SEQ v_whoosh, snd_vol_data
    .byte 12, 15, 15, 13, 10, 7, 4, 2, 0
    SEQ_HOLD snd_vol_data
SEQ v_whoosh2, snd_vol_data
    .byte 10, 14, 15, 15, 14, 13, 11, 9, 7, 5, 3, 2, 1, 0
    SEQ_HOLD snd_vol_data
SEQ v_charge, snd_vol_data
    .byte 15, 13, 11, 9, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 11
    .byte 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0
    SEQ_HOLD snd_vol_data
.assert * - snd_vol_data < 255, error, "volume envelopes pass 255 bytes"

snd_arp_data:
    .byte 0
SEQ a_maj, snd_arp_data
    .byte 0, 4, 7
    SEQ_LOOP
SEQ a_min, snd_arp_data
    .byte 0, 3, 7
    SEQ_LOOP
SEQ a_sus, snd_arp_data
    .byte 0, 5, 7
    SEQ_LOOP
SEQ a_oct, snd_arp_data
    .byte 0, 12
    SEQ_LOOP
SEQ a_maj2, snd_arp_data
    .byte 0, 0, 4, 4, 7, 7
    SEQ_LOOP
SEQ a_min2, snd_arp_data
    .byte 0, 0, 3, 3, 7, 7
    SEQ_LOOP
SEQ a_drop, snd_arp_data
    .byte 0, <-3, <-6, <-9, <-12, <-15, <-18, <-21, <-24
    SEQ_HOLD snd_arp_data
SEQ a_drop_slow, snd_arp_data
    .byte 0, 0, <-1, <-1, <-2, <-2, <-3, <-3, <-4, <-4, <-5, <-5, <-6
    SEQ_HOLD snd_arp_data
SEQ n_kick, snd_arp_data
    .byte 9, 12, 14
    SEQ_HOLD snd_arp_data
SEQ n_snare, snd_arp_data
    .byte 4, 6, 7
    SEQ_HOLD snd_arp_data
SEQ n_hat, snd_arp_data
    .byte 0
    SEQ_HOLD snd_arp_data
SEQ n_hat_o, snd_arp_data
    .byte 1
    SEQ_HOLD snd_arp_data
SEQ n_tom1, snd_arp_data
    .byte 8, 9, 10
    SEQ_HOLD snd_arp_data
SEQ n_tom2, snd_arp_data
    .byte 10, 11, 12
    SEQ_HOLD snd_arp_data
SEQ n_blk1, snd_arp_data
    .byte 16 + 2
    SEQ_HOLD snd_arp_data
SEQ n_blk2, snd_arp_data
    .byte 16 + 3
    SEQ_HOLD snd_arp_data
SEQ n_crash, snd_arp_data
    .byte 1, 2, 3
    SEQ_HOLD snd_arp_data
SEQ n_gong, snd_arp_data
    .byte 3, 4, 16 + 8
    SEQ_HOLD snd_arp_data
SEQ n_whoosh, snd_arp_data
    .byte 5, 3, 2, 1, 0, 0, 1, 2, 3
    SEQ_HOLD snd_arp_data
SEQ n_whoosh2, snd_arp_data
    .byte 8, 6, 4, 3, 2, 1, 1, 0, 0, 1, 2, 3, 4, 5
    SEQ_HOLD snd_arp_data
SEQ n_charge, snd_arp_data
    .byte 12, 12, 11, 11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2
    SEQ_HOLD snd_arp_data
SEQ a_swish, snd_arp_data
    .byte 0, 5, 10, 15, 20, 24, 27, 29, 30
    SEQ_HOLD snd_arp_data
SEQ a_swish2, snd_arp_data
    .byte 0, 4, 8, 12, 16, 19, 22, 24, 25, 25, 24, 22, 19, 15
    SEQ_HOLD snd_arp_data
SEQ n_thud, snd_arp_data
    .byte 10, 12, 13, 14
    SEQ_HOLD snd_arp_data
SEQ n_crack, snd_arp_data
    .byte 1, 3, 5, 7, 9, 10, 11, 12
    SEQ_HOLD snd_arp_data
SEQ n_rumble, snd_arp_data
    .byte 13, 14, 15, 14
    SEQ_LOOP
SEQ n_crunch, snd_arp_data
    .byte 5, 8, 6, 9, 7, 10, 8, 11, 9, 12
    SEQ_HOLD snd_arp_data
SEQ a_clang, snd_arp_data
    .byte 0, 6, 13, 9
    SEQ_LOOP
.assert * - snd_arp_data < 255, error, "arpeggios pass 255 bytes"

snd_pit_data:
    .byte 0
SEQ p_vib, snd_pit_data
    .byte 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
p_vib_cycle = * - snd_pit_data
    SEQ_LOOP_HERE snd_pit_data
    .byte 1, 2, 2, 1, 0, <-1, <-2, <-2, <-1, 0
    SEQ_LOOP
SEQ p_scoop, snd_pit_data
    .byte 10, 6, 3, 1, 0, 0, 0, 0, 0, 0
    .byte SEQ_MARK, p_vib_cycle
SEQ p_wobble, snd_pit_data
    .byte 0, 2, 4, 5, 4, 2, 0, <-2, <-4, <-5, <-4, <-2
    SEQ_LOOP
SEQ p_rumble, snd_pit_data
    .byte 0, 20, 40, 20, 0, <-20, <-40, <-20
    SEQ_LOOP
SEQ p_glide, snd_pit_data
    .byte 6, 3, 1, 0
    SEQ_HOLD snd_pit_data
SEQ p_bendd, snd_pit_data
    .byte 0, 3, 6
    SEQ_HOLD snd_pit_data
SEQ p_droop, snd_pit_data
    .byte 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 6, 9, 12, 15, 18, 22, 26, 30, 34, 38
    SEQ_HOLD snd_pit_data
.assert * - snd_pit_data < 255, error, "pitch envelopes pass 255 bytes"

;     name            volume        arpeggio      pitch      duty  quieter by
INST I_LEAD,          v_lead,       0,            p_vib,     D50,  1
INST I_LEAD_SC,       v_lead,       0,            p_scoop,   D50,  1
INST I_LEAD_T,        v_lead,       0,            p_vib,     D25,  2
INST I_LEAD_TS,       v_lead,       0,            p_scoop,   D25,  2
INST I_HARM,          v_lead,       0,            p_vib,     D25,  5
INST I_ECHO,          v_lead,       0,            p_vib,     D25,  7
INST I_STAB_MIN,      v_ramp1 + 5,  a_min,        0,         D25,  1
INST I_STAB_MAJ,      v_ramp1 + 5,  a_maj,        0,         D25,  1
INST I_STAB_SUS,      v_ramp1 + 5,  a_sus,        0,         D25,  1
INST I_ARP16,         v_pluck,      0,            0,         D12,  5
INST I_PAD_MAJ,       v_swell,      a_maj2,       0,         D25,  4
INST I_PAD_MIN,       v_swell,      a_min2,       0,         D25,  4
INST I_BASS,          v_ramp1,      0,            0,         0,    7
INST I_BASS_S,        v_ramp1,      0,            0,         0,    11
INST I_BASS_M,        v_ramp1,      0,            0,         0,    1
INST I_BASS_L,        v_on,         0,            0,         0,    0
INST I_WIN_LEAD,      v_lead,       0,            p_vib,     D50,  0
INST I_WIN_HARM,      v_lead,       0,            p_vib,     D25,  4
INST I_WIN_END,       v_ramp2,      0,            p_vib,     D50,  1
INST I_WIN_END2,      v_ramp2,      0,            p_vib,     D25,  5
INST I_LOSE,          v_lead,       0,            p_droop,   D50,  2
INST I_LOSE_H,        v_lead,       0,            p_droop,   D25,  6
INST I_PLINK,         v_fast,       0,            0,         D12,  2
INST I_SNAP,          v_fast,       a_drop,       0,         D50,  2
INST I_THUMP,         v_ramp1,      a_drop,       0,         0,    7
INST I_THUMP_S,       v_ramp1,      a_drop,       0,         0,    10
INST I_THUMP_L,       v_ramp1,      a_drop,       0,         0,    3
INST I_RISE,          v_on,         0,            p_glide,   D50,  3
INST I_FALL,          v_on,         0,            p_bendd,   D25,  3
INST I_PING,          v_ramp2,      0,            p_vib,     D12,  2
INST I_PING2,         v_ramp1,      0,            0,         D12,  0
INST I_CHARGE,        v_on,         0,            p_glide,   D25,  1
INST I_CHARGE_READY,  v_trem,       a_oct,        0,         D12,  0
INST I_GROWL,         v_ramp2,      a_drop_slow,  0,         D12,  1
INST I_TRI_RUMBLE,    v_on,         0,            p_rumble,  0,    0
INST I_GONG_TRI,      v_on,         0,            p_wobble,  0,    0
INST I_GONG_SQ,       v_ramp2,      0,            p_wobble,  D50,  5
INST I_START,         v_ramp1,      a_maj,        0,         D50,  0
INST I_BLIP,          v_fast,       0,            0,         D25,  3
INST I_SWISH,         v_whoosh,     a_swish,      0,         D12,  1
INST I_SWISH2,        v_whoosh2,    a_swish2,     0,         D25,  0
INST I_LAND_T,        v_ramp1,      a_drop,       0,         0,    8
INST I_PING_T,        v_ramp1,      0,            0,         0,    6
INST I_CLANG,         v_ramp2,      a_clang,      0,         D12,  0
; A drum's duty column is the length in frames of the triangle kick played under it.
INST DK,              v_fast,       n_kick,       0,         4,    0
INST DS,              v_ramp1,      n_snare,      0,         0,    1
INST DH,              v_fast + 3,   n_hat,        0,         0,    0
INST DO,              v_ramp2 + 18, n_hat_o,      0,         0,    0
INST DA,              v_fast + 1,   n_hat,        0,         0,    2
INST DT1,             v_ramp1 + 1,  n_tom1,       0,         0,    1
INST DT2,             v_ramp1 + 1,  n_tom2,       0,         0,    1
INST DB1,             v_fast + 1,   n_blk1,       0,         0,    2
INST DB2,             v_fast + 1,   n_blk2,       0,         0,    2
INST DC,              v_ramp2,      n_crash,      0,         0,    2
INST DG,              v_ramp2,      n_gong,       0,         0,    1
INST DR,              v_fast + 1,   n_snare,      0,         0,    3
INST N_WHOOSH,        v_whoosh,     n_whoosh,     0,         0,    0
INST N_WHOOSH2,       v_whoosh2,    n_whoosh2,    0,         0,    0
INST N_THUD,          v_fast,       n_thud,       0,         0,    0
INST N_LAND,          v_fast,       n_thud,       0,         0,    0
INST N_CHARGE,        v_charge,     n_charge,     0,         0,    0
INST N_CRACK,         v_ramp1,      n_crack,      0,         0,    0
INST N_RUMBLE,        v_on,         n_rumble,     0,         0,    1
INST N_RUMBLE_F,      v_ramp2 + 2,  n_rumble,     0,         0,    0
INST N_CRUNCH,        v_ramp1,      n_crunch,     0,         0,    0
INST N_BURST,         v_fast,       n_crash,      0,         0,    0
INST N_GONG,          v_ramp2,      n_gong,       0,         0,    0
INST N_GONG_T,        v_ramp2 + 10, n_gong + 2,   0,         0,    0
INST N_CRASH_T,       v_ramp2 + 6,  n_crash + 2,  0,         0,    0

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
snd_inst_duty:
.repeat _ninst, i
    .byte .ident(.sprintf("_id%d", i))
.endrepeat
snd_inst_att:
.repeat _ninst, i
    .byte .ident(.sprintf("_it%d", i))
.endrepeat

; ---------------------------------------------------------------- FIGHT: E minor, 150 bpm, intro 2 bars, loop 24

PAT fight_lead_a
    INS I_LEAD
    n E5,T8, B5,T4, A5,T8, G5,T8, A5,T8, E5,T4
    n G5,T8, A5,T4, G5,T8, E5,T8, D5,T8, B4,T4
    n E5,T8, B5,T4, A5,T8, G5,T8, A5,T8, B5,T8, D6,T8
    n E6,T8, D6,T4, E6,T8
    INS I_LEAD_SC
    n B5,T2
    INS I_LEAD
    n C6,T8, B5,T4, A5,T8, G5,T8, E5,T8, D5,T4
    n E5,T8, D5,T4, B4,T8
    INS I_LEAD_SC
    n D5,T2
    INS I_LEAD
    n E5,T8, G5,T8, A5,T8, B5,T8, D6,T8, B5,T8, A5,T8, G5,T8
    n A5,T8, B5,T4
    INS I_LEAD_SC
    n E5,T4D
    INS I_LEAD
    n B4,T8, D5,T8
    RET

PAT fight_lead_b
    INS I_LEAD_SC
    n E5,T4, G5,T4, C6,T4D, B5,T8
    n A5,T4, Fs5,T4, D5,T2
    n D5,T4, Fs5,T4, B5,T4D, A5,T8
    n G5,T4, E5,T4, B4,T2
    n E5,T4, G5,T4, C6,T4D, D6,T8
    n E6,T4D, D6,T8, B5,T4, A5,T4
    n C6,T4, B5,T4, A5,T4, G5,T4
    n Fs5,T2D, REST,T4
    RET

PAT fight_lead_c
    INS I_LEAD
    n REST,T2, B5,T16, A5,T16, B5,T8, D6,T4
    n B5,T8, A5,T8, G5,T8, E5,T8, G5,T4, A5,T4
    n REST,T2, E5,T16, D5,T16, E5,T8, G5,T4
    n A5,T8, G5,T8, E5,T8, D5,T8, E5,T2
    n E5,T4, E5,T8, G5,T8, G5,T4, A5,T8, B5,T8
    n A5,T4, A5,T8, B5,T8, B5,T4, D6,T8, E6,T8
    INS I_LEAD_SC
    n E6,T2, D6,T4, B5,T4
    n B5,T2D
    INS I_LEAD
    n B4,T8, D5,T8
    RET

fight_p1:
    INS I_LEAD
    n REST,T1
    n REST,T2D, B4,T8, D5,T8
PAT fight_p1_loop
    CALL fight_lead_a, 1
    CALL fight_lead_b, 1
    CALL fight_lead_c, 1
    JUMP fight_p1_loop

PAT stab_bar
    n REST,T8, E4,T8, REST,T8, E4,T8, REST,T8, E4,T8, REST,T8, E4,T8
    RET

PAT ripple
    n E4,T16, B4,T16, E5,T16, Fs5,T16, B5,T16, Fs5,T16, E5,T16, B4,T16
    n E4,T16, B4,T16, E5,T16, Fs5,T16, B5,T16, Fs5,T16, E5,T16, B4,T16
    RET

fight_p2:
    n REST,T1
    INS I_STAB_MIN
    TRANS 0
    CALL stab_bar, 1
PAT fight_p2_loop
    INS I_STAB_MIN
    TRANS 0
    CALL stab_bar, 1
    INS I_STAB_MAJ
    TRANS -4
    CALL stab_bar, 1
    INS I_STAB_MIN
    TRANS 0
    CALL stab_bar, 1
    INS I_STAB_MAJ
    TRANS -2
    CALL stab_bar, 1
    TRANS -4
    CALL stab_bar, 1
    TRANS -9
    CALL stab_bar, 1
    INS I_STAB_MIN
    TRANS -7
    CALL stab_bar, 1
    INS I_STAB_SUS
    TRANS -5
    CALL stab_bar, 1
    TRANS 0
    INS I_HARM
    n C5,T4, E5,T4, A5,T4D, G5,T8
    n Fs5,T4, D5,T4, A4,T2
    n B4,T4, D5,T4, Fs5,T2
    n E5,T4, B4,T4, G4,T2
    n C5,T4, E5,T4, A5,T4D, B5,T8
    n B5,T4D, A5,T8, G5,T4, Fs5,T4
    n A5,T4, G5,T4, E5,T2
    n Ds5,T2D, REST,T4
    INS I_ARP16
    CALL ripple, 2
    TRANS -4
    CALL ripple, 1
    TRANS -2
    CALL ripple, 1
    TRANS 0
    INS I_PAD_MAJ
    n C4,T1, D4,T1
    INS I_PAD_MIN
    n A3,T1
    INS I_PAD_MAJ
    n B3,T1
    JUMP fight_p2_loop

PAT gallop
    n E2,T8D, E2,T8D, E3,T8, E2,T8D, E2,T8D, B2,T8
    RET

PAT bounce
    n E2,T8, E3,T8, E2,T8, E3,T8, E2,T8, E3,T8, E2,T8, E3,T8
    RET

PAT pedal
    n E2,T4, E2,T8, E2,T8, E3,T8, E2,T8, D3,T8, E3,T8
    RET

PAT eights
    n E2,T8, E2,T8, E2,T8, E2,T8, E2,T8, E2,T8, E2,T8, E2,T8
    RET

PAT sixteens
    n E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16
    n E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16, E2,T16
    RET

fight_tri:
    INS I_BASS
    TRANS 0
    CALL gallop, 2
PAT fight_tri_loop
    INS I_BASS
    TRANS 0
    CALL gallop, 1
    TRANS -4
    CALL gallop, 1
    TRANS 0
    CALL gallop, 1
    TRANS -2
    CALL gallop, 1
    TRANS -4
    CALL gallop, 1
    TRANS 3
    CALL gallop, 1
    TRANS 5
    CALL gallop, 1
    TRANS -5
    CALL gallop, 1
    TRANS -4
    CALL bounce, 1
    TRANS -2
    CALL bounce, 1
    TRANS -5
    CALL bounce, 1
    TRANS 0
    CALL bounce, 1
    TRANS -4
    CALL bounce, 1
    TRANS -2
    CALL bounce, 1
    TRANS 5
    CALL bounce, 1
    TRANS -5
    CALL bounce, 1
    TRANS 0
    CALL pedal, 2
    TRANS -4
    CALL pedal, 1
    TRANS -2
    CALL pedal, 1
    TRANS -4
    CALL eights, 1
    TRANS -2
    CALL eights, 1
    TRANS 5
    CALL eights, 1
    INS I_BASS_S
    TRANS -5
    CALL sixteens, 1
    JUMP fight_tri_loop

PAT beat_a
    n DK,T16, DH,T16, DH,T16, DK,T16, DS,T16, DH,T16, DK,T16, DH,T16
    n DK,T16, DH,T16, DH,T16, DK,T16, DS,T16, DH,T16, DK,T16, DH,T16
    RET

PAT crash_a
    n DC,T4, DS,T16, DH,T16, DK,T16, DH,T16
    n DK,T16, DH,T16, DH,T16, DK,T16, DS,T16, DH,T16, DK,T16, DH,T16
    RET

PAT fill_a
    n DK,T16, DH,T16, DH,T16, DK,T16, DS,T16, DH,T16, DK,T16, DH,T16
    n DS,T16, DS,T16, DT1,T16, DT1,T16, DT2,T16, DT2,T16, DS,T16, DS,T16
    RET

PAT beat_b
    n DK,T16, DH,T16, DO,T16, DH,T16, DS,T16, DH,T16, DO,T16, DK,T16
    n DK,T16, DH,T16, DO,T16, DH,T16, DS,T16, DH,T16, DO,T16, DH,T16
    RET

PAT fill_b
    n DK,T16, DH,T16, DO,T16, DH,T16, DS,T16, DH,T16, DS,T16, DS,T16
    n DK,T16, DS,T16, DS,T16, DS,T16, DT1,T8, DT2,T8
    RET

PAT blocks
    n DK,T16, DB1,T16, REST,T16, DB2,T16, DB1,T16, REST,T16, DB2,T16, DB1,T16
    n DK,T16, DB1,T16, DB2,T16, REST,T16, DB1,T16, DB2,T16, DB1,T16, DB2,T16
    RET

PAT build1
    n DK,T16, DH,T16, DH,T16, DH,T16
    LOOP 3
    n DS,T16, DH,T16, DH,T16, DH,T16
    NEXT
    RET

PAT build2
    n DK,T16, DH,T16
    LOOP 7
    n DS,T16, DH,T16
    NEXT
    RET

PAT build3
    n DK,T16
    LOOP 15
    n DS,T16
    NEXT
    RET

PAT build4
    LOOP 24
    n DR,T32
    NEXT
    n DT1,T8, DT2,T8
    RET

fight_noi:
    CALL blocks, 1
    CALL fill_a, 1
PAT fight_noi_loop
    CALL crash_a, 1
    CALL beat_a, 6
    CALL fill_a, 1
    CALL crash_a, 1
    CALL beat_b, 6
    CALL fill_b, 1
    CALL blocks, 4
    CALL build1, 1
    CALL build2, 1
    CALL build3, 1
    CALL build4, 1
    JUMP fight_noi_loop

; ---------------------------------------------------------------- BOSS: A minor, 160 bpm, intro 1 bar, loop 16

boss_p1:
    INS I_LEAD
    n REST,T2D, E4,T8, G4,T8
PAT boss_p1_loop
    TRANS -7
    CALL fight_lead_a, 1
    TRANS 0
    INS I_LEAD_SC
    n A4,T4, D5,T4, F5,T4, E5,T8, D5,T8
    n E5,T2, D5,T4, B4,T4
    n C5,T2, B4,T4, A4,T4
    n A4,T4D, C5,T8, F5,T2
    n F5,T4, A5,T4, G5,T4, F5,T4
    n E5,T4D, Gs5,T8, B5,T2
    n C6,T4D, B5,T8, A5,T4, F5,T4
    n E5,T2D
    INS I_LEAD
    n E4,T8, G4,T8
    JUMP boss_p1_loop

PAT osc_bar
    n A3,T16, E4,T16, A4,T16, E4,T16, A3,T16, E4,T16, A4,T16, E4,T16
    n A3,T16, E4,T16, A4,T16, E4,T16, A3,T16, E4,T16, A4,T16, E4,T16
    RET

boss_p2:
    INS I_ARP16
    TRANS 0
    CALL osc_bar, 1
PAT boss_p2_loop
    INS I_ARP16
    TRANS 0
    CALL osc_bar, 1
    TRANS -4
    CALL osc_bar, 1
    TRANS 0
    CALL osc_bar, 1
    TRANS -2
    CALL osc_bar, 1
    TRANS -4
    CALL osc_bar, 1
    TRANS 3
    CALL osc_bar, 1
    TRANS 5
    CALL osc_bar, 1
    TRANS 7
    CALL osc_bar, 1
    TRANS 0
    INS I_HARM
    n F4,T4, A4,T4, D5,T4, C5,T8, A4,T8
    n B4,T2, B4,T4, Gs4,T4
    n A4,T2, Gs4,T4, E4,T4
    n F4,T4D, A4,T8, C5,T2
    n D5,T4, F5,T4, E5,T4, D5,T4
    n B4,T4D, E5,T8, Gs5,T2
    n A5,T4D, G5,T8, F5,T4, C5,T4
    n Gs4,T2D, REST,T4
    JUMP boss_p2_loop

PAT drive
    n A1,T16, A1,T16, A2,T16, A1,T16, A1,T16, A1,T16, A2,T16, A1,T16
    n A1,T16, A1,T16, A2,T16, A1,T16, A1,T16, A1,T16, A2,T16, A1,T16
    RET

PAT pump
    n A1,T8, A1,T8, A1,T8, A1,T8, A1,T8, A1,T8, A1,T8, A1,T8
    RET

boss_tri:
    INS I_BASS_S
    TRANS 0
    CALL drive, 1
PAT boss_tri_loop
    INS I_BASS_S
    TRANS 0
    CALL drive, 1
    TRANS -4
    CALL drive, 1
    TRANS 0
    CALL drive, 1
    TRANS -2
    CALL drive, 1
    TRANS -4
    CALL drive, 1
    TRANS 3
    CALL drive, 1
    TRANS 5
    CALL drive, 1
    TRANS 7
    CALL drive, 1
    INS I_BASS
    TRANS 5
    CALL pump, 1
    TRANS 7
    CALL pump, 1
    TRANS 12
    CALL pump, 1
    TRANS 8
    CALL pump, 1
    TRANS 5
    CALL pump, 1
    TRANS 7
    CALL pump, 1
    TRANS 8
    CALL pump, 1
    TRANS 7
    CALL pump, 1
    JUMP boss_tri_loop

PAT boss_beat
    n DK,T16, DH,T16, DK,T16, DH,T16, DS,T16, DH,T16, DK,T16, DK,T16
    n DK,T16, DH,T16, DK,T16, DH,T16, DS,T16, DH,T16, DK,T16, DA,T16
    RET

PAT boss_crash
    n DC,T4, DS,T16, DH,T16, DK,T16, DK,T16
    n DK,T16, DH,T16, DK,T16, DH,T16, DS,T16, DH,T16, DK,T16, DA,T16
    RET

PAT boss_fill
    n DK,T16, DS,T16, DK,T16, DS,T16, DS,T16, DS,T16, DT1,T16, DT1,T16
    n DS,T16, DS,T16, DT1,T16, DT1,T16, DT2,T16, DT2,T16, DS,T16, DS,T16
    RET

PAT boss_half
    n DK,T16, DH,T16, DH,T16, DK,T16, DH,T16, DH,T16, DK,T16, DH,T16
    n DS,T16, DH,T16, DH,T16, DK,T16, DH,T16, DB1,T16, DB2,T16, DH,T16
    RET

PAT boss_gong
    n DG,T4, DH,T16, DH,T16, DK,T16, DH,T16
    n DS,T16, DH,T16, DH,T16, DK,T16, DH,T16, DB1,T16, DB2,T16, DH,T16
    RET

boss_noi:
    n DK,T8, DK,T8, DK,T8, DK,T8
    LOOP 8
    n DS,T16
    NEXT
PAT boss_noi_loop
    CALL boss_crash, 1
    CALL boss_beat, 6
    CALL boss_fill, 1
    CALL boss_gong, 1
    CALL boss_half, 6
    CALL boss_fill, 1
    JUMP boss_noi_loop

; ---------------------------------------------------------------- TITLE: D major, 120 bpm, intro 1 bar, loop 12

PAT title_bar1
    n A4,T8, Fs5,T4, E5,T8, Fs5,T8, A5,T8, Fs5,T4
    RET

PAT title_lead_b
    n REST,T8, B5,T8, B5,T8, A5,T8, B5,T4, D6,T4
    n A5,T4, Fs5,T8, E5,T8, D5,T4, Fs5,T4
    n REST,T8, E5,T8, E5,T8, D5,T8, E5,T4, G5,T4
    n Fs5,T8D, E5,T16, D5,T4, E5,T2
    RET

title_p1:
    INS I_LEAD_T
    n REST,T1
PAT title_p1_loop
    INS I_LEAD_T
    CALL title_bar1, 1
    n E5,T8, D5,T8, B4,T8, D5,T4
    INS I_LEAD_TS
    n E5,T4D
    INS I_LEAD_T
    n A4,T8, Fs5,T4, E5,T8, Fs5,T8, A5,T8, B5,T4
    n A5,T8D, Fs5,T16
    INS I_LEAD_TS
    n E5,T2, REST,T4
    INS I_LEAD_T
    CALL title_bar1, 1
    n E5,T8, D5,T8, B4,T8, D5,T4, B4,T8, A4,T4
    n B4,T8, D5,T8, E5,T8, Fs5,T8, A5,T8, B5,T8, D6,T4
    n B5,T8D, A5,T16, Fs5,T4
    INS I_LEAD_TS
    n D5,T2
    CALL title_lead_b, 1
    JUMP title_p1_loop

PAT oom_stab
    n REST,T8, D4,T8, REST,T8, D4,T8, REST,T8, D4,T8, REST,T8, D4,T8
    RET

PAT half_stab
    n REST,T8, D4,T8, REST,T8, D4,T8
    RET

title_p2:
    INS I_ARP16
    n D4,T16, E4,T16, Fs4,T16, A4,T16, B4,T16, D5,T16, E5,T16, Fs5,T16
    n A5,T16, B5,T16, D6,T16, B5,T16, A5,T16, Fs5,T16, E5,T16, D5,T16
    n REST,T8
PAT title_p2_loop
    INS I_STAB_MAJ
    TRANS 0
    n D4,T8, REST,T8, D4,T8, REST,T8, D4,T8, REST,T8, D4,T8
    TRANS 5
    CALL oom_stab, 1
    TRANS 0
    CALL oom_stab, 1
    TRANS -5
    CALL oom_stab, 1
    TRANS 0
    CALL oom_stab, 1
    TRANS 5
    CALL oom_stab, 1
    INS I_STAB_MIN
    TRANS -3
    CALL half_stab, 1
    INS I_STAB_MAJ
    TRANS -7
    CALL half_stab, 1
    TRANS -5
    CALL half_stab, 1
    TRANS 0
    CALL half_stab, 1
    INS I_ECHO
    n REST,T8
    CALL title_lead_b, 1
    JUMP title_p2_loop

PAT oompah
    n D2,T4, A2,T4, D2,T4, A2,T4
    RET

PAT oompah_half
    n D2,T4, A2,T4
    RET

title_tri:
    INS I_BASS_L
    n D2,T2
    INS I_BASS_M
    n A1,T4, Cs2,T4
PAT title_tri_loop
    INS I_BASS_M
    TRANS 0
    CALL oompah, 1
    TRANS 5
    CALL oompah, 1
    TRANS 0
    CALL oompah, 1
    TRANS 7
    CALL oompah, 1
    TRANS 0
    CALL oompah, 1
    TRANS 5
    CALL oompah, 1
    TRANS 9
    CALL oompah_half, 1
    TRANS 5
    CALL oompah_half, 1
    TRANS 7
    CALL oompah_half, 1
    TRANS 0
    CALL oompah_half, 1
    TRANS 5
    CALL oompah, 1
    TRANS 0
    CALL oompah, 1
    TRANS 2
    CALL oompah, 1
    TRANS 0
    n A2,T4, E3,T4, A2,T4, Cs3,T4
    JUMP title_tri_loop

PAT t_beat
    n DK,T16, DB1,T16, DH,T16, DB2,T16, DS,T16, DB1,T16, DH,T16, DH,T16
    n DK,T16, DB1,T16, DK,T16, DB2,T16, DS,T16, DB1,T16, DB2,T16, DH,T16
    RET

PAT t_gong
    n DG,T4, DS,T16, DB1,T16, DH,T16, DH,T16
    n DK,T16, DB1,T16, DK,T16, DB2,T16, DS,T16, DB1,T16, DB2,T16, DH,T16
    RET

PAT t_fill
    n DK,T16, DH,T16, DS,T16, DH,T16, DS,T16, DS,T16, DT1,T16, DT1,T16
    n DS,T16, DT1,T16, DT2,T16, DT2,T16, DS,T16, DS,T16, DS,T16, DS,T16
    RET

title_noi:
    n DB1,T8, DB2,T8, DB1,T8, DB2,T8, DR,T16, DR,T16, DR,T16, DR,T16
    n DT1,T8, DT2,T8
PAT title_noi_loop
    CALL t_gong, 1
    CALL t_beat, 2
    CALL t_fill, 1
    CALL t_beat, 3
    CALL t_fill, 1
    CALL t_gong, 1
    CALL t_beat, 2
    CALL t_fill, 1
    JUMP title_noi_loop

; ---------------------------------------------------------------- CLEAR, WIN and LOSE play once

clear_p1:
    INS I_WIN_LEAD
    n B4,T16, E5,T16, G5,T16, B5,T16, A5,T8, B5,T8
    INS I_WIN_END
    n E6,T2D
    END

clear_p2:
    INS I_WIN_HARM
    n G4,T16, B4,T16, E5,T16, G5,T16, Fs5,T8, G5,T8
    INS I_WIN_END2
    n Gs5,T2D
    END

clear_tri:
    INS I_BASS
    n E2,T8, G2,T8, A2,T8, B2,T8
    INS I_BASS_L
    n E3,T2D
    END

clear_noi:
    LOOP 8
    n DR,T32
    NEXT
    n DS,T8, DS,T8, DC,T2D
    END

win_p1:
    INS I_WIN_LEAD
    n D5,T8, A5,T8, Fs5,T8, A5,T8, D6,T4D, REST,T8
    n B5,T8, D6,T8, B5,T8, G5,T8, A5,T8, Cs6,T8, E6,T4
    INS I_WIN_END
    n D6,T2
    END

win_p2:
    INS I_WIN_HARM
    n A4,T8, Fs5,T8, D5,T8, Fs5,T8, A5,T4D, REST,T8
    n G5,T8, B5,T8, G5,T8, D5,T8, E5,T8, A5,T8, Cs6,T4
    INS I_WIN_END2
    n Fs5,T2
    END

win_tri:
    INS I_BASS_M
    n D2,T4, A2,T4, D3,T4, A2,T4
    n G2,T4, D3,T4, A2,T4, Cs3,T4
    INS I_BASS_L
    n D2,T2
    END

win_noi:
    n DC,T4, DK,T8, DS,T8, DK,T8, DS,T8, DS,T16, DS,T16, DS,T8
    n DK,T8, DS,T8, DK,T8, DS,T8, DK,T8, DS,T8
    LOOP 8
    n DR,T32
    NEXT
    n DG,T2
    END

lose_p1:
    INS I_LOSE
    n A4,T8, G4,T8, E4,T8, D4,T4D
    INS I_PLINK
    n REST,T16, D5,T16
    END

lose_p2:
    INS I_LOSE_H
    n Fs4,T8, E4,T8, Cs4,T8, A3,T4D
    INS I_PLINK
    n REST,T16, A4,T16
    END

lose_tri:
    INS I_BASS_M
    n B2,T8, A2,T8, G2,T8
    INS I_BASS_L
    n D2,T4D
    INS I_BASS
    n REST,T16, D3,T16
    END

lose_noi:
    n DT1,T8, DT2,T8, DK,T8, REST,T4D, REST,T16, DB1,T16
    END

.segment "RODATA"

snd_song_tempo:
    .byte 0, 3, 3, 2, 3, 3, 4
snd_song_frac:
    .byte 0, $C0, 0, $D0, 0, $C0, $80
snd_songs:
    .word 0, 0, 0, 0
    .word title_p1, title_p2, title_tri, title_noi
    .word fight_p1, fight_p2, fight_tri, fight_noi
    .word boss_p1, boss_p2, boss_tri, boss_noi
    .word clear_p1, clear_p2, clear_tri, clear_noi
    .word win_p1, win_p2, win_tri, win_noi
    .word lose_p1, lose_p2, lose_tri, lose_noi

; ---------------------------------------------------------------- effects: lengths count frames

.segment "FAR1"

fx_whoosh_n:
    n N_WHOOSH,10
    END

fx_whoosh_p:
    INS I_SWISH
    n A4,9
    END

fx_whoosh2_n:
    n N_WHOOSH2,15
    END

fx_whoosh2_p:
    INS I_SWISH2
    n D4,15
    END

fx_hit_n:
    n N_THUD,7
    END

fx_hit_t:
    INS I_THUMP_S
    n C3,5
    END

fx_hit_p:
    INS I_SNAP
    n C3,3
    END

fx_heavy_n:
    n N_CRACK,14
    END

fx_heavy_t:
    INS I_THUMP
    n E3,9
    END

fx_heavy_p:
    INS I_SNAP
    n Fs3,4
    END

fx_launch_t:
    INS I_THUMP
    n E3,9
    END

fx_launch_n:
    n N_RUMBLE_F,20
    END

fx_launch_p:
    INS I_RISE
    n A3,3, E4,3, A4,3, E5,3, A5,6
    END

fx_bounce_t:
    INS I_THUMP_S
    n D3,6
    END

fx_bounce_n:
    n N_THUD,6
    END

fx_land_n:
    n N_LAND,7
    END

fx_land_t:
    INS I_LAND_T
    n G2,8
    END

fx_ko_n:
    n N_BURST,4, N_CRASH_T,34
    END

fx_ko_t:
    INS I_THUMP_L
    n A3,14
    END

fx_ko_p:
    INS I_FALL
    n C6,2, A5,2, G5,2, E5,2, D5,2, C5,2, A4,2, G4,2
    n E4,2, D4,2, C4,4, REST,4
    INS I_PING
    n G5,3, E6,16
    END

fx_slam_t:
    INS I_THUMP_L
    n E3,10
    INS I_TRI_RUMBLE
    n E1,26
    END

fx_slam_n:
    n N_BURST,3, N_RUMBLE,16, N_RUMBLE_F,34
    END

fx_slam_p:
    INS I_GROWL
    n E2,24
    END

fx_charge_p:
    INS I_CHARGE
    n C4,3, D4,3, E4,3, G4,3, A4,3, C5,3, D5,3, E5,3
    n G5,3, A5,3
    INS I_CHARGE_READY
PAT fx_charge_ready
    n A5,8
    JUMP fx_charge_ready

fx_charge_n:
    n N_CHARGE,30
    END

fx_crate_n:
    n N_CRUNCH,8, DB1,3, DB2,3, DB1,3, DB2,5
    END

fx_crate_t:
    INS I_THUMP_S
    n D3,6
    END

fx_pickup_p:
    INS I_PING2
    n D6,2, E6,2, A6,2, D7,12
    END

fx_pickup_t:
    INS I_PING_T
    n D5,2, E5,2, A5,2, D6,12
    END

fx_menu_p:
    INS I_BLIP
    n A5,5
    END

fx_start_p:
    INS I_START
    n D5,16
    END

fx_start_n:
    n N_BURST,4, N_CRASH_T,16
    END

fx_fight_n:
    n N_GONG,32, N_GONG_T,24
    END

fx_fight_t:
    INS I_GONG_TRI
    n A1,44
    END

fx_fight_p:
    INS I_GONG_SQ
    n F4,34
    END

fx_pause_p:
    INS I_BLIP
    n E6,3, B5,5
    END

fx_whirl_n:
    n N_WHOOSH2,9
    END

fx_whirl_p:
    INS I_SWISH
    n G3,4, C4,3, F4,3
    END

fx_swing_n:
    n N_WHOOSH2,12
    END

fx_swing_p:
    INS I_SWISH
    n E3,9
    END

fx_knock_p:
    INS I_PLINK
    n B4,2, Fs4,4
    END

fx_knock_t:
    INS I_THUMP_S
    n A3,6
    END

fx_knock_n:
    n DB2,2, DT1,8
    END

fx_clang_p:
    INS I_CLANG
    n B5,2, Gs5,26
    END

fx_clang_t:
    INS I_THUMP
    n C4,9
    END

fx_clang_n:
    n N_BURST,3, DB1,3, DB2,8
    END

fx_break_p:
    INS I_SNAP
    n A4,3, Ds4,4
    END

fx_break_t:
    INS I_THUMP_S
    n G3,6
    END

fx_break_n:
    n N_CRACK,5, N_CRUNCH,8, DB2,4
    END

fx_throw_p:
    INS I_SWISH
    n D4,4, A4,8
    END

fx_throw_n:
    n N_WHOOSH,10
    END

fx_tick_p:
    INS I_PING2
    n G4,7
    END

fx_burst_n:
    n N_WHOOSH2,6, N_BURST,3, N_RUMBLE_F,30
    END

fx_burst_t:
    n REST,6
    INS I_THUMP_L
    n C4,6, F3,14
    END

fx_burst_p:
    INS I_SWISH2
    n D3,6
    INS I_FALL
    n A5,2, E5,2, C5,2, A4,2, F4,3, C4,5
    END

fx_steam_n:
    n N_CHARGE,15, N_BURST,4, N_CRASH_T,30
    END

fx_steam_t:
    n REST,15
    INS I_THUMP_L
    n G3,14
    END

fx_steam_p:
    INS I_RISE
    n E4,2, G4,2, B4,2, D5,2, Fs5,2, A5,2, C6,3
    INS I_GROWL
    n G2,18
    END

fx_fest_n:
    n REST,16, N_BURST,4, DT1,5, N_BURST,4, DT2,6, N_BURST,3, N_RUMBLE_F,24
    END

fx_fest_t:
    n REST,16
    INS I_THUMP_L
    n A3,9, E3,10, C3,12
    END

fx_fest_p:
    INS I_RISE
    n C5,2, D5,2, E5,2, G5,2, A5,2, C6,2, D6,2, E6,2
    INS I_PING
    n A6,4, E6,4, C7,16
    END

fx_boom_n:
    n N_BURST,3, N_RUMBLE_F,20
    END

fx_boom_t:
    INS I_THUMP_L
    n F3,14
    END

fx_boom_p:
    INS I_SNAP
    n D3,5
    END

fx_go_p:
    INS I_PING2
    n B5,4, E6,4, Gs6,4, B6,12, Gs6,4, B6,18
    END

fx_go_t:
    INS I_PING_T
    n B4,4, E5,4, Gs5,4, B5,12, Gs5,4, B5,18
    END

NSFX = 28
HOLDS = $80
SFX 0,  1,          fx_whoosh_p,  0,           fx_whoosh_n
SFX 1,  2,          fx_whoosh2_p, 0,           fx_whoosh2_n
SFX 2,  3,          fx_hit_p,     fx_hit_t,    fx_hit_n
SFX 3,  4,          fx_heavy_p,   fx_heavy_t,  fx_heavy_n
SFX 4,  4,          fx_launch_p,  fx_launch_t, fx_launch_n
SFX 5,  2,          0,            fx_bounce_t, fx_bounce_n
SFX 6,  2,          0,            fx_land_t,   fx_land_n
SFX 7,  7,          fx_ko_p,      fx_ko_t,     fx_ko_n
SFX 8,  7,          fx_slam_p,    fx_slam_t,   fx_slam_n
SFX 9,  2 | HOLDS,  fx_charge_p,  0,           fx_charge_n
SFX 10, 3,          0,            fx_crate_t,  fx_crate_n
SFX 11, 3,          fx_pickup_p,  fx_pickup_t, 0
SFX 12, 1,          fx_menu_p,    0,           0
SFX 13, 5,          fx_start_p,   0,           fx_start_n
SFX 14, 5,          fx_fight_p,   fx_fight_t,  fx_fight_n
SFX 15, 1,          fx_pause_p,   0,           0
SFX 16, 2,          fx_whirl_p,   0,           fx_whirl_n
SFX 17, 2,          fx_swing_p,   0,           fx_swing_n
SFX 18, 4,          fx_knock_p,   fx_knock_t,  fx_knock_n
SFX 19, 5,          fx_clang_p,   fx_clang_t,  fx_clang_n
SFX 20, 4,          fx_break_p,   fx_break_t,  fx_break_n
SFX 21, 2,          fx_throw_p,   0,           fx_throw_n
SFX 22, 4,          fx_tick_p,    0,           0
SFX 23, 7,          fx_burst_p,   fx_burst_t,  fx_burst_n
SFX 24, 7,          fx_steam_p,   fx_steam_t,  fx_steam_n
SFX 25, 7,          fx_fest_p,    fx_fest_t,   fx_fest_n
SFX 26, 7,          fx_boom_p,    fx_boom_t,   fx_boom_n
SFX 27, 6,          fx_go_p,      fx_go_t,     0

.segment "RODATA"

snd_sfx_prio:
.repeat NSFX, i
    .byte .ident(.sprintf("_sp%d", i))
.endrepeat
snd_sfx_lo:
.repeat 3, row
.repeat NSFX, i
    .lobytes .ident(.sprintf("_s%d_%d", row, i))
.endrepeat
.endrepeat
snd_sfx_hi:
.repeat 3, row
.repeat NSFX, i
    .hibytes .ident(.sprintf("_s%d_%d", row, i))
.endrepeat
.endrepeat

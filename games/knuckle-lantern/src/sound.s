; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.export _snd_init, _snd_update, _music_play, _sfx_play, _sfx_tick, _snd_pause

.import snd_vol_data, snd_arp_data, snd_pit_data
.import snd_inst_vol, snd_inst_arp, snd_inst_pit, snd_inst_duty, snd_inst_att
.import snd_song_tempo, snd_song_frac, snd_songs
.import snd_sfx_prio, snd_sfx_lo, snd_sfx_hi
.import pc_far_map, pc_far_home

FAR_SOUND    = 1

APU_PULSE1   = $4000
APU_SWEEP1   = $4001
APU_PULSE2   = $4004
APU_SWEEP2   = $4005
APU_TRI      = $4008
APU_TRI_LO   = $400A
APU_TRI_HI   = $400B
APU_NOISE    = $400C
APU_NOISE_LO = $400E
APU_NOISE_HI = $400F
APU_STATUS   = $4015

NCH       = 7
FX_FIRST  = 4
SFX_COUNT = 28
SFX_TICK  = 22
HOLD      = 10
NOT_READ  = $FF
SEQ_MARK  = $80
LEAD_IN   = 4
STEPS     = 12
STEPS_ALL = $7F

CMD_REST  = $60
CMD_TIE   = $61
CMD_JUMP  = $63
CMD_CALL  = $64
CMD_LOOP  = $66
CMD_TRANS = $68

.segment "ZEROPAGE"
ptr:    .res 2
vol:    .res 1
note:   .res 1
plo:    .res 1
phi:    .res 1
budget: .res 1
need:   .res 1

.segment "BSS"
state:
ch_ptrlo:   .res NCH
ch_ptrhi:   .res NCH
ch_wait:    .res NCH
ch_len:     .res NCH
ch_inst:    .res NCH
ch_note:    .res NCH
ch_trans:   .res NCH
ch_vpos:    .res NCH
ch_apos:    .res NCH
ch_ppos:    .res NCH
ch_duty:    .res NCH
ch_att:     .res NCH
ch_next:    .res NCH
ch_lcnt:    .res FX_FIRST
ch_llo:     .res FX_FIRST
ch_lhi:     .res FX_FIRST
ch_ccnt:    .res FX_FIRST
ch_rlo:     .res FX_FIRST
ch_rhi:     .res FX_FIRST
slot_prio:  .res 3
slot_id:    .res 3
slot_hold:  .res 3
hw_hi1:     .res 1
hw_hi2:     .res 1
kick_t:     .res 1
tempo:      .res 1
tempo_frac: .res 1
tick_cnt:   .res 1
tick_acc:   .res 1
paused:     .res 1
fresh:      .res 1
STATE_SIZE = * - state

.segment "RODATA"
; NTSC pulse periods from C1 to B8; the triangle reads them 12 notes higher.
period:
    .word 2047, 2047, 2047, 2047, 2047, 2047, 2047, 2047, 2047, 2033, 1919, 1811
    .word 1709, 1613, 1523, 1437, 1356, 1280, 1208, 1140, 1076, 1016, 959, 905
    .word 854, 806, 761, 718, 678, 640, 604, 570, 538, 507, 479, 452
    .word 427, 403, 380, 359, 338, 319, 301, 284, 268, 253, 239, 225
    .word 213, 201, 189, 179, 169, 159, 150, 142, 134, 126, 119, 112
    .word 106, 100, 94, 89, 84, 79, 75, 70, 66, 63, 59, 56
    .word 52, 49, 47, 44, 41, 39, 37, 35, 33, 31, 29, 27
    .word 26, 24, 23, 21, 20, 19, 18, 17, 16, 15, 14, 13

; Triangle kick periods, the last frame first: about 50, 70, 100 and 160 Hz.
kick_lo:    .lobytes 1118, 798, 558, 348
kick_hi:    .hibytes 1118, 798, 558, 348

bit_of:     .byte $01, $02, $04, $08
not_bit:    .byte $FE, $FD, $FB, $F7
first_due:  .byte 0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3

; The streams and envelopes sit in a far bank that hides $8000-$9FFF while it is read, so the reader stays here.
.assert _snd_init >= $A000, lderror, "the sound code must lie above the far bank window"

_snd_init:
    lda #0
    tax
@clear:
    sta state,x
    inx
    cpx #STATE_SIZE
    bne @clear
    sta need
    lda #NOT_READ
    ldx #NCH - 1
@next:
    sta ch_next,x
    dex
    bpl @next
    sta slot_id
    sta slot_id+1
    sta slot_id+2
    sta hw_hi1
    sta hw_hi2
    lda #1
    sta fresh
    rts

; void __fastcall__ snd_pause(unsigned char on)
_snd_pause:
    sta paused
    tay
    beq @done
    ldx #FX_FIRST
@stop:
    jsr stop_fx
    inx
    cpx #NCH
    bne @stop
@done:
    rts

; void __fastcall__ music_play(unsigned char song)
; The first tick waits a few frames so the streams are read ahead within the per-frame step budget.
_music_play:
    tay
    lda snd_song_tempo,y
    sta tempo
    lda snd_song_frac,y
    sta tempo_frac
    lda #LEAD_IN
    sta tick_cnt
    lda #0
    sta tick_acc
    sta need
    sta kick_t
    tya
    asl a
    asl a
    asl a
    tay
    ldx #0
@chan:
    lda #0
    sta ch_trans,x
    sta ch_vpos,x
    sta ch_apos,x
    sta ch_ppos,x
    sta ch_inst,x
    lda #1
    sta ch_wait,x
    sta ch_len,x
    lda #NOT_READ
    sta ch_next,x
    lda snd_songs,y
    sta ch_ptrlo,x
    lda snd_songs+1,y
    sta ch_ptrhi,x
    beq @silent
    lda need
    ora bit_of,x
    sta need
@silent:
    iny
    iny
    inx
    cpx #FX_FIRST
    bne @chan
    rts

; void __fastcall__ sfx_play(unsigned char id)
; Priority bit 7 marks an effect that keeps going while it is asked for again (the charge).
_sfx_play:
    ldx paused
    bne @done
    sta note
    tay
    lda snd_sfx_prio,y
    sta vol
    bpl @start
    ldx #FX_FIRST
    lda #0
    sta plo
@held:
    lda ch_ptrhi,x
    beq @held_next
    lda slot_id-FX_FIRST,x
    cmp note
    bne @held_next
    lda #HOLD
    sta slot_hold-FX_FIRST,x
    sta plo
@held_next:
    inx
    cpx #NCH
    bne @held
    lda plo                     ; a layer that already ended stays off until the whole effect is asked for anew
    bne @done
@start:
    ldx #FX_FIRST
@slot:
    lda snd_sfx_hi,y
    beq @skip
    lda ch_ptrhi,x
    beq @take
    lda vol
    and #$7F
    cmp slot_prio-FX_FIRST,x
    bcc @skip
@take:
    lda snd_sfx_lo,y
    sta ch_ptrlo,x
    lda snd_sfx_hi,y
    sta ch_ptrhi,x
    lda #1
    sta ch_wait,x
    lda #NOT_READ
    sta ch_next,x
    lda vol
    and #$7F
    sta slot_prio-FX_FIRST,x
    lda note
    sta slot_id-FX_FIRST,x
    lda #0
    sta ch_trans,x
    bit vol
    bpl @timer
    lda #HOLD
@timer:
    sta slot_hold-FX_FIRST,x
@skip:
    tya
    clc
    adc #SFX_COUNT
    tay
    inx
    cpx #NCH
    bne @slot
@done:
    rts

; void __fastcall__ sfx_tick(unsigned char semis)
_sfx_tick:
    pha
    lda #SFX_TICK
    jsr _sfx_play
    pla
    ldx slot_id
    cpx #SFX_TICK
    bne @busy
    sta ch_trans+FX_FIRST
@busy:
    rts

stop_fx:
    lda #0
    sta ch_ptrhi,x
    sta ch_vpos,x
    sta slot_prio-FX_FIRST,x
    sta slot_hold-FX_FIRST,x
    lda #NOT_READ
    sta slot_id-FX_FIRST,x
    rts

; Stream reading has a step budget per frame and resumes where it stopped, so a tick frame mostly just starts
; the notes read ahead; only a note still unread when due is read in full.
_snd_update:
    lda paused
    beq @live
    lda #$30
    sta APU_PULSE1
    sta APU_PULSE2
    sta APU_NOISE
    lda #$80
    sta APU_TRI
    rts
@live:
    lda fresh
    beq @clock
    lda #$08
    sta APU_SWEEP1
    sta APU_SWEEP2
    lda #$0F
    sta APU_STATUS
    lda #$08                    ; the reset wrote the length counters while the channels were off
    sta APU_NOISE_HI
    lda #0
    sta fresh
@clock:
    lda #FAR_SOUND
    jsr pc_far_map
    jsr play
    jmp pc_far_home

play:
    lda #STEPS
    sta budget
    lda tempo
    beq @no_tick
    dec tick_cnt
    beq @tick
@no_tick:
    jmp @effects
@tick:
    lda tick_acc
    clc
    adc tempo_frac
    sta tick_acc
    lda tempo
    adc #0
    sta tick_cnt
    ldx #FX_FIRST - 1
@due:
    lda ch_ptrhi,x
    beq @due_next
    dec ch_wait,x
    bne @due_next
    lda ch_next,x
    bpl @ready
    lda #STEPS_ALL
    sta budget
    jsr parse
    lda #0
    sta budget
    lda ch_next,x
@ready:
    cmp #CMD_REST
    bcs @event
    sta ch_note,x
    ldy ch_inst,x
    lda snd_inst_vol,y
    sta ch_vpos,x
    lda snd_inst_arp,y
    sta ch_apos,x
    lda snd_inst_pit,y
    sta ch_ppos,x
    lda snd_inst_duty,y
    sta ch_duty,x
    cpx #FX_FIRST - 1
    bne @tonal
    sta kick_t                  ; a drum's duty column holds its triangle kick length
@tonal:
    lda snd_inst_att,y
    sta ch_att,x
@hold:
    lda #NOT_READ
    sta ch_next,x
    lda ch_len,x
    sta ch_wait,x
    lda need
    ora bit_of,x
    sta need
    lda budget
    sec
    sbc #3
    sta budget
@due_next:
    dex
    bpl @due
    lda budget
    bpl @effects
    lda #0
    sta budget
    beq @effects
@event:
    cmp #CMD_TIE
    beq @hold
    lda #0
    sta ch_vpos,x
    sta ch_apos,x
    sta ch_ppos,x
    bcc @hold
    sta ch_ptrhi,x
    beq @due_next

@effects:
    ldx #FX_FIRST
@fx:
    lda ch_ptrhi,x
    beq @fx_next
    lda slot_hold-FX_FIRST,x
    beq @fx_due
    dec slot_hold-FX_FIRST,x
    bne @fx_due
    jsr stop_fx
    jmp @fx_next
@fx_due:
    dec ch_wait,x
    bne @fx_next
    lda budget
    beq @fx_later
    bmi @fx_later
    jsr parse
    lda ch_next,x
    bmi @fx_later
    jsr commit
    dec budget
    dec budget
    jmp @fx_next
@fx_later:
    inc ch_wait,x
@fx_next:
    inx
    cpx #NCH
    bne @fx

@ahead:
    lda budget
    beq @runs
    bmi @runs
    lda need
    beq @runs
    tay
    ldx first_due,y
    jsr parse
    jmp @ahead

@runs:
    ldx #0
    jsr run_pulse1
    ldx #FX_FIRST
    lda ch_ptrhi+FX_FIRST
    bne @p2
    ldx #1
@p2:
    jsr run_pulse2
    lda ch_ptrhi+FX_FIRST+1
    beq @tri_music
    lda #0
    sta kick_t
    ldx #FX_FIRST+1
    bne @tri
@tri_music:
    ldy kick_t
    bne @kick
    ldx #2
@tri:
    jsr run_tri
@noise_sel:
    ldx #FX_FIRST+2
    lda ch_ptrhi+FX_FIRST+2
    bne @noise
    ldx #3
@noise:
    jmp run_noise
@kick:
    dec kick_t
    lda #$FF
    sta APU_TRI
    lda kick_lo-1,y
    sta APU_TRI_LO
    lda kick_hi-1,y
    sta APU_TRI_HI
    jmp @noise_sel

commit:
    ldy ch_next,x
    lda #NOT_READ
    sta ch_next,x
    tya
    cmp #CMD_REST
    bcs @event
    sta ch_note,x
    ldy ch_inst,x
    lda snd_inst_vol,y
    sta ch_vpos,x
    lda snd_inst_arp,y
    sta ch_apos,x
    lda snd_inst_pit,y
    sta ch_ppos,x
    lda snd_inst_duty,y
    sta ch_duty,x
    lda snd_inst_att,y
    sta ch_att,x
@hold:
    lda ch_len,x
    sta ch_wait,x
    rts
@event:
    cmp #CMD_TIE
    beq @hold
    lda #0
    sta ch_vpos,x
    sta ch_apos,x
    sta ch_ppos,x
    bcc @hold
    jmp stop_fx

; A read costs two steps, each byte one and a flow command three; when the steps run out the read stops between bytes.
parse:
    dec budget
    dec budget
    lda ch_ptrlo,x
    sta ptr
    lda ch_ptrhi,x
    sta ptr+1
    ldy #0
next_byte:
    dec budget
    bmi @suspend
    lda (ptr),y
    iny
    cmp #CMD_REST
    bcc @note
    cmp #$80
    bcc @command
    cmp #$C0
    bcs @inst
    sbc #$7E                    ; carry is clear: $80-$BF give lengths 1-64
    sta ch_len,x
    bne next_byte
@inst:
    and #$3F
    sta ch_inst,x
    bpl next_byte
@suspend:
    lda #0
    sta budget
    beq @save
@note:
    cpx #FX_FIRST - 1
    beq @drum
    cpx #NCH - 1
    beq @drum
    clc
    adc ch_trans,x
    jmp @event
@drum:
    sta ch_inst,x               ; a noise note names its drum
    lda #0
@event:
    sta ch_next,x
    cpx #FX_FIRST
    bcs @save
    lda need
    and not_bit,x
    sta need
@save:
    tya
    clc
    adc ptr
    sta ch_ptrlo,x
    lda ptr+1
    adc #0
    sta ch_ptrhi,x
    rts
@command:
    cmp #CMD_JUMP
    bcc @event
    dec budget
    dec budget
    cmp #CMD_CALL
    bcc @jump
    beq @call
    cmp #CMD_LOOP
    bcc @ret
    beq @loop
    cmp #CMD_TRANS
    bcc @next
    lda (ptr),y
    iny
    sta ch_trans,x
    jmp next_byte
@call:
    lda (ptr),y
    iny
    sta ch_ccnt,x
    tya
    clc
    adc ptr
    sta ch_rlo,x
    lda ptr+1
    adc #0
    sta ch_rhi,x
@jump:
    lda (ptr),y
    pha
    iny
    lda (ptr),y
    sta ptr+1
    pla
    sta ptr
    ldy #0
    jmp next_byte
@ret:
    lda ch_rlo,x
    sta ptr
    lda ch_rhi,x
    sta ptr+1
    ldy #0
    dec ch_ccnt,x
    bne @jump
    ldy #2
    jmp next_byte
@loop:
    lda (ptr),y
    iny
    sta ch_lcnt,x
    tya
    clc
    adc ptr
    sta ch_llo,x
    lda ptr+1
    adc #0
    sta ch_lhi,x
    jmp next_byte
@next:
    dec ch_lcnt,x
    beq @out
    lda ch_llo,x
    sta ptr
    lda ch_lhi,x
    sta ptr+1
    ldy #0
@out:
    jmp next_byte

.macro VOLUME
    .local got, loud
    ldy ch_vpos,x
    inc ch_vpos,x
    lda snd_vol_data,y
    bpl got
    lda snd_vol_data+1,y
    sta ch_vpos,x
    tay
    inc ch_vpos,x
    lda snd_vol_data,y
got:
    sec
    sbc ch_att,x
    bcs loud
    lda #0
loud:
.endmacro

.macro NOTE_INDEX
    .local plain, got, done
    ldy ch_apos,x
    beq plain
    inc ch_apos,x
    lda snd_arp_data,y
    cmp #SEQ_MARK
    bne got
    lda snd_arp_data+1,y
    sta ch_apos,x
    tay
    inc ch_apos,x
    lda snd_arp_data,y
got:
    clc
    adc ch_note,x
    jmp done
plain:
    lda ch_note,x
done:
.endmacro

; After cmp #SEQ_MARK the N flag is set for a positive offset, so both paths test it the same way.
.macro BEND
    .local got, up, done
    inc ch_ppos,x
    lda snd_pit_data,y
    cmp #SEQ_MARK
    bne got
    lda snd_pit_data+1,y
    sta ch_ppos,x
    tay
    inc ch_ppos,x
    lda snd_pit_data,y
    cmp #SEQ_MARK
got:
    bmi up
    clc
    adc plo
    sta plo
    bcs done
    dec phi
    bcc done
up:
    clc
    adc plo
    sta plo
    bcc done
    inc phi
done:
.endmacro

; Rewriting a pulse's high period byte restarts its waveform and clicks, so it is written only when it changes.
.macro RUN_PULSE reg, cache
    .local bent, high, same
    VOLUME
    ora ch_duty,x
    sta reg
    NOTE_INDEX
    asl a
    tay
    lda ch_ppos,x
    bne bent
    lda period,y
    sta reg+2
    lda period+1,y
    jmp high
bent:
    lda period,y
    sta plo
    lda period+1,y
    sta phi
    ldy ch_ppos,x
    BEND
    lda plo
    sta reg+2
    lda phi
high:
    cmp cache
    beq same
    sta cache
    ora #$08
    sta reg+3
same:
    rts
.endmacro

run_pulse1:
    RUN_PULSE APU_PULSE1, hw_hi1

run_pulse2:
    RUN_PULSE APU_PULSE2, hw_hi2

run_tri:
    VOLUME
    beq @off
    lda #$FF
    bne @on
@off:
    lda #$80
@on:
    sta APU_TRI
    NOTE_INDEX
    clc
    adc #12
    asl a
    tay
    lda ch_ppos,x
    bne @bent
    lda period,y
    sta APU_TRI_LO
    lda period+1,y
    sta APU_TRI_HI
    rts
@bent:
    lda period,y
    sta plo
    lda period+1,y
    sta phi
    ldy ch_ppos,x
    BEND
    lda plo
    sta APU_TRI_LO
    lda phi
    sta APU_TRI_HI
    rts

run_noise:
    VOLUME
    ora #$30
    sta APU_NOISE
    NOTE_INDEX
    cmp #$10
    and #$0F
    bcc @white
    ora #$80
@white:
    sta APU_NOISE_LO
    rts

; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "engine.inc"

.export _snd_init, _snd_update, _music_play, _sfx_play, _snd_pause

.import snd_vol_data, snd_arp_data, snd_pit_data
.import snd_inst_vol, snd_inst_arp, snd_inst_pit, snd_inst_tone
.import snd_song_lo, snd_song_hi, snd_stream_lo, snd_stream_hi
.import snd_period, snd_kick_lo, snd_kick_hi
.import snd_sfx_use, snd_sfx_first
.import pc_far_map, pc_far_home

FAR_SOUND    = 2

APU          = $4000
APU_NOISE_HI = $400F
APU_STATUS   = $4015
HW_PULSE1    = 0
HW_PULSE2    = 4
HW_TRI       = 8
HW_NOISE     = 12

NCH       = 7
FX_FIRST  = 4
DRUMS     = 3
FX_DRUMS  = 6
SLOTS     = NCH - FX_FIRST
OCTAVE    = 12
NOISES    = 72                  ; the first noise colour in snd_period, after six octaves
NOT_READ  = $FF
SEQ_MARK  = $80
STAY      = $40
LEVEL     = $0F
SOUNDING  = $10
LEAD_IN   = 7
STEPS     = 13
LEAST     = 4                   ; with fewer steps left, parse would stop before it had read anything of use
HURRY     = 3
STRENGTH  = $1F
ASKED     = $80
ROW_POPS  = 2
ROW_TOP   = 4

CMD_REST  = $60
CMD_TIE   = $61
CMD_JUMP  = $63
CMD_CALL  = $64
CMD_TRANS = $68
CMD_IF    = $6A
CMD_LOOK  = $6B

.assert SFX_POP = 0, error, "sfx_play takes number 0 for the shot"

.segment "ZEROPAGE"
ptr:    .res 2
plo:    .res 1
phi:    .res 1
hw:     .res 1
budget: .res 1
need:   .res 1

.segment "XBSS"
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
ch_tone:    .res NCH
ch_next:    .res NCH
ch_key:     .res FX_FIRST
ch_late:    .res NCH
ch_ccnt:    .res FX_FIRST + FX_FIRST
ch_rlo:     .res FX_FIRST + FX_FIRST
ch_rhi:     .res FX_FIRST + FX_FIRST
slot_prio:  .res SLOTS
slot_new:   .res SLOTS
hw_hi:      .res HW_NOISE + 1
kick_t:     .res 1
tempo:      .res 1
tempo_frac: .res 1
tick_cnt:   .res 1
tick_acc:   .res 1
tick_half:  .res 1
paused:     .res 1
song_new:   .res 1
pops:       .res 1
bloom_step: .res 1
gate_seen:  .res 1
gate_read:  .res 1
STATE_SIZE = * - state

.segment "RODATA"
bloom_scale: .byte 0, 2, 4, 7, 9

.segment "CODE"

; void snd_init(void)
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
    sta hw_hi+HW_PULSE1
    sta hw_hi+HW_PULSE2
    sta hw_hi+HW_TRI
    lda #$08
    sta APU+HW_PULSE1+1
    sta APU+HW_PULSE2+1
    lda #$0F
    sta APU_STATUS
    lda #$08                    ; the length counters take a value only while the channels are on
    sta APU_NOISE_HI
    rts

; void snd_update(void)
_snd_update:
    lda paused
    bne hush
    jmp run_all

; void __fastcall__ music_play(unsigned char song)
_music_play:
    ldy #0
    cmp #SONG_LAWN
    beq @keep
    cmp #SONG_LOST
    beq @keep
    sty gate_seen
@keep:
    ora #ASKED
    sta song_new

; A load may follow without a call of snd_update, and a held note would drone through it.
hush:
    lda #$30
    sta APU+HW_PULSE1
    sta APU+HW_PULSE2
    sta APU+HW_NOISE
    lda #$80
    sta APU+HW_TRI
    rts

; void __fastcall__ snd_pause(unsigned char on)
_snd_pause:
    sta paused
    tay
    beq @done
    lda #0
    ldx #SLOTS - 1
@stop:
    sta ch_ptrhi+FX_FIRST,x
    sta ch_vpos+FX_FIRST,x
    sta slot_prio,x
    sta slot_new,x
    dex
    bpl @stop
@done:
    rts

; void __fastcall__ sfx_play(unsigned char id)
_sfx_play:
    ldy paused
    bne @done
    tay
    beq @pop
    cmp #SFX_BLOOM
    beq @bloom
    cmp #SFX_GATE
    bne @plain
    sta gate_seen
@plain:
    lda #0
    beq @start
@pop:
    inc pops
    lda pops
    and #$01
    asl a
    bpl @start
@bloom:
    ldx bloom_step
    lda pops
    cmp #ROW_POPS + 1
    lda #0
    sta pops
    bcc @row
    tax
@row:
    lda bloom_scale,x
    cpx #ROW_TOP
    beq @top
    inx
@top:
    stx bloom_step
@start:
    sta plo
    lda snd_sfx_first,y
    sta ptr
    lda snd_sfx_use,y           ; the three high bits: pulse, triangle, noise
    sta ptr+1
    and #STRENGTH
    sta phi
    ldx #0
@slot:
    asl ptr+1
    bcc @next
    inc ptr
    lda phi
    cmp slot_prio,x
    bcc @next
    sta slot_prio,x
    lda ptr
    sta slot_new,x
    lda plo
    cpx #1
    bne @trans
    adc #OCTAVE - 1             ; carry is set: the triangle sounds an octave below a pulse of the same period
@trans:
    sta ch_trans+FX_FIRST,x
@next:
    inx
    cpx #SLOTS
    bne @slot
@done:
    rts

; All sound data waits in a far bank that hides $8000-$9FFF while it is read, so its readers stand here.
.segment "FIXED"

bit_of:     .byte $01, $02, $04, $08
not_bit:    .byte $FE, $FD, $FB, $F7
first_due:  .byte 0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3

; A tick is spread over two frames: bass and drums in the first, both pulses in the second.
; Reading ahead has a budget of steps and resumes where it stopped, so those frames mostly start notes already read.
run_all:
    lda #FAR_SOUND
    jsr pc_far_map
    lda #STEPS
    sta budget
    ldy song_new
    beq @clock
    jsr start_song
    lda #0
    sta budget
@clock:
    lda tempo
    beq @effects
    ldx tick_half
    bne @pair
    dec tick_cnt
    bne @effects
    clc
    lda tick_acc
    adc tempo_frac
    sta tick_acc
    lda tempo
    adc #0
    sta tick_cnt
    ldx #3
    stx tick_half
    bne @due
@pair:
    dec tick_cnt
    ldx #0
    stx tick_half
    inx
@due:
    lda ch_ptrhi,x
    beq @due_next
    dec ch_wait,x
    bne @due_next
    lda ch_next,x
    bpl @ready
    inc ch_late,x               ; not read yet, under a hail of effects: it starts a tick late and ends in time
    inc ch_wait,x
    bne @due_next
@ready:
    jsr commit
    lda ch_ptrhi,x
    beq @due_next
    lda need
    ora bit_of,x
    sta need
    lda budget
    sec
    sbc #4
    sta budget
@due_next:
    txa
    lsr a
    dex
    bcs @due

@effects:
    lda tick_cnt
    cmp #HURRY
    bcs @fx_start
    jsr ahead                   ; the next tick is near: the song reads first, so an effect starts a frame or two later
@fx_start:
    ldx #FX_FIRST
@fx:
    ldy slot_new-FX_FIRST,x
    beq @fx_old
    lda snd_stream_lo-1,y
    sta ch_ptrlo,x
    lda snd_stream_hi-1,y
    sta ch_ptrhi,x
    lda #0
    sta slot_new-FX_FIRST,x
    lda #NOT_READ
    sta ch_next,x
    bne @fx_due
@fx_old:
    lda ch_ptrhi,x
    beq @fx_next
    dec ch_wait,x
    bne @fx_next
@fx_due:
    lda budget
    sec
    sbc #LEAST
    bmi @fx_later
    jsr parse
    lda ch_next,x
    bmi @fx_later
    jsr commit
    lda budget
    sec
    sbc #5
    sta budget
    jmp @fx_next
@fx_later:
    lda #1
    sta ch_wait,x
@fx_next:
    inx
    cpx #NCH
    bne @fx
    jsr ahead

    ldx #0
    ldy #HW_PULSE1
    jsr run
    ldx #FX_FIRST
    lda ch_ptrhi+FX_FIRST
    bne @pulse2
    ldx #1
@pulse2:
    ldy #HW_PULSE2
    jsr run
    ldx #FX_FIRST+1
    lda ch_ptrhi+FX_FIRST+1
    beq @bass
    lda #0
    sta kick_t
    beq @tri
@bass:
    ldx #2
    ldy kick_t
    beq @tri
    dec kick_t
    lda #$FF
    sta APU+HW_TRI
    lda snd_kick_lo-1,y
    sta APU+HW_TRI+2
    lda snd_kick_hi-1,y
    sta hw_hi+HW_TRI
    sta APU+HW_TRI+3
    jmp @noise
@tri:
    ldy #HW_TRI
    jsr run
@noise:
    ldx #FX_DRUMS
    lda ch_ptrhi+FX_DRUMS
    bne @drums
    ldx #DRUMS
@drums:
    ldy #HW_NOISE
    jsr run
    jmp pc_far_home

ahead:
    lda budget
    sec
    sbc #LEAST
    bmi @done
    ldy need
    beq @done
    ldx first_due,y
    jsr parse
    jmp ahead
@done:
    rts

; Y = the song, ASKED set.
start_song:
    lda snd_song_lo-ASKED,y
    sta ptr
    lda snd_song_hi-ASKED,y
    sta ptr+1
    ldy #0
    sty song_new
    sty need
    sty kick_t
    sty tick_acc
    sty tick_half
    lda gate_seen
    sta gate_read
    lda (ptr),y
    sta tempo
    iny
    lda (ptr),y
    sta tempo_frac
    lda #LEAD_IN
    sta tick_cnt
    ldx #0
@chan:
    lda #0
    sta ch_vpos,x
    sta ch_trans,x
    sta ch_key,x
    sta ch_late,x
    sta ch_ccnt,x
    sta ch_ccnt+FX_FIRST,x
    lda #1
    sta ch_wait,x
    lda #NOT_READ
    sta ch_next,x
    iny
    lda (ptr),y
    sta ch_ptrlo,x
    iny
    lda (ptr),y
    sta ch_ptrhi,x
    beq @silent
    lda need
    ora bit_of,x
    sta need
@silent:
    inx
    cpx #FX_FIRST
    bne @chan
    lda #OCTAVE
    sta ch_trans+2
    rts

; Starts what parse read for voice X.
commit:
    lda ch_next,x
    cmp #CMD_REST
    bcs @event
    sta ch_note,x
    ldy ch_inst,x
    lda snd_inst_vol,y
    sta ch_vpos,x
    lda snd_inst_arp,y
    sta ch_apos,x
    lda snd_inst_tone,y
    sta ch_tone,x
    lda snd_inst_pit,y
    cpx #DRUMS
    beq @drum                   ; a drum's pitch column holds the frames of skin drum played under it
    sta ch_ppos,x
@hold:
    lda #NOT_READ
    sta ch_next,x
    lda ch_late,x
    bne @owing
    lda ch_len,x
    sta ch_wait,x
    rts
@owing:
    lda ch_len,x
    sec
    sbc ch_late,x
    beq @short
    bcc @short
    sta ch_wait,x
    lda #0
    sta ch_late,x
    rts
@short:
    eor #$FF                    ; what is still owed after a wait of one tick
    clc
    adc #2
    sta ch_late,x
    lda #1
    sta ch_wait,x
    rts
@drum:
    sta kick_t
    bcs @hold
@event:
    beq @rest
    cmp #CMD_TIE
    beq @hold
    lda #0
    sta ch_ptrhi,x
    cpx #FX_FIRST
    bcc @rest
    sta slot_prio-FX_FIRST,x
@rest:
    lda #0
    sta ch_vpos,x
    beq @hold

; Reads voice X up to its next note, rest, tie or end, or until the steps run out between two bytes.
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
    cpx #DRUMS
    beq @drum
    cpx #FX_DRUMS
    beq @drum
    clc
    adc ch_trans,x
    jmp @event
@drum:
    sta ch_inst,x               ; a noise note names its drum
    lda #NOISES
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
    cmp #CMD_TRANS
    bcc @ret
    beq @trans
    cmp #CMD_IF
    bcc @tempo
    beq @if
    cmp #CMD_LOOK
    bne @key
    lda gate_seen
    sta gate_read
    jmp next_byte
@key:
    lda (ptr),y
    iny
    sta ch_key,x
    sta ch_trans,x
    jmp next_byte
@if:
    lda gate_read
    bne @jump
    iny
    iny
    jmp next_byte
@tempo:
    lda (ptr),y
    iny
    sta tempo
    lda (ptr),y
    iny
    sta tempo_frac
    jmp next_byte
@trans:
    lda (ptr),y
    iny
    clc
    adc ch_key,x
    sta ch_trans,x
    jmp next_byte
@call:
    lda ch_ccnt,x
    beq @outer
    inx                         ; a pattern may call one more: its way back stands four places on
    inx
    inx
    inx
@outer:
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
@again:
    txa
    and #$03
    tax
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
    lda ch_ccnt+FX_FIRST,x
    beq @back
    inx
    inx
    inx
    inx
@back:
    lda ch_rlo,x
    sta ptr
    lda ch_rhi,x
    sta ptr+1
    ldy #0
    dec ch_ccnt,x
    bne @again
    txa
    and #$03
    tax
    ldy #2
    jmp next_byte

; One frame of voice X on the channel whose registers start at APU + Y.
run:
    sty hw
    ldy ch_vpos,x
    lda snd_vol_data,y
    cmp #STAY
    bcs @stay
    inc ch_vpos,x
@level:
    adc ch_tone,x               ; carry is clear; a level under the voice's own cut borrows from SOUNDING
    tay
    and #SOUNDING
    beq @silent
    tya
    ldy hw
    sta APU,y
    ldy ch_apos,x
    beq @plain
    inc ch_apos,x
    lda snd_arp_data,y
    cmp #SEQ_MARK
    beq @arp_mark
@step:
    clc
    adc ch_note,x
    jmp @pitch
@stay:
    and #LEVEL
    clc
    bcc @level
@silent:
    ldy hw
    lda #$30
    cpy #HW_TRI
    bne @off
    lda #$80
@off:
    sta APU,y
    rts
@arp_mark:
    lda snd_arp_data+1,y
    sta ch_apos,x
    beq @fold
    tay
    inc ch_apos,x
    lda snd_arp_data,y
    jmp @step
@fold:
    lda snd_arp_data-1,y        ; the last step becomes the note itself, which costs nothing from now on
    clc
    adc ch_note,x
    sta ch_note,x
@plain:
    lda ch_note,x
@pitch:
    asl a
    tay
    lda snd_period,y
    sta plo
    lda ch_ppos,x
    bne @bent
    lda snd_period+1,y
@write:
    ldy hw
    cmp hw_hi,y
    beq @same                   ; writing it again restarts a pulse and clicks
    sta hw_hi,y
    ora #$08
    sta APU+3,y
@same:
    lda plo
    sta APU+2,y
    rts
@bent:
    lda snd_period+1,y
    sta phi
    ldy ch_ppos,x
    inc ch_ppos,x
    lda snd_pit_data,y
    cmp #SEQ_MARK
    bne @bend
    lda snd_pit_data+1,y
    sta ch_ppos,x
    beq @straight
    tay
    inc ch_ppos,x
    lda snd_pit_data,y
    cmp #SEQ_MARK               ; sets the sign flag for an offset of 0 or more, as the test above did
@bend:
    bmi @flat
    clc
    adc plo
    sta plo
    bcs @straight
    dec phi
    bcc @straight
@flat:
    clc
    adc plo
    sta plo
    bcc @straight
    inc phi
@straight:
    lda phi
    jmp @write

; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; The Cat's paw and tail as solids in the field's own tiles. cat.c puts the blocks there; here they only move.

.include "defs.inc"

.export _live_cat

.import _solid_paw, _solid_tail, _step_phase
.importzp _cat_fight, _cat_state, _cat_way

CHANNEL      = $4110
MODEL        = $4111
POSE         = $4112
YAW          = $4113
TIP          = $4114
ROLL         = $4115
TALL         = $4117

ON_PAW       = 13               ; the channels, in the order of art/stacks.mjs
ON_TAIL      = 14

RAISED       = 176
LANDING      = 8                ; steps of two frames
LIFTS        = 3
TWIST        = 8
MIRRORED     = 128

.segment "BSS"
was:            .res 1
since:          .res 1          ; frames in this state, up to 255
twist:          .res 1          ; how far the tail has turned round its own axis

.segment "RODATA"
press:          .byte 72, 68, 80, 96, 112, 124, 132, 128
lift:           .byte 144, 160, RAISED
; Few angles, so that the host soon has all the pictures. knead begins at its fifth.
knead:          .byte 0, <-4, <-8, <-4, 0, 4, 8, 4
shake:          .byte 0, 8, 0, <-8

.segment "CODE"
; void live_cat(void)
_live_cat:
    lda _cat_state
    ldx since
    cmp was
    beq @same
    sta was
    ldx #$ff
@same:
    inx
    beq @long
    stx since
@long:
    ldx #ON_PAW
    ldy _solid_paw
    lda _cat_fight
    cmp #FIGHT_TAIL
    bne @part
    inx
    ldy _solid_tail
@part:
    stx CHANNEL
    sty MODEL
    ldy _step_phase
    sty POSE
    cmp #FIGHT_TAIL
    beq tail

    lda _cat_state
    cmp #CS_HOLD
    beq @hold
    cmp #CS_JERK
    beq @jerk
    cmp #CS_LEAVE
    beq @leave
    lda #RAISED
    bne @tall
@hold:
    lda since
    lsr a
    tax
    cpx #LANDING
    bcs @knead
    lda press,x
    bne @tall
@knead:
    jsr kneading
    bcc @roll
@jerk:
    jsr shaking
@roll:
    sta ROLL
    rts
@leave:
    lda since
    lsr a
    tax
    cpx #LIFTS
    bcc @lift
    ldx #LIFTS - 1
@lift:
    lda lift,x
@tall:
    sta TALL
    rts

tail:
    lda _cat_way
    cmp #DIR_LEFT
    bne @ahead
    lda #MIRRORED
    sta YAW
@ahead:
    lda _cat_state
    cmp #CS_HOLD
    beq @hold
    cmp #CS_JERK
    beq @jerk
    lda since
    lsr a
    lda #$00
    bcs @turn
    ldx _cat_state
    cpx #CS_REACH
    beq @on
    cpx #CS_LEAVE
    bne @turn
    lda #<-TWIST
    bne @turn
@on:
    lda #TWIST
@turn:
    clc
    adc twist
    sta twist
    sta TIP
    rts
@hold:
    jsr kneading
    bcc @sway
@jerk:
    jsr shaking
@sway:
    clc
    adc twist
    sta TIP
    rts

; Both give an angle in A, and carry clear.
kneading:
    lda since
    lsr a
    lsr a
    and #$07
    tax
    lda knead,x
    clc
    rts
shaking:
    lda since
    lsr a
    and #$03
    tax
    lda shake,x
    clc
    rts

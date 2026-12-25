; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; The pot and the enemies as solids that the host turns. Only the drawing asks this file; the game never reads it.

.include "defs.inc"

.export _live_ready, live_reset, live_foe, live_moth, live_pot, model_of, glide_to
.export _live_yaw, _live_kick
.exportzp _live, attr, feet

.import stand, _rep_n
.importzp _pc_frames, _pc_link
.import _m_kind, _m_x, _m_y, _m_dir, _m_state, _m_frame, _m_timer, _m_speed

LINK_CAPS    = $4103
CAP_SOLIDS   = $10
SOLIDS_FROM  = 4                ; the first Link version that can

CHANNEL      = $4110            ; that of a mover has the mover's number: art/stacks.mjs keeps this order
MODEL        = $4111
POSE         = $4112
YAW          = $4113
TIP          = $4114
ROLL         = $4115
TALL         = $4117
CRUMBLE      = $411a

GLIDE        = 16
CROWD        = 4
SQUASH_TIME  = 8
POT_MODEL    = 1
POT_LID_UP   = 4                ; the pose
BURST_TIME   = 90
CROUCHED     = 100              ; how tall a frog is before it leaps
MIDDLE       = 3                ; from a mover's middle down to its feet
LOW          = 7
PAL_RED      = 1
PAL_BRASS    = 2
MOTH_MODEL   = 3

.segment "ZEROPAGE"
_live:          .res 1
attr:           .res 1
feet:           .res 1          ; from a mover's middle down to where its solid stands

.segment "BSS"
_live_yaw:      .res MOVERS
was:            .res MOVERS     ; the state in the last frame
squash:         .res MOVERS
_live_kick:     .res 1          ; frames since the pot fired, counted down
many:           .res 1          ; solid enemies in this frame
rest:           .res 1          ; 1 or 3: they move every second frame, or every fourth in a crowd; $ff: not in a busy frame

.segment "RODATA"
; Every angle is a multiple of 4: the host keeps the pictures that it has drawn, and few angles come back often.
yaw_of:         .byte 216, 8, 40, 128, 8
FROG_LEANS      = * - yaw_of
                .byte 244, 0, 12, 252, 0
; A snail always shows the side that it showed last: from the front it is a post, and turned more than 4 it is too wide.
SNAIL_RIGHT     = * - yaw_of
                .byte 188, 196, 68, 192, 188
SNAIL_LEFT      = * - yaw_of
                .byte 188, 60, 68, 64, 68
; As the flat one flies.
moth_yaw:       .byte 160, 128, 96, 128, 128
; A crab goes sideways: it looks at the viewer and only sways.
sway:           .byte 0, 4, 12, 16, 16, 16, 12, 4, 0, <-4, <-12, <-16, <-16, <-16, <-12, <-4
tall_of:        .byte 128, 122, 112, 102, 94, 90, 96, 110
; By the frames that are left of a fall.
fall_tip:       .byte 160, 140, 120, 100, 80, 60, 40, 20, 0
fall_crumble:   .byte 230, 200, 160, 120, 80, 40, 0, 0, 0
; In the order of the K_ numbers. 0: it walks or flies flat; of those, only a beaten moth is a solid.
; head_of: six bytes a model.
model_of:       .byte 0, 2, 0, 0, 0, 4, 5, 6
head_of:        .byte 0, 6, 0, 12, 0, 18, 24, 30
palette_of:     .byte 0, PAL_RED, 0, PAL_BRASS, 0, PAL_BRASS, PAL_BRASS, PAL_RED
; Those that show their front or their side stand as low as the flat ones.
feet_of:        .byte 0, MIDDLE, 0, MIDDLE, 0, LOW, LOW, MIDDLE

.segment "CODE"

; unsigned char live_ready(void)
_live_ready:
    ldx #$00
    lda _pc_link
    cmp #SOLIDS_FROM
    lda #$00
    bcc @none
    lda LINK_CAPS
    and #CAP_SOLIDS
@none:
    rts

; A = 0, at the start of a stage: no channel holds an enemy of it.
live_reset:
    ldx #MOVERS - 1
@one:
    sta was,x
    dex
    bpl @one
    rts

; X = mover: turns it a step towards the way it goes. Keeps X.
glide:
    ldy _m_dir,x
glide_to:                       ; the way in Y
    lda yaw_of,y
    sec
    sbc _live_yaw,x
    beq @done
    bmi @back
    cmp #GLIDE + 1
    bcc @there
    lda _live_yaw,x
    adc #GLIDE - 1              ; carry is set
    sta _live_yaw,x
    rts
@back:
    cmp #<-GLIDE
    bcs @there
    lda _live_yaw,x
    sbc #GLIDE - 1              ; carry is clear
    sta _live_yaw,x
    rts
@there:
    lda yaw_of,y
    sta _live_yaw,x
@done:
    rts

; X = mover: presses it flat for a moment when its state changes. Keeps X.
spring:
    lda _m_state,x
    cmp was,x
    beq @same
    sta was,x
    lda #SQUASH_TIME - 1
    sta squash,x
@same:
    ldy squash,x
    beq @done
    dec squash,x
    lda tall_of,y
    sta TALL
@done:
    rts

; X = a beaten moth, also in id: until now it was flat. Carry set: it was left out.
live_moth:
    stx CHANNEL
    lda #MOTH_MODEL
    sta MODEL
    ldy _m_dir,x
    lda moth_yaw,y
falls:
    sta YAW
    ldy _m_timer,x
    lda fall_tip,y
    sta TIP
    lda fall_crumble,y
    sta CRUMBLE
    jmp set_down

; X = an enemy, also in id. Carry set: it was left out.
live_foe:
    stx CHANNEL
    lda _m_state,x
    cmp #MS_ENTER
    bne @known_one
    cmp was,x                   ; its channel may still hold the enemy before it
    bne @fresh
@known_one:
    inc many
    lda many
    eor _pc_frames
    and rest
    beq @fresh
    jmp set_down

@fresh:
    ldy _m_kind,x
    lda model_of,y
    sta MODEL
    lda _m_frame,x
    cmp #FR_SPECIAL
    bcc @walks
    beq @special
    lda _live_yaw,x
    jmp falls
@special:
    lda _pc_frames
    lsr a
    lsr a
    cpy #K_PINCER
    beq @claws
    lda #2
    cpy #K_FROG
    bne @posed
    lda #CROUCHED
    sta TALL
    lda #0
    beq @posed
@walks:
    cpy #K_FROG
    beq @hops
    cpy #K_PINCER
    beq @sways
    lda _m_x,x
    eor _m_y,x
    lsr a
    lsr a
    and #$01
    bpl @posed
@sways:
    lda _m_x,x
    clc
    adc _m_y,x
    lsr a
    pha
    and #$0f
    tay
    lda sway,y
    sta _live_yaw,x
    pla
    lsr a
@claws:
    and #$03
    sta POSE
    jmp @turned
@hops:
    lda _m_state,x
    cmp #MS_HOP
    beq @leaps
    lda #0
    beq @posed
@leaps:
    lda #1
@posed:
    sta POSE
    cpy #K_SNAIL
    ldy _m_dir,x
    bcc @way
    bne @frog
    lda _live_yaw,x
    bmi @right
    tya
    adc #SNAIL_LEFT - 1         ; carry is set
    bne @row
@right:
    tya
    adc #SNAIL_RIGHT - 1
    bne @row
@frog:
    tya
    adc #FROG_LEANS - 1
@row:
    tay
@way:
    lda _m_state,x
    cmp was,x
    beq @known
    cmp #MS_ENTER
    bne @known
    lda yaw_of,y
    sta _live_yaw,x
@known:
    jsr glide_to
@turned:
    lda _live_yaw,x
    sta YAW
    jsr spring

set_down:
    ldy _m_kind,x
    lda palette_of,y
    sta attr
    lda feet_of,y
    sta feet
    lda head_of,y
    tay
    jmp stand

; X = the pot.
live_pot:
    lda many
    cmp #CROWD
    lda #$01
    bcc @few
    lda #$03
@few:
    ldy _rep_n
    beq @calm
    lda #$ff
@calm:
    sta rest
    lda #$00
    sta many
    stx CHANNEL
    cpy #$01
    bcs @stand
    lda #POT_MODEL
    sta MODEL
    lda _m_frame,x
    cmp #POT_BURST
    bcs @burst
    jsr glide
    lda _live_yaw,x
    sta YAW
    jsr spring
    lda _live_kick
    beq @rolls
    dec _live_kick
    tay
    lda tall_of,y
    sta TALL
    lda #POT_LID_UP
    bne @posed
@rolls:
    lda _m_speed,x
    beq @posed
    lda _m_x,x
    clc
    adc _m_y,x
    lsr a
    lsr a
    and #$03
@posed:
    sta POSE
    jmp @stand
@burst:
    lda #BURST_TIME
    sec
    sbc _m_timer,x
    tay
    asl a
    asl a
    sta TIP
    asl a
    sta ROLL
    tya
    cmp #60
    bcc @breaks
    lda #60
@breaks:
    asl a
    asl a
    sta CRUMBLE
    lda _live_yaw,x
    sta YAW
@stand:
    lda #MIDDLE
    sta feet
    ldy #$00
    sty attr
    jmp stand

; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; The live solids of the stages: what hangs in the street, and the landmarks of the others.

.include "live.inc"
.include "gfx_bg.inc"

.export stage_open, stage_tick
.import swung, _stage, _scn_block, _rnd_shake, scn_shift
.import arm_who, solid_left, solid_drop, broken
.import _solid_sign_bun, _solid_little, _solid_carousel
.import _solid_pin, _solid_pan, _solid_pin_held, _solid_pan_held, _solid_shock, _solid_crate, _solid_bomb
.import _solid_post_street, _solid_post_roofs, _solid_post_bridge, _solid_post_gate
.importzp scn_off, _pc_frames
.importzp ptr1, tmp1, tmp2, tmp3, tmp4

PPU_STATUS = $2002
PPU_ADDR   = $2006
PPU_DATA   = $2007

ROOF_BAND  = 1
IDLE_SWING = 2
LAMP_SIZE  = 120
JOLT       = 5
NO_MARK    = $ff

.segment "XBSS"
jolt:     .res 1                ; how much wider everything swings after the ground shook
turn:     .res 1
beat:     .res 1                ; a fourth of the ticks; the landmarks move by it

.segment "FAR1"

.include "gfx_live_bg.inc"

; What a fight draws as sprites, in the order of live_props.s, which cannot read this bank.
solid_lo:
    .lobytes _solid_pin, _solid_pan, _solid_pin_held, _solid_pan_held, _solid_shock, _solid_crate, _solid_bomb
    .assert * - solid_lo = SOLIDS, error, "live.inc counts the solids differently"
solid_hi:
    .hibytes _solid_pin, _solid_pan, _solid_pin_held, _solid_pan_held, _solid_shock, _solid_crate, _solid_bomb
posts:
    .addr _solid_post_street, _solid_post_roofs, _solid_post_bridge, _solid_post_gate

measure:
    ldy #H_LEFT
    lda (ptr1),y
    sta solid_left,x
    ldy #H_DROP
    lda (ptr1),y
    sta solid_drop,x
    dex
    rts

; Screen off: turns the cells of the boxes to the numbers that only PocketCart shows.
stage_open:
    lda _stage
    asl a
    tay
    lda posts,y
    sta ptr1
    lda posts+1,y
    sta ptr1+1
    ldx #POST
    jsr measure
@solid:
    lda solid_lo,x
    sta ptr1
    lda solid_hi,x
    sta ptr1+1
    jsr measure
    bpl @solid
    stx arm_who
    stx arm_who+1
    lda #$00
    sta jolt
    sta broken
    lda _stage
    asl a
    tay
    lda live_boxes+1,y
    beq @none
    sta ptr1+1
    lda live_boxes,y
    sta ptr1
    lda PPU_STATUS
    ldy #$00
@run:
    lda (ptr1),y
    beq @banner
    sta PPU_ADDR
    iny
    lda (ptr1),y
    sta PPU_ADDR
    iny
    lda (ptr1),y
    tax
    iny
@cell:
    lda (ptr1),y
    sta PPU_DATA
    iny
    dex
    bne @cell
    beq @run
@banner:
    iny
    lda (ptr1),y
    cmp #$ff
    beq @first
    sta tmp1
    iny
    lda (ptr1),y
    sta tmp2
@kept:
    iny
    lda (ptr1),y
    ldx tmp1
    sta _scn_block+GFX_SC_BANNER_RESTORE,x
    inc tmp1
    dec tmp2
    bne @kept
    beq @banner
@first:
    lda #$00
    sta turn
    sta beat
    lda _stage
    bne @marks
    jsr carousel
    jmp small
@marks:
    asl a
    asl a
    sta tmp4
@mark:
    ldx tmp4
    lda turns-4,x
    bmi @next
    tax
    jsr landmark
@next:
    inc tmp4
    lda tmp4
    and #$03
    bne @mark
@none:
    rts

stage_tick:
    lda _rnd_shake
    beq @calm
    lda #JOLT
    sta jolt
@calm:
    lda _pc_frames
    and #$1f
    bne @still
    lda jolt
    beq @still
    dec jolt
@still:
    lda _stage
    beq @street
    jmp landmarks
@street:
    lda _pc_frames
    lsr a
    bcs small
carousel:
    lda _pc_frames
    lsr a
    lsr a
    lsr a
    ldy jolt
    iny
    jsr swung
    tay
    ldx #LIVE_CAROUSEL_LOW
@box:
    stx SOLID_CHANNEL
    lda _solid_carousel
    sta SOLID_MODEL
    lda _pc_frames
    sta SOLID_YAW
    sty SOLID_ROLL
    dex
    cpx #LIVE_CAROUSEL_TOP
    bcs @box
    rts

small:
    CHOOSE LIVE_POSTER_LAMP, _solid_little
    lda _pc_frames
    lsr a
    sta SOLID_YAW               ; half a turn looks like the whole one
    lsr a
    clc
    adc #$09
    pha
    lda jolt                    ; its box is as small as the lamp, so it swings less than the others
    lsr a
    clc
    adc #IDLE_SWING
    tay
    pla
    jsr swung
    sta SOLID_ROLL
    lda #LAMP_SIZE
    sta SOLID_SIZE
    CHOOSE LIVE_MARKET_BUN, _solid_sign_bun
    lda _pc_frames
    lsr a
    lsr a
    lsr a
    ldy #$0c
    jsr swung
    clc
    adc scn_shift+ROOF_BAND
    sec
    sbc scn_off+ROOF_BAND
    sta SOLID_YAW
    rts

; The landmarks of the other stages: weathercock; dragon, umbrella; lions, stolen lantern, sign.
mark_channel:
    .byte LIVE_ROOSTER, LIVE_DRAGON, LIVE_UMBRELLA, LIVE_LION, LIVE_STOLEN, LIVE_WOK
mark_shape:
    .byte SHAPE_ROOSTER, SHAPE_DRAGON, SHAPE_UMBRELLA, SHAPE_LION, SHAPE_STOLEN, SHAPE_WOK_SIGN
mark_size:
    .byte 122, 116, 108, 120, 128, 92
mark_yaw:                       ; the middle of its swing
    .byte 0, 6, 0, 0, 0, 0
mark_swing:                     ; half of how far it swings; 0 turns all the way round
    .byte 10, 4, 0, 6, 0, 0
mark_roll:
    .byte 0, 0, 2, 0, 3, 0
mark_slow:
    .byte 1, 0, 0, 1, 0, 0
mark_pose:                      ; beats from pose to pose, as a power of two; 0 has only one
    .byte 0, 2, 0, 2, 0, 1
nod:
    .byte 0, 1, 2, 1
; One a frame, so that no frame asks for two new pictures.
turns:
    .byte 0, NO_MARK, NO_MARK, NO_MARK
    .byte 1, NO_MARK, 2, NO_MARK
    .byte 3, 4, NO_MARK, 5

landmarks:
    inc turn
    lda turn
    and #$03
    bne @same
    inc beat
@same:
    sta tmp1
    lda _stage
    asl a
    asl a
    ora tmp1
    tax
    lda turns-4,x
    tax
    bpl landmark
    rts

; X = which. Every angle follows from the beat, so the same few pictures come round again.
landmark:
    stx tmp2
    lda mark_channel,x
    sta SOLID_CHANNEL
    lda mark_shape,x
    sta SOLID_MODEL
    lda mark_size,x
    sta SOLID_SIZE
    lda beat
    ldy mark_slow,x
    beq @beat
    lsr a
@beat:
    sta tmp3
    lda mark_swing,x
    beq @round
    clc
    adc jolt
    tay
    lda tmp3
    jsr swung
    asl a
    ldx tmp2
    clc
    adc mark_yaw,x
    jmp @yaw
@round:
    lda beat
    asl a
@yaw:
    sta SOLID_YAW
    lda mark_roll,x
    beq @upright
    clc
    adc jolt
    tay
    lda beat
    lsr a
    jsr swung
    sta SOLID_ROLL
    ldx tmp2
@upright:
    ldy mark_pose,x
    beq @done
    lda tmp3
@halve:
    lsr a
    dey
    bne @halve
    and #$03
    tax
    lda nod,x
    sta SOLID_POSE
@done:
    rts

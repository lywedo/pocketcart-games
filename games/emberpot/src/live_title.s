; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; The title with the big solid pot. It turns, its lid rattles, and it answers the buttons.

.include "defs.inc"

.export _title_live

.import _draw_begin, _draw_left_out, draw_one, draw_end
.import _pc_oam, strips
.import place, glide_to
.import _solid_pot, _solid_kettle, _solid_lid
.import _live_yaw
.import _roll_x, _roll_y, _roll_dir
.importzp ox, oy, need, oam_at, free, attr
.importzp _pc_frames, _pc_pad, _pc_pad_new

CHANNEL      = $4110
MODEL        = $4111
POSE         = $4112
YAW          = $4113
TIP          = $4114
TALL         = $4117
LIST         = $4200
OAM          = _pc_oam

H_LEFT       = 1
H_DROP       = 4

ON_KETTLE    = 12               ; the channels, in the order of art/stacks.mjs
ON_LID       = 1

MIDDLE       = 72               ; where the pot stands
FOOT         = 111
TOP          = FOOT - 51        ; where its lid lies
MOUTH        = TOP - 2
ROLL_FEET    = 9
PAL_LID      = 2
SPRITES      = 63

SPARKS       = 5
SPARK_TIME   = 36
FIRE_TIME    = 31
RATTLE_TIME  = 7
PRESS_TIME   = 11
SPIN         = 6                ; in two frames
FRONT        = 40               ; it turns slower while it looks to the front

; src/scene.c copies all of this file from PC_FAR2 into the path tables' memory. A .res without its 0 would hold $ff.
.segment "TITLE"
yaw:            .res 1, 0
lid_yaw:        .res 1, 0
hop:            .res 1, 0       ; frames until the lid lies still
press:          .res 1, 0
turn_wait:      .res 1, 0
spark_left:     .res SPARKS, 0  ; frames until it goes out; 0: none, above SPARK_TIME: not yet to be seen
spark_x:        .res SPARKS, 0
spark_way:      .res SPARKS, 0
which:          .res 1, 0
wide:           .res 1, 0       ; sprites in a band of the list, and in the one under it
below:          .res 1, 0

lid_up:         .byte 0, 2, 4, 4, 3, 1, 0, 0, 3, 6, 9, 12, 14, 16, 18, 19, 20, 20, 21, 21, 20, 20, 19, 18, 16, 14, 12, 9, 6, 3, 1, 0
tall_of:        .byte 128, 130, 134, 138, 136, 128, 116, 106, 98, 96, 104, 118
low_of:         .byte 0, <-1, <-2, <-4, <-3, 0, 5, 9, 12, 13, 10, 4
spark_up:       .byte 14, 18, 22, 26, 29, 32, 35, 38, 40, 42, 44, 45, 46, 47, 47, 48, 48, 48
                .byte 47, 47, 46, 45, 43, 41, 39, 37, 34, 31, 28, 24, 20, 16, 12, 8, 5, 2, 0
way_of:         .byte <-2, 1, <-1, 2, 0
wait_of:        .byte SPARK_TIME + 3, SPARK_TIME + 12, SPARK_TIME + 6, SPARK_TIME, SPARK_TIME + 16

; void title_live(void): one frame.
_title_live:
    jsr _draw_begin
    lda #$00
    sta oam_at
    lda #SPRITES
    sta free

    jsr buttons
    jsr turn
    jsr small_pot
    jsr kettle
    jsr lid
    jsr sparks
    jmp draw_end

buttons:
    lda _pc_pad_new
    and #PAD_B
    beq @no_fire
    lda #FIRE_TIME
    sta hop
    lda #PRESS_TIME
    sta press
    ldx #SPARKS - 1
@each:
    jsr light
    lda wait_of,x
    sta spark_left,x
    dex
    bpl @each
@no_fire:
    lda _pc_pad_new
    and #PAD_A
    beq @no_press
    lda #PRESS_TIME
    sta press
    lda #RATTLE_TIME
    sta hop
@no_press:
    lda hop
    bne quiet
    lda _pc_frames
    and #$3f
    bne quiet
    lda #RATTLE_TIME
    sta hop
    lda _pc_frames
    asl a
    rol a
    rol a
    and #$03
    tax

; X = spark: it starts under the lid. Keeps X.
light:
    lda #SPARK_TIME
    sta spark_left,x
    lda #MIDDLE
    sta spark_x,x
    lda way_of,x
    sta spark_way,x
quiet:
    rts

; No frame may ask the host for two large new pictures: the lid turns one frame later, and nothing turns while it jumps.
turn:
    lda yaw
    sta lid_yaw
    lda hop
    ora press
    bne @done
    lda _pc_pad
    and #PAD_RIGHT | PAD_LEFT
    beq @alone
    tay
    lda _pc_frames
    lsr a
    bcs @done
    tya
    and #PAD_RIGHT
    beq @left
    lda #SPIN
    bne @add
@left:
    lda #<-SPIN
    bne @add
@alone:
    dec turn_wait
    bpl @done
    lda yaw
    clc
    adc #FRONT
    cmp #2 * FRONT
    lda #$01
    bcs @quick
    lda #$02
@quick:
    sta turn_wait
    lda #$02
@add:
    clc
    adc yaw
    sta yaw
@done:
    rts

small_pot:
    ldx #$00
    stx CHANNEL
    stx attr
    lda _solid_pot
    sta MODEL
    ldy _roll_dir
    jsr glide_to
    lda _live_yaw
    sta YAW
    lda _roll_x
    clc
    adc _roll_y
    lsr a
    lsr a
    and #$03
    sta POSE
    lda _roll_x
    sec
    sbc _solid_pot+H_LEFT
    sta ox
    lda _roll_y
    clc
    adc #ROLL_FEET
    clc
    adc _solid_pot+H_DROP
    sta oy
    jmp place

kettle:
    lda #ON_KETTLE
    sta CHANNEL
    lda _solid_kettle
    sta MODEL
    ldy #$00
    lda _pc_frames
    and #$7c
    bne @open
    iny
@open:
    sty POSE
    lda yaw
    sta YAW
    lda press
    beq @still
    dec press
@still:
    jsr low
    lda tall_of,x
    sta TALL
    rts

; X = press, in steps of two frames.
low:
    lda press
    and #$fe
    tax
    rts

lid:
    lda #ON_LID
    sta CHANNEL
    lda _solid_lid
    sta MODEL
    lda lid_yaw
    sta YAW
    lda #PAL_LID
    sta attr
    lda #MIDDLE
    sec
    sbc _solid_lid+H_LEFT
    sta ox
    ldy hop
    beq @lies
    dec hop
    tya
    and #$02
    asl a
    sta TIP
@lies:
    jsr low
    lda #TOP
    clc
    adc low_of,x
    sec
    sbc lid_up,y
    clc
    adc _solid_lid+H_DROP
    sta oy

; The chosen channel's list at ox, oy, however wide it is. Its lines are counted for the sparks, and always have room.
draw_wide:
    lda LIST                    ; the read that makes the list
    ldx oam_at
    ldy #$01
    lda #$00
    sta below
@band:
    lda LIST,y
    bne @more
    rts
@more:
    clc
    adc oy
    sta need
    lda #$00
    sta wide
@sprite:
    inc wide
    lda need
    sta OAM,x
    lda LIST+1,y
    clc
    adc ox
    sta OAM+3,x
    lda LIST+2,y
    sta OAM+1,x
    lda attr
    sta OAM+2,x
    inx
    inx
    inx
    inx
    lda LIST+3,y
    php
    iny
    iny
    iny
    plp
    beq @sprite
    iny
    stx oam_at
    ldx need
    inx
    txa
    lsr a
    tax
    bcc @even
    lda wide
    sbc below
    bcc @even
    clc
    adc strips+4,x
    sta strips+4,x
@even:
.repeat 4, n
    lda strips+n,x
    clc
    adc wide
    sta strips+n,x
.endrepeat
    lda wide
    sta below
    ldx oam_at
    jmp @band

sparks:
    ldx #SPARKS - 1
@each:
    lda spark_left,x
    beq @next
    dec spark_left,x
    cmp #SPARK_TIME + 1
    bcs @next
    tay
    lda spark_x,x
    clc
    adc spark_way,x
    sta spark_x,x
    sta ox
    lda #MOUTH
    sec
    sbc spark_up,y
    sta oy
    stx which
    ldy #ONE_EMBER
    lda _pc_frames
    and #$04
    beq @shape
    iny
@shape:
    jsr draw_one
    ldx which
@next:
    dex
    bpl @each
    rts

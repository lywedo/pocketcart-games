; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Cracks in the baize, and the statue that falls to the side Tansy is on. Its blocks move; there are no sprites in it.

.include "engine.inc"

.export crack_here, cracks, _lawn_step

.import rolly_comes, _map_set, _stage_at, _sfx_play, _cue, _pc_fx, _hero_hurt, _beaten, fx_here, pusha
.import _hero_x, _hero_y, _foe_kind, _foe_hp, _foe_y, _foe_xl, _foe_xh
.importzp pt_x, tmp2, _f
.importzp _crack, _statue_col, _statue_row
.importzp statue_t, to_left, what, shift, cell, col, row, line, spot

HAPTIC_SLAM = 3
FX_SHAKE    = 2

; Block numbers count from the crack: data/blocks.txt has four baize blocks before it and the torn lawn behind it.
BAIZES    = 4
TORN      = 1
HAT       = 20
CHEST     = 22
LEGS      = 24
FALLEN    = 28
STANDING  = 6                   ; blocks from the hat on that are gone when it falls

FALLS_AT  = 40                  ; pixels between the statue's middle and Tansy
LEANS_FOR = 46                  ; it falls to the side she is on when they are over
STEP_FOR  = 8                   ; also the size of a step in falls
LAST_STEP = 16
SPAN      = 6                   ; columns it may cover, from two left of its plinth
NOTHING   = $80
HEAD_HALF = 16
HEAD_AWAY = 32

.segment "STAGE3"

; Three rows of a step from the top: which two blocks, and how far from the left end of the span when it falls right.
falls:
    .byte HAT, 3, CHEST, 2, LEGS, 2, 0, 0
    .byte 0, NOTHING, HAT, 4, LEGS, 3, 0, 0
    .byte 0, NOTHING, 0, NOTHING, FALLEN, 4

; A = what the stage has at col, row.
stage_here:
    lda col
    jsr pusha
    lda row
    jmp _stage_at

; Puts block A there.
put_here:
    pha
    lda col
    jsr pusha
    lda row
    jsr pusha
    pla
    jmp _map_set

; Cracks the block at col, row, with thud and shake. A = 0 when that is no baize.
crack_here:
    jsr cracks
    tax
    beq @no
    lda #SFX_CLANG
    jsr _sfx_play
    lda #HAPTIC_SLAM
    jsr _cue
    lda #FX_SHAKE
    jsr _pc_fx
    lda #$01
@no:
    rts

; The same in silence.
cracks:
    lda row
    cmp #ROW_COUNT
    bcs @no
    jsr stage_here
    sec
    sbc _crack
    cmp #<(-BAIZES)
    bcc @no
    lda _crack
    jsr put_here
    lda #$00
    sta pt_x+1
    lda col
    asl a
    rol pt_x+1
    asl a
    rol pt_x+1
    asl a
    rol pt_x+1
    asl a
    rol pt_x+1
    ora #$08
    sta pt_x
    lda row
    asl a
    asl a
    asl a
    asl a
    adc #96 - 4
    sta tmp2
    lda #BIT_SPRIG
    jsr fx_here
    lda #BIT_PIECE
    jsr fx_here
    lda #BIT_PUFF
    jsr fx_here
    lda #$01
    rts
@no:
    lda #$00
    rts

; Draws one row of the span: two blocks from what on at shift, and round them the stage without its statue.
row_shows:
    lda _statue_col
    sec
    sbc #$02
    sta col
    lda #$00
    sta cell
@cell:
    lda cell
    sec
    sbc shift
    cmp #$02
    bcs @stage
    adc what
    bcc @put
@stage:
    jsr stage_here
    sec
    sbc _crack
    cmp #HAT
    bcc @as_it_is
    cmp #HAT + STANDING
    bcs @as_it_is
    lda #BL_AIR
    beq @put
@as_it_is:
    clc
    adc _crack
@put:
    jsr put_here
    inc col
    inc cell
    lda cell
    cmp #SPAN
    bne @cell
    inc row
    rts

_lawn_step:
    jsr rolly_comes
    lda _statue_col
    beq @none
    asl a
    asl a
    asl a
    asl a
    sta pt_x
    lda _statue_col
    lsr a
    lsr a
    lsr a
    lsr a
    sta pt_x+1
    lda pt_x
    clc
    adc #$10
    sta pt_x
    sta spot
    bcc @same
    inc pt_x+1
@same:
    lda pt_x+1
    sta spot+1
    lda _statue_row
    asl a
    asl a
    asl a
    asl a
    adc #96
    sta line
    lda statue_t
    bne @falls
    lda _hero_x
    ldx _hero_x+1
    ldy #FALLS_AT
    jsr near_spot
    bcs @none
    lda line
    sbc #56 - 1
    sta tmp2
    lda #BIT_STAR
    jsr fx_here
    lda #SFX_WARN
    jsr _sfx_play
@falls:
    inc statue_t
    lda statue_t
    sec
    sbc #LEANS_FOR
    bcs @topples
    and #$07
    bne @none
    lda line
    ora #$0c
    sta tmp2
    lda #BIT_PUFF
    jmp fx_here
@none:
    rts
@topples:
    bne @later
    lda _hero_x
    cmp spot
    lda _hero_x+1
    sbc spot+1
    lda #$00
    rol a
    eor #$01
    sta to_left
    lda #SFX_FALL
    jsr _sfx_play
    lda #$00
@later:
    tay
    and #STEP_FOR - 1
    bne @none
    lda _statue_row
    sec
    sbc #$03
    cpy #LAST_STEP
    bcc @from_top
    adc #$00
@from_top:
    sta row
    ldx #$03
@row:
    txa
    pha
    lda falls,y
    clc
    adc _crack
    sta what
    lda falls+1,y
    ldx to_left
    beq @right
    eor #$ff
    clc
    adc #4 + 1
@right:
    sta shift
    tya
    pha
    jsr row_shows
    pla
    tay
    iny
    iny
    pla
    tax
    dex
    bne @row
    cpy #LAST_STEP + STANDING
    bne @none

; The head lies there: it tears the lawn and breaks whoever stood under it.
    lda #SFX_BREAK
    jsr _sfx_play
    lda to_left
    bne @west
    lda _statue_col
    clc
    adc #$02
    ldx #HEAD_AWAY
    ldy #$00
    beq @tears
@west:
    lda _statue_col
    sec
    sbc #$03
    ldx #<(-HEAD_AWAY)
    ldy #$ff
@tears:
    sta col
    txa
    clc
    adc spot
    sta spot
    tya
    adc spot+1
    sta spot+1
    lda #$00
    sta _statue_col
    jsr crack_here
    inc col
    ldx _crack
    inx
    txa
    jsr put_here
    inc col
    lda _crack
    jsr put_here
    lda _hero_y
    cmp line
    bcc @enemies
    lda _hero_x
    ldx _hero_x+1
    ldy #HEAD_HALF
    jsr near_spot
    bcs @enemies
    lda to_left
    jsr _hero_hurt
@enemies:
    ldx #FOES - 2
@foe:
    stx _f
    lda _foe_kind,x
    beq @next
    lda _foe_hp,x
    beq @next
    lda _foe_y,x
    cmp line
    bcc @next
    ldy _foe_xh,x
    lda _foe_xl,x
    pha
    tya
    tax
    pla
    ldy #HEAD_HALF
    jsr near_spot
    bcs @next
    jsr _beaten
@next:
    ldx _f
    dex
    bpl @foe
    rts

; C is clear when A (low) and X (high) are less than Y pixels from spot.
near_spot:
    sty shift
    sec
    sbc spot
    tay
    txa
    sbc spot+1
    beq @right
    cmp #$ff
    bne @far
    tya
    eor #$ff
    cmp shift
    rts
@right:
    cpy shift
    rts
@far:
    sec
    rts

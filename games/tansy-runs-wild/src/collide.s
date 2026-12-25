; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; What is at a place in the world. The ACT_ bits come from data/stage-file.mjs.

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"

.export _map_prop, _hero_probe
.export _probe_col, _probe_row, _probe_prop, _probe_top
.export point, column
.exportzp pt_x

.import _stage_block, map_ring, _col_next, _band_on, _feet_was
.import _hero_x, _hero_y, _hero_vx, _hero_vy, _hero_st, _hero_face, _hero_on_band
.importzp band_off
.import popax
.importzp tmp1, tmp2, tmp3, tmp4

ACT_SOLID  = $80
ACT_ONEWAY = $40
ACT_HURTS  = $10
ACT_WATER  = $08
ACT_LOWER  = $03                ; how far the top is lowered, in 4 lines

LINE_TOP   = 96
LINE_END   = 224
LINE_FLOOR = 192                ; the band ends here
HEAD_ROOF  = 7
HERO_HALF  = 5
FALL_DEEP  = 6                  ; a floor can hold her feet this deep after one frame's fall, a ceiling her head
RISE_DEEP  = 8
SHIN       = 6
CROWN      = 2

.segment "ZEROPAGE"
pt_x:       .res 2

.segment "BSS"
_probe_col:  .res 1
_probe_row:  .res 1
_probe_prop: .res 1
_probe_top:  .res 1

.segment "XBSS"
flags:      .res 1
acts:       .res 1
held:       .res 1              ; ring index of the block under her feet
is_held:    .res 1
front:      .res 1
is_front:   .res 1
in_band:    .res 1
inward:     .res 1              ; from the ring index of a block in front of her to that of the one she is in

.segment "CODE"

; The block at world x pt_x on line A: A = its ACT_ bits, X = its number, Y = its ring index. Above the map there is
; air or the roof, below it air. Changes tmp1. C is set when the map was read, and N is ACT_SOLID.
point:
    cmp #LINE_TOP
    bcc @above
    cmp #LINE_END
    bcs @open
    lsr a
    lsr a
    lsr a
    lsr a
    sec
    sbc #ROW_FIRST
    sta tmp1
    lda _band_on
    bne @band
@plain:
    lda pt_x+1
    lsr a
    lda pt_x
@index:
    ror a
    and #$f8
    ora tmp1
    tay
    ldx map_ring,y
    lda _stage_block+SB_ACT,x
    sec
    rts
@band:
    ldy tmp1
    cpy #ROW_COUNT - 2
    bcs @plain
    cmp #$01
    bne @open
    clc
    lda pt_x
    adc band_off
    tay
    lda pt_x+1
    adc band_off+1
    lsr a
    tya
    jmp @index
@above:
    lda _stage_block+HEAD_ROOF
    beq @open
    ldx #$00
    lda #ACT_SOLID
    clc
    rts
@open:
    ldx #$00
    txa
    clc
    rts

; unsigned char __fastcall__ map_prop(unsigned int x, unsigned char y)
_map_prop:
    sta tmp2
    jsr popax
    sta pt_x
    stx pt_x+1
    jsr column
    cmp _col_next
    bcs @air
    sbc _col_next               ; C is clear, so this is -2 for the newest column of the ring and -33 for the oldest
    cmp #<(-33)
    bcc @air
    lda tmp2
    jsr point
    lda _stage_block+SB_PROP,x
    ldx #$00
    rts
@air:
    lda #BK_AIR
    tax
    rts

; A = the column of pt_x. Changes tmp1.
column:
    lda pt_x+1
    asl a
    asl a
    asl a
    asl a
    sta tmp1
    lda pt_x
    lsr a
    lsr a
    lsr a
    lsr a
    ora tmp1
    rts

.macro beside_her offset
    lda _hero_x
    clc
    adc #<(offset)
    sta pt_x
    lda _hero_x+1
    adc #>(offset)
    sta pt_x+1
.endmacro

; unsigned char hero_probe(void)
_hero_probe:
    lda #$00
    sta flags
    sta acts
    sta is_held
    sta is_front
    sta _hero_on_band
    sta _probe_prop
    lda #HERO_HEIGHT
    ldx _hero_st
    cpx #HS_DUCK
    bne @tall
    lda #HERO_DUCK_HEIGHT
@tall:
    sta tmp4                    ; how high she is now

    beside_her 0
    lda _hero_y
    sec
    sbc #SHIN
    jsr point
    sta acts

    beside_her -HERO_FOOT
    jsr foot
    jsr inside                  ; one block holds both feet when she is well inside it
    cmp #HERO_FOOT
    bcc @two
    cmp #16 - HERO_FOOT
    bcc @head
@two:
    beside_her HERO_FOOT
    jsr foot

@head:
    lda _hero_y
    sec
    sbc tmp4
    sta tmp3
    bcc @front                  ; so high up that her head is above the picture
    lda _band_on
    beq @heads
    lda _hero_y
    cmp #LINE_FLOOR + 1
    bcc @heads
    beside_her 0                ; in a drain the machine is a ceiling, but its corner is not
    lda tmp3
    jsr point
    bpl @front
    lda #PR_HEAD
    ora flags
    sta flags
    bne @front
@heads:
    beside_her -HERO_FOOT
    jsr head
    jsr inside
    cmp #HERO_FOOT
    bcc @wide
    cmp #16 - HERO_FOOT
    bcc @front
@wide:
    beside_her HERO_FOOT
    jsr head

@front:
    jsr inside
    tay
    lda _hero_vx+1
    bmi @left
    ora _hero_vx
    bne @right
    lda _hero_face
    bne @left
@right:
    cpy #16 - HERO_HALF + 1
    bcs @near
    lda _band_on
    beq @touched
@near:
    beside_her HERO_HALF - 1
    lda #<(-8)
    bne @sides
@left:
    cpy #HERO_HALF
    bcs @touched
    beside_her -HERO_HALF
    lda #8
@sides:
    sta inward
    lda _hero_y
    sec
    sbc #SHIN
    jsr side
    lda _band_on
    beq @crown
    lda _hero_y
    cmp #LINE_FLOOR + 1
    bcs @touched                ; she stands in a drain: the machine goes over her head and is no wall to her
@crown:
    lda tmp3
    clc
    adc #CROWN
    jsr side

@touched:
    lda acts
    and #ACT_HURTS
    beq @dry
    lda #PR_HURT
    ora flags
    sta flags
@dry:
    lda acts
    and #ACT_WATER
    beq @told
    lda #PR_WATER
    ora flags
    sta flags
@told:
    lda is_held
    beq @wall
    lda in_band
    sta _hero_on_band
    ldy held
    jmp @block
@wall:
    lda is_front
    beq @end
    ldy front
@block:
    tya
    and #$07
    sta _probe_row
    ldx map_ring,y
    lda _stage_block+SB_PROP,x
    sta _probe_prop
    lda _hero_on_band
    beq @world
    dec _probe_row              ; band_map starts at r2, and its column 0 is column 4 of the ring
    tya
    lsr a
    lsr a
    lsr a
    sec
    sbc #4
    sta _probe_col
    jmp @end
@world:
    tya                         ; the ring's column is the world's less a multiple of 32, and hers is next to it
    lsr a
    lsr a
    lsr a
    sta tmp2
    lda _hero_x
    sta pt_x
    lda _hero_x+1
    sta pt_x+1
    jsr column
    sec
    sbc tmp2
    clc
    adc #$10
    and #$e0
    ora tmp2
    sta _probe_col
@end:
    lda flags
    ldx #$00
    rts

; How far she is from the left edge of a block. In an arena with a band it says "near", whose grid moves.
inside:
    lda _band_on
    bne @done
    lda _hero_x
    and #$0f
@done:
    rts

; One foot at pt_x. Keeps the higher of two tops, and between two equal ones the block under her middle.
foot:
    lda _hero_y
    jsr point
    bcc @done
    sta tmp2
    ora acts
    sta acts
    lda tmp2
    and #ACT_SOLID | ACT_ONEWAY
    beq @done
    lda tmp2
    and #ACT_LOWER
    asl a
    asl a
    sta tmp3
    tya
    and #$07
    clc
    adc #ROW_FIRST
    asl a
    asl a
    asl a
    asl a
    ora tmp3
    sta tmp3                    ; the line of its top
    bit tmp2
    bpl @thin
    lda _hero_y                 ; deeper in, or with more wall above, it is a wall at her side
    sec
    sbc tmp3
    cmp #FALL_DEEP
    bcs @done
    tya
    and #$07
    beq @holds
    cmp #ROW_COUNT - 2          ; above this row the ring may hold the band, which stands somewhere else
    bne @above
    ldx _band_on
    bne @holds
@above:
    ldx map_ring-1,y
    lda _stage_block+SB_ACT,x
    bpl @holds
@done:
    rts
@thin:
    lda _hero_vy+1
    bmi @done
    lda _hero_y
    cmp tmp3
    bcc @done
    lda tmp3
    cmp _feet_was
    bcc @done
@holds:
    lda #PR_FEET_SOLID
    bit tmp2
    bmi @tell
    lda #PR_FEET_ONEWAY
@tell:
    ora flags
    sta flags
    lda is_held
    beq @take
    lda tmp3
    cmp _probe_top
    bcc @take
    bne @done
    lda _hero_x
    and #$0f
    cmp #HERO_FOOT
    bcs @done
@take:
    lda #$01
    sta is_held
    sty held
    lda tmp3
    sta _probe_top
    ldx #$00
    lda _band_on
    beq @ground
    lda _hero_y
    cmp #LINE_FLOOR
    bcs @ground
    inx
@ground:
    stx in_band
    rts

; Her head at pt_x on line tmp3. Deeper in, or with more wall below, it is a wall at her side.
head:
    lda tmp3
    jsr point
    bpl @done
    bcc @hit
    lda tmp3
    and #$0f
    cmp #16 - RISE_DEEP
    bcc @done
    tya
    and #$07
    cmp #ROW_COUNT - 1
    beq @hit
    ldx map_ring+1,y
    lda _stage_block+SB_ACT,x
    bmi @done
@hit:
    lda #PR_HEAD
    ora flags
    sta flags
@done:
    rts

; A place in front of her on line A. When the block she is in is solid too, it is the ceiling she has just hit.
side:
    jsr point
    bcc @done
    bpl @open
    sty tmp2
    tya
    clc
    adc inward
    tay
    ldx map_ring,y
    lda _stage_block+SB_ACT,x
    bmi @done
    lda tmp2
    sta front
    lda #$01
    sta is_front
    lda #PR_FRONT
    ora flags
    sta flags
@done:
    rts
@open:
    ora acts
    sta acts
    rts

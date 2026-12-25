; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Bits that only please the eye: puffs, sparkles, pieces, sprigs, stars and points. A new one takes the oldest place.

.include "engine.inc"
.include "tune.inc"

.export _fx_add, fx_here, bits_draw, bits_open, bit_kind, bit_t

.import one, live
.importzp oam, tile, attr, class, cam, pt_x
.import popa, popax
.importzp tmp2, tmp3

BITS       = 8
DROP_REST  = 3
HALF       = 4
DIGIT_WIDE = 5
POINTS_PAL = 3
LAST_POINTS = 34
SECOND_TILE = 6                 ; frames left

T_PUFF     = $4c
T_SPARKLE  = $4e
T_PIECE    = $50
T_SPRIG    = $52
T_STAR     = $53
T_DIGIT    = $60

.segment "XBSS"
bit_kind:   .res BITS
bit_t:      .res BITS
bit_xl:     .res BITS
bit_xh:     .res BITS
bit_y:      .res BITS
newest:     .res 1
at:         .res 1
place:      .res 1
number:     .res 1
oam_most:   .res 1              ; a longer list has no more bits: a solid takes more sprites than a picture

.segment "RODATA"
lasts:      .byte 10, 14, 40, 30, 36
kind_tile:  .byte T_PUFF, T_SPARKLE, T_PIECE, T_SPRIG, T_STAR
kind_pal:   .byte 3, 3, 1, 3, 3
piece_x:    .byte <(-1), 1, <(-2), 2, <(-1), 1, 0, 1
piece_y:    .byte 3, 3, 2, 2, 1, 0, <(-1), <(-2), <(-2), <(-3)    ; by a quarter of the time left

.segment "CODE"

bits_open:
    lda #$00
    ldx #BITS - 1
@clear:
    sta bit_t,x
    dex
    bpl @clear
    rts

; void __fastcall__ fx_add(unsigned char kind, unsigned int x, unsigned char y)
_fx_add:
    sta tmp2
    jsr popax
    sta pt_x
    stx pt_x+1
    jsr popa

; The same for assembly: A = kind, pt_x = world x, tmp2 = line, both of the middle. Changes everything but Y.
fx_here:
    sta tmp3
    ldx newest
    inx
    txa
    and #BITS - 1
    tax
    stx newest
    lda pt_x
    sta bit_xl,x
    lda pt_x+1
    sta bit_xh,x
    lda tmp2
    sta bit_y,x
    lda tmp3
    sta bit_kind,x
    bmi @points
    tax
    lda lasts,x
    ldx newest
    sta bit_t,x
    rts
@points:
    lda #LAST_POINTS
    sta bit_t,x
    rts

; Moves and draws them all.
bits_draw:
    lda #DRAW_BITS_UNTIL * 4
    ldx live
    beq @most
    lda #DRAW_BITS_LIVE * 4
@most:
    sta oam_most
    lda #DROP_REST
    sta class
    ldx #BITS - 1
@bit:
    lda bit_t,x
    beq @next
    dec bit_t,x
    stx at
    lda bit_xl,x
    sec
    sbc cam
    sta place
    lda bit_xh,x
    sbc cam+1
    bne @next
    ldy bit_kind,x
    bmi @points
    lda kind_pal,y
    sta attr
    lda kind_tile,y
    sta tile
    cpy #BIT_PIECE
    beq @piece
    bcs @rises
    lda bit_t,x
    cmp #SECOND_TILE
    bcs @show
    inc tile
@show:
    lda oam
    cmp oam_most
    bcs @next
    lda place
    sbc #HALF - 1               ; C is clear
    bcc @next
    tay
    lda bit_y,x
    sec
    sbc #HALF
    jsr one
    ldx at
@next:
    dex
    bpl @bit
    rts

@piece:
    lda bit_t,x
    lsr a
    lsr a
    tay
    lda piece_y,y
    clc
    adc bit_y,x
    sta bit_y,x
    lda piece_x,x
    bmi @west
    clc
    adc bit_xl,x
    sta bit_xl,x
    bcc @show
    inc bit_xh,x
    bcs @show
@west:
    clc
    adc bit_xl,x
    sta bit_xl,x
    bcs @show
    dec bit_xh,x
    jmp @show
@rises:
    lda bit_t,x
    lsr a
    bcc @show
    dec bit_y,x
    jmp @show

@points:
    tya
    and #<~BIT_SCORE
    sta number
    lda bit_t,x
    lsr a
    bcc @steady
    dec bit_y,x
@steady:
    lda #POINTS_PAL
    sta attr
    lda #T_DIGIT                ; the points are kept without their last 0
@digit:
    sta tile
    lda oam
    cmp oam_most
    bcs @over
    lda bit_y,x
    ldy place
    jsr one
    ldx at
    lda place
    sec
    sbc #DIGIT_WIDE
    bcc @over
    sta place
    lda number
    beq @over
    ldy #$00
@tens:
    cmp #10
    bcc @ones
    sbc #10
    iny
    bne @tens
@ones:
    sty number
    adc #T_DIGIT
    bne @digit
@over:
    ldx at
    jmp @next

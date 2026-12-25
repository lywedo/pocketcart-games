; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; A boss made of background. Its blocks lie in the ring at the place where the picture has them, so a lookup in the
; band is the ordinary one with band_off added to x.

.include "engine.inc"
.include "gen_data.inc"

.export _band_set, band_fill, band_follow
.export _band_on, _band_x, _band_dx, _band_map
.exportzp band_off

.import _stage_block, map_ring, ring_set
.import popa
.importzp ptr1, tmp1, tmp2

PICTURE_X  = 80                 ; where the picture has column 1
RING_FIRST = 4 * 8 + 1          ; the ring index of column 0 in r2
BAND_SIZE  = BAND_COLS * BAND_ROWS
AWAY       = 272                ; the world x at which a machine waits, right of the arena

.segment "ZEROPAGE"
band_off:   .res 2

.segment "BSS"
_band_on:   .res 1
_band_x:    .res 2
_band_dx:   .res 1

.segment "XBSS"
_band_map:  .res BAND_SIZE
band_was:   .res 1

.segment "CODE"

; void __fastcall__ band_set(unsigned char col, unsigned char row, unsigned char block)
_band_set:
    sta tmp2
    jsr popa
    asl a
    asl a
    asl a
    sta tmp1
    jsr popa
    ora tmp1
    tay
    lda tmp2
    sta _band_map,y
    jsr place
    lda tmp2
    jmp ring_set

; Y = place in band_map; returns its ring index in Y. Keeps X.
place:
    tya
    lsr a
    lsr a
    lsr a
    sta tmp1
    tya
    and #$07
    asl a
    asl a
    asl a
    adc #RING_FIRST
    adc tmp1
    tay
    rts

; Once a frame, after the boss has moved.
band_follow:
    lda _band_on
    beq @done
    lda _band_x
    sec
    sbc band_was
    sta _band_dx
    lda _band_x
    sta band_was
    lda #PICTURE_X
    sec
    sbc _band_x
    sta band_off
    lda #$00
    sbc _band_x+1
    sta band_off+1
@done:
    rts

; Puts the arena's machine into band_map and the ring, or turns the band off.
band_fill:
    lda _stage_block+SH_FLAGS
    and #SHF_BAND
    sta _band_on
    beq @done
    lda #<_stage_block
    clc
    adc _stage_block+SH_BAND
    sta ptr1
    lda #>_stage_block
    adc _stage_block+SH_BAND+1
    sta ptr1+1
    ldx #BAND_SIZE - 1
@block:
    txa
    tay
    lda (ptr1),y
    sta _band_map,x
    pha
    jsr place
    pla
    sta map_ring,y
    dex
    bpl @block
    lda #<AWAY
    sta _band_x
    sta band_was
    lda #>AWAY
    sta _band_x+1
@done:
    lda #$00
    sta _band_dx
    rts

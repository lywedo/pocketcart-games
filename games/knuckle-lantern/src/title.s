; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; The lantern on the title: it turns, swings on its cord and gives way to a punch. It fills the sprite list.

.include "chr.inc"
.include "gfx_title.inc"

.export _lantern_open, _lantern_tick, _lantern_punch, sway
.import _pc_oam, _pc_chr_slot, pc_far_move
.import tl_hold, tl_bank, tl_x, tl_y, tl_count, tl_lag, tl_views
.importzp ptr1, ptr2, ptr3, tmp1, tmp2, tmp3, tmp4

VIEW_SLOT  = 5
PUNCH      = 72                 ; frames
SWING      = 82                 ; 256ths of a step of the swing's table a frame
SWING_FAST = 1
GLINT_WAIT = 14                 ; a glint every so many steps of four frames
HIDDEN     = $ff

row    = tmp1
place  = tmp2
left   = tmp3
top    = tmp4
part   = ptr1                   ; the cord's bend so far, 128ths of a pixel below bend
bend   = ptr1+1
step   = ptr2
cell   = ptr3

.segment "XBSS"
view:   .res 1
hold:   .res 1
swing:  .res 2
rush:   .res 1
glint:  .res 1
star:   .res 1
from:   .res 2
cells:  .res TL_VIEW_BYTES

.segment "RODATA"
; One swing, in 128ths of a pixel a row; the generator's rows hang below each other and add theirs.
sway:
    .byte 0, 11, 21, 32, 42, 52, 61, 70, 78, 85, 91, 97, 102, 105, 108, 109
    .byte 110, 109, 108, 105, 102, 97, 91, 85, 78, 70, 61, 52, 42, 32, 21, 11
    .byte 0, <-11, <-21, <-32, <-42, <-52, <-61, <-70, <-78, <-85, <-91, <-97, <-102, <-105, <-108, <-109
    .byte <-110, <-109, <-108, <-105, <-102, <-97, <-91, <-85, <-78, <-70, <-61, <-52, <-42, <-32, <-21, <-11
star_x: .byte 15, 86, 183, 40, 134, 229, 109, 63
star_y: .byte 6, 30, 8, 47, 7, 5, 48, 29
STARS   = * - star_y
star_tile:
    .byte TL_GLINT0, TL_GLINT1, TL_GLINT1, TL_GLINT0

.segment "CODE"

_lantern_open:
    lda #TL_VIEWS - 1
    sta view
    lda #$00
    sta rush
    sta glint
    sta star
    sta swing
    sta swing+1
    lda #$01
    sta hold

_lantern_tick:
    dec hold
    bne @turned
    ldx view
    inx
    cpx #TL_VIEWS
    bcc @next
    ldx #$00
@next:
    stx view
    lda tl_hold,x
    ldy rush
    beq @hold
    lda #$01
@hold:
    sta hold
    lda tl_bank,x
    sta _pc_chr_slot+VIEW_SLOT
    lda from
    clc
    adc #TL_VIEW_BYTES
    tay
    lda from+1
    adc #$00
    cpx #$00
    bne @kept
    ldy #<tl_views
    lda #>tl_views
@kept:
    sty from
    sta from+1
    sty ptr1
    sta ptr1+1
    lda #<cells
    sta ptr2
    lda #>cells
    sta ptr2+1
    lda #TL_VIEW_BYTES
    sta ptr3
    lda #$00
    sta ptr3+1
    lda #TL_FAR_BANK
    jsr pc_far_move
@turned:
    ldx rush
    beq @calm
    dec rush
    ldx #SWING_FAST
@calm:
    lda swing
    clc
    adc #SWING
    sta swing
    txa
    adc swing+1
    sta swing+1

    lda #$40
    sta part
    ldx #$00
    stx bend
    stx row
    ldy #$00
@row:
    sty cell
    ldy row
    lda bend
    clc
    adc tl_x,y
    sta place
    lda tl_y,y
    sta top
    lda tl_count,y
    sta left
    lda swing+1
    sec
    sbc tl_lag,y
    and #$3f
    tay
    lda #$00
    sta step
    lda sway,y
    asl a
    bcc @right
    dec step
@right:
    adc part                    ; the carry is worth 1/128 pixel
    sta part
    lda step
    adc bend
    sta bend
    ldy cell
@sprite:
    lda top
    sta _pc_oam,x
    lda cells,y
    sta _pc_oam+1,x
    iny
    lda cells,y
    sta _pc_oam+2,x
    iny
    lda place
    sta _pc_oam+3,x
    clc
    adc #$08
    sta place
    inx
    inx
    inx
    inx
    dec left
    bne @sprite
    inc row
    lda row
    cmp #TL_ROWS
    bne @row

    inc glint
    lda glint
    lsr a
    lsr a
    cmp #GLINT_WAIT
    bcc @star
    lda #$00
    sta glint
    ldy star
    iny
    cpy #STARS
    bcc @spot
    ldy #$00
@spot:
    sty star
@star:
    tay
    lda #HIDDEN
    cpy #$04
    bcs @dark
    lda star_tile,y
    sta _pc_oam+1,x
    ldy star
    lda star_x,y
    sta _pc_oam+3,x
    lda #TL_GLINT_PAL
    sta _pc_oam+2,x
    lda star_y,y
@dark:
    sta _pc_oam,x
    rts

_lantern_punch:
    lda #PUNCH
    sta rush
    lda #$01
    sta hold
    rts

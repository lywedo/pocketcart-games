; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; Turning things that only show while nobody fights: the posts that pass on a walk, the lantern under STAGE CLEAR.

.include "chr.inc"
.include "gfx_title.inc"
.include "live.inc"

.export post_draw, keep_draw, limbs, keep_lift, keep_turn
.export _post_open, _keep_open, _keep_close
.import R_CORE, bk, sway, pc_far_move, _live, _live_on, solid_left, solid_drop
.import _pc_oam, _pc_pal, _pc_chr_slot, _stage
.import ps_from, ps_x, ps_y, ps_tile, ps_attr, ps_pole, ps_cols, kp_x, kp_count, kp_views
.importzp oamp, ax, _scn_travel, _pc_pal_dirty
.importzp ptr1, ptr2, ptr3, tmp1, tmp2, tmp3, tmp4

CLEAR_SLOT = 4
POST_PAL   = 1

POST_FROM  = 296                ; the head's x when a walk starts; its foot is just outside the picture there
POST_NEXT  = 336                ; how far the second post stands behind the first
POST_GONE  = -40
MIDDLE     = 128
HEAD_HALF  = 20                 ; no head reaches further than this from its middle
POST_ROWS  = (240 - PP_LINE) / 8
POST_AT    = _pc_oam + R_CORE
HEAD_AT    = POST_AT + POST_ROWS * 4
SLANTED    = $c0                ; 256ths of a pixel a row: from here on the post takes the slanted tile

KEEP_LINE  = 64                 ; nothing shows above it: the lantern comes down from behind the words
KEEP_UP    = 48
KEEP_HOLD  = 5

.segment "XBSS"
limbs:     .res 1               ; for lim in render.s: a fighter behind a post keeps all its parts together
keep:      .res 1
keep_view: .res 1
keep_hold: .res 1
keep_lift: .res 1
keep_turn: .res 1
keep_from: .res 2
keep_cells: .res KP_VIEW_BYTES

.segment "RODATA"
; The view of a head by its distance from the middle of the picture, in steps of 16 pixels.
post_view: .byte 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3

.segment "CODE"

; Once the way is clear: the post's colours, in the palette of the fighter who left.
_post_open:
    lda _stage
    asl a
    adc _stage
    tax
    ldy #$00
@colour:
    lda ps_cols,x
    sta _pc_pal+$11+POST_PAL*4,y
    inx
    iny
    cpy #$03
    bcc @colour
    sty _pc_pal_dirty
    rts

no_post:
    lda #$80
    sta limbs
    rts

; For rnd_draw, before the fighters: puts the post in front of them, from slot R_CORE on. Its lines are counted there.
post_draw:
    lda _scn_travel
    beq no_post
    lsr a
    sta tmp1
    lsr a
    lsr a
    adc tmp1                    ; the post comes 2 5/8 pixels for each of the floor's
    sta tmp1
    lda #$00
    sta limbs
    sta tmp2
    lda _scn_travel
    asl a
    rol tmp2
    clc
    adc tmp1
    sta tmp1
    bcc @sum
    inc tmp2
@sum:
    lda #<(POST_FROM - MIDDLE)
    sec
    sbc tmp1
    sta tmp1
    lda #>(POST_FROM - MIDDLE)
    sbc tmp2
    sta tmp2
    bpl @near
    lda tmp1
    cmp #<(POST_GONE - MIDDLE)
    lda tmp2
    sbc #>(POST_GONE - MIDDLE)
    bcs @near
    lda tmp1
    adc #<POST_NEXT
    sta tmp1
    lda tmp2
    adc #>POST_NEXT
    sta tmp2

; tmp1 and tmp2: the head's distance from the middle, to the right. Each row of the post stands a 256th of three times
; that nearer to the middle than the row above.
@near:
    lda tmp1
    asl a
    sta ptr2
    lda tmp2
    rol a
    sta ptr2+1
    lda ptr2
    clc
    adc tmp1
    sta ptr2
    lda ptr2+1
    adc tmp2
    sta ptr2+1
    ldx #POST_PAL
    tay
    lda ptr2
    cpy #$00
    bpl @right
    eor #$ff
    pha
    tya
    eor #$ff
    tay
    pla
    ldx #POST_PAL | $40
@right:
    cpy #$01
    bcs @slant
    cmp #SLANTED
@slant:
    lda ps_pole
    bcc @tile
    lda ps_pole+1
@tile:
    stx tmp3
    ldy tmp3
    tax
    lda #$80
    sta ptr1
    lda tmp1
    clc
    adc #MIDDLE-4
    sta ptr1+1
    lda tmp2
    adc #$00
    sta tmp4
    sec
.repeat POST_ROWS, I
  .if I = 0
    lda ptr1+1
  .else
    lda ptr1
    sbc ptr2
    sta ptr1
    lda ptr1+1
    sbc ptr2+1
    sta ptr1+1
  .endif
    sta POST_AT+I*4+3
    lda #PP_LINE-1+I*8
    sta POST_AT+I*4
    stx POST_AT+I*4+1
    sty POST_AT+I*4+2
.endrep

; The foot is always nearer to the middle, so what lies outside the picture is a run of rows from the top.
    lda tmp4
    beq @head
    ldx #$00
@off:
    lda POST_AT+3,x
    eor tmp2
    bmi @head
    lda #$ff
    sta POST_AT,x
    inx
    inx
    inx
    inx
    cpx #POST_ROWS*4
    bne @off

@head:
    lda tmp1
    clc
    adc #MIDDLE
    sta ax
    lda tmp2
    adc #$00
    sta tmp4
    beq @seen
    asl a
    lda ax
    bcs @over
    cmp #HEAD_HALF
    bcc @seen
@bare:
    lda #<HEAD_AT
    sta oamp
    rts
@over:
    cmp #256-HEAD_HALF
    bcc @bare

@seen:
    lda _live_on
    bne live_head
    lda tmp2
    eor #$ff
    sta ptr3                    ; $ff: mirrored, for from the middle one sees the side that looks there
    and #$40
    sta ptr3+1
    beq @plain
    lda ax
    sec
    sbc #$07
    sta ax
@plain:
    lda tmp1
    eor tmp2
    lsr a
    lsr a
    lsr a
    lsr a
    tax
    lda _stage
    asl a
    asl a
    adc post_view,x
    tax
    ldy ps_from,x
    lda ps_from+1,x
    sta tmp3
    ldx #$00
@part:
    lda ps_y,y
    sta HEAD_AT,x
    lda ps_tile,y
    sta HEAD_AT+1,x
    lda ps_attr,y
    eor ptr3+1
    sta HEAD_AT+2,x
    lda ps_x,y
    eor ptr3
    clc
    adc ax
    sta HEAD_AT+3,x
    inx
    inx
    inx
    inx
    iny
    cpy tmp3
    bne @part

; X = how much of the list the head took.
headed:
    txa
    clc
    adc #<HEAD_AT
    sta oamp

    lda tmp4
    bne @clip
    lda ax
    sec
    sbc #HEAD_HALF+8
    cmp #256-2*HEAD_HALF-16
    bcc @done
@clip:
    dex
    dex
    dex
    dex
    lda HEAD_AT+3,x
    eor tmp2
    bmi @kept
    lda #$ff
    sta HEAD_AT,x
@kept:
    txa
    bne @clip
@done:
    rts

; It turns by 3/16 of its distance from the middle, two steps at a time: a new picture every other frame.
live_head:
    lda #LIVE_POST
    sta SOLID_CHANNEL
    lda _stage
    clc
    adc #SHAPE_POST_STREET
    sta SOLID_MODEL
    lda tmp2
    lsr a
    lda tmp1
    ror a
    cmp #$80
    ror a
    sta ptr3
    cmp #$80
    ror a
    cmp #$80
    ror a
    eor #$ff
    sec
    adc ptr3
    and #$fe
    sta SOLID_YAW
    lda ax
    sec
    sbc solid_left+POST
    sta ptr3
    lda #PP_LINE
    clc
    adc solid_drop+POST
    sta tmp3
    ldx #$00
    lda SOLID_LIST              ; reading the count makes the list
    ldy #$01
@band:
    lda SOLID_LIST,y
    beq headed
    iny
    clc
    adc tmp3
    sta ptr3+1
@sprite:
    lda ptr3+1
    sta HEAD_AT,x
    lda SOLID_LIST,y
    iny
    clc
    adc ptr3
    sta HEAD_AT+3,x
    lda SOLID_LIST,y
    iny
    sta HEAD_AT+1,x
    lda SOLID_LIST,y
    iny
    ora #POST_PAL
    sta HEAD_AT+2,x
    inx
    inx
    inx
    inx
    and #LAST_IN_BAND
    beq @sprite
    bne @band

_keep_open:
    lda #CHR_SPR_CLEAR
    clc
    adc _stage
    ldx _live_on
    beq @flat
    lda #LIVE_EMBLEM_NEAR
    sta SOLID_CHANNEL
    lda SOLID_BANK
@flat:
    sta _pc_chr_slot+CLEAR_SLOT
    lda #KP_VIEWS - 1
    sta keep_view
    lda #KEEP_UP
    sta keep_lift
    lda #$00
    sta keep_turn
    lda #$01
    sta keep_hold
    sta keep
    rts

_keep_close:
    lda #CHR_SPR_FIGHT + CLEAR_SLOT - 2
    sta _pc_chr_slot+CLEAR_SLOT
    lda #$00
    sta keep
no_keep:
    rts

; For rnd_draw, after everything else, which it must not hide.
keep_draw:
    lda keep
    beq no_keep
    lda _live_on
    beq @flat
    lda #LIVE_KEEP_TICK
    jmp _live
@flat:
    dec keep_hold
    bne @turned
    lda #KEEP_HOLD
    sta keep_hold
    ldx keep_view
    inx
    cpx #KP_VIEWS
    bcc @next
    lda _stage
    asl a
    tax
    lda kp_views,x
    sta keep_from
    lda kp_views+1,x
    sta keep_from+1
    ldx #$00
    beq @first
@next:
    lda keep_from
    clc
    adc #KP_VIEW_BYTES
    sta keep_from
    bcc @first
    inc keep_from+1
@first:
    stx keep_view
    lda keep_from
    sta ptr1
    lda keep_from+1
    sta ptr1+1
    lda #<keep_cells
    sta ptr2
    lda #>keep_cells
    sta ptr2+1
    lda #KP_VIEW_BYTES
    sta ptr3
    lda #$00
    sta ptr3+1
    lda #KP_FAR_BANK
    jsr pc_far_move
@turned:
    lda keep_lift
    beq @down
    dec keep_lift
    dec keep_lift
@down:
    inc keep_turn
    lda oamp
    beq no_keep

    lda #KEEP_LINE-1
    sec
    sbc keep_lift
    sta tmp1
    ldy #$00
    sty tmp2                    ; the row
    sty tmp4                    ; the next cell
    lda #$80
    sta ptr1                    ; the swing so far, in 256ths of a pixel
    sty ptr1+1
@row:
    ldx tmp2
    lda kp_count,x
    sta tmp3
    lda kp_x,x
    clc
    adc ptr1+1
    sta ptr2
@sprite:
    lda tmp1
    cmp #KEEP_LINE-1
    bcc @skip
    lsr a
    tax
    lda bk+1,x
    ora bk+2,x
    ora bk+3,x
    ora bk+4,x
    bmi @skip
    inc bk+1,x
    inc bk+2,x
    inc bk+3,x
    inc bk+4,x
    ldx oamp
    ldy tmp4
    lda tmp1
    sta _pc_oam,x
    lda keep_cells,y
    sta _pc_oam+1,x
    lda keep_cells+1,y
    sta _pc_oam+2,x
    lda ptr2
    sta _pc_oam+3,x
    txa
    clc
    adc #$04
    sta oamp
    beq @done
@skip:
    inc tmp4
    inc tmp4
    lda ptr2
    clc
    adc #$08
    sta ptr2
    dec tmp3
    bne @sprite
    lda tmp1
    clc
    adc #$08
    sta tmp1

    lda keep_turn
    sec
    sbc tmp2
    and #$3f
    tay
    ldx #$00
    lda sway,y
    bpl @add
    dex
@add:
    asl a
    clc
    adc ptr1
    sta ptr1
    txa
    adc ptr1+1
    sta ptr1+1
    inc tmp2
    lda tmp2
    cmp #KP_ROWS
    beq @done
    jmp @row
@done:
    rts

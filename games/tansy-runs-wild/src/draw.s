; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The sprite list. Tops are moved to even lines and one counter stands for two lines, so a sprite touches four
; counters. No line ever gets a ninth sprite; what gives way takes turns and is counted in drop_part.

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"
.include "chr.inc"

.export _draw_all, _draw_open
.export _drop_part, _seed_gone
.export one, lines, beat
.exportzp oam, tile, attr, class
.exportzp pic, mid, foot, base, mask, flip, drawn, count, top, line_at, way, room, left     ; solids.s borrows them

.import _stage_block, _pc_oam, _pc_chr_slot
.import _pic_shared, _pic_page
.import _hero_x, _hero_y, _hero_pic, _hero_arm, _hero_face, _hero_safe, _hero_hidden
.import _shot_on, _shot_kind, _shot_y, _shot_t, shot_sx
.import _foe_kind, _foe_y, _foe_pic, _foe_face, foe_sx, foe_sxh
.import _plant_on, _plant_col, _plant_row, _plant_age, _plant_life
.import _pick_kind, _pick_x, _pick_y, _wall_hint
.import bits_draw, bits_open
.import live, cast_live, her_flat, foe_flat, solids_open, her_solid, foe_solid, wrecks, cart
.importzp cam
.importzp tmp1, tmp2, tmp3

LINE_TOP   = 24                 ; nothing is drawn over the status strip
LINE_END   = 232
FIRST      = LINE_TOP / 2
LINES      = (LINE_END - LINE_TOP) / 2 + 4
EMPTY      = 119                ; a counter starts here, so that nine sprites make it negative
FULL       = EMPTY + 8
OAM_LAST   = 63 * 4
FLIP       = $40
BEHIND     = $20
INSIDE     = 32                 ; nearer to an edge than this, every part's place is worked out in 16 bits
UNSEEN     = 2                  ; steps until a seed has come to the popper's mouth
NOBODY     = $ff

RIGHTWARD  = 0                  ; way
LEFTWARD   = 1
AT_EDGE    = 2

DROP_SHOT  = 0                  ; class, the index of drop_part
DROP_FOE   = 1
DROP_SEED  = 2
DROP_REST  = 3

T_MILLET   = $40                ; the dot in the lower half, then in the upper half
T_MUSTARD  = $42
T_GOURD    = $44
T_TUFT     = $45
T_HAT      = $46
T_DROP     = $48
T_PEG      = $49
T_FLAG     = $4a
T_KNOCKED  = $4b
T_BUD      = $54                ; opening, open and drooping, two tiles each
T_PICKUP   = $5a                ; in the order of THING_BERRY to THING_TIN
T_HINT     = $5e

.segment "ZEROPAGE"
oam:        .res 1
pic:        .res 2
foot:       .res 1
mid:        .res 2
mid8:       .res 1              ; mid - 8, for actors that face left
base:       .res 2
mask:       .res 1
flip:       .res 1
drawn:      .res 1
count:      .res 1
top:        .res 1              ; the Y byte of the row
line_at:    .res 1
way:        .res 1
side:       .res 1
room:       .res 1
left:       .res 1
which:      .res 1
tile:       .res 1
attr:       .res 1
class:      .res 1

.segment "BSS"
_drop_part: .res 5              ; four classes, and what solids.s leaves out of its wrecks
_seed_gone: .res 1

.segment "XBSS"
lines = lines_used - FIRST
lines_used: .res LINES
oam_was:    .res 1
beat:       .res 1
first_foe:  .res 1
first_seed: .res 1
shown_seed: .res 1
dropped:    .res 1

.segment "RODATA"
seed_tile:  .byte T_MILLET, T_MUSTARD, T_GOURD, T_TUFT
seed_pal:   .byte 3, 3, 3, 2
shot_tile:  .byte 0, T_HAT, T_DROP, T_PEG, T_FLAG, T_KNOCKED
shot_pal:   .byte 0, 3, 2, 3, 1, 0
pickup_pal: .byte 1, 3, 1, 3
base_by:    .byte 128, 128 + 7  ; by the side an actor faces
mask_by:    .byte $80, $7f
flip_by:    .byte 0, FLIP

.segment "CODE"

_draw_open:
    lda #$ff
    ldx #$00
@park:
    sta _pc_oam,x
    inx
    bne @park
    stx oam_was
    jsr solids_open
    jmp bits_open

_draw_all:
    lda #EMPTY                  ; unrolled: 432 cycles in place of 606
.repeat LINES, n
    sta lines_used+n
.endrepeat
    lda #$00
    sta oam
    inc beat

    jsr her
    lda _hero_hidden
    beq @shown
    jsr behind
@shown:
    jsr their_shots
    jsr one_seed
    jsr foes
    jsr other_seeds
    jsr pickups
    jsr buds
    jsr hint
    jsr wrecks
    jsr bits_draw
    jsr cart

    ldx oam                     ; hide what the frame before had more
    lda #$ff
@rest:
    cpx oam_was
    bcs @parked
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    bne @rest
@parked:
    lda oam
    sta oam_was
    rts

; Every sprite in the list so far goes behind the picture.
behind:
    ldx oam
    beq @done
@sprite:
    lda _pc_oam-2,x
    ora #BEHIND
    sta _pc_oam-2,x
    dex
    dex
    dex
    dex
    bne @sprite
@done:
    rts

; ---- Pictures ---- pic, foot and class are set. Beside the picture's edge the sprites go one by one.

; The actor's middle on the screen: A low, X high. Y = its face, 0 right, 1 left.
aim_picture:
    sty side
    sta mid
    stx mid+1
    cpx #$00
    bne @edge
    cmp #INSIDE
    bcc @edge
    cmp #256 - INSIDE
    bcs @edge
    sbc #8 - 1                  ; C is clear
    sta mid8
    cpy #$00
    bne left_row_start
    ldy #RIGHTWARD
    sty way
    jmp right_row
@edge:
    lda #AT_EDGE
    sta way
    ldy #$00
    jmp edge_row

.macro begin_row done, off
    lda (pic),y
    beq done
    sta count
    iny
    lda (pic),y
    clc
    adc foot
    cmp #LINE_TOP
    bcc off
    cmp #LINE_END
    bcs off
    tax
    dex
    stx top
    lsr a
    tax
    lda oam
    cmp #OAM_LAST - 12
    bcs tight
    lda lines,x
    adc count
    bmi tight
    sta lines,x
    lda lines+1,x
    adc count
    bmi tight1
    sta lines+1,x
    lda lines+2,x
    adc count
    bmi tight2
    sta lines+2,x
    lda lines+3,x
    adc count
    bmi tight3
    sta lines+3,x
    ldx oam
.endmacro

left_row_start:
    ldy #LEFTWARD
    sty way
    dey
left_row:
    begin_row picture_done, off_picture
@sprite:
    iny
    lda mid8
    sec
    sbc (pic),y
    sta _pc_oam+3,x
    iny
    lda (pic),y
    sta _pc_oam+1,x
    iny
    lda (pic),y
    eor #FLIP
    sta _pc_oam+2,x
    lda top
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    dec count
    bne @sprite
    stx oam
    iny
    bne left_row
picture_done:                   ; what follows must stay within a branch of both kinds of row
    rts

; Passes over a row that lies above or below the picture. Y stands on its top.
off_picture:
    tya
    ldx count
@part:
    clc
    adc #3
    dex
    bne @part
    tay
    iny
next_row:
    lda way
    beq right_row
    lsr a
    bne @edge
    jmp left_row
@edge:
    jmp edge_row
tight:
    jmp slow_row

; Takes back what the row had already added to its first counters.
tight3:
    lda lines+2,x
    sec
    sbc count
    sta lines+2,x
tight2:
    lda lines+1,x
    sec
    sbc count
    sta lines+1,x
tight1:
    lda lines,x
    sec
    sbc count
    sta lines,x
    jmp slow_row

right_row:
    begin_row picture_done, off_picture
@sprite:
    iny
    lda (pic),y
    clc
    adc mid
    sta _pc_oam+3,x
    iny
    lda (pic),y
    sta _pc_oam+1,x
    iny
    lda (pic),y
    sta _pc_oam+2,x
    lda top
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    dec count
    bne @sprite
    stx oam
    iny
    bne right_row

; A row that cannot be drawn whole at once: its lines or the list are nearly full, or it is at the picture's edge.
; X = its first counter, Y stands on its top. A sprite's place is worked out in 16 bits, the part's own 128 too large.
slow_row:
    stx line_at
    ldx side
    lda mid
    sec
    sbc base_by,x
    sta base
    lda mid+1
    sbc #$00
    sta base+1
    lda mask_by,x
    sta mask
    lda flip_by,x
    sta flip
    ldx line_at
    lda lines,x
    cmp lines+1,x
    bcs @second
    lda lines+1,x
@second:
    cmp lines+2,x
    bcs @third
    lda lines+2,x
@third:
    cmp lines+3,x
    bcs @fourth
    lda lines+3,x
@fourth:
    eor #FULL
    sta room
    lda oam
    cmp #OAM_LAST - 12
    bcc @listed
    lda #OAM_LAST
    sbc oam
    lsr a
    lsr a
    cmp room
    bcs @listed
    sta room
@listed:
    lda #$00
    sta drawn
    ldx oam
@sprite:
    iny
    lda (pic),y
    eor mask
    clc
    adc base
    sta _pc_oam+3,x
    lda base+1
    adc #$00
    bne @skip
    lda room
    beq @drop
    dec room
    inc drawn
    iny
    lda (pic),y
    sta _pc_oam+1,x
    iny
    lda (pic),y
    eor flip
    sta _pc_oam+2,x
    lda top
    sta _pc_oam,x
    inx
    inx
    inx
    inx
@next:
    dec count
    bne @sprite
    stx oam
    ldx line_at
.repeat 4, n
    lda lines+n,x
    clc
    adc drawn
    sta lines+n,x
.endrepeat
    iny
    jmp next_row
@drop:
    stx left
    ldx class
    inc _drop_part,x
    ldx left
@skip:
    iny
    iny
    bne @next

edge_row:
    lda (pic),y
    beq @done
    sta count
    iny
    lda (pic),y
    clc
    adc foot
    cmp #LINE_TOP
    bcc @off
    cmp #LINE_END
    bcs @off
    tax
    dex
    stx top
    lsr a
    tax
    jmp slow_row
@off:
    jmp off_picture
@done:
    rts

; One sprite of its own: Y = its left edge, A = its top line, with tile, attr and class. C is set when it is drawn.
one:
    cmp #LINE_TOP
    bcc @gone
    cmp #LINE_END
    bcs @outside
    lsr a
    tax
    lda oam
    cmp #OAM_LAST
    bcs @drop
    lda #FULL - 1
    cmp lines,x
    bcc @drop
    cmp lines+1,x
    bcc @drop
    cmp lines+2,x
    bcc @drop
    cmp lines+3,x
    bcc @drop
    inc lines,x
    inc lines+1,x
    inc lines+2,x
    inc lines+3,x
    txa
    asl a
    sbc #$00                    ; C is clear: the line above the top
    ldx oam
    sta _pc_oam,x
    lda tile
    sta _pc_oam+1,x
    lda attr
    sta _pc_oam+2,x
    tya
    sta _pc_oam+3,x
    txa
    adc #$03                    ; C is set
    sta oam
    sec
    rts
@drop:
    ldx class
    inc _drop_part,x
@outside:
    clc
@gone:
    rts

; ---- Tansy ----

her:
    lda live
    beq @drawn
    jsr her_solid
    lda her_flat
    beq @blink
@drawn:
    ldx _hero_pic
    lda _pic_page,x
    clc
    adc #CHR_SPR_A_TANSY
    sta _pc_chr_slot+2
    lda _hero_safe
    and #$04
    bne @blink
    lda #DROP_REST
    sta class
    lda _hero_y
    and #$fe
    sta foot
    ldx _hero_arm
    beq @body
    jsr @picture
@body:
    ldx _hero_pic
@picture:
    txa
    asl a
    tax
    lda _pic_shared,x
    sta pic
    lda _pic_shared+1,x
    sta pic+1
    lda _hero_x
    sec
    sbc cam
    pha
    lda _hero_x+1
    sbc cam+1
    tax
    pla
    ldy _hero_face
    jmp aim_picture
@blink:
    rts

; ---- Enemies ---- each frame starts with another one and goes round the other way

foes:
    lda #DROP_FOE
    sta class
    ldx first_foe
    inx
    cpx #FOES
    bcc @start
    ldx #$00
@start:
    stx first_foe
    lda #FOES
    sta which
@foe:
    ldy _foe_kind,x
    beq @next
    stx tmp3
    lda cast_live
    bne @solid
@flat:
    lda _foe_y,x
    and #$fe
    sta foot
    lda _stage_block+SB_KINDS,y
    clc
    adc _foe_pic,x
    tay
    lda _stage_block+SB_PIC_LO,y
    sta pic
    lda _stage_block+SB_PIC_HI,y
    beq @next
    sta pic+1
    ldy _foe_face,x
    lda foe_sx,x
    pha
    lda foe_sxh,x
    tax
    inx
    cpx #$03                    ; $ff, 0 and 1: on the picture or beside it
    bcs @far
    dex
    pla
    jsr aim_picture
@back:
    ldx tmp3
@next:
    lda beat
    lsr a
    bcs @down
    inx
    cpx #FOES
    bcc @more
    ldx #$00
    beq @more
@down:
    dex
    bpl @more
    ldx #FOES - 1
@more:
    dec which
    bne @foe
    rts
@far:
    pla
    jmp @back
@solid:
    jsr foe_solid
    lda foe_flat
    beq @back
    ldx tmp3
    ldy _foe_kind,x
    bne @flat

; ---- Shots ----

their_shots:
    lda #DROP_SHOT
    sta class
    ldx #FSHOTS - 1
@shot:
    lda _shot_on+SHOTS,x
    beq @next
    lda _shot_t+SHOTS,x
    beq @next
    stx which
    ldy _shot_kind+SHOTS,x
    lda shot_pal,y
    sta attr
    lda shot_tile,y
    sta tile
    lda shot_sx+SHOTS,x
    cpy #FSH_HAT
    beq @hat
    sec
    sbc #4
    bcc @next
    tay
    lda _shot_y+SHOTS,x
    sbc #4
    jsr one
@back:
    ldx which
@next:
    dex
    bpl @shot
    rts
@hat:
    pha
    sec
    sbc #8
    bcc @half
    tay
    lda _shot_y+SHOTS,x
    sbc #4
    jsr one
    ldx which
@half:
    inc tile
    pla
    cmp #256 - 8
    bcs @next
    tay
    lda _shot_y+SHOTS,x
    sbc #4 - 1                  ; C is clear
    jsr one
    jmp @back

; One of Tansy's seeds comes before the enemies, another one each frame, so that she always sees one fly.
one_seed:
    lda #DROP_SEED
    sta class
    lda #$00
    sta _seed_gone
    lda _drop_part+DROP_SEED
    sta dropped
    lda #NOBODY
    sta shown_seed
    lda #SHOTS
    sta which
    ldx first_seed
@try:
    inx
    cpx #SHOTS
    bcc @seed
    ldx #$00
@seed:
    lda _shot_on,x
    beq @next
    lda _shot_t,x
    cmp #UNSEEN
    bcc @next
    stx tmp3
    jsr seed
    ldx tmp3
    bcc @next
    stx shown_seed
    stx first_seed
    rts
@next:
    dec which
    bne @try
    lda _drop_part+DROP_SEED    ; a seed beside the picture is not a loss
    cmp dropped
    beq @done
    inc _seed_gone
@done:
    rts

other_seeds:
    lda shown_seed
    bmi @none
    lda #DROP_SEED
    sta class
    ldx #SHOTS - 1
@seed:
    lda _shot_on,x
    beq @next
    lda _shot_t,x
    cmp #UNSEEN
    bcc @next
    cpx shown_seed
    beq @next
    stx tmp3
    jsr seed
    ldx tmp3
@next:
    dex
    bpl @seed
@none:
    rts

; Seed X. Millet and mustard are small dots: the odd slots use the lower half of a tile that ends at the gun's line,
; the even ones the upper half of one that starts there, so two of them never share a line.
seed:
    lda shot_sx,x
    sec
    sbc #4
    bcc @out
    sta left
    ldy _shot_kind,x
    lda seed_pal,y
    sta attr
    lda seed_tile,y
    sta tile
    cpy #SEED_GOURD
    ldy left
    bcs @round
    txa
    lsr a
    bcc @upper
    lda _shot_y,x
    sbc #8
    jmp one
@upper:
    inc tile
    lda _shot_y,x
    jmp one
@round:
    lda _shot_y,x
    sbc #4
    jmp one
@out:
    rts

; ---- The rest ----

pickups:
    lda #DROP_REST
    sta class
    ldx #PICKUPS - 1
@one:
    lda _pick_kind,x
    beq @next
    sec
    sbc #THING_BERRY
    tay
    lda pickup_pal,y
    sta attr
    tya
    clc
    adc #T_PICKUP
    sta tile
    stx which
    txa
    asl a
    tay
    lda _pick_x,y
    sec
    sbc cam
    sta left
    lda _pick_x+1,y
    sbc cam+1
    bne @next
    lda left
    sbc #4                      ; C is set
    bcc @next
    tay
    lda _pick_y,x
    sbc #8
    jsr one
    ldx which
@next:
    dex
    bpl @one
    rts

; Buds that are sprites, because the band under them moves.
buds:
    ldx #PLANTS - 1
@bud:
    lda _plant_on,x
    bpl @next
    stx which
    lda #T_BUD
    ldy _plant_age,x
    cpy #PLANT_OPEN_FRAMES
    bcc @step
    lda #T_BUD + 2
    pha
    txa
    asl a
    tay
    pla
    ldx _plant_life+1,y
    bne @step
    ldx _plant_life,y
    cpx #PLANT_WARN_FRAMES
    bcs @step
    lda #T_BUD + 4
@step:
    sta tile
    lda #1
    sta attr
    ldx which
    lda _plant_row,x
    asl a
    asl a
    asl a
    asl a
    adc #96 + 8
    sta tmp2
    lda _plant_col,x
    asl a
    asl a
    asl a
    asl a
    sec
    sbc cam
    pha
    tay
    lda tmp2
    jsr one
    inc tile
    pla
    clc
    adc #8
    tay
    lda tmp2
    jsr one
    ldx which
@next:
    dex
    bpl @bud
    rts

hint:
    lda _wall_hint
    beq @none
    lda #T_HINT
    sta tile
    lda #1
    sta attr
    lda _hero_x
    sec
    sbc cam
    ldx _hero_face
    beq @right
    sbc #16 + 8
@right:
    clc
    adc #8
    tay
    lda _hero_y
    sec
    sbc #16
    jmp one
@none:
    rts

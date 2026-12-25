; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The zero page of stage 2's piece, 48 bytes at most, and the functions that are much smaller here than in C.
; washday.h names both for the C files.

.include "engine.inc"
.include "gen_data.inc"

.export _shielded, _kite_place, _kite_arc

.import _hero_x, _hero_y, _hero_on_plant
.import _plant_on, _plant_col, _plant_row, _plant_life
.import _foe_xl, _foe_xh, _foe_y, _foe_pic, _foe_face, _boss_st
.importzp _f, _x
.importzp tmp1, tmp2, tmp3, tmp4

CHEST      = 12
WILTS_BY   = 9                  ; four times as fast: a thought is every third frame
WILTS_SOON = 102                ; plants.c shows the last 90 frames of a plant and must not miss their start

BOX        = FOES - 1
LEGS       = FOES - 2
ROPE_A     = FOES - 3
ROPE_B     = FOES - 4
BOX_UP     = 16                 ; the feet of the box above those of the legs
MIDDLE     = 128
ROPE_TOP   = 100
ROPE_STEEP = 0                  ; the poses of the rope: steep, slant, flat
HOME_L     = 40
HOME_R     = 216
LIP        = 128
LIP_L      = 108
LIP_R      = 148

.segment "STAGE2ZP": zeropage

.exportzp _wind_way, _blowing, _huff_t, _huff_blows, _huff_left
.exportzp _next_way, _next_col, _wind_t, _puff_x, _puff_n, _puff_line, _line_t, _sag_row, _sag
.exportzp _i, _j, _a, _b
_wind_way:   .res 1
_blowing:    .res 1
_huff_t:     .res 1
_huff_blows: .res 1
_huff_left:  .res 1
_next_way:   .res 1
_next_col:   .res 1
_wind_t:     .res 2
_puff_x:     .res 1
_puff_n:     .res 1
_puff_line:  .res 1
_line_t:     .res 1
_sag_row:    .res 1
_sag:        .res 2
_i:          .res 1
_j:          .res 1
_a:          .res 1
_b:          .res 1

.exportzp _kite_t, _kite_side, _kite_back, _kite_n, _kite_x, _kite_y, _kite_far, _kite_step, _peg_at, _pose, _torn, _wince
_kite_t:     .res 1
_kite_side:  .res 1
_kite_back:  .res 1
_kite_n:     .res 1
_kite_x:     .res 1
_kite_y:     .res 1
_kite_far:   .res 2
_kite_step:  .res 2
_peg_at:     .res 1
_pose:       .res 1
_torn:       .res 1
_wince:      .res 1

.segment "STAGE2"

; ---- 1 when a plant stands between enemy f and her, in the rows and columns that the wind crosses. It wilts faster ----
; tmp1 and tmp2: the columns, tmp3 and tmp4: the rows, the smaller one first

_shielded:
    lda _hero_x
    ldx _hero_x+1
    jsr column
    sta tmp1
    lda _x
    ldx _x+1
    jsr column
    cmp tmp1
    bcs @columns
    ldx tmp1
    sta tmp1
    txa
@columns:
    sta tmp2
    lda _hero_y
    sec
    sbc #CHEST
    jsr row
    sta tmp3
    ldx _f
    lda _foe_y,x
    sec
    sbc #$01
    jsr row
    cmp tmp3
    bcs @rows
    ldx tmp3
    sta tmp3
    txa
@rows:
    sta tmp4
    ldx #PLANTS - 1
@plant:
    lda _plant_on,x
    beq @next
    ldy _hero_on_plant
    dey
    sty _i
    cpx _i
    beq @next
    ldy _plant_col,x
    cpy tmp1
    bcc @next
    dey
    cpy tmp2
    bcs @next
    ldy _plant_row,x
    cpy tmp3
    bcc @next
    dey
    bmi @met
    cpy tmp4
    bcc @met
@next:
    dex
    bpl @plant
    lda #$00
    rts
@met:
    and #PL_READY
    bne @yes
    txa
    asl a
    tax
    lda _plant_life,x
    ldy _plant_life+1,x
    bne @wilts
    cmp #WILTS_SOON + 1
    bcc @yes
@wilts:
    sec
    sbc #WILTS_BY
    sta _plant_life,x
    bcs @yes
    dec _plant_life+1,x
@yes:
    lda #$01
    ldx #$00
    rts

; A and X: the low and the high byte of a place. Returns its column
column:
    stx tmp4
    ldx #$04
@half:
    lsr tmp4
    ror a
    dex
    bne @half
    rts

; A: a line. Returns its row
row:
    lsr a
    lsr a
    lsr a
    lsr a
    sec
    sbc #ROW_FIRST
    rts

; ---- The boss. Puts it where kite_far says and returns the line of its feet there ----

_kite_arc:
    lda _kite_side
    beq @left
    lda #HOME_R
    sec
    sbc _kite_far+1
    jmp @there
@left:
    lda #HOME_L
    clc
    adc _kite_far+1
@there:
    sta _kite_x
    jsr off_middle
    lsr a
    lsr a
    tax
    lda arc,x
    ldx #$00
    rts

; The distance of kite_x from the middle
off_middle:
    lda _kite_x
    sec
    sbc #MIDDLE
    bcs @right
    eor #$ff
    adc #$01
@right:
    rts

; The line of its feet by the distance from the middle, one for four pixels
arc:
    .byte 88, 88, 88, 88, 89, 91, 95, 100, 106, 113, 121, 130, 140, 150, 160, 168, 174, 176, 174, 167, 156, 143, 132

; ---- Puts every part where kite_x and kite_y say. The rope has two, at a quarter and at three quarters of its way ----

_kite_place:
    lda _hero_y                 ; the hood keeps her head out of the open winch, but her feet get in
    cmp #LIP
    bne @parts
    lda _hero_x
    cmp #LIP_L
    bcc @parts
    cmp #LIP_R + 1
    bcs @parts
    cmp #MIDDLE
    bcs :+
    dec _hero_x
    bcc @parts
:   inc _hero_x
@parts:
    lda _kite_x
    sta _foe_xl+BOX
    sta _foe_xl+LEGS
    lda _kite_y
    sta _foe_y+LEGS
    sec
    sbc #BOX_UP
    sta _foe_y+BOX
    ldx _boss_st
    cpx #BS_DOWN
    beq @done
    ldx #ROPE_TOP / 4
    jsr quarters
    sta _foe_y+ROPE_A
    lda tmp1
    clc
    adc #ROPE_TOP / 2
    sta _foe_y+ROPE_B
    lda _kite_x
    ldx #MIDDLE / 4
    jsr quarters
    sta _foe_xl+ROPE_A
    lda tmp1
    clc
    adc #MIDDLE / 2
    sta _foe_xl+ROPE_B
    jsr off_middle
    sta tmp1
    lda _kite_y
    sec
    sbc #ROPE_TOP
    bcs @under
    eor #$ff
    adc #$01
@under:
    ldy #ROPE_STEEP
    cmp tmp1
    bcs @pose
    iny
    lsr tmp1
    cmp tmp1
    bcs @pose
    iny
@pose:
    sty _foe_pic+ROPE_A
    sty _foe_pic+ROPE_B
    lda _kite_y
    cmp #ROPE_TOP + 1
    lda #$00
    rol a
    ldx _kite_x
    bmi @face
    eor #$01
@face:
    sta _foe_face+ROPE_A
    sta _foe_face+ROPE_B
@done:
    rts

; A: a place, X: a quarter of the other end of the rope. tmp1 = their sum with a quarter of A, A = that and half of A
quarters:
    stx tmp1
    lsr a
    sta tmp2
    lsr a
    clc
    adc tmp1
    sta tmp1
    adc tmp2
    rts

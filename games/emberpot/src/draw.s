; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; An object asks for all its lines before a sprite of it is drawn, so it is shown whole or not at all.

.include "defs.inc"

.export _draw_begin, _draw_again, _draw_effect, _draw_all
.export _ef_x, _ef_y, _draw_left_out
.export draw_reset, strips, left_out, draw_one, draw_end, ask_12, ask_13, give_back, give_back_at
.exportzp ox, oy, need, last, oam_at, free

.import live_foe, live_moth, live_pot, live_reset, model_of
.importzp _live
.import _pc_oam
.importzp _pc_frames
.import _gfx_foe, _gfx_pot, _gfx_effect, _one_tile, _one_attr, _foe_base
.import _m_kind, _m_x, _m_y, _m_z, _m_dir, _m_state, _m_flags, _m_frame
.import _s_on, _s_x, _s_y
.import _j_state, _j_x, _j_y, _j_who
.import _lumps
.import stat_row

STRIPS      = 124               ; of two lines each; the last few lie below the picture
MOST        = 8                 ; sprites on a line
EMPTY       = 128 - MOST - 1    ; one sprite too many sets bit 7
TILE        = 8
SPRITES     = 63                ; one less than the console has, so that oam_at never wraps to 0
EFFECT_MOST = 12                ; sprites of effects in one frame
LUMP_UP     = 8
LIVE_UP     = 3                 ; how much higher the lid of the solid pot is
FOES        = MOVERS - FOE_SLOT
HIDDEN      = $ff
OAM         = _pc_oam

.segment "ZEROPAGE"
rec:            .res 2          ; the object's record, as gfx_spr.h describes it
ox:             .res 1
oy:             .res 1
base:           .res 1
flip:           .res 1
need:           .res 1
last:           .res 1
oam_at:         .res 1
free:           .res 1
strip:          .res 1
jar_top:        .res 1          ; from a jar's middle up to its first line

.segment "XBSS"
strips:         .res STRIPS
oam_old:        .res 1          ; where the list of the last frame ended; 0: anywhere
turn:           .res 1          ; the enemy that is asked first
left:           .res 1
parts:          .res 1
owner:          .res 1
missed:         .res 1
id:             .res 1
asked:          .res 1
asked_x:        .res EFFECT_ROOM
asked_y:        .res EFFECT_ROOM
asked_id:       .res EFFECT_ROOM

.segment "BSS"
_ef_x:          .res 1
_ef_y:          .res 1
_draw_left_out: .res 1

.segment "CODE"

draw_reset:
    lda #$00
    sta oam_old
    sta turn
    sta asked
    jmp live_reset

; void draw_begin(void)
_draw_begin:
    lda #$00
    sta asked
; void draw_again(void): the same, but the effects of the last frame stay asked for.
_draw_again:
    lda #EMPTY
.repeat STRIPS, n
    sta strips+n
.endrepeat
    rts

; void __fastcall__ draw_effect(unsigned char id)
_draw_effect:
    ldx asked
    cpx #EFFECT_ROOM
    bcs @full
    sta asked_id,x
    lda _ef_x
    sta asked_x,x
    lda _ef_y
    sta asked_y,x
    inc asked
@full:
    rts

; X = first strip, need = sprites on each line, carry clear. Carry set afterwards: no room, and nothing is counted.
.macro ASK_STRIP n
    .local fits
    lda strips+n,x
    adc need
    bpl fits
    ldy #n
    jmp give_back
fits:
    sta strips+n,x
.endmacro

ask_13:
    ASK_STRIP 12
ask_12:
    ASK_STRIP 11
    ASK_STRIP 10
    ASK_STRIP 9
ask_9:
    ASK_STRIP 8
ask_8:
    ASK_STRIP 7
    ASK_STRIP 6
    ASK_STRIP 5
ask_5:
    ASK_STRIP 4
ask_4:
    ASK_STRIP 3
    ASK_STRIP 2
    ASK_STRIP 1
    ASK_STRIP 0
    rts

; The same for one sprite on each line, which most objects need.
.macro ASK_ONE n
    inc strips+n,x
    bmi one_full
.endmacro

one_9:
    ASK_ONE 8
one_8:
    ASK_ONE 7
    ASK_ONE 6
    ASK_ONE 5
one_5:
    ASK_ONE 4
one_4:
    ASK_ONE 3
    ASK_ONE 2
    ASK_ONE 1
    ASK_ONE 0
    clc
    rts

; Takes back the counts from the last strip down to the full one, the only one with bit 7 set.
one_full:
    txa
    clc
    adc last
    tax
@one:
    lda strips,x
    dec strips,x
    dex
    asl a
    bcc @one
    rts

; Y = the strip that was full, last = the highest that was asked.
give_back:
    stx strip
    tya
    clc
    adc strip
    tax
give_back_at:                   ; X = that strip itself
@one:
    cpy last
    beq @done
    inx
    iny
    lda strips,x
    sec
    sbc need
    sta strips,x
    jmp @one
@done:
    sec
    rts

; Four sprites in the order top left, top right, bottom left, bottom right, around ox, oy: every record of four is so.
draw_four:
    lda free
    cmp #$04
    bcc @out
    lda #$02
    sta need
    lda oy
    sec
    sbc #TILE
    sta oy
    lsr a
    tax
    bcs @odd
    lda #7
    sta last
    jsr ask_8
    bcc @fits
@out:
    jmp left_out
@odd:
    lda #8
    sta last
    clc
    jsr ask_9
    bcs @out
@fits:
    lda free
    sbc #$03                    ; carry is clear: four less
    sta free
    ldx oam_at
    ldy oy
    dey
    tya
    sta OAM,x
    sta OAM+4,x
    clc
    adc #TILE
    sta OAM+8,x
    sta OAM+12,x
    ldy #$06
.repeat 4, n
    lda (rec),y
    adc base                    ; never carries: tile numbers end at 255
    sta OAM+1+4*n,x
    iny
    lda (rec),y
    eor flip
    sta OAM+2+4*n,x
    .if n < 3
    iny
    iny
    iny
    .endif
.endrepeat
    ldy ox
    tya
    sbc #TILE - 1               ; carry is clear
    bit flip
    bvc @right
    sta OAM+7,x
    sta OAM+15,x
    tya
    sta OAM+3,x
    sta OAM+11,x
    jmp @placed
@right:
    sta OAM+3,x
    sta OAM+11,x
    tya
    sta OAM+7,x
    sta OAM+15,x
@placed:
    txa
    clc
    adc #$10
    sta oam_at
    rts

; One sprite with its middle at ox, oy: every record of one is so.
draw_single:
    jsr place_one
    bcs @out
    ldy #$06
    lda (rec),y
    adc base
    sta OAM+1,x
    iny
    lda (rec),y
    eor flip
    sta OAM+2,x
@out:
    rts

left_out:
    inc _draw_left_out
    sec
    rts

no_parts:
    clc
    rts

; Draws the object rec at ox, oy; base is added to its tiles, flip is 0 or SPR_FLIP_H. Carry set: it was left out.
draw_object:
    ldy #$00
    lda (rec),y
    cmp #$04
    bne @not_four
    jmp draw_four
@not_four:
    cmp #$01
    beq draw_single
    cmp #$00
    beq no_parts
    cmp free
    beq @enough
    bcs left_out
@enough:
    sta last
    iny
    lda (rec),y
    sta need
    iny
    lda (rec),y
    clc
    adc oy
    lsr a
    tax
    iny
    lda (rec),y                 ; 8 or 16 lines, and one strip more when the first line is odd
    adc #$00
    ldy last
    sty parts
    ldy #8
    cmp #16
    bcc @short
    bne @nine
    dey
    sty last
    clc
    jsr ask_8
    jmp @asked
@nine:
    sty last
    clc
    jsr ask_9
    jmp @asked
@short:
    cmp #TILE
    bne @five
    ldy #3
    sty last
    clc
    jsr ask_4
    jmp @asked
@five:
    ldy #4
    sty last
    clc
    jsr ask_5
@asked:
    bcs left_out

    lda free
    sec
    sbc parts
    sta free
    lda parts
    asl a
    asl a
    adc #$04
    sta last                    ; where the record ends
    dec oy                      ; the console draws a sprite one line below its number
    ldx oam_at
    ldy #$04
    lda flip
    bne @left
@right:
    lda (rec),y
    clc
    adc ox
    sta OAM+3,x
    iny
    lda (rec),y
    clc
    adc oy
    sta OAM,x
    iny
    lda (rec),y
    clc
    adc base
    sta OAM+1,x
    iny
    lda (rec),y
    sta OAM+2,x
    iny
    inx
    inx
    inx
    inx
    cpy last
    bne @right
    stx oam_at
    clc
    rts

@left:
    lda ox
    sec
    sbc #TILE
    sta ox
@mirrored:
    lda ox
    sec
    sbc (rec),y
    sta OAM+3,x
    iny
    lda (rec),y
    clc
    adc oy
    sta OAM,x
    iny
    lda (rec),y
    clc
    adc base
    sta OAM+1,x
    iny
    lda (rec),y
    eor #SPR_FLIP_H
    sta OAM+2,x
    iny
    inx
    inx
    inx
    inx
    cpy last
    bne @mirrored
    stx oam_at
    clc
    rts

; Y = a ONE_ number: one sprite with its middle at ox, oy. Carry set: it was left out.
draw_one:
    sty id
    jsr place_one
    bcs @out
    ldy id
    lda _one_tile,y
    sta OAM+1,x
    lda _one_attr,y
    sta OAM+2,x
@out:
    rts

; Room and place for one sprite with its middle at ox, oy: gives X = its bytes in the list. Carry set: it was left out.
place_one:
    lda free
    beq @out
    lda oy
    sec
    sbc #TILE / 2
    tay
    lsr a
    tax
    bcs @odd
    lda #3
    sta last
    jsr one_4
    bcc @fits
@out:
    jmp left_out
@odd:
    lda #4
    sta last
    jsr one_5
    bcs @out
@fits:
    dec free
    ldx oam_at
    dey
    tya
    sta OAM,x
    lda ox
    sbc #TILE / 2 - 1           ; carry is clear
    sta OAM+3,x
    txa
    clc
    adc #$04
    sta oam_at
    rts

; X = jar. Two sprites, one above the other.
draw_jar:
    lda free
    cmp #$02
    bcc @out
    lda _j_x,x
    sbc #TILE / 2               ; carry is set
    sta ox
    lda _j_y,x
    sec
    sbc jar_top
    tay
    lsr a
    tax
    bcs @odd
    lda #7
    sta last
    jsr one_8
    bcc @fits
@out:
    jmp left_out
@odd:
    lda #8
    sta last
    jsr one_9
    bcs @out
@fits:
    dec free
    dec free
    ldx oam_at
    lda ox
    sta OAM+3,x
    sta OAM+7,x
    dey
    tya
    sta OAM,x
    adc #TILE                   ; carry is clear
    sta OAM+4,x
    lda _one_tile+ONE_JAR_TOP
    sta OAM+1,x
    lda _one_tile+ONE_JAR_FOOT
    sta OAM+5,x
    lda _one_attr+ONE_JAR_TOP
    sta OAM+2,x
    lda _one_attr+ONE_JAR_FOOT
    sta OAM+6,x
    txa
    clc
    adc #$08
    sta oam_at
    rts

; X = mover. Sets ox, oy and flip.
stand_at:
    lda _m_x,x
    sta ox
    lda _m_y,x
    sec
    sbc _m_z,x
    sta oy
    lda #$00
    sta flip
    rts

; X = an enemy that is in the field. Keeps X in id. Carry set: it was left out.
draw_foe:
    stx id
    lda _live
    beq @flat
    ldy _m_kind,x
    lda model_of,y
    beq @goes_flat
    jmp live_foe
@goes_flat:
    cpy #K_MOTH
    bne @flat
    lda _m_frame,x
    cmp #FR_HURT
    bne @flat
    jmp live_moth
@flat:
    lda _m_flags,x
    bpl @shown
    lda _pc_frames
    lsr a
    bcs @blinks
@shown:
    lda _m_x,x
    sta ox
    lda _m_y,x
    sec
    sbc _m_z,x
    sta oy
    ldy _m_kind,x
    lda _foe_base,y
    sta base
    lda _m_frame,x
    asl a
    adc stat_row,y              ; FOE_FRAMES addresses are as many bytes as a row of foe_stats
    tay
    lda _gfx_foe,y
    sta rec
    lda _gfx_foe+1,y
    sta rec+1
    lda _m_dir,x
    lsr a
    bcs @upright
    beq @faces
    and #DIR_LEFT / 2           ; DIR_NONE looks right
    beq @faces
@mirror:
    lda #SPR_FLIP_H
@faces:
    sta flip
    jmp draw_object
@upright:
    lda _m_frame,x
    cmp #FR_UP
    beq @steps
    cmp #FR_DOWN
    bne @straight
@steps:
    lda _m_y,x                  ; up and down have one drawing; its mirror image is the second step
    and #$04
    bne @mirror
@straight:
    lda #$00
    beq @faces
@blinks:
    clc
    rts
.assert FOE_FRAMES * 2 = FS_BYTES, error, "gfx_foe rows and foe_stats rows differ in length"

draw_pots:
    ldx #FOE_SLOT - 1
@one:
    lda _m_state,x
    beq @next
    stx owner
    jsr draw_pot
    ldx owner
@next:
    dex
    bpl @one
    rts

draw_pot:
    lda _live
    bne @shown
    lda _m_flags,x
    bpl @shown
    lda _pc_frames
    lsr a
    bcs @done
@shown:
    ldy #JARS - 1
@jar:
    lda _j_state,y
    cmp #J_ON_LID
    beq @has_jar
    dey
    bpl @jar
    lda _lumps
    beq @bare
    lda _m_frame,x
    cmp #POT_BURST
    bcs @bare
    jsr stand_at
    lda _live
    beq @low
    lda #LIVE_UP
@low:
    clc
    adc #LUMP_UP
    eor #$ff
    sec
    adc oy
    sta oy
    ldy #ONE_LUMP
    jsr draw_one
    ldx owner
    jmp @bare
@has_jar:
    tya
    tax
    lda _live
    beq @flat_lid
    lda #TILE + LIVE_UP
    sta jar_top
@flat_lid:
    jsr draw_jar
    lda #TILE
    sta jar_top
    ldx owner
@bare:
    lda _live
    beq @flat
    jmp live_pot
@flat:
    jsr stand_at
    lda #$00
    sta base
    lda _m_dir,x
    cmp #DIR_LEFT
    bne @faces
    lda _m_frame,x
    cmp #POT_BURST
    bcs @faces
    lda #SPR_FLIP_H
    sta flip
@faces:
    lda _m_frame,x
    asl a
    tay
    lda _gfx_pot,y
    sta rec
    lda _gfx_pot+1,y
    sta rec+1
    jmp draw_object
@done:
    rts

; Y = the first of the two drawings that shots of this kind show by turns: leaves its tile in base, the rest in flip.
shots_look:
    lda _pc_frames
    and #$04
    beq @first
    iny
@first:
    lda _one_tile,y
    sta base
    lda _one_attr,y
    sta flip
    rts

; X = shot. Keeps X. What draw_one does, without its calls: there may be eight.
draw_shot:
    stx left
    lda free
    beq @out
    lda _s_x,x
    sec
    sbc #TILE / 2
    sta ox
    lda _s_y,x
    sec
    sbc #TILE / 2
    tay
    lsr a
    tax
    bcs @odd
    lda #3
    sta last
    jsr one_4
    bcc @fits
@out:
    inc _draw_left_out
    ldx left
    rts
@odd:
    lda #4
    sta last
    jsr one_5
    bcs @out
@fits:
    dec free
    ldx oam_at
    dey
    tya
    sta OAM,x
    lda ox
    sta OAM+3,x
    lda base
    sta OAM+1,x
    lda flip
    sta OAM+2,x
    txa
    adc #$04                    ; carry is clear
    sta oam_at
    ldx left
    rts

; void draw_all(void)
_draw_all:
    lda #$00
    sta _draw_left_out
    sta oam_at
    lda #TILE
    sta jar_top
    lda #SPRITES
    sta free

    jsr draw_pots

    ldy #ONE_SEED
    jsr shots_look
    ldx #SHOTS - 1
@seed:
    lda _s_on,x
    beq @no_seed
    jsr draw_shot
@no_seed:
    dex
    cpx #SEED_SHOT - 1
    bne @seed

    ldx #JARS - 1
@thief:
    lda _j_state,x
    cmp #J_CARRIED
    bne @no_thief
    stx left
    jsr draw_jar
    ldx left
    ldy _j_who,x
    lda _m_state,y
    beq @no_thief
    tya
    tax
    jsr draw_foe
    ldx left
@no_thief:
    dex
    bpl @thief

    ldx #JARS - 1
@jar:
    lda _j_state,x
    cmp #J_LOOSE
    beq @lies
    cmp #J_FLYING
    bne @no_jar
@lies:
    stx id
    jsr draw_jar
    ldx id
@no_jar:
    dex
    bpl @jar

    ldy #ONE_EMBER
    jsr shots_look
    ldx #SEED_SHOT - 1
@ember:
    lda _s_on,x
    beq @no_ember
    jsr draw_shot
@no_ember:
    dex
    bpl @ember

    jsr draw_foes
    jsr draw_effects

; Hides what the last frame has beyond the list of this one.
draw_end:
    ldx oam_at
    lda oam_old
    beq @hide
    cpx oam_old
    bcs @hidden
@hide:
    lda #HIDDEN
@sprite:
    sta OAM,x
    inx
    inx
    inx
    inx
    cpx oam_old
    bne @sprite
@hidden:
    lda oam_at
    sta oam_old
    rts

; The enemies without a jar, starting with the first that was left out in the last frame.
draw_foes:
    lda #FOES
    sta left
    lda #NO_CELL
    sta missed
    ldx turn
    cpx #FOE_SLOT
    bcs @one
    ldx #FOE_SLOT
@one:
    lda _m_state,x
    beq @next
    lda _m_flags,x
    and #MF_JAR
    bne @next
    jsr draw_foe
    ldx id
    bcc @next
    lda missed
    cmp #NO_CELL
    bne @next
    stx missed
@next:
    inx
    cpx #MOVERS
    bcc @more
    ldx #FOE_SLOT
@more:
    dec left
    bne @one
    lda missed
    cmp #NO_CELL
    beq @done
    sta turn
@done:
    rts

draw_effects:
    lda free
    cmp #EFFECT_MOST
    bcc @few
    lda #EFFECT_MOST
    sta free
@few:
    lda #$00
    sta base
    sta flip
    ldx #$00
@one:
    cpx asked
    beq @done
    stx id
    lda asked_x,x
    sta ox
    lda asked_y,x
    sta oy
    lda asked_id,x
    asl a
    tay
    lda _gfx_effect,y
    sta rec
    lda _gfx_effect+1,y
    sta rec+1
    jsr draw_object
    ldx id
    inx
    bne @one
@done:
    rts

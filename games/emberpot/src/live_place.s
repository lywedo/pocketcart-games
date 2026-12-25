; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; Puts the sprites that the host cut from a solid into the sprite list. A crowd asks this six times a frame, so the
; common case, two bands of two sprites, has no loop.

.include "defs.inc"

.export stand, place

.import _pc_oam, _solid_pot, strips, left_out, ask_12, ask_13, give_back, give_back_at
.import _m_x, _m_y, _m_z, _m_flags
.importzp _pc_frames
.importzp ox, oy, need, last, oam_at, free, attr, feet

LIST         = $4200            ; sprites; for each band of 8 lines, the lowest first: line, (dx, tile, last) ..; 0
BAND         = 7                ; bytes of a band of two sprites
PAIR         = 8                ; bytes of two sprites in the console's list
OAM          = _pc_oam

HEAD         = _solid_pot       ; six bytes for each model, the pot first, then the enemies
H_LEFT       = 1
H_DROP       = 4
FLASH        = 3                ; the palette of a hit

.segment "ZEROPAGE"
top:            .res 1

.segment "CODE"

; A band of two sprites, the n-th from below.
.macro PAIR_OF n
    lda LIST+1+n*BAND
    clc
    adc oy
    sta OAM+n*PAIR,x
    sta OAM+4+n*PAIR,x
    lda LIST+2+n*BAND
    clc
    adc ox
    sta OAM+3+n*PAIR,x
    lda LIST+5+n*BAND
    clc
    adc ox
    sta OAM+7+n*PAIR,x
    lda LIST+3+n*BAND
    sta OAM+1+n*PAIR,x
    lda LIST+6+n*BAND
    sta OAM+5+n*PAIR,x
.endmacro

; Two sprites more on the strip X + n. Carry is clear before and after.
.macro TWO_ON n, full
    lda strips+n,x
    adc #$02
    bmi full
    sta strips+n,x
.endmacro

; Y = the model's six bytes, X = mover, attr = its palette, feet: stands it on its place and draws it.
stand:
    lda _m_flags,x
    bpl @plain
    lda _pc_frames
    and #$04
    beq @plain
    lda #FLASH
    sta attr
@plain:
    lda _m_x,x
    sec
    sbc HEAD+H_LEFT,y
    sta ox
    lda _m_y,x
    sec
    sbc _m_z,x
    clc
    adc feet
    clc
    adc HEAD+H_DROP,y
    sta oy

; The list of the chosen channel at ox, oy in the palette attr, whole or not at all. Carry set: it was left out.
place:
    lda free
    cmp LIST                    ; the read that makes the list
    bcs @room
    jmp left_out
@mixed:
    jmp mixed
@room:
    lda LIST+1+3
    ora LIST+1+3+BAND
    bne @mixed
    lda LIST
    cmp #$04
    beq @two
    jmp three
@two:
    lda LIST+1+BAND
    sec
    adc oy
    lsr a
    tax
    bcc @even
    clc
    TWO_ON 8, @full_8
@even:
    TWO_ON 7, @full_7
    TWO_ON 6, @full_6
    TWO_ON 5, @full_5
    TWO_ON 4, @full_4
    TWO_ON 3, @full_3
    TWO_ON 2, @full_2
    TWO_ON 1, @full_1
    TWO_ON 0, @full_0
    ldx oam_at
    jmp two_bands

@full_8:
    ldy #8
    bne @full
@full_7:
    ldy #7
    bne @full
@full_6:
    ldy #6
    bne @full
@full_5:
    ldy #5
    bne @full
@full_4:
    ldy #4
    bne @full
@full_3:
    ldy #3
    bne @full
@full_2:
    ldy #2
    bne @full
@full_1:
    ldy #1
    bne @full
@full_0:
    ldy #0
@full:
    lda LIST+1+BAND
    sec
    adc oy
    and #$01
    ora #$08
    sta last
    dec last
    lda #$02
    sta need
    jsr give_back
    jmp left_out

not_three:
    jmp mixed
three:
    lda LIST+1+6
    beq not_three               ; three sprites in this band
    lda LIST+1+6+BAND
    beq not_three
    lda LIST
    cmp #$05                    ; the highest band has one sprite
    beq @counts
    cmp #$06
    bne not_three
    lda LIST+1+3+2*BAND
    bne not_three
@counts:
    lda #$02
    sta need
    lda LIST+1+2*BAND
    sec
    adc oy
    lsr a
    tax
    bcs @odd
    lda #11
    sta last
    jsr ask_12
    bcc @fits
@out:
    jmp left_out
@odd:
    lda #12
    sta last
    clc
    jsr ask_13
    bcs @out
@fits:
    ldx oam_at
    dec free
    lda LIST+1+3+2*BAND
    beq @pair
    txa
    adc #PAIR / 2
    sta oam_at
    lda LIST+1+2*BAND
    clc
    adc oy
    sta OAM+2*PAIR,x
    lda LIST+2+2*BAND
    clc
    adc ox
    sta OAM+3+2*PAIR,x
    lda LIST+3+2*BAND
    sta OAM+1+2*PAIR,x
    lda attr
    sta OAM+2+2*PAIR,x
    jmp two_bands
@pair:
    dec free
    txa
    adc #PAIR
    sta oam_at
    PAIR_OF 2
    lda attr
    sta OAM+2+2*PAIR,x
    sta OAM+6+2*PAIR,x

two_bands:
    PAIR_OF 1
    PAIR_OF 0
    lda attr
    sta OAM+2,x
    sta OAM+6,x
    sta OAM+2+PAIR,x
    sta OAM+6+PAIR,x
    lda free
    sec
    sbc #$04
    sta free
    lda oam_at
    clc
    adc #2*PAIR
    sta oam_at                  ; never carries: the list has room for all
    rts

; Any other list asks for its widest band on all its lines.
mixed:
    lda LIST
    bne @some
    clc
    rts
@some:
    lda #$00
    sta need
    sta last
    ldy #$01
@band:
    lda LIST,y
    beq @known
    sta top
    inc last
    ldx #$00
@wider:
    inx
    iny
    iny
    iny
    lda LIST,y
    beq @wider
    iny
    cpx need
    bcc @band
    stx need
    bcs @band
@known:
    lda top
    sec
    adc oy
    lsr a
    tax
    lda #$00
    rol a                       ; one strip more when the first line is odd
    sta top
    lda last
    asl a
    asl a
    adc top
    tay
    dey
    sty last
    txa
    adc last
    tax
@ask:
    lda strips,x
    adc need                    ; carry is clear: no count passes 127
    bmi @full
    sta strips,x
    dex
    dey
    bpl @ask
    bmi @fits
@full:
    jsr give_back_at
    jmp left_out

@fits:
    ldx oam_at
    ldy #$01
    lda LIST,y
@line:
    clc
    adc oy
    sta need
@sprite:
    lda LIST+1,y
    clc
    adc ox
    sta OAM+3,x
    lda LIST+2,y
    sta OAM+1,x
    lda attr
    sta OAM+2,x
    lda need
    sta OAM,x
    inx
    inx
    inx
    inx
    iny
    iny
    iny
    lda LIST,y
    beq @sprite
    iny
    lda LIST,y
    bne @line
    stx oam_at
    lda free
    sec
    sbc LIST
    sta free
    clc
    rts

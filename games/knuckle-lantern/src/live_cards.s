; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; The live solids of the story cards, and the keepsake that turns under STAGE CLEAR. In two layers each: six colours.

.include "live.inc"

.export card_open, card_tick, keep_tick
.export _live_card, _live_pal
.import put, next, room, clock, rise, risers, hide, swung, bk
.import keep_lift, keep_turn, R_CORE
.import _pc_oam, _pc_chr_slot, _stage
.import _solid_skewer, _solid_mochi, _solid_noodles, _solid_toss, _solid_lucky_cat, _solid_big_bun
.import _solid_keep_chili, _solid_keep_mochi, _solid_keep_noodle, _solid_keep_fist
.importzp oamp
.importzp ptr1, tmp1, tmp2, tmp3, tmp4, sreg

BLACK      = $0f
TURNS      = $01
SWINGS     = $02
ROCKS      = $04
POSED      = $80
ROCK_WIDE  = 3
SKY_LAST   = 5                  ; the cards' three lanterns end the lists of live.s
SKY        = 3

KEEP_X     = 128
KEEP_LINE  = 64                 ; as in props.s
KEEP_PAGE  = 128                ; from the tiles of slot 2 to those of slot 4
KEEP_WIDE  = 4
KEEP_VIEWS = $7c                ; the same from both sides
METAL      = 3

line       = sreg
attr       = sreg+1

.segment "XBSS"
_live_card: .res 1
_live_pal:  .res 16
step:       .res 1

.segment "FAR1"

; A card for each column, in the order of story.c: three of the intro, four stages, three beaten rivals, two at the end.
thing_lo:
    .lobytes 0, _solid_toss, _solid_lucky_cat, _solid_skewer, _solid_mochi, _solid_noodles, _solid_toss
    .lobytes _solid_skewer, _solid_mochi, _solid_noodles, _solid_big_bun, 0
thing_hi:
    .hibytes 0, _solid_toss, _solid_lucky_cat, _solid_skewer, _solid_mochi, _solid_noodles, _solid_toss
    .hibytes _solid_skewer, _solid_mochi, _solid_noodles, _solid_big_bun, 0
thing_x:
    .byte 0,  44, 222, 224, 224, 226, 188, 222, 222, 224, 226, 0
thing_y:
    .byte 0,  96, 140,  88, 100,  84, 100,  88, 100,  82, 134, 0
thing_size:
    .byte 0, 128, 160, 124, 120, 112, 128, 112, 120, 104, 168, 0
thing_does:
    .byte 0, TURNS|POSED, SWINGS|POSED, TURNS, SWINGS, TURNS, TURNS|POSED, ROCKS, ROCKS, ROCKS, SWINGS, 0
thing_roll:
    .byte 0,   0,   0,   0,   0,   0,   0,  48,  48,  44,   0, 0
thing_main:
    .byte 0, FLAME, PALE, WARM, PINK, PALE, WARM, COLD, COLD, COLD, SIGN, 0
thing_second:
    .byte 0, IRON, IRON, LEAF, PALE, LEAF, IRON, FROST, FROST, FROST, IRON, 0

.macro RAMP name, dark, middle, bright
name = * - ramps
    .byte dark, middle, bright
.endmacro
ramps:
    RAMP WARM,  $06, $16, $28
    RAMP FLAME, $07, $27, $38
    RAMP LEAF,  $0b, $1a, $39
    RAMP PINK,  $04, $24, $30
    RAMP PALE,  $07, $27, $30
    RAMP IRON,  $00, $10, $30
    RAMP SIGN,  $07, $27, $37
    RAMP COLD,  $02, $12, $31
    RAMP FROST, $01, $1c, $3c
    RAMP DUSK,  $07, $17, $28
    RAMP GOLD,  $17, $27, $38

ease:                           ; a quarter of a swing
    .byte 0, 2, 5, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 24, 24
poses:
    .byte 0, 0, 0, 1, 2, 2, 1, 0

    .assert LIVE_EMBLEM_FAR = LIVE_EMBLEM_NEAR + 1, error, "the second layer's channel follows the first's"
keeps:
    .addr _solid_keep_chili, _solid_keep_mochi, _solid_keep_noodle, _solid_keep_fist

card_open:
    MAP LIVE_EMBLEM_NEAR
    MAP LIVE_RISING_A
    ldx _live_card
    ldy thing_main,x
    lda thing_second,x
    pha
    ldx #$00
    jsr ramp
    pla
    tay
    jsr ramp
    ldy #DUSK
    jsr ramp
    ldy #GOLD
    jsr ramp
    lda #$00
    sta step
    sta clock
    sta rise
    jsr find
    beq card_tick
    lda #$00
    jsr pose
    lda #$01
    jsr pose

card_tick:
    lda #$00
    sta next
    lda #64
    sta room
    inc clock
    jsr find
    beq @sky

    lda clock                   ; the layers take turns with a new picture
    lsr a
    bcs @same
    and #$01
    bne @turn
    inc step
@turn:
    jsr pose
@same:
    lda #LIVE_EMBLEM_NEAR
    ldy #$00
    jsr show
    lda #LIVE_EMBLEM_FAR
    ldy #$01
    jsr show
    jmp hide

@sky:
    lda clock
    lsr a
    bcs @waits
    inc rise
@waits:
    ldx #SKY_LAST
    lda #SKY
    jsr risers
    jmp hide

; Y = a ramp, X = where its palette starts. Leaves X at the next one.
ramp:
    lda #BLACK
    sta _live_pal,x
    lda ramps,y
    sta _live_pal+1,x
    lda ramps+1,y
    sta _live_pal+2,x
    lda ramps+2,y
    sta _live_pal+3,x
    inx
    inx
    inx
    inx
    rts

; ptr1 = the card's solid, X = the card. Z = 1: it has none.
find:
    ldx _live_card
    lda thing_lo,x
    sta ptr1
    lda thing_hi,x
    sta ptr1+1
    rts

; A = the channel, Y = its palette.
show:
    sta SOLID_CHANNEL
    sty tmp4
    ldx _live_card
    lda thing_x,x
    sta tmp2
    lda thing_y,x
    sta tmp3
    jmp put

; A = the layer, 0 or 1, of the solid at ptr1.
layer:
    pha
    clc
    adc #LIVE_EMBLEM_NEAR
    sta SOLID_CHANNEL
    ldy #$00
    lda (ptr1),y
    sta SOLID_MODEL
    pla
    clc
    adc #$01
    sta SOLID_LAYER
    rts

; The same for a card's. All that moves goes by step alone, so that the pictures come round again.
pose:
    jsr layer
    ldx _live_card
    lda thing_size,x
    sta SOLID_SIZE
    lda thing_does,x
    bpl @posed
    lda step
    lsr a
    and #$07
    tay
    lda poses,y
    sta SOLID_POSE
@posed:
    lda thing_does,x
    lsr a
    bcs @turns
    lsr a
    bcs @swings
    lda thing_roll,x
    sta tmp2
    lda step
    ldy #ROCK_WIDE
    jsr swung
    clc
    adc tmp2
    sta SOLID_ROLL
    rts
@turns:
    lda step
    asl a
    sta SOLID_YAW
    rts
@swings:
    lda step
    and #$1f
    cmp #$10
    bcc @out
    eor #$1f
@out:
    tay
    lda step
    and #$20
    beq @right
    lda #$00
    sec
    sbc ease,y
    jmp @yaw
@right:
    lda ease,y
@yaw:
    sta SOLID_YAW
    rts

; ---- the keepsake ----

keep_tick:
    lda keep_lift
    beq @down
    dec keep_lift
    dec keep_lift
@down:
    inc keep_turn
    lda _stage
    asl a
    tax
    lda keeps,x
    sta ptr1
    lda keeps+1,x
    sta ptr1+1

    lda keep_turn
    lsr a
    bcc @same
    and #$01
    jsr layer
    lda keep_turn
    and #KEEP_VIEWS
    sta SOLID_YAW
    lda keep_turn
    lsr a
    lsr a
    ldy #KEEP_WIDE
    jsr swung
    sta SOLID_ROLL
@same:
    lda keep_turn               ; not before both layers have a picture
    cmp #$03
    bcc keep_done
    lda #LIVE_EMBLEM_NEAR
    ldx #$00
    jsr hang_up
    lda #LIVE_EMBLEM_FAR
    ldx #METAL
    bne hang_up
keep_done:
    rts

; A = the channel, X = its palette. Into slots and lines that are still free, and never above KEEP_LINE.
hang_up:
    sta SOLID_CHANNEL
    stx attr
    ldx oamp
    bne @free
    jsr below
    beq keep_done
@free:
    lda #KEEP_X
    ldy #H_LEFT
    sec
    sbc (ptr1),y
    sta tmp2
    lda #KEEP_LINE
    sec
    sbc keep_lift
    ldy #H_DROP
    clc
    adc (ptr1),y
    sta tmp3
    lda SOLID_LIST              ; reading the count makes the list
    ldy #$01
@band:
    lda SOLID_LIST,y
    beq keep_done
    iny
    sec                         ; tops snap to even lines, as in render.s
    adc tmp3
    lsr a
    sta tmp1
    asl a
    sbc #$00                    ; one less: the shift left no carry
    sta line
@sprite:
    lda line
    cmp #KEEP_LINE-1
    bcc @skip
    ldx tmp1
    lda bk,x
    ora bk+1,x
    ora bk+2,x
    ora bk+3,x
    bmi @skip
    inc bk,x
    inc bk+1,x
    inc bk+2,x
    inc bk+3,x
    ldx oamp
    lda line
    sta _pc_oam,x
    lda SOLID_LIST,y
    clc
    adc tmp2
    sta _pc_oam+3,x
    iny
    lda SOLID_LIST,y
    ora #KEEP_PAGE
    sta _pc_oam+1,x
    iny
    lda SOLID_LIST,y
    ora attr
    sta _pc_oam+2,x
    jsr next_slot
    beq @done
@next:
    lda SOLID_LIST,y
    iny
    and #LAST_IN_BAND
    beq @sprite
    bne @band
@skip:
    iny
    iny
    bne @next
@done:
    rts

; From slot X to the next free one, and stores it in oamp: up to the end, then down from R_CORE. Z = 1: none is left.
next_slot:
    cpx #<R_CORE
    bcc down
    inx
    inx
    inx
    inx
    bne found
below:
    ldx #<R_CORE
down:
    dex
    dex
    dex
    dex
    beq found
    lda _pc_oam,x
    cmp #$ff
    bne down
found:
    stx oamp
    cpx #$00
    rts

; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; The live solids, which only PocketCart draws. The code lives in a data bank, beside the headers of the solids.

.include "chr.inc"
.include "gfx_title.inc"
.include "live.inc"

.export _live, _live_on, arm_room, swung
.export put, next, room, clock, rise, risers, hide
.import pc_far_map, pc_far_home
.import stage_open, stage_tick, card_open, card_tick, keep_tick, broken
.import _pc_oam, _pc_chr_slot
.import _solid_great, _solid_great_lit, _solid_emblem, _solid_cap, _solid_ring, _solid_tassel, _solid_rising, _solid_strike
.importzp _pc_link
.importzp ptr1, ptr2, tmp1, tmp2, tmp3, tmp4, sreg

LINK_CAPS     = $4103
CAP_SOLIDS    = $10
SOLID_VERSION = 4
LIVE_BANK     = 1
SECOND        = 2               ; SOLID_LAYER: only the inks of the second palette
ARM_ROOM      = 3*4             ; the sprites kept for a weapon in a hand: flat, and live
LIVE_ARM_ROOM = 5*4

PAL_HAND      = 0
PAL_DIM       = 1
PAL_DUSK      = 2               ; on a card
PAL_GOLD      = 3
BEHIND        = $20

.segment "XBSS"
_live_on:   .res 1
arm_room:   .res 1
next:       .res 1              ; where the next sprite goes in the list, and how many still fit
room:       .res 1
clock:      .res 1
hit:        .res 1              ; frames since the last punch
yaw:        .res 1              ; how the paper hangs; what is drawn as sprites follows a frame later
roll:       .res 1
seen:       .res 1
leans:      .res 1
rise:       .res 1
glint:      .res 1
star:       .res 1

.segment "FIXED"

; void __fastcall__ live(unsigned char what)
_live:
    asl a
    tax
    lda #LIVE_BANK
    jsr pc_far_map
    jsr go
    jmp pc_far_home

.segment "FAR1"

entries:
    .addr find-1, title_open-1, title_tick-1, title_punch-1, stage_open-1, stage_tick-1
    .addr card_open-1, card_tick-1, keep_tick-1
    .assert * - entries = 2 * LIVE_COUNT, error, "live.h and live.inc count the entries differently"

go:
    lda entries+1,x
    pha
    lda entries,x
    pha
    rts

find:
    lda _pc_link
    cmp #SOLID_VERSION
    lda #$00
    sta broken
    bcc @none
    lda LINK_CAPS
    and #CAP_SOLIDS
@none:
    sta _live_on
    ldx #ARM_ROOM
    tay
    beq @flat
    ldx #LIVE_ARM_ROOM
@flat:
    stx arm_room
    rts

; Half a swing; the other half is the same to the other side.
sine:
    .byte 0, 3, 6, 9, 11, 13, 15, 16, 16, 16, 15, 13, 11, 9, 6, 3

; A = the place in a swing of 32 steps, Y = how wide, 1 to 15. Returns A from -Y to Y.
swung:
    pha
    and #$0f
    tax
    lda sine,x
    sta tmp1
    lda #$08
    clc
@times:
    adc tmp1
    dey
    bne @times
    lsr a
    lsr a
    lsr a
    lsr a
    tay
    pla
    and #$10
    beq @right
    tya
    eor #$ff
    clc
    adc #$01
    rts
@right:
    tya
    rts

; Draws the chosen channel. ptr1 = the solid's header, tmp2 = x and tmp3 = y where it stands, tmp4 = attributes.
.macro HEADER solid
    lda #<solid
    sta ptr1
    lda #>solid
    sta ptr1+1
.endmacro

put:
    lda tmp2
    ldy #H_LEFT
    sec
    sbc (ptr1),y
    sta tmp2
    lda tmp3
    ldy #H_DROP
    clc
    adc (ptr1),y
    sta tmp3
    lda room
    sec
    sbc SOLID_LIST
    bcc @full
    sta room
    ldx next
    ldy #$01
@band:
    lda SOLID_LIST,y
    beq @done
    iny
    clc
    adc tmp3
    sta tmp1
@sprite:
    lda tmp1
    sta _pc_oam,x
    lda SOLID_LIST,y
    iny
    clc
    adc tmp2
    sta _pc_oam+3,x
    lda SOLID_LIST,y
    iny
    sta _pc_oam+1,x
    lda SOLID_LIST,y
    iny
    ora tmp4
    sta _pc_oam+2,x
    inx
    inx
    inx
    inx
    and #LAST_IN_BAND
    beq @sprite
    bne @band
@done:
    stx next
@full:
    rts

; ---- the title ----

GREAT_X     = 136
GREAT_Y     = 170
HALF_TURN   = $80               ; the lantern looks the same from both sides, so half a turn holds every view
QUARTER     = $40
FOLD        = $10               ; and without its fists the same after every fold
FRONT       = $20               ; a fist this near the middle turns at half the speed
SEEN_FROM   = 44                ; between these both fists show, one at each edge
SEEN_TO     = 85
STRUCK      = 18                ; frames that the striking fist is there
LIT         = STRUCK/2 + 1      ; the same in steps of two frames, one more so that the fists never miss a frame
FLASH       = 2
TRAIL       = 3                 ; steps that the tassel is behind
TASSEL_SWAY = 4
TURNS       = 4                 ; the paper, the sky lanterns and the tassel take turns with a new picture
TASSEL_TURN = 2
GLINT_WAIT  = 14
RISERS     = 3
RISER_Y     = 114               ; no lower: the fist and the foot fill the lines below

; What a punch does, in steps of two frames: how far the lantern leans, and how far it turns.
kick_roll:
    .byte 254, 253, 251, 251, 250, 250, 250, 250, 251, 252, 253, 254, 255, 0
    .byte 1, 2, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 0
    .byte 0, 255, 255, 254, 254, 254, 254, 254, 255, 255, 255, 255, 0, 0
    .byte 0, 0, 1, 1, 1, 1, 1, 1, 0, 0
KICK_STEPS  = * - kick_roll
kick_turn:
    .byte 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3
    .byte 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1
    .byte 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1
    .byte 1, 1, 1, 1, 1, 1, 1, 1, 1, 1
    .assert * - kick_turn = KICK_STEPS, error, "a punch leans and turns for the same time"

strike_x:
    .byte 66, 78, 88, 95, 97, 97, 96, 94, 91, 87, 82, 76, 69, 62, 55, 48, 42, 37
strike_y:
    .byte 137, 130, 124, 121, 120, 120, 120, 121, 122, 124, 127, 131, 136, 141, 146, 152, 157, 162
strike_size:
    .byte 90, 106, 120, 128, 128, 128, 126, 124, 122, 118, 114, 108, 102, 96, 88, 80, 72, 64
strike_roll:
    .byte 226, 232, 240, 250, 252, 252, 252, 250, 248, 246, 244, 242, 240, 238, 236, 234, 232, 230

riser_x:                        ; three over the title's street, then three over the stall of the cards
    .byte 34, 222, 66,  76, 224, 194
riser_y:
    .byte RISER_Y, RISER_Y, RISER_Y,  90, 90, 86
riser_size:                     ; 110 is small enough for two sprites on a line
    .byte 110, 110, 110,  160, 184, 120
riser_age:
    .byte 0, 85, 170,  80, 165, 250
riser_channel:
    .byte LIVE_RISING_A, LIVE_RISING_B, LIVE_RISING_C,  LIVE_TASSEL, LIVE_STRIKE, LIVE_RISING_C
riser_attr:
    .byte PAL_GOLD, PAL_GOLD, PAL_DIM | BEHIND,  PAL_GOLD | BEHIND, PAL_GOLD | BEHIND, PAL_DUSK | BEHIND

star_x: .byte 15, 86, 183, 40, 134, 229, 109, 63
star_y: .byte 6, 30, 8, 47, 7, 5, 48, 29
STARS   = * - star_y
star_tile:
    .byte TL_GLINT0, TL_GLINT1, TL_GLINT1, TL_GLINT0

title_open:
    MAP LIVE_EMBLEM_NEAR
    MAP LIVE_TASSEL
    lda #TASSEL_TURN - 1
    sta clock
    lda #$00
    sta yaw
    sta roll
    sta seen
    sta leans
    sta rise
    sta glint
    sta star
    lda #$ff
    sta hit

title_tick:
    lda #$00
    sta next
    lda #64
    sta room
    inc clock
    lda hit
    cmp #$ff
    beq @old
    inc hit
@old:

    lda clock
    lsr a
    bcc @paper
    lda yaw
    sta seen
    lda roll
    sta leans
    jmp @parts

@paper:
    lda hit
    lsr a
    tax
    cpx #KICK_STEPS
    bcs @calm
    lda kick_roll,x
    sta roll
    lda kick_turn,x
    bne @turn
@calm:
    lda #$00
    sta roll
    lda yaw
    adc #FRONT - 1              ; the carry is set
    and #HALF_TURN - 1
    cmp #2*FRONT
    lda #$01
    bcs @turn
    lda clock
    lsr a
    and #$01
@turn:
    clc
    adc yaw
    and #HALF_TURN - 1
    sta yaw
    and #FOLD - 1
    ldy _solid_great
    cpx #LIT
    bcs @plain
    ldy _solid_great_lit
    lda yaw
@plain:
    sta tmp1
    sty tmp2
    lda #$00
    cpx #FLASH
    rol a
    eor #$01
    sta tmp3
    ldx #LIVE_GREAT_LOW
@box:
    stx SOLID_CHANNEL
    lda tmp2
    sta SOLID_MODEL
    lda tmp1
    sta SOLID_YAW
    lda roll
    sta SOLID_ROLL
    lda tmp3
    sta SOLID_SHADE
    dex
    bpl @box
@parts:

    lda hit
    cmp #STRUCK
    bcs @fists
    jsr strike
    jmp @hung
@fists:
    lda seen
    cmp #QUARTER
    bcc @first
    ora #HALF_TURN
@first:
    ldx #LIVE_EMBLEM_NEAR
    jsr emblem
    lda seen
    cmp #SEEN_FROM
    bcc @hung
    cmp #SEEN_TO
    bcs @hung
    cmp #QUARTER
    bcs @other
    ora #HALF_TURN
@other:
    ldx #LIVE_EMBLEM_FAR
    jsr emblem
@hung:
    CHOOSE LIVE_CAP, _solid_cap
    jsr fold
    lda leans
    sta SOLID_ROLL
    HEADER _solid_cap
    lda #PAL_GOLD
    jsr hang
    CHOOSE LIVE_RING, _solid_ring
    lda seen
    sta SOLID_YAW
    lda leans
    sta SOLID_ROLL
    HEADER _solid_ring
    lda #PAL_GOLD
    jsr hang
    jsr tassel

    lda clock
    lsr a
    bcc @waits
    inc rise
@waits:
    ldx #RISERS - 1
    lda #RISERS
    jsr risers
    jsr sparkle

; The rest of the list.
hide:
    ldx next
    beq @full
    lda #$ff
@hide:
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    bne @hide
@full:
    rts

; A = how many sky lanterns, X = the last of them.
risers:
    pha
    jsr riser
    pla
    dex
    sec
    sbc #$01
    bne risers
    rts

; What looks the same after every fold needs no more pictures than one fold has.
fold:
    lda seen
    and #FOLD - 1
    sta SOLID_YAW
    rts

; A = the channel's palette.
hang:
    ldx #GREAT_X
hang_at:
    sta tmp4
    stx tmp2
    lda #GREAT_Y
    sta tmp3
    jmp put

; X = the channel, A = how far this fist has turned.
emblem:
    stx SOLID_CHANNEL
    ldx _solid_emblem
    stx SOLID_MODEL
    sta SOLID_YAW
    lda leans
    sta SOLID_ROLL
    lda #SECOND
    sta SOLID_LAYER
    HEADER _solid_emblem
    lda #PAL_HAND
    beq hang

; It hangs from the lantern's foot, sways by itself and trails when the lantern swings.
tassel:
    lda #LIVE_TASSEL
    sta SOLID_CHANNEL
    lda hit
    lsr a
    sec
    sbc #TRAIL
    tax
    cpx #KICK_STEPS
    lda #$00
    bcs @calm
    lda kick_roll,x
    asl a
@calm:
    sta tmp3
    cpx #KICK_STEPS
    bcc @moves
    lda clock
    and #TURNS - 1
    cmp #TASSEL_TURN
    bne @there
@moves:
    lda _solid_tassel
    sta SOLID_MODEL
    lda #SECOND
    sta SOLID_LAYER
    jsr fold
    lda clock
    lsr a
    lsr a
    and #$1f
    ldy #TASSEL_SWAY
    jsr swung
    clc
    adc tmp3
    sta SOLID_ROLL
@there:
    lda leans                 ; the foot moves 1.5 pixels for each step that the lantern leans
    cmp #$80
    ror a
    clc
    adc leans
    eor #$ff
    sec
    adc #GREAT_X
    tax
    HEADER _solid_tassel
    lda #PAL_GOLD
    jmp hang_at

strike:
    CHOOSE LIVE_STRIKE, _solid_strike
    ldx hit
    lda strike_x,x
    sta tmp2
    lda strike_y,x
    sta tmp3
    lda strike_size,x
    sta SOLID_SIZE
    lda strike_roll,x
    sta SOLID_ROLL
    lda #236
    sta SOLID_YAW
    txa
    sec
    sbc #STRUCK - 8
    bcc @whole
    asl a
    asl a
    asl a
    asl a
    asl a
    sta SOLID_CRUMBLE
@whole:
    HEADER _solid_strike
    lda #PAL_HAND
    sta tmp4
    jmp put

; X = which sky lantern. It is let go above the crowd, grows, and shrinks again as it drifts away. Keeps X.
riser:
    stx sreg
    lda riser_channel,x
    sta SOLID_CHANNEL
    lda riser_attr,x
    sta tmp4
    lda rise
    clc
    adc riser_age,x
    sta sreg+1
    lsr a
    lsr a
    and #$1f
    ldy #$05
    jsr swung
    tay
    ldx sreg
    clc
    adc riser_x,x
    sta tmp2
    lda sreg+1
    lsr a
    lsr a
    sta tmp1
    lda riser_y,x
    sec
    sbc tmp1
    sta tmp3
    inx
    txa
    eor clock
    and #TURNS - 1
    bne @whole

    lda _solid_rising
    sta SOLID_MODEL
    sty SOLID_ROLL
    lda sreg+1
    asl a
    sta SOLID_YAW
    lda riser_size-1,x
    sec
    sbc tmp1
    sta ptr1
    lda sreg+1
    cmp #$40
    bcs @grown
    asl a
    adc #40
    cmp ptr1
    bcc @size
@grown:
    lda ptr1
@size:
    sta SOLID_SIZE
    lda sreg+1
    sec
    sbc #$e0
    bcc @whole
    asl a
    asl a
    asl a
    sta SOLID_CRUMBLE
@whole:
    HEADER _solid_rising
    jsr put
    ldx sreg
    rts

; A glint that wanders over the letters.
sparkle:
    lda room
    beq @none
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
    cpy #$04
    bcs @none
    ldx next
    lda star_tile,y
    sta _pc_oam+1,x
    ldy star
    lda star_x,y
    sta _pc_oam+3,x
    lda #PAL_GOLD
    sta _pc_oam+2,x
    lda star_y,y
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    stx next
@none:
    rts

title_punch:
    lda #$00
    sta hit
    lda yaw                     ; from the start of a fold, so every punch shows the same pictures
    clc
    adc #FOLD/2
    and #HALF_TURN - FOLD
    sta yaw
    rts

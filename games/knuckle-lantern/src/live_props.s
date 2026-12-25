; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; The live solids of a fight: the weapons in a hand, in the air and on the ground, and what is thrown about.
; Beside the code that draws the fighters, so that a full frame loses no time over changing banks.

.include "live.inc"

.export arm, prop, crumble, crowd
.export arm_who, solid_left, solid_drop, broken, broken_x, broken_y
.import _fx_t, _fx_age, _fx_x, _fx_y, _fx_vx, _fx_img, _f_frame, _pc_oam, bk, more
.importzp _pc_frames, wx, pose, ax, ay, flp, zone, oamp, oend, lost
.importzp _w_st, _w_kind, _w_own, _w_t
.importzp tmp1, tmp2, tmp3, tmp4, sreg

W_GROUND   = 1                  ; as in fight.h and gfx_spr.h
W_HELD     = 2
W_FLY      = 4
FR_WIND    = 36
FR_SWING   = 37
PAL_FX     = 3
NFX        = 15                 ; as in game.h
E_SHOCK    = 6
E_CRATE    = 11
E_BLAST    = 13
E_BOMB     = 19
FX_SHOCK0  = 11

ARM_TURN   = 28                 ; the most a weapon in a hand turns in a frame
WIND_BACK  = 226
TUMBLE_TIP = 32                 ; how far a weapon in the air leans, and rocks to either side
PIVOT      = 3                  ; how far above its foot a held weapon turns
SLIM_FOR   = 24
HALF_WAY   = 3                  ; the pose of a hand at rest
IN_AIR     = 5                  ; as WP_TURN0 in gfx_spr.h: the poses from here on
ASIDE      = 4

HELD       = 2                  ; from the kind of a weapon to its solid in a hand
WAVE       = 4
CRATE      = 5
BOMB       = 6
CRATE_SIDE = 20
CRUMBLES   = 8                  ; frames

line       = sreg               ; what put draws: the line of a row, and which solid
which      = sreg+1

.segment "XBSS"
arm_who:    .res 2              ; the holder as the angle knows it, so that a new one starts at once
arm_roll:   .res 2
arm_y:      .res 2              ; the line of the hand, or of the weapon itself
arm_top:    .res 2              ; the buckets of its highest and its lowest row
arm_low:    .res 2
slender:    .res 2             ; frames that a weapon stays thin once it was in a crowd, so that it does not flicker
solid_left: .res SOLIDS+1       ; how far the lists reach to the left of and below the place where a solid stands
solid_drop: .res SOLIDS+1
prop_at:    .res 1              ; the frame that the next two are for
prop_is:    .res 1              ; the kind of effect that the channel shows
prop_set:   .res 1              ; 1: it has its picture, which all of the kind share
broken:     .res 1              ; 0: nothing; 1: a crate flies; from 3 on: it broke and crumbles
broken_x:   .res 1
broken_y:   .res 1
broken_r:   .res 1

.segment "CODE"

; In the order of live_fight.s: pin and pan, the two in a hand, wave, crate, lantern bomb.
shape:
    .byte SHAPE_PIN, SHAPE_PAN, SHAPE_PIN_HELD, SHAPE_PAN_HELD, SHAPE_SHOCK, SHAPE_CRATE, SHAPE_BOMB
    .assert * - shape = SOLIDS, error, "live.inc counts the solids differently"
size:
    .byte 104, 84, 96, 84, 128, 120, 128
foot:                           ; from the point of an effect down to where its solid stands
    .byte 0, 0, 0, 0, 1, 7, 9

; Y = the effect; ax, ay and zone are its place. Returns C = 1 where the flat one is to be drawn.
; The channel shows one kind a frame. Crate and wave have no flat picture here, so the bombs give way.
prop:
    lda _pc_frames
    cmp prop_at
    beq @known
    sta prop_at
    lda #$00
    sta prop_set
    lda #E_BOMB
    sta prop_is
    ldx #NFX-1
@look:
    lda _fx_t,x
    cmp #E_CRATE
    beq @crate
    cmp #E_SHOCK
    bne @other
    sta prop_is
@other:
    dex
    bpl @look
    bmi @known
@crate:
    sta prop_is
@known:
    lda _fx_t,y
    cmp prop_is
    beq @mine
    cmp #E_BLAST                ; the blast that a bomb turns into comes here too
    rts

@mine:
    ldx #LIVE_THROWN
    stx SOLID_CHANNEL
    ldx #WAVE
    cmp #E_CRATE
    bcc @kind
    beq @second
    inx
@second:
    inx
@kind:
    stx which
    lda prop_set
    bne @put
    inc prop_set
    jsr choose
    cpx #CRATE
    bcc @wave
    beq @box

    lda _pc_frames
    lsr a
    and #$1f
    cmp #$10
    bcc @sways
    eor #$1f
@sways:
    asl a
    sbc #$0e                    ; the carry is clear: 15 to either side
    sta SOLID_ROLL
    lda _pc_frames              ; four panes that look the same: a quarter turn is enough
    asl a
    asl a
    and #$3f
    sta SOLID_YAW
    bpl @put

@wave:
    lda _fx_img,y
    sbc #FX_SHOCK0-1            ; the carry is clear
    sta SOLID_POSE
    lda _fx_age,y
    asl a
    adc _fx_age,y
    sta SOLID_YAW
    bcc @put

@box:
    ldx _fx_vx,y
    bne @flies
    lda _fx_y,y                 ; it lands on every other row, 8 lines down: with a side to the front
    sbc #$08
    asl a
    asl a
    and #$3f
    sta SOLID_YAW
    bpl @put
@flies:
    lda _fx_age,y
    asl a
    asl a
    asl a
    cpx #$80
    bcc @right
    eor #$ff
@right:
    sta SOLID_ROLL
    sta broken_r
    lda #CRATE_SIDE
    sta SOLID_YAW
    lda _fx_x,y
    sta broken_x
    lda _fx_y,y
    sta broken_y
    lda #$01
    sta broken
@put:
    ldx which
    lda ay
    clc
    adc foot,x
    sta ay
    jsr put
    clc
    rts

.segment "FIXED"

; Once a frame, after everything else, while there is something broken: the crate falls to dust where it was.
crumble:
    inc broken
    ldy broken
    cpy #$03
    bcc @there
    cpy #CRUMBLES+3
    bcs @gone
    lda _pc_frames
    cmp prop_at
    beq @gone
    lda #LIVE_THROWN
    sta SOLID_CHANNEL
    ldx #CRATE
    stx which
    jsr choose
    lda dust_size-3,y
    sta SOLID_SIZE
    lda dust-3,y
    sta SOLID_CRUMBLE
    lda #CRATE_SIDE
    sta SOLID_YAW
    lda broken_r
    sta SOLID_ROLL
    lda ay
    clc
    adc foot+CRATE
    sta ay
    jmp put
@gone:
    lda #$00
    sta broken
@there:
    rts
dust:
    .byte 130, 175, 200, 215, 226, 235, 243, 250
    .assert * - dust = CRUMBLES, error, "one value of dust for each frame"
dust_size:
    .byte 116, 112, 108, 104, 100, 96, 92, 88
    .assert * - dust_size = CRUMBLES, error, "one size for each frame"

; Once a frame, after everything else: a weapon beside a sprite that found its lines full is thin for a while.
crowd:
    ldx #$01
@weapon:
    lda slender,x
    beq @whole
    dec slender,x
@whole:
    lda lost
    clc
    adc #$03
    cmp arm_top,x
    bcc @next
    lda arm_low,x
    clc
    adc #$03
    cmp lost
    bcc @next
    lda #SLIM_FOR
    sta slender,x
@next:
    dex
    bpl @weapon
    rts

.segment "CODE"

slim_yaw:
    .byte 0, 16, 0, 64
slim_size:
    .byte 88, 68, 84, 84
arm_channel:
    .byte LIVE_ARM_A, LIVE_ARM_B
rest_yaw:
    .byte 10, 22
; By the pose of the hand: on the ground, up, forward, half way, down. Half way is still upright in a crowd.
hand_roll:
    .byte 56, 0, 56, 31, 128

; Draws weapon wx where the flat one would be: at ax and ay, turned as flp says, in the slots from oamp to oend.
arm:
    ldy wx
    lda arm_channel,y
    sta SOLID_CHANNEL
    lda ay
    sta arm_y,y
    ldx _w_kind,y
    lda _w_st,y
    cmp #W_HELD
    bne @loose
    jmp held

@loose:
    stx which
    jsr choose
    cmp #W_GROUND
    bne @air
    lda _w_t,y                  ; it slides to a stop as it lands
    asl a
    adc _w_t,y
    adc rest_yaw,x
    sta SOLID_YAW
    lda #$00
    beq settle
@air:
    cpx #$00
    beq @tumbles
    cmp #W_FLY
    bne @tumbles
    lda _w_t,y                  ; a pan that is thrown spins flat
    asl a
    asl a
    asl a
    asl a
    sta SOLID_YAW
    lda #$10
    bne settle
@tumbles:
    lda _w_t,y                  ; the yaw only rocks: end on, a pin is a dot and a pan a stick
    asl a
    asl a
    asl a
    and #$7f
    cmp #$40
    bcc @rocks
    eor #$7f
@rocks:
    sec
    sbc #TUMBLE_TIP
    sta SOLID_YAW
    lda #TUMBLE_TIP
    sta SOLID_TIP
    lda _w_t,y
    asl a
    asl a
    asl a
    asl a
    bit flp
    bvc settle
    eor #$ff

; A = the lean to the side. Draws the weapon that is set. In a crowd it is thin, with one or two sprites in a row
; as the flat ones: smaller in the air, else upright or level.
settle:
    ldy wx
    ldx slender,y
    beq @whole
    ldx pose
    cpx #IN_AIR
    bcs @small
    ldx arm_y,y                 ; without the pivot: on the lines of the flat one, above the full ones at the belt
    stx ay
    ldx pose
    cpx #HALF_WAY
    bne @there
    pha
    lda ax                      ; upright, it would hide behind the head of its holder
    bit flp
    bvs @left
    adc #ASIDE - 1              ; the carry is set
    bne @aside
@left:
    sbc #ASIDE
@aside:
    sta ax
    pla
@there:
    clc
    adc #$20
    and #$c0
    ldx which
    ldy slim_yaw,x
    sty SOLID_YAW
    ldy #$00
    sty SOLID_TIP
@small:
    ldx which
    ldy slim_size,x
    sty SOLID_SIZE
@whole:
    sta SOLID_ROLL
    jsr put
    ldy wx
    lda tmp1
    sta arm_top,y
    lda SOLID_LIST+1            ; the lowest row comes first
    sec
    adc tmp3
    lsr a
    sta arm_low,y
    rts

held:
    inx
    inx
    stx which
    .assert HELD = 2, error, "two weapons come before the held ones"
    jsr choose
    tya
    tax
    ldy _w_own,x
    lda _f_frame,y
    cmp #FR_WIND
    beq @wind
    ldy pose
    lda hand_roll,y
    jmp @side
@wind:
    lda #WIND_BACK
@side:
    bit flp
    bvc @right
    eor #$ff
    clc
    adc #$01
@right:
    sta tmp1
    lda _w_own,x
    cmp arm_who,x
    beq @same
    sta arm_who,x
    lda tmp1
    sta arm_roll,x
@same:
    lda tmp1
    sec
    sbc arm_roll,x
    bmi @back
    cmp #ARM_TURN
    bcc @turn
    lda #ARM_TURN
    bne @turn
@back:
    cmp #256-ARM_TURN
    bcs @turn
    lda #256-ARM_TURN
@turn:
    clc
    adc arm_roll,x
    sta arm_roll,x
    ldy _w_own,x
    lda _f_frame,y
    cmp #FR_SWING
    beq @flat
    lda #40
    bit flp
    bvc @seen
    lda #256-40
@seen:
    sta SOLID_YAW
@flat:
    lda ay
    clc
    adc #PIVOT
    sta ay
    lda arm_roll,x
    jmp settle

; The list of the chosen channel, a row at a time, into slots and lines that are still free.
put:
    lda oamp
    cmp oend
    bne @room
    jsr more
    bcc @room
    rts
@room:
    ldx which
    lda ax
    sec
    sbc solid_left,x
    sta tmp2
    lda ay
    clc
    adc solid_drop,x
    sta tmp3
    lda SOLID_LIST              ; reading the count makes the list
    ldy #$01
@band:
    lda SOLID_LIST,y
    bne @row
    rts
@row:
    iny
    sec                         ; tops snap to even lines, as in render.s
    adc tmp3
    lsr a
    sta tmp1
    asl a
    sbc #$00                    ; one less: the shift left no carry
    sta line
@sprite:
    ldx tmp1
    lda bk,x
    ora bk+1,x
    ora bk+2,x
    ora bk+3,x
    bmi @tight
    lda SOLID_LIST,y
    clc
    adc tmp2
    bit zone
    bvs @edge
@inside:
    inc bk,x
    inc bk+1,x
    inc bk+2,x
    inc bk+3,x
    ldx oamp
    sta _pc_oam+3,x
    lda line
    sta _pc_oam,x
    iny
    lda SOLID_LIST,y
    sta _pc_oam+1,x
    iny
    lda SOLID_LIST,y
    ora #PAL_FX
    sta _pc_oam+2,x
    txa
    clc
    adc #$04
    sta oamp
    cmp oend
    beq @full
@next:
    lda SOLID_LIST,y
    iny
    and #LAST_IN_BAND
    beq @sprite
    bne @band
@edge:
    sta tmp4
    eor zone
    bmi @skip
    lda tmp4
    bvs @inside
@tight:
    stx lost
@skip:
    iny
    iny
    bne @next
@full:
    jsr more
    bcc @next
    rts

; X = which solid. Keeps A, X and Y.
choose:
    pha
    lda shape,x
    sta SOLID_MODEL
    lda size,x
    sta SOLID_SIZE
    pla
    rts

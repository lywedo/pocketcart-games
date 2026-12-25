; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Live solids, on a console that has the solid chip. They only show what the game has already worked out: nothing
; here is read by the rules, and draw.s keeps its own pictures for every other console.

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"
.include "chr.inc"

.export solids_open, her_solid, foe_solid, wrecks, cart, _title_tansy
.export live, cast_live, her_flat, foe_flat

.import pc_far_map, pc_far_home
.import lines, _drop_part
.importzp pic, mid, foot, base, mask, flip, drawn, count, top, line_at, way, room, left, tile, attr, class, oam, cam
.importzp _pc_link
.importzp tmp1, tmp2, tmp3
.import beat

.import _pc_oam, _pc_chr_slot, _screen_id, _stage_no, _gate_no
.import _hero_x, _hero_y, _hero_pic, _hero_arm, _hero_face, _hero_safe, _hero_air, _hero_vy
.import _foe_kind, _foe_y, _foe_pic, _foe_face, _foe_pal, _foe_t, _foe_hp, foe_sx, foe_sxh
.import _foe_xl, _foe_xh, _foe_vxl, _foe_vxh, _foe_vyl, _foe_vyh
.import _boss_x, _boss_st, _boss_hp, _boss_tab, _band_on

.import _solid_tansy, _solid_tansy_rolls, _solid_tansy_popper
.import _solid_snips, _solid_nibs, _solid_rolly, _solid_whirr, _solid_magpie, _solid_tom, _solid_huff
.import _solid_drencher, _solid_edger, _solid_clip, _solid_kite
.import _solid_cart_body, _solid_cart_drums, _solid_tansy_big
.import _solid_seat, _solid_chunk, _solid_kite_boss, _solid_leg_piece, _solid_baron, _solid_blades
.import _solid_wheel_piece, _solid_canopy_piece, _solid_crown_piece

LINK_CAPS     = $4103
CAP_SOLIDS    = $10
SOLID_VERSION = 4
CHANNEL       = $4110
MODEL         = $4111
POSE          = $4112
YAW           = $4113
TIP           = $4114
ROLL          = $4115
TALL          = $4117
SHADE         = $4119
CRUMBLE       = $411a
LAYER         = $411b
LAYER_FIRST   = 1
LAYER_SECOND  = 2
SOLID_BANK    = 4               ; as in cfg/mmc3.cfg
LIST          = $4200
LAST_IN_BAND  = $10
MOST_IN_BAND  = 7               ; no solid of sprites is wider
WIDEST        = 3               ; of a model's bytes: the last place on the left from which all of it is in the picture

PPU_STATUS    = $2002
PPU_ADDR      = $2006
PPU_DATA      = $2007

LINE_TOP      = 24
LINE_END      = 232
FULL          = 127
NOTHING_THERE = FULL - 8
LINE_COUNTERS = (LINE_END - LINE_TOP) / 2 + 4
OAM_LAST      = 63 * 4
DROP_REST     = 3
DROP_WRECK    = 4               ; draw.s has a place for it, which only profile.mjs reads
GLIDER_HANGS  = 26              ; from the sail that she stands on to the end of its tail

CH_TANSY      = 0               ; the order of art/stacks.mjs
CH_POPPER     = 1
CH_FOES       = 2
CH_BODY       = CH_FOES + FOES
CH_DRUMS      = CH_BODY + 1
CH_BIG        = CH_DRUMS + 1
CH_BIG_2      = CH_BIG + 1
CH_KITE       = CH_BIG_2 + 1
CH_BARON      = CH_FOES         ; in an arena the enemies' channels are free
CH_BARON_2    = CH_FOES + 1
CH_BLADES     = CH_FOES + 2
CH_SEAT       = CH_FOES + FOES - 1

M_TANSY       = 0               ; places in model_lo
M_ROLLS       = 1
M_POPPER      = 2
M_FOES        = 2               ; the enemies' numbers start at 1
M_BODY        = M_FOES + 12
M_DRUMS       = M_BODY + 1
M_BIG         = M_DRUMS + 1
M_SEAT        = M_BIG + 1
M_CHUNK       = M_SEAT + 1
M_KITE        = M_CHUNK + 1
M_LEG         = M_KITE + 1
M_BARON       = M_LEG + 1
M_BLADES      = M_BARON + 1
M_SCRAPS      = M_BLADES        ; a scrap's pictures start at 1: wheel, canopy, crown

PIC_STAND_2   = 2
PIC_LAND      = 11
PIC_DUCK      = 12
PIC_HURT      = 13
PIC_TUMBLE    = 14
PIC_TURN      = 15
PIC_CHEER_1   = 16
PIC_CHEER_2   = 17
PIC_ARM_FWD   = 18
PIC_DUCK_KICK = 26
PIC_DOWN      = 27

P_FRONT       = 11              ; from here the same eleven bodies, with eyes for a face that you see from the front
P_WAITS       = 25
P_BLINKS      = 26
POPPER_LOW    = 4
NO_POPPER     = $ff
POPPER_PAL    = 3

LEVEL         = 248             ; tips a solid by its tilt, so that it is seen level, as it was drawn
LOOKS_RIGHT   = 192             ; every angle is a multiple of 4: PocketCart keeps the pictures it has made
LOOKS_LEFT    = 64
LOOKS_AT_YOU  = 0
HER_TURN      = 16
SIDES_TO      = 17              ; so near to the side view her eyes are those of the drawing
HURT_TURNS    = 16
BALL_UP       = 4
LEAVES        = 5               ; frames from the ground until she rolls up
SPIN          = 12
SQUASH        = 8
IDLE          = 100
IDLE_MOST     = 200

NO_TURN       = 6               ; nearer than one step to where it wants to look
WRECK_FOR     = 26
FLASH         = 4

TITLE_X       = 128
TITLE_FEET    = 178
TITLE_TURN    = 4
TITLE_WAVES   = 2               ; the quarter of the round in which she waves
TITLE_BLINK   = 9

CART_LEFT     = 16
CART_RIGHT    = 240
CART_HIT      = 8
CART_TALL     = 125             ; a level solid grows by a fiftieth, and this one fills its box: 32 slices are 32 lines
CART_CRUMBLES = 8
CART_GONE     = CART_CRUMBLES + 60
CART_AT       = $220a           ; the machine's first tile in the picture memory
BODY_TILE     = $40
DRUM_TILE     = $60
CART_POSES    = 8
DRUM_POSES    = 4

PART_FIRST    = FOE_PART        ; the seat, the kite's box, the Baron
PART_BLADES   = FOE_PART + 1    ; or the kite's legs, which its solid has already
PART_LAWN     = FOE_PART + 2    ; what the Baron leaves
PART_PIECE    = FOE_PART + 3    ; half of a drum, a leg of the kite
RED_PAL       = 1
BLUE_PAL      = 2
STRAW_PAL     = 3
PART_TURN     = 8
KITE_FEET     = FOES - 2
KITE_LOOKS    = 16
KITE_TURN     = 4
KITE_LEGS     = 20              ; pixels above its feet: from here down its sprites are straw
KITE_HALF     = 9               ; so are those whose middle is farther from its own
KITE_ROLLS    = 24
BARON_AT      = FOES - 1
BARON_STANDS  = 5
BARON_TOSSED  = 11
BARON_FALLS   = 12
BLADES_APART  = 56              ; from his middle to that of the knives
SCRAP_PICS    = 4               ; grass before them and a puff behind them stay flat
SCRAPS_FLAT   = 4
TWO           = $80             ; a picture with two phases

.segment "XBSS"
live:       .res 1
cast_live:  .res 1              ; 1: every enemy of a stage is a solid; 2: the parts of a boss are, or some of them
cart_live:  .res 1
foe_flat:   .res 1              ; this part has no solid

her_flat:   .res 1              ; draw.s draws her itself: nothing of her turns
her_yaw:    .res 1
her_shows:  .res 1              ; the angle of this frame: her_yaw, or while she spins or sways another
her_goal:   .res 1
her_hurt:   .res 1
her_air:    .res 1              ; frames since she left the ground
her_spin:   .res 1
her_roll:   .res 1
her_way:    .res 1
her_squash: .res 1
her_still:  .res 1
her_body:   .res 1
her_tall:   .res 1

foe_was:    .res FOES
foe_yaw:    .res FOES
foe_health: .res FOES
foe_flash:  .res FOES
wreck_t:    .res FOES
kind:       .res 1
turned:     .res 1
along:      .res 1
floor      = mask               ; in the zero page, which draw.s needs for its own pictures only
odd        = count
below      = flip               ; sprites in the row right under this one
quick      = way                ; 1: the whole solid lies between the picture's left and right edge

cart_yaw:   .res 1
cart_was:   .res 1
cart_t:     .res 1
cart_hp:    .res 1
cart_hit:   .res 1
drum_yaw:   .res 1
part_yaw:   .res 1
part_roll:  .res 1
part_way:   .res 1
part_from:  .res 1
part_t     = wreck_t            ; the frames that a piece has been in the air
title_t    = her_still
title_half = her_air
OWN_FROM = her_yaw
OWN_SIZE = * - her_yaw

; ---- The way in ---- this program lies in a bank of its own, which FIXED maps at $8000 for as long as a call takes

.segment "XDATA"
door:       .addr doors

.segment "DOORS"
doors:
    jmp open
    jmp her_shown
    jmp foe_shown
    jmp wrecks_shown
    jmp cart_shown
    jmp title_shown

.segment "FIXED"
through:
    lda #SOLID_BANK
    jsr pc_far_map
    jsr @in
    jmp pc_far_home
@in:
    jmp (door)

.segment "CODE"
solids_open:
    lda #$00
    beq to_door
her_solid:
    lda #1 * 3
    bne to_door
foe_solid:
    lda #2 * 3
    bne to_door
wrecks:
    lda cast_live
    lsr a
    bcc no_door
    lda #3 * 3
    bne to_door
cart:
    lda cart_live
    beq no_door
    lda #4 * 3
    bne to_door
_title_tansy:
    lda live
    beq no_door
    lda #5 * 3
to_door:
    sta door                    ; the doors start a page
    jmp through
no_door:
    rts

.segment "SOLIDS"

.define MODELS _solid_tansy, _solid_tansy_rolls, _solid_tansy_popper, _solid_snips, _solid_nibs, _solid_rolly, _solid_whirr, _solid_magpie, _solid_tom, _solid_huff, _solid_drencher, _solid_edger, _solid_clip, _solid_kite, _solid_cart_body, _solid_cart_drums, _solid_tansy_big, _solid_seat, _solid_chunk, _solid_kite_boss, _solid_leg_piece, _solid_baron, _solid_blades, _solid_wheel_piece, _solid_canopy_piece, _solid_crown_piece
model_lo:   .lobytes MODELS
model_hi:   .hibytes MODELS

; From the side, then from the front, from PIC_DUCK: duck, hurt, tumble, turn, two cheers, eight arms, duck and shoot.
her_side:   .byte 22, 24, 0, 0, 27, 28, 0, 0, 0, 0, 0, 0, 0, 0, 22
her_front:  .byte 23, 24, 0, P_FRONT, 27, 28, 0, 0, 0, 0, 0, 0, 0, 0, 23
sways:      .byte 0, 12, 20, 12, 0, <-12, <-20, <-12
squash:     .byte 128, 125, 121, 116, 111, 106, 104, 108, 118
stretch:    .byte 128, 132, 138, 142, 138, 132

; For each kind of enemy, from FOE_SNIPS.
kind_yaw:   .byte 244, 216, 204, 240, 200, 248, 216, 200, 200, 200, 252
kind_tip:   .byte 0, 0, LEVEL, 0, LEVEL, 0, 0, LEVEL, LEVEL, 0, 0
kind_turn:  .byte 8, 8, 12, 8, 8, 4, 8, 8, 12, 8, 4
kind_leans: .byte 0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0
kind_pics:  .byte 0, 3, 8, 10, 13, 17, 22, 27, 31, 37, 43

BY_CLOCK = $00                  ; what moves a picture through its steps, and how often that is halved
BY_X     = $10
BY_Y     = $20
BY_END   = $30
BY_WHEEL = $40
ROLLS    = $50
STILL    = $60

pic_pose:   .byte 0, 4, 8
            .byte 0, 4, 8, 12, 16
            .byte 0, 8
            .byte 0, 4, 8
            .byte 0, 4, 8, 12
            .byte 0, 4, 8, 12, 16
            .byte 0, 4, 8, 12, 16
            .byte 0, 4, 8, 9
            .byte 0, 0, 0, 0, 0, 4
            .byte 0, 1, 5, 9, 13, 17
            .byte 0
pic_step:   .byte BY_X+2, BY_CLOCK+2, BY_END
            .byte BY_X+2, BY_Y+2, BY_CLOCK+3, BY_CLOCK+4, BY_END
            .byte BY_WHEEL, STILL
            .byte BY_CLOCK+1, BY_CLOCK+2, STILL
            .byte BY_CLOCK+2, BY_CLOCK+4, BY_CLOCK+2, BY_CLOCK+1
            .byte BY_CLOCK+4, BY_CLOCK+3, BY_CLOCK+2, BY_CLOCK+2, BY_END
            .byte BY_CLOCK+3, BY_CLOCK+3, BY_CLOCK+3, BY_CLOCK+2, BY_END
            .byte BY_X+2, BY_CLOCK+3, STILL, STILL
            .byte ROLLS, ROLLS, ROLLS, ROLLS, BY_CLOCK+3, ROLLS
            .byte STILL, BY_CLOCK+3, BY_CLOCK+3, BY_CLOCK+2, BY_CLOCK+2, BY_END
            .byte BY_CLOCK+3

; A wreck's height above the place where it broke.
flies:      .byte 0, 4, 8, 11, 14, 17, 19, 21, 22, 23, 24, 24, 24, 23, 22, 20, 18, 16, 13, 10, 6, 2
            .byte <-3, <-8, <-13, <-19, <-25

; By a part's picture: its pose, and whether a second phase follows it.
seat_pose:  .byte 0, 1, TWO+2, TWO+4, 6
kite_pose:  .byte 0, 4, 8, 12, TWO+16, 18, 22, 26, 30, TWO+34, TWO+36
baron_pose: .byte TWO+0, TWO+2, TWO+4, TWO+6, TWO+8, 10, 11, 12, TWO+15, 14, TWO+17, 23, 23, TWO+19, 13, TWO+21
scrap_pal:  .byte 0, STRAW_PAL, RED_PAL, STRAW_PAL

title_looks: .byte 236, 20, 4, 0   ; 0: once round
title_waves: .byte 2, 3, 4, 3

shakes:     .byte 0, 4, <-4, 4, <-4, 4, <-4, 2, <-2, 2, <-2
SHAKES = * - shakes

open:
    lda #$00
    ldx #OWN_SIZE - 1
@clear:
    sta OWN_FROM,x
    dex
    bpl @clear
    sta live
    sta cast_live
    sta cart_live
    sta foe_flat
    lda _pc_link
    cmp #SOLID_VERSION
    bcc @none
    lda LINK_CAPS
    and #CAP_SOLIDS
    beq @none
    inc live
    lda #LOOKS_AT_YOU
    sta her_yaw
    lda _screen_id
    bne @none
    lda #LOOKS_RIGHT
    sta her_yaw
    lda _gate_no
    cmp #GATE_BOSS
    beq @arena
    inc cast_live
@none:
    rts
@arena:
    lda #$02
    sta cast_live
    lda _stage_no
    bne @none
    inc cart_live

; The machine's sixteen blocks get tiles of their own, one box above the other.
    lda #>CART_AT
    sta tmp2
    lda #<CART_AT
    sta tmp1
    ldx #BODY_TILE
@row:
    bit PPU_STATUS
    lda tmp2
    sta PPU_ADDR
    lda tmp1
    sta PPU_ADDR
    ldy #8
@tile:
    stx PPU_DATA
    inx
    dey
    bne @tile
    lda tmp1
    clc
    adc #32
    sta tmp1
    bcc @same
    inc tmp2
@same:
    cpx #BODY_TILE + 64
    bne @row
    rts

; ---- One solid ----

; A = the channel, X = the place in model_lo. Leaves how far the model reaches left and down in left and floor.
choose:
    sta CHANNEL
    lda model_lo,x
    sta pic
    lda model_hi,x
    sta pic+1
    ldy #$00
    lda (pic),y
    sta MODEL
    iny
    lda (pic),y
    sta left
    ldy #4
    lda (pic),y
    clc
    adc foot
    sta floor
    rts

; Puts the chosen solid's sprites in the list, its middle at mid (16 bits). attr and class are set.
; The chip's rows may start on odd lines, where a sprite touches five counters; the fifth it shares with the row below.
put:
    lda #$00
    sta top
    sta drawn
    lda mid
    sec
    sbc left
    sta base
    lda mid+1
    sbc #$00
    sta base+1
    cmp #$01                    ; quick is 0 beside the picture
    lda #$00
    sta quick
    bcs @measured
    ldy #WIDEST
    lda (pic),y
    cmp base
    rol quick
@measured:
    lda LIST
    beq put_nothing
    ldy #$01
    bne put_band
put_nothing:
    rts
pass_band:
    lda LIST+2,y
    iny
    iny
    iny
    and #LAST_IN_BAND
    beq pass_band
put_band:
    lda LIST,y
    beq put_nothing
    iny
    clc
    adc floor
    cmp #LINE_TOP - 1
    bcc pass_band
    cmp #LINE_END - 1
    bcs pass_band
    tax
    adc #8                      ; C is clear
    cmp top
    beq @joined
    lda #$00
    sta drawn
@joined:
    lda drawn
    sta below
    stx top
    inx
    txa
    lsr a
    ror odd
    sta line_at
    lda quick
    beq @slowly
    ldx oam
    cpx #OAM_LAST - 4 * MOST_IN_BAND
    bcc @quickly
@slowly:
    jmp @tight
@quickly:
    sty tmp1
    clc                         ; no sum below comes to 256
@quick:
    lda LIST,y
    adc base
    sta _pc_oam+3,x
    lda LIST+1,y
    sta _pc_oam+1,x
    lda LIST+2,y
    ora attr
    sta _pc_oam+2,x
    lda top
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    lda LIST+2,y
    iny
    iny
    iny
    and #LAST_IN_BAND
    beq @quick
    stx tmp2
    txa
    sec
    sbc oam
    lsr a
    lsr a
    sta drawn
    ldx line_at
    lda lines,x
    adc drawn                   ; C is clear
    bmi @undo0
    sta lines,x
    lda lines+1,x
    adc drawn
    bmi @undo1
    sta lines+1,x
    lda lines+2,x
    adc drawn
    bmi @undo2
    sta lines+2,x
    lda lines+3,x
    adc drawn
    bmi @undo3
    sta lines+3,x
    bit odd
    bpl @fits
    lda drawn                   ; the fifth has the row below already
    sec
    sbc below
    bcc @fits
    clc
    adc lines+4,x
    bmi @undo4
    sta lines+4,x
@fits:
    lda tmp2
    sta oam
    jmp put_band

; Too many for these lines: once more, one by one, and the rows above this one too.
@undo4:
    lda lines+3,x
    sec
    sbc drawn
    sta lines+3,x
@undo3:
    lda lines+2,x
    sec
    sbc drawn
    sta lines+2,x
@undo2:
    lda lines+1,x
    sec
    sbc drawn
    sta lines+1,x
@undo1:
    lda lines,x
    sec
    sbc drawn
    sta lines,x
@undo0:
    ldx tmp2
    lda #$ff
@again:
    dex
    dex
    dex
    dex
    sta _pc_oam,x
    cpx oam
    bne @again
    ldy tmp1
    lda #$00
    sta quick

@tight:
    ldx line_at
    bit odd
    bpl @even
    lda lines+4,x
    sec
    sbc below
    sta lines+4,x
@even:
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
    bit odd
    bpl @found
    cmp lines+4,x
    bcs @found
    lda lines+4,x
@found:
    eor #FULL
    sta room
    lda #OAM_LAST
    sec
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
    lda LIST,y
    clc
    adc base
    sta _pc_oam+3,x
    lda base+1
    adc #$00
    bne @next
    lda room
    beq @drop
    dec room
    inc drawn
    lda LIST+1,y
    sta _pc_oam+1,x
    lda LIST+2,y
    ora attr
    sta _pc_oam+2,x
    lda top
    sta _pc_oam,x
    inx
    inx
    inx
    inx
@next:
    lda LIST+2,y
    iny
    iny
    iny
    and #LAST_IN_BAND
    beq @sprite
    stx oam
    ldx line_at
.repeat 4, n
    lda lines+n,x
    clc
    adc drawn
    sta lines+n,x
.endrepeat
    bit odd
    bpl @done
    lda drawn
    cmp below
    bcs @most
    lda below
@most:
    clc
    adc lines+4,x
    sta lines+4,x
@done:
    jmp put_band
@drop:
    stx tmp1
    ldx class
    inc _drop_part,x
    ldx tmp1
    jmp @next

; Turns A towards the angle tmp1 by the shorter way, tmp2 at a time.
glide:
    sta tmp3
    lda tmp1
    sec
    sbc tmp3
    beq @there
    bmi @back
    cmp tmp2
    bcc @there
    lda tmp3
    clc
    adc tmp2
    rts
@back:
    eor #$ff
    cmp tmp2
    bcc @there
    lda tmp3
    sbc tmp2                    ; C is set
    rts
@there:
    lda tmp1
    rts

; ---- Tansy ----

her_shown:
    lda #$00
    sta her_flat
    jsr her_way_round
    jsr her_air_time
    lda _hero_pic
    beq @none
    lda _hero_safe
    and #$04
    beq @seen
@none:
    rts
@flat:
    inc her_flat
    rts
@seen:
    jsr her_stretch
    lda _hero_pic
    cmp #PIC_DOWN
    beq @flat
    cmp #PIC_TUMBLE
    beq @turns
    cmp #PIC_TURN
    beq @turns
    cmp #PIC_CHEER_1
    beq @turns
    cmp #PIC_CHEER_2
    beq @turns
    lda her_tall
    bne @turns
    jsr her_rolls
    bcs @turns
    lda her_shows
    cmp her_goal
    bne @turns
    cmp #LOOKS_AT_YOU
    bne @flat
@turns:
    lda #CHR_SPR_LIVE_2
    sta _pc_chr_slot+2
    lda #DROP_REST
    sta class
    lda #$00
    sta attr
    lda _hero_y
    and #$fe
    sta foot
    lda _hero_x
    sec
    sbc cam
    sta mid
    lda _hero_x+1
    sbc cam+1
    sta mid+1

    jsr her_rolls
    bcc @stands
    lda foot
    sbc #BALL_UP                ; C is set
    sta foot
    ldx #M_ROLLS
    lda #CH_TANSY
    jsr choose
    lda #LEVEL
    sta TIP
    lda her_yaw
    sta YAW
    lda her_roll
    ldx her_way
    beq @clockwise
    eor #$ff
    clc
    adc #$01
@clockwise:
    sta ROLL
    jmp put

@stands:
    lda her_shows               ; her eyes: C is set for those of her face from the front
    sec
    sbc #LOOKS_RIGHT + SIDES_TO
    cmp #256 + LOOKS_LEFT - LOOKS_RIGHT - 2 * SIDES_TO + 1
    lda #$00
    rol a
    eor #$01
    sta tmp1

    ldy #0
    lda her_still
    cmp #IDLE
    bcc @busy
    lda beat
    and #$7c
    cmp #1
    lda #P_WAITS
    bcs @posed
    lda #P_BLINKS
    bne @posed
@busy:
    ldy #NO_POPPER
    ldx _hero_pic
    cpx #PIC_LAND + 1
    bcs @whole
    lda _hero_arm
    beq @empty
    sbc #PIC_ARM_FWD - 1        ; C is clear
    lsr a
    tay
@empty:
    dex
    txa
    lsr tmp1
    bcc @posed
    adc #P_FRONT - 1            ; C is set
    bne @posed
@whole:
    lda her_side-PIC_LAND-1,x
    lsr tmp1
    bcc @sided
    lda her_front-PIC_LAND-1,x
@sided:
    cpx #PIC_DUCK
    beq @low
    cpx #PIC_DUCK_KICK
    bne @posed
@low:
    ldy #POPPER_LOW
@posed:
    sta her_body

    tya
    bmi @body
    pha
    lda #POPPER_PAL
    sta attr
    ldx #M_POPPER
    lda #CH_POPPER
    jsr choose
    pla
    jsr @show
    lda #$00
    sta attr
@body:
    ldx #M_TANSY
    lda #CH_TANSY
    jsr choose
    lda her_body
@show:
    sta POSE
    lda her_shows
    sta YAW
    lda #LEVEL
    sta TIP
    lda her_tall
    sta TALL
    jmp put

; C is set while she is a ball.
her_rolls:
    lda _hero_pic
    cmp #PIC_TUMBLE
    beq @ball
    lda her_spin
    clc
    beq @ball
    lda her_air
    cmp #LEAVES
@ball:
    rts

; How a leap and a landing change her height; 0: they do not.
her_stretch:
    lda #$00
    ldx her_squash
    beq @tall
    dec her_squash
    lda squash,x
@tall:
    ldx her_air
    beq @measured
    cpx #LEAVES + 1
    bcs @measured
    lda stretch,x
@measured:
    sta her_tall
    rts

; Where she looks: the way she goes, or at you when she waits or cheers. She always turns through the front.
her_way_round:
    ldx her_still
    lda _hero_arm
    cmp #PIC_ARM_FWD
    bne @moves
    lda _hero_pic
    cmp #PIC_STAND_2 + 1
    bcs @moves
    cpx #IDLE_MOST
    bcs @counted
    inx
    bne @counted
@moves:
    ldx #$00
@counted:
    stx her_still
    lda #LOOKS_AT_YOU
    cpx #IDLE
    bcs @goal
    ldy _hero_pic
    cpy #PIC_CHEER_1
    beq @goal
    cpy #PIC_CHEER_2
    beq @goal
    lda #LOOKS_RIGHT
    ldy _hero_face
    beq @goal
    lda #LOOKS_LEFT
    bit her_yaw
    bpl @goal
    lda #LOOKS_AT_YOU
@goal:
    sta her_goal
    sta tmp1
    lda #HER_TURN
    sta tmp2
    lda her_yaw
    jsr glide
    sta her_yaw
    sta her_shows

    ldx _hero_pic
    cpx #PIC_HURT
    beq @hurt
    lda #$00
    sta her_hurt
    cpx #PIC_CHEER_1
    beq @sways
    cpx #PIC_CHEER_2
    bne @done
@sways:
    lda beat
    lsr a
    lsr a
    lsr a
    and #$07
    tax
    lda sways,x
    clc
    adc her_yaw
    sta her_shows
@done:
    rts
@hurt:
    lda her_hurt
    cmp #HURT_TURNS
    bcs @done
    inc her_hurt
    asl a
    asl a
    asl a
    asl a
    clc
    adc her_yaw
    sta her_shows
    rts

; Counts her time in the air. A jump is one somersault, unless she aims or shoots; a throw keeps turning.
her_air_time:
    lda _hero_air
    bne @air
    ldx her_air
    beq @ground
    ldx #SQUASH
    stx her_squash
@ground:
    sta her_air
    sta her_spin
    rts
@air:
    ldx her_air
    bne @later
    stx her_roll
    stx her_squash
    lda _hero_vy+1
    bpl @later
    lda _hero_face
    sta her_way
    inc her_spin
@later:
    cpx #$ff
    beq @long
    inc her_air
@long:
    lda _hero_pic
    cmp #PIC_TUMBLE
    beq @thrown
    lda her_spin
    beq @done
    lda _hero_arm
    cmp #PIC_ARM_FWD
    bne @stop
    lda her_air
    cmp #LEAVES
    bcc @done
    lda her_roll
    clc
    adc #SPIN
    sta her_roll
    bcc @done
@stop:
    lda #$00
    sta her_spin
@done:
    rts
@thrown:
    lda #$01
    sta her_spin
    lda her_roll
    clc
    adc #SPIN
    sta her_roll
    rts

; ---- Enemies ---- X = the slot, Y = its kind; its slot is in tmp3 for draw.s, which wants it back

foe_shown:
    cpy #FOE_PART
    bcc @enemy
    jmp part_shown
@enemy:
    tya
    cmp foe_was,x
    beq @known
    sta foe_was,x
    lda _foe_hp,x
    sta foe_health,x
    lda #$00
    sta foe_flash,x
    jsr goal
    sta foe_yaw,x
    jmp @looks
@known:
    cpy #FOE_KITE               ; the only large one
    bne @turns
    lda beat
    lsr a
    bcs @looks
@turns:
    jsr goal
    sta tmp1
    lda kind_turn-1,y
    sta tmp2
    lda foe_yaw,x
    jsr glide
    sta foe_yaw,x
@looks:
    lda foe_sxh,x
    clc
    adc #$01
    cmp #$03
    bcc @near
    stx tmp3
    rts
@near:
    sty kind
    lda foe_sx,x
    sta mid
    lda foe_sxh,x
    sta mid+1
    lda kind_tip-1,y            ; a solid that grew out of a drawing has the lowest line of its outline within it
    cmp #$01
    lda _foe_y,x
    sbc #$00
    cpy #FOE_KITE
    bne @placed
    adc #GLIDER_HANGS - 1       ; C is set
@placed:
    sta foot
    jsr model_of
    jsr pose_of
    sta POSE
    ldy kind
    lda foe_yaw,x
    sta YAW
    lda kind_tip-1,y
    sta TIP

    lda _foe_hp,x
    cmp foe_health,x
    sta foe_health,x
    bcs @unhurt
    lda #FLASH
    sta foe_flash,x
@unhurt:
    lda foe_flash,x
    beq @calm
    dec foe_flash,x
    lda #$01
    sta SHADE
    lda #112
    sta TALL
@calm:
    ldy kind
    lda kind_leans-1,y
    beq @upright
    lsr a
    beq @by_way
    lda _foe_vyl,x              ; a bird points where it flies
    sta tmp1
    lda _foe_vyh,x
    ldy _foe_face,x
    jmp @lean
@by_way:
    lda _foe_vxl,x              ; the whirligig leans the way it drifts
    sta tmp1
    lda _foe_vxh,x
.repeat 2
    asl tmp1
    rol a
.endrepeat
    jmp @rolled
@lean:
.repeat 4
    asl tmp1
    rol a
.endrepeat
    cpy #$00
    beq @rolled
    eor #$ff
    clc
    adc #$01
@rolled:
    and #$fc
    sta ROLL
@upright:
    stx tmp3
    jmp put

; The angle at which enemy X, of kind Y, looks its way. Keeps X and Y.
goal:
    lda _foe_face,x
    bne @left
    lda kind_yaw-1,y
    rts
@left:
    lda #$00
    sec
    sbc kind_yaw-1,y
    rts

; Chooses the channel and the model of slot X and kind Y. Keeps X.
model_of:
    lda _foe_pal,y
    sta attr
    stx turned
    tya
    clc
    adc #M_FOES
    tay
    txa
    clc
    adc #CH_FOES
    pha
    tya
    tax
    pla
    jsr choose
    ldx turned
    rts

; The pose of slot X: that of its picture, and a step that its way, the clock or its end makes. Keeps X.
pose_of:
    ldy kind
    lda kind_pics-1,y
    clc
    adc _foe_pic,x
    tay
    lda pic_step,y
    sta tmp1
    and #$70
    bne @moved
    lda beat
    jmp @halve
@moved:
    cmp #BY_Y
    beq @climbs
    bcs @other
    jsr covered
@halve:
    sta tmp2
    lda tmp1
    and #$07
    beq @whole
@half:
    lsr tmp2
    sec
    sbc #$01
    bne @half
@whole:
    lda tmp2
    and #$03
    jmp @add
@climbs:
    lda _foe_y,x
    eor #$ff
    jmp @halve
@other:
    cmp #BY_WHEEL
    beq @wheel
    bcc @ends
    cmp #STILL
    beq @still
    sty tmp2
    lda beat
    asl a
    asl a
    ldy _foe_face,x
    beq @clockwise
    eor #$ff
    clc
    adc #$01
@clockwise:
    sta ROLL
    ldy tmp2
    bne @still
@wheel:
    jsr covered                 ; eight steps are a petal, 14 pixels
    sta tmp2
    lsr a
    lsr a
    lsr a
    clc
    adc tmp2
    ror a
    and #$07
    jmp @add
@ends:
    lda #8
    sec
    sbc _foe_t,x
    bcs @late
    lda #$00
@late:
    lsr a
    cmp #$03
    bcc @add
    lda #$03
    bne @add
@still:
    lda #$00
@add:
    clc
    adc pic_pose,y
    rts

; How far enemy X has come the way it looks.
covered:
    lda _foe_xl,x
    pha
    lda _foe_face,x
    beq @right
    pla
    eor #$ff
    rts
@right:
    pla
    rts

; ---- Wrecks ---- what is left of an enemy flies off, turns over and crumbles in the slot that it had

wrecks_shown:
    lda #CHR_SPR_LIVE_4
    sta _pc_chr_slot+4
    lda #CHR_SPR_LIVE_5
    sta _pc_chr_slot+5
    lda #DROP_WRECK
    sta class
    ldx #FOES - 1
@slot:
    lda _foe_kind,x
    bne @alive
    ldy foe_was,x
    beq @next
    lda wreck_t,x
    bne @flies
    lda _foe_hp,x
    bne @over
@flies:
    inc wreck_t,x
    cmp #WRECK_FOR
    bcs @over
    jsr wreck
    jmp @next
@over:
    lda #$00
    sta foe_was,x
@alive:
    lda #$00
    sta wreck_t,x
@next:
    dex
    bpl @slot
    rts

wreck:
    sty kind
    tay                         ; the frames since it broke
    lda _foe_y,x
    sec
    sbc flies,y
    sta foot
    sty along
    lda _foe_xl,x
    sec
    sbc cam
    sta mid
    lda _foe_xh,x
    sbc cam+1
    sta mid+1
    lda _foe_face,x
    beq @left
    tya
    clc
    adc mid
    sta mid
    bcc @placed
    inc mid+1
    bcs @placed
@left:
    lda mid
    sec
    sbc along
    sta mid
    bcs @placed
    dec mid+1
@placed:
    ldy kind
    jsr model_of
    jsr pose_of
    sta POSE
    ldy kind
    lda foe_yaw,x
    sta YAW
    lda kind_tip-1,y
    sta TIP
    lda along
    asl a
    asl a
    asl a
    sta CRUMBLE
    ldy _foe_face,x
    bne @rolls
    eor #$ff
    clc
    adc #$01
@rolls:
    sta ROLL
    stx tmp3
    jsr put
    ldx tmp3
    rts

; ---- The bosses' parts ---- X = the slot, Y = the kind; draw.s wants the slot back in tmp3

part_shown:
    stx turned
    lda foe_sx,x
    sta mid
    lda foe_sxh,x
    sta mid+1
    lda _foe_y,x
    sta foot
    tya
    cmp foe_was,x
    beq @known
    sta foe_was,x
    lda #$00
    sta part_t,x
@known:
    lda #$00
    sta foe_flat
    jsr @by_stage
    lda turned
    sta tmp3
    rts
@by_stage:
    lda _stage_no
    cmp #1
    bcc @terraces
    beq @washday
    cpy #PART_FIRST
    bne @not_him
    jmp baron
@not_him:
    cpy #PART_BLADES
    bne @not_knives
    jmp blades
@not_knives:
    lda _foe_pic,x
    beq @flat
    cmp #SCRAP_PICS
    bcs @flat
    jmp scraps
@terraces:
    cpy #PART_FIRST
    bne @not_seat
    jmp seat
@not_seat:
    cpy #PART_PIECE
    beq chunk
@flat:
    inc foe_flat
@none:
    rts
@washday:
    cpy #PART_BLADES
    beq @none
    cpy #PART_FIRST
    bne @not_kite
    jmp kite
@not_kite:
    cpy #PART_PIECE
    bne @flat

    lda #STRAW_PAL              ; a leg of the kite
    sta attr
    ldy #M_LEG
    txa
    and #$01
    sta part_way
    txa
    clc
    adc #CH_FOES + 1
    bne flying

chunk:
    lda #BLUE_PAL
    sta attr
    ldy #M_CHUNK
    txa
    and #$01
    sta part_way
    txa
    clc
    adc #CH_FOES

; A piece in the air: A = the channel, one of those in slot 5, Y = the model, part_way = which way it turns over.
flying:
    pha
    tya
    tax
    lda #CHR_SPR_LIVE_5
    sta _pc_chr_slot+5
    pla
    jsr choose
    ldx turned
    lda part_t,x
    inc part_t,x
    asl a
    asl a
    sta YAW
    asl a
    ldy part_way
    beq @this_way
    eor #$ff
    clc
    adc #$01
@this_way:
    sta ROLL
    jmp put

; X = the slot, A = the pose, or TWO and the first of a pair that takes turns.
phased:
    bpl @one
    and #<~TWO
    sta tmp1
    lda beat
    lsr a
    lsr a
    lsr a
    and #$01
    clc
    adc tmp1
@one:
    sta POSE
    rts

; The angle of slot X goes on to A, from side to side by way of the front.
turns_to:
    sta tmp1
    eor foe_yaw,x
    bpl @same_side
    lda foe_yaw,x
    beq @same_side
    lda #LOOKS_AT_YOU
    sta tmp1
@same_side:
    lda #PART_TURN
    sta tmp2
    lda foe_yaw,x
    jsr glide
    sta foe_yaw,x
    sta part_yaw
    rts

side_of:
    lda #LOOKS_RIGHT
    ldy _foe_face,x
    beq @right
    lda #LOOKS_LEFT
@right:
    rts

seat:
    lda #CHR_SPR_LIVE_5
    sta _pc_chr_slot+5
    lda #RED_PAL
    sta attr
    jsr side_of
    jsr turns_to
    lda cart_yaw
    clc
    adc part_yaw
    sta part_yaw
    lda _boss_st
    cmp #BS_DOWN
    bne @stands
    lda cart_t                  ; the deck under it sinks
    lsr a
    lsr a
    lsr a
    sta tmp1
    lsr a
    clc
    adc tmp1
    adc foot
    and #$fe
    sta foot
@stands:
    ldx #M_SEAT
    lda #CH_SEAT
    jsr choose
    ldx turned
    ldy _foe_pic,x
    lda seat_pose,y
    jsr phased
    lda #$00
    sta part_roll

; The turn of a part that grew out of a drawing, which is seen level.
levelled:
    lda part_yaw
    sta YAW
    lda part_roll
    sta ROLL
    lda #LEVEL
    sta TIP
    jmp put

; Its place is the line of its feet. It looks at her a little; when it falls it leans over.
kite:
    lda #CHR_SPR_S2_XBOSS
    sta _pc_chr_slot+4
    lda _foe_y+KITE_FEET
    sta foot
    lda beat
    lsr a
    bcs @looks
    lda _hero_x
    sec
    sbc mid
    php
    bcs @right
    eor #$ff
    adc #$01
@right:
    lsr a
    lsr a
    lsr a
    cmp #KITE_LOOKS
    bcc @near
    lda #KITE_LOOKS
@near:
    and #$fc
    plp
    bcc @left
    eor #$ff
    adc #$00                    ; C is set
@left:
    sta tmp1
    lda #KITE_TURN
    sta tmp2
    lda foe_yaw,x
    jsr glide
    sta foe_yaw,x
    lda _boss_st
    cmp #BS_DOWN
    bne @looks
    lda part_roll
    cmp #KITE_ROLLS
    bcs @looks
    adc #KITE_TURN
    sta part_roll
@looks:
    lda #RED_PAL
    sta attr
    ldx #M_KITE
    lda #CH_KITE
    jsr choose
    ldx turned
    ldy _foe_pic,x
    lda kite_pose,y
    bmi @pair
    sta tmp1
    lda beat
    lsr a
    lsr a
    and #$03
    clc
    adc tmp1
@pair:
    jsr phased
    lda foe_yaw,x
    sta YAW
    lda part_roll
    sta ROLL
    lda oam
    sta part_from
    jsr put

    lda foot
    sec
    sbc #KITE_LEGS
    sta tmp1
    ldx part_from
@sprite:
    cpx oam
    bcs @done
    lda _pc_oam,x
    cmp tmp1
    bcs @straw
    lda _pc_oam+3,x
    sbc mid                     ; C is clear, which the next number makes good
    clc
    adc #KITE_HALF + 5
    cmp #2 * KITE_HALF + 1
    bcc @next
@straw:
    lda _pc_oam+2,x
    ora #STRAW_PAL
    sta _pc_oam+2,x
@next:
    inx
    inx
    inx
    inx
    bne @sprite
@done:
    rts

; On his seat he keeps his eyes on her; on foot he turns through the front; in the air he turns over.
baron:
    lda #CHR_SPR_LIVE_4
    sta _pc_chr_slot+4
    ldy _foe_pic,x
    cpy #BARON_TOSSED
    beq @tossed
    cpy #BARON_FALLS
    beq @falls
    lda #$00
    sta part_roll
    cpy #BARON_STANDS
    bcs @on_foot
    lda _hero_x
    sec
    sbc _foe_xl,x
    bcc @left
    cmp #LOOKS_LEFT
    bcc @near
    lda #LOOKS_LEFT
@near:
    eor #$ff
    clc
    adc #$01
    jmp @looks
@left:
    eor #$ff
    adc #$01
    cmp #LOOKS_LEFT
    bcc @looks
    lda #LOOKS_LEFT
@looks:
    and #$fc
    jmp @turns
@on_foot:
    jsr side_of
@turns:
    jsr turns_to
    jmp @drawn
@tossed:
    lda #$80
    bne @over
@falls:
    lda #$00
@over:
    cmp part_roll
    beq @rolled
    lda part_roll
    clc
    adc #PART_TURN
    sta part_roll
@rolled:
    lda #LOOKS_AT_YOU
    sta foe_yaw,x
    lda part_roll
    asl a
    sta part_yaw
@drawn:
    lda #$00
    sta attr
    lda #LAYER_SECOND
    ldy #CH_BARON_2
    jsr @layer
    lda #BLUE_PAL
    sta attr
    lda #LAYER_FIRST
    ldy #CH_BARON
@layer:
    pha
    tya
    ldx #M_BARON
    jsr choose
    ldx turned
    ldy _foe_pic,x
    lda baron_pose,y
    jsr phased
    pla
    sta LAYER
    jmp levelled

; The knives come round before the carriage as they slide from one end of it to the other.
blades:
    lda #CHR_SPR_LIVE_4
    sta _pc_chr_slot+4
    lda #RED_PAL
    sta attr
    lda _foe_xl,x
    sec
    sbc _foe_xl+BARON_AT
    clc
    adc #BLADES_APART
    sta tmp1
    lsr a
    lsr a
    lsr a
    clc
    adc tmp1
    and #$7c
    pha
    ldx #M_BLADES
    lda #CH_BLADES
    jsr choose
    pla
    sta YAW
    lda beat
    asl a
    asl a
    asl a
    and #$38                    ; four knives: a quarter turn looks like none
    sta ROLL
    jmp put

; Wheels, canopy and crown: A = the picture. Two of a kind turn alike and share a channel.
scraps:
    tay
    lda part_t,x
    cmp #SCRAPS_FLAT            ; the frames in which the carriage breaks have enough to do
    bcs @solid
    inc part_t,x
    inc foe_flat
    rts
@solid:
    lda scrap_pal,y
    sta attr
    tya
    clc
    adc #CH_BLADES
    pha
    tya
    clc
    adc #M_SCRAPS
    tay
    lda #$00
    sta part_way
    pla
    jmp flying

; ---- The clock cart ---- two boxes of background; the seat on top is one of the parts above

cart_shown:
    lda _boss_st
    ldx cart_t
    cmp cart_was
    beq @same
    sta cart_was
    ldx #$00
    beq @timed
@same:
    inx
    bne @timed
    dex
@timed:
    stx cart_t
    cmp #BS_DOWN
    bne @there
    cpx #CART_GONE
    bcc @there
    rts
@there:

    lda #$00                    ; at rest it looks at you, on its way it turns a little where it goes
    ldy _boss_st
    cpy #BS_MOVE
    bne @looks
    lda #CART_RIGHT
    ldx _foe_face+FOES-1
    beq @looks
    lda #CART_LEFT
@looks:
    sta tmp1
    lda beat                    ; the body and the drums take turns, for a large new picture takes long to make
    and #$03
    bne @drums_turn
    lda #$04
    sta tmp2
    lda cart_yaw
    jsr glide
    sta cart_yaw
    jmp @turned
@drums_turn:
    cmp #$02
    bne @turned
    lda cart_yaw
    sta drum_yaw
@turned:

    lda _boss_hp
    cmp cart_hp
    sta cart_hp
    bcs @unhurt
    lda #CART_HIT
    sta cart_hit
@unhurt:
    lda cart_hit
    beq @unshaken
    dec cart_hit
@unshaken:

    lda #$00
    sta foot
    ldx #M_BODY
    lda #CH_BODY
    sta kind
    jsr choose
    lda cart_t
    and #$fe
    sta along
    ldx _boss_st
    cpx #BS_REST
    beq @slowly
    cpx #BS_MOVE
    bne @hands
    lda beat
@slowly:
    lsr a
    lsr a
@hands:
    lsr a
    and #CART_POSES - 1
    jsr worn
    bcs @body
    adc #CART_POSES
@body:
    sta POSE
    ldy cart_yaw
    lda cart_hit
    jsr stance

    ldx #M_DRUMS
    lda #CH_DRUMS
    sta kind
    jsr choose
    lda _boss_x                 ; four steps are the way from one iron lug to the next, 8 pixels
    lsr a
    eor #DRUM_POSES - 1
    and #DRUM_POSES - 1
    jsr worn
    bcs @drums
    adc #DRUM_POSES
@drums:
    sta POSE
    ldx cart_t
    beq @first
    dex
@first:
    txa
    and #$fe
    sta along
    ldy drum_yaw
    lda cart_hit
    clc
    adc #2

; What a hit, the machine's state and its end do to a part. along = its time, Y = its yaw, A = its time since a hit.
stance:
    sty YAW
    ldx #LEVEL
    stx TIP
    ldx #CART_TALL
    stx TALL
    and #CART_HIT / 2
    beq @calm
    tya
    clc
    adc #4
    sta YAW
    rts
@calm:
    ldx along
    lda _boss_st
    cmp #BS_DOWN
    beq @breaks
    cmp #BS_REST
    beq @shakes
    cmp #BS_BUCK
    beq @shakes
    cmp #BS_WARN
    bne @done
    txa
    and #$02
    asl a
    sty tmp1
    adc tmp1                    ; C is clear
    sta YAW
    rts
@shakes:
    txa
    lsr a
    cmp #SHAKES
    bcs @done
    tax
    tya
    adc shakes,x                ; C is clear
    sta YAW
@done:
    rts
@breaks:
    txa
    lsr a
    lsr a
    sta tmp1
    lda kind
    cmp #CH_DRUMS
    beq @crumbles               ; the drums carry the body, which sinks down to them
    txa
    lsr a
    clc
    adc tmp1
    sta tmp1
    lda #CART_TALL
    sec
    sbc tmp1
    sta TALL
@crumbles:
    txa
    sec
    sbc #CART_CRUMBLES
    bcc @whole
    asl a
    asl a
    sta CRUMBLE
@whole:
    rts

; ---- The title ---- Tansy as large as a barn: she looks right, looks left, waves, and turns once round

title_shown:
    lda #$00
    sta oam
    sta class
    ldx #LINE_COUNTERS - 1
    lda #NOTHING_THERE
@clear:
    sta lines + LINE_TOP / 2,x
    dex
    bpl @clear
    lda #CHR_SPR_LIVE_3
    sta _pc_chr_slot+3
    lda #TITLE_X
    sta mid
    lda #$00
    sta mid+1
    lda #TITLE_FEET
    sta foot
    inc title_half              ; a large new picture takes long to make: one in two frames
    lda title_half
    lsr a
    bcs @posed
    inc title_t

    lda title_t
    asl a
    rol a
    rol a
    and #$03
    tax
    lda title_looks,x
    beq @turns
    sta tmp1
    lda #TITLE_TURN
    sta tmp2
    lda her_yaw
    jsr glide
    jmp @turned
@turns:
    lda her_yaw
    clc
    adc #256 / 64
@turned:
    sta her_yaw

    lda title_t
    lsr a
    lsr a
    cpx #TITLE_WAVES
    bcc @blinks
    bne @still
    and #$03
    tax
    lda title_waves,x
    bne @shown
@blinks:
    and #$0f
    cmp #TITLE_BLINK
    bne @still
    lda #$01
    bne @shown
@still:
    lda #$00
@shown:
    sta her_body
@posed:

    lda #LAYER_SECOND
    ldy #CH_BIG_2
    ldx #POPPER_PAL
    jsr title_layer
    lda #LAYER_FIRST
    ldy #CH_BIG
    ldx #$00
    jsr title_layer

    ldx oam
    beq @full
    lda #$ff
@rest:
    sta _pc_oam,x
    inx
    inx
    inx
    inx
    bne @rest
@full:
    rts

; A = the layer, Y = its channel, X = its palette.
title_layer:
    pha
    stx attr
    tya
    ldx #M_BIG
    jsr choose
    lda her_body
    sta POSE
    lda her_yaw
    sta YAW
    pla
    sta LAYER
    jmp put

; C is clear once the machine has lost half its strength. Keeps A.
worn:
    pha
    lda _boss_tab+BT_HALF+BOSS_FLATFOOT
    cmp _boss_hp
    bcs @half
    pla
    sec
    rts
@half:
    pla
    clc
    rts

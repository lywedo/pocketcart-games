; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Reads the list of things as the camera comes, and moves the enemies. foe_xl, foe_xh is an enemy's middle and foe_y
; the line under its feet. Only FS_WALK and FS_THROWN move. BUMP_ bits stay until foes.c clears them.

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"

.export _things_open, _things_step, _foes_move, _foe_turn
.export _foe_xl, _foe_xh, _foe_xs, _foe_y, _foe_ys, _foe_vxl, _foe_vyl, _foe_vxh, _foe_vyh
.export _foe_bump, _foe_plant, _hero_ride
.export _thing_col, _thing_row, _thing_opt
.export foe_sx, foe_sxh, start_foe

.import _stage_block, _col_next, point, column
.import _foe_kind, _foe_st, _foe_t, _foe_hp, _foe_flags, _foe_pic, _foe_face, _foe_opt, _foe_mem
.import _foe_tab, _foe_push, _thing_start, _plant_at
.import _hero_x, _hero_xs, _hero_y, _hero_ys, _hero_vy, _hero_air
.importzp cam, pt_x
.import pusha
.importzp tmp1, tmp2, tmp3

ACT_HOLDS  = $c0                ; solid or one-way

BEYOND     = 17                 ; a thing comes when its column is this far right of the camera's
THING_LEFT = $80
THING_SIZE = 4
LINE_TOP   = 96
ASLEEP     = 255                ; foe_t of an enemy that FS_WAITs for Tansy to come near
SHIN       = 6
LEFT_END   = <(-48)
RIGHT_END  = 128                ; past 256: one that waits is never lost when the camera goes back
LINE_GONE  = 240
FALL_HI    = 4                  ; an enemy falls 4.5 a frame at most
FALL_LO    = $80
STEP_IN    = 6                  ; how deep her feet may be in a kite she lands on
STEP_WIDE  = 4

.segment "ZEROPAGE"
thing_at:   .res 2
slot:       .res 1

.segment "BSS"
_foe_xl:    .res FOES
_foe_xh:    .res FOES
_foe_xs:    .res FOES
_foe_y:     .res FOES
_foe_ys:    .res FOES
_foe_vxl:   .res FOES
_foe_vyl:   .res FOES
_foe_vxh:   .res FOES
_foe_vyh:   .res FOES
_foe_bump:  .res FOES
_foe_plant: .res FOES
_thing_col: .res 1
_thing_row: .res 1
_thing_opt: .res 1
_hero_ride: .res 1              ; the kite she stands on, slot + 1

.segment "XBSS"
foe_sx:     .res FOES           ; the middle on the screen, 16 bits
foe_sxh:    .res FOES
beat:       .res 1

.segment "CODE"

; void __fastcall__ things_open(unsigned char first): starts the list at the first thing in column first or later.
_things_open:
    sta tmp1
    lda #<_stage_block
    clc
    adc _stage_block+SH_THINGS
    sta thing_at
    lda #>_stage_block
    adc _stage_block+SH_THINGS+1
    sta thing_at+1
@skip:
    ldy #$00
    lda (thing_at),y
    cmp tmp1
    bcs @done
    jsr next_thing
    jmp @skip
@done:
    rts

next_thing:
    lda thing_at
    clc
    adc #THING_SIZE
    sta thing_at
    bcc @same
    inc thing_at+1
@same:
    rts

_things_step:
    lda cam
    sta pt_x
    lda cam+1
    sta pt_x+1
    jsr column
    clc
    adc #BEYOND
    cmp _col_next               ; a plant can only be put into a column that is in the ring
    bcc @ready
    lda _col_next
    sbc #$01
@ready:
    sta tmp2
    ldy #$00
    cmp (thing_at),y
    bcs @due
    rts
@due:
    lda (thing_at),y
    sta _thing_col
    iny
    lda (thing_at),y
    sta tmp3
    and #ROW_COUNT - 1
    sta _thing_row
    iny
    iny
    lda (thing_at),y
    sta _thing_opt
    dey
    lda (thing_at),y
    cmp #FOE_KINDS
    bcc @foe
    pha
    jsr next_thing
    pla
    jsr _thing_start
    jmp _things_step
@foe:
    ldx #FOES - 2               ; the last slot is for bosses
@find:
    ldy _foe_kind,x
    beq @found
    dex
    bpl @find
    lda tmp2                    ; none free: it waits, but it never appears inside the picture
    sec
    sbc _thing_col
    cmp #BEYOND - 15
    bcs @give_up
    rts
@give_up:
    jsr next_thing
    jmp _things_step
@found:
    jsr start_foe
    jsr next_thing
    jmp _things_step

; A = kind, X = slot; the rest is in thing_col, thing_row, thing_opt and tmp3.
start_foe:
    sta _foe_kind,x
    tay
    lda _foe_tab+FT_HP,y
    sta _foe_hp,x
    lda _foe_tab+FT_FLAGS,y
    sta _foe_flags,x
    lda _thing_opt
    sta _foe_opt,x
    lda #FS_WAIT
    sta _foe_st,x
    lda #ASLEEP
    sta _foe_t,x
    lda tmp3
    asl a
    lda #$00
    sta _foe_xs,x
    sta _foe_ys,x
    sta _foe_vxl,x
    sta _foe_vxh,x
    sta _foe_vyl,x
    sta _foe_vyh,x
    sta _foe_pic,x
    sta _foe_bump,x
    sta _foe_plant,x
    rol a
    sta _foe_face,x
    lda _thing_col
    lsr a
    lsr a
    lsr a
    lsr a
    sta _foe_xh,x
    lda _thing_col
    asl a
    asl a
    asl a
    asl a
    ora #$08
    sta _foe_xl,x
    lda _thing_row
    asl a
    asl a
    asl a
    asl a
    adc #LINE_TOP + 16
    sta _foe_y,x
    txa
    sta tmp1
    asl a
    adc tmp1
    tay
    lda #$00
    sta _foe_mem,y
    sta _foe_mem+1,y
    sta _foe_mem+2,y
    rts

_foes_move:
    lda #$00
    sta _hero_ride
    inc beat
    ldx #FOES - 1
@foe:
    stx slot
    lda _foe_kind,x
    bne @here
@next:
    dex
    bpl @foe
    rts
@here:
    cmp #FOE_KINDS
    bcs @boss_part
    lda _foe_st,x
    beq @go
    cmp #FS_THROWN
    beq @go
    cmp #FS_WAIT
    bne @place
    lda _foe_t,x
    cmp #ASLEEP
    bne @place
    jsr wake
@place:
    lda _foe_xl,x
    sec
    sbc cam
    sta foe_sx,x
    lda _foe_xh,x
    sbc cam+1
    sta foe_sxh,x
    beq @next
    bmi @left_of
    cmp #$01
    bne @far_right
    lda foe_sx,x
    cmp #RIGHT_END
    bcc @next
@far_right:
    lda _foe_flags,x            ; a kite is the way on, so it is still there when she comes back
    and #FF_RIDE
    cmp #FF_RIDE
    beq @next
@gone:
    lda #FOE_NONE
    sta _foe_kind,x
    beq @next
@left_of:
    cmp #$ff
    bne @gone
    lda foe_sx,x
    cmp #LEFT_END
    bcs @next
    bcc @gone
@boss_part:
    lda _foe_xl,x
    sec
    sbc cam
    sta foe_sx,x
    lda _foe_xh,x
    sbc cam+1
    sta foe_sxh,x
    jmp @next

@go:
    lda _foe_xs,x
    clc
    adc _foe_vxl,x
    sta _foe_xs,x
    lda _foe_vxh,x
    bmi @left
    adc _foe_xl,x
    sta _foe_xl,x
    bcc @up_down
    inc _foe_xh,x
    bcs @up_down
@left:
    adc _foe_xl,x
    sta _foe_xl,x
    bcs @up_down
    dec _foe_xh,x
@up_down:
    lda _foe_vyl,x
    ora _foe_vyh,x
    beq @level
    jsr in_the_air
    lda _foe_y,x
    cmp #LINE_GONE
    bcc @level
    jmp @gone
@level:
    lda _foe_flags,x
    and #FF_RIDE
    cmp #FF_RIDE
    bne @walks
    jsr carry_her
    jmp @place
@walks:
    txa
    eor beat
    lsr a
    bcs @placed
    jsr touch
    ldx slot
@placed:
    jmp @place

; Enemy X moves down or up, with the wind and with gravity when it has weight.
in_the_air:
    lda _foe_ys,x
    clc
    adc _foe_vyl,x
    sta _foe_ys,x
    lda _foe_y,x
    adc _foe_vyh,x
    sta _foe_y,x
    lda _foe_flags,x
    and #FF_FALLS
    bne @falls
    lda _foe_st,x
    cmp #FS_THROWN
    beq @falls
    rts
@falls:
    lda _foe_push
    ora _foe_push+1
    beq @calm
    lda _foe_xs,x
    clc
    adc _foe_push
    sta _foe_xs,x
    lda _foe_push+1
    bmi @west
    adc _foe_xl,x
    sta _foe_xl,x
    bcc @calm
    inc _foe_xh,x
    bcs @calm
@west:
    adc _foe_xl,x
    sta _foe_xl,x
    bcs @calm
    dec _foe_xh,x
@calm:
    lda _foe_vyl,x
    clc
    adc #<HERO_GRAVITY
    sta _foe_vyl,x
    lda _foe_vyh,x
    adc #>HERO_GRAVITY
    sta _foe_vyh,x
    bmi @done
    ora _foe_vyl,x
    beq @top
    lda _foe_vyh,x
    cmp #FALL_HI
    bcc @done
    lda #FALL_HI
    sta _foe_vyh,x
    lda #FALL_LO
    sta _foe_vyl,x
@done:
    rts
@top:                           ; a speed of 0 would mean that it stands
    inc _foe_vyl,x
    rts

; Enemy X looks at the ground and at what is in front of it. Changes X.
touch:
    lda #$00
    sta _foe_plant,x
    lda _foe_flags,x
    bpl @heavy
    and #FF_HABIT
    cmp #FH_PERCHES
    beq @done
    jmp @front
@heavy:
    and #FF_EDGES | FF_FALLS
    bne @walker
    lda _foe_st,x
    bne @walker
    jmp crawl
@walker:
    lda _foe_vyl,x
    ora _foe_vyh,x
    beq @standing
    lda _foe_vyh,x
    bmi @front
    jsr at_middle
    lda _foe_y,x
    jsr holds
    bcc @front
    jsr to_top
    lda #BUMP_LAND
    jsr bump
    jmp @front
@standing:
    lda _foe_flags,x
    lsr a                       ; FF_EDGES
    bcs @careful
    jsr at_middle
    lda _foe_y,x
    jsr holds
    bcs @front
    lda #<HERO_GRAVITY
    sta _foe_vyl,x
    lda #>HERO_GRAVITY
    sta _foe_vyh,x
@done:
    rts
@careful:
    jsr at_front
    lda _foe_y,x
    jsr holds
    bcs @front
    lda #BUMP_EDGE
    jsr bump
    jmp turn
@front:
    jsr at_front
    lda _foe_y,x
    sec
    sbc #SHIN
    jsr point
    bcc @done
    bmi @wall
    jmp meet_plant
@wall:
    ldx slot
    lda #BUMP_WALL
    jsr bump

; void __fastcall__ foe_turn(unsigned char slot)
turn:
    txa
_foe_turn:
    tax
    lda _foe_face,x
    eor #$01
    sta _foe_face,x
    lda #$00
    sec
    sbc _foe_vxl,x
    sta _foe_vxl,x
    lda #$00
    sbc _foe_vxh,x
    sta _foe_vxh,x
    rts

; X = the block and Y = the ring index that point has just found: is it a plant?
meet_plant:
    dex
    cpx #BL_BED - 1
    bcs @no
    tya
    and #$07
    sta tmp2
    jsr column
    jsr pusha
    lda tmp2
    jsr _plant_at
    ldx slot
    sta _foe_plant,x
    tay
    beq @no
    lda #BUMP_PLANT
    bne bump
@no:
    rts

; Adds BUMP_ bit A to enemy X.
bump:
    ora _foe_bump,x
    sta _foe_bump,x
    rts

; Nibs and the Edger: along the ground, up a wall, over its top, and back at an edge.
crawl:
    lda _foe_vyl,x
    ora _foe_vyh,x
    bne @climbing
    lda _foe_vxl,x
    ora _foe_vxh,x
    beq @done                   ; Straw Tom and Huff stand
    jsr at_front
    lda _foe_y,x
    jsr holds
    bcs @forward
    lda #BUMP_EDGE
    jsr bump
    jmp turn
@forward:
    jsr at_front
    lda _foe_y,x
    sec
    sbc #SHIN
    jsr point
    bcc @done
    bpl @open
    ldx slot
    lda #BUMP_WALL
    jsr bump
    lda #$00
    sta _foe_vxl,x
    sta _foe_vxh,x
    ldy _foe_kind,x
    sec
    sbc _foe_tab+FT_SPEED_LO,y
    sta _foe_vyl,x
    lda #$00
    sbc _foe_tab+FT_SPEED_HI,y
    sta _foe_vyh,x
@done:
    rts
@open:
    jmp meet_plant
@climbing:
    jsr at_front
    lda _foe_y,x
    sec
    sbc #$01
    jsr point
    bmi @done
    ldx slot
    lda _foe_y,x
    clc
    adc #$08
    sta _foe_y,x
    jsr to_top

; Sets the speed of enemy X from its table and the way it faces.
walk:
    ldy _foe_kind,x
    lda _foe_face,x
    bne @left
    lda _foe_tab+FT_SPEED_LO,y
    sta _foe_vxl,x
    lda _foe_tab+FT_SPEED_HI,y
    sta _foe_vxh,x
    rts
@left:
    lda #$00
    sec
    sbc _foe_tab+FT_SPEED_LO,y
    sta _foe_vxl,x
    lda #$00
    sbc _foe_tab+FT_SPEED_HI,y
    sta _foe_vxh,x
    rts

to_top:
    lda _foe_y,x
    and #$f0
    sta _foe_y,x
    lda #$00
    sta _foe_ys,x
    sta _foe_vyl,x
    sta _foe_vyh,x
    rts

; C is set when the block at pt_x on line A can be stood on. Plants cannot, for them. Loads X with slot.
holds:
    jsr point
    bcc @no
    and #ACT_HOLDS
    beq @air
    cpx #BL_BED
    ldx slot
    rts
@air:
    clc
@no:
    ldx slot
    rts

at_middle:
    lda _foe_xl,x
    sta pt_x
    lda _foe_xh,x
    sta pt_x+1
    rts

; pt_x = the edge of enemy X on the side it faces. Keeps X.
at_front:
    ldy _foe_kind,x
    lda _foe_face,x
    bne @left
    lda _foe_xl,x
    clc
    adc _foe_tab+FT_HALF_W,y
    sta pt_x
    lda _foe_xh,x
    adc #$00
    sta pt_x+1
    rts
@left:
    lda _foe_xl,x
    sec
    sbc _foe_tab+FT_HALF_W,y
    sta pt_x
    lda _foe_xh,x
    sbc #$00
    sta pt_x+1
    rts

; A sleeping enemy X starts when Tansy is within its distance.
wake:
    ldy _foe_kind,x
    lda _foe_xl,x
    sec
    sbc _hero_x
    sta tmp1
    lda _foe_xh,x
    sbc _hero_x+1
    bcs @right
    pha
    lda #$00
    sbc tmp1                    ; C is clear: one less than the distance, which does not matter
    sta tmp1
    pla
    eor #$ff
@right:
    cmp #$02
    bcs @far
    lsr a
    ror tmp1
    lda tmp1
    lsr a
    lsr a
    cmp _foe_tab+FT_WAKE,y
    bcs @far
    lda #FS_WALK
    sta _foe_st,x
    sta _foe_t,x
    jmp walk
@far:
    rts

; Tansy stands on kite X when she comes down on it, and moves with it. Keeps X.
carry_her:
    lda _hero_vy+1
    bmi @done
    ldy _foe_kind,x
    lda _foe_y,x
    sec
    sbc _foe_tab+FT_HEIGHT,y
    sta tmp1
    lda _hero_y
    sec
    sbc tmp1
    cmp #STEP_IN
    bcs @done
    lda _foe_tab+FT_HALF_W,y
    clc
    adc #STEP_WIDE
    sta tmp2
    lda _foe_xl,x
    sec
    sbc _hero_x
    tay
    lda _foe_xh,x
    sbc _hero_x+1
    beq @right
    cmp #$ff
    bne @done
    tya
    eor #$ff
    tay
    iny
@right:
    cpy tmp2
    bcs @done
    lda tmp1
    sta _hero_y
    lda #$00
    sta _hero_ys
    sta _hero_vy
    sta _hero_vy+1
    sta _hero_air
    lda _hero_xs
    clc
    adc _foe_vxl,x
    sta _hero_xs
    lda _foe_vxh,x
    bmi @west
    adc _hero_x
    sta _hero_x
    bcc @on
    inc _hero_x+1
    bcs @on
@west:
    adc _hero_x
    sta _hero_x
    bcs @on
    dec _hero_x+1
@on:
    inx
    stx _hero_ride
    dex
@done:
    rts
